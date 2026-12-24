// Placeholder holes in course units (360 wide, 600 tall). Flat shapes only; real art comes later.
// course: the outer wall polygon (ball stays inside). blocks: solid polygons inside the course.
// bumpers: round cogs (bouncy). slopes: rectangles that bend a rolling ball (accel in units/s^2).
// slow: rectangles of sand or caramel. hands: rotating clock hands (pivot, length, speed in rad/s).
window.HOLES = [
  {
    name: 'First Tick', tag: 'Hole 1 of 2: bank it round the bend', par: 2,
    tee: [115, 520], cup: [272, 140],
    course: [[40, 570], [190, 570], [190, 236], [330, 236], [330, 60], [40, 60]],
    blocks: [],
    bumpers: [{ x: 112, y: 150, r: 20, teeth: 8 }],
    slopes: [{ x: 40, y: 330, w: 150, h: 110, ax: 60, ay: 0 }],
    slow: [],
    hands: [],
  },
  {
    name: 'Tick Tock', tag: 'Hole 2 of 2: mind the turning hand', par: 3,
    tee: [180, 525], cup: [180, 112],
    course: [[30, 575], [330, 575], [330, 50], [30, 50]],
    blocks: [[[30, 400], [92, 400], [92, 418], [30, 418]], [[268, 400], [330, 400], [330, 418], [268, 418]]],
    bumpers: [{ x: 96, y: 480, r: 17, teeth: 7 }, { x: 264, y: 480, r: 17, teeth: 7 }, { x: 180, y: 290, r: 12, teeth: 0, pivot: true }],
    slopes: [],
    slow: [{ x: 228, y: 68, w: 80, h: 70 }],
    hands: [{ x: 180, y: 290, len: 112, w: 6, speed: 0.75, a0: -Math.PI / 2 }],
    face: { x: 180, y: 290, r: 126 },
  },
];
