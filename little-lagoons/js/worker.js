// Little Lagoons: makes Endless puzzles off the main thread (Hard ones can take most of a minute).
importScripts("gen.js?v=20261221");
self.onmessage = (e) => {
  const { id, diff, seed } = e.data;
  self.postMessage({ id, diff, puzzle: LagoonGen.generate(diff, seed) });
};
