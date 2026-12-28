// Chocolate box world: Skunky's box of chocolates. Nine holes: truffle bumpers, sticky caramel that slows the ball,
// ribbons that push it along, gold dividers, and the box lid propped over one corner. Every cup is a paper sweet cup.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, lane, pad, turn } = window.TG_SHAPES;
  // a gold divider: a thin bar from (x0, y) to (x1, y)
  const div = (x0, x1, y) => rect(Math.min(x0, x1), y - 6, Math.max(x0, x1), y + 6);
  const tr = (x, y, flavor = 'dark', r = 14) => ({ x, y, r, kind: 'truffle', flavor });
  // the lid, propped over part of the box: a solid block, drawn with the artist's lid
  const lidAt = (x, y, w, h) => ({ block: rect(x, y, x + w, y + h), decor: [x, y, w, h, 0] });

  const L6 = lidAt(56, 64, 150, 118), L9 = lidAt(186, 250, 132, 104);
  W.choc = {
    id: 'choc', name: 'Chocolate box', tag: 'roll round the truffles', caddie: 'skunky', sign: 'chocolate', header: 'img/chocolate/chocolate-header.svg',
    hello: 'Welcome to the chocolate box! Skunky will hold the flag for you.',
    ace: 'A hole in one! How sweet!', finish: 'Finish the box', sinkVoice: 'clink', rail: 'soft',
    cheers: ['Hooray!', 'Sweet putt!', 'Into the paper cup!', 'Yum! Lovely putt.', 'What a treat!'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { truffle: 'squish' }, amb: 'choc',
    holes: [
      { name: 'First Bite', par: 2, tee: [180, 528], cup: [180, 104],
        tip: 'Truffles are soft. Putt between them!',
        course: rect(70, 50, 290, 574),
        bumpers: [tr(206, 300, 'milk'), tr(118, 220, 'dark'), tr(250, 190, 'white')] },

      { name: 'Caramel Pool', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'Caramel is sticky! Putt a little harder to roll across it.',
        course: rect(60, 50, 300, 574),
        slow: [{ x: 60, y: 250, w: 240, h: 110 }],
        bumpers: [tr(110, 160, 'milk'), tr(250, 170, 'dark')] },

      { name: 'Ribbon Run', par: 2, tee: [116, 530], cup: [116, 100],
        tip: 'The ribbon pushes the ball to the right. Aim left of the cup!',
        course: rect(60, 50, 300, 574),
        slopes: [{ x: 60, y: 260, w: 240, h: 60, ax: 360, ay: 0, swish: true }],
        bumpers: [tr(244, 150, 'white')] },

      { name: 'Dividers', par: 3, tee: [100, 540], cup: [260, 96],
        tip: 'Weave through the gold dividers, or thread both little gaps in one!',
        course: rect(50, 50, 310, 576),
        blocks: [div(50, 130, 418), div(160, 222, 418), div(138, 175, 290), div(205, 310, 290), div(50, 222, 166)],
        bumpers: [tr(270, 470, 'milk'), tr(90, 350, 'dark'), tr(270, 230, 'white')] },

      { name: 'Truffle Tray', par: 3, tee: [180, 545], cup: [180, 96],
        tip: 'A whole tray of truffles! Find a gap and roll through.',
        course: rect(44, 50, 316, 580),
        bumpers: [tr(125, 420, 'dark'), tr(180, 420, 'milk'), tr(260, 420, 'white'), tr(140, 320, 'milk'), tr(220, 320, 'dark'),
                  tr(90, 220, 'white'), tr(270, 220, 'milk'), tr(180, 200, 'dark')] },

      { name: 'Under the Lid', par: 3, tee: [250, 540], cup: [96, 222],
        tip: 'The lid is propped over the corner. Roll round it to the cup tucked beside it.',
        course: rect(56, 64, 304, 576),
        blocks: [L6.block, div(56, 176, 300)],
        slow: [{ x: 210, y: 120, r: 40 }],
        bumpers: [tr(250, 400, 'milk'), tr(160, 440, 'white')],
        decor: { lid: L6.decor, props: [{ k: 'bow', x: 186, y: 76, s: 0.9 }] } },

      { name: 'Caramel Corner', par: 3, tee: [96, 540], cup: [262, 102],
        tip: 'Up, then round the corner, through the caramel.',
        course: [[50, 576], [142, 576], [142, 210], [310, 210], [310, 50], [50, 50]],
        slow: [{ x: 50, y: 50, w: 92, h: 100 }],
        slopes: [{ x: 50, y: 300, w: 92, h: 120, ax: 0, ay: -70 }],
        boosts: [pad(96, 182, 0, 240)],
        bumpers: [tr(96, 420, 'dark', 12), tr(220, 130, 'milk')] },

      { name: 'Ribbon Loop', par: 3, tee: [180, 545], cup: [180, 96],
        tip: 'Two ribbons push opposite ways. Go straight through the middle!',
        course: rect(50, 50, 310, 576),
        slopes: [{ x: 50, y: 380, w: 260, h: 56, ax: 340, ay: 0, swish: true }, { x: 50, y: 220, w: 260, h: 56, ax: -340, ay: 0, swish: true }],
        blocks: [div(50, 120, 320), div(240, 310, 320)],
        bumpers: [tr(168, 320, 'white'), tr(110, 150, 'milk'), tr(250, 150, 'dark')] },

      { name: 'The Grand Box', par: 4, tee: [96, 548], cup: [252, 210],
        tip: 'The big box! Ribbon, caramel, then round the lid to the cup.',
        course: rect(42, 46, 318, 580),
        blocks: [L9.block, div(42, 104, 430), div(130, 318, 160)],
        slopes: [{ x: 42, y: 300, w: 276, h: 60, ax: 340, ay: 0, swish: true }],
        slow: [{ x: 120, y: 200, r: 44 }],
        boosts: [turn(172, 212, 0, 0)],
        bumpers: [tr(150, 500, 'milk'), tr(270, 480, 'dark'), tr(80, 250, 'white'), tr(90, 100, 'milk'), tr(270, 100, 'dark')],
        decor: { lid: L9.decor, props: [{ k: 'bow', x: 300, y: 262, s: 0.8 }] } },
    ],
  };
})();
