// Bakery world (world 10): Cheese's bakery, in his chef's hat. Nine holes on a floury worktop: rolling pins that roll
// to and fro across the lane, oven conveyor belts that carry the ball along, a stand mixer that swirls it round,
// proofing dough that slowly rises and falls, oven-door tunnels, and the cup in the middle of a ring doughnut.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, turn } = window.TG_SHAPES;
  const PI = Math.PI;
  // a rolling pin lying up and down the lane, rolling side to side between ax and bx
  const pin = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'pin', ax, ay: y, bx, by: y, ang: PI / 2, r: 11, len: o.len || 60, period: o.period || 5, hold: 0.2, phase: o.phase || 0, e: 0.35 });
  // an oven conveyor: a slope with a strong push, drawn as a scrolling belt
  const belt = (x, y, w, h, ax, ay) => ({ x, y, w, h, ax, ay, belt: true });
  const flour = (x, y, w, h) => ({ x, y, w, h, fric: 2.4, drag: 2.2 });
  const mixer = (x, y, dir = 1, r = 55) => ({ x, y, r, dir, k: 360, out: 100 });
  const dough = (x, y, period = 4, phase = 0) => ({ x, y, r: 16, kind: 'dough', pulse: period, phase });
  const cake = (x, y, flavor = 'lemon') => ({ x, y, r: 14, kind: 'cupcake', flavor });
  const crois = (x, y) => ({ x, y, r: 15, kind: 'croissant' });
  // baguettes (thin walls, stretched) and butter pats: solid blocks drawn with the artist's pieces
  const baguette = (x, y, w, upright) => (upright ? { x, y, w: 16, h: w, k: 'baguette' } : { x, y, w, h: 16, k: 'baguette' });
  const butter = (x, y) => ({ x, y, w: 36, h: 28, k: 'butter' });
  const oven = (ax, ay, bx, by) => ({ ax, ay, bx, by, r: 15, fa: PI / 2, out: -PI / 2 });

  W.bakery = {
    id: 'bakery', name: 'Bakery', tag: 'fresh from the oven', caddie: 'cheese', sign: 'bakery', header: 'img/bakery/bakery-header.svg',
    hello: 'Welcome to the bakery! Cheese will hold the flag for you.',
    ace: 'A hole in one! Fresh from the oven!', finish: 'Finish the bakery', sinkVoice: 'clink', rail: 'soft',
    cheers: ['Hooray!', 'Baked to perfection!', 'Into the doughnut!', 'Lovely putt!', 'What a treat!'],
    dropLines: ['Oops! Here it is again.'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { pin: 'thup', dough: 'squish', cupcake: 'squish', croissant: 'thup' }, amb: 'bakery',
    holes: [
      { name: 'Flour Dust', par: 2, tee: [180, 530], cup: [180, 108],
        tip: 'Flour slows the ball right down. Give it a firm putt!',
        course: rect(74, 60, 286, 574),
        slow: [flour(84, 250, 192, 110)],
        bumpers: [cake(130, 420, 'mint'), cake(236, 190, 'choc')],
        decor: { props: [{ k: 'flour-sack', x: 40, y: 300, s: 0.8 }] } },

      { name: 'Rolling Pin', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The rolling pin rolls across the lane. Wait for the gap!',
        course: rect(66, 60, 294, 574),
        movers: [pin(96, 264, 320, { period: 5 })],
        bumpers: [cake(110, 180, 'lemon'), cake(250, 180, 'mint')],
        decor: { props: [{ k: 'spoon', x: 320, y: 420, s: 0.8, rot: 1.3 }] } },

      { name: 'Conveyor', par: 2, tee: [180, 540], cup: [110, 104],
        tip: 'The oven belt carries the ball to the right. Aim upstream!',
        course: rect(60, 60, 300, 580),
        slopes: [belt(60, 280, 240, 64, 170, 0)],
        bumpers: [crois(240, 190)] },

      { name: 'The Mixer', par: 3, tee: [180, 548], cup: [180, 100],
        tip: 'The mixer swirls the ball round and out. Aim past the bowl!',
        course: rect(54, 60, 306, 582),
        swirls: [mixer(180, 340)],
        sugar: [baguette(180, 236, 150)],
        bumpers: [crois(96, 170), crois(264, 170), cake(180, 150, 'choc')],
        decor: { props: [{ k: 'egg-bowl', x: 330, y: 470, s: 0.8 }] } },

      { name: 'Rising Dough', par: 3, tee: [100, 548], cup: [262, 104],
        tip: 'The dough slowly rises and falls. Slip through when it is small!',
        course: rect(54, 60, 306, 582),
        sugar: [baguette(124, 330, 140)],
        bumpers: [dough(150, 450, 4), dough(250, 430, 4, 0.5), dough(226, 330, 3.6, 0.2), dough(282, 330, 3.6, 0.7), dough(250, 200, 4.2, 0.4), dough(150, 190, 4.2, 0.9)] },

      { name: 'Oven Door', par: 2, tee: [96, 548], cup: [262, 104],
        tip: 'In through one oven door, out of the other!',
        course: rect(50, 60, 310, 582),
        sugar: [baguette(180, 330, 260)],
        tunnels: [oven(96, 372, 262, 288)],
        bumpers: [cake(250, 470, 'mint'), crois(110, 190)],
        decor: { props: [{ k: 'mitt', x: 330, y: 440, s: 0.8 }] } },

      { name: 'Two Belts', par: 3, tee: [262, 548], cup: [96, 100],
        tip: 'Two belts, going opposite ways. Find the line between them!',
        course: rect(50, 60, 310, 582),
        slopes: [belt(50, 400, 260, 56, 160, 0), belt(50, 230, 260, 56, -160, 0)],
        sugar: [butter(90, 330), butter(144, 330), butter(216, 330), baguette(224, 160, 170)],
        bumpers: [cake(140, 470, 'lemon'), crois(270, 330)] },

      { name: 'Pin Alley', par: 3, tee: [96, 550], cup: [264, 100],
        tip: 'Two rolling pins! Time each one.',
        course: rect(46, 60, 314, 584),
        movers: [pin(70, 290, 420, { period: 5.5 }), pin(290, 70, 230, { period: 6, phase: 0.4 })],
        slow: [flour(230, 300, 80, 70)],
        sugar: [baguette(121, 330, 150)],
        bumpers: [crois(270, 470), cake(150, 150, 'choc')],
        decor: { props: [{ k: 'bread-basket', x: 24, y: 160, s: 0.7 }] } },

      { name: 'The Big Bake', par: 3, tee: [96, 556], cup: [262, 100],
        tip: 'The whole bakery! Past the pin, along the belt, through the oven, round the mixer.',
        course: rect(40, 60, 320, 582),
        movers: [pin(60, 300, 480, { period: 6, len: 50 })],
        slopes: [belt(40, 400, 280, 48, 150, 0)],
        sugar: [baguette(180, 340, 280)],
        tunnels: [oven(280, 372, 90, 300)],
        swirls: [mixer(200, 210, -1, 46)],
        boosts: [turn(90, 190, Math.atan2(100 - 190, 262 - 90), 0)],   // out of the oven, a turn wheel points at the cup (fair aces)
        bumpers: [dough(270, 280, 4), cake(64, 96, 'mint')] },
    ],
  };
})();
