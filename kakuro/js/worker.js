/* Cross sums: makes Endless and Daily puzzles off the main thread, so the page never freezes.
   Every puzzle it sends back has exactly one answer, reachable by logic at the wanted difficulty.
   Daily puzzles use no time limit, so the same date always makes the same puzzle for everyone. */
importScripts("engine.js?v=20261221a");
self.onmessage = (e) => {
  const { id, n, diff, seed, daily } = e.data;
  let g = null, s = seed >>> 0;
  for (let t = 0; !g && t < 60; t++, s = (s + 7919) >>> 0) {
    Kakuro.DBG.deadline = daily ? 0 : Date.now() + 15000;
    g = Kakuro.generate(n, diff, s);
  }
  self.postMessage({ id, n, diff, daily, puzzle: g });
};
