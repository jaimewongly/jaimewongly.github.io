/* Cross sums: makes Endless puzzles off the main thread, so the page never freezes.
   Every puzzle it sends back has exactly one answer, reachable by logic alone at the wanted difficulty: no guessing
   (2026-12-31). Each try gets a few seconds; after a long wait Hard takes any logic-only puzzle past Easy rather
   than keep her waiting. Daily puzzles (no longer offered) used no time limit, so a date always made the same puzzle. */
importScripts("engine.js?v=20270101blockhint");
self.onmessage = (e) => {
  const { id, n, diff, seed, daily } = e.data;
  let g = null, s = seed >>> 0;
  const t0 = Date.now();
  for (let t = 0; !g && t < 60; t++, s = (s + 7919) >>> 0) {
    Kakuro.DBG.deadline = daily ? 0 : Date.now() + 6000;
    g = Kakuro.generate(n, diff, s, !daily && Date.now() - t0 > 12000);
  }
  self.postMessage({ id, n, diff, daily, puzzle: g });
};
