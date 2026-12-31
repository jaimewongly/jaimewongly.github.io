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
  // (2026-12-30 glow-up: an evening pizzeria in terracotta, cream and basil; the food keeps its own colours)
  const C = PIZZA_ART.C = {
    ol: OL, cream: '#fffaf3', paper: '#fff4e3', ledge: '#dfd2b6', sand: '#f3e2c6',
    wall: '#bf6f4c', wallBand: '#f4e6ca', tileLine: '#e0c9a2',
    floor: '#dea67b', floorLine: '#c98f64',
    wood: '#c98a52', woodDark: '#8f5a35', woodLight: '#e6b47c',
    tomato: '#c2553a', tomatoDark: '#97412f', coral: '#d9846a', coralLight: '#eeb9a0',
    green: '#9cbf7c', greenDark: '#7fa363', greenInk: '#4a6a39', basil: '#6fbf73',
    mint: '#a9c592', mintDark: '#85a56e', mintLight: '#dbe6c9',
    butter: '#f4c45a', butterDark: '#d89f3c', sky: '#9cc9ea', skyDark: '#7fb0d6',
    crustRaw: '#f8e8c8', crust: '#e9b36b', crustDark: '#d1924a',
    sauceRaw: '#ef8f72', sauce: '#e0583f', cheeseRaw: '#fff3c9', cheese: '#ffd466', cheeseSpot: '#f4ad4c',
    blush: '#ffb0c0', rug: '#97b86f', rugDark: '#76994f', rugEdge: '#e8a640',
    basilDoor: '#6f8f5c', basilDoorDark: '#58744a', amber: '#f2c66a',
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
  const lobes = (r, wave, n = 3) => {
    let d = '';
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, q = r + wave * Math.cos(n * a); d += (i ? 'L' : 'M') + f(q * Math.sin(a)) + ',' + f(-q * Math.cos(a)); }
    return d + 'Z';
  };
  // (2026-12-31 wood-fired makeover: real-ingredient colours, a cupped pepperoni, a sliced mushroom, a torn basil leaf;
  // each still one chunky outlined shape, so it reads at play size)
  const TOP = {
    // cured pepperoni: a deep crimson disc with a darker cupped rim, little fat spots and a glossy sheen
    pepperoni: (w) => circ(0, 0, 14.5, '#a8352a', 0)
      + `<circle cx="0" cy="0" r="11.2" fill="none" stroke="#7c2219" stroke-width="2.6"/>`
      + [[-4.5, -4.5, 2.4, 1.5], [4.5, -1.5, 2, 1.3], [-1.5, 5.4, 2.2, 1.4], [6, 6, 1.4, 1], [-6.9, 2.2, 1.4, 1]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#e7a48d"/>`).join('')
      + L('M-8.6,-5 Q-6.2,-9.2 -1.6,-10', 2.4, '#d6705a') + `<circle cx="2.6" cy="-10" r="1.3" fill="#e08a72"/>`
      + circ(0, 0, 14.5, 'none', w),
    // a slice of mushroom: pale flesh, a brown cap skin round the top, gills under the cap, a stem
    mushroom: (w) => {
      const d = 'M-15,1.5 Q-15.8,-13.5 0,-14.2 Q15.8,-13.5 15,1.5 Q10.5,3.6 5.1,2.7 L5.7,12 Q0,15.6 -5.7,12 L-5.1,2.7 Q-10.5,3.6 -15,1.5Z';
      return `<path d="${d}" fill="#ecd9b2"/>`
        + L('M-13.4,-0.4 Q-13.8,-11.2 0,-12.1 Q13.8,-11.2 13.4,-0.4', 3.8, '#8a5e3c')
        + L('M-9.6,0.6 L-8,-4.6 M-4.8,1.6 L-4,-5.6 M0,1.8 L0,-6.2 M4.8,1.6 L4,-5.6 M9.6,0.6 L8,-4.6', 1.4, '#b8956a')
        + L('M-1.8,4.5 L-2,10', 1.6, '#d8c094')
        + `<path d="${d}" fill="none" ${st(w)}/>`;
    },
    // a black olive ring, with a sheen
    olive: (w) => `<path d="M13,0 A13,12 0 1 1 -13,0 A13,12 0 1 1 13,0Z M5,0 A5,4.4 0 1 0 -5,0 A5,4.4 0 1 0 5,0Z" fill="#3b2c34" fill-rule="evenodd" ${st(w)}/>`
      + L('M-8.6,-5.6 Q-3.8,-9.8 3,-9.4', 2.2, '#86707c'),
    // a ring of green pepper: three soft lobes, a paler inside wall and a little roasted blister
    pepper: (w) => `<path d="${lobes(14.2, 2.2, 3)} ${lobes(8.6, 1.6, 3)}" fill="#3f7d31" fill-rule="evenodd" ${st(w)}/>`
      + `<path d="${lobes(10.4, 1.8, 3)}" fill="none" stroke="#8dbb64" stroke-width="2.2"/>`
      + `<circle cx="-9.4" cy="-6.2" r="1.9" fill="#29461f"/>` + L('M-2.6,-13 Q2.6,-13.4 7,-10.6', 1.8, '#92c26c'),
    // a wedge of pineapple: golden flesh, a deeper rind edge and its fibres
    pineapple: (w) => `<path d="M-13,-15 A28,28 0 0 1 15,13 L1,13 A14,14 0 0 0 -13,-1 Z" fill="#f2b734"/>`
      + L('M-12.2,-11.6 A24.6,24.6 0 0 1 11.6,12.2', 3, '#cc8526')
      + L('M-8,-5 L-5,-10 M-2,1.4 L3.6,-5.4 M4,7.6 L10,4.6', 1.8, '#d8962e')
      + `<circle cx="5.6" cy="-2.6" r="1.4" fill="#a86a24"/>`
      + P('M-13,-15 A28,28 0 0 1 15,13 L1,13 A14,14 0 0 0 -13,-1 Z', 'none', w),
    // a torn fresh basil leaf: a midrib, veins and a sheen
    basil: (w) => `<path d="M-14,11 C-16,-5 -3,-16 14,-13 C16,3 5,15 -14,11Z" fill="#3f7a34"/>`
      + L('M-10.5,8 Q0,-1 11,-10', 1.8, '#28501f') + L('M-4.6,2.6 L-5.4,-4.4 M1.4,-2 L1.6,-8.6 M-1.6,0.4 L4.2,3.6 M5,-5.4 L9.6,-2.6', 1.3, '#28501f')
      + L('M-9.4,-2.6 Q-4,-10 4.4,-11.4', 2.2, '#7cae5f')
      + P('M-14,11 C-16,-5 -3,-16 14,-13 C16,3 5,15 -14,11Z', 'none', w),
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
  // (2026-12-31 wood-fired makeover) A Neapolitan pie: a puffed rim (leopard-spotted once baked), real tomato sauce,
  // and melted mozzarella pools that run together over most of the top, the sauce peeking out at the gaps and the
  // edge. Raw and baked share one layout, so the oven's fade from one to the other looks like the cheese melting.
  // Halves and quarters are the same pie, cut: the crust only shows round the curved edge.
  const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  // a soft round blob (n bumps, jit = how lumpy), as a closed path
  const blob = (x0, y0, r, q, n = 9, jit = 0.28) => {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (1 - jit / 2 + q() * jit); pts.push([x0 + Math.cos(a) * rr, y0 + Math.sin(a) * rr]); }
    let d = `M${f((pts[n - 1][0] + pts[0][0]) / 2)},${f((pts[n - 1][1] + pts[0][1]) / 2)}`;
    pts.forEach((p, i) => { const p2 = pts[(i + 1) % n]; d += ` Q${f(p[0])},${f(p[1])} ${f((p[0] + p2[0]) / 2)},${f((p[1] + p2[1]) / 2)}`; });
    return d + 'Z';
  };
  PIZZA_ART.blob = blob;
  // the cheese: one big pool in the middle and a ring of pools round it that run into it (made once, used by every pizza)
  const CHEESE = (() => {
    const q = seeded(29), R = 72, pools = [blob(0, 0, R * 0.5, q, 11, 0.22)];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3 + (q() - 0.5) * 0.35, rr = R * (0.53 + q() * 0.05), br = R * (0.19 + q() * 0.05);
      pools.push(blob(Math.cos(a) * rr, Math.sin(a) * rr, br, q, 8, 0.34));
    }
    return pools.join(' ');
  })();
  const PIE = {
    raw: { crust: '#f0d9aa', crustLine: '#d8b47a', sauce: '#cf5434', sauceDark: '#a83c24', cheese: '#f9eed2', cheeseEdge: '#e6d2a8', shine: '#fffaf0' },
    baked: { crust: '#dea562', crustLine: '#b87a3c', sauce: '#bd3f27', sauceDark: '#8c2a18', cheese: '#f7e1ac', cheeseEdge: '#dfb56a', shine: '#fff3d4' },
  };
  PIZZA_ART.pizzaBody = function (size, baked, sw = 7.5) {
    const Rr = 72, [cx, cy] = shapeCentre(size, Rr), d = shapePath(size, Rr), id = uid('pz'), K = baked ? PIE.baked : PIE.raw, q = seeded(11);
    let s = `<circle r="${Rr}" fill="${K.crust}"/>`;
    // the sauce, a little uneven where it meets the rim
    s += `<path d="${blob(0, 0, Rr * 0.8, q, 16, 0.05)}" fill="${K.sauce}" stroke="${K.crustLine}" stroke-width="2.4"/>`;
    for (let i = 0; i < 18; i++) { const a = q() * Math.PI * 2, r = Rr * (0.58 + q() * 0.2); s += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(1.4 + q() * 1.4)}" fill="${K.sauceDark}"/>`; }
    // the mozzarella: its pools drawn twice, a shade bigger in a deeper cream first, so the melted edge shows
    s += `<path d="${CHEESE}" fill="${K.cheeseEdge}" stroke="${K.cheeseEdge}" stroke-width="5" stroke-linejoin="round"/><path d="${CHEESE}" fill="${K.cheese}"/>`;
    // the sauce peeking through where the pools didn't quite meet
    [[-0.24, 0.34, 7.2], [0.4, -0.06, 6.4], [-0.02, -0.26, 5.4], [0.18, 0.52, 5.6]].forEach(([x, y, r]) => { s += `<path d="${blob(x * Rr, y * Rr, r, q, 6, 0.4)}" fill="${K.sauce}" stroke="${K.cheeseEdge}" stroke-width="1.6"/>`; });
    if (baked) {
      // golden-brown spots where the cheese caught in the fire
      [[-0.28, -0.16, 5], [0.2, 0.3, 4.4], [0.36, -0.3, 3.6], [-0.42, 0.3, 4], [0.05, -0.5, 3.4], [0.52, 0.08, 3], [-0.1, 0.12, 3]].forEach(([x, y, r], i) => {
        s += `<path d="${blob(x * Rr, y * Rr, r, q, 7, 0.5)}" fill="#e3a650"/>`;
        if (i % 2 === 0) s += `<circle cx="${f(x * Rr + r * 0.4)}" cy="${f(y * Rr + r * 0.3)}" r="1.4" fill="#b97434"/>`;
      });
    }
    // a few flecks of oregano
    [[-0.18, -0.3], [0.3, 0.1], [-0.36, 0.08], [0.1, 0.42], [0.44, -0.18], [-0.06, 0.24]].forEach(([x, y]) => { s += `<circle cx="${f(x * Rr)}" cy="${f(y * Rr)}" r="1.5" fill="#6d7a3a"/>`; });
    // the glaze: one pale curved stroke and one dot on the cheese
    s += `<path d="M${f(-Rr * 0.4)},${f(-Rr * 0.06)} Q${f(-Rr * 0.38)},${f(-Rr * 0.34)} ${f(-Rr * 0.12)},${f(-Rr * 0.42)}" fill="none" stroke="${K.shine}" stroke-width="4" stroke-linecap="round"/>`
      + `<circle cx="${f(Rr * 0.02)}" cy="${f(-Rr * 0.44)}" r="2.4" fill="${K.shine}"/>`;
    if (baked) {
      // the leopard-spotted rim: little clusters of char, a few toasty blisters, and a crisp shine along the top
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + q() * 0.18, r = Rr * (0.86 + q() * 0.08), x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i % 3 === 0) s += `<path d="${blob(x, y, 4.2, q, 6, 0.5)}" fill="#c47d3c"/>`;
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + q() * 1.5)}" fill="#4a2818"/>`;
        if (i % 2) s += `<circle cx="${f(x + 3.4 * Math.cos(a + 1.6))}" cy="${f(y + 3.4 * Math.sin(a + 1.6))}" r="1.3" fill="#6a3c22"/>`;
      }
      s += `<path d="M${f(-Rr * 0.9)},${f(-Rr * 0.12)} Q${f(-Rr * 0.82)},${f(-Rr * 0.62)} ${f(-Rr * 0.4)},${f(-Rr * 0.84)}" fill="none" stroke="#f2cd8e" stroke-width="3.2" stroke-linecap="round"/>`;
    } else {
      // a dusting of flour on the raw rim
      for (let i = 0; i < 14; i++) { const a = q() * Math.PI * 2, r = Rr * (0.86 + q() * 0.08); s += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="1.5" fill="#fbf0d8"/>`; }
    }
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
      + `<g clip-path="url(#${id})"><g transform="translate(${f(cx)} ${f(cy)})">${s}</g></g>`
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

  // The wooden peel a pizza is carried on: 128 x 96. A pale rounded blade (centre 48,48) with a
  // stubby handle off to the right, gripped at (116,48); the game flips it for the other paw.
  PIZZA_ART.peel = () => svg(128, 96, '0 0 128 96',
    R(84, 40, 40, 16, 8, C.wood, 4) + R(4, 4, 88, 88, 20, C.woodLight, 4) + `<rect x="13" y="13" width="70" height="70" rx="13" fill="none" stroke="${C.wood}" stroke-width="3"/>`);
  // The round board Lion shows a pizza off on (front page, end of the day): 96 x 96, and his two paws on it: 120 x 40
  PIZZA_ART.plate = () => svg(96, 96, '-48 -48 96 96', circ(0, 0, 42, C.woodLight, 4) + `<circle cx="0" cy="0" r="33" fill="none" stroke="${C.wood}" stroke-width="3"/>`);
  PIZZA_ART.pawPair = (fur = '#ffcf7a') => svg(120, 40, '-60 -20 120 40',
    [-1, 1].map(d => `<ellipse cx="${d * 41}" cy="2" rx="12" ry="10.5" fill="${fur}" ${st(4.4)}/>`).join(''));
  // One of the chef's paws, gripping the handle: 36 x 32
  PIZZA_ART.paws = (fur = '#ffcf7a') => svg(36, 32, '-18 -16 36 32',
    `<path d="M-13,-4 C-13,-12 -6,-13 0,-13 C7,-13 13,-11 13,-3 L13,4 C13,11 7,13 0,13 C-7,13 -13,11 -13,4 Z" fill="${fur}" ${st(4.2)}/>`
    + `<path d="M-4.5,3 L-4.5,11 M4.5,3 L4.5,11" fill="none" ${st(3)}/>`);

  // =====================================================================
  // Stations
  // =====================================================================
  // Oven: 232 x 186. A cream enamel pizza oven with a deep basil door, a handle, two knobs and a
  // stubby chimney, standing on little feet. The body is 232 x 150 from y 22; the big window
  // (19,76 194x80) is painted live by the game. tier 0-2 = Hotter Ovens level: a firebox drawer
  // slides in between the feet, and the game lights flames in it.
  // (2026-12-31 wood-fired makeover) Now a brick dome oven: a brick flue with a copper cap, the dome laid in brick
  // courses, a cream stone arch round its mouth with the fire burning at the back (the room's light), and a stone
  // hearth on a plinth with a log store. The baking floor (19,76 194x80) is still painted live by the game, and
  // opts.body (the '-hot' blink) warms the bricks. With Hotter Ovens the log store becomes a firebox for the flames.
  // (2026-12-31 second pass, Jaime: the box window still said "electric oven") Now a true dome: no window and no
  // frame, just an open arched mouth (PIZZA_ART.OVEN_MOUTH, painted live by the game with its fire and the pizzas
  // on its floor), a cream stone ring round it with a keystone, the hearth lip in front and the log store below.
  // MOUTH: the arch's left, right, bottom, springline and top, in the drawing's units.
  PIZZA_ART.OVEN_MOUTH = { x0: 19, x1: 213, bot: 156, spring: 94, top: 50 };
  // The arch as a path (inset: grown by that much all round)
  const archD = (M, g = 0) => { const rx = (M.x1 - M.x0) / 2 + g, ry = M.spring - M.top + g, cx = (M.x0 + M.x1) / 2;
    return `M${f(cx - rx)},${M.bot + g} L${f(cx - rx)},${M.spring} A${f(rx)},${f(ry)} 0 0 1 ${f(cx + rx)},${M.spring} L${f(cx + rx)},${M.bot + g} Z`; };
  PIZZA_ART.archD = archD;
  // Flat fire at the back of a mouth: three layers of tongues, under the arch (cx, base y, half width, height)
  const fireD = (cx, by, hw, h, n) => {
    let d = `M${f(cx - hw)},${f(by)}`;
    for (let i = 0; i < n; i++) {
      const xa = cx - hw + (2 * hw) * i / n, xb = cx - hw + (2 * hw) * (i + 1) / n, xm = (xa + xb) / 2, hh = h * (0.7 + 0.3 * Math.sin(i * 2.1 + 1));
      d += ` C${f(xa)},${f(by - hh * 0.5)} ${f(xm - 3)},${f(by - hh * 0.6)} ${f(xm)},${f(by - hh)} C${f(xm + 3)},${f(by - hh * 0.6)} ${f(xb)},${f(by - hh * 0.5)} ${f(xb)},${f(by)}`;
    }
    return d + 'Z';
  };
  PIZZA_ART.fireD = fireD;
  PIZZA_ART.oven = function (tier = 0, opts = {}) {
    const id = uid('ov'), brick = opts.body ? '#dc8462' : '#b9603c', mortar = opts.body ? '#c06a4c' : '#984a2c', hi = opts.body ? '#eea486' : '#cf7c55';
    const M = PIZZA_ART.OVEN_MOUTH, cx = 116;
    const dome = 'M4,160 L4,106 C4,46 52,16 116,16 C180,16 228,46 228,106 L228,160 Z';
    let s = R(104, 2, 24, 24, 3, '#a65434', 3.4) + R(98, 0, 36, 8, 4, '#c98a52', 3.2)   // the flue and its copper cap
      + L('M106,12 L126,12', 2, '#8a4428');
    s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="${brick}"/><g clip-path="url(#${id})">`;
    for (let r = 0; r < 9; r++) {
      const y = 28 + r * 16;
      s += L(`M0,${y} L232,${y}`, 2, mortar);
      for (let x = (r % 2) * 16 - 6; x < 232; x += 32) s += L(`M${x},${y} L${x},${y + 16}`, 2, mortar);
    }
    s += `</g><path d="${dome}" fill="none" ${st(4)}/>`;
    s += L('M20,98 C22,66 42,42 72,30', 4, hi) + `<circle cx="84" cy="26" r="2.4" fill="${hi}"/>`;
    // the stone ring round the mouth, laid as wedge stones, with a keystone
    s += P(archD(M, 12), '#ead7b2', 3.4);
    const rx = (M.x1 - M.x0) / 2 + 12, ry = M.spring - M.top + 12;
    for (let i = 1; i < 9; i++) { const t = Math.PI * i / 9, ca = Math.cos(t), sa = Math.sin(t);
      s += L(`M${f(cx - ca * (rx - 12))},${f(M.spring - sa * (ry - 12))} L${f(cx - ca * rx)},${f(M.spring - sa * ry)}`, 2.4, '#c9b087'); }
    s += L(`M${M.x0 - 12},${M.spring + 22} L${M.x0},${M.spring + 22} M${M.x1},${M.spring + 22} L${M.x1 + 12},${M.spring + 22}`, 2.4, '#c9b087');
    s += P(`M${cx - 11},${M.top - 14} L${cx + 11},${M.top - 14} L${cx + 8},${M.top + 2} L${cx - 8},${M.top + 2} Z`, '#f1e3c4', 3);
    // the mouth: dark, with the fire at the back (the game paints its own over this)
    s += P(archD(M), opts.window || '#3a2219', 3.6);
    s += `<path d="${fireD(cx, 98, 74, 38, 7)}" fill="#d86e2c"/><path d="${fireD(cx, 98, 56, 28, 6)}" fill="#f0a23e"/><path d="${fireD(cx, 98, 32, 16, 4)}" fill="#f8d27a"/>`;
    s += L(`M${M.x0 + 10},${M.bot - 10} L${M.x1 - 10},${M.bot - 10}`, 3, '#6f4a36');
    // the hearth lip, and the plinth under it with its log store (or, with Hotter Ovens, a firebox for the flames)
    s += R(2, 152, 228, 16, 6, '#ddc59c', 3.4) + L('M10,160 L222,160', 2, '#c9b087')
      + R(10, 166, 212, 18, 3, '#a65434', 3.4) + L('M44,167 L44,183 M188,167 L188,183', 2, '#8a4428')
      + R(62, 167, 108, 17, 5, '#3a2219', 3);
    if (tier >= 1) s += `<path d="M70,184 C72,178 80,176 86,174 C92,177 100,177 104,173 C110,177 120,177 126,173 C132,176 140,177 146,174 C152,176 160,178 162,184 Z" fill="#a8482a"/>`;
    else [[80, 177], [98, 178], [116, 177], [134, 178], [152, 177], [89, 172], [107, 172], [125, 172], [143, 172]].forEach(([x, y]) => {
      s += circ(x, y, 6.4, '#c8945c', 2.4) + `<circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="#a07040" stroke-width="1.4"/>`;
    });
    if (opts.flames) s += [96, 116, 136].map(x => `<g transform="translate(${x - 10} 158)">${inner(PIZZA_ART.flame(0))}</g>`).join('');
    return svg(232, 186, '0 0 232 186', s);
  };
  // A flame for the firebox: 20 x 28, orange with a yellow heart. Two frames, so it can flicker.
  PIZZA_ART.flame = (frame) => svg(20, 28, '0 0 20 28', frame
    ? P('M10,26 C2,24 1,16 5,10 C6,13 8,13 8,9 C9,5 11,4 12,2 C13,8 19,12 18,19 C17.5,24 14,26 10,26Z', '#f58b3c', 2.6) + `<path d="M10,24 C6,23 6,18 8.5,15 C9.5,17 11,16 11.5,13 C14,16 14.5,23 10,24Z" fill="${C.butter}"/>`
    : P('M10,26 C3,25 1,18 4,12 C5.5,14 7,13 7.5,10 C8,6 9,4 9.5,2 C12,7 18,11 18,18 C18,23 15,26 10,26Z', '#f58b3c', 2.6) + `<path d="M10,24 C6.5,23.5 5.5,19 8,16 C9,17.5 10.5,17 11,14 C13.5,17 14,23.5 10,24Z" fill="${C.butter}"/>`);

  // Dough station: 264 x 114. A floury wooden board with a little sack of flour and a rolling pin
  // along the top. Three balls of dough wait on it (small, medium, large: the game sets them out and
  // each is a button), over three dustings of flour at x 44, 132, 220.
  // (The kitchen's own boards are the wide one, maker(272, 100): 272 across with the dustings 100 apart, so
  // each ball of dough is a full-size thing to tap.)
  PIZZA_ART.maker = function (w = 264, gap = 88) {
    const d = w - 264, m = w / 2, rx = gap > 88 ? [31, 36, 32] : [33, 36, 39];
    // (2026-12-31 makeover: a cream marble slab, softly veined, on an oak edge, with flour dusted where the dough sits)
    const id = uid('mb');
    const s = `<rect x="2" y="12" width="${w - 4}" height="100" rx="16" fill="#a8703f" ${st()}/>`
      + `<clipPath id="${id}"><rect x="2" y="2" width="${w - 4}" height="100" rx="16"/></clipPath>`
      + `<rect x="2" y="2" width="${w - 4}" height="100" rx="16" fill="#ebe1cb"/>`
      + `<g clip-path="url(#${id})">${L(`M-4,70 C40,58 70,86 120,72 C170,58 200,84 ${w + 4},64`, 2.6, '#d6c7a8')}${L(`M30,-4 C44,30 36,60 60,108`, 1.6, '#d6c7a8')}${L(`M${w - 40},-4 C${w - 60},40 ${w - 30},70 ${w - 50},108`, 1.6, '#cdb48a')}</g>`
      + `<rect x="2" y="2" width="${w - 4}" height="100" rx="16" fill="none" ${st()}/>`
      + [m - gap, m, m + gap].map((x, i) => `<ellipse cx="${x}" cy="52" rx="${rx[i]}" ry="${31 + i * 2}" fill="#f8f0de"/>`).join('')
      + [[m - gap / 2 - 2, 30], [m + gap / 2, 34], [m - gap / 2 + 2, 80], [m + gap / 2 + 2, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#f8f0de"/>`).join('')
      // the rolling pin, lying along the top edge
      + R(150 + d, 10, 12, 8, 4, '#8a5a32', 3) + R(238 + d, 10, 12, 8, 4, '#8a5a32', 3) + R(160 + d, 7, 80, 14, 7, '#d8a674', 3.2) + L(`M${168 + d},11 L${200 + d},11`, 2, '#ecc490');
    return svg(w, 114, `0 0 ${w} 114`, s);
  };
  // A ball of dough: 64 x 54 (the game draws it at three sizes)
  PIZZA_ART.ball = (k = 1) => svg(Math.round(64 * k), Math.round(54 * k), `0 0 ${Math.round(64 * k)} ${Math.round(54 * k)}`,
    ell(32 * k, 28 * k, 32 * k - 4, 27 * k - 5, '#f1d59e', 4)
    + `<path d="M${f(10 * k)},${f(34 * k)} Q${f(32 * k)},${f(48 * k)} ${f(54 * k)},${f(34 * k)}" fill="none" stroke="#e2bf82" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="M${f(15 * k)},${f(23 * k)} Q${f(19 * k)},${f(14 * k)} ${f(29 * k)},${f(12 * k)}" fill="none" stroke="#fbefd4" stroke-width="4" stroke-linecap="round"/><circle cx="${f(36 * k)}" cy="${f(11.5 * k)}" r="${f(2 * k)}" fill="#fbefd4"/>`);
  PIZZA_ART.BALLS = { 1: 0.7, 2: 0.86, 4: 1 };

  // Things that keep a place on the counter until a dough board is bought for it:
  // a mixing bowl with a whisk (150 x 104)...
  PIZZA_ART.bowl = () => svg(150, 104, '0 0 150 104',
    L('M98,44 L128,8', 4) + `<path d="M98,46 C84,36 84,22 92,14 C104,20 106,34 98,46 M98,46 C92,34 96,22 92,14 M98,46 C100,36 104,26 92,14" fill="none" ${st(3)}/>`
    + P('M14,40 L136,40 C136,74 112,96 75,96 C38,96 14,74 14,40Z', '#9cc9ea')
    + `<path d="M24,58 C30,74 46,86 66,89" fill="none" stroke="#c3e0f4" stroke-width="5" stroke-linecap="round"/>`
    + R(8, 32, 134, 14, 7, C.cream) + R(52, 94, 46, 8, 4, '#7fb2d6'));
  // ...a crate of tomatoes (150 x 104)...
  PIZZA_ART.crate = () => {
    const tom = (x, y) => circ(x, y, 15, C.tomato, 3.5) + P(`M${x - 6},${y - 13} L${x},${y - 9} L${x + 6},${y - 13} L${x + 2},${y - 17} L${x - 2},${y - 17}Z`, '#86cf6c', 2.6);
    return svg(150, 104, '0 0 150 104',
      tom(40, 40) + tom(74, 34) + tom(108, 40)
      + R(10, 46, 130, 52, 8, C.woodLight) + L('M12,64 L138,64 M12,81 L138,81', 3, C.wood)
      + R(6, 40, 138, 13, 6, C.wood));
  };
  // ...and a sack of flour (84 x 104)
  PIZZA_ART.sack = () => svg(84, 104, '0 0 84 104',
    P('M22,26 C10,44 8,74 12,92 Q14,100 24,100 L60,100 Q70,100 72,92 C76,74 74,44 62,26 Z', C.cream)
    + P('M24,26 Q18,14 26,8 Q42,14 58,8 Q66,14 60,26 Z', C.cream) + L('M22,26 L62,26', 4, C.tomato)
    + circ(42, 62, 13, C.butter, 3) + `<path d="M42,53 L42,71 M36,58 L42,62 L48,58 M36,65 L42,69 L48,65" fill="none" ${st(2.4)}/>`);

  // A size button (kept for menus): 78 x 72, a house button with the dough shape on it.
  PIZZA_ART.sizeButton = function (size) {
    const k = size === 4 ? 0.31 : size === 2 ? 0.34 : 0.4, dy = size === 2 ? -2 : 0;
    return svg(78, 72, '0 0 78 72',
      `<rect x="2" y="8" width="74" height="62" rx="15" fill="${C.ledge}"/>` + R(2, 2, 74, 62, 15, C.cream, 3.5)
      + `<g transform="translate(39 ${33 + dy}) scale(${k})">${PIZZA_ART.pizzaBody(size, true, 3.5 / k)}</g>`);
  };

  // Topping table: 250 x 276, seen from the front. The pizza sits on the round board at (125,48);
  // the tubs of toppings fill the rest (the game sets them out), above a plain front ledge.
  PIZZA_ART.table = function () {
    // (2026-12-31 makeover: an oak butcher block; second pass, Jaime: the middle was all orange-brown, so now a
    // cream marble top on a sage-painted frame, with an oak board for the pizza)
    const s = `<path d="M2,20 L2,258 Q2,274 18,274 L232,274 Q248,274 248,258 L248,20 Z" fill="#8f9a6c" ${st()}/>`
      + R(2, 2, 246, 264, 16, '#9fab80', 0) + R(10, 8, 230, 250, 11, '#efe6d0', 0)
      + L('M26,120 C60,104 80,140 120,126 C150,116 170,146 214,132 M40,206 C70,196 96,222 140,212 M150,60 C176,56 196,76 226,70', 2.2, '#e0d4b8')
      + R(10, 8, 230, 250, 11, 'none', 2.4) + R(2, 2, 246, 264, 16, 'none')
      + circ(125, 48, 43, '#d9ae76') + `<circle cx="125" cy="48" r="35" fill="none" stroke="#bf9462" stroke-width="3"/>` + L('M96,30 Q104,18 118,14', 3, '#ecc996');
    return svg(250, 276, '0 0 250 276', s);
  };
  // A topping tub: w x (h + 4). The toppings are heaped in it by the game.
  PIZZA_ART.bin = (w, h) => svg(w, h + 4, `0 0 ${w} ${h + 4}`,
    `<rect x="1.75" y="5" width="${w - 3.5}" height="${h - 2.75}" rx="13" fill="#cdb995" ${st(3.2)}/>`
    + R(1.75, 1.75, w - 3.5, h - 4, 13, '#f1e6cf', 3.2) + `<rect x="7" y="7" width="${w - 14}" height="${h - 14.5}" rx="8" fill="#dccaa6"/>`);
  PIZZA_ART.BINS = [[74, 78], [114, 78], [74, 104], [114, 150]];

  // Trash: 64 x 92. A small step bin for the floor, in a quiet sage.
  PIZZA_ART.trash = function () {
    const a = '#b4b8a2', b = '#90957e';   // (2026-12-31: a galvanised pail)
    const s = R(48, 80, 13, 7, 3, b, 3)
      + P('M10,30 L15,82 Q16,88 22,88 L42,88 Q48,88 49,82 L54,30 Z', a)
      + L('M21,42 L23,76 M32,42 L32,76 M43,42 L41,76', 3, b)
      + R(4, 20, 56, 13, 6.5, a)
      + R(23, 10, 18, 11, 5.5, '#c8945c');
    return svg(64, 92, '0 0 64 92', s);
  };

  // The small rug Lion comes home to: 196 x 76, cream with a tomato border.
  PIZZA_ART.lionRug = () => svg(196, 76, '0 0 196 76',
    ell(98, 38, 95, 35, C.tomato, 3.5) + `<ellipse cx="98" cy="38" rx="82" ry="25" fill="${C.cream}"/>`
    + `<ellipse cx="98" cy="38" rx="66" ry="15" fill="none" stroke="${C.coralLight}" stroke-width="3" stroke-dasharray="9 9" stroke-linecap="round"/>`);
  // Things hung on the counter front: a tea towel (44 x 46) and a pizza cutter (34 x 50)
  PIZZA_ART.towel = () => svg(44, 46, '0 0 44 46',
    P('M6,2 L38,2 L38,40 Q30,44 22,40 Q14,36 6,40 Z', C.cream, 3) + `<path d="M7.5,26 L36.5,26 L36.5,32 L7.5,32 Z" fill="${C.tomato}"/>`);
  PIZZA_ART.cutter = () => svg(34, 50, '0 0 34 50',
    R(13, 2, 8, 24, 4, C.tomato, 3) + circ(17, 34, 13, '#e9eef0', 3) + circ(17, 34, 3, C.woodDark, 0));

  // A hanging price tag (upgrade screen): 150 x 104, with its string. The words go on at y 40 and 68.
  PIZZA_ART.tag = function (on = true) {
    const d = 'M30,22 L120,22 L146,44 L146,90 Q146,98 138,98 L12,98 Q4,98 4,90 L4,44 Z';
    return svg(150, 104, '0 0 150 104',
      L('M75,32 L75,2', 3)
      + `<path d="${d}" fill="${C.ledge}" transform="translate(0 4)" ${st(3.5)}/>`
      + P(d, on ? C.cream : '#f6ecda') + circ(75, 33, 4.6, C.wall, 3));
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
      + circ(32, 38, 8.5, C.butter, 2.6));
  };

  // =====================================================================
  // The room's fittings (the wall, floor and counter are flat bands the game paints edge to edge)
  // =====================================================================
  // The front door: 110 x 160, with a round window.
  // (2026-12-31 makeover: an arched oak door in a stone surround, planked, with iron straps, a round window and a brass knob)
  PIZZA_ART.door = function () {
    const s = P('M3,160 L3,54 C3,22 26,3 55,3 C84,3 107,22 107,54 L107,160 Z', '#e2cda4', 3.5)
      + P('M12,160 L12,58 C12,30 31,13 55,13 C79,13 98,30 98,58 L98,160 Z', '#a8703f', 3.5)
      + L('M33,20 L33,158 M55,14 L55,30 M55,74 L55,158 M77,20 L77,158', 2.4, '#8a5a32')
      + R(14, 96, 82, 9, 3, '#6e5a4a', 2.6) + R(14, 132, 82, 9, 3, '#6e5a4a', 2.6)
      + circ(55, 52, 21, '#d8e4cf', 3.4) + L('M55,31 L55,73 M34,52 L76,52', 3) + L('M42,46 Q45,38 52,36', 2.6, '#f3f1e4')
      + circ(86, 118, 5.5, '#d9a441', 3);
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
        + `<path d="M70,${y} h44" stroke="#c9d6c4" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 7"/>`
        + `<text x="150" y="${y + 6.5}" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="end" fill="#f3e8d2">${price}</text>`;
    };
    // (2026-12-31 makeover: a deep green slate in an oak frame, with a chalk-dust smudge)
    const s = R(3, 3, 184, 134, 12, '#a8703f', 4) + L('M16,8 L174,8', 2.4, '#c8945c')
      + R(13, 13, 164, 114, 6, '#3f5247', 3)
      + `<ellipse cx="150" cy="114" rx="16" ry="4.5" fill="#4d6155"/>`
      + `<text x="95" y="38" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="middle" fill="#f3e8d2" letter-spacing="2">MENU</text>`
      + row(60, 1, 5) + row(84, 2, 9) + row(109, 4, 16)
      + `<path d="M24,24 l6,3 M24,30 l4,-1 M166,24 l-6,3 M166,30 l-4,-1" fill="none" stroke="#c9d6c4" stroke-width="2.4" stroke-linecap="round"/>`;
    return svg(190, 140, '0 0 190 140', s);
  };

  // A shelf of pantry jars: 170 x 92.
  // (plant: a potted plant from the decor shop stands at the shelf's left end, where the sauce jar was)
  PIZZA_ART.shelf = function (radio, plant) {
    const jar = (x, w, h, fill, lid, extra = '') => R(x, 70 - h, w, h, 7, fill, 3) + R(x + 3, 70 - h - 8, w - 6, 9, 4, lid, 3) + extra;
    const s = (plant && plant !== 'basil' ? `<g transform="translate(6 6)">${inner(PIZZA_ART.plant(plant))}</g>`
      : P('M20,70 L20,44 Q20,36 26,34 L26,24 L34,24 L34,34 Q40,36 40,44 L40,70 Z', '#d2b64a', 3) + R(24, 18, 12, 8, 3, '#8a5a32', 2.6)
        + `<rect x="23" y="48" width="14" height="12" rx="2" fill="#f3e8d2"/>` + L('M24,40 L24,64', 2, '#e8d27a'))   // olive oil (2026-12-31)
      + jar(52, 28, 46, '#f3e8d2', '#8c9a62', `<circle cx="66" cy="42" r="6" fill="#d9a441"/>`)                                // flour
      + (radio ? '' : jar(88, 26, 32, '#a6b07a', '#c8945c'))                                                                   // dried herbs
      // a little basil pot, or the Cozy Radio once it's bought
      + (radio === 'space' ? '' : radio ? `<g transform="translate(92 6) scale(0.47)">${PIZZA_ART.inner(PIZZA_ART.radio())}</g>`
        : P('M126,46 L156,46 L152,70 L130,70 Z', '#c46a43', 3)
        + P('M141,46 C132,44 128,34 132,26 C140,28 143,36 141,46Z', C.basil, 3) + P('M141,46 C150,44 155,35 151,27 C143,29 139,37 141,46Z', '#86cf6c', 3))
      + R(4, 70, 162, 11, 5, '#a8703f')
      + P('M22,81 L22,90 M148,81 L148,90', 'none', 3.5);
    return svg(170, 92, '0 0 170 92', s);
  };

  // The rug the customers queue on: any size, rounded, with a stitched line.
  // (2026-12-30: basil green with a mustard edge, a cream stitch and little basil sprigs down the middle)
  const sprig = (x, y) => `<g transform="translate(${f(x)} ${f(y)})">`
    + [-58, 0, 58].map(a => `<path transform="rotate(${a}) translate(0 -4)" d="M0,0 C-11,-8 -11,-24 0,-32 C11,-24 11,-8 0,0Z" fill="${C.rugDark}"/>`).join('')
    + `<circle cx="0" cy="0" r="4.5" fill="${C.cream}"/></g>`;
  // (2026-12-31 makeover: a woven olive rug with a cream border of little terracotta diamonds, and three
  // diamond medallions down the middle; the first rug keeps its 'sage' id)
  const dia = (x, y, r, fill) => `<path d="M${f(x)},${f(y - r)} L${f(x + r)},${f(y)} L${f(x)},${f(y + r)} L${f(x - r)},${f(y)} Z" fill="${fill}"/>`;
  const medal = (x, y) => dia(x, y, 30, '#a6b07a') + dia(x, y, 19, '#efe2c2') + dia(x, y, 11, '#c46a43') + `<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="#efe2c2"/>`
    + [[-44, 0], [44, 0], [0, -44], [0, 44]].map(([dx, dy]) => dia(x + dx, y + dy, 6, '#a6b07a')).join('');
  const rugBody = (w, h) => {
    let s = R(2, 2, w - 4, h - 4, 22, '#efe2c2');
    for (let x = 36; x < w - 24; x += 34) s += dia(x, 12, 5, '#c46a43') + dia(x, h - 12, 5, '#c46a43');
    for (let y = 44; y < h - 30; y += 34) s += dia(12, y, 5, '#c46a43') + dia(w - 12, y, 5, '#c46a43');
    s += `<rect x="22" y="22" width="${w - 44}" height="${h - 44}" rx="12" fill="#8c9a62" ${st(3)}/>`
      + `<rect x="34" y="34" width="${w - 68}" height="${h - 68}" rx="7" fill="none" stroke="#a6b07a" stroke-width="3.5"/>`;
    return s + (h > 200 ? [h * 0.28, h * 0.5, h * 0.72].map(y => medal(w / 2, y)).join('') : medal(w / 2, h / 2));
  };
  PIZZA_ART.rug = (w, h) => svg(w, h, `0 0 ${w} ${h}`, rugBody(w, h));

  // The runner behind the counter, where Lion stands: any size.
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

  // The warming rack: 256 x 100. A little hot cupboard in the ovens' enamel and basil, with two warm
  // glass bays. The game draws the waiting pizzas in the bays.
  PIZZA_ART.warmer = function (ct) {
    // (2026-12-31 makeover: an oak hot cupboard with an olive face and two warm stone bays)
    const bay = (x) => R(x, 14, 108, 64, 8, '#f6dca0', 3.2) + L(`M${x + 9},70 h90`, 3, '#e3b862');
    const s = R(24, 88, 28, 10, 4, '#8a5a32', 3) + R(204, 88, 28, 10, 4, '#8a5a32', 3)
      + R(2, 2, 252, 88, 16, '#a8703f')
      + R(9, 7, 238, 78, 13, (ct && ct.front) || '#9aa982')
      + bay(16) + bay(132);
    return svg(256, 100, '0 0 256 100', s);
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
  PIZZA_ART.heart = (full) => svg(28, 26, '-14 -13 28 26', P(heartD(0, 0.5, 8.4), full ? '#e2594a' : C.cream, 3));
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
  PIZZA_ART.bang = () => svg(40, 40, '-20 -20 40 40', circ(0, 0, 16, '#e5534b', 3.4) + L('M0,-8 L0,1.5', 5, C.cream) + `<circle cx="0" cy="8" r="2.8" fill="${C.cream}"/>`);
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
  // Sunny, the shop's pizza-slice logo (title sign, tab icon): 120 x 120 (2026-12-30: no face, just a good slice)
  // =====================================================================
  PIZZA_ART.sunnyBody = function () {
    return P('M12,26 Q60,2 108,26 Q112,32 106,38 L66,110 Q60,118 54,110 L14,38 Q8,32 12,26Z', C.cheese, 5)
      + `<path d="M12,26 Q60,2 108,26 Q112,32 106,38 Q60,16 14,38 Q8,32 12,26Z" fill="${C.crust}" ${st(5)}/>`
      + circ(36, 50, 7.5, '#e2594a', 3) + circ(84, 52, 7, '#e2594a', 3) + circ(58, 72, 6.5, '#e2594a', 3) + circ(60, 94, 5.5, '#e2594a', 3)
      + P('M38,74 C34,66 42,62 46,66 C48,70 44,76 38,74Z', C.basil, 2.6) + P('M76,72 C80,64 72,61 69,65 C67,69 70,74 76,72Z', C.basil, 2.6);
  };
  PIZZA_ART.sunny = () => svg(120, 120, '0 0 120 120', PIZZA_ART.sunnyBody());

  // =====================================================================
  // Chef's whites, drawn in the cast's own 250-unit frame (see pizza-cast.js): the toque sits on
  // the head, the apron tucks under the chin.
  // =====================================================================
  PIZZA_ART.toque = (cx = 100, y = 46) => {
    // y = the top of the head. A narrow hat: its band sits on the crown, between the ears, with a tall puff.
    const b = y + 13;
    return `<g transform="translate(${cx} 0)">`
      + P(`M-24,${b - 14} C-43,${b - 14} -45,${b - 44} -27,${b - 48} C-24,${b - 70} 24,${b - 70} 27,${b - 48} C45,${b - 44} 43,${b - 14} 24,${b - 14} Z`, C.cream, 5)
      + L(`M-10,${b - 24} L-11,${b - 38} M10,${b - 24} L11,${b - 38}`, 3.4, C.ledge)
      + P(`M-28,${b - 19} Q0,${b - 26} 28,${b - 19} L29,${b - 3} Q0,${b - 10} -29,${b - 3} Z`, C.tomato, 5)
      + `</g>`;
  };
  // The chef's apron, the way the arcade's other cooks wear theirs: a bib that ends above the legs, on two
  // straps that go up over his shoulders, with a little heart pocket.
  PIZZA_ART.apron = (cx = 100) => `<g transform="translate(${cx} 0)">`
    + `<path d="M-24,178 L-38,158 M24,178 L38,158" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="M-24,178 L-38,158 M24,178 L38,158" fill="none" stroke="${C.cream}" stroke-width="5.4" stroke-linecap="round"/>`
    + P('M-30,174 H30 L36,214 Q0,225 -36,214 Z', C.cream, 4)
    + L('M-33,205 Q0,215 33,205', 3, C.ledge)
    + P('M-12,184 L12,184 L12,194 Q12,202 4,202 L-4,202 Q-12,202 -12,194 Z', C.cream, 3)
    + P(heartD(0, 191.5, 4.2), C.tomato, 0)
    + `</g>`;

  // =====================================================================
  // The side counters (version 3, 2026-12-27): the breadstick oven and its row of plates on a cart by the queue,
  // and the drink machine on its own little cart on the right, by the dough boards
  // =====================================================================
  // A cart: w x 84, a deep counter top (things stand on it in two rows) and a front panel in the counter's woods.
  PIZZA_ART.cart = (w = 272, ct) => svg(w, 84, `0 0 ${w} 84`,
    R(10, 36, w - 20, 46, 8, (ct && ct.front) || '#9aa982') + L(`M22,58 h${w - 44}`, 3, (ct && ct.panel) || '#848f6a')
    + R(2, 2, w - 4, 40, 9, '#ebdfc4') + L(`M12,32 h${w - 24}`, 2.6, '#d5c4a1'));   // (2026-12-31 second pass: a cream stone top on a sage cart)
  // Drink-machine spots: where each cup stands, from the machine's middle (1, 2 or 3 cups).
  // (2026-12-27: a little closer together, so the machine fits on its own cart by the dough boards.)
  PIZZA_ART.CUP_X = { 1: [0], 2: [-24, 24], 3: [-35, 0, 35] };
  // The drink machine: w x 118 (132 for the shop's pictures; 120 in the kitchen). A mint fountain with a cream
  // face, a sign with a lemonade cup on it, one nozzle over each cup spot and a drip tray the cups stand on
  // (their bottoms at y 106).
  PIZZA_ART.drinkMachine = function (n = 1, w = 132) {
    const m = w / 2, xs = PIZZA_ART.CUP_X[n].map(x => m + x), X = (x) => f(m + x - 66);
    // (2026-12-31 makeover: a big glass jar of lemonade with lemon slices, on an oak stand with a brass tap bar)
    const id = uid('lj'), jar = `M${18},14 Q18,6 26,6 L${w - 26},6 Q${w - 18},6 ${w - 18},14 L${w - 16},46 Q${w - 16},54 ${w - 24},54 L24,54 Q16,54 16,46 Z`;
    let s = R(16, 60, w - 32, 48, 5, '#e6d6b4', 3.4)   // the stand's back, behind the cups
      + R(8, 50, w - 16, 14, 4, '#a8703f', 3.4)
      + `<clipPath id="${id}"><path d="${jar}"/></clipPath><path d="${jar}" fill="#e8eee0"/>`
      + `<g clip-path="url(#${id})"><rect x="0" y="18" width="${w}" height="40" fill="#f3cf62"/>`
      + [[m - 22, 34], [m + 16, 40], [m - 2, 28]].map(([x, y]) => circ(x, y, 8, '#f8e39a', 2.2) + L(`M${x},${y - 6} L${x},${y + 6} M${x - 6},${y} L${x + 6},${y}`, 1.4, '#e3b84a')).join('')
      + `<circle cx="${m + 30}" cy="26" r="3.6" fill="#7a9a4a"/></g>`
      + `<path d="${jar}" fill="none" ${st(3.6)}/>` + L('M26,14 L26,44', 3, '#fbf6ea')
      + R(m - 26, 1, 52, 9, 4, '#c8945c', 3)
      + R(12, 48, w - 24, 12, 6, '#d9a441', 3.2);
    xs.forEach(x => { s += R(x - 6, 56, 12, 12, 3, '#d9a441', 3); });
    // the drip tray, with its grille
    s += R(2, 104, w - 4, 12, 6, '#c8945c', 3.4) + L(`M16,110 h${w - 32}`, 2.6, '#a8703f');
    return svg(w, 118, `0 0 ${w} 118`, s);
  };
  // A glass of lemonade: 34 x 48 (2026-12-31 second pass, Jaime: a glass, not a fast-food cup). A clear tumbler
  // of pale lemonade with a lemon wheel on its rim, a sprig of mint and a paper straw in the decor look's colour
  // (look: { band }). full = false is the empty glass (a glass being poured is painted live by the game: see
  // RushScene.drawDynamic, which uses GLASS_BODY and LEMON_TOP).
  PIZZA_ART.GLASS_BODY = [[5, 10], [29, 10], [27, 46], [7, 46]];
  PIZZA_ART.LEMON_TOP = 16;   // how high the lemonade comes in a full glass
  PIZZA_ART.CUP_LOOK = { cup: '#fffaf3', band: '#e5534b', plate: '#fffaf3', rim: '#e5534b' };
  PIZZA_ART.LEMONADE = '#f8e590'; PIZZA_ART.GLASS = '#e6f1ea';
  const glassAt = (y) => { const k = (y - 10) / 36; return [5 + 2 * k, 29 - 2 * k]; };
  PIZZA_ART.glassAt = glassAt;
  PIZZA_ART.cup = function (look, full = true) {
    const B = PIZZA_ART.GLASS_BODY, body = 'M' + B.map(q => q.join(',')).join(' L') + ' Z';
    let s = '';
    if (full) s += L('M19,18 L24,1', 5, OL) + L('M19,18 L24,1', 2.4, look.band);   // the straw, behind the rim
    s += `<path d="${body}" fill="${PIZZA_ART.GLASS}"/>`;
    if (full) {
      const t = PIZZA_ART.LEMON_TOP, [l, r] = glassAt(t);
      s += `<path d="M${f(l + 0.6)},${t} L${f(r - 0.6)},${t} L26.8,43 L7.2,43 Z" fill="${PIZZA_ART.LEMONADE}"/>`
        + L(`M${f(l + 1.5)},${t} L${f(r - 1.5)},${t}`, 1.6, '#e8c95a')
        + `<rect x="11" y="24" width="7" height="7" rx="2" fill="#fbf0bd" transform="rotate(-12 14.5 27.5)"/><rect x="17" y="31" width="6" height="6" rx="2" fill="#fbf0bd" transform="rotate(10 20 34)"/>`;   // two ice cubes
    }
    s += R(7.5, 42, 19, 4, 1.5, '#d6e6dd', 0);                    // the thick glass bottom
    s += L('M9,14 L10.5,38', 2.2, '#f8fbf3') + L('M25,14 L24.6,19', 2.2, '#f8fbf3');   // two flat glints
    s += `<path d="${body}" fill="none" ${st(3)}/>`;
    if (full) {
      // the lemon wheel on the rim, and the mint sprig
      s += circ(27, 11, 6.4, '#f4cf4e', 2.4) + `<circle cx="27" cy="11" r="4" fill="#fbe9a0"/>`
        + L('M27,7.4 L27,14.6 M23.6,11 L30.4,11 M24.6,8.6 L29.4,13.4 M29.4,8.6 L24.6,13.4', 1.1, '#e0b43c')
        + P('M9,9 C6,4 9,1 13,2 C13,6 12,8 9,9Z', '#79a85a', 2) + P('M10,9 C11,4 15,3 17,5 C15,8 13,9 10,9Z', '#8fbf6a', 2);
    }
    return svg(34, 48, '0 0 34 48', s);
  };
  // Breadsticks (2026-12-31 second pass, Jaime: "pretty much a pill shape with no features"): one golden twist of
  // dough, 56 x 14, with its spiral, browned tips and a few leopard spots, a butter-glaze glint, and garlic-butter
  // flecks of parsley and flaky salt on top. col: its dough colour (raw dough is pale, with no spots or flecks).
  const stick = (x, y, rot, k = 1, col = C.crust) => {
    const raw = col === C.crustRaw, dark = raw ? '#e6cfa2' : '#c98a3e', tip = raw ? '#efdcb4' : '#b8742f';
    let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">`
      + `<path d="M-26,0 C-26,-4 -23,-6.4 -19,-6 C-12,-7.4 -6,-5 0,-6.2 C6,-7.4 12,-5 19,-6 C23,-6.4 26,-4 26,0 C26,4 23,6.4 19,6 C12,7.4 6,5 0,6.2 C-6,7.4 -12,5 -19,6 C-23,6.4 -26,4 -26,0Z" fill="${col}"/>`
      + `<path d="M-26,0 C-26,-4 -23,-6.4 -19,-6 L-17,-6 L-21,6 L-19,6 C-23,6.4 -26,4 -26,0Z M26,0 C26,-4 23,-6.4 19,-6 L21,-6 L17,6 L19,6 C23,6.4 26,4 26,0Z" fill="${tip}"/>`
      + [-14, -5, 4, 13].map(xx => `<path d="M${xx + 3},-6 C${xx + 1},-2 ${xx - 1},2 ${xx - 3},6" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    if (!raw) s += L('M-15,-3 C-8,-4.4 4,-4.4 14,-3', 1.8, '#f6d99a')
      + [[-9, 2.6], [8, 2.2], [-21, 1.2]].map(([a, b2]) => `<circle cx="${a}" cy="${b2}" r="1.1" fill="#9a5a26"/>`).join('')
      + [[-11, -2], [1, -1.4], [11, -2.2], [-3, 2.4]].map(([a, b2]) => `<rect x="${a - 1.1}" y="${b2 - 0.8}" width="2.2" height="1.6" rx=".6" fill="#5f9440"/>`).join('')
      + [[-6, -3], [6, -3.2], [16, 1.6], [-17, -1.4]].map(([a, b2]) => `<rect x="${a - 0.9}" y="${b2 - 0.9}" width="1.8" height="1.8" rx=".3" fill="#fbf3e0"/>`).join('');
    s += `<path d="M-26,0 C-26,-4 -23,-6.4 -19,-6 C-12,-7.4 -6,-5 0,-6.2 C6,-7.4 12,-5 19,-6 C23,-6.4 26,-4 26,0 C26,4 23,6.4 19,6 C12,7.4 6,5 0,6.2 C-6,7.4 -12,5 -19,6 C-23,6.4 -26,4 -26,0Z" fill="none" ${st(2.6)}/>`;
    return s + '</g>';
  };
  PIZZA_ART.stickBody = stick;
  // The breadstick oven: 102 x 116 (2026-12-31 second pass, Jaime: it looked like a red toaster). A little brick
  // dome of its own, like the big ovens: an arched mouth with a fire at the back (the game bakes the sticks in it),
  // a stone hearth lip, and a brick base with a brass timer dial and a name plate with a breadstick on it.
  // STICK_OVEN: its size, its mouth (x, y, w, h: the arch's box) and its dial (x, y, r), for the game's live drawing.
  PIZZA_ART.STICK_OVEN = { w: 102, h: 116, win: [10, 18, 82, 50], knob: [28, 91, 11] };
  PIZZA_ART.STICK_MOUTH = { x0: 12, x1: 90, bot: 68, spring: 42, top: 20 };
  PIZZA_ART.stickOven = function () {
    const id = uid('so'), M = PIZZA_ART.STICK_MOUTH, dome = 'M3,74 L3,50 C3,20 24,4 51,4 C78,4 99,20 99,50 L99,74 Z';
    let s = R(14, 106, 18, 8, 3, '#8a5a32', 3) + R(70, 106, 18, 8, 3, '#8a5a32', 3);
    s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><path d="${dome}" fill="#b9603c"/><g clip-path="url(#${id})">`;
    for (let r = 0; r < 6; r++) { const y = 12 + r * 12; s += L(`M0,${y} L102,${y}`, 1.8, '#984a2c'); for (let x = (r % 2) * 12 - 4; x < 102; x += 24) s += L(`M${x},${y} L${x},${y + 12}`, 1.8, '#984a2c'); }
    s += `</g><path d="${dome}" fill="none" ${st(3.6)}/>` + L('M12,44 C14,28 24,16 38,11', 3, '#cf7c55');
    s += P(PIZZA_ART.archD(M, 7), '#ead7b2', 3) + P('M46,7 L56,7 L54.5,17 L47.5,17 Z', '#f1e3c4', 2.6);
    s += P(PIZZA_ART.archD(M), '#3a2219', 3.2)
      + `<path d="${PIZZA_ART.fireD(51, 44, 30, 18, 4)}" fill="#d86e2c"/><path d="${PIZZA_ART.fireD(51, 44, 18, 10, 3)}" fill="#f0a23e"/>`
      + `${stick(51, 53, -3, 0.8, C.crustRaw)}${stick(51, 61, 2, 0.8, C.crustRaw)}`;
    // the hearth lip and the brick base, with the brass dial and the name plate
    s += R(1, 66, 100, 10, 4, '#ddc59c', 3) + R(4, 74, 94, 34, 8, '#a65434', 3.4) + L('M30,76 L30,106 M70,76 L70,106', 1.8, '#8a4428')
      + circ(28, 91, 11, '#d9a441', 3.2) + `<circle cx="28" cy="91" r="6.5" fill="#f1cf7a"/>` + L('M28,91 L28,83', 2.8)
      + R(46, 82, 46, 18, 7, '#f3e8d2', 2.8) + stick(69, 91, 0, 0.62);
    return svg(102, 116, '0 0 102 116', s);
  };
  // A plate of breadsticks: 64 x 40 (look: { plate, rim } from the decor shop): three twists on a fold of
  // parchment, on a plate.
  PIZZA_ART.sticksPlate = (look) => svg(64, 40, '0 0 64 40',
    ell(32, 27, 29, 11, look.plate, 3.2) + `<ellipse cx="32" cy="27" rx="21.5" ry="6.6" fill="none" stroke="${look.rim}" stroke-width="2.4"/>`
    + P('M10,25 L30,12 L56,20 L36,34 Z', '#f3e2bd', 2.4) + L('M30,12 L36,34', 1.4, '#dcc391')
    + stick(30, 23, -12, 0.84) + stick(34, 17, 8, 0.84) + stick(31, 11, -4, 0.8));
  // A drink and a plate of breadsticks for order bubbles and shop cards are the same drawings.

  // =====================================================================
  // Decor-shop looks
  // =====================================================================
  // The queue rug, in a style: sage (the first one: basil, see PIZZA_ART.rug), apricot (the old first one), rosy dots,
  // sky hearts or butter daisies.
  PIZZA_ART.rugStyled = function (w, h, style) {
    const fill = { sage: C.rug, apricot: '#f2c4a0', dots: '#f6c8c0', hearts: '#cfe3f6', flowers: '#ffe7a8' }[style] || C.rug;
    if (style && style !== 'sage') return svg(w, h, `0 0 ${w} ${h}`, PIZZA_ART.kilim(w, h, style));
    let s = style === 'sage' || !style ? rugBody(w, h) : R(2, 2, w - 4, h - 4, 30, fill);
    const spots = [];
    for (let y = 60, r = 0; y < h - 40; y += 74, r++) for (let x = 54 + (r % 2) * 46; x < w - 36; x += 92) spots.push([x, y]);
    if (style === 'dots') s += spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.cream}"/>`).join('');
    if (style === 'hearts') s += spots.map(([x, y]) => `<path d="${heartD(x, y, 8)}" fill="${C.cream}"/>`).join('');
    if (style === 'flowers') s += spots.map(([x, y]) => [0, 72, 144, 216, 288].map(a => { const r = a * Math.PI / 180; return `<circle cx="${f(x + 8 * Math.sin(r))}" cy="${f(y - 8 * Math.cos(r))}" r="6" fill="${C.cream}"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.butterDark}"/>`).join('');
    if (style !== 'sage' && style) s += `<rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="20" fill="none" stroke="${C.cream}" stroke-width="3.5" stroke-dasharray="12 10" stroke-linecap="round"/>`;
    return svg(w, h, `0 0 ${w} ${h}`, s);
  };
  // The menu board, in a style: green chalk (the first), night chalk, cream card or a rose board.
  PIZZA_ART.boardStyled = function (style) {
    const S = { chalk: ['#5f9479', '#fffaf3', '#dbeee2', C.wood], navy: ['#4a5878', '#fffaf3', '#cdd6ea', C.woodDark],
      cream: [C.cream, OL, C.ledge, C.tomato], rose: ['#8c3f4b', '#fffaf3', '#e2b9b6', C.wood] }[style] || null;
    if (!S) return PIZZA_ART.board();
    const [face, ink, dash, frame] = S;
    const row = (y, size, price) => {
      const k = size === 4 ? 0.14 : size === 2 ? 0.155 : 0.18;
      return `<g transform="translate(46 ${y}) scale(${k})">${PIZZA_ART.pizzaBody(size, true, 3 / k)}</g>`
        + `<path d="M70,${y} h44" stroke="${dash}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 7"/>`
        + `<text x="150" y="${y + 6.5}" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="end" fill="${ink}">${price}</text>`;
    };
    const s = R(3, 3, 184, 134, 12, frame, 4)
      + R(13, 13, 164, 114, 6, face, 3)
      + `<text x="95" y="38" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="19" text-anchor="middle" fill="${ink}" letter-spacing="2">MENU</text>`
      + row(60, 1, 5) + row(84, 2, 9) + row(109, 4, 16)
      + `<path d="M24,24 l6,3 M24,30 l4,-1 M166,24 l-6,3 M166,30 l-4,-1" fill="none" stroke="${dash}" stroke-width="2.4" stroke-linecap="round"/>`;
    return svg(190, 140, '0 0 190 140', s);
  };
  // The hanging OPEN / CLOSED sign, in a style: 96 x 64 (the word is real text, put on by the game, at the
  // middle of the plate: SIGN_TEXT_Y). plain is the first little sign, drawn by PIZZA_ART.sign.
  PIZZA_ART.SIGN_TEXT_Y = { plain: 5, star: 7.5, slice: 4, heart: 6 };
  PIZZA_ART.signStyled = function (open, style) {
    const col = open ? C.green : C.coral, str = L('M48,3 L26,20 M48,3 L70,20', 2.6) + circ(48, 4, 3, C.cream, 2.4);
    let s = str;
    if (style === 'star') s += P(star(48, 40, 26, 17, 5), C.butter, 3.4) + R(16, 30, 64, 22, 8, col, 3);
    else if (style === 'slice') s += P('M12,20 Q48,8 84,20 L52,62 Q48,66 44,62 Z', C.cheese, 3.4) + P('M12,20 Q48,8 84,20 Q86,25 82,28 Q48,16 14,28 Q10,25 12,20Z', C.crust, 3) + R(18, 26, 60, 21, 8, col, 3);
    else if (style === 'heart') s += P(heartD(48, 36, 22), C.tomato, 3.4) + R(18, 29, 60, 21, 8, col, 3);
    else s += R(8, 18, 80, 36, 9, col);
    return svg(96, 64, '0 0 96 64', s);
  };
  // The counter cloth: a scalloped edge draped along the oven counter's front, any width x 44.
  PIZZA_ART.cloth = function (w, style) {
    const S = { tomato: [C.tomato, C.cream], mint: ['#7f8f55', '#efe2c2'], lace: ['#f3e6cc', '#c4623e'] }[style];   // (2026-12-31: olive sprigs, and lace with terracotta eyelets)
    if (!S) return svg(w, 44, `0 0 ${w} 44`, '');
    const [fill, spot] = S, sc = 36;
    let d = `M0,2 L${w},2 L${w},24`;
    for (let x = w; x > 0; x -= sc) d += ` Q${f(x - sc / 2)},44 ${f(Math.max(0, x - sc))},24`;
    d += ' Z';
    let s = `<path d="${d}" fill="${fill}" ${st(3.2)}/>`;
    for (let x = sc / 2; x < w; x += sc) {
      if (style === 'lace') s += `<circle cx="${f(x)}" cy="27" r="4" fill="none" stroke="${spot}" stroke-width="2.4"/>` + `<circle cx="${f(x + sc / 2)}" cy="17" r="2" fill="${spot}"/>`;
      else if (style === 'mint') s += L(`M${f(x)},30 L${f(x)},12`, 2, spot) + [17, 23].map(y => P(`M${f(x)},${y} C${f(x - 7)},${y - 1} ${f(x - 7)},${y - 6} ${f(x - 1)},${y - 4}Z M${f(x)},${y} C${f(x + 7)},${y - 1} ${f(x + 7)},${y - 6} ${f(x + 1)},${y - 4}Z`, spot, 0)).join('');
      else s += `<circle cx="${f(x)}" cy="26" r="3.4" fill="${spot}"/>`;
    }
    return svg(w, 44, `0 0 ${w} 44`, s);
  };
  // A potted plant for the shelf: 44 x 64 (feet on y 64).
  PIZZA_ART.plant = function (style) {
    const pot = P('M8,42 L36,42 L33,63 L11,63 Z', '#e9a070', 3) + R(5, 38, 34, 8, 3, '#f3b88a', 3);
    let s = '';
    if (style === 'fern') s = [[-34, 22], [-14, 18], [8, 18], [28, 22]].map(([a]) => `<g transform="translate(22 40) rotate(${a})">${P('M0,0 C-7,-10 -6,-26 0,-34 C6,-26 7,-10 0,0Z', '#6fbf73', 2.8)}${L('M0,-4 L0,-28', 2, '#4f9a57')}</g>`).join('');
    else if (style === 'tulips') s = [[13, 8, C.tomato], [22, 2, C.butter], [31, 9, C.coralLight]].map(([x, y, c]) => L(`M${x},40 L${x},${y + 10}`, 3, '#4f9a57') + P(`M${x - 6},${y + 3} L${x - 6},${y + 10} Q${x},${y + 16} ${x + 6},${y + 10} L${x + 6},${y + 3} L${x + 3},${y + 6} L${x},${y + 1} L${x - 3},${y + 6} Z`, c, 2.6)).join('')
      + P('M14,40 C8,34 8,26 12,22 C16,28 17,34 14,40Z', '#86cf6c', 2.4) + P('M30,40 C36,34 36,26 32,22 C28,28 27,34 30,40Z', '#86cf6c', 2.4);
    else if (style === 'lemon') s = L('M22,40 L22,22', 3.4, C.woodDark) + circ(22, 16, 16, '#86cf6c', 3) + circ(12, 12, 8, '#9bd583', 0)
      + ell(15, 18, 4.2, 3.4, C.butter, 2.2) + ell(28, 11, 4.2, 3.4, C.butter, 2.2) + ell(27, 24, 4.2, 3.4, C.butter, 2.2);
    else s = P('M22,42 C13,40 9,30 13,22 C21,24 24,32 22,42Z', C.basil, 3) + P('M22,42 C31,40 36,31 32,23 C24,25 20,33 22,42Z', '#86cf6c', 3);
    return svg(44, 64, '0 0 44 64', s + pot);
  };
  // Lion's hats, drawn like the toque (cx = his middle, y = the top of his head).
  PIZZA_ART.hat = function (style, cx = 100, y = 46) {
    const b = y + 13, g = (body) => `<g transform="translate(${cx} 0)">${body}</g>`;
    if (style === 'tall') return g(P(`M-24,${b - 14} C-40,${b - 14} -42,${b - 50} -26,${b - 56} C-26,${b - 100} 26,${b - 100} 26,${b - 56} C42,${b - 50} 40,${b - 14} 24,${b - 14} Z`, C.cream, 5)
      + L(`M-9,${b - 24} L-10,${b - 48} M9,${b - 24} L10,${b - 48}`, 3.4, C.ledge)
      + P(star(0, b - 62, 11, 5.5), C.butter, 3.4)
      + P(`M-28,${b - 19} Q0,${b - 26} 28,${b - 19} L29,${b - 3} Q0,${b - 10} -29,${b - 3} Z`, C.tomato, 5));
    if (style === 'beret') return g(P(`M-46,${b - 6} C-50,${b - 30} -14,${b - 44} 14,${b - 40} C40,${b - 36} 52,${b - 22} 44,${b - 8} C30,${b - 2} -30,${b} -46,${b - 6} Z`, C.tomato, 5)
      + P(`M8,${b - 40} L10,${b - 52} L16,${b - 50} L14,${b - 39} Z`, C.tomatoDark, 3.4)
      + L(`M-40,${b - 8} C-20,${b - 4} 20,${b - 4} 40,${b - 10}`, 3, C.tomatoDark));
    if (style === 'bandana') return g(P(`M-40,${b - 2} C-42,${b - 36} 42,${b - 36} 40,${b - 2} C20,${b - 10} -20,${b - 10} -40,${b - 2} Z`, '#4d5c8a', 5)
      + [[-20, b - 18], [0, b - 24], [20, b - 18], [-8, b - 12], [12, b - 12]].map(([x, yy]) => `<circle cx="${x}" cy="${f(yy)}" r="3.2" fill="${C.cream}"/>`).join('')
      + P(`M38,${b - 8} L58,${b - 18} L54,${b} Z`, '#4d5c8a', 4) + P(`M38,${b - 8} L56,${b + 6} L42,${b + 8} Z`, '#3b4870', 4));
    if (style === 'cowboy') return g(P(`M-64,${b - 4} C-60,${b + 8} 60,${b + 8} 64,${b - 4} C58,${b - 12} -58,${b - 12} -64,${b - 4} Z`, '#c98a55', 5)
      + P(`M-30,${b - 8} C-34,${b - 40} -22,${b - 52} -10,${b - 46} Q0,${b - 40} 10,${b - 46} C22,${b - 52} 34,${b - 40} 30,${b - 8} Z`, '#c98a55', 5)
      + P(`M-31,${b - 16} Q0,${b - 22} 31,${b - 16} L30,${b - 8} Q0,${b - 14} -30,${b - 8} Z`, C.tomato, 3.6)
      + P(star(0, b - 13, 5, 2.5), C.butter, 2));
    return PIZZA_ART.toque(cx, y);
  };
  // Lion's apron, in a look from the decor shop ({ fill, trim, heart }).
  PIZZA_ART.apronStyled = function (cx = 100, look) {
    if (!look || look.id === 'cream') return PIZZA_ART.apron(cx);
    return `<g transform="translate(${cx} 0)">`
      + `<path d="M-24,178 L-38,158 M24,178 L38,158" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/>`
      + `<path d="M-24,178 L-38,158 M24,178 L38,158" fill="none" stroke="${look.fill}" stroke-width="5.4" stroke-linecap="round"/>`
      + P('M-30,174 H30 L36,214 Q0,225 -36,214 Z', look.fill, 4)
      + L('M-33,205 Q0,215 33,205', 3, look.trim)
      + P('M-12,184 L12,184 L12,194 Q12,202 4,202 L-4,202 Q-12,202 -12,194 Z', look.fill, 3)
      + P(heartD(0, 191.5, 4.2), look.heart, 0)
      + `</g>`;
  };
  // =====================================================================
  // Decor patterns: the trattoria floors and wall dados (2026-12-31 mock)
  // =====================================================================
  // Each pattern is a list of flat shapes ("ops"), so the kitchen (Phaser graphics) and the decor cards (svg) draw
  // exactly the same thing:  ['r', x, y, w, h, col]  ['p', [x, y, ...], col]  ['c', x, y, r, col]
  // ['l', x1, y1, x2, y2, width, col]  ['rr', x, y, w, h, radius, col, width] (an outlined rounded box)
  const seedRnd = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  // keep a polygon between two heights (the floor never paints over the wall)
  const clipY = (pts, y0, y1) => {
    const cut = (P, keep, yy) => {
      const out = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], ia = keep(a[1]), ib = keep(b[1]);
        if (ia) out.push(a);
        if (ia !== ib) { const t = (yy - a[1]) / (b[1] - a[1]); out.push([a[0] + t * (b[0] - a[0]), yy]); }
      }
      return out;
    };
    let P = []; for (let i = 0; i < pts.length; i += 2) P.push([pts[i], pts[i + 1]]);
    P = cut(P, y => y >= y0, y0); if (P.length) P = cut(P, y => y <= y1, y1);
    return P.length > 2 ? [].concat(...P) : null;
  };
  const steps = (a, lo, hi, T) => { const out = []; for (let v = a - Math.ceil(0.0001 + (a - lo) / T) * T; v < hi + T; v += T) out.push(v); return out; };

  // The floor, between y0 and y1, its tile corners at (ox, oy); k scales it (1 in the kitchen).
  PIZZA_ART.floorOps = function (F, x0, x1, y0, y1, k, ox, oy) {
    const o = [['r', x0, y0, x1 - x0, y1 - y0, F.floor]], T = 142 * k, rnd = seedRnd(97);
    const xs = steps(ox, x0, x1, T), ys = steps(oy, y0, y1, T);
    const poly = (pts, col) => { const c = clipY(pts, y0, y1); if (c) o.push(['p', c, col]); };
    const grid = (w, col) => { ys.forEach(y => { if (y > y0 && y < y1) o.push(['l', x0, y, x1, y, w, col]); }); xs.forEach(x => o.push(['l', x, y0 + 2, x, y1, w, col])); };
    if (F.style === 'terrazzo') {
      // a slab of green terrazzo: little chips of marble in cream, terracotta, deep green and ochre, set in a
      // grid of slabs
      const n = Math.round((x1 - x0) * (y1 - y0) / (560 * k * k));
      for (let i = 0; i < n; i++) {
        const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), big = rnd() < 0.1;
        const s = (big ? 7 + rnd() * 4 : 2.6 + rnd() * 3.4) * k, a = rnd() * 6.28, col = F.chips[Math.floor(rnd() * F.chips.length)];
        const pts = []; const m = 4 + Math.floor(rnd() * 2);
        for (let j = 0; j < m; j++) { const t = a + j * 6.283 / m + (rnd() - 0.5) * 0.7, r = s * (0.65 + rnd() * 0.45); pts.push(x + Math.cos(t) * r, y + Math.sin(t) * r); }
        poly(pts, col);
      }
      grid(2.5 * k, F.line);
    } else if (F.style === 'majolica') {
      // cream majolica tiles, each painted with a blue four-petal flower round an ochre heart; where four tiles
      // meet, their painted corners make a little blue rosette
      grid(2.5 * k, F.line);
      xs.forEach(x => ys.forEach(y => {
        const cx = x + T / 2, cy = y + T / 2, d = T * 0.095, pr = T * 0.07;
        if (cy - d - pr >= y0 && cy - d - pr < y1) {
          [[0, -d], [d, 0], [0, d], [-d, 0]].forEach(([dx, dy]) => o.push(['c', cx + dx, cy + dy, pr, F.ink]));
          o.push(['c', cx, cy, T * 0.045, F.dot]);
          [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {   // little blue leaves between the petals and the tile's edge
            const lx = cx + dx * T * 0.3, ly = cy + dy * T * 0.3, r = T * 0.035;
            poly([lx, ly - r * 1.6, lx + r, ly, lx, ly + r * 1.6, lx - r, ly].map((v, i) => i % 2 ? (dx ? v : ly + (v - ly) * 0.8) : v), F.ink);
          });
        }
        if (y - T * 0.1 >= y0 && y < y1) { [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => o.push(['c', x + dx * T * 0.055, y + dy * T * 0.055, T * 0.038, F.ink])); o.push(['c', x, y, T * 0.026, F.dot]); }
      }));
    } else if (F.style === 'herring') {
      // plum slate laid in a herringbone: rows of long tiles leaning one way, then the other, each a slightly
      // different slate
      const W = 62 * k, h = 31 * k;
      for (let c = 0, x = x0 - ((x0 % W) + W) % W; x < x1; x += W, c++) {
        const s = c % 2 ? -1 : 1, off = c % 2 ? h / 2 : 0;
        for (let y = y0 - W - 2 * h + off, i = 0; y < y1 + h; y += h, i++) {
          const y2 = y + s * W, pts = [x, y, x + W, y2, x + W, y2 + h, x, y + h];
          poly(pts, F.planks[Math.floor(rnd() * F.planks.length)]);
          o.push(['L', [x, y, x + W, y2], 2.2 * k, F.line]);
        }
        o.push(['l', x, y0, x, y1, 2.2 * k, F.line]);
      }
    } else {
      grid(2.5 * k, F.line);
    }
    // clip the seams too
    return o.map(q => {
      if (q[0] !== 'L') return q;
      const [xa, ya, xb, yb] = q[1];
      if ((ya < y0 && yb < y0) || (ya > y1 && yb > y1)) return null;
      const t0 = ya === yb ? 0 : Math.max(0, Math.min(1, ((ya < yb ? y0 : y1) - ya) / (yb - ya))), t1 = ya === yb ? 1 : Math.max(0, Math.min(1, ((ya < yb ? y1 : y0) - ya) / (yb - ya)));
      return ['l', xa + (xb - xa) * t0, ya + (yb - ya) * t0, xa + (xb - xa) * t1, ya + (yb - ya) * t1, q[2], q[3]];
    }).filter(Boolean);
  };

  // The wainscot under the rail, between y0 and y1 (93 tall in the kitchen; k = its height / 93).
  PIZZA_ART.dadoOps = function (W, x0, x1, y0, y1) {
    const k = (y1 - y0) / 93, o = [['r', x0, y0, x1 - x0, y1 - y0, W.band]], rnd = seedRnd(31);
    if (W.dado === 'brick') {
      // a dado of old red brick under the dusty-rose plaster, like the ovens
      const rows = 4, rh = (y1 - y0) / rows, bw = 62 * k, g = 3 * k;
      for (let r = 0; r < rows; r++) for (let x = x0 - (r % 2 ? bw / 2 : 0) - ((x0 % bw) + bw) % bw; x < x1; x += bw)
        o.push(['r', x + g / 2, y0 + r * rh + g / 2, bw - g, rh - g, W.bricks[Math.floor(rnd() * W.bricks.length)]]);
    } else if (W.dado === 'panel') {
      // painted cream panelling with olive mouldings and a little terracotta diamond on each
      const pw = 96 * k;
      for (let x = x0 - ((x0 % pw) + pw) % pw; x < x1; x += pw) {
        o.push(['rr', x + 9 * k, y0 + 11 * k, pw - 18 * k, y1 - y0 - 22 * k, 6 * k, W.tile, 3 * k]);
        const cx = x + pw / 2, cy = (y0 + y1) / 2, d = 8 * k;
        o.push(['p', [cx, cy - d, cx + d, cy, cx, cy + d, cx - d, cy], W.dot]);
      }
    } else if (W.dado === 'azulejo') {
      // cream tiles painted blue: a diamond on each, with an ochre dot
      const TS = 31.33 * k;
      for (let y = y0, r = 0; y < y1 - 1; y += TS, r++) for (let x = x0 - ((x0 % TS) + TS) % TS, i = 0; x < x1; x += TS, i++) {
        const cx = x + TS / 2, cy = y + TS / 2, d = TS * 0.36;
        o.push(['p', [cx, cy - d, cx + d, cy, cx, cy + d, cx - d, cy], W.tile], ['c', cx, cy, TS * 0.11, W.dot]);
      }
      for (let y = y0 + TS; y < y1 - 2; y += TS) o.push(['l', x0, y, x1, y, 2 * k, W.line]);
      for (let x = x0 - ((x0 % TS) + TS) % TS; x < x1; x += TS) o.push(['l', x, y0, x, y1, 2 * k, W.line]);
    } else if (W.dado === 'glaze') {
      // square glazed tiles with a glint, like the first wall's terracotta ones
      const TS = 31.33 * k;
      for (let y = y0 + TS; y < y1 - 4 * k; y += TS) o.push(['l', x0, y, x1, y, 2.5 * k, W.tile]);
      for (let x = x0 - ((x0 % TS) + TS) % TS, i = 0; x < x1; x += TS, i++) {
        o.push(['l', x, y0, x, y1, 2.5 * k, W.tile]);
        const y = y0 + (i % 3) * TS; o.push(['l', x + 6 * k, y + 7 * k, x + 13 * k, y + 7 * k, 2.5 * k, W.glint]);
      }
    }
    return o;
  };

  PIZZA_ART.opsSvg = function (ops) {
    return ops.map(q => {
      switch (q[0]) {
        case 'r': return `<rect x="${f(q[1])}" y="${f(q[2])}" width="${f(q[3])}" height="${f(q[4])}" fill="${q[5]}"/>`;
        case 'p': return `<path d="M${q[1].map(f).join(' ')}Z" fill="${q[2]}"/>`;
        case 'c': return `<circle cx="${f(q[1])}" cy="${f(q[2])}" r="${f(q[3])}" fill="${q[4]}"/>`;
        case 'l': return `<path d="M${f(q[1])},${f(q[2])} L${f(q[3])},${f(q[4])}" stroke="${q[6]}" stroke-width="${f(q[5])}" stroke-linecap="round"/>`;
        case 'rr': return `<rect x="${f(q[1])}" y="${f(q[2])}" width="${f(q[3])}" height="${f(q[4])}" rx="${f(q[5])}" fill="none" stroke="${q[6]}" stroke-width="${f(q[7])}"/>`;
      }
      return '';
    }).join('');
  };

  // ---------- the trattoria rugs: flat-woven kilims (all ids kept: apricot, dots, hearts, flowers) ----------
  // a stepped diamond (the kilim's lozenge)
  const stepD = (cx, cy, rx, ry, n) => {
    const sx = rx / n, sy = ry / n; let d = `M${f(cx)},${f(cy - ry)}`;
    for (let i = 0; i < n; i++) d += ` h${f(sx)} v${f(sy)}`;
    for (let i = 0; i < n; i++) d += ` h${f(-sx)} v${f(sy)}`;
    for (let i = 0; i < n; i++) d += ` h${f(-sx)} v${f(-sy)}`;
    for (let i = 0; i < n; i++) d += ` h${f(sx)} v${f(-sy)}`;
    return d + 'Z';
  };
  const dm = (x, y, rx, ry, fill) => `<path d="M${f(x)},${f(y - ry)} L${f(x + rx)},${f(y)} L${f(x)},${f(y + ry)} L${f(x - rx)},${f(y)} Z" fill="${fill}"/>`;
  const cross = (x, y, r, fill) => `<path d="M${f(x - r / 3)},${f(y - r)} h${f(r * 2 / 3)} v${f(r * 2 / 3)} h${f(r * 2 / 3)} v${f(r * 2 / 3)} h${f(-r * 2 / 3)} v${f(r * 2 / 3)} h${f(-r * 2 / 3)} v${f(-r * 2 / 3)} h${f(-r * 2 / 3)} v${f(-r * 2 / 3)} h${f(r * 2 / 3)} Z" fill="${fill}"/>`;
  const fringe = (w, h, col) => {
    let s = '';
    for (let x = 22; x < w - 18; x += 11) s += `<path d="M${x},2 L${x},14 M${x},${h - 2} L${x},${h - 14}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  };
  // the body of a kilim: fringe, an outlined field, a border band (with a chain of small diamonds) and the field
  const kilim = (w, h, K, field) => {
    let s = fringe(w, h, K.fringe) + R(4, 10, w - 8, h - 20, 12, K.border);
    const b = Math.min(26, h * 0.14);
    for (let x = 4 + b + 6; x < w - b; x += 20) s += dm(x, 10 + b / 2, 6, Math.min(6, b * 0.32), K.chain) + dm(x, h - 10 - b / 2, 6, Math.min(6, b * 0.32), K.chain);
    for (let y = 10 + b + 10; y < h - 10 - b; y += 20) s += dm(4 + b / 2, y, Math.min(6, b * 0.32), 6, K.chain) + dm(w - 4 - b / 2, y, Math.min(6, b * 0.32), 6, K.chain);
    s += `<rect x="${f(4 + b)}" y="${f(10 + b)}" width="${f(w - 8 - 2 * b)}" height="${f(h - 20 - 2 * b)}" rx="6" fill="${K.field}" ${st(2.6)}/>`;
    return s + field(4 + b, 10 + b, w - 8 - 2 * b, h - 20 - 2 * b);
  };
  PIZZA_ART.kilim = function (w, h, style) {
    if (style === 'dots') {
      // Terracotta kilim: big stepped lozenges in olive and indigo down a terracotta field, small cream hooks beside
      return kilim(w, h, { fringe: '#d8c39a', border: '#efe2c2', chain: '#4a5a86', field: '#c46a43' }, (x, y, W, H) => {
        const n = H > 220 ? 3 : 1; let s = '';
        for (let i = 0; i < n; i++) {
          const cy = y + H * (i + 0.5) / n, ry = Math.min(H / n * 0.42, 62), rx = Math.min(W * 0.36, 96);
          s += `<path d="${stepD(x + W / 2, cy, rx, ry, 4)}" fill="#efe2c2"/>` + `<path d="${stepD(x + W / 2, cy, rx * 0.72, ry * 0.72, 3)}" fill="#8c9a62"/>`
            + `<path d="${stepD(x + W / 2, cy, rx * 0.4, ry * 0.4, 2)}" fill="#4a5a86"/>` + dm(x + W / 2, cy, rx * 0.12, ry * 0.12, '#efe2c2');
          [-1, 1].forEach(d => { s += dm(x + W / 2 + d * (rx + 22), cy, 9, Math.min(14, ry * 0.4), '#efe2c2') + dm(x + W / 2 + d * (rx + 22), cy, 4, Math.min(6, ry * 0.18), '#4a5a86'); });
        }
        return s;
      });
    }
    if (style === 'hearts') {
      // Indigo flatweave: an all-over scatter of stepped crosses in ochre and cream on indigo, with a rust border
      return kilim(w, h, { fringe: '#d8c39a', border: '#b8583a', chain: '#efe2c2', field: '#4d5c8a' }, (x, y, W, H) => {
        let s = ''; const sx = W / 4, sy = H > 220 ? H / 6 : H / 2;
        for (let r = 0, cy = y + sy / 2; cy < y + H; cy += sy, r++) for (let i = 0; i < 4; i++) {
          const cx = x + sx * (i + 0.5) + (r % 2 ? sx / 2 : 0); if (cx > x + W - 10) continue;
          const rr = Math.min(sx, sy) * 0.3;
          s += (r + i) % 2 ? cross(cx, cy, rr, '#d9a441') + dm(cx, cy, rr * 0.28, rr * 0.28, '#4d5c8a') : dm(cx, cy, rr * 0.9, rr * 0.9, '#efe2c2') + dm(cx, cy, rr * 0.4, rr * 0.4, '#b8583a');
        }
        return s;
      });
    }
    if (style === 'flowers') {
      // Saffron kilim: big rust eight-point stars (the daisies' grown-up cousins) on saffron, olive border
      return kilim(w, h, { fringe: '#d8c39a', border: '#8c9a62', chain: '#efe2c2', field: '#dfa94a' }, (x, y, W, H) => {
        const n = H > 220 ? 3 : 1; let s = '';
        const star8 = (cx, cy, r, fill) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * 0.62 : r; d += (i ? ' L' : 'M') + f(cx + rr * Math.sin(a)) + ',' + f(cy - rr * Math.cos(a)); } return `<path d="${d}Z" fill="${fill}"/>`; };
        for (let i = 0; i < n; i++) {
          const cy = y + H * (i + 0.5) / n, r = Math.min(H / n * 0.4, W * 0.3, 58);
          s += star8(x + W / 2, cy, r, '#b8583a') + star8(x + W / 2, cy, r * 0.58, '#efe2c2') + `<circle cx="${f(x + W / 2)}" cy="${f(cy)}" r="${f(r * 0.2)}" fill="#4a5a86"/>`;
          [-1, 1].forEach(d => { s += dm(x + W / 2 + d * W * 0.36, cy, 7, 10, '#4a5a86'); });
        }
        return s;
      });
    }
    // apricot -> Woven jute: a natural jute flatweave with a terracotta border and an olive diamond chain
    return kilim(w, h, { fringe: '#cdb48a', border: '#c46a43', chain: '#efe2c2', field: '#d9bd8f' }, (x, y, W, H) => {
      let s = `<rect x="${f(x + 12)}" y="${f(y + 12)}" width="${f(W - 24)}" height="${f(H - 24)}" rx="4" fill="none" stroke="#8c9a62" stroke-width="3" stroke-dasharray="10 8"/>`;
      for (let cy = y + 34, i = 0; cy < y + H - 26; cy += 30, i++) s += dm(x + W / 2, cy, 8, 8, i % 2 ? '#c46a43' : '#8c9a62');
      return s;
    });
  };

  // A picture of one decor look for the decor shop's cards: 100 x 100.
  PIZZA_ART.decorSwatch = function (group, look) {
    const put = (s, w, h, k, dx = 0, dy = 0) => `<g transform="translate(${f(50 - w * k / 2 + dx)} ${f(50 - h * k / 2 + dy)}) scale(${k})">${inner(s)}</g>`;
    let b = '';
    switch (group) {
      case 'floor': b = R(10, 10, 80, 80, 14, look.floor, 3.5) + L('M50,12 L50,88 M12,50 L88,50', 3, look.line)
        + P('M50,41 L59,50 L50,59 L41,50Z', look.dot, 0); break;
      case 'wall': b = R(10, 10, 80, 80, 14, look.wall, 3.5) + `<rect x="12" y="52" width="76" height="36" rx="0" fill="${look.band}"/>`
        + L('M12,52 L88,52', 3.5) + L('M12,70 L88,70 M36,52 L36,70 M64,70 L64,88', 2.6, look.tile); break;
      case 'rug': b = put(PIZZA_ART.rugStyled(352, 446, look.id), 352, 446, 0.19); break;
      case 'counter': b = R(8, 26, 84, 40, 6, look.front, 3.5); break;
      case 'cloth': b = R(8, 26, 84, 26, 6, '#9aa982', 3.5) + (look.id === 'none' ? '' : put(PIZZA_ART.cloth(180, look.id), 180, 44, 0.46, 0, 8)); break;
      case 'board': b = put(PIZZA_ART.boardStyled(look.id), 190, 140, 0.48); break;
      case 'sign': b = put(PIZZA_ART.signStyled(true, look.id), 96, 64, 0.95); break;
      case 'plant': b = put(PIZZA_ART.plant(look.id), 44, 64, 1.25); break;
      case 'bulbs': b = L('M8,30 Q50,58 92,30', 3.4) + [[20, 40], [40, 49], [60, 49], [80, 40]].map(([x, y], i) => `<g transform="translate(${x - 11} ${y - 2}) scale(1.35)">${inner(PIZZA_ART.bulb(look.cols[i]))}</g>`).join(''); break;
      case 'cups': b = put(PIZZA_ART.sticksPlate(look), 64, 40, 1.05, -12, 18) + put(PIZZA_ART.cup(look), 34, 48, 1.2, 22, -10); break;
      case 'hat': b = `<g transform="translate(-6 16) scale(0.56)">` + `<circle cx="100" cy="104" r="42" fill="#ffcf7a" ${st(5)}/>` + PIZZA_ART.hat(look.id, 100, 62) + '</g>'; break;
      case 'apron': b = `<g transform="translate(18 -96) scale(0.68)">${PIZZA_ART.apronStyled(47, look)}</g>`; break;
    }
    return svg(100, 100, '0 0 100 100', b);
  };

  // =====================================================================
  // Shop icons: 100 x 100, the real station shrunk into a circle, with a little badge
  // =====================================================================
  PIZZA_ART.icon = function (id) {
    const put = (body, w, h, k, dx = 0, dy = 0) => `<g transform="translate(${f(50 - w * k / 2 + dx)} ${f(50 - h * k / 2 + dy)}) scale(${k})">${body}</g>`;
    const badge = (kind) => `<g transform="translate(77 77)">${circ(0, 0, 15, kind === 'plus' ? C.green : C.butter, 3.2)}`
      + (kind === 'plus' ? L('M0,-7 L0,7 M-7,0 L7,0', 4.4) : P('M2,-10 L-7,2 L-1,2 L-3,10 L7,-2 L1,-2 Z', C.cream, 2.4)) + `</g>`;
    let b = '';
    switch (id) {
      case 'oven': b = put(inner(PIZZA_ART.oven(0)), 232, 186, 0.4, -2, -2) + badge('plus'); break;
      case 'ovenSpeed': b = put(inner(PIZZA_ART.oven(2, { window: '#ffc95e', flames: true })), 232, 186, 0.4, -2, -2) + badge('bolt'); break;
      case 'dough': b = put(inner(PIZZA_ART.maker()) + `<g transform="scale(2.3)">${`<g transform="translate(8 -1) scale(0.55)">${inner(PIZZA_ART.ball())}</g><g transform="translate(34 -6) scale(0.68)">${inner(PIZZA_ART.ball())}</g><g transform="translate(64 -10) scale(0.8)">${inner(PIZZA_ART.ball())}</g>`}</g>`, 264, 114, 0.35, 0, -4) + badge('plus'); break;
      case 'doughSpeed': b = put(inner(PIZZA_ART.maker()) + `<g transform="scale(2.3)">${`<g transform="translate(8 -1) scale(0.55)">${inner(PIZZA_ART.ball())}</g><g transform="translate(34 -6) scale(0.68)">${inner(PIZZA_ART.ball())}</g><g transform="translate(64 -10) scale(0.8)">${inner(PIZZA_ART.ball())}</g>`}</g>`, 264, 114, 0.35, 0, -4) + badge('bolt'); break;
      case 'table': b = put(inner(PIZZA_ART.table()), 250, 276, 0.31, -4, 0) + badge('plus'); break;
      case 'topSpeed': b = `<g transform="translate(44 50) rotate(-18) scale(1.45)">${TOP.pepperoni(2.4)}</g><g transform="translate(64 34) rotate(20) scale(1.1)">${TOP.basil(3)}</g><g transform="translate(34 72) scale(1.0)">${TOP.mushroom(3.2)}</g>` + badge('bolt'); break;
      case 'tray': b = `<g transform="translate(50 54)">` + ell(0, 8, 42, 16, C.woodLight, 3.6)
        + `<g transform="translate(-17 -2) scale(0.3 0.2)">${PIZZA_ART.dressed(4, ['pepperoni'], 12)}</g><g transform="translate(17 2) scale(0.3 0.2)">${PIZZA_ART.dressed(4, ['basil', 'mushroom'], 12)}</g></g>`; break;
      case 'chairs': case 'radio': b = put(inner(PIZZA_ART.radio()), 160, 140, 0.56, 0, -2); break;
      case 'lights': b = L('M8,30 Q50,58 92,30', 3.4)
        + [[20, 40, C.amber], [40, 49, '#f6d68a'], [60, 49, C.amber], [80, 40, '#f6d68a']].map(([x, y, c]) => `<g transform="translate(${x - 11} ${y - 2}) scale(1.35)">${inner(PIZZA_ART.bulb(c))}</g>`).join(''); break;
      case 'ovenBell': b = put(inner(PIZZA_ART.oven(1)), 232, 186, 0.4, -2, -2) + `<g transform="translate(77 77)">${circ(0, 0, 15, C.cream, 3.2)}${L('M0,-8 L0,0 L6,4', 3.4)}</g>`; break;
      case 'cups': b = put(inner(PIZZA_ART.drinkMachine(2)), 132, 118, 0.62, 0, -2) + [-25, 25].map(x => `<g transform="translate(${f(50 + x * 0.62 - 10.5)} 47) scale(0.62)">${inner(PIZZA_ART.cup(PIZZA_ART.CUP_LOOK))}</g>`).join('') + badge('plus'); break;
      case 'pour': b = put(inner(PIZZA_ART.drinkMachine(1)), 132, 118, 0.62, 0, -2) + `<g transform="translate(39.5 47) scale(0.62)">${inner(PIZZA_ART.cup(PIZZA_ART.CUP_LOOK))}</g>` + badge('bolt'); break;
      case 'plates': b = put(inner(PIZZA_ART.sticksPlate(PIZZA_ART.CUP_LOOK)), 64, 40, 0.95, -10, 10) + put(inner(PIZZA_ART.sticksPlate(PIZZA_ART.CUP_LOOK)), 64, 40, 0.95, 8, -12) + badge('plus'); break;
      case 'stickSpeed': b = put(inner(PIZZA_ART.stickOven()), 102, 116, 0.56, 0, -4) + `<g transform="translate(22 19)">${stick(28, 20, -4, 0.62)}${stick(30, 10, 3, 0.62)}</g>` + badge('bolt'); break;
      default: b = `<g transform="translate(50 50) scale(2.1)">${TOP[id](2.4)}</g>`;
    }
    return svg(100, 100, '0 0 100 100', b);
  };

  // =====================================================================
  // Shop and title art (2026-12-25 shop pass)
  // =====================================================================
  // A thing not bought yet, as a pencil plan of it on a sheet of paper taped to the wall: the item's own drawing
  // with its colours taken out (just its lines, soft), fitted inside w x h. Its price tag hangs over it.
  const pencil = (art) => inner(art).replace(/fill="(?!none)[^"]*"/g, 'fill="none"').replace(/stroke="[^"]*"/g, `stroke="${OL}"`);
  PIZZA_ART.sketch = function (art, w, h, r = 16) {
    const m = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(art), aw = m ? +m[3] : w, ah = m ? +m[4] : h;
    const k = Math.min((w - 34) / aw, (h - 30) / ah), dx = (w - aw * k) / 2, dy = (h - ah * k) / 2 + 4;
    const tape = (x, y, a) => `<rect x="${x - 17}" y="${y - 7}" width="34" height="14" rx="3" fill="#f6e3b0" opacity=".92" transform="rotate(${a} ${x} ${y})"/>`;
    return svg(w, h, `0 0 ${w} ${h}`,
      R(8, 9, w - 16, h - 14, r - 4, '#efe2c8', 0)                                    // its shadow on the wall
      + R(6, 5, w - 12, h - 14, r - 4, '#fffdf8', 3, 'stroke-opacity=".55"')        // the sheet
      + `<g opacity=".34" transform="translate(${f(dx)} ${f(dy)}) scale(${f(k)})">${pencil(art)}</g>`
      + L(`M${f(w * 0.18)},${f(h - 22)} q8,-5 16,0 t16,0`, 2.4, OL, 'opacity=".3"')   // a pencil scribble, bottom left
      + tape(26, 9, -8) + tape(w - 26, 9, 7));
  };
  PIZZA_ART.ghost = (art, w, h, r = 16) => PIZZA_ART.sketch(art, w, h, r);

  // The pizzeria from the street, for the title: 700 x 560, the trio's floor at y 540, the middle at x 350.
  // A tomato awning, a big shop window with the wood-fired oven glowing inside, a brick sill and two planters.
  PIZZA_ART.storefront = function () {
    const W = 700, FL = 540, cx = 350;
    let s = '';
    // the shop wall round the window: warm plaster, with a few bricks showing through
    const brick = (x, y) => R(x, y, 34, 15, 4, '#f2c99a', 2.4, 'stroke-opacity=".45"');
    // the window: a deep wood frame round a warm room
    const wx0 = 56, wx1 = W - 56, wy0 = 112, wy1 = 404;
    s += R(wx0 - 14, wy0 - 14, wx1 - wx0 + 28, wy1 - wy0 + 28, 16, C.woodDark, 4);
    s += R(wx0, wy0, wx1 - wx0, wy1 - wy0, 8, '#f6c98e', 3.5);
    // inside: the back wall's tiles, a shelf with jars on the left, a peel hung on the right
    s += `<rect x="${wx0 + 2}" y="${wy1 - 96}" width="${wx1 - wx0 - 4}" height="94" fill="#f0b77c"/>` + L(`M${wx0 + 2},${wy1 - 96} L${wx1 - 2},${wy1 - 96}`, 3, '#d99a5e');
    // the oven's glow: three soft rings of warm light behind the dome (flat, no blur)
    s += circ(cx, 290, 214, '#f9d59d', 0) + circ(cx, 290, 172, '#fbe0a8', 0) + circ(cx, 290, 128, '#fdebc0', 0);
    s += R(wx0 + 22, 174, 120, 10, 4, C.wood, 3) + R(wx0 + 30, 144, 24, 30, 6, C.cream, 3) + R(wx0 + 33, 137, 18, 8, 3, C.tomato, 2.6)
      + R(wx0 + 62, 150, 22, 24, 6, '#f6a093', 3) + R(wx0 + 65, 143, 16, 8, 3, C.cream, 2.6)
      + R(wx0 + 92, 138, 30, 36, 7, C.mintLight, 3) + R(wx0 + 95, 131, 24, 9, 3, C.mint, 2.6);
    s += `<g transform="translate(${wx1 - 96} 132) rotate(14)">` + R(-7, 0, 14, 74, 6, C.woodDark, 3) + ell(0, 104, 34, 36, C.wood, 3.4) + '</g>';
    // the wood-fired oven: a brick dome with a chimney, and the fire in its arched mouth
    s += R(cx - 20, wy0 + 2, 40, 60, 6, '#c9634a', 3.5);
    s += P(`M${cx - 176},${wy1 - 2} L${cx - 176},${300} C${cx - 176},${170} ${cx + 176},${170} ${cx + 176},${300} L${cx + 176},${wy1 - 2} Z`, '#dd7a55', 4);
    [[cx - 120, 262], [cx + 70, 236], [cx - 30, 214], [cx + 118, 290], [cx - 150, 330], [cx + 140, 350]].forEach(([x, y]) => { s += R(x, y, 36, 15, 4, '#e99572', 2.4, 'stroke-opacity=".5"'); });
    s += P(`M${cx - 86},${wy1 - 2} L${cx - 86},${322} A86,86 0 0 1 ${cx + 86},${322} L${cx + 86},${wy1 - 2} Z`, '#7b3f2e', 4);
    s += P(`M${cx - 62},${wy1 - 4} C${cx - 70},${352} ${cx - 40},${330} ${cx - 34},${300} C${cx - 20},${322} ${cx - 8},${296} ${cx},${270} C${cx + 14},${300} ${cx + 30},${318} ${cx + 38},${300} C${cx + 52},${330} ${cx + 72},${356} ${cx + 62},${wy1 - 4} Z`, '#f58b3c', 3);
    s += `<path d="M${cx - 40},${wy1 - 4} C${cx - 42},${362} ${cx - 20},${348} ${cx - 12},${326} C${cx},${344} ${cx + 12},${330} ${cx + 16},${318} C${cx + 30},${342} ${cx + 44},${364} ${cx + 40},${wy1 - 4} Z" fill="${C.butter}"/>`;
    s += R(cx - 194, wy1 - 18, 388, 18, 6, '#c9634a', 3.5);
    // the window bars (a transom across the top) and a little shine
    s += L(`M${wx0 + 2},${wy0 + 52} L${wx1 - 2},${wy0 + 52}`, 6, C.woodDark) + L(`M${wx0 + 2},${wy0 + 52} L${wx1 - 2},${wy0 + 52}`, 2.4, C.wood);
    s += L(`M${wx1 - 70},${wy0 + 34} L${wx1 - 46},${wy0 + 10} M${wx1 - 56},${wy0 + 44} L${wx1 - 22},${wy0 + 10}`, 5, '#fffaf3', 'opacity=".6"');
    // the brick sill and the wall under it
    s += R(wx0 - 24, wy1 + 12, wx1 - wx0 + 48, 20, 6, C.woodLight, 4);
    for (let r = 0; r < 4; r++) for (let x = wx0 - 10 + (r % 2) * 22; x < wx1 - 20; x += 46) s += brick(x, wy1 + 44 + r * 23);
    // planters either side of the door step, with basil and tomatoes
    const planter = (x) => R(x - 46, FL - 54, 92, 54, 10, C.wood, 4) + L(`M${x - 46},${FL - 34} L${x + 46},${FL - 34}`, 3, C.woodDark)
      + P(`M${x - 34},${FL - 54} C${x - 44},${FL - 78} ${x - 22},${FL - 92} ${x - 12},${FL - 70} C${x - 6},${FL - 96} ${x + 16},${FL - 96} ${x + 14},${FL - 68} C${x + 26},${FL - 88} ${x + 46},${FL - 74} ${x + 36},${FL - 54} Z`, C.basil, 3.4)
      + circ(x - 16, FL - 64, 7, C.tomato, 2.8) + circ(x + 18, FL - 70, 7, C.tomato, 2.8);
    s += planter(36) + planter(W - 36);
    // the awning over the window: a basil canopy with a scalloped cream edge and its words (2026-12-30)
    let sc = '';
    for (let i = 12; i > 0; i--) { const xa = 24 + (W - 48) * i / 12, xb = 24 + (W - 48) * (i - 1) / 12; sc += ` Q${f((xa + xb) / 2)},124 ${f(xb)},94`; }
    let sc2 = '';
    for (let i = 12; i > 0; i--) { const xa = 24 + (W - 48) * i / 12, xb = 24 + (W - 48) * (i - 1) / 12; sc2 += ` Q${f((xa + xb) / 2)},136 ${f(xb)},94`; }
    s += `<path d="M${W - 24},94${sc2} Z" fill="${C.cream}" ${st(4)}/>`;
    s += P(`M44,10 L${W - 44},10 L${W - 24},94${sc} Z`, C.basilDoor, 4);
    s += L(`M50,24 L${W - 50},24`, 3, '#9cbf7c');
    s += R(30, 2, W - 60, 14, 7, C.woodDark, 4);
    s += `<text x="${cx}" y="68" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="38" text-anchor="middle" fill="${C.cream}" letter-spacing="5">WOOD-FIRED PIZZA</text>`;
    return svg(W, 560, `0 0 ${W} 560`, s);
  };
  // A little chalk A-board for the pavement: 110 x 150 (feet at the bottom).
  PIZZA_ART.aBoard = () => svg(110, 150, '0 0 110 150',
    L('M18,146 L34,8 M92,146 L76,8', 7, C.woodDark) + R(14, 18, 82, 100, 10, C.wood, 4) + R(22, 26, 66, 84, 6, '#5f9479', 3)
    + `<text x="55" y="52" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="15" text-anchor="middle" fill="${C.cream}">TODAY</text>`
    + `<g transform="translate(55 82) scale(0.22)">${PIZZA_ART.pizzaBody(4, true, 12)}</g>`
    + L('M30,104 Q55,98 80,104', 2.4, C.cream, 'opacity=".7"'));

  // ---------- the decor shop's mini kitchen corner ----------
  // One small corner of the kitchen, 400 x 170, with each group's look in its place (looks: { group: look }).
  // CORNER_VIEW is the part of it each group's swatch card shows. lion: a picture of Lion to stand in it (an svg).
  PIZZA_ART.CORNER_VIEW = {
    floor: [150, 98, 173, 72], wall: [96, 24, 216, 90], rug: [8, 100, 168, 70], cloth: [262, 70, 138, 58], counter: [232, 50, 168, 96],
    board: [2, 16, 180, 75], sign: [100, 28, 112, 47], plant: [176, 22, 120, 50], bulbs: [24, 0, 168, 70],
    cups: [270, 34, 130, 54], hat: [174, 14, 152, 86], apron: [178, 66, 144, 100], all: [0, 0, 400, 170],
  };
  PIZZA_ART.corner = function (looks, focus = 'all', lion) {
    const lk = (g) => looks[g] || {}, WL = lk('wall'), FLk = lk('floor');
    const at = (art, x, y, k, ky = k) => `<g transform="translate(${x} ${y}) scale(${k} ${ky})">${inner(art)}</g>`;
    let s = '';
    // the wall, its tiled wainscot under a wooden rail, and the floor's quiet tiles
    s += `<rect x="0" y="0" width="400" height="118" fill="${WL.wall || C.wall}"/>`;
    s += `<rect x="0" y="86" width="400" height="32" fill="${WL.band || C.wallBand}"/>`;
    s += L('M0,102 L400,102', 2, WL.tile || C.tileLine) + [0, 1].map(r => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => L(`M${i * 48 + (r ? 24 : 0)},${87 + r * 16} l0,14`, 2, WL.tile || C.tileLine)).join('')).join('');
    s += `<rect x="0" y="80" width="400" height="6" fill="${C.woodLight}"/>` + L('M0,80 L400,80 M0,86 L400,86', 2.4);
    if (WL.dado) s += PIZZA_ART.opsSvg(PIZZA_ART.dadoOps(WL, 0, 400, 86, 118));
    s += `<rect x="0" y="80" width="400" height="6" fill="${C.woodLight}"/>` + L('M0,80 L400,80 M0,86 L400,86', 2.4);
    if (FLk.style) s += PIZZA_ART.opsSvg(PIZZA_ART.floorOps(FLk, 0, 400, 118, 170, 0.45, 48, 150)) + L('M0,118 L400,118', 3);
    else {
    s += `<rect x="0" y="118" width="400" height="52" fill="${FLk.floor || C.floor}"/>` + L('M0,118 L400,118', 3);
    s += L('M0,150 L400,150', 2, FLk.line || C.floorLine) + [48, 132, 216, 300, 384].map(x => L(`M${x},119 L${x},170`, 2, FLk.line || C.floorLine)).join('');
    s += [48, 216, 384].map(x => P(`M${x},144 L${x + 6},150 L${x},156 L${x - 6},150Z`, FLk.dot || '#eea698', 0)).join('') + P('M132,144 L138,150 L132,156 L126,150Z', FLk.dot || '#eea698', 0) + P('M300,144 L306,150 L300,156 L294,150Z', FLk.dot || '#eea698', 0);
    }
    // the fairy lights along the top
    const cols = (lk('bulbs').cols) || DECOR.find(g => g.id === 'bulbs').looks[0].cols;
    s += L('M0,6 Q50,20 100,8 Q150,20 200,8 Q250,20 300,8 Q350,20 400,6', 2.4);
    [[22, 11], [62, 14], [122, 13], [162, 14], [222, 13], [262, 14], [322, 13], [362, 14]].forEach(([x, y], i) => { s += at(PIZZA_ART.bulb(cols[i % 5]), x - 8, y, 1.1); });
    // the menu board, the door with its sign, and the shelf with the plant
    s += at(lk('board').id && lk('board').id !== 'chalk' ? PIZZA_ART.boardStyled(lk('board').id) : PIZZA_ART.board(), 14, 26, 0.5);
    s += at(PIZZA_ART.door(), 128, 38, 0.5, 0.5);
    const sg = lk('sign').id || 'plain';
    s += sg === 'plain' ? at(PIZZA_ART.sign(true), 136, 42, 0.46) : at(PIZZA_ART.signStyled(true, sg), 132, 40, 0.5);
    s += `<text x="${sg === 'plain' ? 156 : 156}" y="${sg === 'plain' ? 57 : 58 + (PIZZA_ART.SIGN_TEXT_Y[sg] || 0) * 0.5}" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="8" text-anchor="middle" fill="${C.greenInk}">OPEN</text>`;
    const pl = lk('plant').id || 'basil';
    s += at(PIZZA_ART.shelf(false, pl === 'basil' ? 'basilpot' : pl), 196, 34, 0.5);
    // the rug on the floor (seen from above, so a little squashed)
    s += at(PIZZA_ART.rugStyled(352, 160, lk('rug').id || 'sage'), 20, 126, 0.42, 0.25);
    // Lion, for his hat or apron
    if (lion) s += lion.replace(/^<svg([^>]*)>/, (m0, a) => '<svg' + a.replace(/\s(width|height)="[^"]*"/g, '') + ' x="186" y="-2" width="128" height="169">');
    // the counter on the right: its top, its front (with the cloth), the cups and a plate of breadsticks on it
    const CT = lk('counter');
    s += R(290, 92, 116, 10, 3, C.woodLight, 3) + R(294, 102, 112, 44, 3, CT.front || '#9aa982', 3) + R(302, 108, 46, 32, 3, 'none', 0, `stroke="${CT.panel || '#848f6a'}" stroke-width="2.4"`) + R(354, 108, 46, 32, 3, 'none', 0, `stroke="${CT.panel || '#848f6a'}" stroke-width="2.4"`)
      + (CT.vein ? L('M308,132 L326,120 M360,130 L384,116', 1.8, CT.vein) : '');   // (the counter's sage front, as in the kitchen)
    const cl = lk('cloth').id || 'none';
    if (cl !== 'none') s += at(PIZZA_ART.cloth(220, cl), 294, 100, 0.5);
    const cup = lk('cups').cup ? lk('cups') : PIZZA_ART.CUP_LOOK;
    s += at(PIZZA_ART.sticksPlate(cup), 296, 66, 0.82) + at(PIZZA_ART.cup(cup), 352, 52, 0.84) + at(PIZZA_ART.cup(cup), 376, 54, 0.8);
    const v = PIZZA_ART.CORNER_VIEW[focus] || PIZZA_ART.CORNER_VIEW.all;
    return svg(Math.round(v[2] * 2), Math.round(v[3] * 2), v.join(' '), s);
  };

  // Everything the kitchen needs, as [key, svg text, width, height] rows (the game loads them as pictures).
  PIZZA_ART.sheet = function () {
    const A = PIZZA_ART, rows = [];
    const add = (k, s, w, h) => rows.push([k, s, w, h]);
    [0, 1, 2].forEach(t => { add('oven-' + t, A.oven(t), 232, 186); add('oven-' + t + '-hot', A.oven(t, { body: '#ffd9cf' }), 232, 186); });
    [1, 2, 4].forEach(n => add('ball-' + n, A.ball(A.BALLS[n]), Math.round(64 * A.BALLS[n]), Math.round(54 * A.BALLS[n])));
    add('bowl', A.bowl(), 150, 104); add('crate', A.crate(), 150, 104); add('sack', A.sack(), 84, 104);
    add('flame-0', A.flame(0), 20, 28); add('flame-1', A.flame(1), 20, 28);
    add('maker', A.maker(), 264, 114); add('maker-wide', A.maker(272, 100), 272, 114); add('ball', A.ball(), 64, 54); add('table', A.table(), 250, 276); add('trash', A.trash(), 64, 92);
    A.BINS.forEach(([w, h]) => add('bin-' + w + 'x' + h, A.bin(w, h), w, h + 4));
    add('ghost-radio', A.ghost(A.radio(), 160, 140, 22), 160, 140); add('tag', A.tag(true), 150, 104); add('tag-off', A.tag(false), 150, 104);
    add('pantry', A.pantry(false), 236, 150); add('warmer', A.warmer(), 256, 100); add('towel', A.towel(), 44, 46); add('cutter', A.cutter(), 34, 50);
    add('bulb-off', A.bulb(C.cream), 16, 22);
    add('slot-oven', A.sketch(A.oven(0), 232, 150, 18), 232, 150); add('slot-maker', A.sketch(A.maker(272, 100), 264, 108, 16), 264, 108); add('slot-table', A.sketch(A.table(), 250, 271, 16), 250, 271);
    add('steam', A.steam(), 26, 54); add('burnt-face', A.burntFace(), 44, 30); add('icon-tray', A.icon('tray'), 100, 100);
    [0, 1, 2, 3].forEach(l => add('jar-' + l, A.tipJar(l), 64, 84));
    [1, 2, 4].forEach(s => { add('sizebtn-' + s, A.sizeButton(s), 78, 72); add('pizza-' + s + '-raw', A.pizza(s, false), 120, 120); add('pizza-' + s + '-baked', A.pizza(s, true), 120, 120); });
    Object.keys(TOP).forEach(id => add('top-' + id, A.topping(id), 48, 48));
    add('door', A.door(), 110, 160); add('sign-open', A.sign(true), 86, 52); add('sign-closed', A.sign(false), 86, 52);
    add('board', A.board(), 190, 140); add('shelf', A.shelf(), 170, 92); add('shelf-radio', A.shelf(true), 170, 92); add('shelf-space', A.shelf('space'), 170, 92); add('rug', A.rug(352, 446), 352, 446);
    add('radio', A.radio(), 160, 140); add('note', A.note(), 28, 32);
    [C.tomato, C.butter, C.mint, C.sky, '#f6a05a'].forEach((c, i) => add('bulb-' + i, A.bulb(c), 16, 22));
    add('cart-sticks', A.cart(276), 276, 84); add('cart-drinks', A.cart(130), 130, 84); add('stickoven', A.stickOven(), 102, 116);
    [1, 2, 3].forEach(n => { add('drinks-' + n, A.drinkMachine(n), 132, 118); add('drinks-' + n + '-k', A.drinkMachine(n, 120), 120, 118); });
    add('heart-full', A.heart(true), 28, 26); add('heart-empty', A.heart(false), 28, 26);
    add('coin', A.coin(), 40, 40); add('star-full', A.star(true), 56, 56); add('star-empty', A.star(false), 56, 56);
    add('smoke', A.smoke(), 26, 54); add('smoke-dark', A.smoke('#8d7f76'), 26, 54);
    add('tick', A.tick(), 40, 40); add('bang', A.bang(), 40, 40);
    add('peel', A.peel(), 128, 96); add('plate', A.plate(), 96, 96); add('sunny', A.sunny(), 120, 120);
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
