// Clock world: the Cuckoo Workshop. Nine holes, each teaching one idea at a time.
// Course units: 360 x 600. Polygons go round the course; blocks are solid; movers are clock parts.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});

  // a round clock-face bowl with a lane running down from it, as one outline
  function bowlLane(cx, cy, r, x0, x1, bottom, n = 44) {
    const yL = cy + Math.sqrt(r * r - (x0 - cx) ** 2), yR = cy + Math.sqrt(r * r - (x1 - cx) ** 2);
    const a0 = Math.atan2(yL - cy, x0 - cx), a1 = Math.atan2(yR - cy, x1 - cx) + Math.PI * 2;
    const pts = [[x0, bottom], [x0, yL]];
    for (let k = 1; k < n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    pts.push([x1, yR], [x1, bottom]);
    return pts;
  }
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  W.clock = {
    id: 'clock', name: 'Cuckoo Workshop', tag: 'putt round the ticking hands', caddie: 'mabel',
    hello: 'Welcome to the Cuckoo Workshop! Mabel will hold the flag for you.',
    ace: 'A hole in one! Cuckoo!', finish: 'Finish the workshop', sinkVoice: 'cuckoo', rail: 'wood',
    cheers: ['Hooray!', 'Plunk! Lovely putt.', 'Into the cup!', 'What a putt!', 'Cuckoo! Well done.'],
    confetti: ['star', 'cog', 'leaf', 'dot'],
    holes: [
      { name: 'First Tick', par: 2, tee: [115, 520], cup: [272, 140],
        tip: 'The floor tips to the right here. Aim a little left!',
        course: [[40, 570], [190, 570], [190, 236], [330, 236], [330, 60], [40, 60]],
        bumpers: [{ x: 112, y: 150, r: 20, kind: 'cog', teeth: 8 }],
        slopes: [{ x: 40, y: 330, w: 150, h: 110, ax: 60, ay: 0 }] },

      { name: 'Cog Row', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'Slip between the cogs, or bounce off one!',
        course: rect(50, 50, 310, 570),
        bumpers: [{ x: 100, y: 300, r: 18, kind: 'cog', teeth: 7 }, { x: 180, y: 300, r: 18, kind: 'cog', teeth: 7 }, { x: 260, y: 300, r: 18, kind: 'cog', teeth: 7 }],
        decor: {} },

      { name: 'Pine Cone Path', par: 2, tee: [255, 530], cup: [105, 92],
        tip: 'Pine cones are soft bumpers. Go up, across, then up again.',
        course: [[190, 575], [320, 575], [320, 230], [170, 230], [170, 40], [40, 40], [40, 360], [190, 360]],
        bumpers: [{ x: 255, y: 296, r: 13, kind: 'cone' }, { x: 108, y: 296, r: 13, kind: 'cone' }, { x: 136, y: 170, r: 12, kind: 'cone' }] },

      { name: 'Tick Tock', par: 3, tee: [180, 525], cup: [180, 112],
        tip: 'The hand only bumps a rolling ball. Wait for it to pass!',
        course: rect(30, 50, 330, 575),
        blocks: [rect(30, 400, 92, 418), rect(268, 400, 330, 418)],
        bumpers: [{ x: 96, y: 480, r: 17, kind: 'cog', teeth: 7 }, { x: 264, y: 480, r: 17, kind: 'cog', teeth: 7 }, { x: 180, y: 290, r: 12, kind: 'cap' }],
        movers: [{ type: 'hand', x: 180, y: 290, len: 112, w: 6, speed: 0.75, a0: -Math.PI / 2 }],
        decor: { face: { x: 180, y: 290, r: 126 } } },

      { name: 'Swing Time', par: 3, tee: [180, 545], cup: [180, 118],
        tip: 'Wait for the pendulum to swing to one side, then go!',
        course: bowlLane(180, 205, 140, 115, 245, 575),
        bumpers: [{ x: 180, y: 360, r: 7, kind: 'cap' }, { x: 112, y: 190, r: 13, kind: 'cone' }, { x: 248, y: 190, r: 13, kind: 'cone' }],
        movers: [{ type: 'pendulum', x: 180, y: 360, len: 78, rod: 3, bob: 15, base: Math.PI / 2, amp: 0.72, period: 2.6 }],
        decor: { face: { x: 180, y: 205, r: 116, bowl: 140 } } },

      { name: 'Gear Train', par: 4, tee: [105, 520], cup: [255, 515],
        tip: 'Round the top past the big cog. The brass turn wheels swing a bold putt round!',
        course: rect(40, 50, 320, 570),
        blocks: [rect(168, 196, 192, 570)],
        boosts: [window.TG_SHAPES.turn(105, 164, 0, 40), window.TG_SHAPES.turn(255, 164, Math.PI / 2, 40)],
        bumpers: [{ x: 180, y: 112, r: 25, kind: 'cog', teeth: 9, spin: 1.2 }, { x: 72, y: 300, r: 13, kind: 'cog', teeth: 6 }, { x: 288, y: 300, r: 13, kind: 'cog', teeth: 6 }] },

      { name: 'Cuckoo Door', par: 3, tee: [180, 530], cup: [180, 110],
        tip: 'The cuckoo opens the little door now and then. Putt through!',
        course: rect(60, 50, 300, 570),
        blocks: [rect(60, 292, 150, 308), rect(210, 292, 300, 308)],
        bumpers: [{ x: 112, y: 190, r: 13, kind: 'cone' }, { x: 248, y: 190, r: 13, kind: 'cone' }],
        movers: [{ type: 'door', ax: 150, ay: 300, bx: 210, by: 300, w: 6, period: 3.4, open: 0.42, cuckoo: true, squeeze: true }] },   // squeeze: shutting on a ball never shoves it into the wall

      { name: 'Two Hands', par: 3, tee: [180, 545], cup: [180, 150],
        tip: 'The long hand is quick and the short hand is slow.',
        course: bowlLane(180, 255, 150, 125, 235, 575),
        bumpers: [{ x: 180, y: 255, r: 12, kind: 'cap' }, { x: 150, y: 470, r: 12, kind: 'cone' }, { x: 212, y: 430, r: 12, kind: 'cone' }],
        movers: [{ type: 'hand', x: 180, y: 255, len: 122, w: 5, speed: 0.62, a0: 0.4 },
                 { type: 'hand', x: 180, y: 255, len: 76, w: 7, speed: -0.33, a0: 2.4 }],
        decor: { face: { x: 180, y: 255, r: 138, bowl: 150 } } },

      { name: 'Grandfather Clock', par: 4, tee: [180, 550], cup: [180, 72],
        tip: 'Pendulum, door, then the face. One step at a time!',
        course: bowlLane(180, 168, 128, 120, 240, 575),
        bumpers: [{ x: 180, y: 400, r: 7, kind: 'cap' }, { x: 180, y: 168, r: 11, kind: 'cap' },
                  { x: 95, y: 150, r: 14, kind: 'cog', teeth: 6, spin: -2 }, { x: 265, y: 150, r: 14, kind: 'cog', teeth: 6, spin: 2 }],
        movers: [{ type: 'pendulum', x: 180, y: 400, len: 58, rod: 3, bob: 13, base: Math.PI / 2, amp: 0.8, period: 2.2 },
                 { type: 'door', ax: 120, ay: 330, bx: 240, by: 330, w: 6, period: 4, open: 0.45, cuckoo: true },
                 { type: 'hand', x: 180, y: 168, len: 64, w: 6, speed: 0.8, a0: 0 }],
        decor: { face: { x: 180, y: 168, r: 118, bowl: 128 } } },
    ],
  };
})();
