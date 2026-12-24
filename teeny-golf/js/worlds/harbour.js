// Harbour world: Pip's harbour. Nine holes on the docks: ferries you ride across the water (the boat's soft middle
// stops the ball, then carries it over), rope bridges, shallows that push the ball, buoys, crates and life rings,
// and the lighthouse beam turning overhead. Fall in and the ball floats back to where you putted from.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect } = window.TG_SHAPES;
  const sea = (x0, x1, y0, y1) => rect(x0, y0, x1, y1);
  // a ferry crossing the water up and down the screen at x, from the dock at y = a to the dock at y = b
  const ferry = (x, a, b, o = {}) => ({ type: 'platform', kind: 'boat', catch: true, w: 48, h: 80, ax: x, ay: a, bx: x, by: b,
    period: o.period || 9, hold: o.hold != null ? o.hold : 0.24, phase: o.phase || 0, color: o.color || 'red' });
  // a boat sailing along a channel at y, between x = a and x = b
  const boat = (a, b, y, o = {}) => ({ type: 'platform', kind: 'boat', w: 76, h: 40, ax: a, ay: y, bx: b, by: y,
    period: o.period || 7, hold: o.hold != null ? o.hold : 0.15, phase: o.phase || 0, color: o.color || 'blue' });
  const bridge = (cx, y0, y1, w = 46) => ({ x: cx - w / 2, y: y0 - 6, w, h: y1 - y0 + 12 });
  const buoy = (x, y, color = 'red') => ({ x, y, r: 14, kind: 'buoy', color });
  const bol = (x, y) => ({ x, y, r: 12, kind: 'bollard' }), crate = (x, y) => ({ x, y, r: 15, kind: 'crate' }), ring = (x, y) => ({ x, y, r: 18, kind: 'lifering' });
  const shallows = (x, y, w, h, ax, ay = 0) => ({ x, y, w, h, ax, ay });

  W.harbour = {
    id: 'harbour', name: 'Harbour', tag: 'ride the little ferries', caddie: 'pip', sign: 'harbour', header: 'img/harbour/harbour-header.svg',
    hello: 'Welcome to the harbour! Pip will hold the flag for you.',
    ace: 'A hole in one! Ahoy!', finish: 'Finish the harbour', sinkVoice: 'bell', rail: 'wood',
    cheers: ['Hooray!', 'Ship shape!', 'Into the cup!', 'Ahoy! Lovely putt.', 'What a putt!'],
    dropLines: ['Splash! It floated back to you.', 'Into the sea! Here it is again, no extra stroke.', 'Plop! Wait for the ferry next time.'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { buoy: 'boing', bollard: 'knock', crate: 'thup', lifering: 'squish' }, drop: 'splash', boardSound: 'thup', amb: 'harbour',
    holes: [
      { name: 'The Jetty', par: 2, tee: [180, 528], cup: [180, 100],
        tip: 'No rails on the jetty! Putt gently past the bollards.',
        course: rect(96, 46, 264, 578), open: [1, 3],
        bumpers: [bol(150, 330), bol(214, 250), buoy(150, 170, 'yellow')] },

      { name: 'Rope Bridge', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'Roll across the water on the little bridge.',
        course: rect(70, 46, 290, 578),
        drops: [sea(70, 290, 270, 340)], bridges: [bridge(180, 270, 340)],
        bumpers: [bol(120, 180), ring(240, 420)] },

      { name: 'The Ferry', par: 3, tee: [180, 535], cup: [180, 96],
        tip: 'Wait for the ferry at the dock, roll onto it, and ride across!',
        course: rect(60, 46, 300, 578),
        drops: [sea(60, 300, 236, 364)],
        movers: [ferry(180, 350, 250, { period: 9 })],
        bumpers: [bol(110, 450), bol(250, 450), buoy(120, 160)] },

      { name: 'Shallows', par: 3, tee: [110, 540], cup: [250, 96],
        tip: 'The shallow water pushes the ball. Lean into it!',
        course: rect(56, 46, 304, 578),
        slopes: [shallows(56, 380, 248, 70, 80), shallows(56, 220, 248, 70, -80)],
        bumpers: [buoy(250, 480), buoy(110, 310, 'yellow'), bol(250, 160)] },

      { name: 'Cargo Dock', par: 3, tee: [100, 540], cup: [262, 96],
        tip: 'Crates and life rings everywhere! Bank your way through.',
        course: rect(50, 46, 310, 578),
        blocks: [rect(50, 300, 196, 318)],
        bumpers: [crate(160, 440), crate(250, 380), ring(100, 230), crate(200, 220), bol(270, 170), crate(150, 120)] },

      { name: 'Lighthouse Point', par: 3, tee: [180, 545], cup: [180, 96],
        tip: 'A boat sails along the channel. Roll onto it to get across!',
        course: rect(56, 46, 304, 578),
        drops: [sea(56, 304, 282, 318)], decor: { lanes: [[56, 300, 304, 300]], beam: { x: 280, y: 70, a0: 2.4, speed: 0.5, len: 140 } },
        movers: [boat(110, 250, 300, { period: 7 })],
        bumpers: [buoy(110, 190), bol(250, 210), ring(180, 430)] },

      { name: 'Two Ferries', par: 4, tee: [110, 548], cup: [250, 92],
        tip: 'Two ferries, one after the other. Ride the red one, then the blue one.',
        course: rect(50, 40, 310, 582),
        drops: [sea(50, 310, 382, 470), sea(50, 310, 150, 238)],
        movers: [ferry(110, 456, 396, { period: 8 }), ferry(250, 224, 164, { period: 7, color: 'blue', phase: 0.4 })],
        bumpers: [bol(250, 320), buoy(110, 290, 'yellow')] },

      { name: 'Harbour Loop', par: 4, tee: [96, 545], cup: [264, 545],
        tip: 'Up the left dock, over the bridge, and down the right.',
        course: [[50, 578], [142, 578], [142, 200], [218, 200], [218, 578], [310, 578], [310, 50], [50, 50]],
        drops: [sea(142, 218, 50, 200)], bridges: [{ x: 136, y: 102, w: 88, h: 46 }],
        slopes: [shallows(218, 240, 92, 120, 0, 60)],
        bumpers: [bol(96, 300), buoy(264, 400), ring(264, 140)] },

      { name: 'Lighthouse Harbour', par: 4, tee: [96, 548], cup: [264, 96],
        tip: 'The big one! Bridge, boat, then the ferry home.',
        course: rect(44, 40, 316, 582),
        drops: [sea(44, 316, 440, 476), sea(44, 316, 170, 290)],
        bridges: [bridge(96, 440, 476, 50)],
        movers: [ferry(264, 276, 184, { period: 9 })],
        slopes: [shallows(44, 320, 272, 70, 70)],
        bumpers: [bol(180, 380), buoy(110, 370, 'yellow'), crate(200, 520), ring(120, 110)],
        decor: { beam: { x: 300, y: 60, a0: 2.4, speed: 0.45, len: 150 } } },
    ],
  };
})();
