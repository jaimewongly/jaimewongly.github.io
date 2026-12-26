// Patchwork Sums: makes Endless puzzles off the main thread (Expert and Master can take a while).
// Puzzles of other levels found along the way are passed back too, so none are wasted.
importScripts("gen.js?v=20261227endless");
self.onmessage = (e) => {
  const { level, seed } = e.data;
  const p = KillerGen.generate(level, seed, 600000, (lvl, extra) => self.postMessage({ level: lvl, p: extra, extra: true }));
  self.postMessage({ level, p, extra: false });
};
