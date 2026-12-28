// Tea party world: Jingles' tea party on a scalloped tablecloth. Nine holes: saucers that gently pull the ball in,
// lazy Susans that turn and carry it round, sugar cubes, teacups, macarons and cake stands. The cup is a teacup.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad, turn } = window.TG_SHAPES;
  const saucer = (x, y, r = 46) => ({ x, y, r, g: 150 });
  const susan = (x, y, spin = 0.8, r = 56) => ({ type: 'platform', r, x, y, spin });
  const mac = (x, y, flavor = 'mint') => ({ x, y, r: 14, kind: 'macaron', flavor });
  const cup = (x, y) => ({ x, y, r: 15, kind: 'teacup' }), stand = (x, y) => ({ x, y, r: 28, kind: 'cakeStand' });
  // a sugar cube (24 square) or a stack (50 x 38): solid blocks
  const cube = (x, y) => ({ x, y, w: 24, h: 24, k: 'sugar-cube' });
  const stack = (x, y) => ({ x, y, w: 50, h: 38, k: 'sugar-stack' });
  const doily = (x, y, s = 1) => ({ k: 'doily', x, y, s });
  // the teapot points its spout at the cup (from the left, or flipped from the right)
  const pot = (x, y, flip) => ({ k: 'teapot', x, y, s: 0.8, flip });
  // the teapot is solid: a firm body where the glow-up draws it (set back from the cup, a little smaller), so the
  // ball clinks off it instead of rolling through (Jaime, 2026-12-27)
  const potBody = (x, y, flip) => ({ x: x + (flip ? 22 : -24) + (flip ? -1 : 1) * 24, y: y + 9, r: 19, kind: 'teapot', feel: 'firm', hide: true });

  W.tea = {
    id: 'tea', name: 'Tea party', tag: 'round the saucers', caddie: 'jingles', sign: 'tea', header: 'img/tea/tea-header.svg',
    hello: 'Welcome to the tea party! Jingles will hold the flag for you.',
    ace: 'A hole in one! Tea for two!', finish: 'Finish the tea party', sinkVoice: 'clink', rail: 'cushion',
    cheers: ['Hooray!', 'Splendid putt!', 'Into the teacup!', 'Clink! Lovely putt.', 'What a treat!'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { macaron: 'squish', teacup: 'clink', cakeStand: 'bonk', teapot: 'clink' }, amb: 'tea',
    holes: [
      { name: 'Tablecloth', par: 2, tee: [180, 530], cup: [180, 108],
        tip: 'Macarons are soft. Putt between them!',
        course: rect(74, 56, 286, 574),
        bumpers: [mac(206, 320, 'lemon'), mac(120, 230, 'berry'), mac(240, 196), potBody(110, 112)],
        decor: { props: [pot(110, 112), doily(206, 320, 0.7)] } },

      { name: 'The Saucer', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The saucer pulls the ball in gently. Give it enough to roll out the other side!',
        course: rect(66, 56, 294, 574),
        wells: [saucer(180, 320)],
        bumpers: [cup(110, 190), cup(250, 190)] },

      { name: 'Lazy Susan', par: 2, tee: [180, 535], cup: [270, 110],
        tip: 'The lazy Susan turns and carries the ball round. Ride it to the right!',
        course: [[136, 574], [224, 574], [224, 380], [300, 380], [300, 60], [60, 60], [60, 380], [136, 380]],
        movers: [susan(180, 290, -0.8, 62)],
        bumpers: [mac(96, 110, 'berry')] },

      { name: 'Sugar Cubes', par: 3, tee: [100, 545], cup: [260, 104],
        tip: 'Weave between the sugar cubes.',
        course: rect(54, 56, 306, 580),
        sugar: [cube(100, 430), cube(170, 430), cube(222, 430), cube(160, 300), cube(222, 300), cube(272, 300), cube(100, 190), cube(150, 190), cube(200, 190)],
        bumpers: [mac(280, 440, 'lemon'), mac(80, 300, 'mint')] },

      { name: 'Teacup Row', par: 3, tee: [180, 548], cup: [180, 104],
        tip: 'A row of teacups, and macarons behind. Find the gap!',
        course: rect(56, 56, 304, 582),
        bumpers: [cup(118, 400), cup(180, 400), cup(260, 400), mac(140, 290, 'berry'), mac(220, 290, 'lemon'), cup(100, 180), cup(180, 180), cup(260, 180)],
        decor: { props: [doily(180, 400, 0.7)] } },

      { name: 'Two Saucers', par: 3, tee: [180, 548], cup: [96, 104],
        tip: 'Two saucers either side of the cake stand. Do not get caught!',
        course: rect(50, 56, 310, 582),
        wells: [saucer(110, 330, 50), saucer(250, 330, 50)],
        sugar: [cube(62, 200), cube(87, 200), cube(112, 200), cube(137, 200), cube(162, 200), cube(187, 200), cube(212, 200), cube(237, 200)],
        boosts: [turn(282, 172, Math.atan2(104 - 172, 96 - 282), 20, { mix: 1.3 })],   // past the sugar, a turn wheel points at the cup (fair aces)
        bumpers: [stand(180, 330), mac(250, 106, 'mint')],
        decor: { props: [doily(180, 330, 1.1)] } },

      { name: 'Spin the Susans', par: 2, tee: [96, 548], cup: [264, 100],
        tip: 'Two lazy Susans turning opposite ways. Hop from one to the other!',
        course: rect(46, 56, 314, 582),
        movers: [susan(120, 400, 0.8), susan(240, 240, -0.8)],
        sugar: [stack(250, 440), stack(110, 200), cube(178, 320), cube(203, 320), cube(228, 320), cube(253, 320), cube(278, 320)],
        bumpers: [mac(290, 360, 'berry')] },

      { name: 'High Tea', par: 3, tee: [180, 548], cup: [180, 100],
        tip: 'Cake stands and sugar stacks! Bank your way up the table.',
        course: rect(50, 56, 310, 582),
        sugar: [stack(120, 430), stack(240, 330), stack(120, 220)],
        bumpers: [stand(250, 470), stand(100, 320), cup(250, 190), mac(198, 260, 'lemon'), potBody(270, 108, true)],
        decor: { props: [pot(270, 108, true)] } },

      { name: 'The Tea Party', par: 4, tee: [96, 550], cup: [264, 104],
        tip: 'The whole party! Saucer, lazy Susan, then past the sugar to the teacup.',
        course: rect(44, 56, 316, 584),
        wells: [saucer(110, 420, 44)],
        movers: [susan(220, 300, -0.75, 58)],
        boosts: [turn(84, 188, Math.atan2(104 - 188, 264 - 84), 0, { mix: 1.3 })],   // a turn wheel that points at the teacup (fair aces)
        sugar: [cube(130, 220), cube(155, 220), cube(180, 220), cube(205, 220), cube(230, 220), cube(255, 220), cube(280, 220), cube(305, 220), stack(280, 450)],
        bumpers: [cup(214, 178), mac(150, 330, 'berry'), stand(80, 130), potBody(168, 96)],
        decor: { props: [pot(168, 96)] } },
    ],
  };
})();
