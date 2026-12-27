// Carousel world: Daisy's fairground. Nine holes: turning carousels (the deck carries the ball, the horses ride
// round and bump it, the red hub in the middle is a bumper), helter-skelters that swirl the ball round and out,
// ring posts and drums, bunting, balloons and the Ferris wheel watching over it all.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, turn } = window.TG_SHAPES;
  // a carousel: deck radius 94 (scaled by s), hub bumper 30, horses riding round at 64
  function carousel(x, y, spin = 0.55, o = {}) {
    const s = o.s || 1;
    return {
      movers: [{ type: 'platform', r: 94 * s, x, y, spin }, { type: 'orbit', kind: 'horse', x, y, R: 64 * s, n: o.horses || 3, speed: spin, r: 13, path: false, a0: o.a0 || 0 }],
      bumpers: [{ x, y, r: 30 * s, kind: 'hub', hidden: true }],
    };
  }
  const skelter = (x, y, dir = 1, r = 55) => ({ x, y, r, dir, k: 380, out: 110 });
  const post = (x, y) => ({ x, y, r: 14, kind: 'ringPost' }), drum = (x, y) => ({ x, y, r: 14, kind: 'drum' });
  const merge = (...parts) => parts.reduce((a, p) => ({ movers: [...a.movers, ...(p.movers || [])], bumpers: [...a.bumpers, ...(p.bumpers || [])] }), { movers: [], bumpers: [] });
  const balloons = (x, y) => [{ k: 'balloon-red', x, y, s: 0.8 }, { k: 'balloon-yellow', x: x + 14, y: y + 6, s: 0.8 }, { k: 'balloon-teal', x: x - 13, y: y + 8, s: 0.8 }];
  const top = (x0, x1) => [[x0, 66, x1 - x0]];

  const C3 = carousel(180, 300, 0.55), C6 = carousel(180, 340, -0.6, { s: 0.85, horses: 2 }), C7 = carousel(180, 380, 0.5, { s: 0.85 });
  const C9a = carousel(110, 420, 0.6, { s: 0.7, horses: 2 }), C9b = carousel(250, 230, -0.55, { s: 0.7, horses: 2 });

  W.fair = {
    id: 'fair', name: 'Carousel', tag: 'round and round', caddie: 'daisy', sign: 'carousel', header: 'img/carousel/carousel-header.svg',
    hello: 'Welcome to the fair! Daisy will hold the flag for you.',
    ace: 'A hole in one! Ring the bell!', finish: 'Finish the fair', sinkVoice: 'bell', rail: 'wood',
    cheers: ['Hooray!', 'Lovely putt!', 'Into the cup!', 'Round and in!', 'What a ride!'],
    confetti: ['star', 'dot', 'star', 'leaf'],
    sounds: { ringPost: 'ting', drum: 'bonk', horse: 'thup', hub: 'bonk' }, amb: 'fair',
    holes: [
      { name: 'Fairground Gate', par: 2, tee: [180, 530], cup: [180, 108],
        tip: 'Ring posts and drums bump the ball. Putt between them!',
        course: rect(72, 60, 288, 574),
        bumpers: [post(130, 330), drum(232, 260), post(180, 200), drum(180, 400)],
        decor: { bunting: top(72, 288), props: balloons(40, 300) } },

      { name: 'Helter-Skelter', par: 2, tee: [180, 535], cup: [180, 104],
        tip: 'The helter-skelter swirls the ball round and out. Aim to one side!',
        course: rect(66, 60, 294, 574),
        swirls: [skelter(180, 320)],
        bumpers: [drum(110, 190), drum(250, 190)],
        decor: { bunting: top(66, 294) } },

      { name: 'The Carousel', par: 2, tee: [180, 545], cup: [180, 100],
        tip: 'The carousel turns and the horses ride round. Roll across the deck!',
        course: rect(60, 60, 300, 580),
        ...merge(C3),
        decor: { bunting: top(60, 300) } },

      { name: 'Ring Toss', par: 3, tee: [100, 545], cup: [262, 104],
        tip: 'A field of ring posts. Bank your way across!',
        course: rect(54, 60, 306, 580),
        blocks: [rect(54, 300, 176, 318), rect(150, 440, 306, 456)],
        bumpers: [post(240, 400), post(96, 392), post(270, 340), post(110, 220), post(200, 240), post(260, 180)],
        decor: { bunting: top(54, 306) } },

      { name: 'Two Slides', par: 3, tee: [180, 548], cup: [180, 100],
        tip: 'Two helter-skelters, swirling opposite ways. Thread between them!',
        course: rect(50, 60, 310, 582),
        swirls: [skelter(112, 390, 1, 50), skelter(248, 250, -1, 50)],
        bumpers: [drum(250, 440), drum(110, 200), post(180, 320), post(150, 160), post(210, 160)],
        decor: { bunting: top(50, 310) } },

      { name: 'Horse Ride', par: 3, tee: [180, 548], cup: [100, 104],
        tip: 'Ride the carousel round, then roll off toward the flag.',
        course: rect(50, 60, 310, 582),
        movers: C6.movers, bumpers: [...C6.bumpers, drum(260, 160), post(180, 180)],
        blocks: [rect(50, 210, 140, 226)],
        decor: { bunting: top(50, 310), props: balloons(326, 420) } },

      { name: 'Merry-Go-Round', par: 3, tee: [96, 548], cup: [264, 104],
        tip: 'Past the carousel, then up past the slide.',
        course: rect(46, 60, 314, 582),
        movers: C7.movers, bumpers: [...C7.bumpers, post(90, 230)],
        blocks: [rect(150, 260, 314, 276)],
        swirls: [skelter(240, 190, -1, 44)],
        decor: { bunting: top(46, 314) } },

      { name: 'Big Top Alley', par: 3, tee: [96, 550], cup: [264, 100],
        tip: 'Round the bend! The turn wheel points you past the drums and the ring posts.',
        course: [[50, 584], [150, 584], [150, 320], [310, 320], [310, 60], [50, 60]],
        blocks: [rect(150, 180, 220, 196)],
        boosts: [turn(90, 190, Math.atan2(100 - 190, 264 - 90), 20)],   // at the bend, a turn wheel points at the cup (fair aces)
        bumpers: [drum(128, 470), drum(110, 300), post(190, 260), post(260, 240), drum(240, 140)],
        decor: { bunting: top(50, 310), props: balloons(250, 420) } },

      { name: 'The Grand Fair', par: 4, tee: [180, 556], cup: [268, 100],
        tip: 'The whole fair! Two carousels and a slide between them.',
        course: rect(40, 60, 320, 588),
        movers: [...C9a.movers, ...C9b.movers],
        bumpers: [...C9a.bumpers, ...C9b.bumpers, post(270, 470), drum(90, 140)],
        blocks: [rect(130, 330, 320, 346)],
        swirls: [skelter(250, 400, 1, 40)],
        decor: { bunting: top(40, 320) } },
    ],
  };
})();
