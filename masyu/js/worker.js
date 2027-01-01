// Makes puzzles off the main thread so the page never freezes while the solver checks them.
importScripts("engine.js?v=20261231fixd");
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  let p = null, s = seed;
  for (let k = 0; !p && k < 20; k++) { p = self.MASYU.generate(n, diff, s); if (s != null) s = (s * 31 + 7) >>> 0; }
  self.postMessage({ id, p });
};
