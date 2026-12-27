// Space world: Capy hosts and caddies in his planet hat. Nine holes on the moon: planets whose gravity bends the
// ball round them (the gravity ring turns slowly), craters that dip, moonlets orbiting the planets, and the cup on a
// rocket pad: the rocket lifts off when the ball drops in.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad, turn } = window.TG_SHAPES;
  // a planet: a bumper in the middle of its gravity well
  const planet = (x, y, color = 'teal', pull = 80) => ({
    well: { x, y, r: pull, g: 300 },
    bumper: { x, y, r: color === 'ringed' ? 20 : color === 'red' ? 18 : 22, kind: 'planet', color },
  });
  const crater = (x, y, r = 46) => ({ x, y, r, g: 110, crater: true });
  const moons = (x, y, R, n = 1, speed = 0.7, a0 = 0) => ({ type: 'orbit', kind: 'moonlet', x, y, R, n, speed, r: 12, path: true, a0 });
  const sky = (...ps) => ({ wells: ps.map((p) => p.well), bumpers: ps.map((p) => p.bumper) });
  const twk = (pts) => pts.map(([x, y]) => ({ k: 'twinkle', x, y, s: 0.7 }));

  const P2 = sky(planet(180, 320, 'teal', 90));
  const P5 = sky(planet(120, 400, 'red', 70), planet(240, 230, 'teal', 80));
  const P7 = sky(planet(180, 330, 'ringed', 90));
  const P9 = sky(planet(110, 420, 'teal', 74), planet(250, 260, 'ringed', 80));

  W.space = {
    id: 'space', name: 'Space', tag: 'to the moon', caddie: 'capy', sign: 'space', header: 'img/space/space-header.svg',
    hello: 'Welcome to space! Capy has his planet hat on.',
    ace: 'A hole in one! Blast off!', finish: 'Finish space', sinkVoice: 'bell', rail: 'metal',
    cheers: ['Hooray!', 'Out of this world!', 'Into the cup!', 'Blast off!', 'Stellar putt!'],
    confetti: ['star', 'dot', 'star', 'star'],
    sounds: { planet: 'bonk', moonlet: 'ting' }, amb: 'space',
    holes: [
      { name: 'Moon Walk', par: 2, tee: [180, 530], cup: [180, 108],
        tip: 'Craters dip the ball. Roll round them, or right through!',
        course: rect(72, 60, 288, 574),
        wells: [crater(130, 330, 40), crater(235, 230, 32)],
        decor: { props: [...twk([[40, 200], [324, 420]]), { k: 'telescope', x: 36, y: 520, s: 0.6 }] } },

      { name: 'Gravity', par: 2, tee: [120, 535], cup: [240, 104],
        tip: 'The planet pulls the ball round. Aim to one side and let it bend!',
        course: rect(66, 60, 294, 574),
        ...P2,
        decor: { props: twk([[36, 300], [326, 180]]) } },

      { name: 'Moonlets', par: 2, tee: [180, 535], cup: [180, 104],
        tip: 'A little moon orbits the planet. Time your putt!',
        course: rect(66, 60, 294, 574),
        wells: P2.wells.map((w) => ({ ...w, r: 70 })), bumpers: P2.bumpers,
        movers: [moons(180, 320, 62, 2, 0.8)],
        decor: { props: twk([[36, 420], [326, 260]]) } },

      { name: 'Crater Field', par: 3, tee: [100, 545], cup: [262, 104],
        tip: 'A field of craters. Pick your path!',
        course: rect(54, 60, 306, 580),
        blocks: [rect(120, 340, 306, 356)],
        wells: [crater(110, 430, 40), crater(230, 400, 34), crater(150, 300, 44), crater(260, 260, 30), crater(110, 180, 32), crater(210, 170, 36)],
        decor: { props: twk([[30, 320], [330, 480]]) } },

      { name: 'Two Planets', par: 2, tee: [180, 548], cup: [180, 100],
        tip: 'Two planets tugging the ball. Slip between them!',
        course: rect(50, 60, 310, 582),
        ...P5,
        blocks: [rect(96, 312, 264, 328)],
        decor: { props: twk([[30, 200], [330, 420]]) } },

      { name: 'Ring World', par: 3, tee: [96, 548], cup: [264, 104],
        tip: 'Round the corner and past the crater to the rocket.',
        course: [[50, 584], [150, 584], [150, 330], [310, 330], [310, 60], [50, 60]],
        wells: [crater(100, 420, 38), crater(200, 200, 44)],
        blocks: [rect(190, 160, 310, 176)],
        bumpers: [{ x: 110, y: 160, r: 18, kind: 'planet', color: 'red' }],
        movers: [moons(110, 160, 44, 1, -0.9)],
        decor: { props: twk([[250, 450], [330, 520]]) } },

      { name: 'Saturn', par: 3, tee: [180, 548], cup: [100, 100],
        tip: 'The ringed planet has two moons. Wait for a gap!',
        course: rect(50, 60, 310, 582),
        ...P7, movers: [moons(180, 330, 70, 2, 0.6)],
        boosts: [pad(262, 150, Math.PI, 210)],
        blocks: [rect(50, 190, 210, 206)],
        decor: { props: twk([[30, 250], [330, 380]]) } },

      { name: 'Asteroid Belt', par: 3, tee: [96, 550], cup: [264, 100],
        tip: 'A belt of moonlets drifting across. Thread through them!',
        course: rect(46, 60, 314, 584),
        blocks: [rect(46, 250, 200, 266), rect(150, 470, 314, 486)],
        movers: [moons(180, 380, 90, 3, 0.45), moons(260, 190, 46, 1, -0.8)],
        wells: [crater(110, 160, 38)],
        decor: { props: twk([[24, 400], [334, 300]]) } },

      { name: 'Launch Pad', par: 4, tee: [96, 556], cup: [262, 100],
        tip: 'The big one! Past both planets and their moons to the rocket. The star wheels can swing you round.',
        course: rect(40, 60, 320, 588),
        ...P9, movers: [moons(110, 420, 58, 1, 0.8), moons(250, 260, 64, 2, -0.6)],
        wells: [...P9.wells, crater(90, 160, 34)],
        blocks: [rect(160, 170, 320, 186), rect(40, 340, 190, 356)],
        boosts: [turn(250, 300, Math.atan2(-50, -130), 40, { mix: 0.3 }), turn(100, 112, Math.atan2(-12, 162), 40, { mix: 0.3 })],
        decor: { props: [...twk([[24, 300], [336, 460]]), { k: 'telescope', x: 26, y: 580, s: 0.5 }] } },
    ],
  };
})();
