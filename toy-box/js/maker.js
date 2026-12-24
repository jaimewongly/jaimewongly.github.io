// Tiki Getaway puzzle maker for Endless play. Runs as a Web Worker, so carving a new puzzle never
// freezes the page. It uses the same maker and solver as tools/make-levels.html (js/engine.js):
// scatter blocks, explore every position they can reach, pick one of the hardest, take away any block
// the puzzle doesn't need, then check it with the solver. Every puzzle it sends is solvable, and its
// fewest possible moves is exact.
importScripts("engine.js?v=10");

// Difficulty by the fewest moves possible. Easy starts at 6 so no endless puzzle is a one-slide giveaway.
const PLAN = {
  easy:   { lo: 6,  hi: 9,  count: [6, 9] },
  medium: { lo: 10, hi: 17, count: [8, 11] },
  hard:   { lo: 18, hi: 60, count: [10, 13] },
};

self.onmessage = (e) => {
  const { id, diff, seed } = e.data, p = PLAN[diff] || PLAN.easy;
  let s = seed >>> 0;
  for (let i = 0; i < 600; i++, s = (s + 1) >>> 0) {
    const g = self.TOYBOX.generate(s, p.lo, p.hi, { count: p.count, tries: 6 });
    if (g) { self.postMessage({ id, diff, str: g.str, best: g.best }); return; }
  }
  self.postMessage({ id, diff, error: true });
};
