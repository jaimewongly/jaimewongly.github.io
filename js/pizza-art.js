// Sunny Slice art in the arcade's house style: flat fills, one warm brown outline, no gradients,
// gloss or blur. Every function returns an SVG string, so any game can use them (the rush kitchen
// today, the cozy one-pizza game later). Sizes are in "stage" units: the kitchen is 1280 x 720 and
// is shown at about half size on a phone, so outlines are 3.5-4 units to land near 2 px there.
//
//   PIZZA_ART.topping(id)            a topping piece, 40 x 40
//   PIZZA_ART.pizza(size, baked)     a base: size 1 (quarter), 2 (half), 4 (whole); 160 x 160, radius 72
//   PIZZA_ART.oven(tier) / maker() / table() / bin(w, h) / trash() / tipJar(fill) / sizeButton(size)
//   PIZZA_ART.door() / board() / shelf() / rug(w, h) / radio() / peel() / sunny() / icon(id) ...
// Clip ids are numbered as they are made (ss-…1, ss-…2), so no two drawings ever share one.

const PIZZA_ART = {};

(function () {
  const OL = '#7a4e32';
  const C = PIZZA_ART.C = {
    ol: OL, cream: '#fffaf3', paper: '#fff4e3', ledge: '#dfd2b6', sand: '#f3e2c6',
    wall: '#fdeccb', wallBand: '#fff6e4', tileLine: '#ecd4a6',
    floor: '#f9e4cb', floorLine: '#efd3b3',
    wood: '#e8b77e', woodDark: '#c99560', woodLight: '#f9dfb0',
    tomato: '#e5534b', tomatoDark: '#c9433c', coral: '#ee8079', coralLight: '#f8b3a6',
    green: '#9bd583', greenDark: '#7cc46a', greenInk: '#3d6b33', basil: '#6fbf73',
    mint: '#8fd3bd', mintDark: '#72bea5', mintLight: '#c9eadd',
    butter: '#ffd166', butterDark: '#eeb23c', sky: '#9cc9ea', skyDark: '#7fb0d6',
    crustRaw: '#f8e8c8', crust: '#e9b36b', crustDark: '#d1924a',
    sauceRaw: '#ef8f72', sauce: '#e0583f', cheeseRaw: '#fff3c9', cheese: '#ffd466', cheeseSpot: '#f4ad4c',
    blush: '#ffb0c0', rug: '#cfe3bf', rugDark: '#aacd97',
  };
  let n = 0;
  const uid = (p) => 'ss-' + p + (++n);
  const f = (v) => +(+v).toFixed(2);
  const st = (w = 3.5, col = OL) => `stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (w, h, vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
  const P = (d, fill, w, extra = '') => `<path d="${d}" fill="${fill}" ${st(w)} ${extra}/>`;
  const L = (d, w = 3.5, col = OL, extra = '') => `<path d="${d}" fill="none" ${st(w, col)} ${extra}/>`;
  const R = (x, y, w, h, r, fill, sw = 3.5, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${sw ? st(sw) : ''} ${extra}/>`;
  const circ = (x, y, r, fill, sw = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${sw ? st(sw) : ''}/>`;
  const ell = (x, y, rx, ry, fill, sw = 3.5, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${sw ? st(sw) : ''} ${extra}/>`;
  const star = (cx, cy, r, ri = r * 0.5, pts = 5) => {
    let d = '';
    for (let i = 0; i < pts * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / pts, q = i % 2 ? ri : r; d += (i ? 'L' : 'M') + f(cx + q * Math.cos(a)) + ',' + f(cy + q * Math.sin(a)); }
    return d + 'Z';
  };
  const heartD = (cx, cy, s) => `M${cx},${f(cy + s * 0.9)} C${f(cx - s * 1.5)},${f(cy - s * 0.1)} ${f(cx - s * 0.8)},${f(cy - s * 1.25)} ${cx},${f(cy - s * 0.45)} C${f(cx + s * 0.8)},${f(cy - s * 1.25)} ${f(cx + s * 1.5)},${f(cy - s * 0.1)} ${cx},${f(cy + s * 0.9)}Z`;
  PIZZA_ART.uid = uid; PIZZA_ART.heartD = heartD; PIZZA_ART.starD = star;
  // the inside of one of these drawings, to place inside another
  const inner = PIZZA_ART.inner = (s) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

  // =====================================================================
  // Toppings: one piece each, 40 x 40 (centre 0,0). Chunky shapes that still read at 18 px.
  // =====================================================================
  const TOP = {
    pepperoni: (w) => circ(0, 0, 14.5, '#e2594a', w)
      + [[-5, -5], [5.5, -2], [-2, 6.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c2423a"/>`).join(''),
    mushroom: (w) => P('M-5.5,0 L-6.5,10 C-6.5,15.5 6.5,15.5 6.5,10 L5.5,0 Z', '#fff6e6', w)
      + P('M-15.5,1 C-16,-15.5 16,-15.5 15.5,1 C15.5,5 9,4.5 5.5,2.5 L-5.5,2.5 C-9,4.5 -15.5,5 -15.5,1 Z', '#d9b08a', w)
      + `<path d="M-8,-6.5 C-4,-9.5 4,-9.5 8,-6.5" fill="none" stroke="#f3dcc0" stroke-width="3" stroke-linecap="round"/>`,
    olive: (w) => circ(0, 0, 13.5, '#5f5670', w) + circ(0, 0, 5, '#ffe9a8', w * 0.85),
    pepper: (w) => P('M0,-14.5 C8,-17 16,-9 13.5,-1 C17,7 9,16 0,13.5 C-9,16 -17,7 -13.5,-1 C-16,-9 -8,-17 0,-14.5Z', '#86cf6c', w)
      + P('M0,-6.5 C3.6,-7.8 7.2,-4 6,-0.4 C7.6,3.2 4,7.2 0,6 C-4,7.2 -7.6,3.2 -6,-0.4 C-7.2,-4 -3.6,-7.8 0,-6.5Z', '#ffe9a8', w * 0.85),
    pineapple: (w) => P('M0,-5 C-3,-9 -8,-11 -11,-15 C-5,-15 -2,-13 0,-17 C2,-13 5,-15 11,-15 C8,-11 3,-9 0,-5Z', '#86cf6c', w * 0.85)
      + `<ellipse cx="0" cy="5" rx="10.5" ry="11.5" fill="#ffd45e" ${st(w)}/>`
      + `<path d="M-6,0 L3,12 M0,-3 L8,8 M6,0 L-3,12 M0,-3 L-8,8" fill="none" stroke="#e9a52f" stroke-width="2.2" stroke-linecap="round"/>`,
    basil: (w) => P('M-14,11 C-16,-5 -3,-16 14,-13 C16,3 5,15 -14,11Z', '#6fbf73', w)
      + `<path d="M-10.5,8 L8.5,-9 M-3,1.5 L-3.5,-5.5 M2.5,-3.5 L8,-2.5" fill="none" stroke="#4f9a57" stroke-width="2.4" stroke-linecap="round"/>`,
  };
  PIZZA_ART.toppingBody = (id, w = 3) => TOP[id](w);
  PIZZA_ART.topping = (id) => svg(64, 64, '-20 -20 40 40', TOP[id](3));

  // =====================================================================
  // Pizza bases: 160 x 160, radius 72. Whole = circle; half = flat side down; quarter = corner
  // bottom-left (the same geometry the game uses to place toppings).
  // =====================================================================
  function shapePath(size, r) {
    if (size === 4) return `M0,${-r} A${r},${r} 0 1 1 0,${r} A${r},${r} 0 1 1 0,${-r}Z`;
    if (size === 2) { const cy = r * 0.32; return `M${-r},${f(cy)} A${r},${r} 0 0 1 ${r},${f(cy)}Z`; }
    const cx = -r * 0.42, cy = r * 0.42;
    return `M${f(cx)},${f(cy)} L${f(cx)},${f(cy - r)} A${r},${r} 0 0 1 ${f(cx + r)},${f(cy)}Z`;
  }
  function shapeCentre(size, r) {
    if (size === 2) return [0, r * 0.32];
    if (size === 1) return [-r * 0.42, r * 0.42];
    return [0, 0];
  }
  PIZZA_ART.shapePath = shapePath; PIZZA_ART.shapeCentre = shapeCentre;
  // body only (so icons can reuse it); sw = outline width in these units
  PIZZA_ART.pizzaBody = function (size, baked, sw = 7.5) {
    const Rr = 72, [cx, cy] = shapeCentre(size, Rr), d = shapePath(size, Rr), id = uid('pz');
    // a few flat toasted spots (baked) or pale shreds (raw), at fixed places round the circle
    const spots = [[-0.42, -0.34, 7], [0.36, -0.42, 5.5], [0.42, 0.22, 7], [-0.2, 0.42, 6], [0.02, -0.04, 5], [-0.5, 0.12, 5]]
      .map(([x, y, r]) => baked
        ? `<circle cx="${f(cx + x * Rr)}" cy="${f(cy + y * Rr)}" r="${r}" fill="${C.cheeseSpot}"/>`
        : `<path d="M${f(cx + x * Rr - 6)},${f(cy + y * Rr)} l12,${x > 0 ? 4 : -4}" stroke="#f6dc9a" stroke-width="4" stroke-linecap="round"/>`).join('');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
      + `<path d="${d}" fill="${baked ? C.crust : C.crustRaw}"/>`
      + `<g clip-path="url(#${id})"><circle cx="${f(cx)}" cy="${f(cy)}" r="${Rr * 0.83}" fill="${baked ? C.sauce : C.sauceRaw}"/>`
      + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${Rr * 0.75}" fill="${baked ? C.cheese : C.cheeseRaw}"/>${spots}</g>`
      + `<path d="${d}" fill="none" ${st(sw)}/>`;
  };
  PIZZA_ART.pizza = (size, baked) => svg(160, 160, '-80 -80 160 160', PIZZA_ART.pizzaBody(size, baked));
  // a pizza with toppings already on (for icons, the title and the share picture)
  PIZZA_ART.dressed = function (size, tops, sw = 7.5) {
    const SP = { 4: [[0, -0.52], [0.5, -0.16], [0.31, 0.43], [-0.31, 0.43], [-0.5, -0.16], [0, 0]], 2: [[-0.48, -0.2], [0, -0.5], [0.48, -0.2]], 1: [[0.25, -0.6], [0.6, -0.25]] }[size];
    const [cx, cy] = shapeCentre(size, 72);
    return PIZZA_ART.pizzaBody(size, true, sw) + SP.map(([x, y], i) =>
      `<g transform="translate(${f(cx + x * 72)} ${f(cy + y * 72)}) rotate(${(i % 3 - 1) * 17}) scale(1.05)">${TOP[tops[i % tops.length]](3.4)}</g>`).join('');
  };

  // The wooden peel a pizza is carried on, 96 x 96 (centre 0,0).
  PIZZA_ART.peel = () => svg(96, 96, '-48 -48 96 96', circ(0, 0, 42, C.woodLight, 4) + `<circle cx="0" cy="0" r="33" fill="none" stroke="${C.wood}" stroke-width="3"/>`);
  // The chef's two paws, gripping the peel: 120 x 40 (centre 0,0)
  PIZZA_ART.paws = (fur = '#ffcf7a') => svg(120, 40, '-60 -20 120 40',
    [-1, 1].map(d => `<ellipse cx="${d * 41}" cy="2" rx="12" ry="10.5" fill="${fur}" ${st(4.4)}/>`).join(''));

  // =====================================================================
  // Stations
  // =====================================================================
  // Oven: 176 x 140, the box is 176 x 128 with little feet. The window (18,42 140x70) and the row of
  // timer dials in the display (y 21) are drawn live by the game. tier 0-2 = Hotter Ovens level.
  PIZZA_ART.OVEN_TIERS = [{ body: C.coral, panel: C.coralLight }, { body: '#f3a657', panel: '#fbd3a1' }, { body: '#e5604f', panel: '#f6a093' }];
  PIZZA_ART.oven = function (tier = 0, opts = {}) {
    const T = PIZZA_ART.OVEN_TIERS[tier];
    const flame = (x) => P(`M${x},127 c-6,-4 -5,-10 -1,-14 c1,3 3,3 3,0 c5,4 6,10 -2,14Z`, C.butter, 2.4);
    let s = R(22, 120, 22, 18, 6, C.woodDark) + R(132, 120, 22, 18, 6, C.woodDark)
      + R(2, 2, 172, 126, 18, T.body)
      + R(12, 8, 152, 26, 13, C.cream)                                   // the display where the timers show
      + R(10, 38, 156, 80, 14, T.panel)                                    // the door
      + R(18, 42, 140, 70, 10, opts.window || '#c7a488');                  // the window (the game paints over it)
    if (opts.rack !== false) s += L('M26,100 L150,100', 3, '#a8846a');
    // speed flames by the feet: one for Quick, two for Super
    if (tier >= 1) s += `<g transform="translate(64 -1)">${flame(0)}</g>`;
    if (tier >= 2) s += `<g transform="translate(112 -1)">${flame(0)}</g>`;
    return svg(176, 140, '0 0 176 140', s);
  };

  // Dough maker: 150 x 104 (box 150 x 96). Dough lands on the plate at (69,54); the timer dial sits at (127,22).
  PIZZA_ART.maker = function () {
    const s = R(18, 88, 22, 14, 5, C.mintDark) + R(110, 88, 22, 14, 5, C.mintDark)
      + R(2, 4, 146, 90, 18, C.mint)
      + ell(69, 54, 40, 36, C.cream)                                        // the plate
      + `<ellipse cx="69" cy="54" rx="31" ry="27.5" fill="none" stroke="${C.sand}" stroke-width="3"/>`
      + circ(127, 22, 17, C.cream)                                          // the timer's seat
      + R(118, 50, 18, 34, 9, C.cream) + circ(127, 59, 5.2, C.tomato, 2.6) + circ(127, 75, 5.2, C.butter, 2.6);
    return svg(150, 104, '0 0 150 104', s);
  };

  // A size button under a dough maker: 46 x 44, a house button with the dough shape on it.
  PIZZA_ART.sizeButton = function (size) {
    const k = size === 4 ? 0.19 : size === 2 ? 0.21 : 0.24, dy = size === 2 ? -1 : 0;
    return svg(46, 44, '0 0 46 44',
      `<rect x="2" y="6" width="42" height="36" rx="11" fill="${C.ledge}"/>` + R(2, 2, 42, 36, 11, C.cream, 3.2)
      + `<g transform="translate(23 ${20 + dy}) scale(${k})">${PIZZA_ART.pizzaBody(size, true, 3 / k)}</g>`);
  };

  // Topping table: 226 x 132. The pizza sits on the round board at (58,54); the bins go on the right.
  PIZZA_ART.table = function () {
    const s = `<path d="M2,20 L2,112 Q2,126 16,126 L210,126 Q224,126 224,112 L224,20 Z" fill="${C.woodDark}" ${st()}/>`
      + R(2, 2, 222, 108, 16, C.wood)
      + circ(58, 54, 46, C.woodLight) + `<circle cx="58" cy="54" r="37" fill="none" stroke="${C.wood}" stroke-width="3"/>`;
    return svg(226, 132, '0 0 226 132', s);
  };
  // A topping tub: w x (h + 4)
  PIZZA_ART.bin = (w, h) => svg(w, h + 4, `0 0 ${w} ${h + 4}`,
    R(1.75, 1.75, w - 3.5, h + 0.5, 9, C.cream, 3.2) + `<rect x="5.5" y="5.5" width="${w - 11}" height="${h - 7}" rx="6" fill="${C.sand}"/>`);

  // Trash: 78 x 112. A step bin with a lid.
  PIZZA_ART.trash = function () {
    const s = R(58, 98, 16, 8, 3, C.skyDark, 3)
      + P('M12,36 L18,100 Q19,108 27,108 L51,108 Q59,108 60,100 L66,36 Z', C.sky)
      + L('M25,50 L28,94 M39,50 L39,94 M53,50 L50,94', 3, C.skyDark)
      + R(5, 24, 68, 15, 7.5, C.sky)
      + R(28, 12, 22, 13, 6.5, C.cream);
    return svg(78, 112, '0 0 78 112', s);
  };

  // Tip jar: 64 x 84. level 0-3 = how full of coins.
  PIZZA_ART.tipJar = function (level = 0) {
    const id = uid('jar');
    const coin = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.2" fill="${C.butter}" ${st(2.2)}/>`;
    const coins = [[24, 70], [40, 71], [32, 65], [22, 61], [42, 61], [32, 55], [25, 50], [39, 49], [32, 44]].slice(0, [0, 3, 6, 9][level]);
    const jar = 'M14,24 C8,30 8,36 8,44 L8,68 Q8,80 20,80 L44,80 Q56,80 56,68 L56,44 C56,36 56,30 50,24 Z';
    return svg(64, 84, '0 0 64 84',
      `<clipPath id="${id}"><path d="${jar}"/></clipPath>`
      + P(jar, '#eef7f3')
      + `<g clip-path="url(#${id})">${coins.map(([x, y]) => coin(x, y)).join('')}</g>`
      + L(jar)
      + R(12, 12, 40, 13, 6, C.woodLight)
      + R(18, 30, 28, 15, 4, C.cream, 2.6)
      + `<text x="32" y="41.5" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="10.5" text-anchor="middle" fill="${OL}">TIPS</text>`);
  };

  // =====================================================================
  // The room's fittings (the wall, floor and counter are flat bands the game paints edge to edge)
  // =====================================================================
  // The front door: 120 x 230, with a round window. The OPEN / CLOSED sign is hung on it by the game.
  PIZZA_ART.door = function () {
    const s = R(4, 4, 112, 224, 14, C.woodDark)
      + R(14, 14, 92, 214, 8, C.wood)
      + circ(60, 62, 30, '#cfe8f3') + L('M60,32 L60,92 M30,62 L90,62', 3)
      + R(26, 150, 68, 58, 8, C.woodLight, 3)
      + circ(92, 124, 6, C.butter, 3);
    return svg(120, 230, '0 0 120 230', s);
  };
  // The hanging sign: 86 x 52 (the word is real text, put on by the game)
  PIZZA_ART.sign = (open) => svg(86, 52, '0 0 86 52',
    L('M43,3 L20,18 M43,3 L66,18', 2.6) + circ(43, 4, 3, C.cream, 2.4) + R(3, 16, 80, 33, 9, open ? C.green : C.coral));

  // The menu board: 190 x 140. Prices per size, in chalk.
  PIZZA_ART.board = function () {
    const row = (y, size, price) => {
      const k = size === 4 ? 0.14 : size === 2 ? 0.155 : 0.18;
      return `<g transform="translate(46 ${y}) scale(${k})">${PIZZA_ART.pizzaBody(size, true, 3 / k)}</g>`
        + `<path d="M70,${y} h44" stroke="#dbeee2" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 7"/>`
        + `<text x="150" y="${y + 6.5}" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="end" fill="#fffaf3">${price}</text>`;
    };
    const s = R(3, 3, 184, 134, 12, C.wood, 4)
      + R(13, 13, 164, 114, 6, '#5f9479', 3)
      + `<text x="95" y="38" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="middle" fill="#fffaf3" letter-spacing="2">MENU</text>`
      + row(60, 1, 5) + row(84, 2, 9) + row(109, 4, 16);
    return svg(190, 140, '0 0 190 140', s);
  };

  // A shelf of pantry jars: 170 x 92.
  PIZZA_ART.shelf = function (radio) {
    const jar = (x, w, h, fill, lid, extra = '') => R(x, 70 - h, w, h, 7, fill, 3) + R(x + 3, 70 - h - 8, w - 6, 9, 4, lid, 3) + extra;
    const s = jar(14, 30, 38, '#f6a093', C.cream, `<rect x="19" y="46" width="20" height="12" rx="3" fill="${C.cream}"/>`)   // tomato sauce
      + jar(52, 28, 46, C.cream, C.mint, `<circle cx="66" cy="42" r="6" fill="${C.butter}"/>`)                                 // flour
      + jar(88, 26, 32, '#c7e3a5', C.cream)                                                                                    // herbs
      // a little basil pot, or the Cozy Radio once it's bought
      + (radio ? `<g transform="translate(98 14) scale(0.42)">${PIZZA_ART.inner(PIZZA_ART.radio())}</g>`
        : P('M126,46 L156,46 L152,70 L130,70 Z', '#e9a070', 3)
        + P('M141,46 C132,44 128,34 132,26 C140,28 143,36 141,46Z', C.basil, 3) + P('M141,46 C150,44 155,35 151,27 C143,29 139,37 141,46Z', '#86cf6c', 3))
      + R(4, 70, 162, 11, 5, C.wood)
      + P('M22,81 L22,90 M148,81 L148,90', 'none', 3.5);
    return svg(170, 92, '0 0 170 92', s);
  };

  // The rug the customers queue on: any size, rounded, with a stitched line.
  PIZZA_ART.rug = (w, h) => svg(w, h, `0 0 ${w} ${h}`,
    R(2, 2, w - 4, h - 4, 30, C.rug) + `<rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="20" fill="none" stroke="${C.cream}" stroke-width="3.5" stroke-dasharray="12 10" stroke-linecap="round"/>`);

  // The Cozy Radio (shop decor): 160 x 140.
  PIZZA_ART.radio = function () {
    const s = L('M110,46 L138,10', 3.5) + circ(138, 10, 4.5, C.tomato, 3)
      + R(20, 122, 18, 12, 4, C.mintDark, 3) + R(122, 122, 18, 12, 4, C.mintDark, 3)
      + R(8, 44, 144, 82, 20, C.mint, 4)
      + circ(54, 86, 27, C.cream, 3.5) + [[54, 72], [44, 82], [64, 82], [54, 92], [44, 100], [64, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${OL}"/>`).join('')
      + R(94, 62, 44, 20, 6, C.cream, 3) + L('M112,64 L112,80', 3, C.tomato)
      + circ(104, 104, 8, C.butter, 3) + circ(128, 104, 8, C.butter, 3);
    return svg(160, 140, '0 0 160 140', s);
  };
  // A music note drifting up from the radio: 28 x 32
  PIZZA_ART.note = () => svg(28, 32, '0 0 28 32', L('M11,23 L11,6 L23,3 L23,19', 3) + ell(7.5, 24, 5, 4, OL, 0) + ell(19.5, 20, 5, 4, OL, 0));

  // One fairy-light bulb: 16 x 22, in a flat colour (no glow).
  PIZZA_ART.bulb = (col) => svg(16, 22, '0 0 16 22', R(5, 1.5, 6, 6, 2, C.woodDark, 2) + P('M8,7 C13,9 14,14 12.5,17 C11,20.5 5,20.5 3.5,17 C2,14 3,9 8,7Z', col, 2.4));

  // =====================================================================
  // Small things: hearts, coins, stars, smoke, emotes
  // =====================================================================
  PIZZA_ART.heart = (full) => svg(28, 26, '-14 -13 28 26', P(heartD(0, 0.5, 8.4), full ? C.tomato : C.cream, 3));
  PIZZA_ART.coin = () => svg(40, 40, '-20 -20 40 40', circ(0, 0, 16.5, C.butter, 3.4)
    + `<path d="M-6,-6 Q0,-9 6,-6 L0,8 Z" fill="${C.butterDark}" stroke="${C.butterDark}" stroke-width="2" stroke-linejoin="round"/>`);
  PIZZA_ART.star = (full) => svg(56, 56, '-28 -28 56 56', P(star(0, 1.5, 22, 11), full ? C.butter : C.cream, 4));
  // one curl of smoke: 26 x 54
  PIZZA_ART.smoke = (col = '#b9aea4') => svg(26, 54, '0 0 26 54', L('M13,50 C4,42 22,34 13,26 C4,18 22,12 13,4', 5, col));
  // the "ready" tick and the "burning" bang that pop on an oven: 40 x 40
  PIZZA_ART.tick = () => svg(40, 40, '-20 -20 40 40', circ(0, 0, 16, C.green, 3.4) + L('M-7,0.5 L-2,6 L7.5,-5.5', 4.6, C.cream));
  PIZZA_ART.bang = () => svg(40, 40, '-20 -20 40 40', circ(0, 0, 16, C.tomato, 3.4) + L('M0,-8 L0,1.5', 5, C.cream) + `<circle cx="0" cy="8" r="2.8" fill="${C.cream}"/>`);
  // the pause bars, a check mark, a little arrow and a cross, for buttons: 32 x 32
  PIZZA_ART.glyph = function (id, col = OL) {
    const g = {
      pause: `<rect x="-9" y="-10" width="6.5" height="20" rx="2.5" fill="${col}"/><rect x="2.5" y="-10" width="6.5" height="20" rx="2.5" fill="${col}"/>`,
      play: `<path d="M-6,-10 L10,0 L-6,10 Z" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`,
      back: L('M4,-9 L-6,0 L4,9', 4.6, col),
      next: L('M-4,-9 L6,0 L-4,9', 4.6, col),
      cross: L('M-7,-7 L7,7 M7,-7 L-7,7', 4.6, col),
      plus: L('M0,-8 L0,8 M-8,0 L8,0', 5, col),
    }[id];
    return svg(32, 32, '-16 -16 32 32', g);
  };
  // feelings that pop up by a customer's head: 44 x 44 (centre 0,0)
  PIZZA_ART.emoteBody = function (id) {
    switch (id) {
      case 'meh': return P('M0,-13 C7,-4 10,1 10,5 C10,11 5.5,14 0,14 C-5.5,14 -10,11 -10,5 C-10,1 -7,-4 0,-13Z', '#a9d8ef', 3.4);
      case 'grumpy': return L('M-11,-4 C-6,-4 -4,-6 -4,-11 M11,-4 C6,-4 4,-6 4,-11 M-11,4 C-6,4 -4,6 -4,11 M11,4 C6,4 4,6 4,11', 4.6, C.tomato);
      case 'happy': return P(heartD(0, 1, 10), C.tomato, 3.4);
      case 'wow': return P(heartD(-4, 3, 9), C.tomato, 3.4) + P(star(12, -10, 8, 3.2, 4), C.butter, 2.8);
    }
    return '';
  };

  // =====================================================================
  // Sunny, the shop's pizza-slice mascot (logo, tab icon): 120 x 120
  // =====================================================================
  PIZZA_ART.sunnyBody = function () {
    return P('M12,26 Q60,2 108,26 Q112,32 106,38 L66,110 Q60,118 54,110 L14,38 Q8,32 12,26Z', C.cheese, 5)
      + `<path d="M12,26 Q60,2 108,26 Q112,32 106,38 Q60,16 14,38 Q8,32 12,26Z" fill="${C.crust}" ${st(5)}/>`
      + circ(34, 46, 7.5, '#e2594a', 3) + circ(88, 48, 7, '#e2594a', 3) + circ(60, 92, 6.5, '#e2594a', 3)
      + `<ellipse cx="50" cy="58" rx="3.6" ry="5.4" fill="${OL}"/><ellipse cx="70" cy="58" rx="3.6" ry="5.4" fill="${OL}"/>`
      + `<ellipse cx="41" cy="68" rx="6" ry="3.8" fill="${C.blush}"/><ellipse cx="79" cy="68" rx="6" ry="3.8" fill="${C.blush}"/>`
      + L('M54,68 Q57,72 60,68 Q63,72 66,68', 3);
  };
  PIZZA_ART.sunny = () => svg(120, 120, '0 0 120 120', PIZZA_ART.sunnyBody());

  // =====================================================================
  // Chef's whites, drawn in the cast's own 250-unit frame (see pizza-cast.js): the toque sits on
  // the head, the apron tucks under the chin.
  // =====================================================================
  PIZZA_ART.toque = (cx = 100, y = 46) => {
    // y = the top of the head; the band hugs it and the puff rises above
    const b = y + 8;
    return `<g transform="translate(${cx} 0)">`
      + P(`M-30,${b - 20} C-52,${b - 22} -54,${b - 54} -30,${b - 56} C-26,${b - 80} 26,${b - 80} 30,${b - 56} C54,${b - 54} 52,${b - 22} 30,${b - 20} Z`, C.cream, 5)
      + L(`M-13,${b - 26} L-14,${b - 40} M13,${b - 26} L14,${b - 40}`, 3.4, C.ledge)
      + P(`M-33,${b - 22} Q0,${b - 30} 33,${b - 22} L34,${b - 2} Q0,${b - 11} -34,${b - 2} Z`, C.cream, 5)
      + `<path d="M-33.5,${b - 14.5} Q0,${b - 23} 33.5,${b - 14.5} L33.8,${b - 8} Q0,${b - 16.5} -33.8,${b - 8} Z" fill="${C.tomato}"/>`
      + `</g>`;
  };
  PIZZA_ART.apron = (cx = 100) => `<g transform="translate(${cx} 0)">`
    + P('M-17,158 L17,158 L21,180 C34,186 38,204 37,224 Q0,236 -37,224 C-38,204 -34,186 -21,180 Z', C.cream, 4)
    + L('M-21,181 Q0,186 21,181', 3, C.ledge)
    + P('M-12,198 L12,198 L12,208 Q12,216 4,216 L-4,216 Q-12,216 -12,208 Z', C.cream, 3)
    + P(heartD(0, 205.5, 4.2), C.tomato, 0)
    + `</g>`;

  // =====================================================================
  // Shop icons: 100 x 100, the real station shrunk into a circle, with a little badge
  // =====================================================================
  PIZZA_ART.icon = function (id) {
    const put = (body, w, h, k, dx = 0, dy = 0) => `<g transform="translate(${f(50 - w * k / 2 + dx)} ${f(50 - h * k / 2 + dy)}) scale(${k})">${body}</g>`;
    const badge = (kind) => `<g transform="translate(77 77)">${circ(0, 0, 15, kind === 'plus' ? C.green : C.butter, 3.2)}`
      + (kind === 'plus' ? L('M0,-7 L0,7 M-7,0 L7,0', 4.4) : P('M2,-10 L-7,2 L-1,2 L-3,10 L7,-2 L1,-2 Z', C.cream, 2.4)) + `</g>`;
    let b = '';
    switch (id) {
      case 'oven': b = put(inner(PIZZA_ART.oven(0)), 176, 140, 0.5) + badge('plus'); break;
      case 'ovenSpeed': b = put(inner(PIZZA_ART.oven(2, { window: '#ffbe55' })), 176, 140, 0.5) + badge('bolt'); break;
      case 'dough': b = put(inner(PIZZA_ART.maker()), 150, 104, 0.58) + badge('plus'); break;
      case 'doughSpeed': b = put(inner(PIZZA_ART.maker()), 150, 104, 0.58) + badge('bolt'); break;
      case 'table': b = put(inner(PIZZA_ART.table()), 226, 132, 0.4) + badge('plus'); break;
      case 'topSpeed': b = `<g transform="translate(44 50) rotate(-18) scale(1.45)">${TOP.pepperoni(2.4)}</g><g transform="translate(64 34) rotate(20) scale(1.1)">${TOP.basil(3)}</g><g transform="translate(34 72) scale(1.0)">${TOP.mushroom(3.2)}</g>` + badge('bolt'); break;
      case 'shoes': b = `<g transform="translate(50 52)">`
        + P('M-34,-16 C-34,-22 -22,-24 -18,-18 L-8,-6 C2,-2 22,-2 30,6 C36,12 34,20 26,20 L-28,20 C-34,20 -36,14 -34,8 Z', C.tomato, 3.6)
        + `<path d="M-35,12 L33,12 C35,16 32,20 26,20 L-28,20 C-33,20 -36,16 -35,12Z" fill="${C.cream}" ${st(3.6)}/>`
        + L('M-10,-7 L-2,-13 M-1,-4 L7,-10', 3.4, C.cream)
        + L('M-52,-12 L-40,-12 M-56,0 L-42,0 M-52,12 L-42,12', 4) + `</g>`; break;
      case 'tray': b = `<g transform="translate(50 54)">` + ell(0, 8, 42, 16, C.woodLight, 3.6)
        + `<g transform="translate(-17 -2) scale(0.3 0.2)">${PIZZA_ART.dressed(4, ['pepperoni'], 12)}</g><g transform="translate(17 2) scale(0.3 0.2)">${PIZZA_ART.dressed(4, ['basil', 'mushroom'], 12)}</g></g>`; break;
      case 'chairs': case 'radio': b = put(inner(PIZZA_ART.radio()), 160, 140, 0.56, 0, -2); break;
      case 'lights': b = L('M8,30 Q50,58 92,30', 3.4)
        + [[20, 40, C.tomato], [40, 49, C.butter], [60, 49, C.mint], [80, 40, C.sky]].map(([x, y, c]) => `<g transform="translate(${x - 11} ${y - 2}) scale(1.35)">${inner(PIZZA_ART.bulb(c))}</g>`).join(''); break;
      default: b = `<g transform="translate(50 50) scale(2.1)">${TOP[id](2.4)}</g>`;
    }
    return svg(100, 100, '0 0 100 100', b);
  };

  // Everything the kitchen needs, as [key, svg text, width, height] rows (the game loads them as pictures).
  PIZZA_ART.sheet = function () {
    const A = PIZZA_ART, rows = [];
    const add = (k, s, w, h) => rows.push([k, s, w, h]);
    [0, 1, 2].forEach(t => add('oven-' + t, A.oven(t), 176, 140));
    add('maker', A.maker(), 150, 104); add('table', A.table(), 226, 132); add('trash', A.trash(), 78, 112);
    add('bin-tall', A.bin(40, 70), 40, 74); add('bin-short', A.bin(36, 44), 36, 48);
    [0, 1, 2, 3].forEach(l => add('jar-' + l, A.tipJar(l), 64, 84));
    [1, 2, 4].forEach(s => { add('sizebtn-' + s, A.sizeButton(s), 46, 44); add('pizza-' + s + '-raw', A.pizza(s, false), 120, 120); add('pizza-' + s + '-baked', A.pizza(s, true), 120, 120); });
    Object.keys(TOP).forEach(id => add('top-' + id, A.topping(id), 48, 48));
    add('door', A.door(), 120, 230); add('sign-open', A.sign(true), 86, 52); add('sign-closed', A.sign(false), 86, 52);
    add('board', A.board(), 190, 140); add('shelf', A.shelf(), 170, 92); add('shelf-radio', A.shelf(true), 170, 92); add('rug', A.rug(330, 400), 330, 400);
    add('radio', A.radio(), 160, 140); add('note', A.note(), 28, 32);
    [C.tomato, C.butter, C.mint, C.sky, '#f6a05a'].forEach((c, i) => add('bulb-' + i, A.bulb(c), 16, 22));
    add('heart-full', A.heart(true), 28, 26); add('heart-empty', A.heart(false), 28, 26);
    add('coin', A.coin(), 40, 40); add('star-full', A.star(true), 56, 56); add('star-empty', A.star(false), 56, 56);
    add('smoke', A.smoke(), 26, 54); add('smoke-dark', A.smoke('#8d7f76'), 26, 54);
    add('tick', A.tick(), 40, 40); add('bang', A.bang(), 40, 40);
    add('peel', A.peel(), 96, 96); add('sunny', A.sunny(), 120, 120);
    ['pause', 'play', 'back', 'next', 'cross'].forEach(g => add('glyph-' + g, A.glyph(g), 32, 32));
    add('glyph-play-light', A.glyph('play', C.cream), 32, 32); add('glyph-next-light', A.glyph('next', C.greenInk), 32, 32);
    return rows;
  };
  PIZZA_ART.RES = Math.min(3, Math.max(1.5, (window.devicePixelRatio || 1) * 1.25));
  // Queue every picture in a scene's preload(); scenes after the first reuse the loaded ones.
  PIZZA_ART.preload = function (scene) {
    const res = PIZZA_ART.RES;
    PIZZA_ART.sheet().forEach(([key, text, w, h]) => {
      if (scene.textures.exists(key)) return;
      const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
      scene.load.svg(key, url, { width: Math.round(w * res), height: Math.round(h * res) });
    });
  };
})();
