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
    // (picky run2: "long straight diagonal stems read as pinstripes") Teal Vine: little curling vine sprigs in a half-drop,
    // each a tendril with three leaves and a curl at its tip, so no line runs on from tile to tile
    if (p.kind === "vine") {
      const vn = (x, y, r, sc) => `<g transform="translate(${t(x)} ${t(y)}) rotate(${r}) scale(${t(sc)})"><path d="M0,0 C3,-6 9,-8 13,-5 C16,-3 15,1 12,1 C10,1 10,-2 12,-2" fill="none" stroke="${p.b}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M3,-4 C0,-9 2,-12 4,-13 C6,-10 6,-7 3,-4Z M8,-7 C9,-12 13,-13 15,-12 C14,-9 11,-7 8,-7Z M1,-1 C-4,-2 -6,1 -6,3 C-3,4 0,2 1,-1Z" fill="${p.a}"/></g>`;
      return open(44) + vn(8, 18, -10, 1) + vn(30, 40, 20, .9) + `</pattern>`;
    }
    // (picky run2: Ochre Sprigs and Linen Roses were one print in two grounds) Linen Roses: small rosebuds with a
    // swirl, two leaves each, a scatter of tiny dots between, in a half-drop
    if (p.kind === "rosebud") {
      const rb = (x, y, r) => `<g transform="translate(${t(x)} ${t(y)}) rotate(${r}) scale(${k})"><path d="M0,3 C-5,2 -8,5 -8,8 C-4,8 -1,6 0,3Z M0,3 C5,2 8,5 8,8 C4,8 1,6 0,3Z" fill="${p.b}"/>` +
        `<circle cx="0" cy="0" r="3.8" fill="${p.a}"/><path d="M-1.6,.4 C-1.8,-1.6 1.4,-2 1.6,-.2 C1.8,1.2 .2,1.6 -.4,.6" fill="none" stroke="${p.c}" stroke-width="1" stroke-linecap="round"/></g>`;
      return open(40) + rb(10, 12, -10) + rb(30, 32, 12) + `<circle cx="${t(30)}" cy="${t(10)}" r="${t(1.2)}" fill="${p.b}"/><circle cx="${t(10)}" cy="${t(32)}" r="${t(1.2)}" fill="${p.b}"/><circle cx="${t(20)}" cy="${t(22)}" r="${t(.9)}" fill="${p.a}"/></pattern>`;
    }
    if (p.kind === "diamond") {
      // small diamonds in a half-drop, each with a soft dot of the second tone (a tile print)
      const dm = (x, y) => `<path d="M${t(x)},${t(y - 6)} L${t(x + 5)},${t(y)} L${t(x)},${t(y + 6)} L${t(x - 5)},${t(y)}Z" fill="${p.a}"/>`;
      // (picky run2: the quilt's diamonds faded into the ochre) a quilt print can carry a running stitch inside each
      const st = (x, y) => p.st ? `<path d="M${t(x)},${t(y - 3.6)} L${t(x + 3)},${t(y)} L${t(x)},${t(y + 3.6)} L${t(x - 3)},${t(y)}Z" fill="none" stroke="${p.st}" stroke-width="${t(.8)}" stroke-dasharray="${t(1.2)} ${t(1)}"/>` : "";
      return open(26) + dm(6.5, 6.5) + dm(19.5, 19.5) + st(6.5, 6.5) + st(19.5, 19.5) + `<circle cx="${t(19.5)}" cy="${t(6.5)}" r="${t(1.8)}" fill="${p.b || p.a}"/><circle cx="${t(6.5)}" cy="${t(19.5)}" r="${t(1.8)}" fill="${p.b || p.a}"/></pattern>`;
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
    { id: "ochre", name: "Ochre Tiles", kind: "diamond", base: "#d9b878", a: "#bc9658", b: "#a8543a", st: "#ead4a2" },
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
    { id: "linen", name: "Linen Roses", kind: "rosebud", base: "#ece0c4", a: "#d3a596", b: "#a8ae86", c: "#b88274" },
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
    { id: "pressed", name: "Pressed Flower" }, { id: "sunset", name: "Little Painting" },
    // (Jaime: "why is a lion's photo for the shelf picture?") it was one fixed option, always Lion; now any of these friends
    { id: "lion", name: "Lion's Photo", photo: { id: "lion", bg: "#e6cc96" } }, { id: "ph-cheese", name: "Cheese's Photo", photo: { id: "cheese", bg: "#dcbcae" } },
    { id: "ph-snowpig", name: "Snowball's Photo", photo: { id: "snowpig", bg: "#c4d2b4" } }, { id: "ph-hazel", name: "Hazel's Photo", photo: { id: "hazel", bg: "#b9c8d6" } },
    { id: "ph-rosie", name: "Rosie's Photo", photo: { id: "rosie", bg: "#c8bfd2" } }, { id: "ph-luigi", name: "Luigi's Photo", photo: { id: "luigi", bg: "#e2c9a8" } },
  ];
  const FLOORS = [
    { id: "oak", name: "Honey Oak", a: "#c48e58", b: "#a8743f", c: "#d8a874" }, { id: "walnut", name: "Walnut", a: "#8a5a3a", b: "#74482d", c: "#9e6c48" },
    { id: "weathered", name: "Weathered Pine", a: "#a89a84", b: "#8f8270", c: "#bdb09a" }, { id: "maple", name: "Maple", a: "#d8b07c", b: "#c09460", c: "#e6c496" },
    { id: "sage", name: "Painted Sage", a: "#a3af8b", b: "#8f9b78", c: "#b6c19f" },
  ];
  // rugs: real woven rugs in muted, room-friendly tones (Jaime: the old ones were "an eyesore"). a field, b motif,
  // c second motif / guard, d border ground. style picks the weave: kilim, persian, braided, flatweave, oushak
  // rugs: the shared kit's woven rugs in muted palettes for this room (pal: b border, g guard, f field, m motif,
  // a accent, e light, fr fringe; braided cols: [colour, darker] x3)
  const RUGS = [
    { id: "kilim", name: "Madder Kilim", style: "kilim", pal: { b: "#7e4a38", g: "#e0d2b0", f: "#a8604a", m: "#56657a", a: "#c9a45a", e: "#e6dac0", fr: "#e0d2b0" } },
    { id: "indigo", name: "Indigo Medallion", style: "persian", motif: "lobed", pal: { b: "#7e4a38", g: "#e0d2b0", f: "#56657a", m: "#c4a066", a: "#a65e48", e: "#e6d8b8", fr: "#e0d2b0" } },
    { id: "sage", name: "Sage Braided", style: "braided", cols: [["#8a9a72", "#6e7a55"], ["#d9cfb2", "#b9ae90"], ["#b59a7a", "#937a5c"]] },
    { id: "ochre", name: "Ochre Runner", style: "runner", pal: { b: "#4f5f82", g: "#efe2c2", f: "#c9a45a", m: "#7a5a42", a: "#a8604a", e: "#f4ead0", fr: "#efe2c2" } },
    { id: "rose", name: "Faded Rose", style: "persian", motif: "sun", pal: { b: "#7d8a62", g: "#ece2cc", f: "#c99a8c", m: "#ece2cc", a: "#a8706a", e: "#f4ead0", fr: "#e6dac0" } },
  ];
  const SNACKS = [
    { id: "cookies", name: "Milk and Cookies" }, { id: "berries", name: "Strawberries" }, { id: "cocoa", name: "Hot Cocoa" },
    { id: "toast", name: "Honey Toast" }, { id: "cupcake", name: "Cupcake" }, { id: "pizza", name: "Pizza Slice" },
  ];
  // (Jaime 2026-12-27: "we have to add a snack bowl for the bed. So you can put a snack on your bed") a little bowl on the quilt
  const BEDSNACKS = [
    { id: "popcorn", name: "Popcorn" }, { id: "cookies", name: "Choc Chip Cookies" }, { id: "berries", name: "Strawberries" },
    { id: "crackers", name: "Fish Crackers" }, { id: "candy", name: "Wrapped Sweets" }, { id: "none", name: "No Bowl" },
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

  // (Jaime 2026-12-27: "the strawberries are super goofy") the racer's treasure strawberry (racer/js/treasures.js),
  // in SVG and the room's muted colours: a plump heart-shouldered berry, a shade crescent, seeds, a shine, a leafy cap.
  // Its middle at (x, y); s = 1 is the racer's 100-unit box (the berry about 70 across); lw its outline at the final size.
  const BERRY_B = "M50,90 C26,82 12,58 17,41 C21,27 37,24 50,29 C63,24 79,27 83,41 C88,58 74,82 50,90Z";
  function strawberry(x, y, s, rot = 0, lw = 1.4) {
    const id = R.uid("sb"), L = lw / s;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-50 -58)"><clipPath id="${id}"><path d="${BERRY_B}"/></clipPath>` +
      `<path d="${BERRY_B}" fill="#c4574f"/><g clip-path="url(#${id})"><ellipse cx="66" cy="70" rx="26" ry="24" fill="#a8463f"/><ellipse cx="56" cy="56" rx="28" ry="27" fill="#c4574f"/></g>` +
      `<path d="${BERRY_B}" fill="none" stroke="${INK}" stroke-width="${L}" stroke-linejoin="round"/>` +
      [[33, 44, -23], [50, 42, 0], [67, 44, 23], [27, 58, -29], [42, 56, -11], [58, 56, 11], [73, 58, 29], [36, 70, -17], [50, 70, 0], [64, 70, 17], [50, 82, 0]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="2.6" ry="3.8" transform="rotate(${r} ${a} ${b})" fill="#e6cc96"/>`).join("") +
      `<ellipse cx="30" cy="44" rx="4.5" ry="8" transform="rotate(29 30 44)" fill="#f5ecd6" opacity=".8"/>` +
      [[36, 28, 13, 5.5, -20], [64, 28, 13, 5.5, 20], [44, 24, 5.5, 10, -29], [56, 24, 5.5, 10, 29]].map(([a, b, rx, ry, r]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${a} ${b})" fill="#7d9a5a" stroke="${INK}" stroke-width="${L * .8}"/>`).join("") +
      `<ellipse cx="50" cy="27" rx="9" ry="5" fill="#7d9a5a"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="${INK}" stroke-width="${L * 1.9}" stroke-linecap="round"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="#5d7a45" stroke-width="${L * .8}" stroke-linecap="round"/></g>`;
  }
  // (Jaime: "this fern is totally different from our other fern") the Conservatory's fern frond (room-conservatory.js
  // fernFrond, the same drawing and greens): an arching rib with paired leaflets that taper to the tip
  const FG2 = "#6e9a52", FG3 = "#97b872", FG4 = "#5d8a50", FGD = "#3f6338";
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  function fernFrond(len, a) {
    const P0 = [0, 0], P1 = [len * .5, -len * .2], P2 = [len, len * .12];
    const at = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const tan = (t) => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
    let lo = "", hi = "";
    const n = Math.max(7, Math.round(len / 6));
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), [x, y] = at(t), th = tan(t) * 180 / Math.PI, l = (len * .2) * (1 - t * .8) + 2.5, w = l * .32;
      lo += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(th + 90 + 58).toFixed(0)})"><path d="${leafP(l, w)}" fill="${FG4}"/></g>`;
      hi += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(th + 90 - 58).toFixed(0)})"><path d="${leafP(l, w)}" fill="${i % 2 ? FG2 : FG3}"/></g>`;
    }
    const tip = at(.98);
    return `<g transform="rotate(${a})">${lo}<path d="M0,0 Q${P1[0].toFixed(1)},${P1[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)}" fill="none" stroke="${FGD}" stroke-width="1.6"/>${hi}</g>`;
  }

  // ---------- the Cottage's own small drawings, kept as they are (shown muted) ----------
  // ---------- drawing bits ----------
  // (Jaime: "they're not that well drawn") the bedtime snacks redrawn as real food: each on its plate or in its cup
  // (Jaime 2026-12-27: "at least a level better", like the Dim Sums, Cookie Box and Sweet Sleuth food) each snack in the
  // house food style: a lit top and a shaded underside as flat shapes, a short cream gloss stroke and dot, real texture
  // (chunky chips, crumbs, seeds, crust bubbles), on a glazed plate with a rim line and a shaded foot
  function snack(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const gloss = (d, c = "#fffaf0", dot) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>` + (dot ? `<circle cx="${dot[0]}" cy="${dot[1]}" r="1" fill="${c}" opacity=".9"/>` : "");
    const plate = (rx = 24) => `<ellipse cx="0" cy="-2" rx="${rx * .62}" ry="${rx / 6}" fill="#c9bb9c" ${S(1.6)}/><ellipse cx="0" cy="-3.6" rx="${rx}" ry="${rx / 4}" fill="#efe4cc" ${S(2)}/>` +
      `<ellipse cx="0" cy="-4.2" rx="${rx * .66}" ry="${rx / 8.4}" fill="#e2d6bc"/><path d="M${-rx + 2.4},-3.6 C${-rx / 2},-.4 ${rx / 2},-.4 ${rx - 2.4},-3.6" fill="none" stroke="#8399ae" stroke-width="1.3"/>` +
      `<path d="M${-rx * .74},-6.4 C${-rx * .5},-8 ${-rx * .2},-8.6 0,-8.6" fill="none" stroke="#fffaf0" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
    // a chocolate chip cookie lying flat (the Cookie Box chocolate chip): a baked side, a golden top with a lighter
    // middle, chunky dark chips each with a lit corner, a crack, a crumb
    const chip = (cx, cy, r = 1) => `<path d="M${(cx - 1.8 * r).toFixed(1)},${(cy + .4 * r).toFixed(1)} l${(.8 * r).toFixed(1)},${(-1.6 * r).toFixed(1)} l${(2 * r).toFixed(1)},${(-.3 * r).toFixed(1)} l${(.7 * r).toFixed(1)},${(1.5 * r).toFixed(1)} l${(-1.4 * r).toFixed(1)},${(1 * r).toFixed(1)}Z" fill="#5e3e2a"/><path d="M${(cx - .9 * r).toFixed(1)},${(cy - .8 * r).toFixed(1)} l${(1 * r).toFixed(1)},${(-.2 * r).toFixed(1)}" stroke="#8a5a3a" stroke-width=".9" stroke-linecap="round"/>`;
    const cookie = (cx, cy, r) => `<ellipse cx="${cx}" cy="${cy + 2}" rx="${r}" ry="${r * .42}" fill="#a8743f" ${S(1.6)}/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .4}" fill="#d4a05e" ${S(1.6)}/>` +
      `<ellipse cx="${cx - r * .12}" cy="${cy - r * .06}" rx="${r * .62}" ry="${r * .22}" fill="#e0b472"/>` +
      `<path d="M${cx - r * .3},${cy + r * .14} l${r * .14},${-r * .1} l${r * .12},${r * .08}" fill="none" stroke="#b8803e" stroke-width="1" stroke-linecap="round"/>` +
      [[-.52, .02, 1.3], [.1, -.18, 1.2], [.52, .06, 1.35], [-.08, .2, 1.1]].map(([u, v, q]) => chip(cx + u * r, cy + v * r, q * r / 11)).join("");
    // a round cookie standing on its edge, face on (the Cookie Box chocolate chip): a baked rim, a golden face with a
    // lighter middle, big chunky chips, a crack
    const bigChip = (cx, cy, r, rot) => `<path transform="translate(${cx} ${cy}) rotate(${rot}) scale(${r})" d="M-1,-1.2 C-.2,-1.9 1.3,-1.6 1.4,-.4 C1.6,.8 .6,1.5 -.4,1.3 C-1.5,1.1 -1.9,-.3 -1,-1.2Z" fill="#5e3e2a"/><path transform="translate(${cx} ${cy}) rotate(${rot}) scale(${r})" d="M-.6,-.9 L.4,-1.1" stroke="#8a5a3a" stroke-width="${(.5 / r).toFixed(2)}" stroke-linecap="round"/>`;
    const faceCookie = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#c48e58" ${S(1.8)}/><circle cx="${cx - .5}" cy="${cy - .5}" r="${r - 1.8}" fill="#d9a862"/><circle cx="${cx - 1.6}" cy="${cy - 1.6}" r="${r * .46}" fill="#e4b878"/>` +
      `<path d="M${cx + r * .1},${cy + r * .5} l${r * .16},${-r * .14} l${r * .14},${r * .08}" fill="none" stroke="#b8803e" stroke-width="1" stroke-linecap="round"/>` +
      [[-.42, -.34, 20], [.32, -.44, -30], [.4, .2, 60], [-.36, .3, 110], [.0, -.02, -70]].map(([u, v, rt]) => bigChip(cx + u * r, cy + v * r, r * .16, rt)).join("");
    if (id === "cookies") return g(`<g transform="translate(-9 0)">${plate(15)}${cookie(0, -7, 12)}${cookie(1, -12, 11)}</g>` + faceCookie(-11, -24, 10) +
      // a glass of milk on the table beside the plate: a little wider at the rim, a shaded right side, a thick base, the
      // milk's round surface and a glint
      `<path d="M12,-1 L10,-38 H30 L28,-1Z" fill="#dfe8e6" ${S(2)}/><path d="M11.7,-6 L10.8,-30 H29.2 L28.3,-6Z" fill="#f5ecd6"/>` +
      `<path d="M24,-30 H29.2 L28.3,-6 H23.4Z" fill="#d9ccb0"/><path d="M12,-5 H28" stroke="#c4d0cc" stroke-width="2.4"/><ellipse cx="20" cy="-30" rx="9.2" ry="2" fill="#fffaf0" ${S(1.2)}/>` +
      `<path d="M13.4,-34 L14.2,-12" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/><path d="M12,-1 L10,-38 H30 L28,-1Z" fill="none" ${S(2)}/>`);
    if (id === "berries") return g(`<ellipse cx="0" cy="-1" rx="13" ry="2.6" fill="#5e7590" ${S(1.6)}/>` +
      `<path d="M-20,-12 H20 C19,-3 12,0 0,0 C-12,0 -19,-3 -20,-12Z" fill="#8399ae" ${S(2)}/>` +
      `<ellipse cx="0" cy="-12" rx="20" ry="4.6" fill="#5e7590" ${S(1.8)}/>` + strawberry(-9, -16, .2, -24, 1.3) + strawberry(9, -16, .2, 22, 1.3) + strawberry(0, -21, .22, -4, 1.3) +
      // a halved berry on the rim, its pale heart showing, and a loose leaf
      `<g transform="translate(15 -14) rotate(18)"><path d="M0,7 C-5.6,3 -6,-3 -3,-5 C-1.4,-6 1.4,-6 3,-5 C6,-3 5.6,3 0,7Z" fill="#c4574f" ${S(1.2)}/><path d="M0,5 C-3.4,2.4 -3.6,-2 -1.8,-3.4 C-.6,-4 .6,-4 1.8,-3.4 C3.6,-2 3.4,2.4 0,5Z" fill="#efd0c4"/><path d="M0,3.6 V-2.4" stroke="#d9958a" stroke-width="1.2" stroke-linecap="round"/></g>` +
      `<path d="M-20,-12 C-19,-3 -12,0 0,0 C12,0 19,-3 20,-12 C14,-8.6 -14,-8.6 -20,-12Z" fill="#8399ae" ${S(1.8)}/><path d="M6,-1.2 C12,-2.4 17,-5 19,-10 C16,-8.4 11,-7.6 6,-7.4Z" fill="#6b82a0"/>` +
      `<path d="M-17,-7.4 C-11,-5 11,-5 17,-7.4" fill="none" stroke="#efe4cc" stroke-width="2.2"/>`);
    if (id === "cocoa") return g(plate(20) + `<path d="M13,-29 C25,-29 25,-12 13,-13" fill="none" stroke="${INK}" stroke-width="7"/><path d="M13,-29 C25,-29 25,-12 13,-13" fill="none" stroke="#efe4cc" stroke-width="3.2"/>` +
      `<path d="M-14,-35 H14 V-12 C14,-7 9,-5 0,-5 C-9,-5 -14,-7 -14,-12Z" fill="#efe4cc" ${S(2)}/><path d="M6,-35 H14 V-12 C14,-8 11,-6 6,-5.4Z" fill="#d9ccb0"/>` +
      `<path d="M-14,-25 H14" stroke="#b85a4a" stroke-width="2.6"/><path d="M-6,-25 v-.1 M0,-25 v-.1 M6,-25 v-.1" stroke="#efe4cc" stroke-width="1.6" stroke-linecap="round"/><path d="M-14,-35 H14 V-12 C14,-7 9,-5 0,-5 C-9,-5 -14,-7 -14,-12Z" fill="none" ${S(2)}/>` +
      `<ellipse cx="0" cy="-35" rx="14" ry="4.6" fill="#efe4cc" ${S(1.8)}/><ellipse cx="0" cy="-34.6" rx="11.8" ry="3.4" fill="#6a3e2a"/><path d="M-7,-34 C-4,-36.4 2,-36.4 6,-34" fill="none" stroke="#9a6446" stroke-width="1.2" stroke-linecap="round"/>` +
      // two marshmallows bobbing, each with its shaded side
      `<g transform="rotate(-12 -6.5 -37)"><rect x="-10" y="-39.6" width="6" height="5" rx="1.4" fill="#f5ecd6" ${S(1.3)}/><path d="M-5.6,-39 H-4.2 V-35 H-5.6Z" fill="#e2d6bc"/></g>` +
      `<g transform="rotate(14 6 -36)"><rect x="3.4" y="-38.6" width="5.4" height="4.8" rx="1.4" fill="#efe4cc" ${S(1.3)}/><path d="M7.2,-38 H8.4 V-34.2 H7.2Z" fill="#e2d6bc"/></g>` +
      `<path class="rm-steam" d="M-5,-45 C-9,-50 -2,-53 -5,-59 M5,-45 C1,-50 8,-53 5,-59" fill="none" stroke="#c9b6a8" stroke-width="2.2" stroke-linecap="round"/>` + gloss("M-10.6,-30 V-15", "#fffaf0", [-10.6, -12]));
    if (id === "toast") return g(plate(23) + `<path d="M-15,-6 V-28 C-21,-30 -21,-42 -11,-42 H11 C21,-42 21,-30 15,-28 V-6Z" fill="#b8803e" ${S(2)}/>` +
      `<path d="M-13,-28.6 C-18,-31 -17,-40 -10,-40 H10 C17,-40 18,-31 13,-28.6" fill="none" stroke="#d4a05e" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M-11,-9 V-29 C-15,-31 -15,-38 -8,-38 H8 C15,-38 15,-31 11,-29 V-9Z" fill="#efd6a6"/><path d="M4,-9 H11 V-29 C13,-30 14,-33 12.6,-35 C11,-31 8,-30 4,-29Z" fill="#e0c08a"/>` +
      // the toasted crumb: little bubbles, a butter pat melting, honey running down to the plate
      [[-7, -33], [5, -21], [-6, -14], [7, -33], [-8, -22], [2, -12]].map(([a, b2]) => `<ellipse cx="${a}" cy="${b2}" rx="1.1" ry=".7" fill="#d9b47a"/>`).join("") +
      `<path d="M-8,-31 C-4,-35 6,-34 7,-28 C8,-23 4,-22 3,-19 C2.6,-17 3.4,-15 2,-13.6 C.4,-12.4 -1.2,-14 -.6,-16 C-.2,-18 -2,-20 -4,-21 C-7,-23 -9,-25 -8,-31Z" fill="#d4a843" ${S(1.4)}/><path d="M7,-25 C9,-23 9.4,-20 8,-19 C6.6,-18.6 6.4,-21 7,-25Z" fill="#d4a843" ${S(1.1)}/>` +
      `<rect x="-5" y="-33.6" width="7" height="4.4" rx="1.2" fill="#f3e2a8" ${S(1.2)} transform="rotate(-8 -1.5 -31.4)"/>` + gloss("M-5,-27 q2,-1.6 4,-1", "#f3e2a8", [3, -24]) +
      // a honey dipper lying on the plate
      `<path d="M16,-5 L28,-13" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M16,-5 L28,-13" stroke="#c48e58" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="14" cy="-4" rx="4.6" ry="3.6" transform="rotate(-34 14 -4)" fill="#c48e58" ${S(1.4)}/><path d="M11.4,-6 l4,3.6 M13.4,-7.4 l3.6,3.4" stroke="#8a5a3a" stroke-width="1.1"/><path d="M11,-1.6 q1,1.6 2.6,.6" fill="none" stroke="#d4a843" stroke-width="1.6" stroke-linecap="round"/>`);
    if (id === "cupcake") return g(`<ellipse cx="0" cy="-.4" rx="13" ry="2.4" fill="#5a3e2a" opacity=".18"/><path d="M-14,-18 L-10,0 H10 L14,-18Z" fill="#8399ae" ${S(2)}/>` +
      [[-14, -9.4], [-4.6, 0], [4.6, 9.4]].map(([u0, u1], i) => `<path d="M${u0},-17.8 L${u0 * .72},-.2 H${u1 * .72} L${u1},-17.8Z" fill="${i === 2 ? "#6b82a0" : "#a3b6c8"}" opacity="${i === 1 ? .0 : .7}"/>`).join("") +
      [-9.4, -4.6, 0, 4.6, 9.4].map((u) => `<path d="M${u},-17.6 L${u * .72},-.4" stroke="#5e7590" stroke-width="1.4"/>`).join("") + `<path d="M-14,-18 L-10,0 H10 L14,-18Z" fill="none" ${S(2)}/>` +
      // the frosting piped in three rounds, each smaller, each with a shaded underside and a gloss
      `<path d="M-17,-18 C-20,-24 -14,-26 -8,-25 C-6,-28 6,-28 8,-25 C14,-26 20,-24 17,-18 C10,-15 -10,-15 -17,-18Z" fill="#dcb0a2" ${S(1.8)}/><path d="M-15,-18.4 C-9,-16.4 9,-16.4 15,-18.4 C10,-20 -10,-20 -15,-18.4Z" fill="#c99a8c"/>` +
      `<path d="M-13,-24 C-15,-30 -9,-32 -4,-31 C-2,-34 5,-34 7,-31 C12,-32 15,-28 12,-24 C6,-22 -7,-22 -13,-24Z" fill="#e3c4b6" ${S(1.8)}/><path d="M-11,-24.2 C-5,-22.8 6,-22.8 10.6,-24.2 C6,-25.6 -6,-25.6 -11,-24.2Z" fill="#d3ab9c"/>` +
      `<path d="M-8,-30 C-9,-36 -3,-39 0,-38 C4,-39 9,-36 7,-30 C3,-28 -4,-28 -8,-30Z" fill="#dcb0a2" ${S(1.8)}/>` +
      gloss("M-4.6,-34 q.8,-1 2,-1.2", "#f3dcd2") +
      `<path d="M-11,-20.6 l2,-1 M7,-21.4 l2,1 M-1,-21 l2,0 M5,-27.6 l1.6,-1.2" stroke-width="1.6" stroke-linecap="round" stroke="#7d97b5"/><path d="M-7,-27 l1.6,1 M9,-25 l-1.6,1 M2,-33 l1.4,.8" stroke-width="1.6" stroke-linecap="round" stroke="#d4a843"/>` +
      `<path d="M1,-42 C2,-47 5,-49 8,-49" fill="none" ${S(1.6)}/><circle cx="0.6" cy="-40" r="4.6" fill="#b84a40" ${S(1.6)}/><path d="M1.6,-36.4 a4,4 0 0 0 3.4,-3" fill="none" stroke="#963a34" stroke-width="1.6"/><path d="M-1.4,-42 q1,-1 2.2,-1" fill="none" stroke="#f5ecd6" stroke-width="1.2" stroke-linecap="round"/>`);
    // pizza: a slice on a plate, its crust rolled at the back with toasty spots, cheese melting over the edge and a
    // stretched string, pepperoni with darker rims, basil with a vein
    return g(plate(24) + `<path d="M-19,-11 L2,-35 L21,-11 C10,-8 -8,-8 -19,-11Z" fill="#e2b45e" ${S(2)}/><path d="M-16,-12 L2,-32 L18,-12 C8,-9 -7,-9 -16,-12Z" fill="#efcf7a"/>` +
      `<path d="M2,-32 L18,-12 C14,-11 11,-10.6 8,-10.4Z" fill="#e2bd66"/>` + [[-4, -20], [10, -21], [-9, -15], [4, -29]].map(([a, b2]) => `<ellipse cx="${a}" cy="${b2}" rx="1.6" ry="1" fill="#e9c066"/>`).join("") +
      `<path d="M-21,-11 C-8,-6 8,-6 23,-11 C24,-7 22,-5 20,-5 C8,-2 -8,-2 -20,-5 C-23,-5 -23,-9 -21,-11Z" fill="#c48e58" ${S(1.8)}/><path d="M-20,-6.6 C-8,-3.6 8,-3.6 20,-6.6" fill="none" stroke="#a8743f" stroke-width="1.2"/>` +
      `<path d="M-14,-8.6 q2,-1 4,0 M4,-8.2 q2,-1 4,0" fill="none" stroke="#e0b07a" stroke-width="1.3" stroke-linecap="round"/><path d="M-12,-5.4 l.1,.1 M10,-5 l.1,.1 M-2,-4.6 l.1,.1" stroke="#8a5a3a" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M-6,-11 C-6,-7 -4,-6 -3.4,-9 M10,-11 C10,-8 12,-7 12.4,-10" fill="#efcf7a" stroke="#efcf7a" stroke-width="2" stroke-linecap="round"/>` +
      [[-6, -16, 3.6], [8, -16, 3.2], [2, -24, 3]].map(([a, b2, r]) => `<circle cx="${a}" cy="${b2}" r="${r}" fill="#a8463f" ${S(1.3)}/><path d="M${a + r * .9},${b2 + r * .3} A${r * .95},${r * .95} 0 0 1 ${a - r * .3},${b2 + r * .9}" fill="none" stroke="#8a3a34" stroke-width="1.2"/><path d="M${a - r * .4},${b2 - r * .2} l.1,.1 M${a + r * .3},${b2 + r * .1} l.1,.1" stroke="#c4675a" stroke-width="1.3" stroke-linecap="round"/><path d="M${a - r * .55},${b2 - r * .45} q${r * .3},${-r * .3} ${r * .7},${-r * .3}" fill="none" stroke="#e0a090" stroke-width="1" stroke-linecap="round"/>`).join("") +
      `<path d="M-1,-17 c-3,-2 -3,-5 0,-6 c3,1 3,4 0,6Z M14,-21 c-2,-3 0,-5 2,-5 c1,2 0,4 -2,5Z" fill="#6e9a52" ${S(1)}/><path d="M-1,-17.6 v-4.6 M14.8,-21.4 l.8,-3.4" stroke="#4e7a3a" stroke-width=".8"/>`);
  }

  // the snack bowl on the bed (its middle at x, sitting on y): a glazed bowl in the quilt's thread blue with a cream band,
  // the snack heaped above the rim, in front of the bowl's back and behind its front lip
  function bowl(id, x, y, k = 1) {
    if (id === "none") return "";
    // (Jaime: "at least a level better") each filling in the house food style: lit and shaded sides as flat shapes,
    // texture (kernels' hulls, chunky chips, salt, twisted wrappers), a cream gloss on the shiny ones
    let fill = "";
    if (id === "popcorn") {   // big puffed kernels: three or four puffs each, a soft butter heart, the odd brown hull
      const pk = (a, b, r, rot, t) => `<g transform="translate(${a} ${b}) rotate(${rot}) scale(${r})">` +
        `<path d="M-4.6,1.6 C-6.4,-1 -4.6,-4.4 -1.6,-3.6 C-1,-6.2 3,-6.4 3.6,-3.4 C6.4,-3 6.6,1 4,2 C3.6,4.6 -.4,5.2 -1.6,3.4 C-3.6,4.4 -5.6,3.2 -4.6,1.6Z" fill="${t ? "#f3e6c4" : "#f5ecd6"}" stroke="${INK}" stroke-width="${(1.2 / r).toFixed(2)}" stroke-linejoin="round"/>` +
        `<path d="M1.6,-2.4 l1.4,-.4 .4,1 -1.2,.4Z M-3.2,1 l1,-.6 .6,.9 -1,.4Z" fill="#e6cc80"/>` + (t === 2 ? `<path d="M2.6,1.6 l1.6,.4 -.6,1.2Z" fill="#a8743f"/>` : "") + `</g>`;
      fill = [[-11, -15, 1.25, 10, 0], [0, -16, 1.3, -20, 2], [11, -15, 1.2, 30, 1], [-6, -23, 1.25, 50, 1], [6, -23, 1.25, -30, 0], [0, -29, 1.15, 15, 2]].map(([a, b, r, rot, t]) => pk(a, b, r, rot, t)).join("");
    } else if (id === "cookies") {   // three chocolate chip cookies leaning in the bowl: a baked rim, a lighter middle, chunky chips
      const ch = (a, b, q) => `<path d="M${(a - 1.8 * q).toFixed(1)},${(b + .4 * q).toFixed(1)} l${(.8 * q).toFixed(1)},${(-1.7 * q).toFixed(1)} l${(2.1 * q).toFixed(1)},${(-.2 * q).toFixed(1)} l${(.6 * q).toFixed(1)},${(1.6 * q).toFixed(1)} l${(-1.5 * q).toFixed(1)},${(1 * q).toFixed(1)}Z" fill="#5e3e2a"/><path d="M${(a - .8 * q).toFixed(1)},${(b - .9 * q).toFixed(1)} l${(1 * q).toFixed(1)},${(-.2 * q).toFixed(1)}" stroke="#8a5a3a" stroke-width=".8" stroke-linecap="round"/>`;
      const ck = (a, b, rot) => `<g transform="rotate(${rot} ${a} ${b})"><ellipse cx="${a}" cy="${b}" rx="9.4" ry="8.6" fill="#c48e58" ${S(1.5)}/><ellipse cx="${a - .6}" cy="${b - .6}" rx="7.4" ry="6.6" fill="#d9a862"/><ellipse cx="${a - 1.6}" cy="${b - 1.8}" rx="4" ry="3.2" fill="#e4b878"/>` +
        `<path d="M${a - 6},${b + 3.4} C${a - 2},${b + 6.2} ${a + 3},${b + 6.2} ${a + 7},${b + 2.4}" fill="none" stroke="#a8743f" stroke-width="1.3" stroke-linecap="round"/>` +
        [[-3.6, -3], [3, -4], [1, 1.6], [-4.4, 2.4], [5.4, 1]].map(([u, v]) => ch(a + u, b + v, 1)).join("") + `<path d="M${a - 6},${b - 3.4} q1.6,-2.4 4,-3" fill="none" stroke="#f3dcae" stroke-width="1.2" stroke-linecap="round"/></g>`;
      fill = ck(-8, -17, -14) + ck(9, -18, 16) + ck(0, -23, 4) + `<path d="M-15,-12.4 l1.2,-.8 .6,1Z M12,-12 l1,-.8 .6,1Z" fill="#c48e58"/>`;
    } else if (id === "berries") {   // the racer's strawberries, heaped, one leaf tucked in
      fill = `<path d="M-15,-14 C-20,-20 -15,-25 -9,-22 C-10,-18 -12,-16 -15,-14Z M15,-14 C20,-19 16,-24 11,-21 C12,-18 13,-16 15,-14Z" fill="#7d9a5a" ${S(1)}/>` + strawberry(-8, -16, .21, -22, 1.3) + strawberry(8, -16, .21, 20, 1.3) + strawberry(0, -23, .23, -4, 1.3) +
        `<g transform="translate(0 -12) rotate(-8)"><path d="M0,5 C-4.4,2.4 -4.6,-2 -2.4,-3.6 C-1,-4.4 1,-4.4 2.4,-3.6 C4.6,-2 4.4,2.4 0,5Z" fill="#c4574f" ${S(1.1)}/><path d="M0,3.8 C-3,1.8 -3.2,-1.6 -1.6,-2.7 C-.6,-3.2 .6,-3.2 1.6,-2.7 C3.2,-1.6 3,1.8 0,3.8Z" fill="#f2c8bc"/><path d="M0,2.8 C-1,1 -1,-1 0,-2.2 C1,-1 1,1 0,2.8Z" fill="#e0938a"/>` +
        [[-2.2, -1.4], [2.2, -1.4], [-2.4, .8], [2.4, .8], [-1.2, 2.6], [1.2, 2.6]].map(([u, v]) => `<ellipse cx="${u}" cy="${v}" rx=".35" ry=".55" fill="#e6cc96"/>`).join("") + `</g>`;
    } else if (id === "crackers") {   // goldfish crackers: four big clear fish, each a plump body, a forked tail, a dot eye
      // and a smile, a baked darker belly
      const fc = (a, b, rot, f) => `<g transform="translate(${a} ${b}) rotate(${rot})">` +
        `<path d="M5,0 L11,-5 C9.6,-1.6 9.6,1.6 11,5Z" fill="${f}" ${S(1.3)}/>` +
        `<path d="M-8,0 C-6.4,-5.6 2.4,-6 6,0 C2.4,6 -6.4,5.6 -8,0Z" fill="${f}" ${S(1.4)}/><path d="M-5.6,2.6 C-2,4.6 2,4.2 4.6,1.4" fill="none" stroke="#b8743e" stroke-width="1.4" stroke-linecap="round"/>` +
        `<circle cx="-4" cy="-1.2" r="1.2" fill="${INK}"/><path d="M-7,1 q1,.8 2,0" fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/></g>`;
      fill = fc(-8, -15, 8, "#dca860") + fc(8, -16, 172, "#d39a52") + fc(-3, -23, -10, "#d39a52") + fc(7, -26, 196, "#dca860");
    } else if (id === "candy") {   // wrapped sweets: twisted ends with pleats, a gloss on each, a striped one, two peppermints
      const wr = (a, b, f, d, rot, stripe) => `<g transform="rotate(${rot} ${a} ${b})"><path d="M${a - 9.6},${b - 3.8} L${a - 4},${b} L${a - 9.6},${b + 3.8} C${a - 8.6},${b + 1.2} ${a - 8.6},${b - 1.2} ${a - 9.6},${b - 3.8}Z M${a + 9.6},${b - 3.8} L${a + 4},${b} L${a + 9.6},${b + 3.8} C${a + 8.6},${b + 1.2} ${a + 8.6},${b - 1.2} ${a + 9.6},${b - 3.8}Z" fill="${f}" ${S(1.1)}/>` +
        `<path d="M${a - 8.4},${b - 1.6} L${a - 5},${b} M${a + 8.4},${b - 1.6} L${a + 5},${b} M${a - 8.4},${b + 1.6} L${a - 5},${b} M${a + 8.4},${b + 1.6} L${a + 5},${b}" stroke="${d}" stroke-width=".8"/>` +
        `<ellipse cx="${a}" cy="${b}" rx="5.6" ry="4.4" fill="${f}" ${S(1.3)}/><path d="M${a - 1},${b + 4} C${a + 3},${b + 4} ${a + 5.4},${b + 2} ${a + 5.4},${b - .4} C${a + 3},${b + 1.6} ${a},${b + 2.6} ${a - 3},${b + 3.2}Z" fill="${d}"/>` +
        (stripe ? `<circle cx="${a - 2.6}" cy="${b + .4}" r="1" fill="#efe4cc"/><circle cx="${a + 1}" cy="${b - 1.6}" r="1" fill="#efe4cc"/><circle cx="${a + 2.2}" cy="${b + 1.8}" r="1" fill="#efe4cc"/>` : "") +
        `<path d="M${a - 2.8},${b - 1.8} q1.6,-1.4 3.4,-.8" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round" opacity=".85"/></g>`;
      const pm = (a, b, r) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#f5ecd6" ${S(1.3)}/>` + [0, 1, 2].map((j) => { const t0 = j * 2.094 - 1.4, t1 = t0 + 1.05; return `<path d="M${a},${b} L${(a + r * Math.cos(t0)).toFixed(1)},${(b + r * Math.sin(t0)).toFixed(1)} A${r},${r} 0 0 1 ${(a + r * Math.cos(t1)).toFixed(1)},${(b + r * Math.sin(t1)).toFixed(1)}Z" fill="#b85a4a"/>`; }).join("") +
        `<circle cx="${a}" cy="${b}" r="${r}" fill="none" ${S(1.3)}/><path d="M${a - r * .6},${b - r * .3} q${r * .2},${-r * .4} ${r * .6},${-r * .5}" fill="none" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>`;
      fill = wr(-9, -15, "#d4a843", "#b8902e", -12) + wr(8, -16, "#8a5a7a", "#6e4462", 16, true) + pm(-1, -16, 5.4) + wr(-4, -22, "#7d97b5", "#5f7a9c", 24) + wr(7, -23, "#7d8f55", "#647440", -20, true) + pm(13, -13, 4.2);
    }
    return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="19" ry="3" fill="#5a3e2a" opacity=".18"/>` +
      `<ellipse cx="0" cy="-13" rx="19" ry="5" fill="#5e7590" ${S(1.8)}/><ellipse cx="0" cy="-12.4" rx="16" ry="3.6" fill="#4f6688"/>` + fill +
      `<path d="M-19,-13 C-18,-3 -10,0 0,0 C10,0 18,-3 19,-13 C14,-9.4 -14,-9.4 -19,-13Z" fill="#8399ae" ${S(1.8)}/>` +
      `<path d="M-17.4,-8 C-12,-5.4 12,-5.4 17.4,-8 L16.4,-5.6 C11,-3.4 -11,-3.4 -16.4,-5.6Z" fill="#efe4cc"/>` +
      `<path d="M-6,-4.6 l1.4,-1.6 1.4,1.6 -1.4,1.6Z M4.6,-4.6 l1.4,-1.6 1.4,1.6 -1.4,1.6Z" fill="#8399ae"/>` +
      `<path d="M-14,-9 C-13,-6 -11,-4 -8,-3" fill="none" stroke="#a9bccb" stroke-width="1.6" stroke-linecap="round"/><path d="M-6,-1.2 h12" ${S(1.4)}/></g>`;
  }

  // a friend's photo: their own character art, head and shoulders, on a soft colour (the plushie stands in until the
  // character art has loaded)
  // (Jaime 2026-12-27: "the photos here are not the friends as styled, but they should be") each friend as the Dress-Up
  // Closet draws them, in their saved outfit (their usual look if they have none): window.COZY_VISIT.drawFriend, framed
  // on the closet's own head circle, widened a little for hats and ears. The plushie stands in if the closet can't draw.
  function photo(p, api, x, y, w, h) {
    const id = api.uid("ph"), V = window.COZY_VISIT;
    let art = "", vb = null;
    try { art = V && V.drawFriend ? V.drawFriend(p.id) || "" : ""; vb = art && V.faceBox ? V.faceBox(p.id) : null; } catch (e) { art = ""; }
    if (art && vb) { const b = vb.split(" ").map(Number), m = b[2] * 1.16; vb = `${(b[0] + b[2] / 2 - m / 2).toFixed(1)} ${(b[1] - b[2] * .12).toFixed(1)} ${m.toFixed(1)} ${m.toFixed(1)}`; }
    else if (art) { const top = (TOPS[p.id] == null ? 30 : TOPS[p.id]) - 12; vb = `10 ${top} 180 180`; }
    const inner = art ? `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMin slice">${art.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, "")}</svg>`
      : `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="10 20 180 180" preserveAspectRatio="xMidYMin slice">${api.plush(p.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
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
      // (picky run2: "near-white ground with hot pink, the loudest thing on the shelf") a cross-stitch on linen: the
      // puzzle's colours eased toward the room's muted palette, on a linen ground
      const soft = (hex) => { const a2 = parseInt(hex.slice(1), 16), m = [0xb8, 0xa6, 0x90], ch = (sh, j) => Math.round(((a2 >> sh) & 255) * .66 + m[j] * .34); return "#" + ((1 << 24) | (ch(16, 0) << 16) | (ch(8, 1) << 8) | ch(0, 2)).toString(16).slice(1); };
      let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#efe4cc"/>`;
      rows.forEach((row, r) => [...row].forEach((ch, i) => { const f = P.palette[ch] && /^#[0-9a-f]{6}$/i.test(P.palette[ch]) ? soft(P.palette[ch]) : P.palette[ch]; if (f) s += `<rect x="${(ox + i * c).toFixed(2)}" y="${(oy + r * c).toFixed(2)}" width="${(c + .15).toFixed(2)}" height="${(c + .15).toFixed(2)}" fill="${f}"/>`; }));
      return s;
    }
    if (o.photo) return photo(o.photo, api, x, y, w, h);
    // (picky run2: "one candy-pink circle-petal daisy on a blank card") pressed flowers mounted on cream card, like the
    // wall's pressed fern: a dried stem with two leaves and its veins, a flattened dusty-rose bloom with a darker heart, a
    // small bud, a sprig of seed heads, held with two little paper tabs
    if (o.id === "pressed") { const X = (f) => (x + w * f).toFixed(1), Y = (f) => (y + h * f).toFixed(1), q = w / 34;
      let pf = ""; for (let i = 0; i < 6; i++) { const an = i * 60 + 10; pf += `<ellipse cx="0" cy="-4.2" rx="2.6" ry="4" transform="rotate(${an})" fill="${i % 2 ? "#e0b4aa" : "#e8c2b6"}" stroke="#b8847a" stroke-width=".6"/>`; }
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f2e8d2"/><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="none" stroke="#e2d6bc" stroke-width="1"/>` +
        `<path d="M${X(.5)},${Y(.9)} C${X(.47)},${Y(.7)} ${X(.53)},${Y(.5)} ${X(.5)},${Y(.36)}" fill="none" stroke="#a0a070" stroke-width="1.3"/><path d="M${X(.5)},${Y(.62)} C${X(.6)},${Y(.5)} ${X(.68)},${Y(.36)} ${X(.74)},${Y(.24)}" fill="none" stroke="#8a8a52" stroke-width=".9"/>` +
        `<path d="M${X(.49)},${Y(.74)} C${X(.3)},${Y(.72)} ${X(.22)},${Y(.62)} ${X(.24)},${Y(.56)} C${X(.36)},${Y(.56)} ${X(.46)},${Y(.64)} ${X(.49)},${Y(.74)}Z M${X(.51)},${Y(.66)} C${X(.68)},${Y(.66)} ${X(.76)},${Y(.58)} ${X(.76)},${Y(.52)} C${X(.64)},${Y(.52)} ${X(.54)},${Y(.58)} ${X(.51)},${Y(.66)}Z" fill="#b4c29a" stroke="#8a9670" stroke-width=".6"/>` +
        `<path d="M${X(.47)},${Y(.72)} L${X(.32)},${Y(.62)} M${X(.53)},${Y(.645)} L${X(.68)},${Y(.56)}" stroke="#c4cdb4" stroke-width=".6"/>` +
        [[.74, .24], [.78, .3], [.7, .3]].map(([u, v]) => `<ellipse cx="${X(u)}" cy="${Y(v)}" rx="${(1.2 * q).toFixed(1)}" ry="${(1.8 * q).toFixed(1)}" fill="#c9b07a"/>`).join("") +
        `<g transform="translate(${X(.5)} ${Y(.33)}) scale(${q.toFixed(2)})">${pf}<circle r="2.4" fill="#c48a74"/><circle cx="-.6" cy="-.6" r=".7" fill="#f0d6b0"/></g>` +
        `<path d="M${X(.3)},${Y(.48)} C${X(.26)},${Y(.4)} ${X(.3)},${Y(.34)} ${X(.34)},${Y(.36)} C${X(.36)},${Y(.4)} ${X(.34)},${Y(.46)} ${X(.3)},${Y(.48)}Z" fill="#e0b4aa" stroke="#b8847a" stroke-width=".6"/><path d="M${X(.3)},${Y(.48)} Q${X(.36)},${Y(.56)} ${X(.48)},${Y(.6)}" fill="none" stroke="#8a8a52" stroke-width=".8"/>` +
        `<rect x="${X(.42)}" y="${Y(.84)}" width="${(6 * q).toFixed(1)}" height="${(3 * q).toFixed(1)}" fill="#e6dcc4" opacity=".9" transform="rotate(-6 ${X(.5)} ${Y(.86)})"/>`; }
    // a little painting of the sunset sea (picky run2: "three flat bands"): a banded evening sky with a cloud wisp, the
    // sun half down behind the horizon, a far headland, a muted sea with wave strokes and the sun's broken reflection,
    // a tiny sailboat
    const X = (f) => (x + w * f).toFixed(1), Y = (f) => (y + h * f).toFixed(1);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8b89a"/><rect x="${x}" y="${Y(.34)}" width="${w}" height="${h * .28}" fill="#f2cfae"/>` +
      `<path d="M${X(.12)},${Y(.22)} q${w * .12},-${h * .05} ${w * .26},0 q${w * .06},-${h * .03} ${w * .12},.5" fill="none" stroke="#f6dcc2" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${X(.3)},${Y(.62)} a${w * .2},${w * .2} 0 0 1 ${w * .4},0Z" fill="#f2c46a" stroke="#d99a4a" stroke-width=".9"/>` +
      `<path d="M${x},${Y(.62)} V${Y(.53)} Q${X(.12)},${Y(.49)} ${X(.24)},${Y(.56)} L${X(.3)},${Y(.62)}Z" fill="#a8907e"/>` +
      `<rect x="${x}" y="${Y(.62)}" width="${w}" height="${h * .38}" fill="#7f9fae"/><path d="M${x},${Y(.62)} H${x + w}" stroke="${INK}" stroke-width=".8" opacity=".55"/>` +
      `<path d="M${X(.38)},${Y(.69)} h${w * .24} M${X(.42)},${Y(.77)} h${w * .16} M${X(.46)},${Y(.85)} h${w * .08}" stroke="#f2d38a" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M${X(.08)},${Y(.74)} q${w * .05},-${h * .03} ${w * .1},0 M${X(.7)},${Y(.82)} q${w * .05},-${h * .03} ${w * .1},0 M${X(.14)},${Y(.9)} q${w * .05},-${h * .03} ${w * .1},0" fill="none" stroke="#5f8092" stroke-width="1" stroke-linecap="round"/>` +
      `<path d="M${X(.76)},${Y(.6)} h${w * .14} l-${w * .02},${h * .03} h-${w * .1}Z" fill="#6a4a34"/><path d="M${X(.83)},${Y(.6)} V${Y(.44)} L${X(.92)},${Y(.58)}Z" fill="#fff6ea" stroke="#6a4a34" stroke-width=".7" stroke-linejoin="round"/>`;
  }
  // a hat, its crown's middle at (0, 0) before the transform the caller gives it
  function hat(id) {
    if (id === "cowboy") return `<path d="M-30,4 C-34,-6 -26,-2 -16,0 C-8,2 8,2 16,0 C26,-2 34,-6 30,4 C20,12 -20,12 -30,4Z" fill="#c98d5a" ${S(2.4)}/><path d="M-15,1 C-16,-12 -12,-20 -6,-18 C-3,-14 3,-14 6,-18 C12,-20 16,-12 15,1Z" fill="#c98d5a" ${S(2.4)}/>` +
      `<path d="M-15,-3 C-6,0 6,0 15,-3 L15,1 C6,4 -6,4 -15,1Z" fill="#8a5a3a" ${S(1.6)}/><path d="M-3,-15 C-1,-12 1,-12 3,-15" fill="none" ${S(1.4)} opacity=".6"/>`;
    // (picky run2: "a single flat fill") the beret: a felt crown with a shaded fold on its right, a few soft radiating
    // pleats from the stalk, a gloss of felt nap, and a turned leather band at the bottom
    if (id === "beret") return `<path d="M-24,0 C-26,-12 -10,-18 4,-17 C18,-16 26,-8 22,0 C10,4 -12,4 -24,0Z" fill="#e5747f" ${S(2.4)}/>` +
      `<path d="M8,-16.4 C18,-15 25,-8 22,0 C17,1.6 12,2.4 6,2.6 C14,-2 15,-10 8,-16.4Z" fill="#c95f6c"/><path d="M2,-16 C-1,-12 -3,-9 -5,-5 M6,-16 C7,-12 7.6,-9 8,-6" fill="none" stroke="#d66c78" stroke-width="1" stroke-linecap="round"/>` +
      `<path d="M-17,-8 C-13,-12 -7,-14.6 -1,-15" fill="none" stroke="#f3b0a8" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M-24,0 C-26,-12 -10,-18 4,-17 C18,-16 26,-8 22,0 C10,4 -12,4 -24,0Z" fill="none" ${S(2.4)}/><path d="M-21,-.4 C-9,3 9,3 20,-.4 L19.6,2.6 C8,6 -9,6 -20.6,2.6Z" fill="#8a5a3a" ${S(1.6)}/>` +
      `<path d="M-1,-17 C-1,-21 2,-23 4,-22" fill="none" ${S(2.4)}/>`;
    // (picky run2) the bobble hat knitted: rows of V stitches, a shaded right side, a ribbed turned-up cuff, a fluffy
    // bobble with tufts
    if (id === "beanie") return `<path d="M-16,2 C-18,-14 -8,-22 0,-22 C8,-22 18,-14 16,2Z" fill="#a9d4f5" ${S(2.4)}/><path d="M6,-21 C12,-18 17,-11 16,2 H8 C10,-8 9,-15 6,-21Z" fill="#8fb8d8"/>` +
      [-16, -10, -4].map((v, r) => Array.from({ length: 5 - (r === 0 ? 1 : 0) }, (_, c) => { const u = (r === 0 ? -9 : -12) + c * 6; return `M${u - 1.8},${v - 1.4} L${u},${v + 1} L${u + 1.8},${v - 1.4}`; }).join(" ")).map((d) => `<path d="${d}" fill="none" stroke="#7d97b5" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`).join("") +
      `<path d="M-16,2 C-18,-14 -8,-22 0,-22 C8,-22 18,-14 16,2Z" fill="none" ${S(2.4)}/><rect x="-18" y="-4" width="36" height="9" rx="4" fill="#fffdf8" ${S(2.2)}/>` +
      `<path d="M-13,-2.6 v6.2 M-9,-2.8 v6.6 M-5,-2.8 v6.6 M-1,-2.8 v6.6 M3,-2.8 v6.6 M7,-2.8 v6.6 M11,-2.8 v6.6 M15,-2.4 v5.8" stroke="#d9cbaa" stroke-width="1.2" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-25" r="6" fill="#fffdf8" ${S(2.2)}/><path d="M-3,-27 l1.4,1.2 M1,-29 l.4,1.6 M2.6,-24 l1.4,.6 M-2.4,-23 l1.2,-.4" stroke="#d9cbaa" stroke-width="1.1" stroke-linecap="round"/>`;
    if (id === "flowers") { let s = `<path d="M-20,0 C-10,-6 10,-6 20,0" fill="none" stroke="#7cc58f" stroke-width="4" stroke-linecap="round"/>`; [[-17, -1, "#ffc2cf"], [-6, -5, "#fffdf8"], [6, -5, "#ffe08a"], [17, -1, "#cdb8ef"]].forEach(([fx, fy, f]) => { for (let j = 0; j < 5; j++) { const a = j * 72 * Math.PI / 180; s += `<circle cx="${(fx + 4 * Math.sin(a)).toFixed(1)}" cy="${(fy - 4 * Math.cos(a)).toFixed(1)}" r="3.2" fill="${f}" ${S(1.4)}/>`; } s += `<circle cx="${fx}" cy="${fy}" r="2.4" fill="#f5bf4f"/>`; }); return s; }
    // the sun hat (picky run2: the finial poked out over a low crown): a taller woven crown, straw weave on the crown and
    // brim, a pink ribbon band tied in a bow with tails
    return `<ellipse cx="0" cy="4" rx="26" ry="7" fill="#f3d38a" ${S(2.4)}/><path d="M-21,4.4 C-12,9.6 12,9.6 21,4.4" fill="none" stroke="#8a6a3a" stroke-width="1.6"/><path d="M-12,2.4 C-6,4 6,4 12,2.4" fill="none" stroke="#c9a058" stroke-width="1.2"/>` +
      `<path d="M-15,3 C-16,-26 16,-26 15,3Z" fill="#f3d38a" ${S(2.4)}/><path d="M6,-17 C11,-12 13,-6 14,2 H9 C9,-6 8,-12 6,-17Z" fill="#d9b468"/>` +
      `<path d="M-12,-8 C-5,-11 5,-11 12,-8 M-14,-14 C-6,-17.6 6,-17.6 13,-14" fill="none" stroke="#d9b468" stroke-width="1.1"/><path d="M-9,-15 C-7,-17.6 -4,-19 -1,-19.4" fill="none" stroke="#fbe8b8" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M-15,3 C-16,-26 16,-26 15,3Z" fill="none" ${S(2.4)}/><path d="M-14.6,-3 C-5,0 5,0 14.6,-3 L14.8,2 C5,5 -5,5 -14.8,2Z" fill="#ff7f9c" ${S(1.8)}/>` +
      `<path d="M9,0 L13,8 L15,6 M9,0 L9,9 L11.4,8" fill="#ff7f9c" ${S(1.3)}/><path d="M9,0 C5,-4 3,-1 5,1.6 C7,3 8,1.6 9,0 C13,-4 15,-1 13,1.6 C11,3 10,1.6 9,0Z" fill="#ff7f9c" ${S(1.3)}/>`;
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
    // (Jaime: the boots and books "need a glow-up") cowboy boots: a tall shaft with a scalloped top and pull tabs,
    // fancy stitching up the shaft, a pointed toe, a stacked heel with its layers, a welt line, a spur with a star rowel
    if (id === "boots") {
      const boot = (dx, f, d, st, spur) => `<g transform="translate(${dx} 0)">` +
        `<path d="M-9,-46 C-6,-49 -3,-49 0,-46 C3,-49 7,-49 10,-46 L11,-20 C11,-15 15,-12 23,-10 C29,-8 30,-3 27,0 H-3 L-4,-4 H-9 L-9,-6Z" fill="${f}" ${S(2.2)}/>` +
        `<path d="M-9,-6 H-3 L-3,0 H-9Z" fill="${d}" ${S(1.8)}/><path d="M-9,-3 H-3" stroke="#5e3e2a" stroke-width="1.1"/>` +
        `<path d="M-2,-1.6 H26" stroke="${d}" stroke-width="1.6"/><path d="M11,-18 C13,-13 18,-11 24,-9.6" fill="none" stroke="${st}" stroke-width="1.2" stroke-dasharray="1.6 1.6"/>` +
        `<path d="M-8,-44 L-10,-50 L-6,-46 M8,-44 L10,-50 L6,-46" fill="${d}" ${S(1.2)}/>` +
        `<path d="M1,-40 C-5,-36 -5,-30 1,-28 C7,-26 7,-20 1,-18 M1,-40 C6,-37 7,-33 3,-31 M1,-28 C-4,-26 -4,-22 -1,-20" fill="none" stroke="${st}" stroke-width="1.5" stroke-linecap="round"/>` +
        `<path d="M-6,-44 V-22 M8,-44 V-22" stroke="${d}" stroke-width="1.2" stroke-dasharray="2 2" opacity=".8"/>` +
        (spur ? `<path d="M-9,-9 C-11,-11 -12,-10 -13,-9 M-9,-6 C-11,-6 -12,-7.4 -13,-9" fill="none" stroke="#c9a050" stroke-width="1.6"/><path d="M-9,-9 C-11,-11 -12,-10 -13,-9" fill="none" ${S(.6)}/>` +
          `<path d="M-16,-14 L-15,-10.4 L-11.6,-11 L-14.2,-8.6 L-11.6,-6.4 L-15,-7.2 L-16,-3.8 L-17,-7.2 L-20.4,-6.4 L-17.8,-8.6 L-20.4,-11 L-17,-10.4Z" fill="#c9a050" ${S(1)}/><circle cx="-16" cy="-8.8" r="1.1" fill="#8a6a3a"/>` : "") + `</g>`;
      return g(boot(-12, "#a8743f", "#74482d", "#efd6a6", true) + boot(9, "#c48e58", "#8a5a3a", "#f5ecd6", false));
    }
    // (Jaime: "this fern is totally different from our other fern") the Conservatory's Boston fern, in its clay pot
    if (id === "fern") {
      const fr = [-170, -150, -125, -100, -80, -55, -30, -10].map((a, i) => fernFrond(i % 2 ? 42 : 48, a)).join("");
      return g(`<g class="rm-anim rm-rustle" style="transform-origin:0px -26px"><g transform="translate(0 -26)">${fr}</g></g>` +
        `<path d="M-14,-26 L-10,0 H10 L14,-26Z" fill="#b87048" ${S(1.8)}/><path d="M10,-26 L7,-1 H2 L5,-26Z" fill="${DIM}" opacity=".14"/><path d="M-10,-24 L-8,-3" stroke="#fff3d6" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="-17" y="-32" width="34" height="8" rx="2" fill="#c98a5a" ${S(1.6)}/><path d="M-15.5,-30 H15.5" stroke="#fff3d6" stroke-opacity=".35" stroke-width="1.4"/>`);
    }
    // story books: three lying in a stack, each with real thickness: the cover, the cream page block with its page
    // lines, a rounded spine with gold bands and a title plate; a ribbon bookmark; a little one standing open on top
    if (id === "books") {
      const bk = (x0, y0, w, h, c, d, tilt) => `<g transform="rotate(${tilt} ${x0 + w / 2} ${y0 + h / 2})"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="2" fill="${c}" ${S(1.8)}/>` +
        `<rect x="${x0 + 3}" y="${y0 + 2.2}" width="${w - 12}" height="${h - 4.4}" fill="#efe4cc"/>` + [.35, .6, .82].map((f) => `<path d="M${x0 + 4},${(y0 + h * f).toFixed(1)} H${x0 + w - 10}" stroke="#d9cbaa" stroke-width=".9"/>`).join("") +
        `<path d="M${x0 + w - 9},${y0} V${y0 + h}" stroke="${d}" stroke-width="1.6"/><path d="M${x0 + w - 7},${y0 + 1} V${y0 + h - 1} M${x0 + w - 3},${y0 + 1} V${y0 + h - 1}" stroke="#d4a843" stroke-width="1.3"/>` +
        `<rect x="${x0 + w - 6.4}" y="${y0 + h * .3}" width="2.8" height="${h * .4}" fill="#efe0b8"/></g>`;
      return g(bk(-30, -12, 56, 12, "#5e7590", "#46586e", 0) + bk(-26, -24, 50, 12, "#b8803e", "#8a5a3a", -1.5) + bk(-32, -36, 54, 12, "#a86a5c", "#7e4c42", 1.2) +
        `<path d="M-20,-36 V-29 L-18,-31 L-16,-29 V-36" fill="#b85a4a" ${S(1)}/>` +
        // the little open book on top: two page fans on a cover
        `<path d="M-14,-38 L-12,-46 C-6,-48 -2,-46 0,-44 C2,-46 6,-48 12,-46 L14,-38 C8,-40 3,-39 0,-37 C-3,-39 -8,-40 -14,-38Z" fill="#6e9a52" ${S(1.6)}/>` +
        `<path d="M-11,-41 L-10,-46.4 C-5,-47.6 -2,-46 0,-44 V-38.6 C-3,-40.4 -7,-41.4 -11,-41Z M11,-41 L10,-46.4 C5,-47.6 2,-46 0,-44 V-38.6 C3,-40.4 7,-41.4 11,-41Z" fill="#f5ecd6" ${S(1.1)}/>` +
        `<path d="M-8,-44 q3,-.6 6,.6 M2,-43.4 q3,-1.2 6,-.6" fill="none" stroke="#c9b99a" stroke-width=".9"/>`);
    }
    // the Yarn Paws yarn basket: woven wicker with a rolled rim, two balls of yarn wound in crossing strands, a pair of
    // knitting needles with knobs, and a strand trailing out over the rim to the floor
    const ball = (bx, by, r, c, d, l) => { const id = R.uid("yb"); return `<clipPath id="${id}"><circle cx="${bx}" cy="${by}" r="${r}"/></clipPath><circle cx="${bx}" cy="${by}" r="${r}" fill="${c}" ${S(2)}/>` +
      `<g clip-path="url(#${id})" fill="none" stroke-linecap="round">` + [[-.9, -.2, .4], [-.5, .9, .1], [.2, -1, -.6]].map(([ax, ay, k], i) => [-.5, 0, .5].map((o) =>
        `<path d="M${(bx + ax * r * 1.2 + o * r * .6).toFixed(1)},${(by + ay * r * 1.2).toFixed(1)} Q${(bx + k * r + o * r * .6).toFixed(1)},${by} ${(bx - ax * r * 1.2 + o * r * .6).toFixed(1)},${(by - ay * r * 1.2).toFixed(1)}" stroke="${i === 1 ? l : d}" stroke-width="1.4"/>`).join("")).join("") +
      `<path d="M${bx - r * .55},${by - r * .5} C${bx - r * .3},${by - r * .8} ${bx + r * .1},${by - r * .85} ${bx + r * .4},${by - r * .7}" stroke="#fff3d6" stroke-opacity=".5" stroke-width="2"/></g>`; };
    const weave = Array.from({ length: 3 }, (_, r) => Array.from({ length: 7 }, (_, k) => { const x = -21 + k * 7 + (r % 2) * 3.5, y = -10 + r * 4.6; return `<path d="M${x},${y} c1.6,-1.4 3.6,-1.4 5,0" fill="none" stroke="#a8743f" stroke-width="1.6" stroke-linecap="round"/>`; }).join("")).join("");
    // Knitting (picky run2: "a pink slice, not knitting"): a scarf in progress, its rows of V stitches in dusty pink, a
    // ribbed cast-on edge, a fold where it drapes onto the floor, still on its needle with a second needle crossing; a
    // lilac ball wound in strands (the yarn basket's ball) feeding the last row, and a loose end on the floor
    if (id === "knit") {
      const pk = "#dc9aa4", pd = "#b8707e", pl = "#efc0c4";
      let st = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        const f = r / 3, x0 = -31 + c * 4.9 - f * 1.4 + (c > 3 ? f * .8 : 0), y0 = -19.4 + r * 4.3 + c * -.34;
        st += `M${x0.toFixed(1)},${(y0 - 1.5).toFixed(1)} L${(x0 + 1.8).toFixed(1)},${(y0 + 1.3).toFixed(1)} L${(x0 + 3.6).toFixed(1)},${(y0 - 1.5).toFixed(1)}`;
      }
      return g(
        // the floor fold: the cast-on end lying flat under the swatch
        `<path d="M-36,-3 C-30,-6 -24,-5 -18,-6.4 C-10,-7.6 -2,-5.6 8,-6 C10,-4 9,-1 7,0 C-4,1.4 -16,.4 -24,1.2 C-30,1.6 -35,1 -36,-3Z" fill="${pk}" ${S(1.8)}/>` +
        `<path d="M-31,-1.4 l1.6,-2.4 1.6,2.4 M-24,-1 l1.6,-2.6 1.6,2.6 M-17,-1.4 l1.6,-2.6 1.6,2.6 M-10,-1.6 l1.6,-2.6 1.6,2.6 M-3,-1.4 l1.6,-2.6 1.6,2.6" fill="none" stroke="${pd}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<path d="M-33,-22 C-22,-23.6 -8,-25.6 3,-26.4 L5,-4.6 C-8,-5.8 -22,-5 -35,-3.4Z" fill="${pk}" ${S(2)}/>` +
        `<path d="${st}" fill="none" stroke="${pd}" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<path d="M-30,-20.6 C-22,-21.6 -14,-22.6 -6,-23.4" fill="none" stroke="${pl}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M5,-4.6 L3,-26.4 L0.4,-26.2 L2,-4.8Z" fill="${DIM}" opacity=".14"/>` +
        // the needles: one through the live stitches, one crossing; wood with brass knobs
        `<path d="M-39,-20.6 L13,-28.4 M-4,-25 L17,-47" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M-39,-20.6 L13,-28.4 M-4,-25 L17,-47" stroke="#d8a874" stroke-width="1.8" stroke-linecap="round"/>` +
        `<circle cx="14.4" cy="-28.6" r="2.8" fill="#c9a050" ${S(1.3)}/><circle cx="18" cy="-48" r="2.8" fill="#c9a050" ${S(1.3)}/>` +
        // the strand from the ball up to the needle, and the loose end
        `<path d="M14,-16 C10,-22 8,-26 3,-26.6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M14,-16 C10,-22 8,-26 3,-26.6" fill="none" stroke="#b9a6dc" stroke-width="1.3" stroke-linecap="round"/>` +
        ball(22, -11, 11, "#b9a6dc", "#9a86c4", "#d8cdef") +
        `<path d="M31,-4 C36,0 40,1 46,-.4" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M31,-4 C36,0 40,1 46,-.4" fill="none" stroke="#b9a6dc" stroke-width="1.3" stroke-linecap="round"/>`);
    }
    return g(`<ellipse cx="0" cy="-15" rx="25" ry="5" fill="#8a5a3a"/>` +
      `<path d="M-6,-36 L8,-56 M0,-34 L18,-50" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-6,-36 L8,-56 M0,-34 L18,-50" stroke="#d8a874" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M7,-55 a3,3 0 1 1 2,-1.6" fill="#c9a050" ${S(1.2)}/><path d="M17,-49 a3,3 0 1 1 2,-1.6" fill="#c9a050" ${S(1.2)}/>` +
      ball(-10, -22, 11, "#7d97b5", "#5f7a9c", "#a3b8cc") + ball(10, -24, 12, "#c98478", "#a86a5c", "#e3b0a8") +
      `<path d="M-26,-14 L-22,2 C-10,6 10,6 22,2 L26,-14 C14,-10 -14,-10 -26,-14Z" fill="#c48e58" ${S(2.2)}/>${weave}` +
      `<path d="M-24,-6 C-10,-3 10,-3 24,-6" fill="none" stroke="#a8743f" stroke-width="1.2"/><path d="M-12,-11 V3 M0,-10 V4.5 M12,-11 V3" stroke="#a8743f" stroke-width="1.2" opacity=".7"/>` +
      `<path d="M-27,-14 C-14,-9 14,-9 27,-14" fill="none" stroke="#d8a874" stroke-width="4.6" stroke-linecap="round"/><path d="M-27,-14 C-14,-9 14,-9 27,-14" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/>` +
      `<path d="M20,-14 C30,-10 32,-2 28,2 C24,6 34,8 46,6" fill="none" stroke="#a86a5c" stroke-width="2.2" stroke-linecap="round"/><path d="M20,-14 C30,-10 32,-2 28,2 C24,6 34,8 46,6" fill="none" stroke="#c98478" stroke-width="1.2" stroke-linecap="round"/>`);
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
    const step = (id === "poms" ? 20 : id === "leaves" ? 25 : id === "dried" ? 34 : 26) * k, n = Math.floor((x1 - x0 - 10 * k) / step) + 1, first = mid - (n - 1) * step / 2;
    for (let i = 0; i < n; i++) {
      const x = first + i * step, y = yAt(x), f = pal[i % 5], gg = (s2) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${s2}</g>`;
      if (id === "stars") s += gg(`<path d="M0,2 V6" stroke="#6a4a34" stroke-width="1"/>` + star(0, 13, 7.5, i % 2 ? "#d4a843" : LINEN).replace(/stroke="[^"]*" stroke-width="1.6"/, `stroke="${INK}" stroke-width="1.3"`));
      else if (id === "poms") s += gg(`<circle cx="0" cy="5" r="5.4" fill="${f}" ${S(1.3)}/><path d="M-2.6,3.4 A3.4,3.4 0 0 1 1.8,2.4" fill="none" stroke="#fff3d6" stroke-opacity=".55" stroke-width="1.4"/>`);
      // (picky run2: "plain leaf ovals, no stems, floating off the cord") silver-dollar eucalyptus: a stem tied to the
      // cord, round coin leaves in pairs down it in three sage greys, each with its midrib, the smallest at the tip
      else if (id === "leaves") { const sg = i % 2 ? 1 : -1, cols = ["#9aa88a", "#8a9a78", "#a8b494"], c0 = cols[i % 3], c1 = cols[(i + 1) % 3];
        const lf = (cx, cy, r, c, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})"><ellipse rx="${r}" ry="${(r * .9).toFixed(1)}" fill="${c}" stroke="${INK}" stroke-width=".9"/><path d="M${-r * .7},0 H${r * .7}" stroke="#6e7a55" stroke-width=".7" stroke-linecap="round"/></g>`;
        s += gg(`<path d="M0,0 C${sg * 1.4},4 ${sg * 2.6},8 ${sg * 2},12" fill="none" stroke="#6e7a55" stroke-width="1.1" stroke-linecap="round"/>` +
          lf(sg * -3.4, 4.6, 3.6, c0, sg * 20) + lf(sg * 5.4, 7.6, 3.4, c1, sg * -24) + lf(sg * 1.6, 14.4, 2.8, c0, 0)); }
      // (Jaime: dried flowers were "the abominable plain circles") real dried bunches hung head-down, tied with twine:
      // lavender spikes, strawflowers, wheat ears and eucalyptus in turn
      else if (id === "dried") {
        const v = i % 4, tw = `<path d="M0,0 V5" stroke="#6a4a34" stroke-width="1"/><path d="M-2.4,5 H2.4 V9 H-2.4Z" fill="#c4a263" ${S(.9)}/><path d="M0,7 c-4,-3 -6,0 -3,1.6 M0,7 c4,-3 6,0 3,1.6" fill="none" stroke="#c4a263" stroke-width="1.1"/>`;
        const stems = (ends) => ends.map(([a, b]) => `<path d="M0,8 Q${a * .4},${(8 + b) / 2} ${a},${b}" fill="none" stroke="#8a8a52" stroke-width="1.1"/>`).join("");
        let hd = "";
        if (v === 0) [[-5, 18], [0, 20], [5, 18]].forEach(([a, b]) => { for (let q = 0; q < 5; q++) hd += `<ellipse cx="${a + (q % 2 ? .9 : -.9)}" cy="${b + q * 2.6}" rx="1.5" ry="2.1" fill="${q % 2 ? "#8a7aa8" : "#a99ab8"}" stroke="#6a5a80" stroke-width=".5"/>`; });
        else if (v === 1) [[-5, 20, "#c98478"], [4, 22, "#d4a843"], [0, 27, "#c4675a"]].forEach(([a, b, c]) => { for (let q = 0; q < 8; q++) hd += `<path d="M${a},${b} l-1.4,-4.4 l1.4,-1 l1.4,1Z" fill="${c}" stroke="${INK}" stroke-width=".5" transform="rotate(${q * 45} ${a} ${b})"/>`; hd += `<circle cx="${a}" cy="${b}" r="1.6" fill="#8a5a3a"/>`; });
        else if (v === 2) [[-4, 18, -12], [0, 20, 0], [4, 18, 12]].forEach(([a, b, r]) => { hd += `<g transform="rotate(${r} ${a} ${b})">`; for (let q = 0; q < 4; q++) hd += `<ellipse cx="${a - 1.3}" cy="${b + q * 2.4}" rx="1.2" ry="2" transform="rotate(20 ${a - 1.3} ${b + q * 2.4})" fill="#d4a843" stroke="#a8823a" stroke-width=".5"/><ellipse cx="${a + 1.3}" cy="${b + q * 2.4}" rx="1.2" ry="2" transform="rotate(-20 ${a + 1.3} ${b + q * 2.4})" fill="#d4a843" stroke="#a8823a" stroke-width=".5"/>`; hd += `<path d="M${a},${b + 9} l-1,4 M${a},${b + 9} l1,4" stroke="#c4a263" stroke-width=".6"/></g>`; });
        else { [[-4, 1], [4, -1]].forEach(([a, sgn]) => { hd += `<path d="M${a * .3},9 Q${a},18 ${a},30" fill="none" stroke="#8a8a52" stroke-width="1"/>`; for (let q = 0; q < 4; q++) hd += `<g transform="translate(${a + sgn * .6 * (q % 2 ? 1 : -1)} ${13 + q * 4.4}) rotate(${(q % 2 ? 60 : -60) + 180})"><path d="${leafP(5.6, 2.4)}" fill="${q % 2 ? "#9aa88a" : "#8fa3a0"}" stroke="${INK}" stroke-width=".6"/></g>`; }); }
        s += gg(tw + (v === 3 ? "" : stems(v === 0 ? [[-5, 18], [0, 20], [5, 18]] : v === 1 ? [[-5, 20], [4, 22], [0, 27]] : [[-4, 18], [0, 20], [4, 18]])) + hd);
      }
      else s += gg(`<path d="M-9,-.6 L9,.6 L0,15Z" fill="${f}" ${S(1.3)}/><path d="M-5,2 L5,2.6" stroke="${DIM}" stroke-opacity=".18" stroke-width="1.4"/>`);
    }
    return s;
  }

  // ---------- the rug: the shared woven rug kit (COZY_ROOMS.refined.rug, rooms11), so every room's rugs match ----------
  // The rug lies on the floor as a trapezoid, x0..x1 along its far edge at y0 and X0..X1 along its near edge at y1.
  // Each option picks the kit's weave (kilim, persian, runner, braided) and a muted palette for this room.
  function rug(o, api, x0 = 50, x1 = 334, y0 = 532, X0 = 14, X1 = 372, y1 = 602, depth = 190) {
    const K = R.refined && R.refined.rug;
    if (!K) return "";
    const cx = (x0 + x1 + X0 + X1) / 4, cy = (y0 + y1) / 2, wFar = x1 - x0, wNear = X1 - X0, h = y1 - y0;
    if (o.style === "braided") return K({ style: "braided", cx, cy, rx: (wNear + wFar) / 4, ry: h / 2, cols: o.cols, n: 9 });
    return K({ style: o.style, cx, cy, wFar, wNear, h, depth, bw: o.bw || 14, n: 3, motif: o.motif, pal: o.pal });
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
    const bs = P("bedsnack") || BEDSNACKS[0];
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
    s += `<rect data-slot="wall" width="${W}" height="${FLOOR + 16}" fill="url(#${pW})"/>`;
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

    // ---------- the window: deep frame, six panes, the view; the sill with a mug and a pot ----------
    s += `<rect x="46" y="64" width="116" height="180" fill="${LINEN}" ${S(2)}/><path d="M48,242 V66 H160" fill="none" stroke="#f8f0de" stroke-width="2.4"/>` +
      `<g clip-path="url(#${cw})"><rect x="58" y="76" width="92" height="156" fill="#cfe3e6"/>` +
      `<rect x="58" y="76" width="92" height="60" fill="#c4dade"/>` +
      // two fluffy clouds, flat lobes with a soft grey underside
      `<g class="${A}c2-cloud">${[[74, 100, 1], [124, 88, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16,4 C-20,4 -20,-3 -14,-3 C-14,-10 -5,-12 -1,-7 C2,-13 12,-12 13,-5 C19,-6 21,3 15,4Z" fill="#f2f5ef"/><path d="M-16,4 C-8,6 8,6 15,4 C12,1 -12,1 -16,4Z" fill="#d6e0dc"/></g>`).join("")}</g>` +
      // far hills in blue-green with a line of far trees, a middle field with furrows, a hedge row and a fence, the near meadow
      `<path d="M58,150 C74,138 92,142 106,146 C120,138 136,136 150,142 V232 H58Z" fill="#a9c3ae"/>` +
      [[64, 150, 5], [70, 149, 4], [114, 146, 5], [121, 145, 6], [130, 144, 4], [142, 146, 5]].map(([x, y, r]) => `<path d="M${x},${y} C${x - r * .7},${y - r * .8} ${x - r * .6},${y - r * 2.6} ${x},${y - r * 3.4} C${x + r * .6},${y - r * 2.6} ${x + r * .7},${y - r * .8} ${x},${y}Z" fill="#8aab90"/><path d="M${x},${y} C${x + r * .7},${y - r * .8} ${x + r * .6},${y - r * 2.6} ${x},${y - r * 3.4}Z" fill="#7a9a80"/>`).join("") +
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
    // (picky run2: the frames' nails and strings were drawn over the garland) the garland hangs in front of the frames
    s += `<g data-slot="garland" data-hop="garland">${garland(ga.id)}<circle cx="176" cy="18" r="2.6" fill="#c9a050" ${S(1.1)}/></g>`;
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
    // the snack bowl on the quilt, to the right of the plushie
    s += `<g data-slot="bedsnack" data-hop="bedsnack">${bowl(bs.id, 318, 481, 1.08)}</g>`;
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
    const slipper = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` +
      `<path d="M-16,4 C-16,-4 -8,-7 4,-7 C14,-7 18,-2 18,3 C18,8 10,10 0,10 C-10,10 -16,8 -16,4Z" fill="#c9b99a" ${S(1.4)}/>` +
      `<path d="M-16,2 C-16,-6 -8,-9 4,-9 C14,-9 18,-4 18,1 C18,6 10,8 0,8 C-10,8 -16,6 -16,2Z" fill="#efe4cc" ${S(1.4)}/>` +
      `<path d="M-13,1 C-13,-4 -7,-5 -3,-4 C0,-3 0,3 -3,4 C-7,5 -13,5 -13,1Z" fill="#8a6a5a" ${S(1.1)}/><path d="M-11,3 C-8,4 -5,4 -3,3" fill="none" stroke="#e6cfc2" stroke-width="1.2"/>` +
      `<path d="M1,-8.6 C11,-9.6 18,-5 18,1 C18,5 12,7.6 4,7.6 C1,4 0,-3 1,-8.6Z" fill="#c98478" ${S(1.3)}/>` +
      `<path d="M5,-7 C7,-4 7,-1 5,2 C7,4 7,6 6,7.4 M11,-7.6 C13,-4 13,-1 11,2 C13,4 13,5.6 12,6.8" fill="none" stroke="#a86a5c" stroke-width="1.1" stroke-linecap="round"/>` +
      `<path d="M2,-7 C6,-8 12,-8 15,-5" fill="none" stroke="#e3b0a8" stroke-width="1.2" stroke-linecap="round"/></g>`;
    s += contact(84, 503, 18, 2.6) + contact(116, 507, 18, 2.6) + slipper(82, 496, -6) + slipper(114, 500, 8);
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
  // the tile: the rug woven at room scale (the kit's motifs and border are sized in room px, so a tiny rug turns into
  // all border and medallion), seen less steeply, then shrunk into the tile with an outline at tile scale
  const rugTile = (o, api) => {
    const k = .21, wF = 280, wN = 340, h = 210, top = 42 - h * k / 2, bot = 42 + h * k / 2;
    const edge = o.style === "braided" ? `<ellipse cx="40" cy="42" rx="${((wN + wF) / 4 * k).toFixed(1)}" ry="${(h / 2 * k).toFixed(1)}" fill="none" ${S(1.6)}/>`
      : `<path d="M${40 - wF * k / 2},${top} H${40 + wF * k / 2} L${40 + wN * k / 2},${bot} H${40 - wN * k / 2}Z" fill="none" ${S(1.6)}/>`;
    return `<g transform="translate(40 42) scale(${k}) translate(-200 -200)">${rug(o, api, 200 - wF / 2, 200 + wF / 2, 200 - h / 2, 200 - wN / 2, 200 + wN / 2, 200 + h / 2, 200)}</g>${edge}`;
  };
  const bedSnackTile = (o) => o.id === "none"
    ? `<path d="M7,45 C9,62 24,68 40,68 C56,68 71,62 73,45 Z" fill="none" stroke="#c9b99a" stroke-width="2.6" stroke-dasharray="5 4" stroke-linejoin="round"/><ellipse cx="40" cy="45" rx="33" ry="8.6" fill="none" stroke="#c9b99a" stroke-width="2.6" stroke-dasharray="5 4"/>` +
      `<path d="M33,25 L47,37 M47,25 L33,37" fill="none" stroke="#bdb09a" stroke-width="3" stroke-linecap="round"/>`
    : bowl(o.id, 40, 68, 1.75);
  const snackTile = (o) => mute(snack(o.id, 40, 66, 1.12));
  const sockTile = (o) => sock(o, 12, 4, 1.7);
  const hamsterTile = (o) => hamster(o, 40, 66, 62);
  const cornerTile = (o) => `<g transform="translate(40 74) scale(${o.id === "fern" ? .82 : .95}) translate(-40 -74)">${mute(corner(o.id, o.id === "yarn" ? 46 : 40, 74))}</g>`;

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a soft lullaby on a felt piano, with quiet strings joining the second half.
  // F major, 3/4 at 58; A, its second tune, B; about 2.5 minutes
  const MUSIC = {
    bpm: 58, meter: 3, level: 8.96, echo: [1.5, 0.2], accLo: 48, pattern: "lull3",
    inst: { lead: "felt", acc: "felt", bass: "felt", pad: "strings" }, mix: { acc: 0.42, bass: 0.6, pad: 0.8 },
    sections: {
      A: { chords: "F Am Bb F Dm Gm C7 F",
        tune: "A4:2 C5:1 | E5:2 C5:1 | D5:1 C5:1 Bb4:1 | A4:3 | F4:1 A4:1 D5:1 | D5:1.5 C5:0.5 Bb4:1 | C5:1 Bb4:1 G4:1 | F4:3" },
      A2: { chords: "F Am Bb F Dm Gm C7 F",
        tune: "A4:2 C5:1 | E5:2 C5:1 | D5:1 F5:1 D5:1 | C5:3 | Bb4:1 A4:1 D5:1 | Bb4:1.5 A4:0.5 G4:1 | E4:1 G4:1 Bb4:1 | A4:3" },
      B: { chords: "Bb F Gm Dm Bb F Gm,C F",
        tune: "F5:2 D5:1 | C5:2 A4:1 | Bb4:1 D5:1 G5:1 | F5:3 | D5:1 F5:1 D5:1 | C5:1.5 A4:0.5 F4:1 | G4:2 E4:1 | F4:3" },
    },
    form: [{ s: "A" }, { s: "A2" }, { s: "B", pad: true }, { s: "A2", pad: true }, { s: "B", bass: false }, { s: "A" }],
  };
  R.add({
    music: MUSIC,
    id: "cottage2", title: "My Room", sub: "in the Cottage", building: "cottage", view: [W, H], mark: MARK,
    needs: ["plush", "pixelpals"], scripts: ["../hamster-tubes/js/art.js?v=20261227eye1", "js/room-hamster.js?v=20261226ham1", "js/room-cottage2-hamster.js?v=20261227tie1", "../dress-up/js/visit.js"],
    slots: [
      { id: "sheets", label: "Quilt", options: SHEETS, tile: sheetTile, pickTitle: "Pick your quilt" },
      { id: "stuffy", label: "Stuffy", options: STUFFIES, tile: plushTile, pickTitle: "Who sleeps on your bed?" },
      { id: "bedsnack", label: "Snack Bowl", options: BEDSNACKS, tile: bedSnackTile, pickTitle: "What's in the bowl on your bed?" },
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
      { id: "bed", label: "Bed", slots: ["sheets", "stuffy", "bedsnack", "hat"] },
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
