// Fish Tanks: makes Endless puzzles off the main thread (Hard searches for most of a second).
importScripts("gen.js?v=20261231ng");
self.onmessage = (e) => {
  const { n, diff, seed } = e.data;
  self.postMessage({ n, diff, p: TankGen.generate(n, diff, seed) });
};
