/* Cozy Arcade rooms: the Cozy Cottage bedroom (room.html?b=cottage). FIRST DRAFT, unlisted (Jaime, 2026-12-26).
 *
 * Jaime: "you could go to your room in the cozy home and pick your bed sheets, pick your stuffy on the bed" and
 * "put up their photos on the wall... customize the frames... what snack is on your nightstand... the curtains".
 * All customising, no collectible shelf (her call: collectibles only where they fit).
 *
 * The cottage's games, each with a little nod in the room:
 *   Stuffy Sort     the plushie on the bed (its own plushie drawings, no bow tie)
 *   Sock Drawer     the nightstand's drawer, a sock peeking out
 *   Yarn Paws       the yarn basket on the rug
 *   Hamster Tubes   the hamster house on the shelf, a hamster peeking out
 *   Pixel Pals      a little pixel heart (its first puzzle) on the shelf
 *   Dress-Up Closet the sun hat on the bedpost
 *
 * Scene: 390 x 600. The wall meets the floor at y 452. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S, C = R.C;
  const W = 390, H = 600, FLOOR = 452;

  // ---------- patterns (sheets and curtains share them) ----------
  const heart = (x, y, k, fill) => `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - 1 * k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - 1 * k} ${x},${y + 5 * k}Z" fill="${fill}"/>`;
  const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const daisy = (x, y, k, petal, mid) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; s += `<ellipse cx="${(x + 4.6 * k * Math.sin(a)).toFixed(1)}" cy="${(y - 4.6 * k * Math.cos(a)).toFixed(1)}" rx="${2.9 * k}" ry="${2.9 * k}" fill="${petal}"/>`; } return s + `<circle cx="${x}" cy="${y}" r="${2.6 * k}" fill="${mid}"/>`; };
  const berry = (x, y, k) => `<path d="M${x},${y + 7 * k} C${x - 6 * k},${y + 2 * k} ${x - 6 * k},${y - 4 * k} ${x},${y - 4 * k} C${x + 6 * k},${y - 4 * k} ${x + 6 * k},${y + 2 * k} ${x},${y + 7 * k}Z" fill="#ef5b6a"/>` +
    `<path d="M${x - 4 * k},${y - 4 * k} L${x},${y - 1.5 * k} L${x + 4 * k},${y - 4 * k} L${x},${y - 6.5 * k}Z" fill="#6fbf6a"/><circle cx="${x - 1.8 * k}" cy="${y + 1 * k}" r="${.8 * k}" fill="#ffe08a"/><circle cx="${x + 1.8 * k}" cy="${y + 2.5 * k}" r="${.8 * k}" fill="#ffe08a"/>`;
  // a pattern by kind; k scales it (the picker tiles use a bigger k so they read at a glance)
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
    { id: "flowers", name: "Daisies", kind: "flowers", base: "#fff1d6", a: "#ffffff", fold: "#fffdf8" },
    { id: "dots", name: "Big Dots", kind: "dots", base: "#a9d4f5", a: "#fffdf8", fold: "#eef7ff" },
    { id: "berries", name: "Strawberries", kind: "berries", base: "#fff6ea", fold: "#ffe3e7" },
  ];
  // the plushie on the bed: the Stuffy Sort plushies (cast ids), Lion first: Jaime's own plush Lion, 10+ years loved
  const STUFFIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  const CURTAINS = [
    { id: "rose", name: "Rosy", kind: "plain", base: "#ff9fb3" },
    { id: "butter", name: "Butter Dots", kind: "dots", base: "#ffe08a", a: "#fffdf8" },
    { id: "mint", name: "Mint Leaves", kind: "leaves", base: "#c6ebd3", a: "#7cc58f" },
    { id: "lilac", name: "Lilac Stars", kind: "stars", base: "#cdb8ef", a: "#fffdf8" },
    { id: "daisy", name: "Daisies", kind: "flowers", base: "#a9d4f5", a: "#fffdf8", c: "#ffe08a", b: "#a9d4f5" },
    { id: "berry", name: "Berry Patch", kind: "berries", base: "#fff6ea" },
  ];
  const SNACKS = [
    { id: "cookies", name: "Milk and Cookies" }, { id: "berries", name: "Strawberries" }, { id: "cocoa", name: "Hot Cocoa" },
    { id: "toast", name: "Honey Toast" }, { id: "cupcake", name: "Cupcake" }, { id: "pizza", name: "Pizza Slice" },
  ];
  const PHOTOS = [
    { id: "baba", name: "Baba", bg: "#bfe6f5" }, { id: "jingles", name: "Jingles", bg: "#c6ebd3" }, { id: "cheese", name: "Cheese", bg: "#ffe3a3" },
    { id: "capy", name: "Capy", bg: "#ffd3dd" }, { id: "skunky", name: "Skunky", bg: "#e0d4f7" }, { id: "tumble", name: "Tumble", bg: "#ffe0c2" },
  ];
  const FRAMES = [
    { id: "wood", name: "Oak" }, { id: "gold", name: "Gold" }, { id: "hearts", name: "Sweetheart" },
    { id: "flowers", name: "Flowers" }, { id: "mint", name: "Painted Mint" }, { id: "snap", name: "Snapshot" },
  ];

  // ---------- drawing bits ----------
  // a snack sitting on y (its middle at x); k scales it
  function snack(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const plate = `<ellipse cx="0" cy="-3" rx="24" ry="6" fill="#fffdf8" ${S(2.4)}/><ellipse cx="0" cy="-4" rx="15" ry="3" fill="#f3ead8"/>`;
    if (id === "cookies") return g(`<path d="M8,-2 L10,-34 H30 L32,-2Z" fill="#fffdf8" ${S(2.4)}/><path d="M11,-22 H29 L30,-4 H10Z" fill="#fff" opacity=".0"/><path d="M11.5,-26 H28.5" stroke="#d6e6f2" stroke-width="3"/>` +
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
      `<circle cx="3" cy="-42" r="5" fill="#e5534b" ${S(2.2)}/><path d="M3,-47 C4,-52 8,-53 10,-53" fill="none" ${S(2)}/><circle cx="-8" cy="-25" r="1.6" fill="#7fb6e8"/><circle cx="6" cy="-27" r="1.6" fill="#ffe08a"/><circle cx="-1" cy="-31" r="1.6" fill="#8cc98a"/>`);
    // pizza: a Sunny Slice slice on a plate
    return g(plate + `<path d="M-20,-7 C-8,-5 8,-5 20,-7 L2,-30Z" fill="#ffd46b" ${S(2.4)}/><path d="M-22,-8 C-8,-3 8,-3 22,-8 L21,-4 C8,0 -8,0 -21,-4Z" fill="#e0a25a" ${S(2.2)}/>` +
      `<circle cx="-6" cy="-12" r="3.4" fill="#e5534b" ${S(1.6)}/><circle cx="7" cy="-12" r="3" fill="#e5534b" ${S(1.6)}/><circle cx="1" cy="-21" r="2.6" fill="#e5534b" ${S(1.6)}/><path d="M-12,-9 l2,-3 M5,-19 l3,-1" stroke="#6fbf6a" stroke-width="2.4" stroke-linecap="round"/>`);
  }

  // a photo frame around (x, y, w, h); the photo itself is drawn inside by the caller
  function frame(id, x, y, w, h, inner) {
    const m = 9;   // the frame's width
    const box = (f, rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S(2.6)}/>`;
    const win = (rx = 3) => `<rect x="${x + m}" y="${y + m}" width="${w - 2 * m}" height="${h - 2 * m}" rx="${rx}" fill="none" ${S(2.2)}/>`;
    const nail = `<path d="M${x + w / 2 - 16},${y + 3} L${x + w / 2},${y - 16} L${x + w / 2 + 16},${y + 3}" fill="none" stroke="${C.soft}" stroke-width="2"/><circle cx="${x + w / 2}" cy="${y - 16}" r="3" fill="${C.gold}" ${S(1.6)}/>`;
    if (id === "snap") {   // a white snapshot with a wide bottom and a strip of washi tape
      return `<g transform="rotate(-4 ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h + 12}" rx="3" fill="#fffdf8" ${S(2.6)}/>${inner(x + 7, y + 7, w - 14, h - 14)}` +
        `<rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="none" ${S(1.8)}/><rect x="${x + w / 2 - 18}" y="${y - 8}" width="36" height="14" rx="2" fill="#ffc2cf" opacity=".9" transform="rotate(6 ${x + w / 2} ${y})"/></g>`;
    }
    const pic = inner(x + m, y + m, w - 2 * m, h - 2 * m);
    if (id === "gold") {
      let s = nail + box("#f2c75a", 4) + `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="2" fill="none" stroke="#c9962e" stroke-width="2"/>` + pic + win(2);
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => { s += `<circle cx="${cx}" cy="${cy}" r="7" fill="#f2c75a" ${S(2.2)}/><circle cx="${cx}" cy="${cy}" r="2.4" fill="#c9962e"/>`; });
      return s;
    }
    if (id === "hearts") {
      let s = nail + box("#ff9fb3", 10) + pic + win(6);
      [[x + 3, y + 4], [x + w - 3, y + 4], [x + 3, y + h - 2], [x + w - 3, y + h - 2]].forEach(([cx, cy]) => { s += `<path d="M${cx},${cy + 7} C${cx - 11},${cy - 1} ${cx - 7},${cy - 11} ${cx},${cy - 5} C${cx + 7},${cy - 11} ${cx + 11},${cy - 1} ${cx},${cy + 7}Z" fill="#ff7f9c" ${S(2.2)}/>`; });
      return s;
    }
    if (id === "flowers") {
      let s = nail + box("#fff1d6", 8) + pic + win(4);
      [[x + 2, y + 2], [x + w - 2, y + 2], [x + 2, y + h - 2], [x + w - 2, y + h - 2], [x + w / 2, y + h + 1]].forEach(([cx, cy], i) => {
        for (let j = 0; j < 5; j++) { const a = j * 72 * Math.PI / 180; s += `<circle cx="${(cx + 5.5 * Math.sin(a)).toFixed(1)}" cy="${(cy - 5.5 * Math.cos(a)).toFixed(1)}" r="4" fill="${i % 2 ? "#ffc2cf" : "#fffdf8"}" ${S(1.6)}/>`; }
        s += `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#f5bf4f" ${S(1.4)}/>`;
      });
      return s;
    }
    if (id === "mint") return nail + box("#a8dcbc", 12) + `<rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" rx="9" fill="none" stroke="#fffdf8" stroke-width="1.6" stroke-dasharray="3 4"/>` + pic + win(7);
    // oak
    return nail + box(C.wood, 4) + `<path d="M${x + 4},${y + 4} L${x + m},${y + m} M${x + w - 4},${y + 4} L${x + w - m},${y + m} M${x + 4},${y + h - 4} L${x + m},${y + h - m} M${x + w - 4},${y + h - 4} L${x + w - m},${y + h - m}" stroke="${C.woodDark}" stroke-width="1.8"/>` + pic + win(2);
  }
  // a friend's photo: their plushie drawing, head and shoulders, on a soft colour
  function photo(p, api, x, y, w, h) {
    const id = api.uid("ph");
    return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/></clipPath></defs><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.bg}"/>` +
      `<circle cx="${x + w * .82}" cy="${y + h * .2}" r="${w * .1}" fill="#fffdf8" opacity=".7"/>` +
      `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="-6 -34 212 212" preserveAspectRatio="xMidYMin slice">${api.plush(p.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g>`;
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
    const sh = api.pick("sheets"), st = api.pick("stuffy"), cu = api.pick("curtains"), sn = api.pick("snack"), ph = api.pick("photo"), fr = api.pick("frame");
    const pS = api.uid("sheet"), pC = api.uid("curt"), pR = api.uid("rug"), cw = api.uid("win");
    let s = `<defs>${pattern(pS, sh)}${pattern(pC, cu)}<clipPath id="${cw}"><rect x="50" y="78" width="122" height="128" rx="4"/></clipPath>` +
      `<style>.rm-anim .rm-sunrays{animation:rm-spin 24s linear infinite}.rm-anim.rm-sway{animation:rm-sway 5s ease-in-out infinite;transform-box:fill-box}` +
      `.rm-anim.rm-sway.l{transform-origin:0 0}.rm-anim.rm-sway.r{transform-origin:100% 0;animation-delay:-2.5s}.rm-anim.rm-peek{animation:rm-peek 4.5s ease-in-out infinite}` +
      `.rm-anim.rm-bob{animation:rm-bob 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}.rm-steam{animation:rm-steam 2.6s ease-in-out infinite}` +
      `@keyframes rm-spin{to{transform:rotate(360deg)}}@keyframes rm-sway{0%,100%{transform:skewX(0)}50%{transform:skewX(2.2deg)}}` +
      `@keyframes rm-peek{0%,35%,100%{transform:translateY(9px)}45%,80%{transform:translateY(0)}}@keyframes rm-bob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}` +
      `@keyframes rm-steam{0%,100%{opacity:.25;transform:translateY(2px)}50%{opacity:.9;transform:translateY(-3px)}}</style></defs>`;

    // the wall and the floor
    s += `<rect width="${W}" height="${FLOOR}" fill="#ffe7c7"/>`;
    for (let i = 0; i < 9; i++) { const x = 30 + i * 44, y = 266 + (i % 2) * 40; s += `<g opacity=".55">${heart(x, y, .8, "#ffd0a8")}</g>`; }   // a few soft hearts on the wallpaper
    s += `<rect y="${FLOOR - 12}" width="${W}" height="12" fill="${C.woodLight}" ${S(2.4)}/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#d9a066"/>`;
    for (let y = FLOOR + 26, i = 0; y < H; y += 30, i++) s += `<path d="M0,${y} H${W}" stroke="#c48a52" stroke-width="2.4"/><path d="M${(i * 97 + 60) % W},${y - 30} V${y} M${(i * 97 + 250) % W},${y - 30} V${y}" stroke="#c48a52" stroke-width="2.4"/>`;
    // sunlight from the window on the floor
    s += `<path d="M86,${FLOOR} L168,${FLOOR} L230,${H} L120,${H}Z" fill="#ffe9b8" opacity=".55"/>`;

    // bunting across the top
    const flags = ["#ff9fb3", "#ffe08a", "#a8dcbc", "#a9d4f5", "#cdb8ef"];
    s += `<path d="M-4,18 Q195,52 394,18" fill="none" ${S(2.2)}/>`;
    for (let i = 0; i < 11; i++) { const x = 8 + i * 37, y = 18 + 17 * (1 - Math.pow((x - 195) / 199, 2)); s += `<path d="M${x - 11},${y - 1} L${x + 11},${y + 1} L${x},${y + 19}Z" fill="${flags[i % 5]}" ${S(2)}/>`; }

    // the window: sky, a hill, the sun
    s += `<rect x="40" y="68" width="142" height="148" rx="10" fill="#fffdf8" ${S(2.8)}/><g clip-path="url(#${cw})"><rect x="50" y="78" width="122" height="128" fill="#bfe6f5"/>` +
      `<path d="M50,178 C80,160 120,166 172,176 V206 H50Z" fill="#9fd68f" ${S(2.2)}/><path d="M150,176 V150" ${S(3)}/><circle cx="150" cy="142" r="14" fill="#7cc58f" ${S(2.2)}/>` +
      `<path d="M66,118 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="#fffdf8" ${S(2)}/>${sun(140, 104, 14)}</g>` +
      `<rect x="50" y="78" width="122" height="128" rx="4" fill="none" ${S(2.4)}/><path d="M111,78 V206 M50,142 H172" ${S(4.5)} stroke="${INK}"/><path d="M111,79 V205 M51,142 H171" stroke="#fffdf8" stroke-width="2"/>` +
      `<rect x="32" y="214" width="158" height="11" rx="3" fill="#fffdf8" ${S(2.4)}/>`;
    // a little plant on the sill
    s += `<path d="M156,214 L153,196 H171 L168,214Z" fill="#e0a25a" ${S(2.2)}/><path d="M162,196 C158,186 150,184 148,180 C156,180 162,186 162,196 C164,184 172,180 178,180 C176,188 168,190 162,196" fill="#7cc58f" ${S(2)}/>`;
    // curtains: a rod, two panels tied back (tap them to change)
    const panel = (side) => {
      const l = side === "l", x0 = l ? 26 : 196, x1 = l ? 72 : 150, tie = 170;
      const d = l ? `M${x0},58 H${x1} C${x1 - 6},110 ${x1 - 24},150 ${x0 + 20},${tie} C${x0 + 24},190 ${x0 + 28},214 ${x0 + 30},236 L${x0},238Z`
        : `M${x0},58 H${x1} L${x1},58 C${x1 + 6},110 ${x1 + 24},150 ${x0 - 20},${tie} C${x0 - 24},190 ${x0 - 28},214 ${x0 - 30},236 L${x0},238Z`;
      const tieX = l ? x0 + 20 : x0 - 20;
      return `<g class="${api.reduced ? "" : "rm-anim "}rm-sway ${l ? "l" : "r"}"><path d="${d}" fill="url(#${pC})" ${S(2.6)}/>` +
        `<path d="${l ? `M${x0 + 12},62 C${x0 + 14},110 ${x0 + 16},150 ${x0 + 14},168` : `M${x0 - 12},62 C${x0 - 14},110 ${x0 - 16},150 ${x0 - 14},168`}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/>` +
        `<path d="M${tieX - 14},${tie - 5} C${tieX - 4},${tie - 2} ${tieX + 4},${tie - 2} ${tieX + 14},${tie - 5} L${tieX + 14},${tie + 3} C${tieX + 4},${tie + 6} ${tieX - 4},${tie + 6} ${tieX - 14},${tie + 3}Z" fill="#ffe08a" ${S(2.2)}/>` +
        `<path d="M${tieX + (l ? 10 : -10)},${tie + 2} l${l ? 4 : -4},14 l${l ? 5 : -5},-3Z" fill="#ffe08a" ${S(1.8)}/></g>`;
    };
    s += `<g data-slot="curtains" data-hop="curtains">${panel("l")}${panel("r")}<rect x="16" y="50" width="190" height="9" rx="4.5" fill="${C.woodDark}" ${S(2.4)}/>` +
      `<circle cx="16" cy="54.5" r="7" fill="${C.wood}" ${S(2.2)}/><circle cx="206" cy="54.5" r="7" fill="${C.wood}" ${S(2.2)}/></g>`;

    // the shelf: Pixel Pals' little heart, Hamster Tubes' hamster house
    s += `<path d="M236,190 L244,202 M362,190 L354,202" fill="none" ${S(3)}/><rect x="226" y="182" width="146" height="10" rx="3" fill="${C.wood}" ${S(2.4)}/>`;
    const px = ["..x.x..", ".xxxxx.", ".xxxxx.", "..xxx..", "...x..."], pxs = 4.2;   // a heart in pixels, Pixel Pals' first puzzle
    s += `<rect x="236" y="148" width="38" height="34" rx="3" fill="#fffdf8" ${S(2.4)}/>`;
    px.forEach((row, r) => [...row].forEach((c, i) => { if (c === "x") s += `<rect x="${240.5 + i * pxs}" y="${154 + r * pxs}" width="${pxs}" height="${pxs}" fill="${r === 1 && i === 2 ? "#ffc2d4" : "#ff5c8a"}"/>`; }));
    s += `<path d="M232,182 L240,174 M278,182 L270,174" stroke="${C.woodDark}" stroke-width="0"/>`;
    // hamster house, the hamster peeks out of its round door now and then
    const hx = 316, hamster = `<g class="${api.reduced ? "" : "rm-anim "}rm-peek"><circle cx="${hx}" cy="167" r="11" fill="#f3c27e" ${S(2.2)}/><circle cx="${hx - 8}" cy="158" r="4" fill="#f3c27e" ${S(1.8)}/><circle cx="${hx + 8}" cy="158" r="4" fill="#f3c27e" ${S(1.8)}/>` +
      `<path d="M${hx - 6},${169} C${hx - 6},${163} ${hx + 6},${163} ${hx + 6},${169}" fill="#fffdf8"/><circle cx="${hx - 4}" cy="165" r="1.8" fill="${INK}"/><circle cx="${hx + 4}" cy="165" r="1.8" fill="${INK}"/><circle cx="${hx}" cy="168.5" r="1.4" fill="#ff7f9c"/></g>`;
    const hid = api.uid("door");
    s += `<path d="M290,182 V156 L${hx},136 L342,156 V182Z" fill="#f0c48a" ${S(2.4)}/><path d="M286,158 L${hx},132 L346,158" fill="none" stroke="#e5534b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M286,158 L${hx},132 L346,158" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".0"/>` +
      `<defs><clipPath id="${hid}"><path d="M${hx - 11},182 V170 A11,11 0 0 1 ${hx + 11},170 V182Z"/></clipPath></defs><path d="M${hx - 11},182 V170 A11,11 0 0 1 ${hx + 11},170 V182Z" fill="#7a4e32" opacity=".85"/>` +
      `<g clip-path="url(#${hid})">${hamster}</g><path d="M${hx - 11},182 V170 A11,11 0 0 1 ${hx + 11},170 V182" fill="none" ${S(2.2)}/>` +
      // a tube from the house, out the side
      `<path d="M342,172 H354 C364,172 366,164 366,154 V90 C366,78 356,74 356,62 V-10" fill="none" stroke="${INK}" stroke-width="15"/><path d="M342,172 H354 C364,172 366,164 366,154 V90 C366,78 356,74 356,62 V-10" fill="none" stroke="#bfe6f5" stroke-width="10"/>` +
      `<path d="M349,167 V177 M366,128 H356 M366,100 H356" stroke="${INK}" stroke-width="2.2"/>`;

    // the photo on the wall (tap to change the friend; the frame has its own button)
    s += `<g data-slot="photo" data-hop="photo">${frame(fr.id, 268, 236, 92, 96, (x, y, w, h) => photo(ph, api, x, y, w, h))}</g>`;

    // the bed: headboard, mattress, pillow, the plushie, the blanket over it all, footboard
    const bed = `<path d="M14,520 V318 C14,296 52,296 52,318 V520" fill="${C.wood}" ${S(2.8)}/><path d="M22,520 V326 C22,310 44,310 44,326 V520" fill="none" stroke="${C.woodDark}" stroke-width="2" opacity=".6"/>` +
      `<circle cx="33" cy="300" r="8" fill="${C.wood}" ${S(2.4)}/>` +
      // the sun hat from the Dress-Up Closet, hung on the bedpost
      `<g transform="rotate(-12 33 302)"><ellipse cx="33" cy="306" rx="26" ry="7" fill="#f3d38a" ${S(2.4)}/><path d="M19,305 C19,284 47,284 47,305Z" fill="#f3d38a" ${S(2.4)}/><path d="M20,300 C28,303 38,303 46,300 L46,304 C38,307 28,307 20,304Z" fill="#ff7f9c" ${S(1.8)}/></g>` +
      `<rect x="44" y="414" width="216" height="30" rx="8" fill="#fffdf8" ${S(2.6)}/>` +
      `<rect x="48" y="490" width="12" height="32" rx="3" fill="${C.woodDark}" ${S(2.4)}/><rect x="238" y="490" width="12" height="32" rx="3" fill="${C.woodDark}" ${S(2.4)}/>` +
      `<path d="M52,416 C50,392 62,384 82,386 H112 C126,386 130,400 126,418Z" fill="#fffdf8" ${S(2.6)}/><path d="M64,396 C80,392 104,392 118,398" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/>`;
    s += `<g data-slot="sheets">${bed}</g>`;
    // the plushie, sitting up against the pillow
    s += `<g data-slot="stuffy"><g data-hop="stuffy"><svg x="78" y="296" width="112" height="128" viewBox="-34 -50 268 306" overflow="visible">${api.plush(st.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g></g>`;
    // the blanket, over the plushie's feet
    s += `<g data-slot="sheets" data-hop="sheets"><path d="M100,410 C130,404 200,404 262,410 C268,440 266,470 262,494 C248,500 238,490 224,496 C210,502 198,490 184,496 C170,502 158,490 144,496 C130,502 118,490 104,496 C96,474 96,440 100,410Z" fill="url(#${pS})" ${S(2.8)}/>` +
      `<path d="M100,410 C130,404 200,404 262,410 L263,426 C200,420 130,420 99,426Z" fill="${sh.fold}" ${S(2.4)}/></g>`;
    s += `<path d="M256,520 V364 C256,350 282,350 282,364 V520" fill="${C.wood}" ${S(2.8)}/><circle cx="269" cy="350" r="7" fill="${C.wood}" ${S(2.4)}/>`;

    // the nightstand: the Sock Drawer's drawer, a sock peeking out; the snack on top
    s += `<rect x="292" y="414" width="82" height="10" rx="3" fill="${C.wood}" ${S(2.4)}/><rect x="298" y="424" width="70" height="88" rx="4" fill="#f0c48a" ${S(2.6)}/>` +
      `<rect x="304" y="434" width="58" height="26" rx="4" fill="${C.wood}" ${S(2.2)}/><rect x="304" y="470" width="58" height="30" rx="4" fill="${C.wood}" ${S(2.2)}/>` +
      `<circle cx="333" cy="447" r="3.6" fill="#ffe08a" ${S(1.8)}/><circle cx="333" cy="485" r="3.6" fill="#ffe08a" ${S(1.8)}/>` +
      `<path d="M342,458 C343,468 340,476 346,480 C352,484 360,482 360,476 C360,470 352,470 350,466 L350,458Z" fill="#a9d4f5" ${S(2.2)}/><path d="M342,462 H350" stroke="#fffdf8" stroke-width="3"/>` +
      `<path d="M304,460 H362" fill="none" ${S(2.2)}/><rect x="302" y="510" width="9" height="12" fill="${C.woodDark}" ${S(2)}/><rect x="355" y="510" width="9" height="12" fill="${C.woodDark}" ${S(2)}/>`;
    s += `<g data-slot="snack" data-hop="snack">${snack(sn.id, 333, 416, 1.2)}</g>`;

    // the rug, and Yarn Paws' basket of yarn on it
    s += `<ellipse cx="176" cy="556" rx="132" ry="28" fill="#ffc2cf" ${S(2.6)}/><ellipse cx="176" cy="556" rx="112" ry="20" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-dasharray="7 6"/>`;
    s += `<path d="M300,586 C300,566 352,566 352,586 C352,596 300,596 300,586Z" fill="#e0a25a" ${S(2.4)}/>` +
      `<circle cx="314" cy="566" r="11" fill="#7fb6e8" ${S(2.2)}/><path d="M306,560 C312,566 316,570 322,572 M308,570 C312,564 318,562 324,562" fill="none" stroke="#5f97cf" stroke-width="1.8"/>` +
      `<circle cx="336" cy="564" r="12" fill="#ff9fb3" ${S(2.2)}/><path d="M327,558 C333,564 338,568 345,570 M328,569 C334,562 340,559 347,560" fill="none" stroke="#e57d96" stroke-width="1.8"/>` +
      `<path d="M318,551 L332,534 M324,553 L340,538" ${S(2.6)}/><circle cx="332" cy="534" r="3" fill="#ffe08a" ${S(1.6)}/><circle cx="340" cy="538" r="3" fill="#ffe08a" ${S(1.6)}/>` +
      `<path d="M298,580 C290,584 286,590 300,592 C280,596 250,588 236,594" fill="none" stroke="#ff9fb3" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M300,586 C320,592 336,592 352,586" fill="none" stroke="${C.woodDark}" stroke-width="2"/>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const swatch = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, 1.3)}</defs><rect x="6" y="6" width="68" height="68" rx="16" fill="url(#${id})" ${S(2.6)}/>`; };
  const sheetTile = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, 1)}</defs><rect x="6" y="10" width="68" height="62" rx="12" fill="url(#${id})" ${S(2.6)}/><path d="M6,24 V22 C6,15 11,10 18,10 H62 C69,10 74,15 74,22 V24Z" fill="${o.fold}" ${S(2.4)}/>`; };
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${api.plush(o.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  const photoTile = (o, api) => `<rect x="8" y="6" width="64" height="68" rx="6" fill="${C.wood}" ${S(2.4)}/>${photo(o, api, 15, 13, 50, 54)}<rect x="15" y="13" width="50" height="54" rx="2" fill="none" ${S(2)}/>`;
  const frameTile = (o, api) => frame(o.id, 16, 16, 48, 50, (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#bfe6f5"/><path d="M${x},${y + h} L${x + w * .35},${y + h * .55} L${x + w * .6},${y + h * .8} L${x + w * .75},${y + h * .65} L${x + w},${y + h}Z" fill="#9fd68f"/>`)
    .replace(/<path d="M[\d.]+,[\d.]+ L[\d.]+,[\d.]+ L[\d.]+,[\d.]+" fill="none" stroke="#9a6e50"[^>]*\/><circle[^>]*\/>/, "");
  const snackTile = (o) => snack(o.id, 40, 66, 1.12);

  R.add({
    id: "cottage", title: "My Room", sub: "in the Cozy Cottage", building: "cottage", view: [W, H], mark: MARK, needs: ["plush"],
    slots: [
      { id: "sheets", label: "Sheets", options: SHEETS, tile: sheetTile },
      { id: "stuffy", label: "Stuffy", options: STUFFIES, tile: plushTile, pickTitle: "Who sleeps on your bed?" },
      { id: "curtains", label: "Curtains", options: CURTAINS, tile: swatch },
      { id: "snack", label: "Snack", options: SNACKS, tile: snackTile, pickTitle: "Pick your bedtime snack" },
      { id: "photo", label: "Photo", options: PHOTOS, tile: photoTile, pickTitle: "Whose photo is on the wall?" },
      { id: "frame", label: "Frame", options: FRAMES, tile: frameTile, pickTitle: "Pick a photo frame" },
    ],
    draw,
  });
})();
