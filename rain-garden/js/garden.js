/* Rain Garden: the puzzle. A hillside grid where every cell has a little arrow showing which way water runs
 * downhill (D down, L left, R right; never up). Some cells are flower beds with a number: the drops they need.
 * A watering can's water follows the arrows from its cell to the brook at the bottom and waters every bed it
 * passes; streams that meet add up. The garden is solved when every bed has exactly its number.
 *
 * Why the answer is a real deduction: water only ever leaves a cell one way, so the streams form a tree. Every
 * grass cell sends its water into exactly one "first bed" (or none). A bed's own catchment is the set of cells
 * whose first bed it is, and a bed's drops are the cans in its own catchment plus the drops of the beds that flow
 * into it. So each bed's own share is its number minus the numbers of the beds just above it: worked out from the
 * top of the hill down, the count of cans in every catchment is forced. Any layout with those counts wins, and
 * every winning layout has those counts (tools/check.html proves it again by brute force).
 *
 * A puzzle: { R, C, g: "DDRL..." (R*C arrows, row by row), beds: [[cell, need], ...], cans: n, sol: [cell, ...] }.
 */
(function () {
  "use strict";
  // a small seeded random number maker (mulberry32), so a seed always makes the same garden
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // sizes are columns x rows; 7 x 8 is the biggest, still comfortable on a phone
  const SIZES = { small: { C: 5, R: 6 }, medium: { C: 6, R: 7 }, large: { C: 7, R: 8 } };
  const SIZE_I = { small: 0, medium: 1, large: 2 };
  // per difficulty, per size: cans, beds, how often an arrow turns sideways, the biggest number on a bed
  const DIFFS = {
    easy: { cans: [2, 3, 4], beds: [3, 4, 5], side: 0.14, maxNeed: 2 },
    medium: { cans: [3, 4, 5], beds: [5, 7, 8], side: 0.28, maxNeed: 3 },
    tricky: { cans: [4, 5, 6], beds: [6, 8, 10], side: 0.4, maxNeed: 3 },
  };

  // the cell water goes to next, or -1 for the brook
  function next(p, i) {
    const r = (i / p.C) | 0, c = i % p.C, a = p.g[i];
    if (a === "D") return r + 1 < p.R ? i + p.C : -1;
    if (a === "L") return c > 0 ? i - 1 : -1;
    return c + 1 < p.C ? i + 1 : -1;
  }
  // every cell a can's water passes, the can's own cell first
  function path(p, i) {
    const out = [];
    for (let k = i, guard = 0; k >= 0 && guard < p.R * p.C + 1; k = next(p, k), guard++) out.push(k);
    return out;
  }
  const bedMap = (p) => { const m = new Map(); p.beds.forEach(([i, n]) => m.set(i, n)); return m; };
  // how many drops each bed has with these cans
  function drops(p, cans) {
    const m = bedMap(p), got = new Map();
    m.forEach((n, i) => got.set(i, 0));
    cans.forEach((c) => path(p, c).forEach((k) => { if (got.has(k)) got.set(k, got.get(k) + 1); }));
    return got;
  }
  function solved(p, cans) {
    const got = drops(p, cans);
    return p.beds.every(([i, n]) => got.get(i) === n);
  }

  // the deduction, from the top of the hill down: each bed's own catchment, the bed it drains into, and the cans its
  // own catchment needs (its number minus the numbers of the beds just above it). null if the numbers can't work.
  function analyse(p) {
    const beds = bedMap(p), N = p.R * p.C;
    const first = new Array(N).fill(-1);   // the first bed below a cell (a bed's own entry is the bed below it)
    for (let i = 0; i < N; i++) { for (let k = next(p, i); k >= 0; k = next(p, k)) if (beds.has(k)) { first[i] = k; break; } }
    const region = new Map(), kids = new Map();
    beds.forEach((n, b) => { region.set(b, []); kids.set(b, []); });
    const dead = [];
    for (let i = 0; i < N; i++) {
      if (beds.has(i)) { if (first[i] >= 0) kids.get(first[i]).push(i); continue; }
      if (first[i] >= 0) region.get(first[i]).push(i); else dead.push(i);
    }
    const own = new Map();
    let ok = true;
    beds.forEach((n, b) => {
      const k = n - kids.get(b).reduce((s, c) => s + beds.get(c), 0);
      own.set(b, k);
      if (k < 0 || k > region.get(b).length) ok = false;
    });
    const total = [...own.values()].reduce((s, k) => s + k, 0);
    if (total !== p.cans) ok = false;
    // how deep each bed sits in its chain (1 = nothing above it)
    const depth = new Map();
    const dep = (b) => { if (depth.has(b)) return depth.get(b); const d = 1 + Math.max(0, ...kids.get(b).map(dep)); depth.set(b, d); return d; };
    beds.forEach((n, b) => dep(b));
    return { ok, first, region, kids, own, dead, depth, below: (b) => first[b] };
  }

  // the cans a layout puts in each catchment: where every winning layout agrees
  function shares(p, cans, A) {
    A = A || analyse(p);
    const m = new Map(); p.beds.forEach(([b]) => m.set(b, 0));
    let wasted = 0;
    cans.forEach((c) => { const b = A.first[c]; if (b >= 0 && m.has(b)) m.set(b, m.get(b) + 1); else wasted++; });
    return { per: m, wasted };
  }

  // a random hillside of arrows: sideways arrows never point off the edge or straight at each other, and the bottom
  // row runs straight down into the brook
  function arrows(R, C, side, r) {
    const g = [];
    for (let y = 0; y < R; y++) {
      const row = [];
      for (let x = 0; x < C; x++) row.push(y < R - 1 && r() < side ? (r() < 0.5 ? "L" : "R") : "D");
      if (row[0] === "L") row[0] = "D";
      if (row[C - 1] === "R") row[C - 1] = "D";
      for (let x = 0; x < C - 1; x++) if (row[x] === "R" && row[x + 1] === "L") row[r() < 0.5 ? x : x + 1] = "D";
      // no long sideways runs (three in a row the same way): water should wander, not slide across the hill
      for (let x = 0; x + 2 < C; x++) if (row[x] !== "D" && row[x] === row[x + 1] && row[x] === row[x + 2]) row[x + 1] = "D";
      g.push(...row);
    }
    return g.join("");
  }

  function generate(size, diff, seed) {
    const S = SIZES[size] || SIZES.medium, D = DIFFS[diff] || DIFFS.medium, si = SIZE_I[size] || 0;
    const { R, C } = S, N = R * C, nCans = D.cans[si], nBeds = D.beds[si];
    const r = rng(seed);
    for (let tries = 1; tries < 20000; tries++) {
      const p = { R, C, g: arrows(R, C, D.side, r), beds: [], cans: nCans };
      // beds sit on down-arrows below the top row, never side by side in a row (they'd crowd), at most two in a column
      const spots = [];
      for (let i = C; i < N; i++) if (p.g[i] === "D") spots.push(i);
      for (let k = spots.length - 1; k > 0; k--) { const j = (r() * (k + 1)) | 0; [spots[k], spots[j]] = [spots[j], spots[k]]; }
      const bedSet = new Set(), colN = new Array(C).fill(0);
      for (const i of spots) {
        if (bedSet.size >= nBeds) break;
        const c = i % C;
        if (colN[c] >= 2 + (R >= 8 ? 1 : 0)) continue;
        if ((c > 0 && bedSet.has(i - 1)) || (c < C - 1 && bedSet.has(i + 1))) continue;
        if (bedSet.has(i - C) || bedSet.has(i + C)) continue;   // never one bed straight on top of another
        bedSet.add(i); colN[c]++;
      }
      if (bedSet.size < nBeds) continue;
      // the answer first: cans dropped one at a time until every bed gets water, never past the biggest number
      const grass = []; for (let i = 0; i < N; i++) if (!bedSet.has(i)) grass.push(i);
      const reach = new Map(grass.map((i) => [i, path(p, i).filter((k) => bedSet.has(k))]));
      const useful = grass.filter((i) => reach.get(i).length > 0);
      const got = new Map([...bedSet].map((b) => [b, 0])), sol = [];
      const add = (i) => { sol.push(i); reach.get(i).forEach((b) => got.set(b, got.get(b) + 1)); };
      const fits = (i) => !sol.includes(i) && reach.get(i).every((b) => got.get(b) < D.maxNeed);
      let stuck = false;
      while (!stuck && [...got.values()].some((v) => v === 0)) {
        const dry = [...got.keys()].filter((b) => got.get(b) === 0);
        const b = dry[(r() * dry.length) | 0];
        const opts = useful.filter((i) => reach.get(i).includes(b) && fits(i));
        if (!opts.length || sol.length >= nCans) { stuck = true; break; }
        add(opts[(r() * opts.length) | 0]);
      }
      if (stuck) continue;
      while (sol.length < nCans) {
        const opts = useful.filter(fits);
        if (!opts.length) break;
        add(opts[(r() * opts.length) | 0]);
      }
      if (sol.length !== nCans) continue;
      p.beds = [...bedSet].sort((a, b) => a - b).map((b) => [b, got.get(b)]);
      p.sol = sol.slice().sort((a, b) => a - b);
      if (!good(p, diff)) continue;
      p.tries = tries;
      return p;
    }
    throw new Error("no garden found");
  }

  // what makes a garden worth playing at each difficulty
  function good(p, diff) {
    const A = analyse(p);
    if (!A.ok || !solved(p, p.sol)) return false;
    const needs = p.beds.map(([, n]) => n), twos = needs.filter((n) => n >= 2).length, threes = needs.filter((n) => n >= 3).length;
    const fed = p.beds.filter(([b, n]) => A.own.get(b) === 0).length;   // beds watered only from beds above them
    const merges = p.beds.filter(([b]) => A.kids.get(b).length + (A.own.get(b) > 0 ? 1 : 0) >= 2).length;
    const deep = Math.max(...p.beds.map(([b]) => A.depth.get(b)));
    // sideways arrows the answer's water actually uses
    const used = new Set(); p.sol.forEach((c) => path(p, c).forEach((k) => { if (p.g[k] !== "D") used.add(k); }));
    // every can must water at least one bed, and no catchment may be all of the garden (spread the work out)
    if (p.sol.some((c) => A.first[c] < 0)) return false;
    // a catchment the answer uses shouldn't be one lone cell next to nothing else to choose (too forced) on Tricky
    const wide = p.beds.filter(([b]) => A.own.get(b) > 0 && A.region.get(b).length > A.own.get(b)).length;
    // some dry corners: cells whose water reaches no bed (a can there is wasted)
    if (A.dead.length < 2) return false;
    if (diff === "easy") return twos >= 1 && twos <= 3 && deep >= 2 && fed <= 1;
    if (diff === "medium") return twos >= 2 && merges >= 1 && deep >= 2 && fed >= 1 && used.size >= 2 && wide >= 2;
    return twos >= 3 && threes >= 1 && merges >= 2 && deep >= 3 && fed >= 1 && used.size >= 4 && wide >= 2;
  }

  // a saved puzzle must still make sense (a damaged save never stops the game)
  function valid(p) {
    if (!p || typeof p !== "object" || !Number.isInteger(p.R) || !Number.isInteger(p.C) || p.R < 2 || p.C < 2 || p.R > 12 || p.C > 12) return false;
    if (typeof p.g !== "string" || p.g.length !== p.R * p.C || /[^DLR]/.test(p.g)) return false;
    if (!Array.isArray(p.beds) || !p.beds.length || !p.beds.every((b) => Array.isArray(b) && Number.isInteger(b[0]) && b[0] >= 0 && b[0] < p.R * p.C && Number.isInteger(b[1]) && b[1] >= 1 && b[1] <= 9)) return false;
    if (!Number.isInteger(p.cans) || p.cans < 1) return false;
    if (!Array.isArray(p.sol) || p.sol.length !== p.cans) return false;
    for (let i = 0; i < p.R * p.C; i++) if (path(p, i).length > p.R * p.C) return false;
    return analyse(p).ok && solved(p, p.sol);
  }

  window.Garden = { SIZES, DIFFS, rng, next, path, drops, solved, analyse, shares, generate, valid, good };
})();
