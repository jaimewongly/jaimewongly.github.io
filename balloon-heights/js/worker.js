// Lofty: makes puzzles off to one side, so the page never freezes while a big one is made.
importScripts("engine.js?v=20261231nowhatif");
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  self.postMessage({ id, puz: self.Heights.generate(n, diff, seed) });
};
