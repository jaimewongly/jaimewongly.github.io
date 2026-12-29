// Little Lagoons: makes Endless puzzles off the main thread (big Hard ones can take a minute or more).
importScripts("gen.js?v=20261229size");
self.onmessage = (e) => {
  const { key, n, diff, seed } = e.data;
  self.postMessage({ key, puzzle: LagoonGen.generate(diff, seed, undefined, n) });
};
