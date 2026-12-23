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
    floor: '#f9e4cb', floorLine: '#f2d8ba',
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
  // a wavy ring (four soft lobes), as a path: the pepper's outline and its hollow middle
  const lobes = (r, wave, n = 4) => {
    let d = '';
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, q = r + wave * Math.cos(n * a); d += (i ? 'L' : 'M') + f(q * Math.sin(a)) + ',' + f(-q * Math.cos(a)); }
    return d + 'Z';
  };
  const TOP = {
    pepperoni: (w) => circ(0, 0, 14.5, '#e2594a', w)
      + [[-5, -5], [5.5, -2], [-2, 6.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c2423a"/>`).join(''),
    // a flat cap and a stubby stem
    mushroom: (w) => P('M-5.5,0 L-6.5,10 C-6.5,15.5 6.5,15.5 6.5,10 L5.5,0 Z', '#fff6e6', w)
      + P('M-15.5,1 C-16,-15.5 16,-15.5 15.5,1 C15.5,5 9,4.5 5.5,2.5 L-5.5,2.5 C-9,4.5 -15.5,5 -15.5,1 Z', '#d9b08a', w)
      + `<circle cx="-6.5" cy="-5" r="2.5" fill="#bf9470"/><circle cx="4.5" cy="-7" r="2" fill="#bf9470"/>`,
    // a dark olive ring with a wide, clear hole
    olive: (w) => circ(0, 0, 13.5, '#5f5670', w) + circ(0, 0, 6.4, '#fff3c9', w * 0.8),
    // a slice of green pepper: a bumpy ring, pale inside
    pepper: (w) => P(lobes(13.8, 1.5), '#7cc86a', w) + P(lobes(7, 1.2), '#e6f5d6', w * 0.8),
    // half a pineapple ring with a little green tuft
    pineapple: (w) => `<g transform="translate(0 5)">`
      + P('M0,-8 C-2,-12 -6,-13 -8,-17 C-3,-17 -1,-15 0,-19 C1,-15 3,-17 8,-17 C6,-13 2,-12 0,-8Z', '#86cf6c', w * 0.8)
      + P('M-15.5,7 A15.5,15.5 0 0 1 15.5,7 L5.5,7 A5.5,5.5 0 0 0 -5.5,7 Z', '#ffd45e', w)
      + `<path d="M-6,0.5 L-9,-3 M0,-1.5 L0,-6 M6,0.5 L9,-3" fill="none" stroke="#e9a52f" stroke-width="2.4" stroke-linecap="round"/></g>`,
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
    if (!baked) {
      // fresh dough: pale, with a dusting of flour (the sauce and cheese show as it bakes)
      const dust = [[-0.44, -0.3, 4], [0.34, -0.44, 3], [0.46, 0.2, 4], [-0.22, 0.44, 3.4], [0.04, -0.06, 3.4], [-0.52, 0.14, 3], [0.14, 0.5, 3], [0.6, -0.14, 3]]
        .map(([x, y, r]) => `<circle cx="${f(cx + x * Rr)}" cy="${f(cy + y * Rr)}" r="${r}" fill="#e8d2a6"/>`).join('');
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#faecd0"/>`
        + `<g clip-path="url(#${id})"><circle cx="${f(cx)}" cy="${f(cy)}" r="${Rr * 0.8}" fill="#fff6e2"/>${dust}</g>`
        + `<path d="${d}" fill="none" ${st(sw)}/>`;
    }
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

  // The wooden peel a pizza is carried on: 150 x 100. The round blade's centre is (50,50); the
  // handle runs off to the right (the game flips it for the other paw).
  PIZZA_ART.peel = () => svg(150, 100, '0 0 150 100',
    R(86, 42, 60, 16, 8, C.wood, 4) + circ(50, 50, 45, C.woodLight, 4) + `<circle cx="50" cy="50" r="36" fill="none" stroke="${C.wood}" stroke-width="3"/>`);
  // The round board Lion shows a pizza off on (front page, end of the day): 96 x 96, and his two paws on it: 120 x 40
  PIZZA_ART.plate = () => svg(96, 96, '-48 -48 96 96', circ(0, 0, 42, C.woodLight, 4) + `<circle cx="0" cy="0" r="33" fill="none" stroke="${C.wood}" stroke-width="3"/>`);
  PIZZA_ART.pawPair = (fur = '#ffcf7a') => svg(120, 40, '-60 -20 120 40',
    [-1, 1].map(d => `<ellipse cx="${d * 41}" cy="2" rx="12" ry="10.5" fill="${fur}" ${st(4.4)}/>`).join(''));
  // One of the chef's paws, gripping the handle: 36 x 32
  PIZZA_ART.paws = (fur = '#ffcf7a') => svg(36, 32, '-18 -16 36 32', `<ellipse cx="0" cy="0" rx="12.5" ry="11" fill="${fur}" ${st(4.4)}/>`);

  // =====================================================================
  // Stations
  // =====================================================================
  // Oven: 196 x 172. A cream enamel pizza oven with a tomato-red door, a handle, two knobs and a
  // stubby chimney, standing on little feet. The body is 196 x 142 from y 20; the window
  // (22,76 152x60) and the timers in the display between the knobs (y 39) are drawn live by the
  // game. tier 0-2 = Hotter Ovens level: flames show in the firebox slot under the window.
  PIZZA_ART.oven = function (tier = 0, opts = {}) {
    const flame = (x, k = 1) => `<g transform="translate(${x} 154) scale(${k * 1.35})">${P('M0,0 C-7,-3 -6,-10 -1.5,-14 C-0.5,-11 2,-11 2,-14.5 C7.5,-10 8,-3 0,0Z', C.butter, 2.6)}</g>`;
    const knob = (x) => circ(x, 39, 10, C.butter, 3.5) + L(`M${x},39 L${x},32.5`, 3.2);
    let s = R(22, 158, 26, 12, 5, C.woodDark) + R(148, 158, 26, 12, 5, C.woodDark)
      + R(86, 6, 24, 20, 4, C.cream) + R(79, 2, 38, 10, 5, C.tomato)        // the chimney and its cap
      + R(2, 20, 192, 142, 18, C.cream)                                      // the enamel body
      + knob(24) + knob(172)
      + R(42, 26, 112, 26, 13, C.sand)                                       // the display where the timers show
      + R(11, 58, 174, 98, 14, C.tomato)                                     // the door
      + R(50, 62, 96, 10, 5, C.cream, 3.2)                                   // its handle
      + R(22, 76, 152, 60, 10, opts.window || '#8d6f5e');                    // the window (the game paints over it)
    // the firebox slot: a plain vent, or flames once the oven is hotter
    s += R(56, 141, 84, 11, 5.5, '#7b4a3c', 3);
    if (tier === 1) s += flame(84) + flame(112);
    if (tier >= 2) s += flame(70, 0.9) + flame(90, 1.15) + flame(108, 1.15) + flame(128, 0.9);
    return svg(196, 172, '0 0 196 172', s);
  };

  // Dough station: 236 x 84. A floury wooden board with a sack of flour and a rolling pin. The
  // dough sits on the flour at (112,38); its timer (only while it's being made) shows at (152,20).
  PIZZA_ART.maker = function () {
    const s = `<rect x="2" y="12" width="232" height="70" rx="14" fill="${C.woodDark}" ${st()}/>`
      + R(2, 2, 232, 72, 14, C.woodLight)
      + `<ellipse cx="112" cy="39" rx="54" ry="27" fill="${C.cream}"/>`
      + [[58, 20], [170, 58], [160, 16], [66, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.cream}"/>`).join('')
      // the flour sack
      + P('M13,62 C9,46 12,34 19,27 L43,27 C50,34 53,46 49,62 Q31,68 13,62Z', C.cream)
      + P('M19,27 C15,19 21,13 31,17 C41,13 47,19 43,27 Z', C.cream)
      + L('M21,27 L41,27', 3) + circ(31, 46, 6.5, C.butter, 2.8)
      // the rolling pin
      + `<g transform="rotate(-62 198 38)">` + R(160, 34, 14, 8, 4, C.woodDark, 3) + R(222, 34, 14, 8, 4, C.woodDark, 3) + R(172, 30, 52, 16, 8, C.wood) + `</g>`;
    return svg(236, 84, '0 0 236 84', s);
  };

  // A size button under a dough station: 78 x 72, a house button with the dough shape on it.
  PIZZA_ART.sizeButton = function (size) {
    const k = size === 4 ? 0.31 : size === 2 ? 0.34 : 0.4, dy = size === 2 ? -2 : 0;
    return svg(78, 72, '0 0 78 72',
      `<rect x="2" y="8" width="74" height="62" rx="15" fill="${C.ledge}"/>` + R(2, 2, 74, 62, 15, C.cream, 3.5)
      + `<g transform="translate(39 ${33 + dy}) scale(${k})">${PIZZA_ART.pizzaBody(size, true, 3.5 / k)}</g>`);
  };

  // Topping table: 220 x 264, seen from the front. The pizza sits on the round board at (110,58);
  // the tubs of toppings fill the rest (the game sets them out).
  PIZZA_ART.table = function () {
    const s = `<path d="M2,20 L2,246 Q2,262 18,262 L202,262 Q218,262 218,246 L218,20 Z" fill="${C.woodDark}" ${st()}/>`
      + R(2, 2, 216, 250, 16, C.wood)
      + circ(110, 58, 50, C.woodLight) + `<circle cx="110" cy="58" r="41" fill="none" stroke="${C.wood}" stroke-width="3"/>`;
    return svg(220, 264, '0 0 220 264', s);
  };
  // A topping tub: w x (h + 4). The toppings are heaped in it by the game.
  PIZZA_ART.bin = (w, h) => svg(w, h + 4, `0 0 ${w} ${h + 4}`,
    `<rect x="1.75" y="5" width="${w - 3.5}" height="${h - 2.75}" rx="12" fill="${C.ledge}" ${st(3.2)}/>`
    + R(1.75, 1.75, w - 3.5, h - 4, 12, C.cream, 3.2) + `<rect x="6.5" y="6.5" width="${w - 13}" height="${h - 13.5}" rx="8" fill="${C.sand}"/>`);

  // Trash: 64 x 92. A small step bin for the floor, in a quiet sage.
  PIZZA_ART.trash = function () {
    const a = '#b9cfae', b = '#97b48d';
    const s = R(48, 80, 13, 7, 3, b, 3)
      + P('M10,30 L15,82 Q16,88 22,88 L42,88 Q48,88 49,82 L54,30 Z', a)
      + L('M21,42 L23,76 M32,42 L32,76 M43,42 L41,76', 3, b)
      + R(4, 20, 56, 13, 6.5, a)
      + R(23, 10, 18, 11, 5.5, C.cream);
    return svg(64, 92, '0 0 64 92', s);
  };

  // A hanging price tag (upgrade screen): 150 x 104, with its string. The words go on at y 40 and 68.
  PIZZA_ART.tag = function (on = true) {
    const d = 'M30,22 L120,22 L146,44 L146,90 Q146,98 138,98 L12,98 Q4,98 4,90 L4,44 Z';
    return svg(150, 104, '0 0 150 104',
      L('M75,32 L75,2', 3)
      + `<path d="${d}" fill="${C.ledge}" transform="translate(0 4)" ${st(3.5)}/>`
      + P(d, on ? C.cream : '#f6ecda') + circ(75, 33, 4.6, C.wall, 3));
  };
  // The slot for something not bought yet: a dashed outline round a faint picture of it.
  PIZZA_ART.ghost = function (art, w, h, r = 16) {
    return svg(w, h, `0 0 ${w} ${h}`,
      `<g opacity=".2">${inner(art)}</g>`
      + `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="${r}" fill="none" stroke="${OL}" stroke-opacity=".5" stroke-width="3.5" stroke-dasharray="11 10" stroke-linecap="round"/>`);
  };
  // The little green "+" that sits on an empty slot: 40 x 40
  PIZZA_ART.plus = () => svg(40, 40, '-20 -20 40 40', circ(0, 0, 16, C.green, 3.4) + L('M0,-7.5 L0,7.5 M-7.5,0 L7.5,0', 4.6));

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
  // The front door: 110 x 160, with a round window.
  PIZZA_ART.door = function () {
    const s = R(3, 3, 104, 157, 13, C.woodDark)
      + R(12, 12, 86, 148, 7, C.wood)
      + circ(55, 50, 25, '#cfe8f3') + L('M55,25 L55,75 M30,50 L80,50', 3)
      + R(26, 92, 58, 52, 7, C.woodLight, 3)
      + circ(86, 84, 5.5, C.butter, 3);
    return svg(110, 160, '0 0 110 160', s);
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
      + row(60, 1, 5) + row(84, 2, 9) + row(109, 4, 16)
      + `<path d="M24,24 l6,3 M24,30 l4,-1 M166,24 l-6,3 M166,30 l-4,-1" fill="none" stroke="#dbeee2" stroke-width="2.4" stroke-linecap="round"/>`;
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

  // The runner Lion walks along, behind the counter: any size.
  PIZZA_ART.runner = (w, h) => svg(w, h, `0 0 ${w} ${h}`,
    R(2, 2, w - 4, h - 4, 26, '#d5e6ee') + `<rect x="13" y="13" width="${w - 26}" height="${h - 26}" rx="16" fill="none" stroke="${C.cream}" stroke-width="3.5" stroke-dasharray="12 10" stroke-linecap="round"/>`);

  // The end of the side counter, dressed: a stack of pizza boxes, a jar of sauce with a spoon and
  // a pot of basil (or the Cozy Radio once it's bought). 236 x 150.
  PIZZA_ART.pantry = function (radio) {
    const box = (y, w = 104) => R(14 + (104 - w) / 2, y, w, 19, 5, C.cream) + L(`M${22 + (104 - w) / 2},${y + 9.5} h${w - 16}`, 3, C.ledge);
    let s = box(122) + box(103, 100) + box(84)
      + circ(66, 93.5, 5, C.tomato, 2.6);
    if (radio) s += `<g transform="translate(128 56) scale(0.62)">${inner(PIZZA_ART.radio())}</g>`;
    else s += L('M176,84 L188,46', 3.5) + ell(190, 40, 7, 9.5, C.cream, 3.2)                       // the spoon
      + R(140, 86, 42, 54, 10, '#f08a7c') + R(144, 77, 34, 11, 5, C.cream, 3.2)
      + R(148, 104, 26, 18, 4, C.cream, 2.8)
      + P('M194,108 L226,108 L222,140 L198,140 Z', '#e9a070')
      + P('M210,108 C200,106 195,94 199,84 C209,87 212,97 210,108Z', C.basil, 3.2) + P('M210,108 C220,106 226,95 222,85 C213,88 208,98 210,108Z', '#86cf6c', 3.2)
      + P('M210,108 C206,98 208,84 212,76 C218,84 216,98 210,108Z', '#7cc86a', 3.2);
    return svg(236, 150, '0 0 236 150', s);
  };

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
  // a curl of steam off a ready pizza: 26 x 54, cream with the house outline
  PIZZA_ART.steam = () => svg(26, 54, '0 0 26 54', L('M13,49 C5,41 21,34 13,26 C5,18 21,12 13,6', 8.5) + L('M13,49 C5,41 21,34 13,26 C5,18 21,12 13,6', 4, C.cream));
  // a burnt pizza's sorry little face: 44 x 30
  PIZZA_ART.burntFace = () => svg(44, 30, '-22 -15 44 30',
    L('M-12,-6 Q-8,-1 -4,-6 M4,-6 Q8,-1 12,-6 M-5,8 Q0,3 5,8', 3.4, '#f3e2c6'));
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
      case 'grumpy': return L('M-11,-4 C-6,-4 -4,-6 -4,-11 M11,-4 C6,-4 4,-6 4,-11 M-11,4 C-6,4 -4,6 -4,11 M11,4 C6,4 4,6 4,11', 5.4, C.tomato);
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
    // y = the top of the head; the band sits down on the forehead and the puff is wide and low
    const b = y + 15;
    return `<g transform="translate(${cx} 0)">`
      + P(`M-37,${b - 14} C-61,${b - 13} -63,${b - 43} -39,${b - 46} C-33,${b - 65} 33,${b - 65} 39,${b - 46} C63,${b - 43} 61,${b - 13} 37,${b - 14} Z`, C.cream, 5)
      + L(`M-15,${b - 24} L-16,${b - 36} M15,${b - 24} L16,${b - 36}`, 3.4, C.ledge)
      + P(`M-41,${b - 19} Q0,${b - 28} 41,${b - 19} L42,${b - 2} Q0,${b - 11} -42,${b - 2} Z`, C.tomato, 5)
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
      case 'oven': b = put(inner(PIZZA_ART.oven(0)), 196, 172, 0.46, -2, -2) + badge('plus'); break;
      case 'ovenSpeed': b = put(inner(PIZZA_ART.oven(2, { window: '#ffc95e' })), 196, 172, 0.46, -2, -2) + badge('bolt'); break;
      case 'dough': b = put(inner(PIZZA_ART.maker()), 236, 84, 0.39, 0, -4) + badge('plus'); break;
      case 'doughSpeed': b = put(inner(PIZZA_ART.maker()), 236, 84, 0.39, 0, -4) + badge('bolt'); break;
      case 'table': b = put(inner(PIZZA_ART.table()), 220, 264, 0.33, -4, 0) + badge('plus'); break;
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
    [0, 1, 2].forEach(t => add('oven-' + t, A.oven(t), 196, 172));
    add('maker', A.maker(), 236, 84); add('table', A.table(), 220, 264); add('trash', A.trash(), 64, 92);
    add('bin-tall', A.bin(64, 140), 64, 144); add('bin-short', A.bin(64, 68), 64, 72);
    add('ghost-oven', A.ghost(A.oven(0), 196, 172, 20), 196, 172); add('ghost-maker', A.ghost(A.maker(), 236, 84), 236, 84); add('ghost-table', A.ghost(A.table(), 220, 264), 220, 264);
    add('ghost-radio', A.ghost(A.radio(), 160, 140, 22), 160, 140); add('plus', A.plus(), 40, 40); add('tag', A.tag(true), 150, 104); add('tag-off', A.tag(false), 150, 104);
    add('pantry', A.pantry(false), 236, 150); add('pantry-radio', A.pantry(true), 236, 150); add('runner', A.runner(640, 132), 640, 132);
    add('steam', A.steam(), 26, 54); add('burnt-face', A.burntFace(), 44, 30); add('icon-shoes', A.icon('shoes'), 100, 100); add('icon-tray', A.icon('tray'), 100, 100);
    [0, 1, 2, 3].forEach(l => add('jar-' + l, A.tipJar(l), 64, 84));
    [1, 2, 4].forEach(s => { add('sizebtn-' + s, A.sizeButton(s), 78, 72); add('pizza-' + s + '-raw', A.pizza(s, false), 120, 120); add('pizza-' + s + '-baked', A.pizza(s, true), 120, 120); });
    Object.keys(TOP).forEach(id => add('top-' + id, A.topping(id), 48, 48));
    add('door', A.door(), 110, 160); add('sign-open', A.sign(true), 86, 52); add('sign-closed', A.sign(false), 86, 52);
    add('board', A.board(), 190, 140); add('shelf', A.shelf(), 170, 92); add('shelf-radio', A.shelf(true), 170, 92); add('rug', A.rug(346, 458), 346, 458);
    add('radio', A.radio(), 160, 140); add('note', A.note(), 28, 32);
    [C.tomato, C.butter, C.mint, C.sky, '#f6a05a'].forEach((c, i) => add('bulb-' + i, A.bulb(c), 16, 22));
    add('heart-full', A.heart(true), 28, 26); add('heart-empty', A.heart(false), 28, 26);
    add('coin', A.coin(), 40, 40); add('star-full', A.star(true), 56, 56); add('star-empty', A.star(false), 56, 56);
    add('smoke', A.smoke(), 26, 54); add('smoke-dark', A.smoke('#8d7f76'), 26, 54);
    add('tick', A.tick(), 40, 40); add('bang', A.bang(), 40, 40);
    add('peel', A.peel(), 150, 100); add('plate', A.plate(), 96, 96); add('sunny', A.sunny(), 120, 120);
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
