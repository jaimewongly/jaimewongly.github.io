/* Hanagrams puzzles ("Petal Swap"): a flower of interlocking words whose letters start mixed up inside it.
 * The player swaps two letters at a time. A tile is green when its letter is in the right spot, gold when its letter
 * belongs in a word through that tile (across or down) but somewhere else, plain cream otherwise.
 *
 * Every flower is built BACKWARD from its answer: the words are filled into the shape from js/words.js (friendly
 * everyday words, tools/build_words.py), a few tiles stay in place (they start green), and the rest are mixed by
 * cycles. The fewest swaps that can finish it is worked out exactly (minSwaps), and the player gets that many plus a
 * few spare. Running out of swaps is never the end: extra swaps keep going, they are just counted.
 *
 *   HANA.make(diff, seed)        -> puzzle { diff, seed, w, h, cells: [[r, c]], words: [[cell indexes]], sol, start, min, allow }
 *   HANA.colours(p, cur)         -> one of "g" (green), "y" (gold), "n" (cream) per cell
 *   HANA.minSwaps(sol, cur)      -> the fewest swaps from cur to sol (exact)
 *   HANA.bestSwap(p, cur)        -> [i, j]: a swap that is on a shortest way and makes at least one tile green
 *   HANA.wordsDone(p, cur)       -> how many words are fully right
 *   HANA.valid(p)                -> a saved puzzle is sound
 */
(function () {
  "use strict";
  const W = window.HANA_WORDS || {};
  // the three flowers. Easy: a pinwheel of four 5-letter words round a blossom heart. Medium: six 5-letter words, three
  // across and three down. Hard: six 7-letter words, three across and three down.
  const H = (r, c, n) => Array.from({ length: n }, (_, i) => [r, c + i]);
  const V = (c, r, n) => Array.from({ length: n }, (_, i) => [r + i, c]);
  const SHAPES = {
    easy: { name: "Bud", w: 7, h: 7, len: 5, words: [H(2, 0, 5), V(4, 0, 5), H(4, 2, 5), V(2, 2, 5)], keep: 4, cycles: 4, spare: 6 },
    medium: { name: "Blossom", w: 5, h: 5, len: 5, words: [H(0, 0, 5), H(2, 0, 5), H(4, 0, 5), V(0, 0, 5), V(2, 0, 5), V(4, 0, 5)], keep: 5, cycles: 5, spare: 5 },
    hard: { name: "Full bloom", w: 7, h: 7, len: 7, words: [H(0, 0, 7), H(3, 0, 7), H(6, 0, 7), V(0, 0, 7), V(3, 0, 7), V(6, 0, 7)], keep: 7, cycles: 7, spare: 5 },
  };

  function rngOf(seed) {
    let a = seed >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // the cells of a shape in reading order, and each word as cell indexes
  function layout(diff) {
    const S = SHAPES[diff], key = (r, c) => r * 100 + c, at = new Map(), cells = [];
    S.words.forEach((wd) => wd.forEach(([r, c]) => { if (!at.has(key(r, c))) at.set(key(r, c), -1); }));
    [...at.keys()].sort((a, b) => a - b).forEach((k) => { at.set(k, cells.length); cells.push([Math.floor(k / 100), k % 100]); });
    return { S, cells, words: S.words.map((wd) => wd.map(([r, c]) => at.get(key(r, c)))) };
  }

  // fill the words into the shape: the most constrained word first, friendly words only, no word twice
  const index = {};
  function byPos(len) {
    if (index[len]) return index[len];
    const list = (W[len] || []).filter((w) => w.length === len), m = {};
    list.forEach((w) => { for (let i = 0; i < len; i++) (m[i + w[i]] || (m[i + w[i]] = [])).push(w); });
    return (index[len] = { list, m });
  }
  function fill(L, r) {
    const { list, m } = byPos(L.S.len), grid = new Array(L.cells.length).fill(""), used = new Set(), got = new Array(L.words.length);
    let budget = 4000;
    const cands = (wi) => {
      const wd = L.words[wi]; let best = null;
      wd.forEach((ci, i) => { if (grid[ci]) { const b = m[i + grid[ci]] || []; if (!best || b.length < best.length) best = b; } });
      return (best || list).filter((w) => !used.has(w) && wd.every((ci, i) => !grid[ci] || grid[ci] === w[i]));
    };
    function rec(left) {
      if (!left.length) return true;
      if (--budget < 0) return false;
      let pick = -1, pc = null;
      for (const wi of left) { const c = cands(wi); if (!pc || c.length < pc.length) { pick = wi; pc = c; } if (!c.length) return false; }
      shuffle(pc, r);
      for (const w of pc.slice(0, 24)) {
        const wd = L.words[pick], was = wd.map((ci) => grid[ci]);
        wd.forEach((ci, i) => { grid[ci] = w[i]; }); used.add(w); got[pick] = w;
        if (rec(left.filter((x) => x !== pick))) return true;
        wd.forEach((ci, i) => { grid[ci] = was[i]; }); used.delete(w);
      }
      return false;
    }
    return rec(L.words.map((_, i) => i)) ? { grid, got } : null;
  }

  /* ---------- the fewest swaps (exact) ----------
   * Each tile that is out of place is an arrow from the letter it shows to the letter its spot wants. A swap can fix at
   * most one more tile than a cycle of those arrows needs, so the fewest swaps = tiles out of place - the most cycles
   * the arrows split into. Two-letter cycles (a<->b) are always in some best split, so they come off first; the rest
   * is a small exact search with a memo. */
  function minSwaps(sol, cur) {
    const ids = {}, idOf = (ch) => (ch in ids ? ids[ch] : (ids[ch] = Object.keys(ids).length));
    const edges = [];
    for (let i = 0; i < sol.length; i++) if (cur[i] !== sol[i]) edges.push([idOf(cur[i]), idOf(sol[i])]);
    const n = Object.keys(ids).length, M = Array.from({ length: n }, () => new Array(n).fill(0));
    edges.forEach(([a, b]) => M[a][b]++);
    let cyc = 0;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const t = Math.min(M[a][b], M[b][a]); M[a][b] -= t; M[b][a] -= t; cyc += t; }
    const memo = new Map();
    function best() {
      const key = M.map((row) => row.join(",")).join(";");
      if (memo.has(key)) return memo.get(key);
      let s = -1;
      for (let a = 0; a < n && s < 0; a++) if (M[a].some((v) => v > 0)) s = a;
      if (s < 0) { memo.set(key, 0); return 0; }
      let top = 0;
      const seen = new Array(n).fill(false), path = [];
      seen[s] = true;
      (function walk(u) {   // every simple cycle through s, one at a time
        for (let v = 0; v < n; v++) {
          if (!M[u][v]) continue;
          if (v === s) {
            path.push([u, v]); path.forEach(([x, y]) => M[x][y]--);
            top = Math.max(top, 1 + best());
            path.forEach(([x, y]) => M[x][y]++); path.pop();
          } else if (!seen[v]) {
            seen[v] = true; path.push([u, v]); walk(v); path.pop(); seen[v] = false;
          }
        }
      })(s);
      memo.set(key, top);
      return top;
    }
    return edges.length - cyc - best();
  }

  // the colours: green in place; gold when the letter is still wanted, somewhere not yet green, in a word through
  // this tile (each wanted letter is used up once, left to right, so two gold Es mean the word wants two more Es)
  function colours(p, cur) {
    const col = cur.map((ch, i) => (ch === p.sol[i] ? "g" : "n"));
    p.words.forEach((wd) => {
      const want = {};
      wd.forEach((ci) => { if (col[ci] !== "g") want[p.sol[ci]] = (want[p.sol[ci]] || 0) + 1; });
      wd.forEach((ci) => { if (col[ci] !== "g" && want[cur[ci]] > 0) { want[cur[ci]]--; if (col[ci] === "n") col[ci] = "y"; } });
    });
    return col;
  }
  const wordsDone = (p, cur) => p.words.filter((wd) => wd.every((ci) => cur[ci] === p.sol[ci])).length;
  const wordDone = (p, cur, wi) => p.words[wi].every((ci) => cur[ci] === p.sol[ci]);

  // a swap on a shortest way that makes at least one tile green; two at once if there is one
  function bestSwap(p, cur) {
    const now = minSwaps(p.sol, cur);
    if (!now) return null;
    let one = null;
    for (let i = 0; i < cur.length; i++) {
      if (cur[i] === p.sol[i]) continue;
      for (let j = 0; j < cur.length; j++) {
        if (j === i || cur[j] === p.sol[j] || cur[j] !== p.sol[i]) continue;
        if (cur[i] === p.sol[j]) return [i, j];   // fixes both: always on a shortest way
        if (!one) { const t = cur.slice(); [t[i], t[j]] = [t[j], t[i]]; if (minSwaps(p.sol, t) === now - 1) one = [i, j]; }
      }
    }
    return one;
  }

  function make(diff, seed) {
    if (!SHAPES[diff]) diff = "easy";
    const L = layout(diff), S = L.S, r = rngOf(seed);
    for (let tries = 0; tries < 60; tries++) {
      const f = fill(L, r);
      if (!f) continue;
      const sol = f.grid, n = sol.length;
      // the tiles that stay put: never a whole word, and never every tile where two words cross
      for (let mix = 0; mix < 30; mix++) {
        const order = shuffle([...Array(n).keys()], r), keep = new Set(order.slice(0, S.keep)), moving = order.slice(S.keep);
        if (L.words.some((wd) => wd.filter((ci) => keep.has(ci)).length >= Math.ceil(wd.length / 2))) continue;
        // split the moving tiles into cycles (each at least 2 long) and turn each cycle one step
        const m = moving.length, k = S.cycles, cuts = new Set();
        while (cuts.size < k - 1) { const c = 2 + Math.floor(r() * (m - 3)); if ([...cuts].every((x) => Math.abs(x - c) >= 2) && c <= m - 2) cuts.add(c); }
        const bounds = [0, ...[...cuts].sort((a, b) => a - b), m], cur = sol.slice();
        for (let q = 0; q < k; q++) { const cyc = moving.slice(bounds[q], bounds[q + 1]); cyc.forEach((ci, t) => { cur[ci] = sol[cyc[(t + 1) % cyc.length]]; }); }
        if (moving.some((ci) => cur[ci] === sol[ci])) continue;   // a doubled letter landed home: try another mix
        if (L.words.some((wd) => wd.every((ci) => cur[ci] === sol[ci]))) continue;
        const min = minSwaps(sol, cur);
        if (min < m - k - 1) continue;   // doubled letters made it much easier than planned
        return { diff, seed, name: S.name, w: S.w, h: S.h, len: S.len, cells: L.cells, words: L.words, answers: f.got, sol, start: cur, min, allow: min + S.spare };
      }
    }
    return null;
  }

  function valid(p) {
    if (!p || typeof p !== "object" || !SHAPES[p.diff]) return false;
    const L = layout(p.diff);
    if (!Array.isArray(p.sol) || !Array.isArray(p.start) || p.sol.length !== L.cells.length || p.start.length !== L.cells.length) return false;
    if (JSON.stringify(p.words) !== JSON.stringify(L.words)) return false;
    if (p.sol.slice().sort().join("") !== p.start.slice().sort().join("")) return false;
    return Number.isFinite(p.min) && Number.isFinite(p.allow) && p.min === minSwaps(p.sol, p.start);
  }

  window.HANA = { SHAPES, make, colours, minSwaps, bestSwap, wordsDone, wordDone, valid, rngOf, layout };
})();
