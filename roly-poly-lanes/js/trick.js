// Roly Poly Lanes: the trick lanes. Each lane is a little puzzle: knock every pin down. After three balls game.js
// offers Move on (the next lane opens anyway; pins never reset). Tuned so a wobbly hand clears most lanes in three
// (tools/trick_bench.py, wobblyIn3); stars are a switch in game.js, off. A course is plain data that physics.js reads (see "trick lanes"
// there for every kind of thing a lane can have) and alley.js draws. Lane worlds are rows of lanes, like Teeny Golf.
// Coordinates are metres: x across the lane (the lane is 1.066 wide, the gutters 0.235 each), y down the lane from
// the foul line (the head pin's spot is 13). Ids in slide/turn are indexes into the lane's own pins.
window.TRICK = (() => {
  'use strict';
  const L = window.LANE, SP = L.SP, RW = SP * 0.866, E = L.HALF + L.GUT;
  const spot = (n) => L.SPOTS[n];
  const std = (ids, dx = 0, dy = 0) => ids.map((n) => ({ x: spot(n).x + dx, y: spot(n).y + dy }));
  const TEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], SIX = [0, 1, 2, 3, 4, 5];
  const box = (x0, x1, y0, y1) => [{ x0, y0, x1, y1: y0 }, { x0: x1, y0, x1, y1 }, { x0, y0: y1, x1, y1 }, { x0, y0, x1: x0, y1 }];
  // a curved wall down one side (side 1 right, -1 left) that bends a ball back toward the middle
  const curve = (side, y0 = 9.5, y1 = 11.2, x0 = L.HALF, x1 = 0.3, n = 5) => Array.from({ length: n }, (_, i) => {
    const f = (k) => ({ x: side * (x0 - (x0 - x1) * Math.sin(k * Math.PI / 2)), y: y0 + (y1 - y0) * k }), a = f(i / n), b = f((i + 1) / n);
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y, e: 0.1 };
  });
  const ring = (cx, cy, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => ({ x: cx + r * Math.cos(a0 + i * 2 * Math.PI / n), y: cy + r * Math.sin(a0 + i * 2 * Math.PI / n) }));

  const WORLDS = [
    { id: 'alley', name: 'Retro Rollers', look: 'retro', lanes: [
      { id: 'bumpers', name: 'Bumper Bowl', hint: 'Bumpers are up: no gutters on this one.',
        pins: std(TEN), bumpers: true },
      { id: 'hop', name: 'Hop Over', hint: 'Roll up the ramp with enough speed to clear the gap.',
        pins: std(TEN),
        ramps: [{ x0: -0.42, x1: 0.42, y0: 6.6, y1: 7.6, lift: 0.16 }],
        gaps: [{ x0: -E, x1: E, y0: 7.6, y1: 8.3 }], bumpers: true },
      { id: 'block', name: 'Round the Block', hint: 'A block sits in the middle. Swing wide: the curved walls bring the ball back in.',
        pins: std(SIX, 0, 0.1),
        bumpers: true,
        walls: box(-0.07, 0.07, 8.1, 8.4).concat(curve(1, 6.9, 10.8, L.HALF, 0.2), curve(-1, 6.9, 10.8, L.HALF, 0.2)) },
      { id: 'backdoor', name: 'Back Door', hint: 'The wedge sends you to a gutter. The kick pads send you back.',
        pins: std(TEN),
        walls: [{ x0: -0.54, y0: 8.7, x1: 0, y1: 7.7 }, { x0: 0, y0: 7.7, x1: 0.54, y1: 8.7 }],
        kicks: [{ side: -1, y: 11.0, k: 0.9 }, { side: 1, y: 11.0, k: 0.9 }] },
      { id: 'split', name: 'Split Decision', hint: 'Four pins, two sides. Send one pin across to the other.',
        pins: std([3, 5, 6, 9]).map((p) => ({ x: p.x * 0.86, y: p.y })) },
      { id: 'bridge', name: 'Narrow Bridge', hint: 'Keep to the bridge, just right of the middle.',
        pins: std(SIX, 0.14, 0.1),
        gaps: [{ x0: -E, x1: 0.02, y0: 5.4, y1: 10.6 }, { x0: 0.4, x1: E, y0: 5.4, y1: 10.6 }] },
      { id: 'slider', name: 'Pin Slider', hint: 'The pins glide side to side. Time your roll.',
        pins: std(SIX, 0, 0.1),
        slide: { ids: SIX, amp: 0.24, period: 3.6, x0: -0.42, x1: 0.42, y0: 12.82, y1: 13.75 } },
      { id: 'islands', name: 'Three Islands', hint: 'Pins on three islands. A pin knocked off the edge still counts.',
        pins: [{ x: 0, y: 12.85 }, { x: -0.09, y: 13.1 }, { x: 0.09, y: 13.1 }, { x: 0, y: 13.35 }, { x: -0.27, y: 13.05 }, { x: 0.27, y: 13.05 }],
        islands: true,
        gaps: [{ x0: -E, x1: -0.47, y0: 12.0, y1: L.DECK_END }, { x0: -0.2, x1: -0.16, y0: 12.0, y1: L.DECK_END },
          { x0: 0.16, x1: 0.2, y0: 12.0, y1: L.DECK_END }, { x0: 0.47, x1: E, y0: 12.0, y1: L.DECK_END }] },
      { id: 'turn', name: 'Turntable', hint: 'The pins go round and round. Pick your moment.',
        pins: [{ x: 0, y: 13.25 }].concat(ring(0, 13.25, 0.3, 6, Math.PI / 2)),
        turn: { ids: [0, 1, 2, 3, 4, 5, 6], x: 0, y: 13.25, r: 0.46, w: 1.25 }, bumpers: true },
    ] },
  ];
  for (const w of WORLDS) w.lanes.forEach((l) => { l.all = (1 << l.pins.length) - 1; });
  return { WORLDS, world: (id) => WORLDS.find((w) => w.id === id) || WORLDS[0] };
})();
