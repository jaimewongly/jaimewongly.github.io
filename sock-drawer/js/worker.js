// Makes puzzles off the main thread so the page never freezes.
importScripts("norinori.js?v=20261231nowhatifb");
self.onmessage = (e) => {
  const { id, n, tier, seed } = e.data;
  const P = NORI.generate(n, tier, seed);
  self.postMessage({ id, puzzle: NORI.pack36(P) });
};
