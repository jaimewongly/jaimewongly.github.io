/* Lantern Festival: makes Endless puzzles off the main thread, so the page never freezes.
   Same checks as tools/build.html: the logic solver finishes it at its difficulty, the next-easier
   solver can't, and an exhaustive search (independent of the solver) finds exactly one answer. */
importScripts('engine.js?v=20261223hint');
function make(n, diff, seed) {
  const A = Akari, L = A.LEVELS[diff];
  for (let s = seed >>> 0; ; s = (s + 1) >>> 0) {
    const g = A.generate(n, diff, s);
    if (!g) continue;
    const p = A.parse(g.puzzle);
    if (!A.solve(p, L).solved || (L > 1 && A.solve(p, L - 1).solved)) continue;
    if (A.countSolutions(p, 2) !== 1) continue;
    return g.puzzle;
  }
}
self.onmessage = (e) => { const { id, n, diff, seed } = e.data; self.postMessage({ id, puzzle: make(n, diff, seed) }); };
