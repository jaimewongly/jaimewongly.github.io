/* Cozy Arcade rooms: the Cozy Cottage bedroom (room.html?b=cottage). FIRST DRAFT, unlisted (Jaime, 2026-12-26).
 *
 * Jaime: "you could go to your room in the cozy home and pick your bed sheets, pick your stuffy on the bed", then
 * (round 2) "customize the garland, the sheets, the rug... the hat on the headboard... your wallpaper and floor",
 * the sock, the yarn-basket spot ("cowboy boots or a plant or a yarn project"), the hamster, the pixel picture, and
 * friends' photos in their REAL character art. All customising, no collectible shelf.
 *
 * The cottage's games, each with a nod in the room:
 *   plushies        the plushie on the bed (its own plushie drawings, no bow tie)
 *   Sock Drawer     the nightstand drawer with a sock hanging out (a slot)
 *   Yarn Paws       the yarn basket on the floor (the first pick of the corner slot)
 *   Hamster Tubes   its own hamster house and hamsters on the shelf (a slot), and a play tube up the wall
 *   Pixel Pals      its pictures in the little standing frame (a slot)
 *   Dress-Up Closet the hat on the bedpost (a slot)
 *
 * Scene: 390 x 600. The wall meets the floor at y 452. The bed is seen from the side: headboard on the left,
 * footboard on the right, joined by the side rail; the mattress rests on the rail, the duvet lies on the mattress. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S, C = R.C;
  const W = 390, H = 600, FLOOR = 452;

  // ---------- patterns (sheets, curtains, wallpaper share them) ----------
  const heart = (x, y, k, fill) => `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - 1 * k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - 1 * k} ${x},${y + 5 * k}Z" fill="${fill}"/>`;
  const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const daisy = (x, y, k, petal, mid) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; s += `<ellipse cx="${(x + 4.6 * k * Math.sin(a)).toFixed(1)}" cy="${(y - 4.6 * k * Math.cos(a)).toFixed(1)}" rx="${2.9 * k}" ry="${2.9 * k}" fill="${petal}"/>`; } return s + `<circle cx="${x}" cy="${y}" r="${2.6 * k}" fill="${mid}"/>`; };
  const berry = (x, y, k) => `<path d="M${x},${y + 7 * k} C${x - 6 * k},${y + 2 * k} ${x - 6 * k},${y - 4 * k} ${x},${y - 4 * k} C${x + 6 * k},${y - 4 * k} ${x + 6 * k},${y + 2 * k} ${x},${y + 7 * k}Z" fill="#ef5b6a"/>` +
    `<path d="M${x - 4 * k},${y - 4 * k} L${x},${y - 1.5 * k} L${x + 4 * k},${y - 4 * k} L${x},${y - 6.5 * k}Z" fill="#6fbf6a"/><circle cx="${x - 1.8 * k}" cy="${y + 1 * k}" r="${.8 * k}" fill="#ffe08a"/><circle cx="${x + 1.8 * k}" cy="${y + 2.5 * k}" r="${.8 * k}" fill="#ffe08a"/>`;
  // a pattern by kind; k scales it (the picker tiles and the wallpaper use other sizes)
  function pattern(id, p, k = 1) {
    const t = (n) => n * k, open = (sz) => `<pattern id="${id}" width="${t(sz)}" height="${t(sz)}" patternUnits="userSpaceOnUse"><rect width="${t(sz)}" height="${t(sz)}" fill="${p.base}"/>`;
    if (p.kind === "hearts") return open(32) + heart(t(8), t(9), k, p.a) + heart(t(24), t(25), k, p.a) + `</pattern>`;
    if (p.kind === "dots") return open(30) + `<circle cx="${t(7.5)}" cy="${t(7.5)}" r="${t(4.6)}" fill="${p.a}"/><circle cx="${t(22.5)}" cy="${t(22.5)}" r="${t(4.6)}" fill="${p.a}"/></pattern>`;
    if (p.kind === "stars") return open(36) + star(t(9), t(10), t(6), p.a) + star(t(27), t(28), t(6), p.a) + `<circle cx="${t(27)}" cy="${t(8)}" r="${t(1.6)}" fill="${p.a}"/><circle cx="${t(8)}" cy="${t(29)}" r="${t(1.6)}" fill="${p.a}"/></pattern>`;
    if (p.kind === "flowers") return open(36) + `<path d="M${t(17)},${t(12)} q${t(5)},${t(-5)} ${t(9)},${t(-2)} q${t(-4)},${t(5)} ${t(-9)},${t(2)}Z M${t(-1)},${t(30)} q${t(5)},${t(-5)} ${t(9)},${t(-2)} q${t(-4)},${t(5)} ${t(-9)},${t(2)}Z" fill="${p.b || "#8cc98a"}"/>` +
      daisy(t(9), t(10), k, p.a, p.c || "#f5bf4f") + daisy(t(27), t(27), k, p.a, p.c || "#f5bf4f") + `</pattern>`;
    if (p.kind === "berries") return open(36) + berry(t(10), t(10), k) + berry(t(27), t(27), k) + `</pattern>`;
    if (p.kind === "leaves") return open(32) + `<path d="M${t(5)},${t(13)} q${t(6)},${t(-9)} ${t(12)},${t(-6)} q${t(-5)},${t(8)} ${t(-12)},${t(6)}Z M${t(19)},${t(29)} q${t(6)},${t(-9)} ${t(12)},${t(-6)} q${t(-5)},${t(8)} ${t(-12)},${t(6)}Z" fill="${p.a}"/></pattern>`;
    if (p.kind === "quilt") {   // patchwork: four colours, no two the same side by side, a stitch line round each patch
      const cols = p.q, sz = 26, order = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      let s = `<pattern id="${id}" width="${t(sz * 4)}" height="${t(sz * 4)}" patternUnits="userSpaceOnUse">`;
      order.forEach((row, r) => row.forEach((c, i) => {
        s += `<rect x="${t(i * sz)}" y="${t(r * sz)}" width="${t(sz)}" height="${t(sz)}" fill="${cols[c]}"/>` +
          `<rect x="${t(i * sz + 3)}" y="${t(r * sz + 3)}" width="${t(sz - 6)}" height="${t(sz - 6)}" rx="${t(2)}" fill="none" stroke="#fffdf8" stroke-width="${t(1.4)}" stroke-dasharray="${t(3)} ${t(3)}"/>`;
        if ((r + i) % 3 === 0) s += heart(t(i * sz + sz / 2), t(r * sz + sz / 2), k * .9, "#fffdf8");
      }));
      return s + `</pattern>`;
    }
    return open(20) + `</pattern>`;   // plain
  }

  // ---------- the slots ----------
  const SHEETS = [
    { id: "hearts", name: "Hearts", kind: "hearts", base: "#ffd3dd", a: "#ff7f9c", fold: "#fff3f5" },
    { id: "quilt", name: "Patchwork", kind: "quilt", base: "#ffd3dd", q: ["#ffc2cf", "#bfe6cf", "#ffe08a", "#bfdcf5"], fold: "#fffdf8" },
    { id: "stars", name: "Starry", kind: "stars", base: "#6f7fcf", a: "#ffe08a", fold: "#dfe4fb" },
    { id: "flowers", name: "Daisies", kind: "flowers", base: "#fff1d6", a: "#ffffff", fold: "#e3f3e6" },
    { id: "dots", name: "Big Dots", kind: "dots", base: "#a9d4f5", a: "#fffdf8", fold: "#eef7ff" },
    { id: "berries", name: "Strawberries", kind: "berries", base: "#fff6ea", fold: "#ffe3e7" },
  ];
  // the plushie on the bed: the plushies (every one, from house/js/plushies.js; these come first), Lion first: Jaime's own plush Lion, 10+ years loved
  const STUFFIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  const HATS = [
    { id: "sun", name: "Sun Hat" }, { id: "cowboy", name: "Cowboy Hat" }, { id: "beret", name: "Beret" },
    { id: "beanie", name: "Bobble Hat" }, { id: "flowers", name: "Flower Crown" },
  ];
  const WALLS = [
    { id: "peach", name: "Peach Hearts", kind: "hearts", base: "#ffe7c7", a: "#ffdcbc" },
    { id: "mint", name: "Mint Leaves", kind: "leaves", base: "#e6f4e4", a: "#c8e6c6" },
    { id: "sky", name: "Sky Dots", kind: "dots", base: "#e2effa", a: "#f6fbff" },
    { id: "butter", name: "Butter Stars", kind: "stars", base: "#fff2cf", a: "#ffe3a0" },
    { id: "lilac", name: "Lilac Daisies", kind: "flowers", base: "#efe6fa", a: "#fbf7ff", c: "#ffe3a0", b: "#dfd0f2" },
    { id: "cream", name: "Plain Cream", kind: "plain", base: "#fff4e3" },
  ];
  const CURTAINS = [
    { id: "rose", name: "Rosy", kind: "plain", base: "#ff9fb3" },
    { id: "butter", name: "Butter Dots", kind: "dots", base: "#ffe08a", a: "#fffdf8" },
    { id: "mint", name: "Mint Leaves", kind: "leaves", base: "#c6ebd3", a: "#7cc58f" },
    { id: "lilac", name: "Lilac Stars", kind: "stars", base: "#cdb8ef", a: "#fffdf8" },
    { id: "daisy", name: "Daisies", kind: "flowers", base: "#a9d4f5", a: "#fffdf8", c: "#ffe08a", b: "#a9d4f5" },
    { id: "berry", name: "Berry Patch", kind: "berries", base: "#fff6ea" },
  ];
  const GARLANDS = [
    { id: "flags", name: "Pastel Flags" }, { id: "hearts", name: "Hearts" }, { id: "stars", name: "Paper Stars" },
    { id: "poms", name: "Pom-poms" }, { id: "leaves", name: "Leafy Vine" },
  ];
  // friends' photos: their own Dress-Up Closet art (Jaime's pick), head and shoulders
  const PHOTOS = [
    { id: "baba", name: "Baba", bg: "#bfe6f5" }, { id: "jingles", name: "Jingles", bg: "#c6ebd3" }, { id: "cheese", name: "Cheese", bg: "#ffe3a3" },
    { id: "capy", name: "Capy", bg: "#ffd3dd" }, { id: "skunky", name: "Skunky", bg: "#e0d4f7" }, { id: "tumble", name: "Tumble", bg: "#ffe0c2" },
  ];
  const FRAMES = [
    { id: "wood", name: "Oak" }, { id: "gold", name: "Gold" }, { id: "hearts", name: "Sweetheart" },
    { id: "flowers", name: "Flowers" }, { id: "mint", name: "Painted Mint" }, { id: "snap", name: "Snapshot" },
    { id: "ornate", name: "Gilded Scallops" }, { id: "cameo", name: "Oval Cameo" },
  ];
  // the little standing picture on the shelf: Pixel Pals pictures, a second photo, or a pressed flower
  const PICTURES = [
    { id: "heart", name: "Pixel Heart", px: "heart" }, { id: "mushroom", name: "Pixel Mushroom", px: "mushroom" },
    { id: "strawberry", name: "Pixel Strawberry", px: "strawberry" }, { id: "cottage", name: "Pixel Cottage", px: "cottage" },
    { id: "pressed", name: "Pressed Flower" }, { id: "sunset", name: "Little Painting" }, { id: "lion", name: "Lion's Photo", photo: { id: "lion", bg: "#ffe3a3" } },
  ];
  const FLOORS = [
    { id: "honey", name: "Honey Oak", a: "#d9a066", b: "#c48a52" }, { id: "maple", name: "Maple", a: "#ebc794", b: "#d6ab72" },
    { id: "cherry", name: "Cherry", a: "#c07c52", b: "#a5653f" }, { id: "white", name: "Whitewash", a: "#efe2cf", b: "#d9c7ae" },
    { id: "mint", name: "Painted Mint", a: "#c4e5cf", b: "#a6cfb4" },
  ];
  const RUGS = [
    { id: "rose", name: "Rosy", a: "#ffc2cf", b: "#fffdf8" }, { id: "sky", name: "Sky Cloud", a: "#a9d4f5", b: "#fffdf8" },
    { id: "mint", name: "Braided Mint", a: "#9fdcb4", b: "#c6ebd3" }, { id: "butter", name: "Daisy Ring", a: "#ffe08a", b: "#fffdf8" },
    { id: "lilac", name: "Lilac Heart", a: "#cdb8ef", b: "#ff9fb3" },
  ];
  const SNACKS = [
    { id: "cookies", name: "Milk and Cookies" }, { id: "berries", name: "Strawberries" }, { id: "cocoa", name: "Hot Cocoa" },
    { id: "toast", name: "Honey Toast" }, { id: "cupcake", name: "Cupcake" }, { id: "pizza", name: "Pizza Slice" },
  ];
  const SOCKS = [
    { id: "sky", name: "Sky Blue", c: "#a9d4f5", t: "#fffdf8" }, { id: "hearts", name: "Rosy Hearts", c: "#ffc2cf", t: "#ff7f9c", m: "heart" },
    { id: "dots", name: "Butter Dots", c: "#ffe08a", t: "#f5bf4f", m: "dots" }, { id: "mint", name: "Mint Toes", c: "#9fdcb4", t: "#ff9fb3" },
    { id: "stars", name: "Lilac Stars", c: "#cdb8ef", t: "#fffdf8", m: "star" },
  ];
  // Hamster Tubes' own hamsters (its art.js CAST order); the golden crumbs one is its star
  const HAMSTERS = [
    { id: "golden", name: "Crumbs", k: 6 }, { id: "orange", name: "Blossom", k: 1 }, { id: "specs", name: "Specs", k: 2 },
    { id: "cream", name: "Bow", k: 3 }, { id: "grey", name: "Sprout", k: 4 }, { id: "patch", name: "Patches", k: 5 },
  ];
  const CORNERS = [
    { id: "yarn", name: "Yarn Basket" }, { id: "boots", name: "Cowboy Boots" }, { id: "fern", name: "Fern" },
    { id: "knit", name: "Knitting" }, { id: "books", name: "Story Books" },
  ];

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

  // a photo frame around (x, y, w, h); the photo itself is drawn inside by the caller. nail: hang it from a nail.
  // k sizes the frame's border and trims (1 for the wall photo; about .55 for the little one on the shelf)
  function frame(id, x, y, w, h, inner, nail = true, k = 1) {
    const m = 9 * k, q = (n) => +(n * k).toFixed(2);
    const box = (f, rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q(rx)}" fill="${f}" ${S(2.6)}/>`;
    const win = (rx = 3) => `<rect x="${x + m}" y="${y + m}" width="${w - 2 * m}" height="${h - 2 * m}" rx="${q(rx)}" fill="none" ${S(2.2)}/>`;
    const hang = nail ? `<path d="M${x + w / 2 - 16},${y + 3} L${x + w / 2},${y - 16} L${x + w / 2 + 16},${y + 3}" fill="none" stroke="${C.soft}" stroke-width="2"/><circle cx="${x + w / 2}" cy="${y - 16}" r="3" fill="${C.gold}" ${S(1.6)}/>` : "";
    if (id === "snap") {   // a white snapshot with a wide bottom and a strip of washi tape
      const b = q(7);
      return `<g transform="rotate(-4 ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h + q(12)}" rx="3" fill="#fffdf8" ${S(2.6)}/>${inner(x + b, y + b, w - 2 * b, h - 2 * b)}` +
        `<rect x="${x + b}" y="${y + b}" width="${w - 2 * b}" height="${h - 2 * b}" fill="none" ${S(1.8)}/><rect x="${x + w / 2 - q(18)}" y="${y - q(8)}" width="${q(36)}" height="${q(14)}" rx="2" fill="#ffc2cf" opacity=".9" transform="rotate(6 ${x + w / 2} ${y})"/></g>`;
    }
    if (id === "cameo") {   // an oval cameo: a rosy oval frame with a little bow on top; the photo shows in the oval
      const cx = x + w / 2, cy = y + h / 2, cid = R.uid("cam");
      return hang + `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="#ffc2cf" ${S(2.6)}/>` +
        `<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - m}" ry="${h / 2 - m}"/></clipPath></defs><g clip-path="url(#${cid})">${inner(x + m, y + m, w - 2 * m, h - 2 * m)}</g>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - m}" ry="${h / 2 - m}" fill="none" ${S(2.2)}/><ellipse cx="${cx}" cy="${cy}" rx="${w / 2 - q(4)}" ry="${h / 2 - q(4)}" fill="none" stroke="#fffdf8" stroke-width="${q(1.8)}" stroke-dasharray="${q(2)} ${q(5)}" stroke-linecap="round"/>` +
        `<path d="M${cx},${y + q(2)} C${cx - q(6)},${y - q(8)} ${cx - q(14)},${y - q(6)} ${cx - q(12)},${y + q(1)} C${cx - q(10)},${y + q(6)} ${cx - q(4)},${y + q(5)} ${cx},${y + q(2)}Z M${cx},${y + q(2)} C${cx + q(6)},${y - q(8)} ${cx + q(14)},${y - q(6)} ${cx + q(12)},${y + q(1)} C${cx + q(10)},${y + q(6)} ${cx + q(4)},${y + q(5)} ${cx},${y + q(2)}Z" fill="#ff7f9c" ${S(2)}/><circle cx="${cx}" cy="${y + q(2)}" r="${q(3)}" fill="#ff7f9c" ${S(1.8)}/>`;
    }
    const pic = inner(x + m, y + m, w - 2 * m, h - 2 * m);
    if (id === "ornate") {   // gilded scallops: a gold frame whose edge is all soft bumps, a gold bead at each corner
      const r = q(4.4), bumps = [];
      const nx = Math.max(3, Math.round(w / (r * 2.1))), ny = Math.max(3, Math.round(h / (r * 2.1)));
      for (let i = 0; i <= nx; i++) { const bx = x + w * i / nx; bumps.push([bx, y], [bx, y + h]); }
      for (let j = 1; j < ny; j++) { const by = y + h * j / ny; bumps.push([x, by], [x + w, by]); }
      let s = hang + bumps.map(([bx, by]) => `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r}" fill="#f2c75a" ${S(2)}/>`).join("") +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q(3)}" fill="#f2c75a"/>` + `<rect x="${x + q(3.6)}" y="${y + q(3.6)}" width="${w - q(7.2)}" height="${h - q(7.2)}" rx="2" fill="#ffe08a" stroke="#c9962e" stroke-width="${q(1.6)}"/>` + pic + win(2);
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => { s += `<circle cx="${cx}" cy="${cy}" r="${q(5.6)}" fill="#ffe08a" ${S(2)}/><circle cx="${cx}" cy="${cy}" r="${q(2)}" fill="#c9962e"/>`; });
      return s;
    }
    if (id === "gold") {
      let s = hang + box("#f2c75a", 4) + `<rect x="${x + q(4)}" y="${y + q(4)}" width="${w - q(8)}" height="${h - q(8)}" rx="2" fill="none" stroke="#c9962e" stroke-width="2"/>` + pic + win(2);
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => { s += `<circle cx="${cx}" cy="${cy}" r="${q(7)}" fill="#f2c75a" ${S(2.2)}/><circle cx="${cx}" cy="${cy}" r="${q(2.4)}" fill="#c9962e"/>`; });
      return s;
    }
    if (id === "hearts") {
      let s = hang + box("#ff9fb3", 10) + pic + win(6);
      [[x + q(3), y + q(4)], [x + w - q(3), y + q(4)], [x + q(3), y + h - q(2)], [x + w - q(3), y + h - q(2)]].forEach(([cx, cy]) => { s += `<path d="M${cx},${cy + q(7)} C${cx - q(11)},${cy - q(1)} ${cx - q(7)},${cy - q(11)} ${cx},${cy - q(5)} C${cx + q(7)},${cy - q(11)} ${cx + q(11)},${cy - q(1)} ${cx},${cy + q(7)}Z" fill="#ff7f9c" ${S(2.2)}/>`; });
      return s;
    }
    if (id === "flowers") {
      let s = hang + box("#fff1d6", 8) + pic + win(4);
      [[x + 2, y + 2], [x + w - 2, y + 2], [x + 2, y + h - 2], [x + w - 2, y + h - 2], [x + w / 2, y + h + 1]].forEach(([cx, cy], i) => {
        for (let j = 0; j < 5; j++) { const a = j * 72 * Math.PI / 180; s += `<circle cx="${(cx + q(5.5) * Math.sin(a)).toFixed(1)}" cy="${(cy - q(5.5) * Math.cos(a)).toFixed(1)}" r="${q(4)}" fill="${i % 2 ? "#ffc2cf" : "#fffdf8"}" ${S(1.6)}/>`; }
        s += `<circle cx="${cx}" cy="${cy}" r="${q(3.2)}" fill="#f5bf4f" ${S(1.4)}/>`;
      });
      return s;
    }
    if (id === "mint") return hang + box("#a8dcbc", 12) + `<rect x="${x + q(3.5)}" y="${y + q(3.5)}" width="${w - q(7)}" height="${h - q(7)}" rx="${q(9)}" fill="none" stroke="#fffdf8" stroke-width="1.6" stroke-dasharray="3 4"/>` + pic + win(7);
    return hang + box(C.wood, 4) + `<path d="M${x + q(4)},${y + q(4)} L${x + m},${y + m} M${x + w - q(4)},${y + q(4)} L${x + w - m},${y + m} M${x + q(4)},${y + h - q(4)} L${x + m},${y + h - m} M${x + w - q(4)},${y + h - q(4)} L${x + w - m},${y + h - m}" stroke="${C.woodDark}" stroke-width="1.8"/>` + pic + win(2);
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
  // the garland: a string from x0 to x1 at height y, sagging by sag in the middle, with n things on it, k their size
  function garland(id, x0 = -4, x1 = W + 4, y0 = 18, sag = 17, k = 1) {
    const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, yAt = (x) => y0 + sag * (1 - Math.pow((x - mid) / half, 2));
    const pal = ["#ff9fb3", "#ffe08a", "#a8dcbc", "#a9d4f5", "#cdb8ef"], str = `M${x0},${y0} Q${mid},${y0 + sag * 2} ${x1},${y0}`;
    let s = id === "leaves" ? `<path d="${str}" fill="none" stroke="#7cc58f" stroke-width="${3.6 * k}"/><path d="${str}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".5"/>` : `<path d="${str}" fill="none" ${S(2.2)}/>`;
    const step = (id === "poms" || id === "leaves" ? 28.5 : 37) * k, n = Math.floor((x1 - x0 - 12 * k) / step) + 1, first = mid - (n - 1) * step / 2;
    for (let i = 0; i < n; i++) {
      const x = first + i * step, y = yAt(x), f = pal[i % 5], g = (inner) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${inner}</g>`;
      if (id === "hearts") s += g(heart(0, 9, 1.35, f).replace("/>", ` ${S(2 / k)}/>`));
      else if (id === "stars") s += g(star(0, 10, 10, f).replace(/stroke="[^"]*" stroke-width="1.6"/, `stroke="${INK}" stroke-width="${2 / k}"`));
      else if (id === "poms") s += g(`<circle cx="0" cy="6" r="7" fill="${f}" ${S(2 / k)}/>`);
      else if (id === "leaves") s += g(`<path d="M0,0 c${i % 2 ? 8 : -8},4 ${i % 2 ? 10 : -10},12 ${i % 2 ? 4 : -4},16 c${i % 2 ? -6 : 6},-2 ${i % 2 ? -8 : 8},-10 ${i % 2 ? -4 : 4},-16z" fill="${i % 3 ? "#9fd68f" : "#7cc58f"}" ${S(1.8 / k)}/>` + (i % 4 === 1 ? `<circle cx="0" cy="3" r="4" fill="#ffc2cf" ${S(1.6 / k)}/>` : ""));
      else s += g(`<path d="M-11,-1 L11,1 L0,19Z" fill="${f}" ${S(2 / k)}/>`);
    }
    return s;
  }
  // a rug, its middle at (cx, cy)
  function rug(o, cx, cy, rx = 132, ry = 28) {
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${o.a}" ${S(2.6)}/>`;
    if (o.id === "mint") s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx * .76}" ry="${ry * .7}" fill="${o.b}" stroke="${INK}" stroke-width="1.8" stroke-opacity=".4"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .5}" ry="${ry * .42}" fill="${o.a}" stroke="${INK}" stroke-width="1.8" stroke-opacity=".4"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .24}" ry="${ry * .18}" fill="${o.b}"/>`;
    else if (o.id === "sky") { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += `<circle cx="${(cx + rx * .97 * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * .92 * Math.sin(a)).toFixed(1)}" r="${ry * .26}" fill="${o.b}" ${S(1.8)}/>`; } s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx * .86}" ry="${ry * .74}" fill="${o.a}"/><path d="M${cx - rx * .3},${cy + 4} c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="${o.b}" ${S(1.8)}/>`; }
    else if (o.id === "butter") { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; s += `<g transform="translate(${(cx + rx * .78 * Math.cos(a)).toFixed(1)} ${(cy + ry * .66 * Math.sin(a)).toFixed(1)}) scale(${ry / 20})">${daisy(0, 0, 1, o.b, "#f5bf4f")}</g>`; } }
    else if (o.id === "lilac") s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx * .86}" ry="${ry * .72}" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-dasharray="7 6"/>` + `<g transform="translate(${cx} ${cy}) scale(${ry / 9} ${ry / 14})">${heart(0, 0, 1, o.b).replace("/>", ` stroke="${INK}" stroke-width=".25"/>`)}</g>`;
    else s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx * .85}" ry="${ry * .72}" fill="none" stroke="${o.b}" stroke-width="2.6" stroke-dasharray="7 6"/>`;
    return s;
  }
  // the sock hanging out of the drawer: its top at (x, y)
  function sock(o, x, y) {
    const id = "M0,0 C1,10 -2,18 4,22 C10,26 18,24 18,18 C18,12 10,12 8,8 L8,0Z";
    let s = `<g transform="translate(${x} ${y})"><path d="${id}" fill="${o.c}" ${S(2.2)}/><path d="M11,24 C16,24 18,21 18,18 C18,15 14,13 12,13 C11,17 10,21 11,24Z" fill="${o.t}" ${S(1.6)}/><path d="M0,3 H8" stroke="${o.t}" stroke-width="3"/>`;
    if (o.m === "heart") s += heart(4, 12, .55, o.t);
    else if (o.m === "dots") s += `<circle cx="3" cy="9" r="1.8" fill="#fffdf8"/><circle cx="6" cy="16" r="1.8" fill="#fffdf8"/>`;
    else if (o.m === "star") s += star(4, 12, 3, "#fffdf8");
    return s + `</g>`;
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
    if (api && window.HAMSTER_VISIT) return window.HAMSTER_VISIT.hamsterArt(o, x, y + w * 46 / 62 * .1, w, { bow: api.pick("hambow").id, col: api.pick("hambowc").id });
    const h = w * 46 / 62;
    return A.hamster(w, false, o.k).replace(/<svg class="ham" viewBox="-1 -2 62 46"/, `<svg x="${x - w / 2}" y="${y - h * .9}" width="${w}" height="${h}" viewBox="-1 -2 62 46"`);
  }
  // Hamster Tubes' own little house (its doorway empty: the hamster sits outside)
  function hamHouse(x, y, k) {
    const A = window.ART && typeof window.ART.house === "function" ? window.ART : null;
    if (!A) return "";
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(-20 -32.5)">${A.house(A.HOUSES[0], true, 40 * k).replace(/<g class="hm">[\s\S]*?<\/g>/, "")}</g>`;
  }

  const sun = (x, y, r) => {
    let rays = "";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += `<path d="M${(x + (r + 4) * Math.cos(a - .18)).toFixed(1)},${(y + (r + 4) * Math.sin(a - .18)).toFixed(1)} L${(x + (r + 13) * Math.cos(a)).toFixed(1)},${(y + (r + 13) * Math.sin(a)).toFixed(1)} L${(x + (r + 4) * Math.cos(a + .18)).toFixed(1)},${(y + (r + 4) * Math.sin(a + .18)).toFixed(1)}Z" fill="#ffd24d" ${S(2)}/>`; }
    return `<g class="rm-anim"><g class="rm-sunrays" style="transform-origin:${x}px ${y}px">${rays}</g></g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe08a" ${S(2.4)}/>` +
      `<circle cx="${x - 6}" cy="${y - 2}" r="2.2" fill="${INK}"/><circle cx="${x + 6}" cy="${y - 2}" r="2.2" fill="${INK}"/><path d="M${x - 4},${y + 4} Q${x},${y + 8} ${x + 4},${y + 4}" fill="none" ${S(2)}/>` +
      `<circle cx="${x - 10}" cy="${y + 4}" r="3" fill="#ff9fb3" opacity=".7"/><circle cx="${x + 10}" cy="${y + 4}" r="3" fill="#ff9fb3" opacity=".7"/>`;
  };

  // the little cottage for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M40,12 V4 H47 V18" fill="#d99a5c" ${S(2.2)}/><path d="M6,22 L30,4 L54,22Z" fill="#ff9fb3" ${S(2.4)}/>` +
    `<rect x="11" y="21" width="38" height="21" rx="2" fill="#fff1d6" ${S(2.4)}/><path d="M25,42 V31 C25,27 35,27 35,31 V42" fill="#d99a5c" ${S(2.2)}/><rect x="14.5" y="26" width="7" height="7" rx="1.5" fill="#bfe6f5" ${S(1.8)}/><rect x="38.5" y="26" width="7" height="7" rx="1.5" fill="#bfe6f5" ${S(1.8)}/></svg>`;

  function draw(api) {
    const P = (id) => api.pick(id);
    const sh = P("sheets"), st = P("stuffy"), cu = P("curtains"), sn = P("snack"), ph = P("photo"), fr = P("frame");
    const wl = P("wall"), fl = P("floor"), ga = P("garland"), rg = P("rug"), sk = P("sock"), hm = P("hamster"), co = P("corner"), ht = P("hat"), pc = P("picture"), sf = P("shelfframe");
    const pS = api.uid("sheet"), pC = api.uid("curt"), pW = api.uid("wall"), cw = api.uid("win"), live = !api.reduced;
    let s = `<defs>${pattern(pS, sh)}${pattern(pC, cu)}${pattern(pW, wl, 2.1)}<clipPath id="${cw}"><rect x="50" y="78" width="122" height="128" rx="4"/></clipPath>` +
      `<style>.rm-anim .rm-sunrays{animation:rm-spin 24s linear infinite}.rm-anim.rm-sway{animation:rm-sway 5s ease-in-out infinite;transform-box:fill-box}` +
      `.rm-anim.rm-sway.l{transform-origin:0 0}.rm-anim.rm-sway.r{transform-origin:100% 0;animation-delay:-2.5s}.rm-anim.rm-bob{animation:rm-bob 2.8s ease-in-out infinite}` +
      `.rm-anim.rm-rustle{animation:rm-rustle 4s ease-in-out infinite}.rm-steam{animation:rm-steam 2.6s ease-in-out infinite}.rm-anim.rm-swing{animation:rm-swing 6s ease-in-out infinite}` +
      `@keyframes rm-spin{to{transform:rotate(360deg)}}@keyframes rm-sway{0%,100%{transform:skewX(0)}50%{transform:skewX(2.2deg)}}` +
      `@keyframes rm-bob{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-4px)}80%{transform:translateY(0)}88%{transform:translateY(-2px)}}` +
      `@keyframes rm-rustle{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}@keyframes rm-swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}` +
      `@keyframes rm-steam{0%,100%{opacity:.25;transform:translateY(2px)}50%{opacity:.9;transform:translateY(-3px)}}</style></defs>`;

    // the wallpaper and the floor (tap either to change it)
    s += `<rect data-slot="wall" width="${W}" height="${FLOOR}" fill="url(#${pW})"/>`;
    s += `<rect y="${FLOOR - 12}" width="${W}" height="12" fill="${C.woodLight}" ${S(2.4)}/>`;
    let boards = `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${fl.a}"/>`;
    for (let y = FLOOR + 26, i = 0; y < H; y += 30, i++) boards += `<path d="M0,${y} H${W} M${(i * 97 + 60) % W},${y - 30} V${y} M${(i * 97 + 250) % W},${y - 30} V${y}" stroke="${fl.b}" stroke-width="2.4"/>`;
    s += `<g data-slot="floor" data-hop="floor">${boards}</g>`;
    s += `<path d="M86,${FLOOR} L168,${FLOOR} L230,${H} L120,${H}Z" fill="#fff4cf" opacity=".5" pointer-events="none"/>`;   // sunlight from the window

    // the garland
    s += `<g data-slot="garland" data-hop="garland">${garland(ga.id)}</g>`;

    // the window: sky, a hill, the sun; the sill and a little plant
    s += `<rect x="40" y="68" width="142" height="148" rx="10" fill="#fffdf8" ${S(2.8)}/><g clip-path="url(#${cw})"><rect x="50" y="78" width="122" height="128" fill="#bfe6f5"/>` +
      `<path d="M50,178 C80,160 120,166 172,176 V206 H50Z" fill="#9fd68f" ${S(2.2)}/><path d="M150,176 V150" ${S(3)}/><circle cx="150" cy="142" r="14" fill="#7cc58f" ${S(2.2)}/>` +
      `<path d="M66,118 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="#fffdf8" ${S(2)}/>${sun(140, 104, 14)}</g>` +
      `<rect x="50" y="78" width="122" height="128" rx="4" fill="none" ${S(2.4)}/><path d="M111,78 V206 M50,142 H172" stroke="${INK}" stroke-width="4.5"/><path d="M111,79 V205 M51,142 H171" stroke="#fffdf8" stroke-width="2"/>` +
      `<rect x="32" y="214" width="158" height="11" rx="3" fill="#fffdf8" ${S(2.4)}/>`;
    s += `<path d="M156,214 L153,196 H171 L168,214Z" fill="#e0a25a" ${S(2.2)}/><path d="M162,196 C158,186 150,184 148,180 C156,180 162,186 162,196 C164,184 172,180 178,180 C176,188 168,190 162,196" fill="#7cc58f" ${S(2)}/>`;
    // curtains: a rod, two panels tied back
    const panel = (side) => {
      const l = side === "l", x0 = l ? 26 : 196, x1 = l ? 72 : 150, tie = 170;
      // gathered and tied back close to the window's outer edge (Jaime: the ties sat too far in)
      const d = l ? `M${x0},58 H${x1} C${x1 - 8},110 ${x1 - 30},150 ${x0 + 12},${tie} C${x0 + 18},190 ${x0 + 24},214 ${x0 + 28},236 L${x0},238Z`
        : `M${x0},58 H${x1} L${x1},58 C${x1 + 8},110 ${x1 + 30},150 ${x0 - 12},${tie} C${x0 - 18},190 ${x0 - 24},214 ${x0 - 28},236 L${x0},238Z`;
      const tieX = l ? x0 + 7 : x0 - 7;
      return `<g class="${live ? "rm-anim " : ""}rm-sway ${l ? "l" : "r"}"><path d="${d}" fill="url(#${pC})" ${S(2.6)}/>` +
        `<path d="${l ? `M${x0 + 12},62 C${x0 + 12},110 ${x0 + 10},150 ${x0 + 8},168` : `M${x0 - 12},62 C${x0 - 12},110 ${x0 - 10},150 ${x0 - 8},168`}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/>` +
        `<path d="M${tieX - 14},${tie - 5} C${tieX - 4},${tie - 2} ${tieX + 4},${tie - 2} ${tieX + 14},${tie - 5} L${tieX + 14},${tie + 3} C${tieX + 4},${tie + 6} ${tieX - 4},${tie + 6} ${tieX - 14},${tie + 3}Z" fill="#ffe08a" ${S(2.2)}/>` +
        `<path d="M${tieX + (l ? 10 : -10)},${tie + 2} l${l ? 4 : -4},14 l${l ? 5 : -5},-3Z" fill="#ffe08a" ${S(1.8)}/></g>`;
    };
    s += `<g data-slot="curtains" data-hop="curtains">${panel("l")}${panel("r")}<rect x="16" y="50" width="190" height="9" rx="4.5" fill="${C.woodDark}" ${S(2.4)}/>` +
      `<circle cx="16" cy="54.5" r="7" fill="${C.wood}" ${S(2.2)}/><circle cx="206" cy="54.5" r="7" fill="${C.wood}" ${S(2.2)}/></g>`;

    // the play tube (Hamster Tubes) up the wall from the shelf, then the shelf on its two brackets
    s += `<path d="M350,146 V96 C350,84 360,78 360,64 V-10" fill="none" stroke="${INK}" stroke-width="15"/><path d="M350,146 V96 C350,84 360,78 360,64 V-10" fill="none" stroke="#bfe6f5" stroke-width="10"/>` +
      `<path d="M343,118 H357 M353,40 H367" stroke="${INK}" stroke-width="2.2"/>`;
    s += `<path d="M238,192 V204 C238,210 246,210 250,206 M360,192 V204 C360,210 352,210 348,206" fill="none" ${S(3)}/><rect x="226" y="182" width="146" height="10" rx="3" fill="${C.wood}" ${S(2.4)}/>`;
    // the little standing picture (a slot): leaning on a back stand, resting on the shelf
    s += `<g data-slot="picture" data-hop="picture"><path d="M248,182 L262,150" ${S(3)}/>${frame(sf.id, 234, sf.id === "snap" ? 134 : 138, 42, 44, (x, y, w, h) => picture(pc, api, x, y, w, h), false, .55)}</g>`;
    // Hamster Tubes' house and the picked hamster beside it, bobbing now and then
    s += hamHouse(345, 182, 2) + `<g data-slot="hamster" data-hop="hamster" data-act="hamster"><g class="${live ? "rm-anim " : ""}rm-bob">${hamster(hm, 300, 182, 42, api)}</g></g>`;

    // the photo on the wall (tap to change the friend; the frame has its own button)
    s += `<g data-slot="photo" data-hop="photo">${frame(fr.id, 268, 236, 92, 96, (x, y, w, h) => photo(ph, api, x, y, w, h))}</g>`;

    // ---------- the bed, side on ----------
    const wood = C.wood, dark = C.woodDark;
    // the headboard (left) and footboard (right): solid boards whose posts reach the floor as legs
    const headboard = `<path d="M14,528 V318 C14,296 54,296 54,318 V528 H44 V506 H24 V528Z" fill="${wood}" ${S(2.8)}/><path d="M22,486 V326 C22,312 46,312 46,326 V486" fill="none" stroke="${dark}" stroke-width="2" opacity=".55"/>` +
      `<circle cx="34" cy="300" r="8" fill="${wood}" ${S(2.4)}/>`;
    const footboard = `<path d="M256,528 V378 C256,364 288,364 288,378 V528 H280 V506 H264 V528Z" fill="${wood}" ${S(2.8)}/><path d="M263,486 V384 C263,374 281,374 281,384 V486" fill="none" stroke="${dark}" stroke-width="2" opacity=".55"/>` +
      `<circle cx="272" cy="364" r="7" fill="${wood}" ${S(2.4)}/>`;
    // the side rail joins them; the mattress lies on it; the pillow at the head
    const rail = `<rect x="50" y="470" width="210" height="22" rx="4" fill="${wood}" ${S(2.6)}/><path d="M56,481 H254" stroke="${dark}" stroke-width="2" opacity=".5"/>`;
    const mattress = `<rect x="52" y="434" width="206" height="38" rx="9" fill="#fffdf8" ${S(2.6)}/><path d="M58,452 H252" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".35"/>`;
    const pillow = `<path d="M58,436 C52,414 62,402 84,404 H112 C128,404 132,420 128,438Z" fill="#fffdf8" ${S(2.6)}/><path d="M68,414 C84,410 106,410 120,416" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/>`;
    s += `<g data-slot="sheets">${headboard}${rail}${mattress}${pillow}</g>`;
    // the duvet lies ON the mattress: over its top, down its side to the rail; folded back at the head end
    const duvet = `M126,430 C140,427 150,426 160,427 C172,428 176,432 186,432 C196,432 200,428 212,427 C228,426 246,426 256,428 L257,478 C246,484 236,476 224,482 C212,488 200,476 188,482 C176,488 164,476 152,482 C142,486 134,480 126,482Z`;
    const fold = `M126,430 C134,427 142,426 150,426 C152,446 152,466 150,484 C142,486 134,484 126,482Z`;
    s += `<g data-slot="sheets" data-hop="sheets"><path d="${duvet}" fill="url(#${pS})" ${S(2.8)}/>` +
      `<path d="${fold}" fill="${sh.fold}" ${S(2.4)}/><path d="M150,426 C156,428 158,432 157,436" fill="none" ${S(2)}/>` +
      `<path d="M214,433 C230,431 242,431 252,433" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".3"/></g>`;
    // the plushie, sitting ON the duvet just past the fold: its feet (y 242 in the plushie's own units, every one) rest
    // in the little dip it makes; two creases either side show the squash
    s += `<g data-slot="stuffy" data-say="stuffy"><g data-hop="stuffy"><svg x="132" y="311.5" width="108" height="124" viewBox="-34 -50 268 306" overflow="visible">${api.plush(st.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g></g>` +
      `<path d="M160,431 C154,433 148,433 143,432 M212,431 C218,433 224,433 229,432" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".45" pointer-events="none"/>`;
    s += `<g data-slot="sheets">${footboard}</g>`;
    // the hat on the headboard's knob (a slot), swinging a little
    s += `<g data-slot="hat" data-hop="hat"><g class="${live ? "rm-anim " : ""}rm-swing" style="transform-origin:34px 296px"><g transform="translate(34 302) rotate(-10)">${hat(ht.id)}</g></g></g>`;

    // the nightstand: the drawer with a sock hanging out (a slot); the snack on top
    s += `<rect x="300" y="414" width="78" height="10" rx="3" fill="${wood}" ${S(2.4)}/><rect x="305" y="424" width="68" height="88" rx="4" fill="#f0c48a" ${S(2.6)}/>` +
      `<rect x="311" y="434" width="56" height="26" rx="4" fill="${wood}" ${S(2.2)}/><rect x="311" y="470" width="56" height="30" rx="4" fill="${wood}" ${S(2.2)}/>` +
      `<circle cx="339" cy="447" r="3.6" fill="#ffe08a" ${S(1.8)}/><circle cx="339" cy="485" r="3.6" fill="#ffe08a" ${S(1.8)}/>` +
      `<rect x="308" y="510" width="9" height="18" rx="2" fill="${dark}" ${S(2)}/><rect x="361" y="510" width="9" height="18" rx="2" fill="${dark}" ${S(2)}/>`;
    s += `<g data-slot="sock" data-hop="sock">${sock(sk, 348, 458)}</g><path d="M311,460 H367" fill="none" ${S(2.2)}/>`;
    s += `<g data-slot="snack" data-hop="snack">${snack(sn.id, 339, 416, 1.15)}</g>`;

    // the rug, and the corner spot on the floor (a slot: the Yarn Paws basket first)
    s += `<g data-slot="rug" data-hop="rug">${rug(rg, 168, 560)}</g>`;
    s += `<g data-slot="corner" data-hop="corner">${corner(co.id, 340, 590)}</g>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const swatch = (o, api, k = 1.3) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, k)}</defs><rect x="6" y="6" width="68" height="68" rx="16" fill="url(#${id})" ${S(2.6)}/>`; };
  const sheetTile = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, 1)}</defs><rect x="6" y="10" width="68" height="62" rx="12" fill="url(#${id})" ${S(2.6)}/><path d="M6,24 V22 C6,15 11,10 18,10 H62 C69,10 74,15 74,22 V24Z" fill="${o.fold}" ${S(2.4)}/>`; };
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${api.plush(o.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  const photoTile = (o, api) => `<rect x="8" y="6" width="64" height="68" rx="6" fill="${C.wood}" ${S(2.4)}/>${photo(o, api, 15, 13, 50, 54)}<rect x="15" y="13" width="50" height="54" rx="2" fill="none" ${S(2)}/>`;
  const frameTile = (o) => frame(o.id, 16, 16, 48, 50, (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#bfe6f5"/><path d="M${x},${y + h} L${x + w * .35},${y + h * .55} L${x + w * .6},${y + h * .8} L${x + w * .75},${y + h * .65} L${x + w},${y + h}Z" fill="#9fd68f"/>`, false);
  const pictureTile = (o, api) => frame(api.pick("shelfframe").id, 16, 12, 48, 54, (x, y, w, h) => picture(o, api, x, y, w, h), false, .7);
  const shelfFrameTile = (o, api) => frame(o.id, 16, 12, 48, 54, (x, y, w, h) => picture(api.pick("picture"), api, x, y, w, h), false, .7);
  const hatTile = (o) => `<g transform="translate(40 46) scale(1.35)">${hat(o.id)}</g>`;
  const garlandTile = (o) => `<rect x="4" y="6" width="72" height="68" rx="14" fill="#fff4e3" ${S(2.4)}/>${garland(o.id, 6, 74, 26, 9, .62)}`;
  // the floor's tile: a little corner of the room, wall above and boards below
  const floorTile = (o, api) => { const id = api.uid("fc"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})"><rect x="6" y="6" width="68" height="68" fill="#fff4e3"/>` +
    `<rect x="6" y="30" width="68" height="44" fill="${o.a}"/><path d="M6,44 H74 M6,58 H74 M30,30 V44 M60,44 V58 M20,58 V74" stroke="${o.b}" stroke-width="3"/><rect x="2" y="25" width="76" height="6" fill="${C.woodLight}" ${S(2)}/></g>` +
    `<rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.6)}/>`; };
  const rugTile = (o) => rug(o, 40, 44, 34, 24);
  const snackTile = (o) => snack(o.id, 40, 66, 1.12);
  const sockTile = (o) => `<g transform="translate(26 12) scale(2.4)">${sock(o, 0, 0).replace(/^<g transform="translate\(0 0\)">/, "<g>")}</g>`;
  const hamsterTile = (o) => hamster(o, 40, 66, 62);
  const cornerTile = (o) => `<g transform="translate(40 74) scale(${o.id === "fern" ? .82 : .95}) translate(-40 -74)">${corner(o.id, o.id === "yarn" ? 46 : 40, 74)}</g>`;

  R.add({
    id: "cottage", title: "My Room", sub: "in the Cozy Cottage", building: "cottage", view: [W, H], mark: MARK,
    needs: ["plush", "pixelpals"], scripts: ["../hamster-tubes/js/art.js?v=20261227eye1", "js/room-hamster.js?v=20261226ham2"], later: ["cast"],
    slots: [
      { id: "sheets", label: "Sheets", options: SHEETS, tile: sheetTile },
      { id: "stuffy", label: "Stuffy", get options() { return R.plushOptions(STUFFIES); }, tile: plushTile, pickTitle: "Who sleeps on your bed?" },
      { id: "hat", label: "Hat", options: HATS, tile: hatTile, pickTitle: "Which hat hangs on the bed?" },
      { id: "wall", label: "Wallpaper", options: WALLS, tile: (o, api) => swatch(o, api, 1.1) },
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
      // the hamster's bow, put on in the hamster visit (no button here; it is saved like any pick)
      { id: "hambow", label: "Hamster Bow", hidden: true, options: [{ id: "none", name: "None" }, { id: "tie", name: "Bow Tie" }, { id: "bow", name: "Head Bow" }], tile: () => "" },
      { id: "hambowc", label: "Bow Colour", hidden: true, options: ["rose", "red", "sky", "mint", "butter", "lilac"].map((id) => ({ id, name: id })), tile: () => "" },
    ],
    groups: [
      { id: "bed", label: "Bed", slots: ["sheets", "stuffy", "hat"] },
      { id: "walls", label: "Walls", slots: ["wall", "curtains", "garland", "photo", "frame", "picture", "shelfframe"] },
      { id: "things", label: "Floor and Things", slots: ["floor", "rug", "corner", "snack", "sock", "hamster"] },
    ],
    // a little something extra (Jaime: like Rosie's jokes): tap the plushie and it says something
    // the activity: a visit with your hamster, all zoomed up (room-hamster.js). Tap the pill, or the hamster itself
    activities: [{
      id: "hamster", label: (api) => `Visit ${api.pick("hamster").name}`, title: "Hamster Visit", sub: (api) => `with ${api.pick("hamster").name}, in My Room`,
      icon: `<svg viewBox="0 0 24 24"><path d="M12,20 C4,14 3,9 6,6.5 C8.5,4.5 11,5.5 12,8 C13,5.5 15.5,4.5 18,6.5 C21,9 20,14 12,20Z" fill="#ff9fb3" ${S(2)}/></svg>`,
      pin: { x: 3, y: 97 },
      open: (host) => window.HAMSTER_VISIT ? window.HAMSTER_VISIT.open(host, host.pick("hamster")) : null,
    }],
    talk: {
      stuffy: (api) => {
        const n = api.pick("stuffy").name, out = ["Mmm... five more minutes.", "This is my favourite spot.", "Did somebody say bedtime story?",
          "I'm keeping the pillow warm for you.", `${n} is all comfy. Thank you!`, "Hugs are free here."];
        if (api.pick("stuffy").id === "lion") out.push("Years and years of hugs, and still fluffy!");
        return out;
      },
    },
    draw,
  });
})();
