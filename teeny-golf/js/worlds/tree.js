// Treetop world: Hazel's oak. Nine holes along the branches. Most branch sides have no rail: roll off and the ball
// comes back to where you putted from (no extra stroke). Leaf bridges cross the gaps, acorns bump, and slow cute
// caterpillars inch across the way. The cup is a knothole.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, lane, laneSides, pad, turn } = window.TG_SHAPES;
  const ac = (x, y, big) => ({ x, y, r: big ? 17 : 13, kind: big ? 'acornBig' : 'acorn' });
  // a caterpillar inching between two points (slow and soft)
  const cat = (ax, ay, bx, by, period = 11, phase = 0) => ({ type: 'shuttle', kind: 'caterpillar', ax, ay, bx, by, r: 12, len: 40, period, hold: 0.12, phase, e: 0.25 });
  // a gap across a branch (x0..x1 at y0..y1) and the leaf laid over part of it
  const gap = (x0, x1, y0, y1) => rect(x0, y0, x1, y1);
  const leaf = (cx, y0, y1, w = 54) => ({ x: cx - w / 2, y: y0 - 6, w, h: y1 - y0 + 12 });
  const open2 = [1, 3];   // a rect branch: the long sides have no rail
  const P1 = [[180, 578], [180, 46]], P4 = [[104, 578], [104, 352], [256, 230], [256, 46]], P9 = [[92, 580], [92, 430], [268, 330], [268, 210], [120, 130], [120, 46]];

  W.tree = {
    id: 'tree', name: 'Treetop', tag: 'along the branches', caddie: 'hazel', caddieLook: 'leaf', sign: 'treetop', header: 'img/treetop/treetop-header.svg',
    hello: 'Up in the treetop! Hazel will hold the flag for you.',
    ace: 'A hole in one! Nutty!', finish: 'Finish the treetop', sinkVoice: 'leaf', rail: 'wood',
    cheers: ['Hooray!', 'Into the knothole!', 'Lovely putt!', 'Nutty! Well done.', 'What a putt!'],
    dropLines: ['Oops! Off the branch. Back you come.', 'Whoops! The leaves caught it. Here it is again.', 'Off the edge! Try again, no extra stroke.'],
    confetti: ['leaf', 'leaf', 'dot', 'star'],
    sounds: { acorn: 'knock', acornBig: 'knock', caterpillar: 'squish' }, drop: 'whoosh', amb: 'tree',
    holes: [
      { name: 'Branch Walk', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'No rails up here! Putt gently, or you roll off the branch.',
        course: lane(P1, 124), open: laneSides(P1),
        bumpers: [ac(150, 300), ac(212, 220)],
        decor: { props: [{ k: 'leaf-cluster', x: 112, y: 470, s: 0.9 }, { k: 'blossom', x: 236, y: 380 }] } },

      { name: 'Leaf Bridge', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'There is a gap in the branch. Roll across on the leaf!',
        course: rect(110, 46, 250, 578), open: open2,
        drops: [gap(110, 250, 280, 330)], bridges: [leaf(180, 280, 330)],
        bumpers: [ac(140, 180)] },

      { name: 'Caterpillar Crossing', par: 2, tee: [180, 530], cup: [180, 100],
        tip: 'A caterpillar is crossing. It is soft, but wait for it to pass!',
        course: rect(80, 46, 280, 578), open: open2,
        movers: [cat(118, 300, 190, 300, 10)],
        bumpers: [ac(220, 170)] },

      { name: 'Bendy Bough', par: 3, tee: [104, 530], cup: [256, 96],
        tip: 'The bough bends. Two gentle putts are safe, or let the leaf whirls swing you round!',
        course: lane(P4, 112), open: laneSides(P4),
        boosts: [turn(104, 360, Math.atan2(-126, 148), 20, { mix: 0.9 }), turn(252, 234, -Math.PI / 2, 20, { mix: 0.9 })],
        bumpers: [ac(138, 450), ac(200, 330, true), ac(292, 168)] },

      { name: 'Acorn Grove', par: 3, tee: [180, 545], cup: [180, 96],
        tip: 'Lots of acorns! Find a path through the grove.',
        course: rect(60, 46, 300, 580), open: open2,
        bumpers: [ac(110, 420, true), ac(250, 420, true), ac(120, 250), ac(240, 250), ac(180, 170, true)] },

      { name: 'Two Bridges', par: 3, tee: [140, 545], cup: [220, 96],
        tip: 'Two gaps, two leaves, on opposite sides!',
        course: rect(84, 46, 276, 580), open: open2,
        drops: [gap(84, 276, 390, 434), gap(84, 276, 214, 258)], bridges: [leaf(132, 390, 434, 82), leaf(228, 214, 258, 82)],
        bumpers: [ac(230, 330), ac(130, 150)] },

      { name: 'Mossy Slope', par: 3, tee: [120, 545], cup: [240, 96],
        tip: 'The branch tips to the left, and the moss is slow. Aim high on the right!',
        course: rect(70, 46, 290, 580), open: open2,
        slopes: [{ x: 70, y: 250, w: 220, h: 160, ax: -55, ay: 0 }],
        slow: [{ x: 190, y: 180, r: 38 }],
        bumpers: [ac(160, 470), ac(250, 300, true)] },

      { name: 'Caterpillar Parade', par: 3, tee: [180, 548], cup: [180, 92],
        tip: 'Two caterpillars, then a leaf over the gap. Take your time.',
        course: rect(96, 40, 264, 582), open: open2,
        movers: [cat(126, 430, 234, 430, 9), cat(234, 330, 126, 330, 12, 0.3)],
        drops: [gap(96, 264, 200, 246)], bridges: [leaf(180, 200, 246, 84)],
        bumpers: [ac(130, 140)] },

      { name: 'Top of the Tree', par: 4, tee: [92, 540], cup: [120, 88],
        tip: 'All the way up! Zig, zag, over the leaf. The leaf whirls swing a bold putt round.',
        course: lane(P9, 124), open: laneSides(P9),
        boosts: [turn(92, 430, Math.atan2(-100, 176), 20, { mix: 0.9 }), turn(268, 330, -Math.PI / 2, 20, { mix: 0.9 }), turn(268, 210, Math.atan2(-80, -148), 20, { mix: 0.9 }), turn(120, 130, -Math.PI / 2, 0, { mix: 0.9 })],
        drops: [gap(206, 330, 254, 296)], bridges: [leaf(268, 254, 296, 92)],
        bumpers: [ac(180, 422, true), ac(296, 190), ac(130, 500)] },
    ],
  };
})();
