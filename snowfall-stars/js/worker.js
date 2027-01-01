/* Snowfall Stars: makes fresh windows off the main thread, so the page never freezes.
   Every window it sends back was built by the generator (solvable by logic alone at the wanted
   difficulty) and then checked again by a full search: exactly one answer. */
self.window = self;
importScripts('engine.js?v=20261231nowhatif');
self.onmessage = (e) => {
  const { id, n, diff, seed } = e.data;
  for (let s = seed >>> 0; ; s = (s + 7919) >>> 0) {
    const g = StarEngine.generate(n, diff, s);
    if (g && StarEngine.countSolutions(StarEngine.parse(g.str), 2) === 1) { self.postMessage({ id, str: g.str }); return; }
  }
};
