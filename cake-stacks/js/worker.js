// Cake Stacks: makes puzzles off to one side, so the page never freezes while a big one bakes.
importScripts("engine.js?v=20261231fix");
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  self.postMessage({ id, puz: self.Stacks.generate(n, diff, seed) });
};
