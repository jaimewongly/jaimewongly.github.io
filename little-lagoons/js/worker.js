// Little Lagoons: makes Endless puzzles off the main thread (a big Hard takes about a second at most).
importScripts("gen.js?v=20261229fastb");
self.onmessage = (e) => {
  const { key, n, diff, seed } = e.data;
  self.postMessage({ key, puzzle: LagoonGen.generate(diff, seed, undefined, n) });
};
