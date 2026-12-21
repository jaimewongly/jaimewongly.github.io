/* Circuit Trace: makes Endless and Daily puzzles off the main thread, so the page never freezes.
   Every board it sends back: the solver proved it has exactly one answer, it fits the wanted
   difficulty, and it has no long dull corridors (see engine.js). */
importScripts('engine.js?v=20261227');
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  let g = null;
  for (let s = seed >>> 0; !g; s = (s + 7919) >>> 0) g = YarnEngine.generate(n, diff, s);
  self.postMessage({ id, puzzle: g.puzzle, solution: g.solution, branches: g.branches });
};
