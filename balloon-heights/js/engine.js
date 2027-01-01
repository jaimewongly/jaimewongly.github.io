// Lofty puzzle engine: makes inequality Latin-square puzzles and checks each has exactly one answer.
// A grid of size n holds balloons flying at heights 1..n, one of each height in every row and column.
// Between some neighbouring squares a little arrow points at the balloon that flies higher.
// A puzzle is { n, sol, givens, hs, vs, level, rating }:
//   givens  n*n heights already in the sky (0 = empty)
//   hs      n*(n-1) arrows between (r,c) and (r,c+1), index r*(n-1)+c:  1 = left is higher, -1 = right is higher, 0 = none
//   vs      (n-1)*n arrows between (r,c) and (r+1,c), index r*n+c:      1 = top is higher, -1 = bottom is higher, 0 = none
//   level   the hardest kind of thinking needed: 1 singles and arrows, 2 pairs and triples
// Every puzzle made here is solved start to finish by those rules alone (never "what if": 2026-12-31), so a Hint
// always has a sure next step. Hard is harder by fewer clues and more pair/triple steps, not by trial and error.
self.Heights = (() => {
  "use strict";

  // a small seeded random number maker, so puzzle number 12 is always the same puzzle
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // ---------- candidate sets as bit masks: bit v set = height v still possible ----------
  const pc = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const lo = m => 31 - Math.clz32(m & -m);          // smallest height left
  const hi = m => 31 - Math.clz32(m);               // biggest height left
  const full = n => ((1 << (n + 1)) - 1) & ~1;

  // the shape of an n x n sky: its lines (rows then columns), each square's lines, and the arrow pairs
  const shapeCache = {};
  function shape(n) {
    if (shapeCache[n]) return shapeCache[n];
    const lines = [];
    for (let r = 0; r < n; r++) lines.push([...Array(n)].map((_, c) => r * n + c));
    for (let c = 0; c < n; c++) lines.push([...Array(n)].map((_, r) => r * n + c));
    const peers = [];
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n), c = i % n, p = [];
      for (let t = 0; t < n; t++) { if (t !== c) p.push(r * n + t); if (t !== r) p.push(t * n + c); }
      peers.push(p);
    }
    return (shapeCache[n] = { lines, peers });
  }
  // the arrows as [higher square, lower square] pairs
  function arrowPairs(n, hs, vs) {
    const out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) {
      const s = hs[r * (n - 1) + c], a = r * n + c, b = a + 1;
      if (s > 0) out.push([a, b]); else if (s < 0) out.push([b, a]);
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) {
      const s = vs[r * n + c], a = r * n + c, b = a + n;
      if (s > 0) out.push([a, b]); else if (s < 0) out.push([b, a]);
    }
    return out;
  }
  function context(p) { const sh = shape(p.n); return { n: p.n, lines: sh.lines, peers: sh.peers, pairs: arrowPairs(p.n, p.hs, p.vs) }; }
  function startDomains(C, givens) {
    const F = full(C.n);
    return givens.map(v => v ? 1 << v : F);
  }

  // ---------- level 1: a placed height leaves its row and column; arrows trim the high and low ends ----------
  // Runs until nothing changes. Returns false if some square has no height left.
  function basic(D, C, rounds = Infinity) {   // rounds: stop early (a quick look ahead)
    let changed = true;
    while (changed && rounds-- > 0) {
      changed = false;
      for (let i = 0; i < D.length; i++) {
        const m = D[i];
        if (!m) return false;
        if (m & (m - 1)) continue;                      // not settled yet
        for (const j of C.peers[i]) if (D[j] & m) { D[j] &= ~m; if (!D[j]) return false; changed = true; }
      }
      for (const [a, b] of C.pairs) {
        // the higher one must beat the lower one's smallest; the lower one must sit under the higher one's biggest
        const na = D[a] & ~((2 << lo(D[b])) - 1), nb = D[b] & ((1 << hi(D[a])) - 1);
        if (na !== D[a]) { D[a] = na; if (!na) return false; changed = true; }
        if (nb !== D[b]) { D[b] = nb; if (!nb) return false; changed = true; }
      }
    }
    return true;
  }
  // a height with just one place left in a row or column goes there.
  // Returns { i, v, line } for the first one found, false if a height has nowhere to go, or null.
  function hiddenSingle(D, C) {
    for (let L = 0; L < C.lines.length; L++) {
      const line = C.lines[L];
      for (let v = 1; v <= C.n; v++) {
        const b = 1 << v;
        let spot = -1, count = 0;
        for (const i of line) if (D[i] & b) { count++; spot = i; }
        if (!count) return false;
        if (count === 1 && D[spot] !== b) return { i: spot, v, line: L };
      }
    }
    return null;
  }

  // ---------- level 2: pairs and triples in a line ----------
  function combos(arr, k, f) {
    const pick = [];
    (function go(s) {
      if (pick.length === k) return f(pick);
      for (let t = s; t < arr.length; t++) { pick.push(arr[t]); if (go(t + 1)) return true; pick.pop(); }
      return false;
    })(0);
  }
  // One use of a pair/triple/quad. Returns true if it took any heights away.
  function subsets(D, C) {
    const n = C.n;
    for (const line of C.lines) {
      const open = line.filter(i => D[i] & (D[i] - 1));
      if (open.length < 3) continue;
      const maxK = Math.min(4, open.length - 1);
      for (let k = 2; k <= maxK; k++) {
        // naked: k squares that only share k heights between them
        let hit = false;
        combos(open, k, pick => {
          let u = 0; for (const i of pick) u |= D[i];
          if (pc(u) !== k) return false;
          for (const j of open) if (!pick.includes(j) && D[j] & u) { D[j] &= ~u; hit = true; }
          return hit;
        });
        if (hit) return true;
        // hidden: k heights that only fit in the same k squares
        const vals = [];
        for (let v = 1; v <= n; v++) if (open.some(i => D[i] & (1 << v))) vals.push(v);
        combos(vals, k, pick => {
          let vm = 0; for (const v of pick) vm |= 1 << v;
          const where = open.filter(i => D[i] & vm);
          if (where.length !== k) return false;
          for (const i of where) if (D[i] & ~vm) { D[i] &= vm; hit = true; }
          return hit;
        });
        if (hit) return true;
      }
    }
    return false;
  }

  // everything up to level 2, run until stuck. false = this sky can't be finished.
  function settle(D, C, maxLevel) {
    for (;;) {
      if (!basic(D, C)) return false;
      const h = hiddenSingle(D, C);
      if (h === false) return false;
      if (h) { D[h.i] = 1 << h.v; continue; }
      if (maxLevel >= 2 && subsets(D, C)) continue;
      return true;
    }
  }

  // ---------- old level 3: a quick look ahead (try a height; if it breaks within PEEK rounds it can't go there).
  // New puzzles never need it (2026-12-31: no "what if" at any level). Only the Hint still uses it, as a last
  // resort on a sky saved from before then.
  const PEEK = 2;
  function trial(D, C) {
    const order = [];
    for (let i = 0; i < D.length; i++) if (D[i] & (D[i] - 1)) order.push(i);
    order.sort((a, b) => pc(D[a]) - pc(D[b]));
    for (const i of order) {
      for (let v = 1; v <= C.n; v++) {
        const b = 1 << v;
        if (!(D[i] & b)) continue;
        const T = D.slice(); T[i] = b;
        if (!basic(T, C, PEEK) || hiddenSingle(T, C) === false) { D[i] &= ~b; return { i, v }; }
      }
    }
    return null;
  }

  const solvedAll = D => D.every(m => m && !(m & (m - 1)));

  // Solve by logic only, using kinds of thinking up to maxLevel.
  // Returns { solved, level (hardest used), steps: { 1: n, 2: n, 3: n }, D }.
  function logic(p, maxLevel = 3, D0) {
    const C = context(p), D = D0 ? D0.slice() : startDomains(C, p.givens);
    const steps = { 1: 0, 2: 0, 3: 0 };
    let level = 1;
    for (;;) {
      if (!basic(D, C)) return { solved: false, broken: true, level, steps, D };
      if (solvedAll(D)) return { solved: true, level, steps, D };
      const h = hiddenSingle(D, C);
      if (h === false) return { solved: false, broken: true, level, steps, D };
      if (h) { D[h.i] = 1 << h.v; steps[1]++; continue; }
      if (maxLevel >= 2 && subsets(D, C)) { steps[2]++; level = Math.max(level, 2); continue; }
      if (maxLevel >= 3 && trial(D, C)) { steps[3]++; level = 3; continue; }
      return { solved: false, level, steps, D };
    }
  }

  // ---------- counting answers (a plain search, used to double-check every puzzle) ----------
  function count(p, limit = 2) {
    const C = context(p);
    let found = 0, first = null;
    (function go(D) {
      if (found >= limit) return;
      if (!basic(D, C)) return;
      let best = -1, bc = 99;
      for (let i = 0; i < D.length; i++) { const k = pc(D[i]); if (k > 1 && k < bc) { bc = k; best = i; } }
      if (best < 0) { found++; if (!first) first = D.map(lo); return; }
      for (let v = 1; v <= C.n; v++) if (D[best] & (1 << v)) { const T = D.slice(); T[best] = 1 << v; go(T); if (found >= limit) return; }
    })(startDomains(C, p.givens));
    return { count: found, first };
  }

  // a random full sky: every row and column has each height once
  function randomGrid(n, r) {
    const g = new Array(n * n).fill(0), rowU = new Array(n).fill(0), colU = new Array(n).fill(0);
    const order = [...Array(n)].map((_, i) => i + 1);
    (function fill(i) {
      if (i === n * n) return true;
      const row = Math.floor(i / n), col = i % n;
      for (const v of shuffle(order.slice(), r)) {
        const b = 1 << v;
        if (rowU[row] & b || colU[col] & b) continue;
        g[i] = v; rowU[row] |= b; colU[col] |= b;
        if (fill(i + 1)) return true;
        rowU[row] &= ~b; colU[col] &= ~b;
      }
      g[i] = 0;
      return false;
    })(0);
    return g;
  }

  const TARGET = { easy: 1, medium: 2, hard: 2 };
  // Easy keeps a few spare clues so it flows; Medium keeps a couple; Hard keeps only what's needed.
  const SPARE = { easy: 0.22, medium: 0.1, hard: 0 };
  // Hard makes a few skies and keeps the one with the most pair/triple thinking and the fewest clues
  const HARD_TRIES = 6;

  // Make a puzzle. Same n, diff and seed: same puzzle.
  function generate(n, diff, seed) {
    const want = TARGET[diff] || 1;
    let best = null, bestGap = 99, bestScore = -1e9;
    const tries = diff === "hard" ? (n <= 5 ? 14 : HARD_TRIES) : 14;
    for (let attempt = 0; attempt < tries; attempt++) {
      const r = rng((seed + Math.imul(attempt, 0x9E3779B1)) >>> 0);
      const sol = randomGrid(n, r);
      const hs = [], vs = [];
      for (let rr = 0; rr < n; rr++) for (let c = 0; c < n - 1; c++) hs.push(sol[rr * n + c] > sol[rr * n + c + 1] ? 1 : -1);
      for (let rr = 0; rr < n - 1; rr++) for (let c = 0; c < n; c++) vs.push(sol[rr * n + c] > sol[(rr + 1) * n + c] ? 1 : -1);
      const p = { n, sol, givens: sol.slice(), hs, vs };
      // take clues away one at a time (heights first, then arrows) while the logic can still finish it
      const items = [...shuffle([...Array(n * n)].map((_, i) => ["g", i]), r),
        ...shuffle([...hs.map((_, i) => ["h", i]), ...vs.map((_, i) => ["v", i])], r)];
      for (const [t, i] of items) {
        const arr = t === "g" ? p.givens : t === "h" ? p.hs : p.vs, was = arr[i];
        if (!was || r() < SPARE[diff]) continue;
        arr[i] = 0;
        if (!logic(p, want).solved) arr[i] = was;
      }
      const res = logic(p, 2);
      const gap = Math.abs(res.level - want);
      if (diff === "hard") {
        const clues = p.givens.filter(x => x).length + p.hs.filter(x => x).length + p.vs.filter(x => x).length;
        const score = (gap ? -1000 : 0) + res.steps[2] * 10 - clues;
        if (score > bestScore) { bestScore = score; best = Object.assign(p, { level: res.level, rating: res.steps }); }
        continue;
      }
      if (gap < bestGap) { bestGap = gap; best = Object.assign(p, { level: res.level, rating: res.steps }); }
      if (!gap) break;
    }
    // belt and braces: a plain search agrees there is exactly one answer
    const c = count(best);
    best.unique = c.count === 1;
    return best;
  }

  // ---------- hints: the next square that logic can settle, and why ----------
  // grid: the player's heights (all assumed right; the game checks wrong ones first).
  // Returns { i, v, kind, level, line } or null.
  //   kind "only"   its row, column and arrows leave one height
  //   kind "hidden" that height has only this place left in a row or column
  function nextStep(p, grid) {
    const C = context(p), D = startDomains(C, p.givens.map((g, i) => g || grid[i] || 0));
    let level = 1;
    for (let guard = 0; guard < 400; guard++) {
      if (!basic(D, C)) return null;
      // a square nobody has filled yet that now has just one height
      let bestI = -1;
      for (let i = 0; i < D.length; i++) if (!grid[i] && !p.givens[i] && !(D[i] & (D[i] - 1))) { bestI = i; break; }
      if (bestI >= 0) return { i: bestI, v: lo(D[bestI]), kind: "only", level };
      const h = hiddenSingle(D, C);
      if (h === false) return null;
      if (h) {
        if (!grid[h.i] && !p.givens[h.i]) return { i: h.i, v: h.v, kind: "hidden", line: h.line < C.n ? "row" : "column", level };
        D[h.i] = 1 << h.v; continue;
      }
      if (subsets(D, C)) { level = Math.max(level, 2); continue; }
      if (trial(D, C)) { level = 3; continue; }   // only reached on a sky saved before 2026-12-31
      return null;
    }
    return null;
  }

  return { rng, shape, arrowPairs, logic, count, generate, nextStep, randomGrid };
})();
