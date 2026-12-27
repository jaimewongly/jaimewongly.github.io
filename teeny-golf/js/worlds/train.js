// Train world: Baba's train station. Nine holes: luggage bumpers, trains you ride across the tracks
// (miss the train and the ball rolls back to you, no extra stroke), turntables and tunnels.
// Course units: 360 x 600. A train is a raft: { type:'platform', kind:'train', w, h, ax, ay, bx, by, period, hold, cars }.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, circle, lane, turn } = window.TG_SHAPES;
  const PI = Math.PI;
  // a track bed across the course at height y (from x0 to x1), and its decor track
  const bed = (x0, x1, y) => rect(x0, y - 17, x1, y + 17);
  const trk = (x0, x1, y) => [[x0, y], [x1, y]];
  // a train on the bed at y, gliding between x = a and x = b (its middle)
  const train = (a, b, y, o = {}) => ({ type: 'platform', kind: 'train', w: o.cars === 0 ? 84 : 152, h: 40, ax: a, ay: y, bx: b, by: y,
    period: o.period || 8, hold: o.hold != null ? o.hold : 0.18, phase: o.phase || 0, cars: o.cars != null ? o.cars : 1 });

  W.train = {
    id: 'train', name: 'Train station', tag: 'hop on the little trains', caddie: 'baba', sign: 'train', header: 'img/train/train-header.svg',
    hello: 'All aboard the train station! Baba will hold the flag for you.',
    ace: 'A hole in one! Toot toot!', finish: 'Finish the station', sinkVoice: 'whistle', rail: 'metal',
    cheers: ['Hooray!', 'Right on time!', 'Into the cup!', 'Toot toot! Lovely putt.', 'What a putt!'],
    dropLines: ['Oops! You missed the train. Back you come.', 'The train was out! Here it is again.', 'Whoops! Wait for the train next time.'],
    confetti: ['star', 'dot', 'dot', 'leaf'],
    sounds: { suitcase: 'thup', barrel: 'knock' }, drop: 'whoosh', amb: 'train',
    holes: [
      { name: 'Platform One', par: 2, tee: [180, 525], cup: [180, 108],
        tip: 'Suitcases and barrels bump the ball. Putt round them!',
        course: rect(70, 50, 290, 572),
        bumpers: [{ x: 196, y: 320, r: 14, kind: 'barrel' }, { x: 118, y: 232, r: 13, kind: 'suitcase' }, { x: 246, y: 190, r: 14, kind: 'barrel' }],
        decor: { props: [{ k: 'platform', x: 180, y: 452, s: 1 }] } },

      { name: 'Hop On', par: 2, tee: [180, 530], cup: [180, 104],
        tip: 'Roll onto the train to cross the tracks. Miss it, and you come back!',
        course: rect(60, 50, 300, 572),
        drops: [bed(60, 300, 300)],
        movers: [train(140, 220, 300, { period: 7 })],
        bumpers: [{ x: 116, y: 168, r: 13, kind: 'suitcase' }],
        decor: { tracks: [trk(40, 320, 300)], signals: [{ x: 270, y: 392, m: 0, at: 180 }] } },

      { name: 'Turntable', par: 2, tee: [180, 535], cup: [128, 98],
        tip: 'The turntable spins the ball round. Let it point you up the left!',
        course: [[142, 572], [218, 572], [218, 338], [268, 338], [268, 180], [170, 180], [170, 50], [86, 50], [86, 338], [142, 338]],
        movers: [{ type: 'platform', r: 56, x: 177, y: 259, spin: -0.9 }],
        bumpers: [{ x: 243, y: 205, r: 12, kind: 'barrel' }] },

      // the tunnel shoots the ball straight up its line to the cup (nothing in the way): aim into the mouth, judge the speed.
      // The cut corner past the cup sends a too-hard putt off sideways instead of bouncing it back in (fair aces, 2026-12-27)
      { name: 'Tunnel Line', par: 3, tee: [262, 530], cup: [254, 104],
        tip: 'The wall goes all the way across. Take the tunnel! It pops you out straight up.',
        course: [[50, 50], [226, 50], [310, 134], [310, 572], [50, 572]],
        blocks: [rect(50, 292, 310, 314)],
        tunnels: [{ ax: 150, ay: 352, bx: 254, by: 262, r: 13, fa: PI / 2, out: -PI / 2 }],
        bumpers: [{ x: 186, y: 200, r: 14, kind: 'barrel' }, { x: 120, y: 150, r: 13, kind: 'suitcase' }, { x: 238, y: 430, r: 13, kind: 'suitcase' }] },

      { name: 'Goods Yard', par: 3, tee: [96, 528], cup: [266, 96],
        tip: 'Bank off the rails through the yard. The luggage is soft!',
        course: lane([[96, 572], [96, 388], [266, 268], [266, 50]], 104),
        bumpers: [{ x: 72, y: 462, r: 13, kind: 'suitcase' }, { x: 182, y: 330, r: 14, kind: 'barrel' }, { x: 292, y: 170, r: 13, kind: 'suitcase' }, { x: 290, y: 236, r: 12, kind: 'barrel' }],
        slopes: [{ x: 214, y: 110, w: 104, h: 90, ax: -50, ay: 0 }] },

      { name: 'Two Lines', par: 3, tee: [180, 545], cup: [180, 92],
        tip: 'Two trains to catch! Watch the signals: green means go.',
        course: rect(50, 40, 310, 580),
        drops: [bed(50, 310, 420), bed(50, 310, 228)],
        movers: [train(126, 234, 420, { period: 7.5 }), train(94, 266, 228, { period: 6.2, cars: 0, phase: 0.35 })],
        bumpers: [{ x: 100, y: 330, r: 13, kind: 'suitcase' }, { x: 260, y: 325, r: 14, kind: 'barrel' }],
        decor: { tracks: [trk(30, 330, 420), trk(30, 330, 228)], signals: [{ x: 282, y: 512, m: 0, at: 180 }, { x: 78, y: 318, m: 1, at: 180 }] } },

      { name: 'Roundhouse', par: 3, tee: [180, 545], cup: [180, 186],
        tip: 'The big turntable sends you round the engine shed. Watch where it points!',
        course: roundhouse(),
        blocks: [rect(128, 210, 232, 226)],
        movers: [{ type: 'platform', r: 60, x: 180, y: 318, spin: 0.8 }],
        bumpers: [{ x: 76, y: 268, r: 13, kind: 'barrel' }, { x: 284, y: 268, r: 13, kind: 'barrel' }],
        decor: {} },

      { name: 'Mail Train', par: 3, tee: [92, 540], cup: [262, 96],
        tip: 'Ride the mail train, then hop through the tunnel.',
        course: rect(44, 50, 316, 580),
        drops: [bed(44, 316, 410)],
        blocks: [rect(44, 228, 316, 248)],
        movers: [train(120, 240, 410, { period: 8, phase: 0.2 })],
        tunnels: [{ ax: 92, ay: 290, bx: 262, by: 208, r: 15, fa: PI / 2, out: -PI / 2 }],
        bumpers: [{ x: 190, y: 320, r: 14, kind: 'barrel' }, { x: 290, y: 300, r: 13, kind: 'suitcase' }, { x: 204, y: 150, r: 12, kind: 'barrel' }],
        decor: { tracks: [trk(24, 336, 410)], signals: [{ x: 70, y: 500, m: 0, at: 110 }] } },

      { name: 'Grand Central', par: 4, tee: [92, 548], cup: [268, 90],
        tip: 'The big one! Catch the train and take a spin, or cross the little footpath by the turn wheel.',
        course: [[40, 580], [320, 580], [320, 40], [40, 40]],
        drops: [bed(40, 320, 470)],
        blocks: [rect(40, 236, 220, 254), rect(220, 160, 236, 400)],
        movers: [train(116, 244, 470, { period: 7.2 }), { type: 'platform', r: 52, x: 128, y: 344, spin: 0.85 }],
        bridges: [{ x: 273, y: 449, w: 34, h: 42, cobble: true }],
        boosts: [turn(290, 512, Math.atan2(-422, -22), 20)],
        bumpers: [{ x: 306, y: 300, r: 14, kind: 'barrel' }, { x: 120, y: 110, r: 13, kind: 'suitcase' }, { x: 300, y: 120, r: 12, kind: 'barrel' }],
        decor: { tracks: [trk(20, 340, 470)], signals: [{ x: 300, y: 560, m: 0, at: 92 }] } },
    ],
  };
  // the roundhouse: a round shed with a lane coming in at the bottom
  function roundhouse() {
    const cx = 180, cy = 300, r = 140, hw = 30, n = 44;
    const a0 = Math.PI / 2 + Math.asin(hw / r), a1 = Math.PI / 2 - Math.asin(hw / r) + Math.PI * 2;
    const pts = [[cx - hw, 575]];
    for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    pts.push([cx + hw, 575]);
    return pts;
  }
})();
