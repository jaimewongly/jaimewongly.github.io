/* Cozy Arcade rooms: the Book Nook reading corner, REFINED (room.html?b=booknook2). A second direction, 2026-12-26 night.
 *
 * Jaime: "take the bones of the project... all the activities, all the customizable things, but really lean into the Studio
 * Ghibli style... a little away from kid-ish". Same slots, tabs and activity (A Cup of Tea) as room-booknook.js; the room art
 * is redrawn after REFINED.md: a lived-in study with deep olive panelling, an arched window with a window seat, a light shaft,
 * plants spilling off every shelf, books lying and standing, a cardigan over the chair, slippers on the rug.
 * The shared helper art (cups, window views, puzzles, lamps, rugs, stacks) is recoloured through refine(); plushies keep
 * their own art. Every game nod from the Book Nook stays (crossword, letter tiles, patchwork cushion, steamer, four groups).
 *
 * Scene: 390 x 600. The wall meets the floor at y 410. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S, C = R.C;
  const W = 390, H = 600, FLOOR = 452;
  const f1 = (n) => (+n).toFixed(1);
  const anim = (api, cls) => (api.reduced ? "" : "rm-anim ") + cls;

  // ---------- little shapes ----------
  const heart = (x, y, k, fill) => `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - 1 * k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - 1 * k} ${x},${y + 5 * k}Z" fill="${fill}"/>`;
  const star = (x, y, r, fill) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="1.4" stroke-linejoin="round"/>`; };
  const daisy = (x, y, k, petal, mid) => { let s = ""; for (let i = 0; i < 5; i++) s += `<path d="M0,0 C${-2.6 * k},${-2.4 * k} ${-2.2 * k},${-6.4 * k} 0,${-7.6 * k} C${2.2 * k},${-6.4 * k} ${2.6 * k},${-2.4 * k} 0,0Z" fill="${petal}" transform="translate(${x} ${y}) rotate(${i * 72})"/>`; return s + `<circle cx="${x}" cy="${y}" r="${1.9 * k}" fill="${mid}"/>`; };
  const cloud = (x, y, k, fill = "#fffdf8") => `<path d="M${x},${y} c0,${-8 * k} ${10 * k},${-10 * k} ${14 * k},${-5 * k} c${3 * k},${-8 * k} ${16 * k},${-6 * k} ${16 * k},${2 * k} c${6 * k},0 ${7 * k},${8 * k} ${1 * k},${8 * k} h${-28 * k} c${-6 * k},0 ${-7 * k},${-5 * k} ${-3 * k},${-5 * k}z" fill="${fill}" ${S(2)}/>`;

  // ---------- chair fabric patterns ----------
  function pattern(id, p, k = 1) {
    const t = (n) => n * k, open = (sz) => `<pattern id="${id}" width="${t(sz)}" height="${t(sz)}" patternUnits="userSpaceOnUse"><rect width="${t(sz)}" height="${t(sz)}" fill="${p.base}"/>`;
    if (p.kind === "tufted") return open(30) + `<path d="M0,0 L${t(15)},${t(15)} L${t(30)},0 M0,${t(30)} L${t(15)},${t(15)} L${t(30)},${t(30)}" stroke="${p.a}" stroke-width="${t(1.6)}" fill="none"/>` +
      [[15, 15], [0, 0], [30, 0], [0, 30], [30, 30]].map(([x, y]) => `<circle cx="${t(x)}" cy="${t(y)}" r="${t(3)}" fill="${p.a}"/>`).join("") + `</pattern>`;
    if (p.kind === "flowers") return open(36) + `<path d="M${t(17)},${t(12)} q${t(5)},${t(-5)} ${t(9)},${t(-2)} q${t(-4)},${t(5)} ${t(-9)},${t(2)}Z M${t(-1)},${t(30)} q${t(5)},${t(-5)} ${t(9)},${t(-2)} q${t(-4)},${t(5)} ${t(-9)},${t(2)}Z" fill="${p.b}"/>` +
      daisy(t(9), t(10), k, p.a, p.c) + daisy(t(27), t(27), k, p.a, p.c) + `</pattern>`;
    if (p.kind === "dots") return open(30) + `<circle cx="${t(7.5)}" cy="${t(7.5)}" r="${t(4.8)}" fill="${p.a}"/><circle cx="${t(22.5)}" cy="${t(22.5)}" r="${t(4.8)}" fill="${p.a}"/></pattern>`;
    if (p.kind === "stars") return open(36) + star(t(9), t(10), t(6), p.a) + star(t(27), t(28), t(6), p.a) + `</pattern>`;
    if (p.kind === "hearts") return open(32) + heart(t(8), t(9), k, p.a) + heart(t(24), t(25), k, p.a) + `</pattern>`;
    if (p.kind === "leaves") return open(40) + `<path d="M${t(6)},${t(14)} q${t(7)},${t(-10)} ${t(14)},${t(-6)} q${t(-6)},${t(9)} ${t(-14)},${t(6)}Z M${t(24)},${t(34)} q${t(7)},${t(-10)} ${t(14)},${t(-6)} q${t(-6)},${t(9)} ${t(-14)},${t(6)}Z" fill="${p.a}"/>` +
      `<circle cx="${t(30)}" cy="${t(10)}" r="${t(3)}" fill="${p.b}"/><circle cx="${t(10)}" cy="${t(30)}" r="${t(3)}" fill="${p.b}"/></pattern>`;
    // roses: cream cabbage roses with a madder swirl and two sage leaves, scattered (the Madder Rose chair)
    if (p.kind === "roses") { const rs = (x0, y0) => { const x = x0, y = y0; return `<g transform="translate(${t(x)} ${t(y)}) scale(1.5) translate(${-t(x)} ${-t(y)})">` + rs1(x, y) + `</g>`; }, rs1 = (x, y) => `<ellipse cx="${t(x - 6)}" cy="${t(y + 3)}" rx="${t(4)}" ry="${t(2)}" fill="${p.c}" transform="rotate(-30 ${t(x - 6)} ${t(y + 3)})"/><ellipse cx="${t(x + 6)}" cy="${t(y + 3)}" rx="${t(4)}" ry="${t(2)}" fill="${p.c}" transform="rotate(30 ${t(x + 6)} ${t(y + 3)})"/>` +
        (() => { let d = ""; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / 6 * Math.PI * 2 - Math.PI / 2, am = (a + a2) / 2; if (!i) d += `M${t(x + Math.cos(a) * 4.4)},${t(y + Math.sin(a) * 4.4)}`; d += ` Q${t(x + Math.cos(am) * 6.4)},${t(y + Math.sin(am) * 6.4)} ${t(x + Math.cos(a2) * 4.4)},${t(y + Math.sin(a2) * 4.4)}`; } return `<path d="${d}Z" fill="${p.a}"/>`; })() +
        `<path d="M${t(x - .6)},${t(y + .4)} C${t(x - 1)},${t(y - 1.6)} ${t(x + 1.6)},${t(y - 1.8)} ${t(x + 1.6)},${t(y + .2)} C${t(x + 1.6)},${t(y + 2.4)} ${t(x - 2.2)},${t(y + 2.6)} ${t(x - 2.8)},${t(y + .2)} C${t(x - 3.2)},${t(y - 2.6)} ${t(x + .4)},${t(y - 4)} ${t(x + 3)},${t(y - 2)}" fill="none" stroke="${p.b}" stroke-width="${t(1.1)}" stroke-linecap="round"/>`;
      return open(48) + rs(13, 13) + rs(37, 37) + `<circle cx="${t(37)}" cy="${t(11)}" r="${t(1.8)}" fill="${p.a}"/><circle cx="${t(11)}" cy="${t(37)}" r="${t(1.8)}" fill="${p.a}"/></pattern>`; }
    // ogee: a pomegranate damask, curving ogee lattice lines with a little pomegranate in every cell
    if (p.kind === "ogee") { const pom = (x, y) => `<path d="M${t(x)},${t(y - 6)} C${t(x + 5)},${t(y - 5)} ${t(x + 6)},${t(y + 3)} ${t(x)},${t(y + 6)} C${t(x - 6)},${t(y + 3)} ${t(x - 5)},${t(y - 5)} ${t(x)},${t(y - 6)}Z" fill="${p.a}"/>` +
        `<path d="M${t(x - 2.4)},${t(y - 6.4)} L${t(x)},${t(y - 9)} L${t(x + 2.4)},${t(y - 6.4)}" fill="none" stroke="${p.a}" stroke-width="${t(1.2)}"/><circle cx="${t(x)}" cy="${t(y)}" r="${t(1.8)}" fill="${p.b}"/>`;
      return open(32) + `<path d="M0,0 C${t(10)},${t(6)} ${t(10)},${t(10)} ${t(16)},${t(16)} C${t(22)},${t(22)} ${t(22)},${t(26)} ${t(32)},${t(32)} M${t(32)},0 C${t(22)},${t(6)} ${t(22)},${t(10)} ${t(16)},${t(16)} C${t(10)},${t(22)} ${t(10)},${t(26)} 0,${t(32)}" fill="none" stroke="${p.b}" stroke-width="${t(1.4)}"/>` +
        pom(16, 5) + pom(16, 27) + pom(0, 16) + pom(32, 16) + `</pattern>`; }
    if (p.kind === "damask") {
      // a classic damask: a lobed medallion with a flower heart, little sprigs between the medallions
      const med = (x, y) => `<path d="M${t(x)},${t(y - 17)} C${t(x + 4)},${t(y - 10)} ${t(x + 11)},${t(y - 8)} ${t(x + 11)},${t(y)} C${t(x + 11)},${t(y + 8)} ${t(x + 4)},${t(y + 10)} ${t(x)},${t(y + 17)} C${t(x - 4)},${t(y + 10)} ${t(x - 11)},${t(y + 8)} ${t(x - 11)},${t(y)} C${t(x - 11)},${t(y - 8)} ${t(x - 4)},${t(y - 10)} ${t(x)},${t(y - 17)}Z" fill="${p.a}"/>` +
        `<circle cx="${t(x)}" cy="${t(y - 19.5)}" r="${t(1.8)}" fill="${p.a}"/><circle cx="${t(x)}" cy="${t(y + 19.5)}" r="${t(1.8)}" fill="${p.a}"/>` +
        // a fleur in the middle: a tall petal and two leaning ones, cut out in the base colour
        `<ellipse cx="${t(x)}" cy="${t(y - 3)}" rx="${t(2.4)}" ry="${t(6)}" fill="${p.base}"/>` +
        `<ellipse cx="${t(x - 4.4)}" cy="${t(y + 1)}" rx="${t(1.9)}" ry="${t(4.6)}" fill="${p.base}" transform="rotate(-38 ${t(x - 4.4)} ${t(y + 1)})"/><ellipse cx="${t(x + 4.4)}" cy="${t(y + 1)}" rx="${t(1.9)}" ry="${t(4.6)}" fill="${p.base}" transform="rotate(38 ${t(x + 4.4)} ${t(y + 1)})"/>` +
        `<path d="M${t(x - 4)},${t(y + 7)} H${t(x + 4)}" stroke="${p.base}" stroke-width="${t(1.8)}" stroke-linecap="round"/>` +
        // curling scrolls either side
        `<path d="M${t(x - 12)},${t(y + 4)} c${t(-6)},${t(-1)} ${t(-8)},${t(-8)} ${t(-3.5)},${t(-10)} c${t(3)},${t(-1)} ${t(4.6)},${t(2.4)} ${t(2)},${t(3.6)} M${t(x + 12)},${t(y + 4)} c${t(6)},${t(-1)} ${t(8)},${t(-8)} ${t(3.5)},${t(-10)} c${t(-3)},${t(-1)} ${t(-4.6)},${t(2.4)} ${t(-2)},${t(3.6)}" fill="none" stroke="${p.a}" stroke-width="${t(1.5)}" stroke-linecap="round"/>`;
      const sprig = (x, y) => [0, 90, 180, 270].map((a) => `<ellipse cx="${t(x)}" cy="${t(y - 3.4)}" rx="${t(1.8)}" ry="${t(3.2)}" fill="${p.a}" transform="rotate(${a} ${t(x)} ${t(y)})"/>`).join("");
      return open(40) + med(20, 20) + sprig(0, 0) + sprig(40, 0) + sprig(0, 40) + sprig(40, 40) + `</pattern>`;
    }
    return open(20) + `</pattern>`;
  }
  const FABRICS = [
    { id: "rust", name: "Rust Velvet", kind: "tufted", base: "#b8643e", a: "#9e5232", arm: "#c87a54" },
    { id: "damask", name: "Blue Damask", kind: "damask", base: "#4f6688", a: "#7d97b5", arm: "#5f769a" },
    { id: "sprig", name: "Sprig Chintz", kind: "flowers", base: "#efe4cc", a: "#c98478", b: "#6e9a52", c: "#d4a843", arm: "#e6d8b8" },
    { id: "moss", name: "Moss Leaves", kind: "leaves", base: "#7d8f55", a: "#6a7a46", b: "#d4a843", arm: "#8f9f66" },
    { id: "mustard", name: "Mustard Damask", kind: "ogee", base: "#c99a3a", a: "#e6c878", b: "#a8782a", arm: "#d4a843" },
    { id: "madder", name: "Madder Rose", kind: "roses", base: "#c98478", a: "#f0d2c6", b: "#9a5a50", c: "#7d8f55", arm: "#d39a8c" },
  ];

  // ---------- the reading lamp: shades on one brass pole ----------
  const LAMPS = [
    { id: "bank", name: "Green Banker" }, { id: "pleat", name: "Pleated" }, { id: "tulip", name: "Tulip" },
    { id: "starry", name: "Starry" }, { id: "daisy", name: "Daisy" },
  ];
  // a shade whose bottom rim is centred at (x, y); k scales it
  function shade(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const bulb = `<ellipse cx="0" cy="2" rx="11" ry="6" fill="#fff3c4" ${S(2)}/>`;
    // tulip: a glass tulip of three petals (two deeper side petals behind a front one), each with a centre vein, a
    // shine on the front petal and a brass collar at the hem
    if (id === "tulip") return g(bulb +
      `<path d="M-34,-2 C-39,-22 -36,-42 -25,-54 C-14,-44 -4,-30 4,-2Z" fill="#c47e76" ${S(2.4)}/><path d="M34,-2 C39,-22 36,-42 25,-54 C14,-44 4,-30 -4,-2Z" fill="#c47e76" ${S(2.4)}/>` +
      `<path d="M-26,-48 C-30,-34 -30,-18 -26,-4 M26,-48 C30,-34 30,-18 26,-4" fill="none" stroke="#9a5a54" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M-22,-2 C-25,-22 -14,-40 0,-52 C14,-40 25,-22 22,-2Z" fill="#d98f86" ${S(2.4)}/>` +
      `<path d="M0,-46 C-2,-32 -2,-16 0,-4" fill="none" stroke="#b8706a" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M-10,-36 C-15,-28 -17,-18 -16,-9" fill="none" stroke="#efc2b6" stroke-width="3.2" stroke-linecap="round"/>` +
      `<rect x="-36" y="-5" width="72" height="7" rx="3.5" fill="#c9a050" ${S(2.2)}/><path d="M-31,-2.6 H-12" stroke="#ecd49a" stroke-width="1.6" stroke-linecap="round"/>`);
    if (id === "pleat") {
      let p = ""; for (let i = -3; i <= 3; i++) p += `<path d="M${i * 6.5},-44 L${i * 11},0" stroke="#e8d3b4" stroke-width="2"/>`;
      let hem = ""; for (let i = 0; i < 8; i++) hem += `<path d="M${-38 + i * 9.5},0 a4.75,4.75 0 0 0 9.5,0" fill="#ffc2cf" ${S(1.8)}/>`;
      return g(bulb + `<path d="M-22,-46 H22 L38,0 H-38Z" fill="#fff6e6" ${S(2.6)}/>${p}${hem}<path d="M-22,-46 H22" ${S(2.6)}/>`);
    }
    if (id === "mush") return g(bulb + `<path d="M-40,0 C-42,-30 -22,-50 0,-50 C22,-50 42,-30 40,0 C24,6 -24,6 -40,0Z" fill="#e5534b" ${S(2.6)}/>` +
      [[-18, -28, 7], [12, -36, 6], [24, -14, 6.5], [-4, -12, 5], [-30, -8, 4.5]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffdf8" ${S(1.8)}/>`).join(""));
    if (id === "bank") return g(bulb + `<path d="M-36,0 C-36,-26 -20,-38 0,-38 C20,-38 36,-26 36,0Z" fill="#4fa36b" ${S(2.6)}/><path d="M-26,-14 C-22,-26 -12,-31 -2,-32" fill="none" stroke="#8fd3a4" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="-38" y="-3" width="76" height="6" rx="3" fill="#e0b04a" ${S(2.2)}/><circle cx="0" cy="-40" r="5" fill="#e0b04a" ${S(2)}/>`);
    if (id === "starry") return g(bulb + `<path d="M-22,-46 H22 L36,0 H-36Z" fill="#5f6fc4" ${S(2.6)}/>` + star(-12, -30, 6, "#ffe08a") + star(12, -18, 7, "#ffe08a") + star(-20, -10, 4.5, "#fffdf8") + star(10, -38, 4, "#fffdf8") +
      `<rect x="-37" y="-3" width="74" height="5" rx="2.5" fill="#ffe08a" ${S(2)}/>`);
    // daisy: a flower of a shade, white petals round a butter middle
    return g(bulb + `<g transform="translate(0 -6)">${[-60, -36, -12, 12, 36, 60].map((a) => `<ellipse cx="0" cy="-24" rx="10" ry="22" fill="#fffdf8" ${S(2.2)} transform="rotate(${a})"/>`).join("")}</g>` +
      `<path d="M-20,-4 C-20,-24 20,-24 20,-4 C10,2 -10,2 -20,-4Z" fill="#ffd24d" ${S(2.4)}/>`);
  }

  // ---------- the cup on the side table ----------
  // "My Own Tea" (the cup made in Make Tea) comes first, so it is seen beside the Make Tea pill (Jaime); the Rosy
  // Teacup stays the room's first look (default). Before any tea is made, its tile says so and opens Make Tea.
  const madeTea = () => { try { const a = JSON.parse(localStorage.getItem("cozy.rooms.v1") || "{}").booknook2; return !!(a && a.tea); } catch (e) { return false; } };
  const CUPS = [
    { id: "mine", get name() { return madeTea() ? "My Own Tea" : "Make Tea to fill it"; }, opens: () => (madeTea() ? null : "tea") },
    { id: "teacup", name: "Rosy Teacup", default: true }, { id: "cocoa", name: "Cocoa" }, { id: "milk", name: "Strawberry Milk" },
    { id: "lemon", name: "Lemon Tea" }, { id: "latte", name: "Heart Latte" }, { id: "matcha", name: "Matcha Bowl" },
  ];
  // a cup standing on y, centred at x; its steam rises when motion is allowed
  function cup(id, x, y, k, api) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const steam = (dx = 0, top = -36) => `<g class="${anim(api, "bn-steam")}"><path d="M${dx - 5},${top} C${dx - 10},${top - 7} ${dx},${top - 11} ${dx - 5},${top - 18} M${dx + 6},${top} C${dx + 1},${top - 7} ${dx + 11},${top - 11} ${dx + 6},${top - 18}" fill="none" stroke="#d8c6b8" stroke-width="2.8" stroke-linecap="round"/></g>`;
    // (picky run2: "flat single-tone bodies") the house rose-sprig china teacup of tea on its saucer (props:teacup v0),
    // with the tea-bag tag over its rim (Teacup Cryptics)
    if (id === "teacup") return g(window.HOUSE_PROPS.svg("teacup", { size: 46 }) +
      `<path d="M-12,-30 C-16,-27 -19,-23 -20,-17" fill="none" stroke="${INK}" stroke-width="1.6"/><rect x="-26" y="-18" width="12" height="11" rx="2" fill="#ffe08a" ${S(1.8)} transform="rotate(-8 -20 -12.5)"/>` + steam(-2, -38));
    // the cup you made yourself (the Make Tea activity), from the hidden tea picks
    // (as big as the other cups: Jaime). Before any tea is made it stands empty, with no steam.
    if (id === "mine") return g(`<g transform="scale(.36)">${bigCup(teaOf(api.pick), api.uid, madeTea() ? 1 : 0)}</g>` + (madeTea() ? steam(0, -28) : ""));
    // (picky run2: "flat single-tone bodies") the house dusty-blue stoneware mug (props:mug v2, its dipped rim glazed
    // cream so the cocoa reads as cocoa), full of cocoa with two
    // marshmallows bobbing on it (drawn in the mug's own 40-box units, so they sit right in its rim)
    if (id === "cocoa") return g(`<g transform="scale(1.1)">${window.HOUSE_PROPS.svg("mug", { variant: 2 }).replace(/#3e5272/g, "#e6d6b8").replace(/#2f405c/g, "#cdbb98").replace(/#566c8e/g, "#f3e8d0")}` +
      `<ellipse cx="-2" cy="-31" rx="11.2" ry="2.9" fill="#a8683e"/><path d="M-10,-31.4 C-6,-32.8 0,-33 4,-32.4" fill="none" stroke="#c4875a" stroke-width="1.2" stroke-linecap="round"/>` +
      `<rect x="-8.6" y="-36" width="6.4" height="6" rx="2" fill="#f5ecd6" ${S(1.4)} transform="rotate(-10 -5.4 -33)"/><rect x="-.6" y="-35.4" width="6.4" height="6" rx="2" fill="#e8c4c0" ${S(1.4)} transform="rotate(12 2.6 -32.4)"/></g>` +
      steam(-2, -44));
    if (id === "milk") return g(`<path d="M-12,-40 H12 L9,-2 C9,0 -9,0 -9,-2Z" fill="#fffdf8"/><path d="M-11,-30 H11 L9,-3 C9,-1 -9,-1 -9,-3Z" fill="#ffb3c4"/><path d="M5,-40 H12 L9,-2 C9,-.6 7,-.2 4,0 C6,-12 6,-28 5,-40Z" fill="#3a2a1a" opacity=".1"/><path d="M-8.4,-36 L-6.6,-8" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round" opacity=".8"/><path d="M-12,-40 H12 L9,-2 C9,0 -9,0 -9,-2Z" fill="none" ${S(2.4)}/>` +
      `<path d="M3,-30 L12,-56 L17,-56" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3,-30 L12,-56 L17,-56" fill="none" stroke="#7fb6e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M-16,-42 C-22,-46 -20,-56 -12,-54 C-8,-52 -8,-46 -12,-40Z" fill="#ef5b6a" ${S(2)}/><path d="M-15,-54 L-12,-58 L-9,-54" fill="#6fbf6a" ${S(1.6)}/>`);
    if (id === "lemon") return g(`<path d="M-14,-34 H14 L12,-3 C12,0 -12,0 -12,-3Z" fill="#fffdf8"/><path d="M-13,-26 H13 L12,-4 C12,-2 -12,-2 -12,-4Z" fill="#f2b05c"/><path d="M6,-34 H14 L12,-3 C12,-1 10,0 6,0 C8,-12 8,-24 6,-34Z" fill="#3a2a1a" opacity=".1"/><path d="M-9.6,-22 L-8.6,-6" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round" opacity=".8"/><path d="M-14,-34 H14 L12,-3 C12,0 -12,0 -12,-3Z" fill="none" ${S(2.4)}/>` +
      `<path d="M14,-26 C23,-26 23,-12 13,-12" fill="none" ${S(3)}/><circle cx="-12" cy="-34" r="9" fill="#ffe46b" ${S(2.2)}/><circle cx="-12" cy="-34" r="5.5" fill="#fff6b8"/><path d="M-12,-39 V-29 M-17,-34 H-7" stroke="#f5c84a" stroke-width="1.8"/>` + steam(4));
    if (id === "latte") return g(`<ellipse cx="0" cy="-2" rx="25" ry="5" fill="#fffdf8" ${S(2.4)}/><path d="M17,-20 C26,-20 26,-8 15,-8" fill="none" ${S(3)}/>` +
      `<path d="M-19,-24 H19 C19,-10 12,-4 0,-4 C-12,-4 -19,-10 -19,-24Z" fill="#7cc58f"/><path d="M8,-24 H19 C19,-10 12,-4 3,-4 C10,-8 11,-16 8,-24Z" fill="#3a2a1a" opacity=".12"/><path d="M-15.6,-20 C-14.6,-14 -11.6,-10 -7.6,-8" fill="none" stroke="#b4e0c0" stroke-width="2.4" stroke-linecap="round"/><path d="M-19,-24 H19 C19,-10 12,-4 0,-4 C-12,-4 -19,-10 -19,-24Z" fill="none" ${S(2.4)}/><ellipse cx="0" cy="-24" rx="19" ry="4.5" fill="#d9a066" ${S(2.2)}/>` +
      `<g transform="translate(0 -24) scale(1 .4)">${heart(0, 0, 1.2, "#fffdf8")}</g>` + steam());
    // matcha: a wide bowl of green tea and a bamboo whisk standing by it
    return g(`<path d="M-24,-22 C-24,-6 -14,0 0,0 C14,0 24,-6 24,-22Z" fill="#c9a27a"/><path d="M10,-22 H24 C24,-6 14,0 2,0 C14,-4 16,-12 10,-22Z" fill="#3a2a1a" opacity=".12"/><path d="M-20,-18 C-18.6,-11 -13,-5 -7,-3" fill="none" stroke="#e2c4a0" stroke-width="2.4" stroke-linecap="round"/><path d="M-24,-22 C-24,-6 -14,0 0,0 C14,0 24,-6 24,-22Z" fill="none" ${S(2.4)}/><path d="M-20,-12 C-10,-8 10,-8 20,-12" fill="none" stroke="#fffdf8" stroke-width="3" stroke-dasharray="5 5"/>` +
      `<ellipse cx="0" cy="-22" rx="24" ry="5" fill="#8fc26a" ${S(2.2)}/><path d="M30,-2 V-30" ${S(3)}/><path d="M24,-2 C24,-14 36,-14 36,-2Z" fill="#f0c48a" ${S(2)}/>` + steam(-4, -30));
  }

  // refined trees for the window views (the station's port of the conservatory leafy()/cluster()): forked trunks, uneven
  // leafy crowns fringed with pointed leaves in four tones, never circles
  // a soft leafy outline (the conservatory's leafyT()): a wobbling ring of points joined by inward curves; dark: a few leaf strokes
  function leafyT(cx, cy, rx, ry, fill, seed = 1, dark, line) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .86 : 1)]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${(mx + (cx - mx) * .16).toFixed(1)},${(my + (cy - my) * .16).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`; }
    let o = `<path d="${d}Z" fill="${fill}"${line ? ` stroke="${INK}" stroke-width="${line}"` : ""}/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      o += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(1, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return o;
  }
  const GT = ["#3e6238", "#4f7a45", "#5d8a50", "#6e9a52", "#86ad66"];
  // a leaf cluster (the conservatory's clusterT()): many small pointed leaves fanned round (cx, cy), the back ones darker,
  // each pointing outward; r its reach, n how many, sz the leaf length
  const leafPT = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  function clusterT(cx, cy, r, n, sz, seed = 0, cols = [GT[1], GT[4], GT[2], GT[3]]) {
    let back = "", front = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = r * Math.sqrt((i + .6) / n), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      const rot = (a * 180 / Math.PI) + 90 + Math.sin(i * 3.1) * 25, l = sz * (.8 + .4 * ((i * 7) % 5) / 5);
      const lf = `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" d="${leafPT(l, l * .32)}" fill="${cols[(i * 3) % 4]}" stroke="${INK}" stroke-width="${Math.max(.5, sz / 9).toFixed(2)}"/>`;
      if (i < n * .45) back += lf; else front += lf;
    }
    return back + front;
  }
  // a tree: a tapering trunk that forks into two limbs, an uneven crown of three leafy lobes (dark at the back, lighter to
  // the upper left), fringed with clusters of pointed leaves so its edge is leaves, not a circle; a soft shadow on the ground
  const treeT = (x, y, k = 1, c, seed = x * .13, m = Math.max(1, k / 1.1), n = (v) => Math.round(v * m * m), z = (v) => v * k / m) => `<ellipse cx="${x}" cy="${y + 1}" rx="${14 * k}" ry="${2.4 * k}" fill="#3a2a1a" opacity=".16"/>` +
    `<path d="M${x - 2.2 * k},${y} C${x - 1.6 * k},${y - 8 * k} ${x - 1.4 * k},${y - 14 * k} ${x - 5 * k},${y - 20 * k} M${x + 2.2 * k},${y} C${x + 1.6 * k},${y - 8 * k} ${x + 1.6 * k},${y - 14 * k} ${x + 5 * k},${y - 22 * k}" fill="none" stroke="${INK}" stroke-width="${1.4}"/>` +
    `<path d="M${x - 2.2 * k},${y} C${x - 1.6 * k},${y - 8 * k} ${x - 1.4 * k},${y - 14 * k} ${x - 5 * k},${y - 20 * k} L${x},${y - 16 * k} L${x + 5 * k},${y - 22 * k} C${x + 1.6 * k},${y - 14 * k} ${x + 1.6 * k},${y - 8 * k} ${x + 2.2 * k},${y}Z" fill="#74482d"/>` + +
    leafyT(x + 4 * k, y - 25 * k, 11 * k, 9 * k, GT[0], seed, null, 1.2) + leafyT(x - 7 * k, y - 24 * k, 9 * k, 7.5 * k, c || GT[1], seed + 1, null, 1.2) + leafyT(x - 1 * k, y - 33 * k, 10 * k, 8 * k, c || GT[1], seed + 2, null, 1.2) +
    clusterT(x + 8 * k, y - 23 * k, 7 * k, n(9), z(6.4), seed, [GT[0], GT[1], GT[2], GT[1]]) + clusterT(x - 10 * k, y - 22 * k, 6 * k, n(8), z(6), seed + 1, [GT[1], GT[2], GT[3], GT[2]]) +
    leafyT(x - 3 * k, y - 29 * k, 8 * k, 6.5 * k, GT[2], seed + 3, GT[1]) + clusterT(x - 2 * k, y - 36 * k, 7 * k, n(10), z(6.4), seed + 2, [GT[2], GT[4], GT[3], GT[3]]) +
    leafyT(x - 5 * k, y - 34 * k, 4.6 * k, 3.6 * k, GT[4], seed + 4);
  // pines in three tiers, a little snow on each tier's tips when it's cold
  const pineT = (x, y, k = 1, snow) => `<path d="M${x},${y} V${y - 6 * k}" stroke="#74482d" stroke-width="${2.4 * k}"/>` + [[0, 14, 14], [10, 11, 12], [19, 8, 11]].map(([dy, hw, h]) =>
    `<path d="M${x - hw * k},${y - (5 + dy) * k} L${x},${y - (5 + dy + h) * k} L${x + hw * k},${y - (5 + dy) * k} Q${x},${y - (2 + dy) * k} ${x - hw * k},${y - (5 + dy) * k}Z" fill="#4f7a55" ${S(1.4)}/>` +
    (snow ? `<path d="M${x - hw * .45 * k},${y - (5 + dy + h * .55) * k} L${x},${y - (5 + dy + h) * k} L${x + hw * .45 * k},${y - (5 + dy + h * .55) * k} L${x + hw * .2 * k},${y - (5 + dy + h * .45) * k} L${x},${y - (5 + dy + h * .6) * k} L${x - hw * .2 * k},${y - (5 + dy + h * .45) * k}Z" fill="#f5ecd6"/>` : "")).join("");
  // ---------- the window view (drawn in a 110 x 138 box at 0,0) ----------
  const VIEWS = [
    { id: "sunny", name: "Green Hills" }, { id: "rain", name: "Rainy Day" }, { id: "snow", name: "Snowfall" },
    { id: "night", name: "Starry Night" }, { id: "autumn", name: "Autumn Leaves" }, { id: "blossom", name: "Blossom Time" },
  ];
  // falling things: drawn twice, the second copy one window-height higher, so the loop has no gap
  const falling = (api, cls, one) => `<g class="${anim(api, cls)}">${one(0)}${one(-110)}</g>`;
  function view(id, api) {
    if (id === "rain") {
      const drops = (dy) => Array.from({ length: 12 }, (_, i) => `<path d="M${6 + (i * 37) % 104},${(i * 23) % 100 + dy} l-3,9" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/>`).join("");
      return `<rect width="110" height="138" fill="#a9bed6"/>${cloud(10, 26, 1.1, "#e3e8ef")}${cloud(58, 18, 1.2, "#eef1f5")}` +
        // grey-green hills under the rain, a far cottage, a wet lane down to the puddle
        `<path d="M0,86 C20,78 40,76 60,82 C76,76 96,76 110,80 V138 H0Z" fill="#9db3a2"/><path d="M0,96 C26,88 50,90 70,95 C86,90 100,90 110,93 V138 H0Z" fill="#88a68c"/>` +
        `<rect x="50" y="86" width="9" height="6" fill="#dfe3e0"/><path d="M48.5,86.5 L54.5,82 L60.5,86.5Z" fill="#8a5a5a"/>` +
        treeT(18, 104, .8, null, 3) + treeT(98, 104, .55, GT[2], 6) + `<path d="M0,104 C30,94 70,98 110,102 V138 H0Z" fill="#7fb38a" ${S(2)}/><path d="M0,104 C30,94 70,98 110,102 V107 C70,103 30,99 0,109Z" fill="#94c09a"/>` +
        `<path d="M54,95 C50,104 44,112 38,138 H52 C54,120 58,106 54,95Z" fill="#c4bba6"/><ellipse cx="68" cy="122" rx="22" ry="5" fill="#bcd2e8" ${S(1.6)}/>` +
        // a duck bobbing in the puddle: a plump body with a folded wing and a tail flick, a two-tone beak, an eye with a glint,
        // its reflection and ripple rings in the water
        `<path d="M50,123 C56,121 80,121 88,123" fill="none" stroke="#e6eef4" stroke-width="1.1"/><path d="M48,126 C58,124.4 80,124.4 92,126" fill="none" stroke="#e6eef4" stroke-opacity=".6" stroke-width="1"/>` +
        `<g class="${anim(api, "bn-bob")}"><path d="M58,121 C58,126 80,126 82,121Z" fill="#e8c86a" opacity=".35"/>` +
        `<path d="M56,120 C55,115 58,112 62,113 L60,110 L65,112.6 C67,111 70,111 72,112 C71,107 73,104 77,104 C81,104 83,107 83,110 C87,110.6 89,112 88,113.4 C86,114.4 84,114.4 83,114 C83,117 81,120 78,121.4 C72,123.4 61,123.4 56,120Z" fill="#ecca62" ${S(1.4)}/>` +
        `<path d="M62,116 C66,113 73,113 76,116.4 C72,119 66,119 62,116Z" fill="#d8ac46" ${S(.9)}/><path d="M65,116 c2,-1 5,-1 7,0" stroke="#b88a34" stroke-width=".7" fill="none"/>` +
        `<path d="M83,110 C86,110.4 89,111.6 88.4,113.2 C86.4,114 84.6,113.8 83,113.4Z" fill="#d9813a" ${S(1)}/><path d="M83.4,112 H88" stroke="#a8582a" stroke-width=".6"/>` +
        `<ellipse cx="79" cy="108.4" rx="1.2" ry="1.4" fill="#3a3436"/><circle cx="79.4" cy="107.9" r=".45" fill="#fff"/><ellipse cx="80.4" cy="111.4" rx="1.4" ry=".8" fill="#e8a8a8" opacity=".7"/></g>` +
        falling(api, "bn-rain", drops);
    }
    if (id === "snow") {
      const flakes = (dy) => Array.from({ length: 11 }, (_, i) => `<circle cx="${8 + (i * 41) % 98}" cy="${(i * 29) % 100 + dy}" r="3.2" fill="#fffdf8" ${S(1.2)}/>`).join("");
      return `<rect width="110" height="138" fill="#c7d9ef"/><path d="M0,100 C30,88 74,94 110,98 V138 H0Z" fill="#fffdf8" ${S(2)}/>` +
        pineT(22, 100, 1.5, true) + pineT(44, 98, 1.05, true) + pineT(100, 96, .8, true) +
        // a snowman: two packed snowballs shaded on their right, a contact shadow, twig arms with little fingers, coal buttons,
        // a knitted scarf with a fringed tail, a bobble hat, a ridged carrot nose, cast-style eyes and rosy cheeks
        `<ellipse cx="80" cy="115" rx="14" ry="2.6" fill="#7d97b5" opacity=".3"/>` +
        `<path d="M64,98 L56,92 M58,93 l-3,-3 M58,93 l-1,-4 M96,98 L104,90 M102,92 l3,-3 M102,92 l1,-4" fill="none" stroke="#5a3a26" stroke-width="1.4" stroke-linecap="round"/>` +
        `<ellipse cx="80" cy="104" rx="12" ry="11" fill="#f5efe2" ${S(1.6)}/><path d="M86,95 C92,99 93,108 88,113 C84,115 80,115 76,114 C84,112 89,104 86,95Z" fill="#cfd8e2"/>` +
        [100, 106].map((y) => `<circle cx="80" cy="${y}" r="1.4" fill="#3a3436"/>`).join("") +
        `<ellipse cx="80" cy="86" rx="8.6" ry="8" fill="#f5efe2" ${S(1.6)}/><path d="M84,79.6 C88,82 89,88 86,92 C83,94 80,94 77,93.6 C82,92 86,86 84,79.6Z" fill="#cfd8e2"/>` +
        `<path d="M71,92 C75,95 85,95 89,92 L89,95.4 C85,98 75,98 71,95.4Z" fill="#b85a4a" ${S(1.2)}/><path d="M84,95 L86,104 L82,104.6 L81,96Z" fill="#b85a4a" ${S(1.1)}/>` +
        `<path d="M73,93.4 v2.2 M76,94 v2.4 M79,94.4 v2.4 M82,94.4 v2.4 M85,94 v2.4 M82.4,103.4 l.4,2 M84.6,103 l.6,2" stroke="#efe4cc" stroke-width=".8"/>` +
        `<path d="M72,80 C72,71 88,71 88,80Z" fill="#4f6688" ${S(1.3)}/><rect x="71" y="78.6" width="18" height="3.4" rx="1.6" fill="#efe4cc" ${S(1)}/><circle cx="80" cy="71" r="2.4" fill="#efe4cc" ${S(1)}/>` +
        `<path d="M80,87 L88.6,88.6 L80,89.6Z" fill="#d97a3a" ${S(1)}/><path d="M83,87.6 v1.6 M85.6,88 v1" stroke="#a8582a" stroke-width=".6"/>` +
        `<ellipse cx="76.6" cy="84.6" rx="1.2" ry="1.5" fill="#3a3436"/><ellipse cx="83" cy="84.6" rx="1.2" ry="1.5" fill="#3a3436"/><circle cx="77" cy="84" r=".45" fill="#fff"/><circle cx="83.4" cy="84" r=".45" fill="#fff"/>` +
        `<ellipse cx="74.6" cy="88" rx="1.6" ry="1" fill="#e8a8a8" opacity=".8"/><ellipse cx="85.4" cy="88" rx="1.6" ry="1" fill="#e8a8a8" opacity=".8"/>` + falling(api, "bn-snow", flakes);
    }
    if (id === "night") {
      const nt = (t) => t.replace(/#3e6238/g, "#23382e").replace(/#4f7a45/g, "#2c4538").replace(/#5d8a50/g, "#34503f").replace(/#6e9a52/g, "#3d5c47").replace(/#86ad66/g, "#4a6a52").replace(/#74482d/g, "#3a2a26");
      const st = [[16, 18], [44, 34], [92, 14], [70, 60], [24, 60], [98, 70]].map(([x, y], i) => star(x, y, i % 2 ? 4.5 : 6, "#ffe08a")).join("");
      const ff = [[22, 100], [58, 90], [92, 106], [40, 118]].map(([x, y], i) => `<g class="${anim(api, "bn-fly f" + i)}"><circle cx="${x}" cy="${y}" r="3.6" fill="#fff36b" ${S(1.4)}/></g>`).join("");
      return `<rect width="110" height="138" fill="#4e5a9c"/>${st}<path d="M72,22 C60,22 54,32 54,40 C54,50 62,58 74,56 C66,54 60,48 60,40 C60,32 65,25 72,22Z" fill="#ffe9a8" ${S(2)}/>` +
        `<path d="M0,96 C30,86 74,92 110,94 V138 H0Z" fill="#3e7a62" ${S(2)}/>` + nt(treeT(22, 98, .9, null, 2) + treeT(96, 96, .6, null, 5)) + ff;
    }
    if (id === "autumn") {
      // autumn trees: the same refined tree, its greens turned to rust, amber and gold
      const au = (t, alt) => t.replace(/#3e6238/g, alt ? "#8a5a2e" : "#8a3e2e").replace(/#4f7a45/g, alt ? "#b8862e" : "#a8503a").replace(/#5d8a50/g, alt ? "#c9a050" : "#c06a3e").replace(/#6e9a52/g, alt ? "#d4b060" : "#d08a4a").replace(/#86ad66/g, alt ? "#e6c87a" : "#e0a860");
      const leaves = (dy) => Array.from({ length: 6 }, (_, i) => `<path d="M${10 + i * 18},${(i * 31) % 90 + dy} q5,-6 10,-1 q-5,6 -10,1Z" fill="${["#f2994a", "#e5534b", "#ffd24d"][i % 3]}" ${S(1.2)}/>`).join("");
      return `<rect width="110" height="138" fill="#ffe3b8"/>${cloud(54, 26, 1)}<path d="M0,104 C30,96 72,100 110,102 V138 H0Z" fill="#d9b45c" ${S(2)}/>` +
        au(treeT(30, 106, 1.25, null, 3)) + au(treeT(86, 106, .9, null, 6), 1) +
        window.HOUSE_PROPS.svg("pumpkin", { x: 68, y: 123.4, size: 24 }) +
        falling(api, "bn-leaves", leaves);
    }
    if (id === "blossom") {
      const petals = (dy) => Array.from({ length: 8 }, (_, i) => `<ellipse cx="${10 + (i * 29) % 96}" cy="${(i * 19) % 90 + dy}" rx="3.8" ry="2.8" fill="#ffc2cf" ${S(1.2)}/>`).join("");
      const pk = (t) => t.replace(/#3e6238/g, "#c98a96").replace(/#4f7a45/g, "#dba0aa").replace(/#5d8a50/g, "#e6b4bc").replace(/#6e9a52/g, "#efc6cc").replace(/#86ad66/g, "#f5dade");
      return `<rect width="110" height="138" fill="#d8eefc"/>` +
        // spring hills with a far blossom tree and a cottage, a lane winding through the grass
        `<path d="M0,84 C20,74 40,72 60,78 C76,70 96,70 110,76 V138 H0Z" fill="#b8dca6"/><path d="M0,94 C26,86 50,88 70,93 C86,88 100,88 110,91 V138 H0Z" fill="#a6d496"/>` +
        pk(treeT(86, 92, .34, null, 5)) + `<rect x="16" y="84" width="9" height="6" fill="#fff4e3"/><path d="M14.5,84.5 L20.5,80 L26.5,84.5Z" fill="#c98478"/>` +
        `<path d="M0,102 C30,94 72,98 110,100 V138 H0Z" fill="#9fd68f" ${S(2)}/><path d="M0,102 C30,94 72,98 110,100 V105 C72,102 30,99 0,107Z" fill="#b8e4a8"/>` +
        `<path d="M66,96 C62,106 72,116 66,138 H80 C84,116 72,106 70,96Z" fill="#dcc08e" stroke="#b89a6a" stroke-width="1"/>` +
        pk(treeT(40, 106, 1.3, null, 4)) + daisy(84, 114, .9, "#fffdf8", "#ffd24d") + daisy(20, 120, .8, "#fffdf8", "#ffd24d") +
        falling(api, "bn-petals", petals);
    }
    // sunny (refined): green hills rolling away under big summer clouds, a lane to a far cottage, poppies in the grass
    const cl = (x, y, k) => `<path d="M${x},${y} c${-2 * k},${-9 * k} ${8 * k},${-13 * k} ${13 * k},${-7 * k} c${2 * k},${-10 * k} ${17 * k},${-11 * k} ${19 * k},${-1 * k} c${8 * k},${-3 * k} ${13 * k},${4 * k} ${9 * k},${8 * k}Z" fill="#f5ecd6"/>` +
      `<path d="M${x + 2 * k},${y} h${37 * k} c${-4 * k},${3 * k} ${-30 * k},${3 * k} ${-37 * k},0Z" fill="#dfe3d6"/>`;
    return `<rect width="110" height="138" fill="#cfe3e6"/><rect y="40" width="110" height="40" fill="#dbe9e6"/>` +
      `<g class="${anim(api, "bn-drift")}">${cl(14, 40, 1.1)}${cl(60, 24, .8)}</g>` +
      `<path d="M0,84 C20,74 40,72 60,78 C76,70 96,70 110,76 V138 H0Z" fill="#9fbf98"/>` +
      `<path d="M0,96 C26,86 50,88 70,94 C86,88 100,88 110,92 V138 H0Z" fill="#7d9f6a"/>` +
      treeT(26, 92, .3, null, 2) + treeT(78, 93, .36, null, 4) + treeT(88, 94, .26, GT[2], 6) +
      `<rect x="52" y="84" width="9" height="6" fill="#efe4cc"/><path d="M50.5,84.5 L56.5,80 L62.5,84.5Z" fill="#b85a4a"/>` +
      `<path d="M0,112 C30,100 60,102 110,108 V138 H0Z" fill="#6e9a52"/><path d="M0,112 C30,100 60,102 110,108 V112 C60,106 30,104 0,116Z" fill="#97b872"/>` +
      `<path d="M58,90 C54,100 44,110 40,138 H56 C58,118 60,100 58,90Z" fill="#e6cc96"/>` +
      `<path d="M12,108 V128 M12,110 C6,100 4,92 12,86 C20,92 18,100 12,110Z" fill="#4f7a45" stroke="#3e6238" stroke-width="1.2"/>` +
      [[24, 124], [30, 130], [70, 126], [80, 132], [88, 122]].map(([x, y]) => `<path d="M${x},${y + 6} V${y}" stroke="#4f7a45" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2" fill="#d9574a"/>`).join("");
  }


  // ---------- the bookshelf: wood or paint, and its top ----------
  const SHELVES = [
    { id: "oak", name: "Honey Oak", wood: "#c48e58", back: "#74482d", plank: "#d8a874", light: "#d8a874", top: "flat", grain: "#a8743f" },
    { id: "walnut", name: "Carved Walnut", wood: "#8a5a3a", back: "#5a3a26", plank: "#9e6c48", light: "#9e6c48", top: "crown", carve: "#c48e58" },
    { id: "weathered", name: "Weathered Pine", wood: "#a89a84", back: "#6e6252", plank: "#bdb09a", light: "#bdb09a", top: "flat", grain: "#857864", knots: 1 },
    { id: "olive", name: "Olive Painted", wood: "#8f9a63", back: "#5e6840", plank: "#a4ae78", light: "#a4ae78", top: "scallop", carve: "#cdd5b6" },
    { id: "teal", name: "Teal Painted", wood: "#7fa3a0", back: "#4f6e6b", plank: "#94b6b2", light: "#94b6b2", top: "crown", carve: "#cdd5b6" },
    { id: "linen", name: "Linen Painted", wood: "#ece0c4", back: "#a8977a", plank: "#f5ecd6", light: "#f5ecd6", top: "scallop", carve: "#c48e58" },
  ];
  // ---------- the books on it: four colour groups of four (Four's Company), each group two shades ----------
  const BOOKS = [
    { id: "fours", name: "Four's Company", g: [["#6e9a52", "#4f7a45"], ["#c98478", "#b06a5e"], ["#7d97b5", "#4f6688"], ["#d4a843", "#b88f35"]], band: "#efe4cc" },
    { id: "leather", name: "Old Leather", g: [["#d0a06a", "#b8824e"], ["#b85a4a", "#9e4a3c"], ["#4f7a45", "#3e6238"], ["#4f6688", "#3e5272"]], band: "#efd894" },
    { id: "cloth", name: "Library Cloth", g: [["#4f6688", "#3e5272"], ["#8a5a7a", "#74486a"], ["#7d8f55", "#6a7a46"], ["#b8643e", "#9e5232"]], band: "#d4a843" },
    { id: "paper", name: "Old Paperbacks", g: [["#efe4cc", "#dccfae"], ["#d9b878", "#c4a263"], ["#a3b58e", "#8fa07a"], ["#c98478", "#b06a5e"]], band: "#8a5a3a" },
    { id: "sea", name: "Sea Shelf", g: [["#7fa3a0", "#6a8e8b"], ["#4f6688", "#3e5272"], ["#efe4cc", "#dccfae"], ["#7d97b5", "#5f7a9a"]], band: "#c9a050" },
    { id: "autumn", name: "Autumn", g: [["#b8643e", "#9e5232"], ["#d4a843", "#b88f35"], ["#8a5a3a", "#74482d"], ["#b85a4a", "#9e4a3c"]], band: "#efe4cc" },
  ];
  // ---------- the puzzle on the side table (a 36 x 34 sheet at 0,0) ----------
  const PUZZLES = [
    { id: "cross", name: "Crossword" }, { id: "search", name: "Word Search" }, { id: "wheel", name: "Word Wheel" },
    { id: "cryptic", name: "Cryptic Clue" }, { id: "sums", name: "Number Sums" }, { id: "jigsaw", name: "Jigsaw" },
  ];
  const TXT = `font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="900" text-anchor="middle" fill="${INK}"`;
  function puzzleArt(id) {
    const sheet = (fill = "#fbf1dd") => `<rect x="0" y="0" width="36" height="34" rx="2" fill="${fill}" ${S(2)}/>`;
    if (id === "search") {
      const L = ["READ", "TEAS", "BOOK", "NAPS"];
      let g = sheet(); L.forEach((w, r) => w.split("").forEach((ch, c) => { g += `<text x="${6.5 + c * 7.6}" y="${9.5 + r * 7.2}" font-size="6.4" ${TXT}>${ch}</text>`; }));
      return g + `<rect x="2.2" y="17.4" width="30.6" height="8.4" rx="4.2" fill="none" stroke="#ff7f9c" stroke-width="1.8"/>`;
    }
    if (id === "wheel") {
      let g = sheet("#fff6e6") + `<circle cx="18" cy="17" r="13" fill="#bfe6f5" ${S(1.6)}/>`;
      "STORYBO".split("").forEach((ch, i) => { const a = i * Math.PI * 2 / 7 - Math.PI / 2; g += `<path d="M18,17 L${(18 + 13 * Math.cos(a + Math.PI / 7)).toFixed(1)},${(17 + 13 * Math.sin(a + Math.PI / 7)).toFixed(1)}" stroke="${INK}" stroke-width="1"/>`; });
      "STORYBO".split("").forEach((ch, i) => { const a = i * Math.PI * 2 / 7 - Math.PI / 2; g += `<text x="${(18 + 9 * Math.cos(a)).toFixed(1)}" y="${(19 + 9 * Math.sin(a)).toFixed(1)}" font-size="5.6" ${TXT}>${ch}</text>`; });
      return g + `<circle cx="18" cy="17" r="4.6" fill="#ffe08a" ${S(1.4)}/><text x="18" y="19.2" font-size="5.6" ${TXT}>K</text>`;
    }
    if (id === "cryptic") {
      // a clue card with a little teacup drawn in the corner (Teacup Cryptics)
      return sheet("#fffdf8") + `<text x="4.4" y="8.4" font-size="5" font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="900" fill="${INK}">1 ACROSS</text><path d="M4.4,10.2 H24" stroke="#c98478" stroke-width="1.2"/>` +
        `<text x="4.4" y="16" font-size="4.2" font-weight="700" font-family="ui-rounded, Nunito, system-ui, sans-serif" fill="#6e5a48">Brew in a pot,</text><text x="4.4" y="20.6" font-size="4.2" font-weight="700" font-family="ui-rounded, Nunito, system-ui, sans-serif" fill="#6e5a48">we hear (5)</text>` +
        [0, 1, 2, 3, 4].map((i) => `<rect x="${4 + i * 4.2}" y="23.6" width="4.2" height="4.2" fill="${i === 2 ? "#ffe08a" : "#fffdf8"}" stroke="${INK}" stroke-width=".9"/>` + (i < 2 ? `<text x="${6.1 + i * 4.2}" y="27.2" font-size="3.6" ${TXT}>${"TE"[i]}</text>` : "")).join("") +
        `<path d="M27,24 H34 C34,29 32,31 30.5,31 C29,31 27,29 27,24Z" fill="#ffc2cf" ${S(1.2)}/><path d="M34,25.5 C36,25.5 36,28.5 33.6,28.5" fill="none" ${S(1)}/>`;
    }
    if (id === "sums") {
      // a little cross-sum grid with a few numbers in (Teatime Sums)
      let g = sheet(); const N = [["", 3, 1], [4, "", 2], [1, 5, ""]];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g += `<rect x="${5 + c * 9}" y="${4 + r * 9}" width="9" height="9" fill="${(r + c) % 2 ? "#fff6e6" : "#bfe6cf"}" stroke="${INK}" stroke-width="1"/>` +
        (N[r][c] !== "" ? `<text x="${9.5 + c * 9}" y="${11 + r * 9}" font-size="6.6" ${TXT}>${N[r][c]}</text>` : "");
      return g;
    }
    if (id === "jigsaw") {
      // a jigsaw of a little cottage, most pieces in, one piece lying beside it
      const piece = (x, y, c) => `<path d="M${x},${y} h4 a2.2,2.2 0 1 1 4,0 h4 v4 a2.2,2.2 0 1 0 0,4 v4 h-4 a2.2,2.2 0 1 0 -4,0 h-4Z" fill="${c}" ${S(1)}/>`;
      return `<rect x="0" y="0" width="36" height="34" rx="2" fill="#bfe6f5" ${S(2)}/><path d="M0,24 C10,20 26,22 36,23 V34 H0Z" fill="#9fd68f"/>` +
        `<path d="M12,22 V14 L18,9 L24,14 V22Z" fill="#fff1d6" ${S(1.2)}/><path d="M11,14.5 L18,8 L25,14.5" fill="none" stroke="#e5534b" stroke-width="2.2"/>` +
        `<path d="M0,12 H36 M12,0 V34 M24,0 V34 M0,23 H36" stroke="${INK}" stroke-width=".8" opacity=".45"/>` +
        `<rect x="24" y="23" width="12" height="11" fill="#f2e4cc"/><rect x="0" y="0" width="36" height="34" rx="2" fill="none" ${S(2)}/>` + piece(30, 30, "#9fd68f");
    }
    // the crossword (Comfy Clues): a grid with a few letters in
    let grid = sheet();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) grid += `<rect x="${4 + c * 7}" y="${4 + r * 7}" width="7" height="7" fill="${(r * 4 + c) % 5 === 2 ? INK : "#fffdf8"}" stroke="${INK}" stroke-width="1"/>`;
    return grid + `<text x="7.5" y="9.8" font-size="5" ${TXT}>T</text><text x="14.5" y="9.8" font-size="5" ${TXT}>E</text><text x="21.5" y="9.8" font-size="5" ${TXT}>A</text>`;
  }
  // ---------- the rug ----------
  const RUGS = [
    { id: "kilim", name: "Kilim" }, { id: "persian", name: "Indigo Medallion" }, { id: "mossrug", name: "Moss Runner" },
    { id: "braid", name: "Braided Rag" }, { id: "scallop", name: "Mustard Kilim" }, { id: "night", name: "Starry Night" },
  ];

  // ---------- the book stack on the floor (its foot centred at x, standing on y) ----------
  const STACKS = [
    { id: "rainbow", name: "Rainbow Stack" }, { id: "tower", name: "Tall Tower" }, { id: "basket", name: "Book Basket" },
    { id: "open", name: "Open Storybook" }, { id: "fairy", name: "Fairy Tales" }, { id: "lean", name: "Leaning Pile" },
  ];
  function stack(id, x, y) {
    // fb: a book lying down, its foot dy above y, centred at dx; ribbon: a bookmark ribbon hanging out of its pages
    const fb = (dx, dy, w, c, band = "#d4a843", h = 15) => flatBook(x + dx - w / 2, y + dy - h, w, h, c, band);
    const ribbon = (bx, by, c = "#b85a4a") => `<path d="M${bx},${by} C${bx + 1},${by + 6} ${bx - 2},${by + 9} ${bx},${by + 14} L${bx + 2.4},${by + 11} L${bx + 4},${by + 15} C${bx + 3},${by + 9} ${bx + 4},${by + 5} ${bx + 3.4},${by}Z" fill="${c}" ${S(1.1)}/>`;
    const glasses = (gx, gy) => `<path d="M${gx - 12},${gy} C${gx - 16},${gy - 3} ${gx - 18},${gy - 3} ${gx - 20},${gy - 1} M${gx + 12},${gy} C${gx + 16},${gy - 3} ${gx + 18},${gy - 3} ${gx + 20},${gy - 1}" fill="none" stroke="#8a5a3a" stroke-width="1.4"/>` +
      `<ellipse cx="${gx - 7}" cy="${gy}" rx="6" ry="4.2" fill="#dfe8e6" fill-opacity=".7" stroke="#8a5a3a" stroke-width="1.6"/><ellipse cx="${gx + 7}" cy="${gy}" rx="6" ry="4.2" fill="#dfe8e6" fill-opacity=".7" stroke="#8a5a3a" stroke-width="1.6"/><path d="M${gx - 1.4},${gy - 1} q1.4,-1.6 2.8,0" fill="none" stroke="#8a5a3a" stroke-width="1.4"/><path d="M${gx - 10},${gy - 1.6} l2,-1" stroke="#fff3d6" stroke-width="1"/>`;
    if (id === "tower") return [["#7d8f55", 84, 0], ["#4f6688", 76, 3], ["#c98478", 80, -2], ["#d4a843", 70, 2, "#8a5a3a"], ["#8a5a7a", 74, -3], ["#b85a4a", 62, 1]].map(([c, w, dx, band], i) => fb(dx, -i * 15, w, c, band)).join("") +
      ribbon(x + 12, y - 15 * 3 - 4, "#4f6688") + ribbon(x - 20, y - 15 * 5 - 4);
    if (id === "basket") {
      const up = [["#c98478", -26, 40], ["#4f6688", -14, 48], ["#d4a843", -2, 42], ["#7d8f55", 10, 50], ["#8a5a7a", 22, 38]];
      let b = up.map(([c, dx, h]) => upBook(x + dx - 5.5, y - 18, 11, h, c, c === "#d4a843" ? "#8a5a3a" : "#d4a843")).join("");
      b += `<path d="M${x - 40},${y - 34} L${x - 34},${y} H${x + 34} L${x + 40},${y - 34}Z" fill="#c99a5e" ${S(1.8)}/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const xx = x - 36 + c * 8.4 + (r % 2) * 4.2 + r * .7, yy = y - 28 + r * 7; if (xx < x + 34 - r) b += `<rect x="${xx.toFixed(1)}" y="${yy}" width="6" height="4.4" rx="2" fill="${(r + c) % 2 ? "#b8864a" : "#d8ae70"}"/>`; }
      return b + `<rect x="${x - 43}" y="${y - 38}" width="86" height="8" rx="4" fill="#d8ae70" ${S(1.8)}/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${x - 39 + i * 7},${y - 37} l3,6" stroke="#a8834f" stroke-width="1.2"/>`).join("") +
        `<rect x="${x - 8}" y="${y - 24}" width="16" height="6" rx="3" fill="#5a3e2a" opacity=".55"/>`;
    }
    if (id === "open") return `<g transform="translate(${x} ${y}) scale(1.18) translate(${-x} ${-y})">` + fb(0, 0, 86, "#4f6688") + fb(-3, -15, 76, "#d4a843", "#8a5a3a") + fb(2, -30, 70, "#c98478", "#efe4cc") + `<g transform="translate(0 -15)">` +
      `<path d="M${x - 40},${y - 33} C${x - 26},${y - 42} ${x - 10},${y - 41} ${x},${y - 34} C${x + 10},${y - 41} ${x + 26},${y - 42} ${x + 40},${y - 33} L${x + 40},${y - 30} H${x - 40}Z" fill="#7d8f55" ${S(1.6)}/>` +
      `<path d="M${x - 37},${y - 34} C${x - 24},${y - 44} ${x - 10},${y - 43} ${x},${y - 35} C${x + 10},${y - 43} ${x + 24},${y - 44} ${x + 37},${y - 34} V${y - 31} H${x - 37}Z" fill="#f5ecd6" ${S(1.6)}/>` +
      `<path d="M${x},${y - 35} V${y - 31}" ${S(1.4)}/>` + [0, 1, 2].map((i) => `<path d="M${x - 31},${y - 36.5 + i * 1.8 - (i ? 0 : 0)} C${x - 22},${y - 41 + i * 1.8} ${x - 12},${y - 40 + i * 1.8} ${x - 5},${y - 36 + i * 1.8} M${x + 5},${y - 36 + i * 1.8} C${x + 12},${y - 40 + i * 1.8} ${x + 22},${y - 41 + i * 1.8} ${x + 31},${y - 36.5 + i * 1.8}" fill="none" stroke="#b8a690" stroke-width=".9"/>`).join("") +
      // a little picture on the left page (a hill, a tree and the sun) and the ribbon
      `<path d="M${x - 29},${y - 34.6} C${x - 22},${y - 39} ${x - 14},${y - 39} ${x - 7},${y - 35.4}" fill="#a3b58e" stroke="#7d8f55" stroke-width=".8"/><circle cx="${x - 22}" cy="${y - 39.4}" r="2.4" fill="#6e9a52"/><path d="M${x - 22},${y - 37} V${y - 35.6}" stroke="#8a5a3a" stroke-width="1"/><circle cx="${x - 12}" cy="${y - 39.6}" r="1.6" fill="#e0c26a"/>` +
      ribbon(x - 1.6, y - 32, "#b85a4a") + `</g></g>`;
    if (id === "fairy") return [["#8a5a7a", 86, 0], ["#b85a4a", 74, -3], ["#4f6688", 80, 2]].map(([c, w, dx], i) => fb(dx, -i * 15, w, c, "#d4a843") +
      `<path d="M${x + dx - w / 2 + 4.6},${y - i * 15 - 9.6} l1,2 l2.2,.2 l-1.6,1.4 l.5,2.2 l-2.1,-1.2 l-2.1,1.2 l.5,-2.2 l-1.6,-1.4 l2.2,-.2Z" fill="#d4a843"/>`).join("") +
      // a little gold crown resting on top, with three jewels
      `<path d="M${x - 14},${y - 46} L${x - 16},${y - 60} L${x - 7},${y - 53} L${x},${y - 64} L${x + 7},${y - 53} L${x + 16},${y - 60} L${x + 14},${y - 46}Z" fill="#d4a843" ${S(1.6)}/><path d="M${x - 14},${y - 49} H${x + 14}" stroke="#a8823a" stroke-width="1.4"/>` +
      `<circle cx="${x}" cy="${y - 53}" r="2.2" fill="#b85a4a"/><circle cx="${x - 8}" cy="${y - 50}" r="1.4" fill="#4f6688"/><circle cx="${x + 8}" cy="${y - 50}" r="1.4" fill="#7d8f55"/>` + ribbon(x + 26, y - 30, "#7d8f55");
    if (id === "lean") return fb(0, 0, 88, "#a8603e") + fb(2, -15, 70, "#7d8f55") +
      `<g transform="rotate(-14 ${x - 18} ${y - 30})">${upBook(x - 30, y - 30, 14, 58, "#4f6688", "#d4a843")}</g>` +
      `<g transform="rotate(-6 ${x - 2} ${y - 30})">${upBook(x - 14, y - 30, 14, 52, "#d4a843", "#8a5a3a")}</g>` + upBook(x + 2, y - 30, 16, 50, "#c98478", "#efe4cc") + upBook(x + 19, y - 30, 12, 44, "#8a5a7a", "#d4a843");
    // the classic pile, a ribbon bookmark and reading glasses on top
    return fb(0, 0, 86, "#4f6688") + fb(-2, -15, 72, "#c98478", "#efe4cc") + fb(-3, -30, 78, "#d4a843", "#8a5a3a") + fb(1, -45, 62, "#7d8f55") +
      ribbon(x + 20, y - 34, "#b85a4a") + glasses(x - 2, y - 64);
  }
  // ---------- walls and floors, in the nook's palette ----------
  const NWALLS = [
    { id: "olive", name: "Olive Panelling", kind: "panel", base: "#b9c4a0", panel: "#8f9a63", line: "#7b8653" },
    { id: "sage", name: "Sage Sprigs", kind: "paper", base: "#a3af8b", a: "#b9c4a0", motif: "leaves" },
    { id: "teal", name: "Dusty Teal", kind: "paper", base: "#7fa3a0", a: "#6a8e8b", motif: "diamonds" },
    { id: "ochre", name: "Ochre Plaster", kind: "paint", base: "#d9b878" },
    { id: "linen", name: "Linen Florals", kind: "paper", base: "#ece0c4", a: "#dccfae", motif: "flowers" },
    { id: "stone", name: "Old Stone", kind: "stone", base: "#8f8270", a: "#a89a84", b: "#8f8270" },
  ];
  const NFLOORS = [
    { id: "oak", name: "Oak Boards", kind: "boards", a: "#c48e58", b: "#a8743f" },
    { id: "walnut", name: "Walnut Boards", kind: "boards", a: "#8a5a3a", b: "#74482d" },
    { id: "weathered", name: "Weathered Boards", kind: "boards", a: "#a89a84", b: "#8f8270" },
    { id: "terracotta", name: "Terracotta Tiles", kind: "tiles", a: "#d98a6a", b: "#c47658" },
    { id: "flags", name: "Flagstones", kind: "flags", a: "#8d98a2", b: "#7c8791" },
    { id: "moss", name: "Moss Carpet", kind: "carpet", a: "#7d8f55", b: "#6a7a46" },
  ];

  const PLUSHIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  const plushSvg = (api, id) => api.plush(id).replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // a book lying flat: x, y its top-left corner, w x h its spine side; c the cover colour
  // a book lying down, seen from the front: its spine on the left (cover colour, two bands), then the fore-edge, where the
  // cream page block fills most of the height between the thin top and bottom boards; the boards overhang the pages a little
  const flatBook = (x, y, w, h, c, band = "#efe4cc") => {
    const t = Math.max(1.8, h * .16), sp = Math.min(9, Math.max(6, w * .16));
    let b = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" ${S(h > 13 ? 1.8 : 1.4)}/>` +
      `<rect x="${x + sp}" y="${y + t}" width="${w - sp - 1.6}" height="${h - t * 2}" fill="#efe4cc"/>` +
      `<path d="M${x + sp},${y + t + .6} H${x + w - 1.6}" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="1"/>`;
    const n = Math.max(1, Math.round((h - t * 2) / 3.4));
    for (let i = 1; i <= n; i++) b += `<path d="M${x + sp + 2},${(y + t + (h - t * 2) * i / (n + 1)).toFixed(1)} H${x + w - 3}" stroke="#c9b99a" stroke-width=".7"/>`;
    b += `<path d="M${x + sp},${y + t} V${y + h - t}" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="1"/>` +
      `<path d="M${x + 2.2},${y + 1.4} V${y + h - 1.4} M${x + sp - 2.2},${y + 1.4} V${y + h - 1.4}" stroke="${band}" stroke-width="1.1" opacity=".9"/>` +
      `<path d="M${x + 1.2},${y + 2} C${x + 2.4},${y + h * .4} ${x + 2.4},${y + h * .6} ${x + 1.2},${y + h - 2}" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="1"/>`;
    return b;
  };
  // a book standing up: spine bands at the head and foot, a small label in the middle, the far edge in shade
  const upBook = (x, base, w, h, c, band = "#efe4cc") => `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="1.6" fill="${c}" ${S(1.4)}/>` +
    `<path d="M${x + 1.5},${base - h + 4} H${x + w - 1.5} M${x + 1.5},${base - h + 6.4} H${x + w - 1.5} M${x + 1.5},${base - 4} H${x + w - 1.5}" stroke="${band}" stroke-width="1" opacity=".85"/>` +
    `<rect x="${x + 2.4}" y="${base - h * .62}" width="${w - 4.8}" height="${Math.min(9, h * .2)}" rx=".8" fill="${band}" opacity=".75"/><rect x="${x + w - 2.6}" y="${base - h + 1}" width="2" height="${h - 2}" fill="#3a2a1a" opacity=".14"/>`;
  // a book standing on a shelf whose top is at base
  // the bookshelf's frame, back and planks; a carved crown or a scalloped trim on top for some styles
  function shelfFrame(o, SX, SW, top = 52, bottom = FLOOR + 2, planks = [146, 236, 326]) {
    let f = `<rect x="${SX}" y="${top}" width="${SW}" height="${bottom - top}" rx="4" fill="${o.wood}" ${S(2.8)}/><rect x="${SX + 9}" y="${top + 10}" width="${SW - 18}" height="${bottom - top - 24}" fill="${o.back}" ${S(2.2)}/>`;
    planks.forEach((y) => { f += `<rect x="${SX + 4}" y="${y}" width="${SW - 8}" height="10" rx="2" fill="${o.plank}" ${S(2.2)}/>`; });
    const mx = SX + SW / 2;
    if (o.top === "crown") f = `<path d="M${SX - 2},${top + 4} C${SX + 14},${top - 4} ${mx - 30},${top - 10} ${mx - 20},${top - 22} C${mx - 12},${top - 30} ${mx + 12},${top - 30} ${mx + 20},${top - 22} C${mx + 30},${top - 10} ${SX + SW - 14},${top - 4} ${SX + SW + 2},${top + 4}Z" fill="${o.wood}" ${S(2.6)}/>` + f +
      heart(mx, top - 13, 1.1, o.carve) + `<path d="M${mx - 34},${top - 4} q8,-6 14,0 M${mx + 20},${top - 4} q8,-6 14,0" fill="none" stroke="${o.carve}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (o.top === "scallop") { f += `<rect x="${SX - 4}" y="${top - 8}" width="${SW + 8}" height="12" rx="4" fill="${o.wood}" ${S(2.4)}/>`; for (let i = 0; i < 8; i++) f += `<path d="M${SX + 9 + i * (SW - 18) / 8},${top + 10} a${(SW - 18) / 16},${(SW - 18) / 16} 0 0 0 ${(SW - 18) / 8},0Z" fill="${o.wood}" ${S(1.8)}/>`; f += `<rect x="${SX - 2}" y="${top - 6}" width="${SW + 4}" height="4" rx="2" fill="${o.carve}"/>`; }
    return f;
  }

  // the little book nook for the top bar: a cottage with an open book on it
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M6,22 L30,4 L54,22Z" fill="#9fd0a4" ${S(2.4)}/>` +
    `<rect x="11" y="21" width="38" height="21" rx="2" fill="#fff1d6" ${S(2.4)}/><path d="M25,42 V31 C25,27 35,27 35,31 V42" fill="#d99a5c" ${S(2.2)}/>` +
    `<path d="M14,26 C17,24 20,24 22,26 V34 C20,32 17,32 14,34Z M22,26 C24,24 27,24 30,26 V34 C27,32 24,32 22,34Z" fill="#fffdf8" ${S(1.6)}/><rect x="38.5" y="26" width="7" height="7" rx="1.5" fill="#bfe6f5" ${S(1.8)}/></svg>`;

  const STYLE = `<style>.rm-anim.bn-steam{animation:bn-steam 2.6s ease-in-out infinite}.rm-anim.bn-rain{animation:bn-fall 1.1s linear infinite}` +
    `.rm-anim.bn-snow{animation:bn-fall 6s linear infinite}.rm-anim.bn-leaves{animation:bn-fall 7s linear infinite}.rm-anim.bn-petals{animation:bn-fall 8s linear infinite}` +
    `.rm-anim.bn-drift{animation:bn-drift 9s ease-in-out infinite}.rm-anim.bn-bob{animation:bn-bob 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
    `.rm-anim.bn-fly{animation:bn-fly 2.8s ease-in-out infinite}.rm-anim.bn-fly.f1{animation-delay:-.7s}.rm-anim.bn-fly.f2{animation-delay:-1.4s}.rm-anim.bn-fly.f3{animation-delay:-2.1s}` +
    `.rm-anim.bn-breathe{animation:bn-breathe 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
    `.rm-anim.bn-chain{animation:bn-swing 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}` +
    `.rm-anim.bn-peek{animation:bn-peek 5s ease-in-out infinite}.rm-anim.bn-ribbon{animation:bn-swing 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}` +
    `.rm-anim.bn-z{animation:bn-z 3.6s ease-in-out infinite}` +
    `@keyframes bn-steam{0%,100%{opacity:.2;transform:translateY(3px)}50%{opacity:.95;transform:translateY(-3px)}}@keyframes bn-fall{from{transform:translateY(0)}to{transform:translateY(110px)}}` +
    `@keyframes bn-drift{0%,100%{transform:translateX(0)}50%{transform:translateX(28px)}}@keyframes bn-bob{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) translateY(-1px)}}` +
    `@keyframes bn-fly{0%,100%{opacity:.25;transform:translate(0,0)}50%{opacity:1;transform:translate(4px,-6px)}}@keyframes bn-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,1.03)}}` +
    `@keyframes bn-swing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}@keyframes bn-peek{0%,40%,100%{transform:translateY(12px)}50%,85%{transform:translateY(0)}}` +
    `@keyframes bn-z{0%{opacity:0;transform:translate(0,6px)}40%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}</style>`;

  // ---------- refined colours: the shared helper art (cups, views, puzzles, stacks, rugs, lamps) is drawn in the kid
  // palette; refine() maps it onto REFINED.md's earthy palette and thins the outlines. Plushies are never refined. ----------
  const MAP = {
    "#ff9fb3": "#c98478", "#e57d96": "#b06a5e", "#ffc2cf": "#d9a898", "#ffd3dd": "#e3bfb2", "#ff7f9c": "#c96a5a", "#ffb3c4": "#d39a8c",
    "#fffdf8": "#f5ecd6", "#ffe08a": "#e0b860", "#ffd24d": "#d4a843", "#e0a93a": "#b88f35", "#ffd46b": "#d9b25a", "#f2c75a": "#c9a050",
    "#e0b04a": "#c9a050", "#7fb6e8": "#7d97b5", "#5f97cf": "#4f6688", "#a9d4f5": "#a9bfd2", "#bfe6f5": "#cfe3e6", "#bfdcf5": "#b9cbdc",
    "#7cc58f": "#6e9a52", "#5fa877": "#4f7a45", "#9fd68f": "#97b872", "#9fd0a4": "#8fae7a", "#8fc26a": "#8a9a4a", "#a8dcbc": "#a3b58e",
    "#bfe6cf": "#b9c8a4", "#cdb8ef": "#a593b5", "#b6a3e6": "#9a88b0", "#9d86d8": "#8a5a7a", "#e5534b": "#b85a4a", "#ef5b6a": "#c45a4a",
    "#ff9f5a": "#d4884a", "#f2994a": "#cc8048", "#fff1d6": "#efe4cc", "#fff6e6": "#f2e8d2", "#fbf1dd": "#efe4cc", "#f0c48a": "#d8a874",
    "#d99a5c": "#c48e58", "#a86c3a": "#8a5a3a", "#e8b46a": "#c99a5e", "#e0a25a": "#b87048", "#c9a27a": "#b89a74", "#5f6fc4": "#4f6688",
    "#4e5a9c": "#3e4f72", "#ffe46b": "#e0c050", "#fff6b8": "#efe0a0", "#f5c84a": "#c9a440", "#ffe9a8": "#efe0b0", "#fff36b": "#e8d870",
    "#ffb0c0": "#d9a090", "#c7d9ef": "#c4d4dc", "#d8eefc": "#d6e4e6", "#d9b45c": "#c4a255", "#ffe3b8": "#ecd4a8", "#fff3c4": "#f3e6b8",
    "#e8c27a": "#c9a568", "#c9963e": "#a8823a", "#f0d08a": "#d8b874", "#fff4e3": "#efe4cc", "#e9c99a": "#c9a878", "#c99a62": "#a8834f",
    "#bcd2e8": "#b4c6cf", "#a9bed6": "#9fb2bf", "#e3e8ef": "#dfe3e0", "#eef1f5": "#e8ebe6", "#ffe0c2": "#e8cfae", "#d8c6b8": "#cdbca8",
    "#c9b6a8": "#b8a690", "#8fd3c8": "#8fb8b0", "#6dbfb2": "#6a9e96", "#3e7a62": "#3e6248", "#e8a77a": "#d98a6a", "#cf8c60": "#c47658",
  };
  const refine = (svg) => svg.replace(/#[0-9a-f]{6}\b/gi, (h) => MAP[h.toLowerCase()] || h)
    .replace(/stroke="#7a4e32" stroke-width="([\d.]+)"/g, (m, w) => `stroke="#7a4e32" stroke-width="${(w * .8).toFixed(1)}"`);
  const LS = (w) => S(w);   // the house outline at the refined weights (2.2 big, 1.6 small, 1.3 tiny)
  const SH = (o = .1) => `fill="#3a2a1a" opacity="${o}"`;
  const leaf = (x, y, a, k, c) => `<path d="M0,0 C${3 * k},${-5 * k} ${9 * k},${-5 * k} ${12 * k},0 C${9 * k},${4 * k} ${3 * k},${4 * k} 0,0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`;
  // a trailing vine: leaves along a gentle curve from (x, y) down by len
  // trailing stems: the rooms base's refined ivy (COZY_ROOMS.refined, REFINED.md's greens)
  const vine = (x, y, len, side = 1) => R.refined.ivy({ x, y, len, dir: side, leaves: Math.max(4, Math.round(len / 10)) });

  const potPlant = (x, y, k, pot = "#b87048") => `<path d="M${x - 11 * k},${y - 16 * k} L${x - 8 * k},${y} H${x + 8 * k} L${x + 11 * k},${y - 16 * k}Z" fill="${pot}" ${LS(1.6)}/><rect x="${x - 12 * k}" y="${y - 19 * k}" width="${24 * k}" height="${5 * k}" rx="1.5" fill="${pot}" ${LS(1.4)}/>` +
    `<ellipse cx="${x}" cy="${y - 18.6 * k}" rx="${10 * k}" ry="${2 * k}" fill="#5a3e2a"/><path d="M${x - 9 * k},${y - 10 * k} H${x + 9 * k}" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="1"/>` +
    [[-8, -30, -120], [-2, -36, -95], [5, -33, -70], [9, -26, -40], [-11, -24, -150], [1, -28, -88]].map(([dx, dy, a], i) => {
      const lx = x + dx * k, ly = y + dy * k + 8 * k, sx = x + dx * .25 * k;
      return `<path d="M${sx},${y - 19 * k} Q${(sx + lx) / 2},${ly + 4 * k} ${lx},${ly}" fill="none" stroke="#4a6a3a" stroke-width="${1.3 * k + .3}" stroke-linecap="round"/>` +
        leaf(lx, ly, a, 1.15 * k, ["#4f7a45", "#6e9a52", "#5d8a50"][i % 3]) + `<path d="M${lx},${ly} l${(Math.cos(a * Math.PI / 180) * 9 * k).toFixed(1)},${(Math.sin(a * Math.PI / 180) * 9 * k).toFixed(1)}" stroke="#3e6238" stroke-width=".8"/>`;
    }).join("");
  // a picture frame with a little scene
  const frame = (x, y, w, h, wood, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${wood}" ${LS(1.6)}/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="#e8dcc0" stroke="#5a3e2a" stroke-opacity=".35" stroke-width="1"/>${inner}`;

  function draw(api) {
    const fa = api.pick("chair"), la = api.pick("lamp"), cu = api.pick("cup"), pl = api.pick("plush"), vw = api.pick("view");
    const sh = api.pick("shelf"), bk = api.pick("books"), pz = api.pick("puzzle"), rg = api.pick("rug"), st = api.pick("stack");
    const pF = api.uid("fab"), cw = api.uid("win"), cur = api.uid("cur"), FL = 410;
    let s = `<defs>${pattern(pF, fa, .8)}<pattern id="${cur}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6d8b8"/>` +
      `<path d="M6,7 q2,-4 5,-2 q-2,3 -5,2Z M17,18 q2,-4 5,-2 q-2,3 -5,2Z" fill="#8fae7a"/><circle cx="11" cy="6" r="1.2" fill="#c96a5a"/><circle cx="22" cy="17" r="1.2" fill="#c96a5a"/></pattern>` +
      `<clipPath id="${cw}"><path d="M40,262 V128 C40,96 66,78 93,78 C120,78 146,96 146,128 V262Z"/></clipPath>${STYLE}${STYLE2}</defs>`;

    // ---- the room: the wall, its dim side, the ceiling beam, the floor and skirting ----
    s += `<g data-slot="wall" data-hop="wall">${api.wall(api.pick("wall"), 0, 0, W, FL)}</g>`;
    s += `<path d="M250,0 H390 V${FL} H226Z" ${SH(.1)}/><path d="M0,0 H390 V40 C300,30 120,30 0,46Z" ${SH(.06)}/>`;
    s += `<rect y="0" width="${W}" height="16" fill="#8a5a3a" ${LS(2.2)}/><path d="M0,12 H390" stroke="#74482d" stroke-width="2"/>`;
    s += `<g data-slot="floor" data-hop="floor">${api.floor(api.pick("floor"), 0, FL, W, H - FL)}</g><path d="M0,${FL} H390 V${H} H0Z" ${SH(.06)}/>` +
      `<rect y="${FL - 9}" width="${W}" height="9" fill="#8a5a3a" ${LS(1.8)}/><path d="M0,${FL - 9} H390" stroke="#9e6c48" stroke-width="2"/>`;

    // ---- the back wall between the window and the shelf: frames, a calendar, a little shelf with jars and a trailing plant ----
    s += `<ellipse cx="206" cy="96" rx="20" ry="25" fill="#8a5a3a" ${LS(1.6)}/><ellipse cx="206" cy="96" rx="15" ry="20" fill="#cfe3e6"/>` +
      `<path d="M191,100 C198,92 204,96 210,90 C215,87 220,94 221,98 L221,104 C214,116 198,116 191,104Z" fill="#9fbf98"/><path d="M192,106 C200,102 212,104 220,106 L218,110 C210,118 200,118 193,110Z" fill="#7d8f55"/>` +
      frame(180, 124, 30, 36, "#c9a050", `<path d="M195,132 V152" stroke="#5d8a50" stroke-width="1.6"/>` + daisy(195, 134, .55, "#d9a898", "#d4a843") + leaf(195, 146, -30, .6, "#6e9a52")) +
      frame(216, 118, 26, 22, "#c48e58", `<path d="M222,134 H236 L233,137 H225Z" fill="#b85a4a"/><path d="M229,134 V124 L235,133Z" fill="#f5ecd6"/>`) +
      `<path d="M224,146 L229,142 L234,146" fill="none" ${LS(1.2)}/><rect x="218" y="146" width="24" height="30" fill="#f5ecd6" ${LS(1.3)}/><rect x="218" y="146" width="24" height="7" fill="#b85a4a"/>` +
      [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<rect x="${221 + c * 6.6}" y="${156 + r * 4.6}" width="4.4" height="3" fill="${r === 2 && c === 1 ? "#c96a5a" : "#d8ccb0"}"/>`).join("")).join("");
    s += `<rect x="184" y="28" width="56" height="7" rx="1.5" fill="#8a5a3a" ${LS(1.6)}/>` + [196, 228].map((x) => `<path d="M${x},35 v5 a3,3 0 0 0 5,0" fill="none" stroke="#4a4a48" stroke-width="1.6"/>`).join("") +
      `<ellipse cx="198" cy="52" rx="16" ry="5" fill="#d9b878" ${LS(1.6)}/><path d="M188,51 C188,40 208,40 208,51Z" fill="#e6cc96" ${LS(1.6)}/><path d="M188,48 H208" stroke="#b85a4a" stroke-width="2.4"/>` +
      `<g transform="translate(2.5 -4.6)"><path d="M222,58 C222,44 234,44 234,58" fill="none" stroke="${INK}" stroke-width="3.6"/><path d="M222,58 C222,44 234,44 234,58" fill="none" stroke="#a8743f" stroke-width="1.8"/>` +
      `<path d="M217,58 H239 L242,84 H214Z" fill="#efe4cc" ${LS(1.5)}/><path d="M217.4,61.6 H238.6" stroke="#b8a690" stroke-width=".9" stroke-dasharray="1.6 1.4"/><path d="M239,58 L242,84 H237 L235,58Z" ${SH(.1)}/>` +
      `<path d="M228,82 C227,76 229,71 228,66" fill="none" stroke="#4a6a3a" stroke-width="1.2"/>` + leaf(228, 75, -30, .6, "#6e9a52") + leaf(228, 71, 210, .6, "#5d8a50") + `<circle cx="228" cy="66" r="2.4" fill="#c96a5a"/><circle cx="228" cy="66" r="1" fill="#d4a843"/></g>`;
    s += `<rect x="176" y="206" width="72" height="6" fill="#c48e58" ${LS(1.6)}/><path d="M176,212 H248 V215 H176Z" fill="#a8743f"/><path d="M184,212 L188,222 M240,212 L236,222" ${LS(1.6)}/>` +
      `<rect x="180" y="190" width="12" height="16" rx="2" fill="#b9d6d3" fill-opacity=".85" ${LS(1.3)}/><path d="M183,190 L181,180 M186,190 L187,178 M189,190 L192,181" stroke="#b85a4a" stroke-width="1.6"/>` +
      `<rect x="196" y="194" width="12" height="12" rx="3" fill="#d4a843" ${LS(1.3)}/><rect x="195" y="191" width="14" height="4" rx="1.5" fill="#8a5a3a" ${LS(1.2)}/>` +
      `<g transform="rotate(-14 226 206)"><rect x="214" y="186" width="8" height="20" fill="#4f6688" ${LS(1.3)}/><rect x="222" y="184" width="7" height="22" fill="#b8643e" ${LS(1.3)}/></g>` +
      potPlant(238, 206, .62, "#c98478") + vine(244, 212, 50, 1) + vine(232, 212, 34, -1);

    // ---- the window alcove: an arched window with a deep reveal, linen curtains, the sill, the window seat ----
    s += `<path d="M22,280 V122 C22,80 56,58 93,58 C130,58 164,80 164,122 V280Z" fill="#c48e58" ${LS(2.2)}/>` +
      `<path d="M30,276 V124 C30,88 60,68 93,68 C126,68 156,88 156,124 V276Z" fill="#a8743f"/><path d="M30,276 V124 C30,88 60,68 93,68 L93,78 C66,78 40,96 40,128 V262Z" fill="#d8a874"/>` +
      `<g data-slot="view" data-hop="view"><g clip-path="url(#${cw})"><g transform="translate(20 78) scale(1.333)">${refine(view(vw.id, api))}</g>` +
      `<path d="M40,140 L146,92 V110 L40,160Z" fill="#e8f2ee" opacity=".22"/></g>` +
      `<path d="M93,78 V262 M40,166 H146" stroke="#c48e58" stroke-width="5"/><path d="M93,78 V262 M40,166 H146" stroke="#7a4e32" stroke-width="1.2" opacity=".5"/>` +
      `<path d="M40,262 V128 C40,96 66,78 93,78 C120,78 146,96 146,128 V262Z" fill="none" ${LS(1.8)}/></g>`;
    // curtains on a brass rod, gathered with ties
    s += `<path d="M10,50 H176" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M10,50 H176" stroke="#c9a050" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="50" r="4" fill="#c9a050" ${LS(1.3)}/><circle cx="176" cy="50" r="4" fill="#c9a050" ${LS(1.3)}/>` +
      [10, 20, 30, 156, 166, 176].map((x) => `<circle cx="${x}" cy="50" r="3.4" fill="none" stroke="#7a4e32" stroke-width="2.6"/><circle cx="${x}" cy="50" r="3.4" fill="none" stroke="#c9a050" stroke-width="1.2"/>`).join("") +
      // each panel hangs from its rings, is cinched in at the tie-back, then falls loose to the seat
      [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<g class="${anim(api, d > 0 ? "bq-stir" : "bq-stir2")}"><path d="M${X(6)},53 H${X(38)} C${X(38)},100 ${X(30)},160 ${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(6)}Z" fill="url(#${cur})" ${LS(1.8)}/>` +
          `<path d="M${X(14)},56 C${X(14)},110 ${X(12)},160 ${X(12)},188 C${X(14)},222 ${X(18)},254 ${X(18)},286 M${X(22)},56 C${X(22)},110 ${X(17)},160 ${X(16)},188 C${X(22)},222 ${X(26)},254 ${X(28)},286 M${X(30)},56 C${X(30)},110 ${X(22)},160 ${X(20)},188 C${X(28)},222 ${X(34)},254 ${X(37)},286" fill="none" stroke="#c9b48c" stroke-width="1.3"/>` +
          `<path d="M${X(22)},188 C${X(30)},220 ${X(40)},254 ${X(44)},288 H${X(36)} C${X(32)},254 ${X(26)},220 ${X(21)},190Z" fill="#3a2a1a" opacity=".08"/></g>`; }).join("") +
      // the tie-backs: a band wrapped round the cinch, held by a brass knob on the wall, a tassel hanging from it
      [1, -1].map((d) => { const X = (x) => d > 0 ? x : 186 - x;
        return `<path d="M${X(4)},186 C${X(8)},194 ${X(20)},195 ${X(24)},186 C${X(20)},182 ${X(8)},182 ${X(4)},186Z" fill="#b8643e" ${LS(1.5)}/><path d="M${X(8)},187 C${X(12)},190 ${X(18)},190 ${X(21)},187" fill="none" stroke="#d4a843" stroke-width="1"/>` +
          `<circle cx="${X(4)}" cy="186" r="3.2" fill="#c9a050" ${LS(1.2)}/><path d="M${X(23)},188 V198" stroke="#b8643e" stroke-width="1.4"/><path d="M${X(21)},197 H${X(25)} L${X(25.6)},206 H${X(20.4)}Z" fill="#b8643e" ${LS(1.1)}/><path d="M${X(21)},199 H${X(25)}" stroke="#d4a843" stroke-width="1"/>`; }).join("");
    // the hanging plant from the beam, spilling down past the window
    s += R.refined.hangingBasket({ x: 132, y: 44, len: 90, top: 16 });
    // the sill: Letter Links' letter tiles, a mug left there, a tiny pot
    s += `<rect x="16" y="276" width="154" height="9" rx="2" fill="#d8a874" ${LS(1.8)}/><rect x="16" y="285" width="154" height="5" fill="#a8743f"/>`;
    ["R", "E", "A", "D"].forEach((L, i) => {
      const x = 70 + i * 16, rot = [-6, 4, -3, 6][i];
      s += `<g transform="rotate(${rot} ${x + 7} 270)"><rect x="${x}" y="263" width="14" height="14" rx="2.5" fill="#d8a874" ${LS(1.4)}/><text x="${x + 7}" y="274" text-anchor="middle" font-size="10" font-weight="900" font-family="ui-rounded, Nunito, system-ui, sans-serif" fill="${INK}">${L}</text></g>`;
    });
    s += `<path d="M132,262 H146 V274 C146,277 143,277 139,277 C135,277 132,277 132,274Z" fill="#4f6688" ${LS(1.3)}/><path d="M146,265 C151,265 151,271 146,271" fill="none" ${LS(1.2)}/>` + potPlant(30, 276, .45, "#b87048");
    // the window seat: a built-in bench with a linen cushion, cushions and books on it
    // (it stands right down on the floor, over the skirting: it used to stop short and float. Jaime)
    s += `<rect x="2" y="322" width="182" height="${FL - 322}" fill="#8a5a3a" ${LS(2.2)}/><rect x="10" y="334" width="78" height="${FL - 356}" rx="2" fill="none" stroke="#74482d" stroke-width="2"/><rect x="98" y="334" width="78" height="${FL - 356}" rx="2" fill="none" stroke="#74482d" stroke-width="2"/>` +
      `<path d="M3.2,${FL - 12} H182.8 V${FL - 1.2} H3.2Z" fill="#74482d"/><path d="M0,310 C0,304 4,302 10,302 H178 C184,302 188,304 188,310 V324 H0Z" fill="#efe4cc" ${LS(2)}/><path d="M4,318 H184" stroke="#dccfae" stroke-width="2"/>`;
    const pq = ["#c98478", "#a3b58e", "#d4a843", "#7d97b5"];   // Teatime Sums' patchwork cushion, in the nook's colours
    s += `<g transform="translate(0 6) rotate(-8 40 286)"><rect x="18" y="264" width="44" height="42" rx="7" fill="#efe4cc" ${LS(1.8)}/>` +
      [0, 1, 2, 3].map((i) => `<rect x="${21 + (i % 2) * 19}" y="${267 + Math.floor(i / 2) * 18}" width="19" height="18" fill="${pq[i]}"/>`).join("") +
      // each patch with its own little print (sprigs, dots, a cross-stitch, a check of lines), the seams stitched, a button in the middle, corner tufts
      `<path d="M26,276 q3,-5 6,0 M30,273 v7" fill="none" stroke="#efe4cc" stroke-width="1" opacity=".7"/>` + [[46, 271], [52, 275], [46, 279], [54, 270]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#efe4cc" opacity=".7"/>`).join("") +
      `<path d="M26,290 l4,4 m0,-4 l-4,4 M32,296 l4,4 m0,-4 l-4,4" stroke="#8a5a3a" stroke-width="1" opacity=".6"/><path d="M44,290 H56 M44,295 H56 M44,300 H56" stroke="#efe4cc" stroke-width=".9" opacity=".6"/>` +
      `<path d="M40,267 V303 M21,285 H59" stroke="#efe4cc" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="40" cy="285" r="2.8" fill="#8a5a3a" ${LS(1)}/><circle cx="39.2" cy="284.4" r=".7" fill="#efe4cc"/>` +
      `<rect x="18" y="264" width="44" height="42" rx="7" fill="none" ${LS(1.8)}/>` + [[19, 265, -1, -1], [61, 265, 1, -1], [19, 305, -1, 1], [61, 305, 1, 1]].map(([x, y, dx, dy]) => `<path d="M${x},${y} l${dx * 4},${dy * 2} M${x},${y} l${dx * 2},${dy * 4}" stroke="#efe4cc" stroke-width="1.6" stroke-linecap="round"/>`).join("") + `</g>` +
      flatBook(118, 288, 52, 12, "#4f6688", "#c9a050") + flatBook(124, 276, 42, 12, "#7d8f55", "#efe4cc") +
      `<path d="M128,276 C136,268 146,268 152,272 C158,268 168,268 176,276 L174,279 C166,274 158,274 152,278 C146,274 138,274 130,279Z" fill="#f5ecd6" ${LS(1.3)}/>`;

    // ---- the light shaft from the window to a sunlit patch on the floor (it drifts a little) ----
    // it starts under the sill, never over the glass (a pale box over the night sky read as a frosted pane); on a
    // Starry Night it is only a faint moonbeam
    { const nt = vw.id === "night";
      s += R.refined.lightShaft({ win: { x: 40, y: 290, w: 106, h: 2 }, patch: { x: 150, y: 500, w: 150, h: 46, skew: 26 }, reduced: api.reduced, shaft: nt ? .08 : .2, glow: nt ? .12 : .26 }); }

    // ---- the bookshelf: a deep case with a lit side, Four's Company's books, things on its shelves ----
    const SX = 266, SW = 118, TOP = 34;
    s += `<g data-slot="shelf" data-hop="shelf">${shelf2(sh, SX, SW, TOP, FL + 4)}</g>`;
    const books = (x0, base, gi, hs, w = 12) => hs.map((h, i) => upBook2(x0 + i * (w + 1), base, w, h, bk.g[gi][i % 2], bk.band)).join("");
    s += `<g data-slot="books" data-hop="books">` + books(SX + 10, 112, 0, [52, 46, 56, 50]) + books(SX + 10, 192, 1, [50, 58, 46, 54]) + books(SX + 64, 192, 2, [56, 48, 60, 52]) +
      books(SX + 8, 272, 3, [48, 56, 52, 44]) + flatBook(SX + 62, 260, 44, 10, bk.g[0][0], bk.band) + flatBook(SX + 66, 250, 36, 10, bk.g[2][1], bk.band) +
      flatBook(SX + 10, 342, 46, 10, bk.g[1][1], bk.band) + flatBook(SX + 14, 332, 40, 10, bk.g[3][0], bk.band) + flatBook(SX + 8, 322, 44, 10, bk.g[0][1], bk.band) + `</g>`;
    // Dim Sums' bamboo steamer on the top shelf, steaming
    // two round bamboo tiers with woven sides and binding rims, the top one open with three pleated dumplings peeping out,
    // its domed woven lid leaning against the side, a contact shadow on the shelf, steam curling up
    { const X = SX + 66, B = 112;
      const dq = (x, y) => `<path d="M${x - 6.4},${y} C${x - 7},${y - 7} ${x - 2},${y - 9.6} ${x},${y - 9.6} C${x + 2},${y - 9.6} ${x + 7},${y - 7} ${x + 6.4},${y}Z" fill="#f2e8d2" ${LS(1.3)}/>` +
        `<path d="M${x - 2.6},${y - 8.4} C${x - 2},${y - 5} ${x - 3},${y - 2.6} ${x - 3.6},${y - 1} M${x},${y - 9.4} V${y - 3} M${x + 2.6},${y - 8.4} C${x + 2},${y - 5} ${x + 3},${y - 2.6} ${x + 3.6},${y - 1}" fill="none" stroke="#c9b89a" stroke-width=".8"/><circle cx="${x}" cy="${y - 9.6}" r="1" fill="#d9c8a8"/>`;
      const tier = (y, h) => `<rect x="${X}" y="${y}" width="30" height="${h}" rx="2.4" fill="#d4b072" ${LS(1.5)}/>` +
        Array.from({ length: 7 }, (_, k) => `<path d="M${X + 3 + k * 4},${y + 2} V${y + h - 2}" stroke="#b08a4e" stroke-width=".8"/>`).join("") +
        `<path d="M${X},${y + 2.2} H${X + 30} M${X},${y + h - 2.2} H${X + 30}" stroke="#a8823a" stroke-width="1.6"/><rect x="${X + 24}" y="${y + 1}" width="5" height="${h - 2}" fill="#3a2a1a" opacity=".12"/>`;
      s += `<ellipse cx="${X + 18}" cy="${B + .6}" rx="22" ry="2.2" ${SH(.18)}/>` + dq(X + 8, B - 16) + dq(X + 15.5, B - 17.4) + dq(X + 23, B - 16) +
        tier(B - 16, 8) + tier(B - 8, 8) +
        `<g transform="rotate(14 ${X + 36} ${B})"><path d="M${X + 30},${B} C${X + 30},${B - 16} ${X + 42},${B - 16} ${X + 42},${B}Z" fill="#c9a568" ${LS(1.4)}/>` +
        `<path d="M${X + 32},${B - 3} C${X + 33},${B - 10} ${X + 39},${B - 10} ${X + 40},${B - 3} M${X + 34},${B - 2} C${X + 35},${B - 7} ${X + 37},${B - 7} ${X + 38},${B - 2}" fill="none" stroke="#a8823a" stroke-width=".8"/><circle cx="${X + 36}" cy="${B - 12.6}" r="1.6" fill="#a8823a" ${LS(.8)}/></g>` +
        `<g class="${anim(api, "bn-steam")}"><path d="M${X + 10},${B - 28} C${X + 6},${B - 34} ${X + 14},${B - 38} ${X + 10},${B - 44} M${X + 21},${B - 29} C${X + 17},${B - 35} ${X + 25},${B - 39} ${X + 21},${B - 45}" fill="none" stroke="#efe6d4" stroke-width="2" stroke-linecap="round" opacity=".85"/></g>`; }
    // a plant spilling over the third shelf, the caterpillar peeking out now and then, a jar and a little clock
    s += vine(SX + 86, 260, 72, -1) + vine(SX + 99, 260, 56, 1) + potPlant(SX + 92, 272, .7, "#b87048") + `<path d="M${SX + 86},260 C${SX + 84},262 ${SX + 85},266 ${SX + 86},270 M${SX + 99},260 C${SX + 101},262 ${SX + 100},266 ${SX + 99},270" fill="none" stroke="#4a6a3a" stroke-width="1.6"/>` +
      `<g class="${anim(api, "bn-peek")}"><circle cx="${SX + 98}" cy="246" r="3.6" fill="#97b872" ${LS(1.2)}/><circle cx="${SX + 103}" cy="243" r="4.2" fill="#8a9a4a" ${LS(1.2)}/><circle cx="${SX + 102.5}" cy="242" r="1" fill="${INK}"/><circle cx="${SX + 105}" cy="242" r="1" fill="${INK}"/></g>` +
      `<rect x="${SX + 64}" y="334" width="16" height="18" rx="3" fill="#b9d6d3" fill-opacity=".8" ${LS(1.3)}/><rect x="${SX + 63}" y="331" width="18" height="4" rx="1.5" fill="#8a5a3a"/><circle cx="${SX + 72}" cy="345" r="3" fill="#c96a5a"/>` +
      `<circle cx="${SX + 98}" cy="340" r="10" fill="#c9a050" ${LS(1.6)}/><circle cx="${SX + 98}" cy="340" r="7" fill="#f5ecd6"/><path d="M${SX + 98},340 V335 M${SX + 98},340 H${SX + 101}" stroke="${INK}" stroke-width="1.2"/><path d="M${SX + 91},350 L${SX + 89},353 M${SX + 105},350 L${SX + 107},353" ${LS(1.3)}/>` +
      // books lying on top of the case, a trailing plant
      flatBook(SX + 8, 24, 50, 10, "#8a5a7a", "#c9a050") + flatBook(SX + 12, 14, 40, 10, "#d4a843", "#f5ecd6") + vine(SX + 99, 22, 94, 1) + vine(SX + 85, 22, 50, -1) + potPlant(SX + 92, 34, .7, "#c98478");
    // the bottom shelf: two woven baskets with rope rims and hand-holes; rolled towels in one, a folded quilt in the other
    const weave = (x, top, bot, hw) => { let w = ""; for (let r = 0; top + 4 + r * 6 < bot - 3; r++) for (let c = 0; c < 6; c++) { const xx = x - hw + 3 + c * 7 + (r % 2) * 3.5; if (xx + 5 < x + hw - 2) w += `<rect x="${xx.toFixed(1)}" y="${top + 4 + r * 6}" width="5.4" height="4" rx="2" fill="${(r + c) % 2 ? "#b8864a" : "#dcb478"}"/>`; } return w; };
    const roll = (x, y, c) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${c}" ${LS(1.3)}/><path d="M${x},${y} m0,-1.4 a1.4,1.4 0 1 1 -1.4,1.4 a3,3 0 1 1 3,3 a4.6,4.6 0 1 1 -4.6,-4.6" fill="none" stroke="#3a2a1a" stroke-opacity=".35" stroke-width="1"/>`;
    s += roll(SX + 25, FL - 36, "#c98478") + roll(SX + 39, FL - 36, "#efe4cc") + roll(SX + 32, FL - 46, "#a3b58e") +
      // a folded patchwork quilt: three folded layers stacked in the basket, their rounded folds to the front
      [[FL - 50, "#efe4cc", "#c98478"], [FL - 43, "#7d97b5", "#efe4cc"], [FL - 36, "#c98478", "#d4a843"]].map(([y, c, d], i) =>
        `<rect x="${SX + 66 + i}" y="${y}" width="${36 - i * 2}" height="7.4" rx="3.7" fill="${c}" ${LS(1.2)}/>` +
        (i === 0 ? [0, 1, 2, 3].map((k) => `<rect x="${SX + 71 + k * 7.4}" y="${y + 1.8}" width="3.6" height="3.6" fill="${k % 2 ? "#7d8f55" : d}"/>`).join("")
          : `<path d="M${SX + 70 + i},${y + 3.7} H${SX + 98 - i}" stroke="${d}" stroke-width="1" stroke-dasharray="2 1.6"/>`)).join("") +
      [SX + 34, SX + 84].map((x) => `<path d="M${x - 22},${FL - 4} L${x - 20},${FL - 30} H${x + 20} L${x + 22},${FL - 4}Z" fill="#c99a5e" ${LS(1.6)}/>` + weave(x, FL - 30, FL - 4, 21) +
        `<rect x="${x - 22}" y="${FL - 33}" width="44" height="6" rx="3" fill="#dcb478" ${LS(1.4)}/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${x - 19 + i * 5.2},${FL - 32} l2.4,4" stroke="#a8834f" stroke-width="1.1"/>`).join("") +
        `<rect x="${x - 6}" y="${FL - 25}" width="12" height="5" rx="2.5" fill="#4a3020" ${LS(1.1)}/><path d="M${x + 20},${FL - 30} L${x + 22},${FL - 4} H${x + 15} L${x + 14},${FL - 30}Z" ${SH(.12)}/>`).join("") +
      `<path d="M${SX - 2},${FL + 4} H${SX + SW + 4} V${FL + 10} H${SX - 2}Z" ${SH(.16)}/>`;

    // ---- the rug, then the floor lamp and the armchair with the reading buddy ----
    s += `<g data-slot="rug" data-hop="rug">${rug2(rg.id, 214, 488, 170, 38)}</g>`;
    const LX = 172;
    s += `<g data-slot="lamp" data-hop="lamp"><path d="M${LX},${FL - 20} V262" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${LX},${FL - 22} V264" stroke="#c9a050" stroke-width="2.2"/>` +
      `<g class="${anim(api, "bn-chain")}"><path d="M${LX + 14},258 V280" stroke="${INK}" stroke-width="1.4"/><circle cx="${LX + 14}" cy="283" r="3.4" fill="#c9a050" ${LS(1.3)}/></g>` +
      `<path d="M${LX - 30},262 L${LX + 30},262 L${LX + 60},330 L${LX - 40},330Z" fill="#fff3d6" opacity=".18"/>` + refine(shade(la.id, LX, 262, .8)) + `</g>`;
    const fab = `url(#${pF})`, CX = 222;
    s += `<ellipse cx="${CX}" cy="${FL + 26}" rx="88" ry="9" ${SH(.16)}/><g data-slot="chair" data-hop="chair">` +
      [CX - 66, CX - 52, CX + 52, CX + 66].map((x) => `<path d="M${x - 4},${FL + 6} H${x + 4} L${x + 3},${FL + 24} H${x - 3}Z" fill="#74482d" ${LS(1.6)}/>`).join("") +
      `<path d="M${CX - 62},360 C${CX - 68},300 ${CX - 56},270 ${CX},268 C${CX + 56},270 ${CX + 68},300 ${CX + 62},360Z" fill="${fab}" ${LS(2.2)}/>` +
      `<path d="M${CX + 10},270 C${CX + 56},272 ${CX + 68},300 ${CX + 62},360 H${CX + 30} C${CX + 34},320 ${CX + 30},290 ${CX + 10},270Z" ${SH(.12)}/>` +
      `<path d="M${CX - 48},356 C${CX - 52},312 ${CX - 42},290 ${CX},288 C${CX + 42},290 ${CX + 52},312 ${CX + 48},356" fill="none" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="1.8"/>` +
      `<path d="M${CX - 72},${FL + 8} V376 C${CX - 72},362 ${CX - 62},356 ${CX - 50},356 H${CX + 50} C${CX + 62},356 ${CX + 72},362 ${CX + 72},376 V${FL + 8}Z" fill="${fab}" ${LS(2.2)}/>` +
      `<path d="M${CX - 52},380 C${CX - 52},368 ${CX - 44},364 ${CX - 34},364 H${CX + 34} C${CX + 44},364 ${CX + 52},368 ${CX + 52},380Z" fill="${fa.arm}" ${LS(1.8)}/>` +
      `<path d="M${CX - 86},${FL + 6} V350 C${CX - 86},332 ${CX - 56},332 ${CX - 56},350 V${FL + 6}Z" fill="${fab}" ${LS(2.2)}/><path d="M${CX + 56},${FL + 6} V350 C${CX + 56},332 ${CX + 86},332 ${CX + 86},350 V${FL + 6}Z" fill="${fab}" ${LS(2.2)}/>` +
      `<path d="M${CX + 56},350 C${CX + 56},336 ${CX + 72},334 ${CX + 80},340 V${FL + 6} H${CX + 56}Z" ${SH(.14)}/><path d="M${CX - 84},350 C${CX - 84},338 ${CX - 76},334 ${CX - 70},336" fill="none" stroke="#fff3d6" stroke-opacity=".5" stroke-width="2.4"/>` +
      `<ellipse cx="${CX - 71}" cy="346" rx="15" ry="7" fill="${fa.arm}" ${LS(1.8)}/><ellipse cx="${CX + 71}" cy="346" rx="15" ry="7" fill="${fa.arm}" ${LS(1.8)}/>` +
      `<path d="M${CX - 52},396 H${CX + 52}" stroke="#3a2a1a" stroke-opacity=".2" stroke-width="1.8"/></g>`;
    // an open book left face-down over the chair arm, tented: two covers falling from the spine, their page blocks showing
    // underneath, a gold title stamp on each cover, a ribbon bookmark hanging down the arm
    { const ax = CX - 71, ay = 333.5;
      s += 
        `<path d="M${ax - 1},${ay + 3} L${ax - 21},${ay + 13} L${ax - 21},${ay + 16} L${ax - 1},${ay + 7}Z M${ax + 1},${ay + 3} L${ax + 21},${ay + 13} L${ax + 21},${ay + 16} L${ax + 1},${ay + 7}Z" fill="#efe4cc" ${LS(1.2)}/>` +
        `<path d="M${ax - 4},${ay + 6.6} L${ax - 18},${ay + 13.6} M${ax + 4},${ay + 6.6} L${ax + 18},${ay + 13.6}" stroke="#c9b99a" stroke-width=".8"/>` +
        `<path d="M${ax},${ay} L${ax - 23},${ay + 11} L${ax - 22},${ay + 14} L${ax},${ay + 3.4} L${ax + 22},${ay + 14} L${ax + 23},${ay + 11}Z" fill="#4f6688" ${LS(1.6)}/>` +
        `<path d="M${ax - 2},${ay + 1} L${ax + 2},${ay + 1}" stroke="#d4a843" stroke-width="1.6"/><path d="M${ax - 15},${ay + 8} l6,-3 M${ax + 9},${ay + 5} l6,3" stroke="#d4a843" stroke-width="1.6" stroke-linecap="round"/>` +
        `<g class="${anim(api, "bn-ribbon")}"><path d="M${ax + 1},${ay + 5} C${ax + 3},${ay + 12} ${ax + 1},${ay + 20} ${ax + 3},${ay + 26} L${ax + 5.4},${ay + 23} L${ax + 7},${ay + 27} C${ax + 5},${ay + 20} ${ax + 7},${ay + 12} ${ax + 4},${ay + 5}Z" fill="#b85a4a" ${LS(1.1)}/></g>`; }
    // the reading buddy curled in the chair with an open book
    s += `<g data-slot="plush" data-say="buddy"><g data-hop="plush"><g class="${anim(api, "bn-breathe")}"><svg x="${CX - 50}" y="276" width="100" height="115" viewBox="-34 -50 268 306" overflow="visible">@@PLUSH@@</svg></g></g></g>`;
    s += `<g transform="translate(${CX - 2} 368) scale(.66) translate(-196 -466)"><path d="M160,456 C174,448 186,450 196,456 C206,450 218,448 232,456 V474 C218,468 206,470 196,476 C186,470 174,468 160,474Z" fill="#f5ecd6" ${LS(2.4)}/>` +
      `<path d="M196,456 V476" ${LS(2)}/><path d="M168,462 C176,458 184,458 190,461 M202,461 C208,458 216,458 224,462" fill="none" stroke="#b8a690" stroke-width="2"/>` +
      `<g class="${anim(api, "bn-ribbon")}"><path d="M211,472 V492 L207,488 L203,493 V471" fill="#b85a4a" ${LS(1.8)}/></g></g>`;

    // ---- the side table: the cup and the puzzle (Comfy Clues' crossword by default) ----
    const TX = 336, TY = 438;
    s += `<ellipse cx="${TX}" cy="${TY + 64}" rx="40" ry="7" ${SH(.16)}/><path d="M${TX - 26},${TY + 6} L${TX - 30},${TY + 62} M${TX + 26},${TY + 6} L${TX + 30},${TY + 62} M${TX},${TY + 8} V${TY + 64}" ${LS(2.2)}/>` +
      `<path d="M${TX - 26},${TY + 6} L${TX - 30},${TY + 62} M${TX + 26},${TY + 6} L${TX + 30},${TY + 62} M${TX},${TY + 8} V${TY + 64}" stroke="#8a5a3a" stroke-width="2.4"/><path d="M${TX - 28},${TY + 40} H${TX + 28}" stroke="#8a5a3a" stroke-width="3"/>` +
      `<ellipse cx="${TX}" cy="${TY + 4}" rx="44" ry="10" fill="#8a5a3a" ${LS(2)}/><ellipse cx="${TX}" cy="${TY}" rx="44" ry="10" fill="#a8743f" ${LS(2)}/><path d="M${TX - 36},${TY - 2} C${TX - 20},${TY - 7} ${TX + 10},${TY - 7} ${TX + 30},${TY - 3}" fill="none" stroke="#c48e58" stroke-width="1.8"/>`;
    s += `<g data-slot="puzzle" data-hop="puzzle"><g transform="translate(${TX - 38} ${TY - 22}) rotate(-8 18 17) scale(.8)">${refine(puzzleArt(pz.id))}</g>` +
      `<g transform="translate(${TX - 40} ${TY + 9}) rotate(-12)"><rect x="0" y="-1.8" width="18" height="3.6" fill="#d4a843" ${LS(1.1)}/><path d="M0,-1.8 H-2.4 C-3.6,-1.8 -3.6,1.8 -2.4,1.8 H0Z" fill="#d9a0a0" ${LS(1)}/><rect x="-.6" y="-1.8" width="1.6" height="3.6" fill="#b9c0c6"/>` +
      `<path d="M18,-1.8 L23,0 L18,1.8Z" fill="#e8cfae" ${LS(1)}/><path d="M21.4,-.6 L23,0 L21.4,.6Z" fill="${INK}"/><path d="M2,-.4 H16" stroke="#e8c870" stroke-width=".8"/></g></g>`;
    s += `<g data-slot="cup" data-hop="cup">${refine(cup(cu.id, TX + 16, TY + 2, .9, api))}</g>`;

    // ---- things on the floor: slippers, a crate of books, the book stack in front, a big plant cropped at the corner ----
    { const kx = 172, ky = FL + 72, ball = (bx, by, r, c, d) => `<circle cx="${bx}" cy="${by}" r="${r}" fill="${c}" ${LS(1.4)}/>` +
        `<path d="M${bx - r * .8},${by - r * .3} C${bx - r * .2},${by - r * .9} ${bx + r * .5},${by - r * .6} ${bx + r * .8},${by + r * .2} M${bx - r * .7},${by + r * .3} C${bx - r * .1},${by - r * .4} ${bx + r * .4},${by - r * .1} ${bx + r * .6},${by + r * .6} M${bx - r * .3},${by - r * .9} C${bx - r * .6},${by - r * .2} ${bx - r * .3},${by + r * .5} ${bx + r * .2},${by + r * .9}" fill="none" stroke="${d}" stroke-width="1"/>`;
      s += `<ellipse cx="${kx}" cy="${ky + 2}" rx="30" ry="5" ${SH(.16)}/>` +
        `<path d="M${kx + 20},${ky - 2} C${kx + 30},${ky + 2} ${kx + 26},${ky + 8} ${kx + 38},${ky + 6} C${kx + 44},${ky + 5} ${kx + 44},${ky + 1} ${kx + 40},${ky}" fill="none" stroke="#b85a4a" stroke-width="1.4"/>` +
        `<path d="M${kx - 8},${ky - 26} L${kx + 22},${ky - 44} M${kx - 2},${ky - 24} L${kx + 28},${ky - 38}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${kx - 8},${ky - 26} L${kx + 22},${ky - 44} M${kx - 2},${ky - 24} L${kx + 28},${ky - 38}" stroke="#c9a568" stroke-width="1.4" stroke-linecap="round"/>` +
        `<circle cx="${kx + 23}" cy="${ky - 44.6}" r="2.4" fill="#b85a4a" ${LS(1)}/><circle cx="${kx + 29}" cy="${ky - 38.6}" r="2.4" fill="#b85a4a" ${LS(1)}/>` +
        ball(kx - 9, ky - 31, 9, "#b85a4a", "#8a3a2e") + ball(kx + 8, ky - 29, 8, "#a3b58e", "#6e8a52") +
        `<path d="M${kx - 25},${ky - 22} L${kx - 21},${ky} H${kx + 21} L${kx + 25},${ky - 22}Z" fill="#c99a5e" ${LS(1.6)}/>`;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const xx = kx - 22 + c * 6.8 + (r % 2) * 3.4 + r; if (xx + 5 < kx + 22 - r) s += `<rect x="${xx.toFixed(1)}" y="${ky - 18 + r * 6}" width="5" height="4" rx="2" fill="${(r + c) % 2 ? "#b8864a" : "#dcb478"}"/>`; }
      s += `<rect x="${kx - 27}" y="${ky - 25}" width="54" height="5" rx="2.5" fill="#dcb478" ${LS(1.4)}/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${kx - 24 + i * 5},${ky - 24} l2.2,3.4" stroke="#a8834f" stroke-width="1"/>`).join("") +
        `<path d="M${kx + 21},${ky - 20} L${kx + 25},${ky - 22} L${kx + 21},${ky}Z" ${SH(.14)}/>`;
      s += `<path d="M${kx - 18},${ky - 24} H${kx - 4} L${kx - 5},${ky - 6} C${kx - 8},${ky - 8} ${kx - 13},${ky - 5} ${kx - 17},${ky - 7}Z" fill="#d4a843" ${LS(1.3)}/>` +
        [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<path d="M${kx - 16 + c * 4},${ky - 20 + r * 4} l1.6,2.4 l1.6,-2.4" fill="none" stroke="#a8823a" stroke-width=".9"/>`).join("")).join("") +
        [0, 1, 2, 3].map((c) => `<path d="M${kx - 16 + c * 3.6},${ky - 6.6} v3" stroke="#d4a843" stroke-width="1.4" stroke-linecap="round"/>`).join("");
    }
    s += `<path d="M12,${FL + 42} H78 V${FL + 46} H12Z" ${SH(.16)}/>` +
      [0, 1, 2, 3, 4].map((i) => upBook(16 + i * 12, FL + 10, 10, 14 + [6, 10, 4, 12, 8][i], ["#7d8f55", "#b8643e", "#4f6688", "#d4a843", "#8a5a7a"][i], i === 3 ? "#8a5a3a" : "#d4a843")).join("") +
      // the crate: three pine slats with gaps and grain, corner posts, nail heads, a stencilled BOOKS, rope handles knotted
      // through the end posts
      [0, 1, 2].map((r) => { const y = FL + 8 + r * 11.6; return `<rect x="12" y="${y}" width="66" height="10.4" fill="${["#c9a274", "#bf966a", "#c49c6e"][r]}" ${LS(1.6)}/>` +
        `<path d="M16,${y + 3} C30,${y + 1.6} 44,${y + 4.4} 58,${y + 2.6} C64,${y + 2} 70,${y + 3.4} 74,${y + 3} M18,${y + 7} C28,${y + 6} 40,${y + 8} 52,${y + 6.6} M56,${y + 7.6} c3,-1.6 7,-1.6 9,0 c-2,1.4 -6,1.4 -9,0Z" fill="none" stroke="#8a6a44" stroke-opacity=".55" stroke-width=".8"/>` +
        `<path d="M12,${y + 10.4} H78" stroke="#5a4030" stroke-opacity=".45" stroke-width="1.2"/>`; }).join("") +
      [12, 72].map((x) => `<rect x="${x}" y="${FL + 7}" width="6" height="36" fill="#a8835a" ${LS(1.5)}/><path d="M${x + 3},${FL + 9} V${FL + 41}" stroke="#8a6a44" stroke-opacity=".5" stroke-width=".8"/>` +
        [FL + 12, FL + 24, FL + 36].map((y) => `<circle cx="${x + 3}" cy="${y}" r="1.1" fill="#4a3a2e"/>`).join("")).join("") +
      `<text x="45" y="${FL + 29.4}" text-anchor="middle" font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="900" font-size="9" letter-spacing="1.2" fill="#5a4030" opacity=".55">BOOKS</text>` +
      `<path d="M28,${FL + 30.6} h2 M60,${FL + 30.6} h2" stroke="#5a4030" stroke-opacity=".4" stroke-width="1"/>` +
      [[12, -1], [78, 1]].map(([x, d]) => `<path d="M${x},${FL + 18} C${x + d * 9},${FL + 17} ${x + d * 9},${FL + 31} ${x},${FL + 30}" fill="none" stroke="${INK}" stroke-width="4.2"/><path d="M${x},${FL + 18} C${x + d * 9},${FL + 17} ${x + d * 9},${FL + 31} ${x},${FL + 30}" fill="none" stroke="#d9c08a" stroke-width="2.4" stroke-dasharray="2 1.2"/>` +
        `<circle cx="${x + d * 1.4}" cy="${FL + 18}" r="1.9" fill="#d9c08a" ${LS(1)}/><circle cx="${x + d * 1.4}" cy="${FL + 30}" r="1.9" fill="#d9c08a" ${LS(1)}/>`).join("") +
      `<path d="M71,${FL + 8} H78 V${FL + 42} H71Z" ${SH(.12)}/>`;
    s += `<ellipse cx="62" cy="592" rx="58" ry="7" ${SH(.16)}/><g data-slot="stack" data-hop="stack">${refine(stack(st.id, 62, 592))}</g>`;
    s += `<g transform="translate(372 604)">` + [[-6, -150, -100, 2.6], [-26, -140, -125, 2.4], [8, -138, -75, 2.3], [-44, -116, -150, 2.3], [-20, -112, -112, 2.6],
      [4, -110, -88, 2.4], [-52, -86, -168, 2.0], [-34, -92, -138, 2.2], [14, -96, -62, 2.0], [-12, -88, -100, 2.2]].map(([x, y, a, k], i) => { const px = -9 + (i % 3 - 1) * 5, py = -46; return `<path d="M${px},${py} Q${(px + x) / 2 + 0},${(py + y + 40) / 2 + 6} ${x},${y + 40}" fill="none" stroke="#4a6a3a" stroke-width="2"/>` +
      `<g transform="translate(${x} ${y + 40}) rotate(${a})"><path d="M0,0 C${4 * k},${-7 * k} ${12 * k},${-7 * k} ${17 * k},0 C${12 * k},${6 * k} ${4 * k},${6 * k} 0,0Z" fill="${["#4f7a45", "#5d8a50", "#6e9a52"][i % 3]}" ${LS(1.4)}/>` +
      `<path d="M${1 * k},0 Q${8 * k},${-.8 * k} ${16 * k},0" fill="none" stroke="#3e6238" stroke-width="1.1"/>` +
      [4, 7.5, 11].map((v) => `<path d="M${v * k},${-.3 * k} l${2.4 * k},${-3.4 * k} M${v * k},${-.1 * k} l${2.4 * k},${3.2 * k}" stroke="#3e6238" stroke-opacity=".7" stroke-width=".8"/>`).join("") +
      `<path d="M${3 * k},${-2.6 * k} C${7 * k},${-4.4 * k} ${11 * k},${-4.4 * k} ${14 * k},${-2.4 * k}" fill="none" stroke="#a3c07e" stroke-opacity=".45" stroke-width="1"/></g>`; }).join("") +
      `<path d="M-34,0 L-30,-40 H6 L10,0Z" fill="#b87048" ${LS(2)}/><path d="M-36,-44 H12 V-36 H-36Z" fill="#a8603e" ${LS(1.6)}/><path d="M-30,-30 H4" stroke="#9e5232" stroke-width="1.6"/></g>`;
    return s.replace("@@PLUSH@@", plushSvg(api, pl.id));
  }
  // the bookshelf (refined): a deep case, its left side lit, the back dim, planks with front edges
  function shelf2(o, SX, SW, top, bottom) {
    const planks = [112, 192, 272, 352];
    let f = `<path d="M${SX - 10},${top + 6} L${SX},${top} V${bottom} L${SX - 10},${bottom + 4}Z" fill="${o.light}" ${LS(2)}/>` +
      `<rect x="${SX}" y="${top}" width="${SW}" height="${bottom - top}" fill="${o.wood}" ${LS(2.2)}/><rect x="${SX + 6}" y="${top + 8}" width="${SW - 12}" height="${bottom - top - 14}" fill="${o.back}"/>` +
      `<rect x="${SX + 6}" y="${top + 8}" width="${SW - 12}" height="${bottom - top - 14}" ${SH(.14)}/>`;
    planks.forEach((y) => { f += `<rect x="${SX + 4}" y="${y}" width="${SW - 8}" height="7" fill="${o.plank}" ${LS(1.6)}/><rect x="${SX + 6}" y="${y + 7}" width="${SW - 12}" height="4" ${SH(.16)}/>`; });
    const mx = SX + SW / 2;
    // crown: a carved cornice and a scalloped frieze hung inside the top of the case (the old crest rose behind the beam
    // and the things on top and was never seen), with carved scrolls and a rosette in the middle
    if (o.top === "crown") { const L = SX + 6, Rr = SX + SW - 6, n = 6, sw = (Rr - L) / n; let hem = `M${L},${top + 8} H${Rr} V${top + 14}`;
      for (let i = n; i > 0; i--) hem += ` Q${f1(L + (i - .5) * sw)},${top + 22} ${f1(L + (i - 1) * sw)},${top + 14}`;
      f += `<path d="${hem}Z" fill="${o.wood}" ${LS(1.6)}/>` + Array.from({ length: n }, (_, i) => `<path d="M${f1(L + (i + .2) * sw)},${top + 15} C${f1(L + (i + .3) * sw)},${top + 11} ${f1(L + (i + .7) * sw)},${top + 11} ${f1(L + (i + .8) * sw)},${top + 15}" fill="none" stroke="${o.carve}" stroke-width="1.3" stroke-linecap="round"/>`).join("") +
        `<circle cx="${mx}" cy="${top + 13}" r="4.2" fill="${o.carve}" ${LS(1.3)}/><circle cx="${mx}" cy="${top + 13}" r="1.6" fill="${o.wood}"/>` +
        `<rect x="${SX - 7}" y="${top - 6}" width="${SW + 14}" height="8" rx="2" fill="${o.wood}" ${LS(1.8)}/><path d="M${SX - 4},${top - 3} H${SX + SW + 4}" stroke="${o.carve}" stroke-width="1.4" stroke-linecap="round"/>` +
        Array.from({ length: 12 }, (_, i) => `<rect x="${f1(SX - 3 + i * (SW + 6) / 12)}" y="${top + 2}" width="${f1((SW + 6) / 24)}" height="3" fill="${o.wood}" ${LS(.9)}/>`).join(""); }
    // grain (the plain cases): wavy lines down the posts and the side, a knot or two, a line along each plank
    if (o.grain) { const gl = (x0, y0, y1, w) => `<path d="M${x0},${y0} C${x0 + w},${y0 + (y1 - y0) * .3} ${x0 - w},${y0 + (y1 - y0) * .6} ${x0},${y1}" fill="none" stroke="${o.grain}" stroke-width="1.5" stroke-linecap="round"/>`;
      f += gl(SX - 7, top + 10, bottom - 30, 2) + gl(SX - 3, top + 40, bottom - 8, 1.6) + gl(SX + 1.6, top + 60, bottom - 40, 1.2) + gl(SX + SW - 1.6, top + 14, top + 160, 1.2) + gl(SX + 3, top + 6, top + 120, 1.4) + gl(SX + 3, top + 170, bottom - 8, 1.4) + gl(SX + SW - 3, top + 30, top + 200, 1.4) + gl(SX + SW - 3, top + 240, bottom - 10, 1.2) +
        planks.map((y) => `<path d="M${SX + 10},${y + 3.4} C${SX + 30},${y + 2.4} ${SX + 50},${y + 4.4} ${SX + SW - 12},${y + 3.2}" fill="none" stroke="${o.grain}" stroke-width=".9" opacity=".8"/>`).join("") +
        (o.knots ? `<ellipse cx="${SX - 5}" cy="${top + 150}" rx="1.8" ry="3.2" fill="none" stroke="${o.grain}" stroke-width="1.1"/><ellipse cx="${SX + SW - 3}" cy="${top + 218}" rx="1.4" ry="2.8" fill="none" stroke="${o.grain}" stroke-width="1.1"/>` +
          `<path d="M${SX + 40},${232} l6,-1 M${SX + 70},${314} l5,1" stroke="${o.grain}" stroke-width="1" stroke-linecap="round"/>` : ""); }
    if (o.top === "scallop") { f += `<rect x="${SX - 3}" y="${top - 6}" width="${SW + 6}" height="9" fill="${o.wood}" ${LS(1.8)}/>`; for (let i = 0; i < 8; i++) f += `<path d="M${SX + 6 + i * (SW - 12) / 8},${top + 8} a${(SW - 12) / 16},${(SW - 12) / 16} 0 0 0 ${(SW - 12) / 8},0Z" fill="${o.wood}" stroke="${o.carve}" stroke-width="1.2"/>`; }
    return f;
  }
  // a book standing on the shelf: a spine with a rounded head cap, raised bands, a title label with lettering marks, a light
  // edge and a shaded edge; every third book gets a gilt ornament instead of the label so the rows aren't all alike
  const upBook2 = (x, base, w, h, c, band) => { const v = Math.round(x) % 3, t = base - h;
    return `<path d="M${x},${base} V${t + 2} Q${x + w / 2},${t - 1.4} ${x + w},${t + 2} V${base}Z" fill="${c}" ${LS(1.3)}/>` +
      `<rect x="${x + 1.2}" y="${t + 3}" width="1.6" height="${h - 5}" fill="#fff6e0" opacity=".22"/><rect x="${x + w - 3}" y="${t + 2}" width="2.4" height="${h - 3}" fill="#3a2a1a" opacity=".16"/>` +
      `<path d="M${x + 1},${t + 5} H${x + w - 1} M${x + 1},${t + 7.6} H${x + w - 1} M${x + 1},${base - 5} H${x + w - 1}" stroke="${band}" stroke-width="1.2" opacity=".9"/>` +
      (v === 1 ? `<path d="M${x + w / 2},${t + h * .36} l${w * .26},${h * .08} l${-w * .26},${h * .08} l${-w * .26},${-h * .08}Z" fill="${band}" opacity=".9"/><circle cx="${x + w / 2}" cy="${t + h * .44}" r=".9" fill="${c}"/>`
        : `<rect x="${x + 2.2}" y="${t + h * .3}" width="${w - 4.4}" height="${Math.min(12, h * .26)}" rx="1" fill="#efe4cc" opacity=".92"/>` +
          `<path d="M${x + 3.6},${t + h * .3 + 3} H${x + w - 3.6} M${x + 4.4},${t + h * .3 + 6} H${x + w - 4.4}" stroke="#7a4e32" stroke-opacity=".55" stroke-width=".9"/>`); };
  // rugs (refined): a kilim first, then the shared rugs recoloured
  // every rug pick is the shared rug kit (REFINED.md "Rugs"): a woven rug lying flat in the room's perspective with border,
  // motifs, fringe on both ends, weave and its own shadow; the braided one is the kit's round rag rug. rx/ry are the old
  // half-width and half-height; tile = true draws it top-down for the picker.
  const RUGK = (P) => ({
    kilim: { style: "kilim", n: 3, pal: { b: "#7e4a38", g: "#e0d2b0", f: "#a65e48", m: "#c4a066", a: "#4f5f82", e: "#e6d8b8", fr: "#e0d2b0" } },
    persian: { style: "persian", motif: "lobed", pal: P.navy },
    mossrug: { style: "runner", pal: P.sage },
    scallop: { style: "kilim", n: 5, bw: 20, pal: P.wheat },
  });
  // Starry Night: its own rug, not a medallion. A deep night field strewn with gold and cream stars, a little dotted
  // constellation, a crescent moon in the middle, a border of twinkles; the kit's fringe, weave and shadow. wf/wn/h as the
  // kit (far width, near width, height on screen), depth the plan depth, bw the border in plan px.
  function starRug(cx, cy, wf, wn, h, depth, bw) {
    const c = { b: "#3f4c6a", g: "#b8924e", f: "#2b3756", m: "#d8b45a", e: "#e8dcb8", fr: "#e0d2b0" };
    const n = (v) => (+v).toFixed(1), W2 = (wf + wn) / 4, D2 = depth / 2;
    const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return n(cx + u * hw) + "," + n(cy - h / 2 + t * h); };
    const poly = (pts) => "M" + pts.map(([u, v]) => P(u, v)).join(" L") + "Z";
    const quad = (u0, v0, u1, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    const U = (px) => px / W2, V = (px) => px / D2;
    // a star of p points (plan radius r) at plan-unit (u, v)
    const st = (u, v, r, fill, p = 5, inner = .45) => { const pts = []; for (let i = 0; i < p * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / p, q = i % 2 ? r * inner : r; pts.push([u + U(q * Math.cos(a)), v + V(q * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
    const dot = (u, v, r, fill) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pts.push([u + U(r * Math.cos(a)), v + V(r * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
    let s = R.refined.contactShadow({ cx, cy: cy + h / 2 + 1, rx: wn / 2 * .96, ry: 3.4, opacity: .16 });
    const fr = (v, dir) => { let g = ""; for (let i = 0; i <= 18; i++) { const p = P(-.92 + i * 1.84 / 18, v).split(",").map(Number);
      g += `<path d="M${n(p[0])},${n(p[1])} l${i % 2 ? .6 : -.6},${dir > 0 ? 6 : -3.2}" stroke="${c.fr}" stroke-width="1.5" stroke-linecap="round"/>`; } return g; };
    s += fr(-1, -1) + fr(1, 1) + `<path d="${quad(-1, -1, 1, 1)}" fill="${c.b}"/>`;
    const bU = U(bw), bV = V(bw), gU = U(3), gV = V(3);
    // the border: four-point twinkles with cream dots between
    for (let i = 0; i < 15; i++) { const u = -1 + bU / 2 + (2 - bU) * (i + .5) / 15; [-1 + bV / 2, 1 - bV / 2].forEach((v) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
    for (let i = 0; i < 5; i++) { const v = -1 + bV + (2 - 2 * bV) * (i + .5) / 5; [-1 + bU / 2, 1 - bU / 2].forEach((u) => { s += i % 2 ? dot(u, v, 1.8, c.e) : st(u, v, 4.6, c.m, 4, .32); }); }
    s += `<path d="${quad(-1 + bU, -1 + bV, 1 - bU, 1 - bV)}" fill="${c.g}"/><path d="${quad(-1 + bU + gU, -1 + bV + gV, 1 - bU - gU, 1 - bV - gV)}" fill="${c.f}"/>`;
    const fu = 1 - bU - gU, fv = 1 - bV - gV;
    // the star field: gold and cream stars of three sizes and tiny dots, kept off the moon in the middle
    [[-.86, -.62, 7, 1], [-.62, .5, 5, 0], [-.7, -.05, 3.4, 0], [-.42, -.7, 4, 0], [-.3, .66, 6.5, 1], [-.2, -.35, 3, 0], [.22, .62, 4, 0], [.3, -.66, 6.5, 1],
      [.56, .3, 3.4, 0], [.62, -.4, 4.4, 0], [.74, .62, 7, 1], [.88, -.06, 3.6, 0], [-.9, .74, 3, 0], [.92, -.74, 3.4, 0]]
      .forEach(([u, v, r, gold]) => { s += st(u * fu, v * fv, r, gold ? c.m : c.e); });
    [[-.76, .26], [-.5, -.22], [-.12, .78], [.06, -.8], [.06, -.5], [.56, .74], [.8, .3], [-.36, .1], [-.94, -.3], [.66, -.84]]
      .forEach(([u, v]) => { s += dot(u * fu, v * fv, 1.3, c.e); });
    // a little constellation: four stars joined by a dotted line
    const con = [[.44, -.42], [.58, -.66], [.76, -.5], [.66, -.22]].map(([u, v]) => [u * fu, v * fv]);
    s += `<path d="M${con.map(([u, v]) => P(u, v)).join(" L")}" fill="none" stroke="${c.e}" stroke-width="1" stroke-dasharray="2 2.4" opacity=".7"/>` + con.map(([u, v]) => st(u, v, 3.2, c.e, 4, .35)).join("");
    // the crescent moon, gold with a cream inner edge, and a small star tucked in its curve
    // (a little right of the middle, clear of the yarn basket that stands on the rug in the room)
    const mu = .24 * fu, mv = .2 * fv;
    const moon = (rO, rI, off, fill) => { const pts = []; for (let k = 0; k <= 24; k++) { const a = Math.PI / 2 + k / 24 * Math.PI; pts.push([mu + U(rO * Math.cos(a)), mv + V(rO * Math.sin(a))]); }
      for (let k = 24; k >= 0; k--) { const a = Math.PI / 2 + k / 24 * Math.PI; pts.push([mu + U(off + rI * .55 * Math.cos(a)), mv + V(rI * Math.sin(a))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
    s += moon(31, 30, 3, c.e) + moon(28, 27.5, 4.6, c.m) + st(mu + U(14), mv, 7, c.e) + st(mu + U(14), mv, 3.4, c.m);
    for (let k = 1; k < 14; k++) { const v = -1 + k * 2 / 14; s += `<path d="M${P(-1, v)} L${P(1, v)}" stroke="#3a2a1a" stroke-width=".9" opacity=".07"/>`; }
    return s + `<path d="${quad(-1, -1, 1, -.2)}" fill="#3a2a1a" opacity=".05"/><path d="${quad(-1, -1, 1, 1)}" fill="none" ${S(1.6)}/>`;
  }
  // the Indigo Medallion's field (it was one medallion in a big empty field): a ring of little four-petal flowers and
  // pairs of small diamonds round the medallion, woven in the rug's own colours, in the kit's perspective
  function fieldFlowers(o, c) {
    const W2 = (o.wFar + o.wNear) / 4, D2 = o.depth / 2, n = (v) => (+v).toFixed(1);
    const P = (u, v) => { const t = (v + 1) / 2, hw = (o.wFar + (o.wNear - o.wFar) * t) / 2; return n(o.cx + u * hw) + "," + n(o.cy - o.h / 2 + t * o.h); };
    const dia = (u, v, r, fill) => `<path d="M${P(u, v - r / D2)} L${P(u + r / W2, v)} L${P(u, v + r / D2)} L${P(u - r / W2, v)}Z" fill="${fill}"/>`;
    const flw = (u, v) => dia(u + 5 / W2, v, 4.2, c.m) + dia(u - 5 / W2, v, 4.2, c.m) + dia(u, v + 5 / D2, 4.2, c.m) + dia(u, v - 5 / D2, 4.2, c.m) + dia(u, v, 2.6, c.e);
    let s = ""; [[-.32, -.5], [.32, -.5], [-.32, .5], [.32, .5], [-.62, -.62], [.62, -.62], [-.62, .62], [.62, .62], [-.42, 0], [.42, 0]].forEach(([u, v]) => { s += flw(u, v); });
    [[-.2, -.68], [.2, -.68], [-.2, .68], [.2, .68], [-.86, -.3], [.86, -.3], [-.86, .3], [.86, .3]].forEach(([u, v]) => { s += dia(u, v, 3.6, c.e); });
    return s;
  }
  function rug2(id, cx, cy, rx, ry, tile) {
    if (id === "night") return tile ? starRug(cx, cy, rx * 1.9, rx * 1.9, rx * 1.26, rx * 1.26, 14) : starRug(cx, cy, rx * 2, rx * 2 + 28, ry * 2, rx, 14);
    const K = R.refined, k = RUGK(K.P.rugs)[id];
    if (!k) return K.rug({ style: "braided", cx, cy, rx: tile ? rx * .62 : rx * .86, ry: tile ? rx * .5 : ry * 1.05, n: tile ? 7 : 9 });
    const geo = tile ? { cx, cy, wNear: rx * 1.9, wFar: rx * 1.9, h: rx * 1.26, depth: rx * 1.26, bw: 14 } : { cx, cy, wFar: rx * 2, wNear: rx * 2 + 28, h: ry * 2, depth: rx * 2 * .5, bw: 14 };
    return K.rug(Object.assign({}, geo, k)) + (id === "persian" ? fieldFlowers(geo, k.pal) : "");
  }
  const STYLE2 = `<style>.rm-anim.bq-stir{animation:bq-stir 7s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}` +
    `.rm-anim.bq-stir2{animation:bq-stir 8s ease-in-out -3s infinite;transform-box:fill-box;transform-origin:50% 0}` +
    `@keyframes bq-stir{0%,100%{transform:skewX(0)}50%{transform:skewX(1.2deg)}}</style>`;

  // ---------- the activity: make your own cup of tea (Jaime: "pick your tea... very nice tea tints that actually look like
  // meaningful teas... add cream if you want to, or sugar... lemon and mint... pick your teacup"). The finished cup sits on
  // the side table: it becomes the Cup slot's "My Own Tea" pick, drawn from the hidden tea picks below. ----------
  const TEAS = [
    { id: "breakfast", name: "English Breakfast", tint: "#8a4526", note: "Strong and malty. A proper cuppa." },
    { id: "earl", name: "Earl Grey", tint: "#a0602f", note: "A little bergamot, a little fancy." },
    { id: "green", name: "Green Tea", tint: "#c3c064", note: "Fresh and grassy, like a spring morning." },
    { id: "jasmine", name: "Jasmine", tint: "#e3d27e", note: "It smells like a garden at night." },
    { id: "oolong", name: "Oolong", tint: "#c98a44", note: "Toasty and golden. Lovely." },
    { id: "rooibos", name: "Rooibos", tint: "#b9482b", note: "Sweet, red and cosy. No caffeine at all." },
    { id: "chamomile", name: "Chamomile", tint: "#eec04f", note: "Sleepy-time tea. Perfect for a long book." },
    { id: "matcha", name: "Matcha", tint: "#86b85a", note: "Whisked until it's frothy." },
  ];
  const TEACUPS = [
    { id: "rosy", name: "Rose Sprig", body: "#efe4cc", deco: "flowers", a: "#c98478", rim: "#c9a050" },
    { id: "gold", name: "Gold Rim", body: "#f5ecd6", deco: "gold", a: "#c9a050", rim: "#c9a050" },
    { id: "bluebell", name: "Blue Willow", body: "#f5ecd6", deco: "flowers", a: "#7d97b5", rim: "#4f6688" },
    { id: "mint", name: "Celadon", body: "#a3b58e", deco: "flowers", a: "#efe4cc", rim: "#efe4cc" },
    { id: "butter", name: "Mustard Glaze", body: "#d4a843", deco: "flowers", a: "#f5ecd6", rim: "#8a5a3a" },
    { id: "lilac", name: "Plum Stars", body: "#8a5a7a", deco: "stars", a: "#d4a843", rim: "#d4a843" },
  ];
  const YESNO = [{ id: "no", name: "No" }, { id: "yes", name: "Yes" }];
  const ADDS = [
    { id: "milk", name: "Cream" }, { id: "sugar", name: "Sugar" }, { id: "lemon", name: "Lemon" }, { id: "mint", name: "Mint" },
  ];
  // mix two #rrggbb colours: t = how much of b
  const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const teaColour = (tea, milk) => milk ? mix(tea.tint, "#f8ecd8", tea.id === "matcha" ? .4 : .5) : tea.tint;
  // the big teacup on its saucer, its foot at (0,0). t: { tea, cup, milk, sugar, lemon, mint }; full: 0..1 (the tea's level)
  function bigCup(t, uidf, full = 1) {
    const o = t.cup, clip = uidf("tc"), col = teaColour(t.tea, t.milk);
    const body = "M-56,-60 H56 C56,-24 34,0 0,0 C-34,0 -56,-24 -56,-60Z";
    let deco = "";
    if (o.deco === "hearts") deco = [[-30, -34], [0, -22], [30, -34]].map(([x, y]) => heart(x, y, 1.5, o.a)).join("");
    if (o.deco === "flowers") deco = [[-32, -36], [0, -24], [32, -36]].map(([x, y]) => `<path d="M${x - 13},${y + 4} c4,-5 9,-5 11,-1 c-4,4 -8,4 -11,1Z M${x + 13},${y + 4} c-4,-5 -9,-5 -11,-1 c4,4 8,4 11,1Z" fill="#6e9a52" opacity=".9"/>` + daisy(x, y, 1.25, o.a, "#d4a843")).join("");
    if (o.deco === "dots") deco = [[-38, -44], [-16, -32], [8, -42], [28, -28], [40, -46], [-4, -14], [-30, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${o.a}"/>`).join("");
    if (o.deco === "stars") deco = [[-32, -36, 7], [0, -22, 8], [32, -36, 7]].map(([x, y, r]) => star(x, y, r, o.a)).join("");
    if (o.deco === "gold") deco = `<path d="M-50,-40 C-30,-34 30,-34 50,-40" fill="none" stroke="${o.a}" stroke-width="3"/>` + [-34, -22, -10, 10, 22, 34].map((x) => `<path d="M${x},-36 c-3,-4 -7,-4 -9,-2 c3,3 6,3 9,2Z M${x},-36 c3,-4 7,-4 9,-2 c-3,3 -6,3 -9,2Z" fill="${o.a}"/>`).join("") +
      `<ellipse cx="0" cy="-24" rx="7" ry="8" fill="none" stroke="${o.a}" stroke-width="2.4"/><path d="M0,-28 l1.4,3 l3,.4 l-2.2,2 l.6,3 l-2.8,-1.5 l-2.8,1.5 l.6,-3 l-2.2,-2 l3,-.4Z" fill="${o.a}"/>`;
    let s = `<ellipse cx="0" cy="2" rx="86" ry="15" fill="${o.body}" ${S(2.8)}/><ellipse cx="0" cy="0" rx="50" ry="7" fill="none" stroke="${o.rim}" stroke-width="3"/><ellipse cx="0" cy="3" rx="78" ry="11.5" fill="none" stroke="${o.rim}" stroke-width="1.4" opacity=".8"/>` +
      `<path d="M48,-50 C82,-52 82,-14 42,-16" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M48,-50 C82,-52 82,-14 42,-16" fill="none" stroke="${o.body}" stroke-width="7" stroke-linecap="round"/>` +
      `<defs><clipPath id="${clip}"><path d="${body}"/></clipPath></defs><path d="${body}" fill="${o.body}"/><g clip-path="url(#${clip})">${deco}</g><path d="M-46,-50 C-46,-34 -36,-18 -24,-10" fill="none" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round" opacity=".5"/><path d="M-22,-1 C-14,3 14,3 22,-1 V2 C14,6 -14,6 -22,2Z" fill="${o.rim}" ${S(1.6)}/><path d="${body}" fill="none" ${S(2.8)}/>` +
      // the cup's inside, then the tea filling it
      `<ellipse cx="0" cy="-60" rx="56" ry="11" fill="#f3e6d2" ${S(2.6)}/>` +
      `<g class="bn-level" style="transform-origin:0 -60px;transform:scale(${full})"><ellipse cx="0" cy="-60" rx="51" ry="8.5" fill="${col}"/>`;
    if (t.tea.id === "matcha") s += `<ellipse cx="-6" cy="-61" rx="30" ry="4.5" fill="${mix(col, "#fffdf8", .35)}"/>`;
    if (t.milk) s += `<path d="M-24,-61 C-14,-66 6,-66 10,-61 C14,-56 -2,-55 -6,-59 C-9,-62 -2,-63 2,-61" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>`;
    if (t.mint) s += `<g transform="translate(18 -62) rotate(-18)"><path d="M0,0 C6,-9 18,-9 22,0 C16,5 6,5 0,0Z" fill="#6e9a52" ${S(1.8)}/><path d="M2,0 H18" stroke="#97b872" stroke-width="1.6"/></g>` +
      `<g transform="translate(14 -60) rotate(30)"><path d="M0,0 C5,-8 15,-8 18,0 C13,4 5,4 0,0Z" fill="#5d8a50" ${S(1.8)}/></g>`;
    if (t.sugar) s += `<ellipse cx="-22" cy="-59" rx="9" ry="2.2" fill="none" stroke="#fffaf0" stroke-width="1.6" opacity=".8"/>`;
    s += `</g><path d="M-56,-60 C-56,-49 56,-49 56,-60" fill="none" stroke="${o.rim}" stroke-width="3.2" opacity=".9"/><path d="M-56,-60 C-56,-49 56,-49 56,-60" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    // a lemon slice hooked on the rim
    if (t.lemon) s += `<g transform="translate(-50 -62) rotate(-20)"><circle r="15" fill="#e0c050" ${S(2.4)}/><circle r="10.5" fill="#efe0a0"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<path d="M0,0 L${(10 * Math.cos(i * Math.PI / 3)).toFixed(1)},${(10 * Math.sin(i * Math.PI / 3)).toFixed(1)}" stroke="#f5c84a" stroke-width="1.8"/>`).join("") + `</g>`;
    return s;
  }
  // the tea as it stands in the saves (the room's cup and the activity both read it)
  const teaOf = (pick) => ({ tea: pick("tea"), cup: pick("teacup"), milk: pick("milk").id === "yes", sugar: pick("sugar").id === "yes", lemon: pick("lemon").id === "yes", mint: pick("mintleaf").id === "yes" });
  const HIDDEN = [
    { id: "tea", label: "Tea", hidden: true, options: TEAS, tile: () => "" },
    { id: "teacup", label: "Teacup", hidden: true, options: TEACUPS, tile: () => "" },
    { id: "milk", label: "Cream", hidden: true, options: YESNO, tile: () => "" },
    { id: "sugar", label: "Sugar", hidden: true, options: YESNO, tile: () => "" },
    { id: "lemon", label: "Lemon", hidden: true, options: YESNO, tile: () => "" },
    { id: "mintleaf", label: "Mint", hidden: true, options: YESNO, tile: () => "" },
  ];
  // the little teapot that pours, its spout tip at (0,0) when tipped
  const teapot = `<g transform="translate(-74 -6)">` +
    // the handle and the spout behind the body
    `<path d="M-10,-34 C-34,-36 -34,-4 -10,-8" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-10,-34 C-34,-36 -34,-4 -10,-8" fill="none" stroke="#8fa07a" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M48,-10 C62,-12 68,-20 74,-30 L76,-33 L82,-31 L79,-27 C72,-14 64,-2 50,2Z" fill="#a3b58e" ${S(2)}/><path d="M74,-31 L80,-30" stroke="#8fa07a" stroke-width="1.6"/>` +
    // the body: base, the shade side away from the window, a light strip toward it, the painted band
    `<path d="M-12,-2 C-20,-14 -20,-36 -2,-44 H42 C60,-36 60,-14 52,-2Z" fill="#a3b58e" ${S(2.2)}/><path d="M30,-44 H42 C60,-36 60,-14 52,-2 H34 C44,-14 44,-34 30,-44Z" fill="#3a2a1a" opacity=".1"/>` +
    `<path d="M-8,-12 C-13,-22 -12,-34 -2,-40" fill="none" stroke="#c4d4b0" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M-17,-24 H57" stroke="#efe4cc" stroke-width="7"/><path d="M-17,-24 H57" stroke="#7a4e32" stroke-width="1" opacity=".25" stroke-dasharray="0"/>` +
    [0, 1, 2, 3].map((k) => `<path d="M${-4 + k * 16},-24 c3,-3 7,-3 9,0 c-3,3 -7,3 -9,0Z" fill="#6e9a52"/><circle cx="${6 + k * 16}" cy="-24" r="1.6" fill="#c96a5a"/>`).join("") +
    `<rect x="-6" y="-3" width="52" height="5" rx="1.5" fill="#8fa07a" ${S(1.6)}/>` +
    // the lid and its acorn knob
    `<path d="M2,-44 C4,-54 36,-54 38,-44Z" fill="#b9c8a4" ${S(2)}/><path d="M16,-53 C14,-60 26,-60 24,-53Z" fill="#8a5a3a" ${S(1.6)}/><path d="M15,-56 H25" stroke="#74482d" stroke-width="1.4"/></g>`;
  const TEA_CSS = `<style>.bn-tea{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}.bn-stage{position:relative;flex:1;min-height:120px;border:3px solid #7a4e32;border-radius:22px;background:#b9c4a0;overflow:hidden}` +
    `.bn-stage svg{position:absolute;inset:0;width:100%;height:100%;display:block}.bn-panel{display:flex;flex-direction:column;gap:6px;min-height:0}` +
    `.bn-steps{display:flex;gap:6px}.bn-row{display:flex;gap:8px;overflow-x:auto;padding:3px 3px 6px;scrollbar-width:none}.bn-row::-webkit-scrollbar{display:none}.bn-row .rm-tile{flex:none;width:92px}` +
    `.bn-done{height:46px;border-radius:23px;background:#ff7f9c;color:#fffdf8;border:2.5px solid #7a4e32;box-shadow:0 3px 0 #7a4e32;font:inherit;font-size:16px;font-weight:900;cursor:pointer;text-shadow:0 1px 0 rgba(122,78,50,.35)}` +
    `.bn-done:active{transform:translateY(3px);box-shadow:none}.bn-pot{transition:transform .5s ease}.bn-pot.pour{transform:translate(31.8px,-60.8px) rotate(35deg)}` +
    `.bn-stream{opacity:0;transition:opacity .25s}.bn-stream.on{opacity:1}.bn-level{transition:transform 1.3s ease-out}.bn-cube{transition:transform .5s ease-in,opacity .3s .4s}.bn-cube.in{transform:translateY(64px);opacity:0}` +
    `.bn-rip{opacity:0}.bn-rip.on{animation:bn-rip .9s ease-out}@keyframes bn-rip{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(1.5)}}` +
    `.bn-steam2{animation:bn-steam 2.6s ease-in-out infinite}` +
    `@media (orientation:landscape) and (max-height:560px){.bn-tea{flex-direction:row}.bn-stage{flex:1.1}.bn-panel{flex:1;overflow-y:auto;justify-content:flex-start}.bn-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;overflow:visible;padding:2px}.bn-row .rm-tile{width:auto;min-width:0;padding:4px 2px 6px}.bn-row .rm-tile-pic{width:44px;height:44px}.bn-row .rm-tile-t{font-size:11.5px}.bn-done{height:42px;flex:none}}` +
    `@media (prefers-reduced-motion:reduce){.bn-pot,.bn-level,.bn-cube,.bn-stream{transition:none!important}.bn-rip.on,.bn-steam2{animation:none!important}}</style>`;
  function openTea(host) {
    const pick = host.pick, timers = [], later = (f, ms) => timers.push(setTimeout(f, host.reduced ? 0 : ms));
    const t = teaOf(pick);
    let step = "tea", pouring = false;
    host.el.innerHTML = TEA_CSS + `<div class="bn-tea"><div class="bn-stage" id="bn-stage"></div><div class="bn-panel"><div class="bn-steps rm-tabs" id="bn-steps"></div>` +
      `<div class="bn-row" id="bn-row"></div><button type="button" class="bn-done" id="bn-done">Put it on the side table</button></div></div>`;
    const $ = (id) => host.el.querySelector("#" + id);
    const STAGE_W = 300, STAGE_H = 300, CX = 176, CY = 258, SH = 56;
    function stage(full = 1) {
      // a cosy table by the window: the cup in the middle, the teapot at rest on the left, steam when it's full
      $("bn-stage").innerHTML = `<svg viewBox="0 0 ${STAGE_W} ${STAGE_H}" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-label="Your cup of tea">` +
        // a sage wall with a sprig paper, the window's light falling across it, a walnut shelf of tea tins with a trailing plant
        // the nook's own wall, whichever the room has picked
        host.api.wall(host.pick("wall"), -400, -600, 1100, 800) +
        `<path d="M240,-600 H700 V200 H200Z" fill="#3a2a1a" opacity=".08"/><path d="M-400,-200 L-40,-600 L200,200 L-60,200Z" fill="#fff3d6" opacity=".24"/>` +
        `<rect x="-2" y="${SH}" width="272" height="8" fill="#8a5a3a" ${S(2)}/><rect x="0" y="${SH + 8}" width="268" height="4" fill="#74482d"/><path d="M34,${SH + 12} L42,${SH + 24} M242,${SH + 12} L234,${SH + 24}" ${S(2.4)}/><path d="M40,${SH + 4} c20,-2 40,-2 60,0 M150,${SH + 4} c24,-2 48,-2 72,0" fill="none" stroke="#74482d" stroke-width="1.2"/>` + [60, 240].map((x) => `<circle cx="${x}" cy="${SH + 14}" r="2" fill="#c9a050" ${S(1)}/>`).join("") +
        TEAS.map((x, i) => { const tx = 44 + i * 27.5, h = [34, 28, 36, 30, 34, 28, 32, 30][i]; return `<rect x="${tx}" y="${SH - h}" width="22" height="${h}" rx="2" fill="${x.tint}" ${S(1.8)}/><rect x="${tx + 17}" y="${SH - h}" width="5" height="${h}" fill="#3a2a1a" opacity=".14"/>` +
          `<rect x="${tx - 1.5}" y="${SH - h - 5}" width="25" height="6" rx="1.5" fill="#c9a050" ${S(1.5)}/><rect x="${tx + 4}" y="${SH - h + 9}" width="14" height="10" rx="1" fill="#f5ecd6" ${S(1.2)}/><path d="M${tx + 8},${SH - h + 16} c2,-4 5,-4 6,-1 c-2,2 -4,2 -6,1Z" fill="${x.tint}"/><path d="M${tx + 8},${SH - h + 16} H${tx + 14}" stroke="${x.tint}" stroke-width="1"/><rect x="${tx}" y="${SH - h + 4}" width="22" height="1.6" fill="#3a2a1a" opacity=".18"/>`; }).join("") +
        `<path d="M266,${SH + 2} C276,${SH + 40} 262,${SH + 80} 272,${SH + 120}" fill="none" stroke="#4f7a45" stroke-width="1.4"/>` +
        [[268, 74, 30], [272, 92, 150], [266, 110, 40], [270, 128, 160], [272, 146, 30], [268, 166, 150]].map(([x, y, a], i) => `<path d="M0,0 C3,-5 9,-5 12,0 C9,4 3,4 0,0Z" fill="${["#4f7a45", "#6e9a52", "#5d8a50"][i % 3]}" transform="translate(${x} ${y}) rotate(${a})"/>`).join("") +
        R.refined.fern({ x: 20, y: SH, k: .7 }) +
        // the table: oak with a front edge, a linen runner under the cup, the window light pooled on it
        `<rect x="-400" y="196" width="1100" height="600" fill="#c48e58" ${S(2.2)}/><rect x="-400" y="196" width="1100" height="7" fill="#d8a874"/>` +
        `<path d="M-400,240 H700 M-400,292 H700 M-400,346 H700" stroke="#a8743f" stroke-width="1.8"/>` + [[10, 214], [120, 222], [230, 216], [40, 266], [190, 272], [300, 262], [80, 318], [250, 322]].map(([x, y]) => `<path d="M${x},${y} c14,-4 28,-4 42,0 M${x + 8},${y + 6} c10,-3 20,-3 28,0" fill="none" stroke="#b07c48" stroke-width="1.3"/>`).join("") +
        `<path d="M60,${CY + 30} L76,200 H284 L300,${CY + 30}Z" fill="#efe4cc" ${S(1.8)}/><path d="M64,${CY + 20} L78,206 H282 L296,${CY + 20}" fill="none" stroke="#c98478" stroke-width="2" stroke-dasharray="4 3"/>` + Array.from({ length: 13 }, (_, k) => `<path d="M${78 + k * 17},${CY + 26} l3,-3 l3,3 l-3,3Z" fill="#7d97b5"/>`).join("") +
        // little cups hanging on hooks under the shelf, a pinned recipe card, a plate of biscuits and a spoon on the table
        [[84, "#7d97b5"], [118, "#c98478"], [161, "#d4a843"], [204, "#a3b58e"]].map(([x, c]) => `<path d="M${x},${SH + 12} v6 a3,3 0 1 1 -3,3" fill="none" stroke="#4a4a48" stroke-width="1.6"/>` +
          `<g transform="translate(${x - 1.5} ${SH + 24.6}) rotate(-84) translate(-13.4 -8.5)"><path d="M10,4.6 C16,4 16.4,13 9.4,12.4" fill="none" stroke="${INK}" stroke-width="3.6"/><path d="M10,4.6 C16,4 16.4,13 9.4,12.4" fill="none" stroke="${c}" stroke-width="1.6"/>` +
            `<path d="M-10,2 H10 C10,14 5,18 0,18 C-5,18 -10,14 -10,2Z" fill="${c}" ${S(1.5)}/><path d="M-10,2 H10" stroke="#efe4cc" stroke-width="1.6"/><path d="M-6,8 q3,-3 6,0 q3,3 6,0" fill="none" stroke="#efe4cc" stroke-opacity=".7" stroke-width="1"/></g>`).join("") +
        `<g transform="rotate(-4 40 -40)"><rect x="22" y="-60" width="40" height="30" fill="#f5ecd6" ${S(1.4)}/><rect x="22" y="-60" width="40" height="6" fill="#a3b58e"/><path d="M26,-57 H44" stroke="#efe4cc" stroke-width="1.4"/>` +
          `<path d="M27,-40 C27,-47 37,-47 37,-40Z M37,-44 l4,-2 M27,-44 c-3,0 -3,3 0,3" fill="none" stroke="#8a5a3a" stroke-width="1"/><path d="M30,-48 h4" stroke="#8a5a3a" stroke-width="1"/>` +
          `<path d="M42,-49 H58 M42,-45 H56 M42,-41 H58 M26,-36 H54" stroke="#a89a84" stroke-width="1.1"/><circle cx="56" cy="-33.4" r="1.4" fill="#c98478"/><circle cx="42" cy="-60" r="2.4" fill="#b85a4a" ${S(.9)}/></g>` +
        `<path d="M234,-44 L250,-62 L266,-44" fill="none" stroke="#4a4a48" stroke-width="1.1"/><circle cx="250" cy="-62" r="2" fill="#c9a050" ${S(.9)}/>` +
        `<g transform="rotate(3 250 -32) translate(0 12)"><rect x="232" y="-66" width="36" height="44" fill="#8a5a3a" ${S(1.6)}/><rect x="237" y="-61" width="26" height="34" fill="#cfe3e6"/><path d="M237,-36 C244,-44 252,-42 263,-48 V-27 H237Z" fill="#9fbf98"/><path d="M237,-30 C246,-34 254,-32 263,-36 V-27 H237Z" fill="#6e9a52"/></g>` +
        `<ellipse cx="44" cy="300" rx="34" ry="9" fill="#5a3e2a" opacity=".14"/><ellipse cx="44" cy="296" rx="34" ry="9" fill="#f5ecd6" ${S(1.6)}/><ellipse cx="44" cy="295" rx="24" ry="5.5" fill="none" stroke="#7d97b5" stroke-width="1.4"/>` +
        `<ellipse cx="36" cy="293" rx="11" ry="5" fill="#b8864a"/><ellipse cx="36" cy="292" rx="11" ry="5" fill="#d8ae70" ${S(1.3)}/>` + [[31, 291], [35, 290], [39, 291], [33, 293.4], [37, 293.6], [41, 293]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#a8743f"/>`).join("") +
        `<path d="M27,291.4 l1,1.2 M45,291.4 l-1,1.2" stroke="#b8864a" stroke-width=".9"/>` +
        `<ellipse cx="53" cy="291" rx="11" ry="5" fill="#a8743f"/><ellipse cx="53" cy="290" rx="11" ry="5" fill="#d8a874" ${S(1.3)}/><path d="M53,291.4 c-1.6,-1.2 -3.4,-2.2 -2.4,-3.2 c.8,-.8 1.8,-.2 2.4,.4 c.6,-.6 1.6,-1.2 2.4,-.4 c1,1 -.8,2 -2.4,3.2Z" fill="#b85a4a" ${S(.8)}/>` +
        `<circle cx="64" cy="298" r=".9" fill="#d8ae70"/><circle cx="24" cy="299" r=".8" fill="#d8ae70"/><circle cx="60" cy="300" r=".7" fill="#d8ae70"/>` +
        `<g transform="rotate(-6 230 330)"><path d="M176,326 C194,318 214,320 230,326 C246,320 266,318 284,326 V351 C266,345 246,347 230,353 C214,347 194,345 176,351Z" fill="#7d8f55" ${S(1.6)}/>` +
          `<path d="M178,324 C196,316 214,318 230,324 C246,318 264,316 282,324 V349 C264,343 246,345 230,351 C214,345 196,343 178,349Z" fill="#e6d8b8" ${S(1.2)}/><path d="M179,346 C196,341 214,343 230,349 M281,346 C264,341 246,343 230,349" fill="none" stroke="#c9b99a" stroke-width=".8"/>` +
          `<path d="M180,322 C196,314 214,316 230,322 C246,316 264,314 280,322 V346 C264,340 246,342 230,348 C214,342 196,340 180,346Z" fill="#f5ecd6" ${S(1.8)}/><path d="M230,322 V348" ${S(1.4)}/>` +
          `<path d="M188,328 C200,324 212,324 222,328 M188,334 C200,330 212,330 222,334 M238,328 C248,324 260,324 272,328 M238,334 C248,330 260,330 272,334" fill="none" stroke="#a89a84" stroke-width="1.4"/><path d="M262,344 V360 L258,356 L254,361 V345" fill="#b85a4a" ${S(1.3)}/></g>` +
        `<path d="M250,286 L292,276" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M250,286 L292,276" stroke="#c9a050" stroke-width="2"/><ellipse cx="247" cy="287" rx="7" ry="4.4" transform="rotate(-14 247 287)" fill="#c9a050" ${S(1.4)}/>` +
        `<ellipse cx="${CX}" cy="${CY + 4}" rx="104" ry="13" fill="#5a3e2a" opacity=".16"/><ellipse cx="100" cy="240" rx="40" ry="7" fill="#5a3e2a" opacity=".14"/>` +
        `<rect id="bn-anchor" x="${CX - 60}" y="150" width="120" height="16" fill="none"/>` +
        `<g transform="translate(${CX} ${CY}) scale(1.18)" id="bn-cup">${bigCup(t, host.api.uid, full)}` +
        `<g class="bn-rip" id="bn-rip" style="transform-origin:-22px -59px"><ellipse cx="-22" cy="-59" rx="12" ry="3" fill="none" stroke="#fffaf0" stroke-width="2"/></g>` +
        `<g id="bn-cubes"></g>` +
        `<g class="${host.reduced ? "" : "bn-steam2"}" id="bn-steam" style="opacity:${full ? 1 : 0}"><path d="M-12,-84 C-19,-92 -5,-99 -11,-108 C-15,-113 -9,-118 -12,-122 M12,-84 C5,-92 19,-99 13,-108 C9,-113 15,-118 12,-122 M0,-88 C-5,-95 5,-100 0,-108" fill="none" stroke="#efe6d4" stroke-width="2.6" stroke-linecap="round" opacity=".85"/></g></g>` +
        `<path class="bn-stream" id="bn-stream" d="M150,160 C155,168 158,176 159,187" fill="none" stroke="${teaColour(t.tea, false)}" stroke-width="5" stroke-linecap="round"/>` +
        `<g transform="translate(100 236) scale(.9)"><g class="bn-pot" id="bn-pot">${refine(teapot)}</g></g></svg>`;
    }
    function tiles() {
      $("bn-steps").innerHTML = [["tea", "Tea"], ["cup", "Teacup"], ["add", "Add"]].map(([id, l]) => `<button type="button" class="rm-tab${id === step ? " on" : ""}" data-step="${id}" aria-pressed="${id === step}">${l}</button>`).join("");
      $("bn-steps").querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => { step = b.getAttribute("data-step"); tiles(); }));
      const tile = (id, on, pic, name) => `<button type="button" class="rm-tile${on ? " on" : ""}" data-id="${id}" aria-pressed="${on}"><span class="rm-tile-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${pic}</svg></span><span class="rm-tile-t">${name}</span></button>`;
      const swatch = (tea) => `<g transform="translate(40 66) scale(.5)">${bigCup({ tea, cup: t.cup, milk: false }, host.api.uid)}</g>`;
      let h = "";
      if (step === "tea") h = TEAS.map((x) => tile(x.id, x.id === t.tea.id, swatch(x), x.name)).join("");
      if (step === "cup") h = TEACUPS.map((x) => tile(x.id, x.id === t.cup.id, `<g transform="translate(40 66) scale(.5)">${bigCup(Object.assign({}, t, { cup: x, lemon: false, mint: false }), host.api.uid)}</g>`, x.name)).join("");
      if (step === "add") h = ADDS.map((x) => tile(x.id, t[x.id], addIcon(x.id), x.name + (t[x.id] ? "" : ""))).join("");
      $("bn-row").innerHTML = h;
      $("bn-row").querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => choose(b.getAttribute("data-id"))));
    }
    function addIcon(id) {
      // a little cream jug: a pinched spout, a looped handle, a sprig painted on it, the cream showing at the top
      if (id === "milk") return `<ellipse cx="40" cy="74" rx="20" ry="3.4" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M24,38 C12,38 12,60 26,60" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M24,38 C12,38 12,60 26,60" fill="none" stroke="#efe4cc" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M27,28 H51 L60,20 L58,30 C58,34 56,36 56,40 C60,50 58,66 52,72 C46,76 34,76 28,72 C22,66 20,50 24,40 C24,36 22,32 27,28Z" fill="#efe4cc" ${S(2.2)}/>` +
        `<path d="M27,28 H51 L60,20 C56,26 52,30 40,30 C32,30 28,30 27,28Z" fill="#f5ecd6" ${S(1.4)}/><path d="M48,30 C52,40 54,54 50,68" fill="none" stroke="#3a2a1a" stroke-opacity=".1" stroke-width="5"/>` +
        `<path d="M30,52 C34,48 38,48 40,52 M40,52 C42,46 46,44 50,46" fill="none" stroke="#6e9a52" stroke-width="1.4"/><circle cx="40" cy="50" r="2.4" fill="#c98478"/><circle cx="34" cy="48" r="1.6" fill="#c98478"/><path d="M24,40 C34,42 46,42 57,40" fill="none" stroke="#7d97b5" stroke-width="1.4"/>`;
      // sugar cubes in a small bowl with silver tongs
      if (id === "sugar") return `<ellipse cx="40" cy="72" rx="22" ry="3.4" fill="#3a2a1a" opacity=".14"/>` +
        [[28, 36, -8], [44, 32, 10], [36, 26, 2]].map(([x, y, r]) => `<g transform="rotate(${r} ${x + 6} ${y + 6})"><rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="#f5ecd6" ${S(1.6)}/><path d="M${x},${y + 4} L${x + 4},${y} H${x + 13} L${x + 9},${y + 4}Z" fill="#efe4cc"/>` +
          `<circle cx="${x + 4}" cy="${y + 8}" r=".8" fill="#c9b99a"/><circle cx="${x + 9}" cy="${y + 10}" r=".8" fill="#c9b99a"/></g>`).join("") +
        `<path d="M18,44 H62 C62,60 54,70 40,70 C26,70 18,60 18,44Z" fill="#7d97b5" ${S(2.2)}/><path d="M18,44 H62" stroke="#efe4cc" stroke-width="2"/><path d="M26,54 C32,58 48,58 54,54" fill="none" stroke="#efe4cc" stroke-width="1.4" stroke-dasharray="3 2.4"/>` +
        `<path d="M58,20 L48,40 M64,22 L52,41" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M58,20 L48,40 M64,22 L52,41" stroke="#c9ccd0" stroke-width="1.6" stroke-linecap="round"/><path d="M58,20 C60,17 63,18 64,22" fill="none" stroke="#c9ccd0" stroke-width="1.6"/>`;
      // a lemon slice: peel, pith, segments with their membranes, a couple of pips
      if (id === "lemon") return `<ellipse cx="40" cy="74" rx="20" ry="3" fill="#3a2a1a" opacity=".14"/><circle cx="40" cy="44" r="26" fill="#d4b040" ${S(2.2)}/><circle cx="40" cy="44" r="22.4" fill="#f5ecd6"/>` +
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a0 = i * Math.PI / 4 + .1, a1 = (i + 1) * Math.PI / 4 - .1, P = (a, r) => `${(40 + r * Math.cos(a)).toFixed(1)},${(44 + r * Math.sin(a)).toFixed(1)}`;
          return `<path d="M${P((a0 + a1) / 2, 3)} L${P(a0, 20)} A20,20 0 0 1 ${P(a1, 20)}Z" fill="#ecd06a"/><path d="M${P((a0 + a1) / 2, 7)} L${P((a0 + a1) / 2, 16)}" stroke="#f5e4a8" stroke-width="1.2" opacity=".8"/>`; }).join("") +
        `<ellipse cx="45" cy="38" rx="1.6" ry="2.6" transform="rotate(30 45 38)" fill="#efe4cc" ${S(.8)}/><ellipse cx="34" cy="50" rx="1.6" ry="2.6" transform="rotate(-40 34 50)" fill="#efe4cc" ${S(.8)}/>`;
      // a sprig of mint: a stem with opposite pairs of serrated leaves, each with a midrib and veins
      const ml = (x, y, a, k) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0,0 C3,-6 9,-8 14,-7 l2,-1 l0,2 l2,0 l-1,2 l2,1 l-2,1 C14,4 6,5 0,0Z" fill="#6e9a52" ${S(1.4 / k)}/><path d="M1,0 C6,-1 11,-2 17,-2" fill="none" stroke="#4a6a3a" stroke-width="${1 / k}"/>` +
        [5, 9, 13].map((v) => `<path d="M${v},-1.2 l2,-3 M${v},-1 l2,3" stroke="#4a6a3a" stroke-opacity=".7" stroke-width="${.8 / k}"/>`).join("") + `</g>`;
      return `<ellipse cx="40" cy="74" rx="16" ry="3" fill="#3a2a1a" opacity=".14"/><path d="M40,72 C41,60 39,44 40,24" fill="none" stroke="#4a6a3a" stroke-width="2.4" stroke-linecap="round"/>` +
        ml(40, 60, -20, 1.3) + ml(40, 60, 200, 1.3) + ml(40, 44, -36, 1.1) + ml(40, 44, 216, 1.1) + ml(40, 30, -60, .9) + ml(40, 30, 240, .9) + ml(40, 24, -90, .8);
    }
    function pour() {
      pouring = true; stage(0); tiles();
      host.hush();   // the last tea's bubble goes as a new pour starts (it used to stay up over the tilting pot)
      const pot = $("bn-pot"), st = $("bn-stream"), lv = host.el.querySelector(".bn-level");
      host.sound.hush(.45, 1.4, { freq: 700, vol: .18 });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        pot.classList.add("pour");
        later(() => { st.classList.add("on"); lv.style.transform = "scale(1)"; }, 480);
        later(() => { st.classList.remove("on"); pot.classList.remove("pour"); $("bn-steam").style.opacity = 1; }, 1900);
        later(() => { pouring = false; host.buzz("medium"); host.sound.notes([[784, 0, 1], [988, 1, 1], [1175, 2, 2]], 220, { vol: .2 }); host.say($("bn-anchor"), [t.tea.note], { stay: 2800 }); }, 2100);
      }));
    }
    function choose(id) {
      if (pouring) return;
      host.buzz("light");
      if (step === "tea") { t.tea = TEAS.find((x) => x.id === id); pour(); return; }
      if (step === "cup") { t.cup = TEACUPS.find((x) => x.id === id); stage(); tiles(); host.sound.tone(660, 0, .14, { vol: .2 }); return; }
      t[id] = !t[id]; stage(); tiles();
      if (!t[id]) { host.sound.tone(440, 0, .1, { vol: .15 }); return; }
      if (id === "sugar") {
        $("bn-cubes").innerHTML = [-30, -14].map((x, i) => `<rect class="bn-cube" x="${x}" y="-130" width="12" height="12" rx="2.5" fill="#f5efe2" ${S(2)} style="transition-delay:${i * .18}s"/>`).join("");
        requestAnimationFrame(() => requestAnimationFrame(() => host.el.querySelectorAll(".bn-cube").forEach((c) => c.classList.add("in"))));
        later(() => { const r = $("bn-rip"); r.classList.remove("on"); void r.getBBox(); r.classList.add("on"); host.sound.tone(1320, 0, .09, { vol: .18 }); host.sound.tone(1560, .18, .09, { vol: .15 }); }, 520);
      } else host.sound.tone(id === "milk" ? 523 : id === "lemon" ? 880 : 784, 0, .2, { vol: .2 });
    }
    $("bn-done").addEventListener("click", () => {
      host.buzz("success"); host.setPick("tea", t.tea.id); host.setPick("teacup", t.cup.id);
      ["milk", "sugar", "lemon"].forEach((k) => host.setPick(k, t[k] ? "yes" : "no")); host.setPick("mintleaf", t.mint ? "yes" : "no");
      host.setPick("cup", "mine"); host.sound.notes([[659, 0, 1], [784, 1, 1], [1047, 2, 2]], 200, { vol: .2 }); host.back();
    });
    stage(); tiles();
    return () => timers.forEach(clearTimeout);
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const still = (api) => Object.assign({}, api, { reduced: true });
  const fabricTile = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, 1.25)}</defs><path d="M12,70 V30 C12,14 24,8 40,8 C56,8 68,14 68,30 V70Z" fill="url(#${id})" ${S(2.6)}/><rect x="6" y="48" width="68" height="24" rx="10" fill="url(#${id})" ${S(2.6)}/>`; };
  const lampTile = (o) => refine(`<path d="M40,60 V77" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M40,60 V77" stroke="#f2c75a" stroke-width="2.6"/>` + shade(o.id, 40, 60, .8));
  // My Own Tea's tile is marked as special: a little rose ribbon tag with a teapot on it, in the top corner
  const teaTag = `<g transform="translate(60 4)"><path d="M-2,0 H16 V22 L7,17 L-2,22Z" fill="#d9574a" ${S(1.8)}/>` +
    `<path d="M2,10 C2,6 12,6 12,10 C12,13 10,14 7,14 C4,14 2,13 2,10Z M12,9 C15,8 15,11 12,12 M2,9 L0,7 M7,6 V4.6" fill="#fffdf8" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  const cupTile = (o, api) => refine(cup(o.id, 40, 72, 1.15, still(api))) + (o.id === "mine" ? teaTag : "");
  const viewTile = (o, api) => { const id = api.uid("vw"); return `<defs><clipPath id="${id}"><path d="M10,74 V30 C10,14 24,6 40,6 C56,6 70,14 70,30 V74Z"/></clipPath></defs>` +
    `<g clip-path="url(#${id})"><g transform="translate(-4 -6) scale(.8 .62)">${refine(view(o.id, still(api)))}</g></g><path d="M10,74 V30 C10,14 24,6 40,6 C56,6 70,14 70,30 V74Z" fill="none" ${S(2.6)}/>`; };
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${plushSvg(api, o.id)}</svg>`;
  const shelfTile = (o) => `<path d="M14,10 L20,6 V76 L14,78Z" fill="${o.light}" ${S(1.6)}/><rect x="20" y="6" width="48" height="70" fill="${o.wood}" ${S(2)}/><rect x="24" y="10" width="40" height="62" fill="${o.back}"/>` +
    [30, 50, 70].map((y, r) => `<rect x="22" y="${y}" width="44" height="4" fill="${o.plank}" ${S(1.2)}/>` + [0, 1, 2, 3].map((i) => `<rect x="${26 + i * 8}" y="${y - [14, 12, 15, 11][(i + r) % 4]}" width="7" height="${[14, 12, 15, 11][(i + r) % 4]}" fill="${["#6e9a52", "#c98478", "#7d97b5", "#d4a843"][(i + r) % 4]}" ${S(1)}/>`).join("")).join("");
  const booksTile = (o) => `<rect x="6" y="64" width="68" height="8" rx="2" fill="${C.woodLight}" ${S(2.2)}/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => upBook(8 + i * 8, 64, 8, [40, 34, 44, 36, 42, 32, 46, 38][i], o.g[Math.floor(i / 2)][i % 2], o.band)).join("");
  const puzzleTile = (o) => `<g transform="translate(10 12) scale(1.65)">${refine(puzzleArt(o.id))}</g>`;
  const rugTile = (o) => `<g transform="translate(40 42) scale(.25)">${rug2(o.id, 0, 0, 140, 32, true)}</g>`;
  const stackTile = (o) => `<g transform="translate(40 76) scale(.68) translate(-53 -584)">${refine(stack(o.id, 53, 584))}</g>`;

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a rainy-afternoon piano with soft strings coming and going.
  // E minor and G major, 4/4 at 64; about 3 minutes
  const MUSIC = {
    bpm: 64, meter: 4, level: 9.63, echo: [1.9, 0.24], accLo: 45, pattern: "arp4",
    inst: { lead: "piano", alt: "strings", acc: "piano", bass: "piano", pad: "strings" }, mix: { acc: 0.4, bass: 0.55, pad: 0.75 },
    sections: {
      A: { chords: "Em Cmaj7 G D Em Am7 Cmaj7 B7",
        tune: "B4:1.5 E5:0.5 G5:1 F#5:1 | E5:2 B4:2 | D5:1.5 B4:0.5 D5:1 G5:1 | F#5:3 r:1 | G5:1.5 F#5:0.5 E5:1 B4:1 | C5:1.5 B4:0.5 A4:2 | B4:1 C5:1 E5:2 | D#5:3 r:1" },
      A2: { chords: "Em Cmaj7 G D Em Am7 B7 Em",
        tune: "B4:1.5 E5:0.5 G5:1 F#5:1 | E5:2 B4:2 | D5:1.5 B4:0.5 D5:1 G5:1 | F#5:3 r:1 | G5:1.5 F#5:0.5 E5:1 B4:1 | C5:1.5 B4:0.5 A4:2 | F#4:1 A4:1 D#5:2 | E5:3 r:1" },
      B: { chords: "C G Am Em C G Am7 B7",
        tune: "G5:2 E5:1 C5:1 | D5:2 B4:2 | C5:1 E5:1 A5:1.5 G5:0.5 | B4:3 r:1 | E5:1.5 G5:0.5 E5:2 | D5:1 B4:1 G4:2 | A4:1 C5:1 E5:1 G5:1 | F#5:3 r:1" },
    },
    form: [{ s: "A" }, { s: "A2", pad: true }, { s: "B", pad: true }, { s: "A2", lead: "alt", oct: -1 }, { s: "B" }, { s: "A2", pad: true }],
  };
  R.add({
    music: MUSIC,
    rain: (api) => (api.pick("view") || {}).id === "rain",   // a soft rain sound under the music (room-music.js)
    id: "booknook2", title: "Reading Corner", sub: "in the Book Nook", building: "booknook", view: [W, H], mark: MARK, needs: ["plush"],
    groups: [
      { id: "chair", label: "Armchair", slots: ["chair", "plush", "lamp", "cup", "puzzle"] },
      { id: "books", label: "Books", slots: ["shelf", "books", "stack"] },
      { id: "room", label: "Room", slots: ["wall", "floor", "rug", "view"] },
    ],
    slots: [
      { id: "chair", label: "Armchair", options: FABRICS, tile: fabricTile, pickTitle: "Pick the armchair's fabric" },
      { id: "plush", label: "Buddy", get options() { return R.plushOptions(PLUSHIES); }, tile: plushTile, pickTitle: "Who reads with you?" },
      { id: "lamp", label: "Lamp", options: LAMPS, tile: lampTile, pickTitle: "Pick a reading lamp" },
      { id: "cup", label: "Cup", options: CUPS, tile: cupTile, pickTitle: "What's in your cup?" },
      { id: "view", label: "Window", options: VIEWS, tile: viewTile, pickTitle: "What's out the window?" },
      { id: "puzzle", label: "Puzzle", options: PUZZLES, tile: puzzleTile, pickTitle: "Which puzzle are you doing?" },
      { id: "shelf", label: "Bookshelf", options: SHELVES, tile: shelfTile, pickTitle: "Pick the bookshelf" },
      { id: "books", label: "Books", options: BOOKS, tile: booksTile, pickTitle: "Pick the books' colours" },
      { id: "stack", label: "Book Stack", options: STACKS, tile: stackTile, pickTitle: "What's in the book pile?" },
      R.wallSlot({ options: NWALLS, floor: NFLOORS[0], pickTitle: "Pick the nook's walls" }),
      R.floorSlot({ options: NFLOORS, wall: NWALLS[0], pickTitle: "Pick the nook's floor" }),
      { id: "rug", label: "Rug", options: RUGS, tile: rugTile, pickTitle: "Pick a rug" },
      ...HIDDEN,
    ],
    talk: {
      buddy: ["Shh... I'm at the good part.", "Just one more chapter. Then another one.", "This book has a dragon in it!",
        "I always read the last page first. Don't tell.", "A cup of tea would be perfect right now.", "Can you guess what happens next? I can't!",
        "My favourite word is 'snug'.", "Reading is like a little holiday for your head."],
    },
    activities: [{
      id: "tea", label: "Make Tea", title: "A Cup of Tea", sub: "in the Book Nook", pin: { x: 34, y: 96 },
      icon: `<svg viewBox="0 0 24 24"><path d="M4,9 H17 C17,15 14,19 10.5,19 C7,19 4,15 4,9Z" fill="#ffc2cf" ${S(1.8)}/><path d="M16.5,10.5 C21,10.5 21,15.5 15.5,15" fill="none" ${S(1.8)}/><path d="M8,6 C7,4.5 9,3.5 8,2 M12,6 C11,4.5 13,3.5 12,2" fill="none" ${S(1.5)}/></svg>`,
      open: openTea,
    }],
    draw,
  });
})();
