// Castle world: Lion's castle, gentle and friendly (decor only, no weapons). Nine holes: drawbridges over the moat
// (only passable while down; fall in and the ball floats back), soft banners drifting across the hall, stained glass
// that rings as you roll over it (single panes, lattice panels and a whole diamond-lattice glass floor), shields and turrets.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad } = window.TG_SHAPES;
  const moat = (x0, x1, y0, y1) => rect(x0, y0, x1, y1);
  // a drawbridge over the moat (y0..y1), hinged on the castle side (north), down for the first `down` share of its period
  const draw = (cx, y0, y1, o = {}) => ({ x: cx - 26, y: y0 - 4, w: 52, h: y1 - y0 + 8, period: o.period || 6, down: o.down || 0.5, phase: o.phase || 0 });
  const path = (cx, y0, y1, w = 34) => ({ x: cx - w / 2, y: y0 - 4, w, h: y1 - y0 + 8, cobble: true });   // a narrow fixed stone path
  const shield = (x, y, color = 'blue') => ({ x, y, r: 15, kind: 'shield', color });
  const turret = (x, y) => ({ x, y, r: 20, kind: 'turret' }), helmet = (x, y) => ({ x, y, r: 13, kind: 'helmet' });
  // a soft banner drifting slowly across the hall
  const banner = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'banner', ax, ay: y, bx, by: y, ang: Math.PI / 2, r: 11, len: 36, period: o.period || 9, hold: 0.15, phase: o.phase || 0, e: 0.12, color: o.color || 'red' });
  // single panes in a diamond lattice row, each ringing the next note
  const panes = (x0, y, n, note0 = 0) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * 38 - 11, y: y - 15, w: 22, h: 30, pane: true, note: note0 + i }));
  const panel = (cx, cy, note = 0) => ({ x: cx - 80, y: cy - 30, w: 160, h: 60, panel: true, note });
  // a whole glass floor: the lattice art over the shape, with cells that ring notes as the ball crosses
  function glassFloor(x0, y0, x1, y1) {
    const cells = [];
    for (let y = y0, j = 0; y < y1 - 1; y += 60, j++) for (let x = x0, i = 0; x < x1 - 1; x += 40, i++) cells.push({ x, y, w: Math.min(40, x1 - x), h: Math.min(60, y1 - y), cell: true, note: (i + j * 2) % 8, ox: x0, oy: y0 });
    return { shape: rect(x0, y0, x1, y1), cells };
  }
  const G6 = glassFloor(60, 170, 300, 410);
  const back = [{ k: 'battlement', x: 180, y: 44, s: 1 }];

  W.castle = {
    id: 'castle', name: 'Castle', tag: 'over the drawbridge', caddie: 'lion', sign: 'castle', header: 'img/castle/castle-header.svg',
    hello: 'Welcome to the castle! Lion will hold the flag for you.',
    ace: 'A hole in one! Hooray for the castle!', finish: 'Finish the castle', sinkVoice: 'bell', rail: 'stone',
    cheers: ['Hooray!', 'Royal putt!', 'Into the cup!', 'Ding dong! Lovely putt.', 'What a putt!'],
    dropLines: ['Splash! Into the moat. It floated back to you.', 'The drawbridge was up! Here it is again.', 'Plop! Wait for the bridge to come down.'],
    confetti: ['star', 'dot', 'star', 'leaf'],
    sounds: { shield: 'bonk', turret: 'knock', helmet: 'ting', banner: 'paper' }, drop: 'splash', amb: 'castle',
    holes: [
      { name: 'Gatehouse', par: 2, tee: [180, 530], cup: [180, 108],
        tip: 'Shields and turrets bump the ball. Putt between them!',
        course: rect(70, 60, 290, 574),
        bumpers: [shield(140, 320), shield(222, 250, 'red'), turret(110, 170)],
        decor: { back, props: [{ k: 'armour', x: 40, y: 330, s: 0.8 }] } },

      { name: 'Drawbridge', par: 2, tee: [180, 532], cup: [180, 110],
        tip: 'Wait for the drawbridge to come down, then roll across the moat!',
        course: rect(66, 60, 294, 574),
        drops: [moat(66, 294, 280, 350)], bridges: [draw(180, 280, 350, { period: 6, down: 0.5 })],
        bumpers: [shield(120, 180), helmet(240, 180)],
        decor: { back } },

      { name: 'Chime Hall', par: 2, tee: [180, 532], cup: [180, 110],
        tip: 'The stained glass rings as you roll over it. Play a little tune!',
        course: rect(66, 60, 294, 574),
        tiles: [...panes(104, 400, 5, 0), ...panes(104, 260, 5, 3)],
        bumpers: [helmet(110, 180), helmet(250, 180)],
        decor: { back } },

      { name: 'Banner Hall', par: 2, tee: [180, 545], cup: [180, 104],
        tip: 'Soft banners drift across the hall. They slow the ball right down!',
        course: rect(56, 60, 304, 580),
        movers: [banner(100, 260, 420, { period: 8 }), banner(260, 100, 290, { period: 10, color: 'blue', phase: 0.3 }), banner(100, 260, 180, { period: 7, phase: 0.6 })],
        bumpers: [shield(90, 350), shield(270, 240, 'red'), helmet(180, 356), helmet(180, 226)],
        decor: { back } },

      { name: 'Courtyard', par: 3, tee: [100, 545], cup: [262, 106],
        tip: 'Bank off the turrets round the courtyard.',
        course: rect(50, 60, 310, 580),
        blocks: [rect(50, 300, 200, 320)],
        bumpers: [turret(250, 460), turret(110, 230), helmet(200, 400), shield(225, 220, 'red'), shield(190, 160)],
        decor: { back } },

      { name: 'Cathedral Glass', par: 2, tee: [180, 548], cup: [180, 112],
        tip: 'A whole floor of stained glass! Roll across it and hear it sing.',
        course: rect(60, 60, 300, 582),
        tiles: G6.cells,
        bumpers: [shield(120, 290), shield(240, 290, 'red'), helmet(180, 470)],
        decor: { back: [{ k: 'battlement', x: 180, y: 44, s: 1 }, { k: 'window', x: 27, y: 318, s: 0.4 }, { k: 'window', x: 333, y: 318, s: 0.4 }], glass: [G6.shape] } },

      { name: 'Moat Walk', par: 4, tee: [96, 545], cup: [262, 104],
        tip: 'Two drawbridges, or the narrow stone path straight across. Steady now!',
        course: rect(50, 60, 310, 580),
        drops: [moat(50, 310, 410, 470), moat(50, 310, 200, 260)],
        bridges: [draw(96, 410, 470, { period: 5.5, down: 0.62 }), draw(262, 200, 260, { period: 6.5, phase: 0.45, down: 0.62 }), path(135, 410, 470), path(214, 200, 260)],
        bumpers: [shield(118, 330), turret(90, 140)],
        decor: { back } },

      { name: 'Great Hall', par: 3, tee: [180, 548], cup: [180, 104],
        tip: 'Down the red carpet, past the banners and the glass panel.',
        course: rect(56, 60, 304, 582),
        tiles: [panel(180, 330, 2)],
        movers: [banner(110, 250, 440, { period: 8, color: 'blue' }), banner(250, 110, 220, { period: 9, phase: 0.5 })],
        bumpers: [shield(96, 300), shield(264, 300, 'red'), helmet(120, 150), helmet(240, 150), turret(236, 270)],
        decor: { back, carpet: [140, 70, 80, 500] } },

      { name: 'The Keep', par: 4, tee: [96, 550], cup: [252, 106],
        tip: 'The big one! Over the drawbridge, through the banners, across the glass, up to the keep.',
        course: rect(44, 60, 316, 584),
        drops: [moat(44, 316, 440, 500)], bridges: [draw(116, 440, 500, { period: 6 })],
        blocks: [rect(44, 250, 188, 268)],
        boosts: [pad(212, 300, Math.atan2(106 - 300, 252 - 212), 200)],   // its arrow points at the keep's cup, clear of the wall (fair aces)
        movers: [banner(110, 260, 360, { period: 8 })],
        tiles: [...panes(232, 300, 2, 4), panel(160, 170, 6)],
        bumpers: [turret(270, 410), shield(90, 330), helmet(290, 210), shield(110, 120, 'red')],
        decor: { back } },
    ],
  };
})();
