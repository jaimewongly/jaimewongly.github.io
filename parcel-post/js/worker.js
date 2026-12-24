// Makes fresh puzzles off the main thread, so drawing parcels never stutters while a big sheet is made.
importScripts("gen.js?v=1");
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  const t0 = Date.now();
  const p = self.ParcelGen.generate(n, diff, seed);
  self.postMessage({ id, p, ms: Date.now() - t0 });
};
