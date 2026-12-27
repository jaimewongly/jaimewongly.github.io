// Hamster Tubes: makes puzzles off to one side, so the page never freezes while a big one is built.
importScripts("engine.js?v=20261227one");
self.onmessage = (e) => {
  const { id, n, seed } = e.data;
  self.postMessage({ id, puz: self.Tubes.generate(n, seed) });
};
