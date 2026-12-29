// Little Lagoons: the puzzle maker (every lagoon is made fresh, endless only since 2026-12-27).
// A line-for-line port of the old Python tools that made the ready-made levels: the logic solver and the brute-force
// answer count, and the maker (random board, then nudge it until the solver can finish it at the wanted level).
// Sets of cells are BigInt bitmasks, like the Python ints. Runs in a Web Worker (js/worker.js).
(function (root) {
  "use strict";
  const ONE = 1n, ZERO = 0n;
  const bit = (i) => ONE << BigInt(i);

  class Board {
    constructor(w, h) {
      this.w = w; this.h = h; this.n = w * h; this.W = BigInt(w);
      this.full = (ONE << BigInt(this.n)) - ONE;
      let col0 = ZERO, colL = ZERO, tl = ZERO;
      for (let r = 0; r < h; r++) { col0 |= bit(r * w); colL |= bit(r * w + w - 1); }
      for (let r = 0; r < h - 1; r++) for (let c = 0; c < w - 1; c++) tl |= bit(r * w + c);
      this.notCol0 = this.full & ~col0; this.notColL = this.full & ~colL; this.tl = tl;
      this.tlList = [...bits(tl)];
    }
    grow(m) { return (m | ((m << ONE) & this.notCol0) | ((m >> ONE) & this.notColL) | (m << this.W) | (m >> this.W)) & this.full; }
    border(m) { return this.grow(m) & ~m; }
    pools(sea) { const W = this.W; return sea & (sea >> ONE) & (sea >> W) & (sea >> (W + ONE)) & this.tl; }
    flood(seed, allowed) {
      let cur = seed & allowed;
      for (;;) { const nxt = this.grow(cur) & allowed; if (nxt === cur) return cur; cur = nxt; }
    }
  }

  function popcount(x) {
    let c = 0;
    while (x) { const lo = Number(x & 0xFFFFFFFFn); x >>= 32n; let v = lo - ((lo >>> 1) & 0x55555555); v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); c += (((v + (v >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; }
    return c;
  }
  function* bits(x) {
    let base = 0;
    while (x) {
      let lo = Number(x & 0xFFFFFFFFn);
      while (lo) { const t = lo & -lo; yield base + (31 - Math.clz32(t)); lo ^= t; }
      x >>= 32n; base += 32;
    }
  }
  const has = (m, i) => ((m >> BigInt(i)) & ONE) === ONE;
  const lowBit = (x) => x & -x;

  function enumerateShapes(b, start, size, forbidden, cap = 200000) {
    let layer = new Set([bit(start)]);
    for (let s = 0; s < size - 1; s++) {
      const nxt = new Set();
      for (const m of layer) {
        let front = b.border(m) & ~forbidden;
        while (front) { const low = lowBit(front); nxt.add(m | low); front ^= low; }
      }
      layer = nxt;
      if (layer.size > cap) return null;
    }
    return [...layer];
  }

  class Contradiction extends Error {}

  // clues: Map cell -> number. Returns { status, sea, stats } like nurikabe.solve.
  function solve(w, h, clues, level = 3, cap = 200000) {
    const b = new Board(w, h);
    const keys = [...clues.keys()].sort((a, c) => a - c);
    let clueMask = ZERO;
    for (const k of keys) clueMask |= bit(k);
    let totalLand = 0; for (const k of keys) totalLand += clues.get(k);
    const seaNeeded = b.n - totalLand;
    const opts = new Map();
    for (const k of keys) {
      const forbidden = b.grow(clueMask & ~bit(k));
      const shapes = enumerateShapes(b, k, clues.get(k), forbidden, cap);
      if (shapes === null) return { status: "toobig", sea: ZERO, stats: {} };
      opts.set(k, shapes);
    }
    const owned = new Map(keys.map((k) => [k, bit(k)]));
    let sea = ZERO, land = clueMask;
    const stats = { rounds: 0, used: 1 };
    const allOwnedExcept = (k) => { let o = ZERO; for (const j of keys) if (j !== k) o |= owned.get(j); return o; };

    function filt(k, useConn) {
      const others = allOwnedExcept(k), own = owned.get(k), keep = [];
      for (const m of opts.get(k)) {
        if (m & sea || m & others) continue;
        if ((m & own) !== own) continue;
        const bd = b.border(m);
        if (bd & land) continue;
        const ns = sea | bd;
        if (b.pools(ns & ~m)) continue;
        if (useConn && ns) {
          const allowed = b.full & ~land & ~m;
          const reach = b.flood(lowBit(ns), allowed);
          if ((reach & ns) !== ns || popcount(reach) < seaNeeded) continue;
        }
        keep.push(m);
      }
      if (!keep.length) throw new Contradiction();
      const changed = keep.length !== opts.get(k).length;
      opts.set(k, keep);
      return changed;
    }

    function pairwise() {
      let changed = false;
      for (const a of keys) {
        let ua = ZERO; for (const m of opts.get(a)) ua |= m;
        let uaG = b.grow(ua);
        for (const c of keys) {
          if (c === a) continue;
          let uc = ZERO; for (const m of opts.get(c)) uc |= m;
          if (!(uc & uaG)) continue;
          const oc = opts.get(c), keep = [];
          for (const m of opts.get(a)) {
            const g = b.grow(m);
            if (oc.some((mc) => !(mc & g))) keep.push(m);
          }
          if (!keep.length) throw new Contradiction();
          if (keep.length !== opts.get(a).length) {
            opts.set(a, keep); changed = true;
            ua = ZERO; for (const m of keep) ua |= m;
            uaG = b.grow(ua);
          }
        }
      }
      return changed;
    }

    try {
      let curLevel = 1;
      for (;;) {
        stats.rounds++;
        let changed = false;
        const useConn = curLevel >= 2;
        for (const k of keys) if (filt(k, useConn)) changed = true;
        let union = ZERO;
        for (const k of keys) {
          let inter = b.full;
          for (const m of opts.get(k)) { inter &= m; union |= m; }
          if (inter & ~owned.get(k)) { owned.set(k, owned.get(k) | inter); land |= inter; changed = true; }
        }
        const newSea = b.full & ~union & ~sea;
        if (newSea) {
          if (newSea & land) throw new Contradiction();
          sea |= newSea; changed = true;
        }
        let allOwned = ZERO; for (const k of keys) allOwned |= owned.get(k);
        for (const i of bits(land & ~allOwned)) {
          const who = keys.filter((k) => opts.get(k).some((m) => has(m, i)));
          if (!who.length) throw new Contradiction();
          if (who.length === 1) { owned.set(who[0], owned.get(who[0]) | bit(i)); changed = true; }
        }
        for (const t of b.tlList) {
          const blk = bit(t) | bit(t + 1) | bit(t + w) | bit(t + w + 1);
          const s = blk & sea;
          if (popcount(s) === 3) {
            const rest = blk & ~sea;
            if (!(rest & land)) { land |= rest; changed = true; }
          } else if (s === blk) throw new Contradiction();
        }
        if ((sea | land) === b.full) break;
        if (changed) continue;
        if (curLevel < level) {
          curLevel++;
          stats.used = Math.max(stats.used, curLevel);
          if (curLevel === 3) { if (pairwise()) continue; else break; }
          continue;
        }
        if (curLevel === 3 && pairwise()) continue;
        break;
      }
    } catch (e) {
      if (!(e instanceof Contradiction)) throw e;
      stats.known = -1;
      return { status: "broken", sea, stats };
    }
    stats.known = popcount(sea | land);
    if ((sea | land) !== b.full) return { status: "stuck", sea, stats };
    if (!validSolution(b, clues, sea)) return { status: "broken", sea, stats };
    return { status: "solved", sea, stats };
  }

  function validSolution(b, clues, sea) {
    if (b.pools(sea)) return false;
    if (sea && b.flood(lowBit(sea), sea) !== sea) return false;
    const land = b.full & ~sea;
    let seen = ZERO;
    for (const i of bits(land)) {
      if (has(seen, i)) continue;
      const comp = b.flood(bit(i), land);
      seen |= comp;
      const nums = [...clues.keys()].filter((k) => has(comp, k));
      if (nums.length !== 1 || clues.get(nums[0]) !== popcount(comp)) return false;
    }
    return true;
  }

  // Plain backtracking count (independent check), stops at limit.
  function countSolutions(w, h, clues, limit = 2) {
    const b = new Board(w, h);
    const keys = [...clues.keys()].sort((a, c) => a - c);
    let clueMask = ZERO;
    for (const k of keys) clueMask |= bit(k);
    const opts = new Map();
    for (const k of keys) opts.set(k, enumerateShapes(b, k, clues.get(k), b.grow(clueMask & ~bit(k)), 1e7));
    let found = 0;
    function rec(remaining, taken, takenG) {
      if (found >= limit) return;
      if (!remaining.length) { if (validSolution(b, clues, b.full & ~taken)) found++; return; }
      let best = null;
      const cand = new Map();
      for (const k of remaining) {
        const ok = opts.get(k).filter((m) => !(m & takenG));
        if (!ok.length) return;
        cand.set(k, ok);
        if (best === null || ok.length < cand.get(best).length) best = k;
      }
      let cover = taken;
      for (const k of remaining) for (const m of cand.get(k)) cover |= m;
      if (b.pools(b.full & ~cover)) return;
      const rest = remaining.filter((k) => k !== best);
      for (const m of cand.get(best)) rec(rest, taken | m, takenG | b.grow(m));
    }
    rec(keys, ZERO, ZERO);
    return found;
  }

  // ---------- the generator ----------
  // (width, height, max island size, land share, solver level needed)
  const PLAN = {
    Easy: [[5, 5, 5, [0.36, 0.44], 1], [6, 6, 6, [0.36, 0.44], 1]],
    Medium: [[7, 7, 7, [0.38, 0.46], 2], [8, 8, 7, [0.38, 0.46], 2]],
    Hard: [[9, 9, 8, [0.40, 0.47], 3], [10, 10, 8, [0.40, 0.47], 3]],
  };
  // Size and difficulty picked separately (2026-12-29, endless rule: a size picker and a difficulty picker).
  // The size sets the board and the biggest island; the difficulty sets the logic needed and the land share.
  const SIZES = [6, 8, 10];
  // (10x10 keeps islands to 7: with 8 a Hard one took about ten times as long to make, two minutes on a desktop)
  const MAX_ISLAND = { 6: 6, 8: 7, 10: 7 };
  const LEVEL = { Easy: 1, Medium: 2, Hard: 3 };
  const SHARE = { Easy: [0.36, 0.44], Medium: [0.38, 0.46], Hard: [0.40, 0.47] };

  function makeRng(seed) {
    let a = seed >>> 0;
    const random = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      random,
      uniform: (lo, hi) => lo + (hi - lo) * random(),
      choice: (arr) => arr[Math.floor(random() * arr.length)],
      randrange: (n) => Math.floor(random() * n),
    };
  }

  function randomLayout(rng, w, h, maxIsland, landShare) {
    const b = new Board(w, h);
    let sea = b.full, land = ZERO, tries = 0;
    const target = Math.floor(b.n * rng.uniform(landShare[0], landShare[1]));
    while (tries < b.n * 30) {
      tries++;
      const pools = b.pools(sea), nland = popcount(land);
      if (!pools && nland >= target) return sea;
      let cands;
      if (pools && rng.random() < 0.7) { const tl = rng.choice([...bits(pools)]); cands = [tl, tl + 1, tl + w, tl + w + 1]; }
      else cands = [...bits(sea)];
      const i = rng.choice(cands);
      if (!has(sea, i)) continue;
      const newLand = land | bit(i);
      const comp = b.flood(bit(i), newLand);
      if (popcount(comp) > maxIsland) continue;
      const newSea = sea & ~bit(i);
      if (newSea && b.flood(lowBit(newSea), newSea) !== newSea) continue;
      if (popcount(comp) === 1 && rng.random() < 0.35) continue;
      sea = newSea; land = newLand;
    }
    return null;
  }

  function islandsOf(b, sea) {
    const land = b.full & ~sea, out = [];
    let seen = ZERO;
    for (const i of bits(land)) {
      if (has(seen, i)) continue;
      const comp = b.flood(bit(i), land);
      seen |= comp; out.push(comp);
    }
    return out;
  }

  function layoutOk(b, sea, maxIsland) {
    if (b.pools(sea)) return null;
    if (sea && b.flood(lowBit(sea), sea) !== sea) return null;
    const isl = islandsOf(b, sea);
    if (isl.some((c) => popcount(c) > maxIsland)) return null;
    const ones = isl.filter((c) => popcount(c) === 1).length;
    if (ones > Math.max(2, Math.floor(isl.length / 4))) return null;
    return isl;
  }

  function placeClues(rng, isl, old) {
    const clues = new Map();
    for (const comp of isl) {
      const keep = [...old.keys()].filter((k) => has(comp, k));
      const k = keep.length ? keep[0] : rng.choice([...bits(comp)]);
      clues.set(k, popcount(comp));
    }
    return clues;
  }

  // One board, nudged until the solver finishes it. Returns { clues, sea } or null when out of time.
  function makePuzzle(rng, w, h, maxIsland, landShare, needLevel, deadline) {
    const b = new Board(w, h);
    while (Date.now() < deadline) {
      let sea = randomLayout(rng, w, h, maxIsland, landShare);
      if (sea === null) continue;
      const isl = layoutOk(b, sea, maxIsland);
      if (isl === null) continue;
      let clues = placeClues(rng, isl, new Map());
      let { status, sea: got, stats } = solve(w, h, clues, needLevel);
      let score = stats.known;
      for (let step = 0; step < w * h * 3; step++) {
        if (Date.now() > deadline) break;
        if (status === "solved") {
          if (got !== sea) break; // can't happen: the solver only makes sure moves
          if (needLevel >= 2 && stats.used < needLevel) break; // too easy for this level: start over
          const share = 1 - popcount(sea) / b.n;
          if (!(landShare[0] - 0.06 <= share && share <= landShare[1] + 0.04)) break;
          return { clues, sea };
        }
        let newSea, newClues;
        if (rng.random() < 0.3) {
          const k = rng.choice([...clues.keys()]);
          const comp = b.flood(bit(k), b.full & ~sea);
          const nk = rng.choice([...bits(comp)]);
          newSea = sea;
          newClues = new Map(clues); newClues.delete(k); newClues.set(nk, clues.get(k));
        } else {
          const i = rng.randrange(b.n);
          newSea = sea ^ bit(i);
          const isl2 = layoutOk(b, newSea, maxIsland);
          if (isl2 === null) continue;
          newClues = placeClues(rng, isl2, clues);
        }
        const r2 = solve(w, h, newClues, needLevel);
        if (r2.stats.known >= score) {
          sea = newSea; clues = newClues; status = r2.status; got = r2.sea; stats = r2.stats; score = r2.stats.known;
        }
      }
    }
    return null;
  }

  // A full puzzle { difficulty, w, h, clues, solution } (rows of text), or null if `ms` ran out.
  // n (6, 8 or 10) picks the size; with no n it falls back to the old plan (a size from the difficulty).
  function generate(diff, seed, ms = 600000, n, maxIs) {
    const rng = makeRng(seed);
    const [w, h, maxIsland, share, lvl] = n ? [n, n, maxIs || MAX_ISLAND[n] || 8, SHARE[diff], LEVEL[diff]] : rng.choice(PLAN[diff]);
    const deadline = Date.now() + ms;
    for (;;) {
      const res = makePuzzle(rng, w, h, maxIsland, share, lvl, deadline);
      if (!res) return null;
      if (countSolutions(w, h, res.clues, 2) !== 1) continue; // independent double check
      const clueRows = [], solRows = [];
      for (let r = 0; r < h; r++) {
        let cr = "", sr = "";
        for (let c = 0; c < w; c++) {
          const v = res.clues.get(r * w + c);
          cr += v === undefined ? "." : v.toString(36);
          sr += has(res.sea, r * w + c) ? "~" : "#";
        }
        clueRows.push(cr); solRows.push(sr);
      }
      return { difficulty: diff, w, h, clues: clueRows, solution: solRows };
    }
  }

  // read a puzzle's clue rows back into a clue map (for checks)
  function cluesOf(p) {
    const m = new Map();
    for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) { const ch = p.clues[r][c]; if (ch !== ".") m.set(r * p.w + c, parseInt(ch, 36)); }
    return m;
  }

  root.LagoonGen = { generate, solve, countSolutions, cluesOf, PLAN, SIZES, LEVEL, Board };
})(typeof self !== "undefined" ? self : this);
