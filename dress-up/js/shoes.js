/* Shoes for the Dress-Up Closet: cowboy boots and low-top sneakers, drawn on each friend's two standing feet.
 *
 * The recipe is Jazz Jam's country-band boots (jazz-jam/tools/genre-art.js, shoes()): each foot is the round lobe at
 * the bottom of the house body, and each shoe is drawn side-on with its toe pointing outward, the left one mirrored.
 * Shoes go in OVER the body and its feet but UNDER the clothes that reach past the body (the "-skirt" layer: skirts,
 * dresses, trousers), so every hem covers the shoe tops. A top that ends at the body's hem (drawn in the body slot,
 * under the shoes) passes opts.hem, and the boot shaft is cut there, so it tucks under that hem too.
 *
 * API (window.SHOES):
 *   styles               [{ id, label }]                      cowboy, sneaker (flip-flops were tried and dropped, Jaime 2026-12-30)
 *   colours[styleId]     [{ id, label, ... }]                 the colourways of each style (the first is the default); gift: a letter
 *                        gift's id (js/gifts.js): the closet hides that pair until the present has arrived
 *   pair(style, colour)  two of them standing side by side, ground at y 0 (a letter gift's reveal drawing)
 *   anchors[friendId]    { feet: [[x, y], [x, y]], k, at, fits, note }
 *                        feet: each foot's centre x and ground y (the shoes close up to touch at the midpoint), in the friend's own body frame (the frame of the
 *                        cast drawing's @NECK@ / @OUTFIT@ slots, so Skunky and Hazel, drawn bigger, need nothing extra);
 *                        k: the shoe's scale (ks: per style); at: where it goes in the cast drawing; fits: the styles that suit the feet
 *   fits(friendId, styleId)  true if that style suits that friend's feet (Blueberry's hooves take boots only)
 *   draw(friendId, styleId, colourId, opts)  an SVG fragment of both shoes, in the friend's body frame.
 *                        opts.hem: cut everything above this y (a top that ends at the body's hem covers the boot shaft)
 *   dress(svg, friendId, styleId, colourId, opts)  the cast drawing (CAST[id].svg, markers still in) with the shoes put
 *                        in at the right place: just before the skirt / neck slot (opts.over: after the skirt layer,
 *                        over trousers), or the friend's own spot.
 *   layer(outfitKey, hasSkirt)  the opts for an outfit: { over } for leg wear and the usual look, {} under a skirt
 *                        layer, { hem } under a dress drawn in the body slot
 * All colours are flat, outlined in the house ink #7a4e32, and never pure white. */
(function () {
  const INK = "#7a4e32", CRM = "#fbf6ec";
  const S = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;

  // ---------------- the friends' feet ----------------
  // Every house-body friend stands on two round lobes at the bottom of the body: centres about x 78 and 122, ground
  // (the lobe's outline bottom) about y 238, each lobe about 38 wide. Measured from each drawing in tools/shoes.html.
  const HOUSE = { feet: [[78, 238], [122, 238]], k: 1, fits: ["cowboy", "sneaker"] };
  const A = {
    tumble: { note: "raccoon; lavender feet, covered" },
    capy: { note: "brown feet patches, covered" },
    baba: {}, daisy: {}, jingles: {}, pip: { note: "seal; standing lobes like the rest" },
    leelee: {},
    mabel: {}, snowball: {}, lion: {}, gator: {}, luigi: {}, lenteja: {}, snowpig: {}, typhoon: { note: "dragon; claws on the feet, boots and sneakers cover them" }, cheese: {}, pepper: {},
    hazel: { note: "drawn bigger (Tile Garden); same body frame, nothing extra" },
    skunky: { note: "drawn bigger (Tile Garden); same body frame, nothing extra" },
    // hooves: all one colour; boots cover the whole hoof and read right. Sneakers on a hoof don't.
    blueberry: { fits: ["cowboy"], note: "hooves: boots only" },
    // camel: padded two-toed feet; the split line hides under the shoe
    camel: { note: "padded feet; the toe split hides under boots and sneakers" },
    // Rosie the teapot: two little oval feet under her pot (drawn before the pot, which hides most of them), so her
    // shoes go on top of the pot's bottom edge, smaller
    rosie: { feet: [[80, 242], [120, 242]], k: 0.7, ks: { sneaker: 0.86 }, at: /@FACE@/, fits: ["cowboy", "sneaker"],
      note: "teapot: small oval feet; smaller shoes, over the pot's bottom edge" },
  };
  const anchors = {};
  for (const [id, a] of Object.entries(A)) anchors[id] = Object.assign({}, HOUSE, a);
  const anchorOf = (id) => anchors[id] || HOUSE;

  // ---------------- the colourways ----------------
  // tile: the short name on the closet tile. cowboy: boot, shaft (two-tone), stitch, heel, inlay (star | heart | flower |
  // berry | skull | painted | none), inlay colours, strap + concho
  const colours = {
    cowboy: [
      { id: "tan", label: "Classic tan", tile: "Tan boots", boot: "#c98548", stitch: "#fff1dc", heel: "#6b4636" },
      { id: "star", label: "Black with a red star", tile: "Star boots", boot: "#3e3437", stitch: "#d8323f", heel: "#2a2224", inlay: "star", in1: "#e04848" },
      { id: "turquoise", label: "Turquoise", tile: "Turquoise boots", boot: "#3fa6a0", stitch: CRM, heel: "#6b4636" },
      { id: "heart", label: "Pink with a heart", tile: "Heart boots", boot: "#f49ab0", stitch: "#fff1dc", heel: "#a0566b", inlay: "heart", in1: "#d8456a" },
      { id: "sunflower", label: "Brown with a sunflower", tile: "Sunflower boots", boot: "#8a5c40", stitch: "#e8c069", heel: "#4e3326", inlay: "flower", in1: "#ffc94a", in2: "#5a3a2a" },
      { id: "concho", label: "Cream and brown with a concho", tile: "Concho boots", boot: "#8a5c40", shaft: "#f3e2c4", stitch: "#8a5c40", heel: "#4e3326", strap: "#5a3a2a", concho: "#d4d8de" },
      { id: "rodeo", label: "Rodeo red", tile: "Rodeo boots", boot: "#d8323f", stitch: "#fff1dc", heel: "#5a3a2a", inlay: "star", in1: "#fff1dc" },
      { id: "sage", label: "Sage with a bluebell", tile: "Bluebell boots", boot: "#8fae7f", stitch: "#fff1dc", heel: "#5a3a2a", inlay: "flower", in1: "#7d9ae0", in2: "#fff1dc" },
      // (Jaime, 2026-12-30) four more
      { id: "denim", label: "Denim blue", tile: "Denim boots", boot: "#5f86c0", stitch: "#e8b04a", heel: "#3f5682" },
      { id: "strawberry", label: "Cream with a strawberry", tile: "Strawberry boots", boot: "#f3e2c4", stitch: "#e5534b", heel: "#8a5c40", inlay: "berry", in1: "#e5534b", in2: "#5fae6a" },
      // Jaime's own favourite pair: brown, with a cut-out overlay in red, yellow, green and blue
      { id: "painted", label: "Brown with a rainbow overlay", tile: "Rainbow inlay boots", boot: "#8a5c40", stitch: "#f3e2c4", heel: "#4e3326", inlay: "painted" },
      // Hoodoo Digs and the museum's Dinosaur Hall: a little T. rex skull, cute (round, smiling), never spooky
      { id: "dino", label: "Sandstone with a dinosaur skull", tile: "Dino boots", boot: "#c47a4e", stitch: "#f3e2c4", heel: "#6b4636", inlay: "skull", in1: "#f6ead0" },
      // letter gifts (2026-12-30, js/gifts.js): hidden in the closet until that friend's present has arrived
      { id: "oak", label: "Russet with an oak leaf", tile: "Oak leaf boots", boot: "#9a4a32", stitch: "#f3e2c4", heel: "#5a3326", inlay: "oak", in1: "#f0b84a", in2: "#c9853a", gift: "gift-oakboots" },
      { id: "beetle", label: "Emerald with a gold beetle", tile: "Beetle boots", boot: "#3f8f6e", stitch: "#e8c069", heel: "#2f5a48", inlay: "beetle", in1: "#e8bd4f", in2: "#c99a3a", gift: "gift-beetleboots" },
    ],
    sneaker: [
      { id: "cherry", label: "Cherry", tile: "Cherry sneakers", body: "#e5534b", trim: CRM, sole: CRM, lace: CRM },
      { id: "sky", label: "Sky and navy", tile: "Sky sneakers", body: "#7fa7d6", trim: "#3f5682", sole: CRM, lace: CRM },
      { id: "mint", label: "Mint", tile: "Mint sneakers", body: "#8fd3bd", trim: "#3f8f84", sole: CRM, lace: CRM },
      { id: "mustard", label: "Mustard and brown", tile: "Mustard sneakers", body: "#ebb54a", trim: "#8a5c40", sole: CRM, lace: "#8a5c40" },
      { id: "charcoal", label: "Charcoal and red", tile: "Charcoal sneakers", body: "#4a4448", trim: "#e5534b", sole: CRM, lace: CRM },
    ],
  };
  const styles = [{ id: "cowboy", label: "Cowboy boots" }, { id: "sneaker", label: "Sneakers" }];

  // ---------------- the drawings: one right foot, toe to +x, ground at y 0, foot centre at x 0 ----------------
  // (the lobe it covers runs from x -18 to 18 and up to about y -22)
  const star = (x, y, r, f) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(2) + "," + (y + q * Math.sin(a)).toFixed(2); }
    return `<path d="${d}Z" fill="${f}" ${S(1.6)}/>`; };
  const heart = (x, y, r, f) => `<path d="M${x},${y + r * 0.9} C${x - r * 1.5},${y - r * 0.1} ${x - r * 0.9},${y - r * 1.25} ${x},${y - r * 0.45} C${x + r * 0.9},${y - r * 1.25} ${x + r * 1.5},${y - r * 0.1} ${x},${y + r * 0.9} Z" fill="${f}" ${S(1.6)}/>`;
  const flower = (x, y, r, f, mid) => { let p = ""; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p += `<ellipse cx="${(x + r * 0.62 * Math.cos(a)).toFixed(2)}" cy="${(y + r * 0.62 * Math.sin(a)).toFixed(2)}" rx="${(r * 0.42).toFixed(2)}" ry="${(r * 0.3).toFixed(2)}" transform="rotate(${i * 60} ${(x + r * 0.62 * Math.cos(a)).toFixed(2)} ${(y + r * 0.62 * Math.sin(a)).toFixed(2)})" fill="${f}" ${S(1.3)}/>`; }
    return p + `<circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(2)}" fill="${mid}" ${S(1.3)}/>`; };

  // the big decals (Jaime, 2026-12-30: big enough to read on a closet tile): a strawberry, a dinosaur skull, the overlay
  const berry = (x, y, r, f, leaf) => `<path d="M${x},${y + r} C${x - r * 1.15},${y + r * 0.35} ${x - r * 1.05},${y - r * 0.75} ${x},${y - r * 0.55} C${x + r * 1.05},${y - r * 0.75} ${x + r * 1.15},${y + r * 0.35} ${x},${y + r} Z" fill="${f}" ${S(1.6)}/>` +
    `<path d="M${x - r * 0.75},${y - r * 0.6} L${x - r * 0.2},${y - r * 0.35} L${x},${y - r * 0.95} L${x + r * 0.2},${y - r * 0.35} L${x + r * 0.75},${y - r * 0.6} L${x + r * 0.3},${y - r * 0.15} H${x - r * 0.3} Z" fill="${leaf}" ${S(1.3)}/>` +
    [[-0.35, 0.05], [0.35, 0.05], [0, 0.4], [-0.2, 0.65], [0.2, 0.65]].map(([a, b]) => `<ellipse cx="${(x + a * r).toFixed(2)}" cy="${(y + b * r).toFixed(2)}" rx=".7" ry="1" fill="#ffe08a"/>`).join("");
  // a round little T. rex skull facing the toe: a big eye socket, a nostril, a smiling jaw with three teeth
  const skull = (x, y, f) => `<g transform="translate(${x} ${y})"><path d="M-7.5,1.5 C-9,-5.5 -4.5,-8.5 0.5,-8.2 C5.5,-8 9,-6 10.5,-2.5 L11,0.6 C9.4,1.6 8,1.2 6.8,2.2 L-5,2.8 C-6.6,2.8 -7.3,2.4 -7.5,1.5 Z" fill="${f}" ${S(1.8)}/>` +
    `<path d="M-3,2.8 L7.6,2.4 C7.6,4.8 5.6,6 2.4,6 C-0.6,6 -2.8,5 -3,2.8 Z" fill="${f}" ${S(1.8)}/>` +
    `<path d="M0,2.7 L1,4.2 L2,2.6 M3.4,2.6 L4.4,4 L5.4,2.5" fill="${f}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<circle cx="-1" cy="-3" r="2.9" fill="${INK}"/><circle cx="-0.2" cy="-3.9" r=".9" fill="${f}"/><ellipse cx="8.2" cy="-2.6" rx=".9" ry="1.2" fill="${INK}"/></g>`;
  // Hazel's gift: an oak leaf, stalk down; Mabel's gift: a little gold beetle, head up
  const oak = (x, y, f, vein) => `<g transform="translate(${x} ${y}) scale(.56)"><path d="M0 14 L0 9 C-4 9 -7 7 -6 4 C-10 4 -10 0 -7 -1 C-10 -3 -9 -7 -5 -6 C-6 -10 -3 -13 0 -14 C3 -13 6 -10 5 -6 C9 -7 10 -3 7 -1 C10 0 10 4 6 4 C7 7 4 9 0 9" fill="${f}" ${S(2.8)}/><path d="M0 12 L0 -9 M0 2 L-4 -1 M0 -3 L4 -6" fill="none" stroke="${vein}" stroke-width="2" stroke-linecap="round"/></g>`;
  const beetle = (x, y, f, line) => `<g transform="translate(${x} ${y})"><path d="M-4,-2 L-8,-4 M4,-2 L8,-4 M-4.6,2 L-8.6,2.6 M4.6,2 L8.6,2.6 M-4,5.4 L-7,8 M4,5.4 L7,8 M-1.6,-7.6 L-3.4,-10.4 M1.6,-7.6 L3.4,-10.4" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<circle cy="-6" r="2.6" fill="${line}" ${S(1.3)}/><ellipse cy="1.6" rx="5.2" ry="6.4" fill="${f}" ${S(1.6)}/><path d="M0,-3.6 V7.8" stroke="${INK}" stroke-width="1.2"/><path d="M-2.4,-1.6 C-3.4,0 -3.4,3 -2.6,4.6" fill="none" stroke="#fbecc0" stroke-width="1.1" stroke-linecap="round"/></g>`;
  // Jaime's own pair: a cut-out overlay in four colours, a red tulip between green leaves, yellow diamonds and blue scrolls
  const painted = (x, y) => {
    const tulip = `<path d="M${x - 5},${y - 2.6} V${y + 1.6} C${x - 5},${y + 5.6} ${x + 5},${y + 5.6} ${x + 5},${y + 1.6} V${y - 2.6} L${x + 2.5},${y - 0.2} L${x},${y - 4.4} L${x - 2.5},${y - 0.2} Z" fill="#e0453f" ${S(1.6)}/><circle cx="${x}" cy="${y + 2}" r="1.6" fill="#ffc94a" ${S(1)}/>`;
    const side = (d) => { const lx = x + d * 8.8, sx = x + d * 15.4;
      return `<ellipse cx="${lx}" cy="${y + 1.6}" rx="4.3" ry="2.3" transform="rotate(${-d * 28} ${lx} ${y + 1.6})" fill="#5fae6a" ${S(1.4)}/>` +
        `<path d="M${lx},${y - 6.6} L${lx + 2.2},${y - 4.4} L${lx},${y - 2.2} L${lx - 2.2},${y - 4.4} Z" fill="#ffc94a" ${S(1.2)}/>` +
        `<path d="M${sx},${y - 4.8} C${sx + d * 3.4},${y - 4.8} ${sx + d * 4},${y - 0.6} ${sx + d * 2},${y + 2.4} C${sx + d * 0.6},${y + 4.2} ${sx - d * 2.4},${y + 3.6} ${sx - d * 2},${y + 1.2} C${sx - d * 1.6},${y - 0.6} ${sx + d * 0.6},${y - 0.8} ${sx + d * 1},${y + 0.4} C${sx + d * 1.4},${y - 2} ${sx - d * 0.4},${y - 3.2} ${sx},${y - 4.8} Z" fill="#5b8fd6" ${S(1.4)}/>`; };
    return side(-1) + side(1) + tulip; };

  // the cowboy boot (Jaime, 2026-12-30: 30% shorter than the first draw, so it can go over trousers; then a wider shaft
  // that hugs the body's outline): a shaft with a scalloped top, a pointed toe, a raised arch and a stacked (Cuban) heel,
  // and fancy stitching or a decal on the shaft
  const BOOT = "M-20,-25 C-8,-20.5 10,-20.5 23,-26.5 L23.5,-13 C28.5,-11 34,-8 39,-4.6 C42.5,-2.4 41.5,0 37.5,0 L4,0 C1.5,-3.4 -3.5,-4 -7.4,-4 L-6.8,0 H-19.6 L-20,-4 Z";
  const SHAFT_LINE = "M23.5,-13 C14,-11 3,-11 -20,-12";   // where the shaft meets the foot (two-tone boots)
  const MID = 1.7;   // the middle of the shaft
  function cowboy(c, n) {
    const shaft = c.shaft || c.boot;
    let s = `<defs><clipPath id="shc${n}"><path d="${BOOT}"/></clipPath></defs>`;
    s += `<path d="${BOOT}" fill="${c.boot}"/><g clip-path="url(#shc${n})">`;
    if (c.shaft) s += `<path d="M-30,-45 H30 V-12.6 C14,-11 3,-11 -30,-12 Z" fill="${shaft}"/><path d="${SHAFT_LINE}" fill="none" ${S(2)}/>`;
    s += `<path d="M30,-9.5 C27,-6.5 27,-3 29,1 H49 V-14 Z" fill="${c.heel}" opacity=".3"/>`;   // a darker toe
    s += `<path d="M-30,-4.6 H-7.4 V2 H-30 Z" fill="${c.heel}"/><path d="M-20,-4.6 H-7.4" stroke="${INK}" stroke-width="2"/>`;   // the heel
    s += `<path d="M4,-2.3 H46" stroke="${INK}" stroke-width="1.8"/>`;   // the sole
    s += `</g><path d="${BOOT}" fill="none" ${S(3)}/>`;
    // the stitching: a western swirl on the shaft (or a frame round a small decal), and the vamp line over the foot
    const st = `fill="none" stroke="${c.stitch}" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="2.6 2.4"`;
    if (!c.inlay) s += `<path d="M-14,-13.5 C-16.5,-19.5 -7,-22 -3,-18 C-0.5,-15 6.5,-14.5 8.5,-18 C10.5,-21 17,-20.5 16.5,-14" ${st}/>`;
    else if (["star", "heart", "flower", "berry", "oak", "beetle"].includes(c.inlay)) s += `<path d="M-15.5,-12.5 C-17,-16 -15.5,-19.5 -11.5,-20.5 M15.5,-21.8 C18.5,-18.8 18.5,-15.5 16.5,-12.5" ${st}/>`;
    s += `<path d="M21.5,-9 C27,-7.2 32,-5 34.5,-2.6" ${st}/>`;
    if (c.inlay === "star") s += star(MID, -14.6, 7, c.in1);
    if (c.inlay === "heart") s += heart(MID, -14.2, 6.4, c.in1);
    if (c.inlay === "flower") s += flower(MID, -14.6, 7.6, c.in1, c.in2);
    if (c.inlay === "berry") s += berry(MID, -14.4, 7.6, c.in1, c.in2);
    if (c.inlay === "oak") s += `<g transform="rotate(-14 ${MID} -14.6)">${oak(MID, -14.6, c.in1, c.in2)}</g>`;
    if (c.inlay === "beetle") s += `<g transform="rotate(8 ${MID} -14.6)">${beetle(MID, -14.6, c.in1, c.in2)}</g>`;
    if (c.inlay === "skull") s += `<g transform="translate(${MID - 1} -14.6) scale(1.3)">${skull(0, 0, c.in1)}</g>`;
    if (c.inlay === "painted") s += `<g transform="translate(${MID} -14.6) scale(1.2)">${painted(0, 0)}</g>`;
    // a strap over the instep with a round silver concho (spurs would meet in the gap between the feet)
    if (c.concho) s += `<path d="M-20,-10.5 C-8,-8.8 10,-8 23.5,-12 L24.5,-7.8 C10,-3.9 -8,-4.9 -20,-6.6 Z" fill="${c.strap}" ${S(2)}/>` +
      `<circle cx="${MID + 2}" cy="-7.2" r="3.6" fill="${c.concho}" ${S(1.8)}/><circle cx="${MID + 2}" cy="-7.2" r="1.1" fill="${INK}"/>`;
    return s;
  }
  // the sneaker: a low-top (Jaime, 2026-12-30: half the high-top's height, low on the small feet) on a rubber sole,
  // with a rubber toe cap and laces over the instep; its top is wide and rounded (Jaime: about 1.5x), to hug the round foot
  const SNK = "M-21.5,-13 C-12,-16.5 7,-17 15,-13.8 C23,-11.2 30.5,-8.6 33.5,-6.2 C37.5,-3.5 37,0 31.5,0 L-18.5,0 C-21.5,0 -22.5,-2.5 -22.3,-6 Z";
  function sneaker(c, n) {
    let s = `<defs><clipPath id="shc${n}"><path d="${SNK}"/></clipPath></defs><path d="${SNK}" fill="${c.body}"/><g clip-path="url(#shc${n})">`;
    s += `<path d="M21,-4.6 C21,-8 24,-9.6 28,-8.6 L46,-5 V0 Z" fill="${c.sole}"/><path d="M21,-4.6 C21,-8 24,-9.6 28,-8.6 L40,-6.2" fill="none" ${S(1.8)}/>`;   // toe cap
    s += `<rect x="-30" y="-4.6" width="80" height="8" fill="${c.sole}"/><path d="M-30,-4.6 H50" stroke="${INK}" stroke-width="2"/>`;   // sole
    s += `<path d="M-30,-2.2 H50" stroke="${c.trim}" stroke-width="1.5"/>`;   // the sole's coloured line
    s += `<path d="M-30,-18 H-13 C-11.5,-12 -11.5,-8 -13,-4.6 H-30 Z" fill="${c.trim}"/><path d="M-13,-18 C-11.5,-12 -11.5,-8 -13,-4.6" fill="none" ${S(1.8)}/>`;   // heel tab
    s += `</g><path d="${SNK}" fill="none" ${S(3)}/>`;
    for (const [x, y] of [[4, -13.6], [10.5, -12.6]]) s += `<path d="M${x - 2.6},${y - 2} L${x + 2.6},${y + 2} M${x - 2.6},${y + 2} L${x + 2.6},${y - 2}" stroke="${c.lace}" stroke-width="1.9" stroke-linecap="round"/>`;
    return s;
  }
  const DRAW = { cowboy, sneaker };
  // how far each drawing reaches back (toward the other foot) from its centre
  const BACK = { cowboy: 20, sneaker: 22 };

  // a pair standing on their own, side by side, for a letter gift's reveal (arcade/tools/letters/make_gift_art.py): the
  // near boot in front, the far one a step behind; ground at y 0, about 80 wide
  function pair(style, colour) {
    const list = colours[style] || colours.cowboy, c = list.find((x) => x.id === colour) || list[0], fn = DRAW[style] || cowboy, n = "p" + (++uid).toString(36);
    return `<g transform="translate(-16 -22) scale(1.2)">${fn(c, n + "a")}</g><g transform="translate(10 0) scale(1.2)">${fn(c, n + "b")}</g>`;
  }
  const fits = (id, style) => anchorOf(id).fits.includes(style);
  function draw(id, style, colour, opts) {
    opts = opts || {};
    const a = anchorOf(id), list = colours[style] || colours.cowboy, c = list.find((x) => x.id === colour) || list[0], fn = DRAW[style] || cowboy;
    const n = "s" + (++uid).toString(36);
    let s = "";
    const k = (a.ks && a.ks[style]) || a.k, mid = (a.feet[0][0] + a.feet[1][0]) / 2;
    // the two shoes touch in the middle (Jaime, 2026-12-30: no gap for the tummy to show through): each shoe's back
    // edge sits on the midpoint between the feet, so the two outlines become one line
    a.feet.forEach(([, y], i) => { const dir = i ? 1 : -1, x = +(mid + dir * BACK[style] * k).toFixed(2);
      s += `<g transform="translate(${x} ${y}) scale(${dir * k} ${k})">${fn(c, n + i)}</g>`; });
    if (opts.hem != null) s = `<defs><clipPath id="shh${n}"><rect x="-60" y="${opts.hem}" width="320" height="200"/></clipPath></defs><g clip-path="url(#shh${n})">${s}</g>`;
    return `<g class="shoes">${s}</g>`;
  }
  // put the shoes into a cast drawing (its markers still in): before the skirt / neck slot, in the body's own frame
  function dress(svg, id, style, colour, opts) {
    if (!style || style === "none") return svg;
    opts = opts || {};
    const a = anchorOf(id), g = draw(id, style, colour, opts);
    if (a.at) return svg.replace(a.at, (m) => a.after ? m + g : g + m);
    for (const mk of opts.over ? ["@NECK@"] : ["@SKIRT@", "@NECK@"]) { const i = svg.indexOf(mk); if (i >= 0) return svg.slice(0, i) + g + svg.slice(i); }
    return svg.replace(/<\/svg>\s*$/, g + "</svg>");
  }
  // what the shoes do with an outfit (Jaime, 2026-12-30): over leg wear (trousers, jeans, overalls, shorts: the
  // tucked-in western look), under dresses and skirts (their hems cover the boot tops). A dress drawn only in the body
  // slot (the round-collar dress) has no layer over the shoes, so the shoes are cut at its hem.
  const LEGWEAR = ["overalls", "tee-overalls", "vest", "overshirt", "varsity", "utility", "braces"];
  // the options for dress()/draw() for a friend wearing outfit key (null: their usual look); hasSkirt: OUTFITS[key + "-skirt"] exists
  const layer = (key, hasSkirt) => !key || LEGWEAR.includes(key) ? { over: true } : hasSkirt ? {} : { hem: 221 };
  window.SHOES = { styles, colours, anchors, fits, draw, dress, layer, pair, LEGWEAR };
})();
