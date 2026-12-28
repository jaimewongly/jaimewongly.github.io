/* Trail Ride: the word ladder itself (no drawing, no sound). Needs js/words.js first.
 *
 *  - Two lists per word length (words.js): "friendly" everyday words, and the much bigger "valid" list.
 *  - Starts, goals and par paths use friendly words only. Any valid word is accepted as a step.
 *  - Par is the shortest path, found by a breadth-first search over the friendly words (two words are joined
 *    when they differ in exactly one letter).
 *  - A new trail picks a friendly start, searches out from it, and picks a goal whose distance is inside the
 *    difficulty's band, so every trail can be finished and its par is always in the band.
 *
 * TrailLadder.make(len, diff, rand) -> { len, diff, start, goal, par }
 * TrailLadder.isWord(len, w), .path(len, from, to) (a shortest way, friendly first), .hint(len, cur, goal) -> position
 */
window.TrailLadder = (function () {
  "use strict";
  const BANDS = { easy: [3, 3], medium: [4, 5], hard: [6, 7] };
  const cache = {};

  // wildcard buckets: "c_ld" -> [cold, ...]: two words one letter apart always share one bucket key
  function buckets(words) {
    const B = new Map();
    for (const w of words) for (let i = 0; i < w.length; i++) {
      const k = w.slice(0, i) + "_" + w.slice(i + 1);
      const a = B.get(k); if (a) a.push(w); else B.set(k, [w]);
    }
    return B;
  }
  function lists(n) {
    if (cache[n]) return cache[n];
    const W = window.TRAIL_WORDS;
    const friendly = W.friendly[n].split(" ");
    const valid = new Set(W.valid[n].split(" "));
    friendly.forEach((w) => valid.add(w));
    return (cache[n] = { friendly, fset: new Set(friendly), valid, fb: buckets(friendly), vb: null });
  }
  // the words one letter away from w (w itself need not be in the list)
  function near(B, w) {
    const out = new Set();
    for (let i = 0; i < w.length; i++) {
      const a = B.get(w.slice(0, i) + "_" + w.slice(i + 1));
      if (a) for (const v of a) if (v !== w) out.add(v);
    }
    return [...out];
  }
  // breadth-first distances from `from` over a bucket graph, stopping early once `to` is found
  function bfs(B, from, to) {
    const dist = new Map([[from, 0]]), back = new Map(), q = [from];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      if (u === to) break;
      for (const v of near(B, u)) if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); back.set(v, u); q.push(v); }
    }
    return { dist, back };
  }
  function walk(back, from, to) {
    const p = [to];
    while (p[p.length - 1] !== from) p.push(back.get(p[p.length - 1]));
    return p.reverse();
  }

  const isWord = (n, w) => lists(n).valid.has(w);
  const isFriendly = (n, w) => lists(n).fset.has(w);
  const oneApart = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d === 1; };

  // a shortest way from `from` to `to`: over friendly words when there is one (from and to may be any words),
  // else over every valid word. null only if no way exists at all.
  function path(n, from, to) {
    if (from === to) return [from];
    const L = lists(n);
    // friendly graph, with the two ends added even if they aren't friendly words
    const extra = [from, to].filter((w) => !L.fset.has(w));
    let B = L.fb;
    if (extra.length) { B = new Map(L.fb); for (const w of extra) for (let i = 0; i < n; i++) { const k = w.slice(0, i) + "_" + w.slice(i + 1); B.set(k, (B.get(k) || []).concat([w])); } }
    let r = bfs(B, from, to);
    if (r.dist.has(to)) return walk(r.back, from, to);
    if (!L.vb) L.vb = buckets([...L.valid]);
    r = bfs(L.vb, from, to);
    return r.dist.has(to) ? walk(r.back, from, to) : null;
  }
  // which letter to change next on a shortest way from cur to goal (a position, 0-based), or -1
  function hint(n, cur, goal) {
    const p = path(n, cur, goal);
    if (!p || p.length < 2) return -1;
    for (let i = 0; i < n; i++) if (p[0][i] !== p[1][i]) return i;
    return -1;
  }
  // a new trail: friendly start and goal, par = the shortest friendly path, inside the band. `avoid` = recent starts/goals.
  function make(n, diff, rand = Math.random, avoid = []) {
    const L = lists(n), [lo, hi] = BANDS[diff] || BANDS.medium, skip = new Set(avoid);
    for (let tries = 0; tries < 400; tries++) {
      const start = L.friendly[Math.floor(rand() * L.friendly.length)];
      if (skip.has(start) && tries < 300) continue;
      const { dist } = bfs(L.fb, start, null);
      const goals = [];
      dist.forEach((d, w) => { if (d >= lo && d <= hi && (!skip.has(w) || tries >= 300)) goals.push(w); });
      if (!goals.length) continue;
      // prefer the long end of the band a little on Medium and Hard, so it doesn't always feel like the short one
      const top = goals.filter((w) => dist.get(w) === hi);
      const pool = hi > lo && top.length && rand() < 0.5 ? top : goals;
      const goal = pool[Math.floor(rand() * pool.length)];
      return { len: n, diff, start, goal, par: dist.get(goal) };
    }
    return null;
  }
  return { BANDS, make, isWord, isFriendly, oneApart, path, hint, lists };
})();
