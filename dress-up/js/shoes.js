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
 *   colours[styleId]     [{ id, label, ... }]                 the colourways of each style (the first is the default)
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
    mabel: {}, snowball: {}, lion: {}, gator: {}, luigi: {}, lenteja: {}, snowpig: {}, cheese: {}, pepper: {},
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
  // cowboy: boot, shaft (two-tone), stitch, heel, inlay (star | heart | flower | none), inlay colours, strap + concho
  const colours = {
    cowboy: [
      { id: "tan", label: "Classic tan", boot: "#c98548", stitch: "#fff1dc", heel: "#6b4636" },
      { id: "star", label: "Black with a red star", boot: "#3e3437", stitch: "#d8323f", heel: "#2a2224", inlay: "star", in1: "#e04848" },
      { id: "turquoise", label: "Turquoise", boot: "#3fa6a0", stitch: CRM, heel: "#6b4636" },
      { id: "heart", label: "Pink with a heart", boot: "#f49ab0", stitch: "#fff1dc", heel: "#a0566b", inlay: "heart", in1: "#d8456a" },
      { id: "sunflower", label: "Brown with a sunflower", boot: "#8a5c40", stitch: "#e8c069", heel: "#4e3326", inlay: "flower", in1: "#ffc94a", in2: "#5a3a2a" },
      { id: "concho", label: "Cream and brown with a concho", boot: "#8a5c40", shaft: "#f3e2c4", stitch: "#8a5c40", heel: "#4e3326", strap: "#5a3a2a", concho: "#d4d8de" },
      { id: "rodeo", label: "Rodeo red", boot: "#d8323f", stitch: "#fff1dc", heel: "#5a3a2a", inlay: "star", in1: "#fff1dc" },
      { id: "sage", label: "Sage with a bluebell", boot: "#8fae7f", stitch: "#fff1dc", heel: "#5a3a2a", inlay: "flower", in1: "#7d9ae0", in2: "#fff1dc" },
    ],
    sneaker: [
      { id: "cherry", label: "Cherry", body: "#e5534b", trim: CRM, sole: CRM, lace: CRM },
      { id: "sky", label: "Sky and navy", body: "#7fa7d6", trim: "#3f5682", sole: CRM, lace: CRM },
      { id: "mint", label: "Mint", body: "#8fd3bd", trim: "#3f8f84", sole: CRM, lace: CRM },
      { id: "mustard", label: "Mustard and brown", body: "#ebb54a", trim: "#8a5c40", sole: CRM, lace: "#8a5c40" },
      { id: "charcoal", label: "Charcoal and red", body: "#4a4448", trim: "#e5534b", sole: CRM, lace: CRM },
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

  // the cowboy boot (Jaime, 2026-12-30: 30% shorter than the first draw, so it can go over trousers): a shaft with a scalloped top, a pointed toe, a raised arch and a stacked (Cuban) heel,
  // and fancy stitching or an inlay on the shaft
  const BOOT = "M-19,-25 C-9,-21 7,-21 19,-26 L19.5,-13 C25,-11 31.5,-8 37,-4.6 C40.5,-2.4 39.5,0 35.5,0 L3,0 C0.5,-3.4 -4.5,-4 -8.4,-4 L-7.8,0 H-18.6 L-19,-4 Z";
  const SHAFT_LINE = "M19.5,-13 C12,-11 2,-11 -19,-12";   // where the shaft meets the foot (two-tone boots)
  function cowboy(c, n) {
    const shaft = c.shaft || c.boot;
    let s = `<defs><clipPath id="shc${n}"><path d="${BOOT}"/></clipPath></defs>`;
    s += `<path d="${BOOT}" fill="${c.boot}"/><g clip-path="url(#shc${n})">`;
    if (c.shaft) s += `<path d="M-30,-45 H30 V-12.6 C12,-11 2,-11 -30,-12 Z" fill="${shaft}"/><path d="${SHAFT_LINE}" fill="none" ${S(2)}/>`;
    s += `<path d="M26,-9.5 C23,-6.5 23,-3 25,1 H45 V-14 Z" fill="${c.heel}" opacity=".3"/>`;   // a darker toe
    s += `<path d="M-30,-4.6 H-8.4 V2 H-30 Z" fill="${c.heel}"/><path d="M-19,-4.6 H-8.4" stroke="${INK}" stroke-width="2"/>`;   // the heel
    s += `<path d="M3,-2.3 H42" stroke="${INK}" stroke-width="1.8"/>`;   // the sole
    s += `</g><path d="${BOOT}" fill="none" ${S(3)}/>`;
    // the stitching: a western swirl on the shaft (or a frame round the inlay), and the vamp line over the foot
    const st = `fill="none" stroke="${c.stitch}" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="2.6 2.4"`;
    if (!c.inlay) s += `<path d="M-13,-14 C-15.5,-20 -7,-22.5 -3.5,-18.5 C-1,-15.5 5,-15 7,-18.5 C9,-21.5 15,-21 14.5,-14.5" ${st}/>`;
    else s += `<path d="M-14,-13.5 C-15.5,-17 -14,-20.5 -10,-21 M13.5,-21.5 C15.5,-18.5 15.5,-16 13.5,-13.5" ${st}/>`;
    s += `<path d="M18,-9 C24,-7.2 29.5,-5 32,-2.6" ${st}/>`;
    if (c.inlay === "star") s += star(0, -16.8, 5.2, c.in1);
    if (c.inlay === "heart") s += heart(0, -16.5, 4.8, c.in1);
    if (c.inlay === "flower") s += flower(0, -16.8, 5.6, c.in1, c.in2);
    // a strap over the instep with a round silver concho (spurs would meet in the gap between the feet)
    if (c.concho) s += `<path d="M-19,-10.5 C-8,-8.8 8,-8 19.5,-12 L20.5,-7.8 C8,-3.9 -8,-4.9 -19,-6.6 Z" fill="${c.strap}" ${S(2)}/>` +
      `<circle cx="3" cy="-7.3" r="3.4" fill="${c.concho}" ${S(1.8)}/><circle cx="3" cy="-7.3" r="1.1" fill="${INK}"/>`;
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
  const BACK = { cowboy: 19, sneaker: 22 };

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
  window.SHOES = { styles, colours, anchors, fits, draw, dress, layer, LEGWEAR };
})();
