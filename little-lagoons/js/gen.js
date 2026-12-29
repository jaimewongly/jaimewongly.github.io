// Little Lagoons: the puzzle maker (every lagoon is made fresh, endless only since 2026-12-27).
// A line-for-line port of the old Python tools that made the ready-made levels: the logic solver and the brute-force
// answer count, and the maker (random board, then nudge it until the solver can finish it at the wanted level).
// solve() and countSolutions() keep sets of cells as BigInt bitmasks, like the Python ints: they are the plain
// reference that tools/check_gen.html proves puzzles with. The maker itself uses the quick copies further down
// (solveFast, countFast: same answers, in 32-bit words). Runs in a Web Worker (js/worker.js).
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

  // ---------- the fast solver (2026-12-29) ----------
  // Exactly the same reasoning as solve() above, step for step, so it reaches the same answer, the same level and the
  // same count of known squares (the maker gives the same lagoon for the same seed). Only the bookkeeping differs:
  // a set of squares is four 32-bit words in typed arrays instead of a BigInt, island shapes are listed once without
  // duplicates and kept between the maker's nudges, and the sea flood stops as soon as its answer is known.
  // solve() stays as the plain reference that tools/check_gen.html proves every puzzle with.
  class FastContradiction extends Error {}
  const FAST_BROKEN = new FastContradiction();
  const popc = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return Math.imul((v + (v >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24; };

  function fastSolver(w, h) {
    const n = w * h, W = w, CW = 32 - W, W1 = w + 1, CW1 = 32 - W1;
    const mk = (f) => { const a = new Int32Array(4); for (let i = 0; i < n; i++) if (f(i % w, Math.floor(i / w))) a[i >> 5] |= 1 << (i & 31); return a; };
    const FULLA = mk(() => true), NC0A = mk((c) => c !== 0), NCLA = mk((c) => c !== w - 1), TLA = mk((c, r) => c < w - 1 && r < h - 1);
    const F0 = FULLA[0], F1 = FULLA[1], F2 = FULLA[2], F3 = FULLA[3];
    const A0 = NC0A[0], A1 = NC0A[1], A2 = NC0A[2], A3 = NC0A[3];
    const B0 = NCLA[0], B1 = NCLA[1], B2 = NCLA[2], B3 = NCLA[3];
    const T0 = TLA[0], T1 = TLA[1], T2 = TLA[2], T3 = TLA[3];
    let g0 = 0, g1 = 0, g2 = 0, g3 = 0;   // grow()'s answer
    function grow(a0, a1, a2, a3) {
      g0 = (a0 | ((a0 << 1) & A0) | (((a0 >>> 1) | (a1 << 31)) & B0) | (a0 << W) | ((a0 >>> W) | (a1 << CW))) & F0;
      g1 = (a1 | (((a1 << 1) | (a0 >>> 31)) & A1) | (((a1 >>> 1) | (a2 << 31)) & B1) | ((a1 << W) | (a0 >>> CW)) | ((a1 >>> W) | (a2 << CW))) & F1;
      g2 = (a2 | (((a2 << 1) | (a1 >>> 31)) & A2) | (((a2 >>> 1) | (a3 << 31)) & B2) | ((a2 << W) | (a1 >>> CW)) | ((a2 >>> W) | (a3 << CW))) & F2;
      g3 = (a3 | (((a3 << 1) | (a2 >>> 31)) & A3) | ((a3 >>> 1) & B3) | ((a3 << W) | (a2 >>> CW)) | (a3 >>> W)) & F3;
    }
    // any solid 2 x 2 block in x?
    function poolsAny(a0, a1, a2, a3) {
      return !!((a0 & ((a0 >>> 1) | (a1 << 31)) & ((a0 >>> W) | (a1 << CW)) & ((a0 >>> W1) | (a1 << CW1)) & T0) |
        (a1 & ((a1 >>> 1) | (a2 << 31)) & ((a1 >>> W) | (a2 << CW)) & ((a1 >>> W1) | (a2 << CW1)) & T1) |
        (a2 & ((a2 >>> 1) | (a3 << 31)) & ((a2 >>> W) | (a3 << CW)) & ((a2 >>> W1) | (a3 << CW1)) & T2) |
        (a3 & (a3 >>> 1) & (a3 >>> W) & (a3 >>> W1) & T3));
    }
    const NB = new Int32Array(n * 4);   // each square's side neighbours
    for (let i = 0; i < n; i++) {
      const a = new Int32Array(4); a[i >> 5] = 1 << (i & 31);
      grow(a[0], a[1], a[2], a[3]);
      NB[i * 4] = g0 & ~a[0]; NB[i * 4 + 1] = g1 & ~a[1]; NB[i * 4 + 2] = g2 & ~a[2]; NB[i * 4 + 3] = g3 & ~a[3];
    }
    const getb = (A, o, i) => (A[o + (i >> 5)] >>> (i & 31)) & 1;
    const toBig = (A) => BigInt(A[0] >>> 0) | (BigInt(A[1] >>> 0) << 32n) | (BigInt(A[2] >>> 0) << 64n) | (BigInt(A[3] >>> 0) << 96n);
    const board = new Board(w, h);

    // Every connected island of `size` squares holding `start` and missing the forbidden squares, each once
    // (grow from the start; each frontier square is either taken now or ruled out for good).
    let buf = new Int32Array(1 << 14), bn = 0, eSize = 0, eCap = 0;
    function rec(s0, s1, s2, s3, f0, f1, f2, f3, x0, x1, x2, x3, cnt) {
      if (cnt === eSize) {
        if (bn + 4 > buf.length) { const nb = new Int32Array(buf.length * 2); nb.set(buf); buf = nb; }
        buf[bn] = s0; buf[bn + 1] = s1; buf[bn + 2] = s2; buf[bn + 3] = s3; bn += 4;
        return;
      }
      while (f0 | f1 | f2 | f3) {
        if (bn > eCap) return;
        let i;
        if (f0) { const t = f0 & -f0; f0 ^= t; i = 31 - Math.clz32(t); }
        else if (f1) { const t = f1 & -f1; f1 ^= t; i = 63 - Math.clz32(t); }
        else if (f2) { const t = f2 & -f2; f2 ^= t; i = 95 - Math.clz32(t); }
        else { const t = f3 & -f3; f3 ^= t; i = 127 - Math.clz32(t); }
        const j = i >> 5, v = 1 << (i & 31), o = i * 4;
        const t0 = j === 0 ? s0 | v : s0, t1 = j === 1 ? s1 | v : s1, t2 = j === 2 ? s2 | v : s2, t3 = j === 3 ? s3 | v : s3;
        rec(t0, t1, t2, t3,
          f0 | (NB[o] & ~t0 & ~x0), f1 | (NB[o + 1] & ~t1 & ~x1), f2 | (NB[o + 2] & ~t2 & ~x2), f3 | (NB[o + 3] & ~t3 & ~x3),
          x0, x1, x2, x3, cnt + 1);
        if (j === 0) x0 |= v; else if (j === 1) x1 |= v; else if (j === 2) x2 |= v; else x3 |= v;
      }
    }
    const shapeCache = new Map();
    let cached = 0;   // words kept in the cache (cleared past about 12 MB)
    function shapes(start, size, f, cap) {
      const key = `${start},${size},${f[0]},${f[1]},${f[2]},${f[3]}`;
      let got = shapeCache.get(key);
      if (got !== undefined) return got;
      bn = 0; eSize = size; eCap = cap * 4;
      const s = new Int32Array(4); s[start >> 5] = 1 << (start & 31);
      const o = start * 4, x0 = f[0] | s[0], x1 = f[1] | s[1], x2 = f[2] | s[2], x3 = f[3] | s[3];
      rec(s[0], s[1], s[2], s[3], NB[o] & ~x0, NB[o + 1] & ~x1, NB[o + 2] & ~x2, NB[o + 3] & ~x3, x0, x1, x2, x3, 1);
      got = bn > eCap ? null : buf.slice(0, bn);
      if (cached > 3e6) { shapeCache.clear(); cached = 0; }
      shapeCache.set(key, got); cached += bn + 16;
      return got;
    }

    function solve(clues, level = 3, cap = 200000) {
      const keys = [...clues.keys()].sort((a, c) => a - c), K = keys.length;
      const CM = new Int32Array(4);
      let totalLand = 0;
      for (const k of keys) { CM[k >> 5] |= 1 << (k & 31); totalLand += clues.get(k); }
      const seaNeeded = n - totalLand;
      const opts = new Array(K), cnt = new Int32Array(K), OWN = new Int32Array(K * 4), f = new Int32Array(4);
      for (let q = 0; q < K; q++) {
        const k = keys[q], j = k >> 5, v = 1 << (k & 31);
        grow(j === 0 ? CM[0] & ~v : CM[0], j === 1 ? CM[1] & ~v : CM[1], j === 2 ? CM[2] & ~v : CM[2], j === 3 ? CM[3] & ~v : CM[3]);
        f[0] = g0; f[1] = g1; f[2] = g2; f[3] = g3;
        const sh = shapes(k, clues.get(k), f, cap);
        if (sh === null) return { status: "toobig", sea: ZERO, stats: {} };
        opts[q] = sh.slice(); cnt[q] = sh.length >> 2;
        OWN[q * 4 + j] = v;
      }
      const SEA = new Int32Array(4), LAND = CM.slice(), U = new Int32Array(K * 4);
      const stats = { rounds: 0, used: 1 };
      // Skipping work that can't change anything: every test only gets stricter as sea, land and owners grow, so
      // an island whose shapes all passed at this exact state (stateVer) still passes, and a pair of islands
      // already checked against each other needs no new look until the second one's shapes shrink (optVer).
      let stateVer = 0;
      const lastVer = new Int32Array(K).fill(-1), lastConn = new Uint8Array(K);
      const optVer = new Int32Array(K), pairSeen = new Int32Array(K * K).fill(-1);

      function filt(q, useConn) {
        if (lastVer[q] === stateVer && lastConn[q] === (useConn ? 1 : 0)) return false;
        lastVer[q] = stateVer; lastConn[q] = useConn ? 1 : 0;
        let o0 = 0, o1 = 0, o2 = 0, o3 = 0;
        for (let p = 0; p < K; p++) if (p !== q) { o0 |= OWN[p * 4]; o1 |= OWN[p * 4 + 1]; o2 |= OWN[p * 4 + 2]; o3 |= OWN[p * 4 + 3]; }
        const w0 = OWN[q * 4], w1 = OWN[q * 4 + 1], w2 = OWN[q * 4 + 2], w3 = OWN[q * 4 + 3];
        const s0 = SEA[0], s1 = SEA[1], s2 = SEA[2], s3 = SEA[3], l0 = LAND[0], l1 = LAND[1], l2 = LAND[2], l3 = LAND[3];
        const bad0 = s0 | o0, bad1 = s1 | o1, bad2 = s2 | o2, bad3 = s3 | o3;
        const A = opts[q], c4 = cnt[q] * 4;
        let wr = 0;
        for (let p = 0; p < c4; p += 4) {
          const m0 = A[p], m1 = A[p + 1], m2 = A[p + 2], m3 = A[p + 3];
          if ((m0 & bad0) | (m1 & bad1) | (m2 & bad2) | (m3 & bad3)) continue;
          if (((m0 & w0) ^ w0) | ((m1 & w1) ^ w1) | ((m2 & w2) ^ w2) | ((m3 & w3) ^ w3)) continue;
          grow(m0, m1, m2, m3);
          const b0 = g0 & ~m0, b1 = g1 & ~m1, b2 = g2 & ~m2, b3 = g3 & ~m3;
          if ((b0 & l0) | (b1 & l1) | (b2 & l2) | (b3 & l3)) continue;
          const n0 = s0 | b0, n1 = s1 | b1, n2 = s2 | b2, n3 = s3 | b3;
          if (poolsAny(n0 & ~m0, n1 & ~m1, n2 & ~m2, n3 & ~m3)) continue;
          if (useConn && (n0 | n1 | n2 | n3)) {
            const a0 = F0 & ~l0 & ~m0, a1 = F1 & ~l1 & ~m1, a2 = F2 & ~l2 & ~m2, a3 = F3 & ~l3 & ~m3;
            let r0 = 0, r1 = 0, r2 = 0, r3 = 0;   // the flood starts at the lowest sea square
            if (n0) r0 = n0 & -n0; else if (n1) r1 = n1 & -n1; else if (n2) r2 = n2 & -n2; else r3 = n3 & -n3;
            r0 &= a0; r1 &= a1; r2 &= a2; r3 &= a3;
            let ok = false;
            for (;;) {
              if (!(((r0 & n0) ^ n0) | ((r1 & n1) ^ n1) | ((r2 & n2) ^ n2) | ((r3 & n3) ^ n3)) &&
                popc(r0) + popc(r1) + popc(r2) + popc(r3) >= seaNeeded) { ok = true; break; }   // it only grows: passed
              // grow(r) & allowed, written out (the hottest loop in the maker)
              const e0 = (r0 | ((r0 << 1) & A0) | (((r0 >>> 1) | (r1 << 31)) & B0) | (r0 << W) | ((r0 >>> W) | (r1 << CW))) & a0;
              const e1 = (r1 | (((r1 << 1) | (r0 >>> 31)) & A1) | (((r1 >>> 1) | (r2 << 31)) & B1) | ((r1 << W) | (r0 >>> CW)) | ((r1 >>> W) | (r2 << CW))) & a1;
              const e2 = (r2 | (((r2 << 1) | (r1 >>> 31)) & A2) | (((r2 >>> 1) | (r3 << 31)) & B2) | ((r2 << W) | (r1 >>> CW)) | ((r2 >>> W) | (r3 << CW))) & a2;
              const e3 = (r3 | (((r3 << 1) | (r2 >>> 31)) & A3) | ((r3 >>> 1) & B3) | ((r3 << W) | (r2 >>> CW)) | (r3 >>> W)) & a3;
              if (e0 === r0 && e1 === r1 && e2 === r2 && e3 === r3) break;
              r0 = e0; r1 = e1; r2 = e2; r3 = e3;
            }
            if (!ok) continue;
          }
          A[wr] = m0; A[wr + 1] = m1; A[wr + 2] = m2; A[wr + 3] = m3; wr += 4;
        }
        if (!wr) throw FAST_BROKEN;
        cnt[q] = wr >> 2;
        if (wr !== c4) { optVer[q]++; return true; }
        return false;
      }
      function union(q) {
        const A = opts[q], c4 = cnt[q] * 4;
        let u0 = 0, u1 = 0, u2 = 0, u3 = 0;
        for (let p = 0; p < c4; p += 4) { u0 |= A[p]; u1 |= A[p + 1]; u2 |= A[p + 2]; u3 |= A[p + 3]; }
        U[q * 4] = u0; U[q * 4 + 1] = u1; U[q * 4 + 2] = u2; U[q * 4 + 3] = u3;
      }
      function pairwise() {
        let changed = false;
        for (let q = 0; q < K; q++) union(q);
        for (let a = 0; a < K; a++) {
          grow(U[a * 4], U[a * 4 + 1], U[a * 4 + 2], U[a * 4 + 3]);
          let h0 = g0, h1 = g1, h2 = g2, h3 = g3;
          for (let c = 0; c < K; c++) {
            if (c === a) continue;
            if (!((U[c * 4] & h0) | (U[c * 4 + 1] & h1) | (U[c * 4 + 2] & h2) | (U[c * 4 + 3] & h3))) continue;
            if (pairSeen[a * K + c] === optVer[c]) continue;
            pairSeen[a * K + c] = optVer[c];
            const C = opts[c], cc4 = cnt[c] * 4, A = opts[a], ca4 = cnt[a] * 4;
            let all = false;   // one c shape clear of every a shape's reach: they all pass
            for (let r = 0; r < cc4; r += 4) if (!((C[r] & h0) | (C[r + 1] & h1) | (C[r + 2] & h2) | (C[r + 3] & h3))) { all = true; break; }
            if (all) continue;
            let wr = 0;
            for (let p = 0; p < ca4; p += 4) {
              const m0 = A[p], m1 = A[p + 1], m2 = A[p + 2], m3 = A[p + 3];
              grow(m0, m1, m2, m3);
              const e0 = g0, e1 = g1, e2 = g2, e3 = g3;
              let ok = false;
              for (let r = 0; r < cc4; r += 4) if (!((C[r] & e0) | (C[r + 1] & e1) | (C[r + 2] & e2) | (C[r + 3] & e3))) { ok = true; break; }
              if (ok) { A[wr] = m0; A[wr + 1] = m1; A[wr + 2] = m2; A[wr + 3] = m3; wr += 4; }
            }
            if (!wr) throw FAST_BROKEN;
            if (wr !== ca4) {
              cnt[a] = wr >> 2; changed = true; optVer[a]++;
              union(a);
              grow(U[a * 4], U[a * 4 + 1], U[a * 4 + 2], U[a * 4 + 3]);
              h0 = g0; h1 = g1; h2 = g2; h3 = g3;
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
          for (let q = 0; q < K; q++) if (filt(q, useConn)) changed = true;
          let u0 = 0, u1 = 0, u2 = 0, u3 = 0;
          for (let q = 0; q < K; q++) {
            const A = opts[q], c4 = cnt[q] * 4;
            let i0 = F0, i1 = F1, i2 = F2, i3 = F3;
            for (let p = 0; p < c4; p += 4) {
              const m0 = A[p], m1 = A[p + 1], m2 = A[p + 2], m3 = A[p + 3];
              i0 &= m0; i1 &= m1; i2 &= m2; i3 &= m3; u0 |= m0; u1 |= m1; u2 |= m2; u3 |= m3;
            }
            const o = q * 4;
            if ((i0 & ~OWN[o]) | (i1 & ~OWN[o + 1]) | (i2 & ~OWN[o + 2]) | (i3 & ~OWN[o + 3])) {
              OWN[o] |= i0; OWN[o + 1] |= i1; OWN[o + 2] |= i2; OWN[o + 3] |= i3;
              LAND[0] |= i0; LAND[1] |= i1; LAND[2] |= i2; LAND[3] |= i3; changed = true; stateVer++;
            }
          }
          const ns0 = F0 & ~u0 & ~SEA[0], ns1 = F1 & ~u1 & ~SEA[1], ns2 = F2 & ~u2 & ~SEA[2], ns3 = F3 & ~u3 & ~SEA[3];
          if (ns0 | ns1 | ns2 | ns3) {
            if ((ns0 & LAND[0]) | (ns1 & LAND[1]) | (ns2 & LAND[2]) | (ns3 & LAND[3])) throw FAST_BROKEN;
            SEA[0] |= ns0; SEA[1] |= ns1; SEA[2] |= ns2; SEA[3] |= ns3; changed = true; stateVer++;
          }
          // land squares no island owns yet: if only one island can reach one, it is that island's
          for (let j = 0; j < 4; j++) {
            let ao = 0;
            for (let q = 0; q < K; q++) ao |= OWN[q * 4 + j];
            let x = LAND[j] & ~ao;
            while (x) {
              const t = x & -x; x ^= t;
              let who = -1, many = false;
              for (let q = 0; q < K && !many; q++) {
                const A = opts[q], c4 = cnt[q] * 4;
                for (let p = j; p < c4; p += 4) if (A[p] & t) { if (who < 0) who = q; else many = true; break; }
              }
              if (who < 0) throw FAST_BROKEN;
              if (!many) { OWN[who * 4 + j] |= t; changed = true; stateVer++; }
            }
          }
          for (const t of board.tlList) {
            const sa = getb(SEA, 0, t), sb = getb(SEA, 0, t + 1), sc = getb(SEA, 0, t + w), sd = getb(SEA, 0, t + w + 1);
            const ns = sa + sb + sc + sd;
            if (ns === 3) {
              const i = !sa ? t : !sb ? t + 1 : !sc ? t + w : t + w + 1;
              if (!getb(LAND, 0, i)) { LAND[i >> 5] |= 1 << (i & 31); changed = true; stateVer++; }
            } else if (ns === 4) throw FAST_BROKEN;
          }
          if (((SEA[0] | LAND[0]) ^ F0) | ((SEA[1] | LAND[1]) ^ F1) | ((SEA[2] | LAND[2]) ^ F2) | ((SEA[3] | LAND[3]) ^ F3)) {
            if (changed) continue;
            if (curLevel < level) {
              curLevel++;
              stats.used = Math.max(stats.used, curLevel);
              if (curLevel === 3) { if (pairwise()) continue; else break; }
              continue;
            }
            if (curLevel === 3 && pairwise()) continue;
          }
          break;
        }
      } catch (e) {
        if (e !== FAST_BROKEN) throw e;
        stats.known = -1;
        return { status: "broken", sea: toBig(SEA), stats };
      }
      let known = 0;
      for (let j = 0; j < 4; j++) known += popc(SEA[j] | LAND[j]);
      stats.known = known;
      const sea = toBig(SEA);
      if (known !== n) return { status: "stuck", sea, stats };
      if (!validSolution(board, clues, sea)) return { status: "broken", sea, stats };
      return { status: "solved", sea, stats };
    }

    // The maker's double check: a plain search over every way to place the islands (no logic solver), like
    // countSolutions() but in words and with one more safe cut: squares that must end up sea have to sit in one
    // piece of the squares not yet taken. Counts answers up to `limit`.
    function count(clues, limit = 2) {
      const keys = [...clues.keys()].sort((a, c) => a - c), K = keys.length;
      const CM = new Int32Array(4), f = new Int32Array(4), base = [];
      for (const k of keys) CM[k >> 5] |= 1 << (k & 31);
      for (const k of keys) {
        const j = k >> 5, v = 1 << (k & 31);
        grow(j === 0 ? CM[0] & ~v : CM[0], j === 1 ? CM[1] & ~v : CM[1], j === 2 ? CM[2] & ~v : CM[2], j === 3 ? CM[3] & ~v : CM[3]);
        f[0] = g0; f[1] = g1; f[2] = g2; f[3] = g3;
        const sh = shapes(k, clues.get(k), f, 1e7);
        if (sh === null) return solveRefCount(clues, limit);
        base.push(sh);
      }
      let found = 0;
      const seaOk = (s0, s1, s2, s3) => {   // a finished sea: no pools, all one piece
        if (poolsAny(s0, s1, s2, s3)) return false;
        if (!(s0 | s1 | s2 | s3)) return true;
        let r0 = 0, r1 = 0, r2 = 0, r3 = 0;
        if (s0) r0 = s0 & -s0; else if (s1) r1 = s1 & -s1; else if (s2) r2 = s2 & -s2; else r3 = s3 & -s3;
        for (;;) {
          grow(r0, r1, r2, r3);
          const e0 = g0 & s0, e1 = g1 & s1, e2 = g2 & s2, e3 = g3 & s3;
          if (e0 === r0 && e1 === r1 && e2 === r2 && e3 === r3) break;
          r0 = e0; r1 = e1; r2 = e2; r3 = e3;
        }
        return r0 === s0 && r1 === s1 && r2 === s2 && r3 === s3;
      };
      // rem: clue indexes still to place; cand[q]: their shapes still possible
      function rec(rem, cand, t0, t1, t2, t3, h0, h1, h2, h3) {
        if (found >= limit) return;
        if (!rem.length) { if (seaOk(F0 & ~t0, F1 & ~t1, F2 & ~t2, F3 & ~t3)) found++; return; }
        const next = new Array(rem.length);
        let best = -1, c0 = t0, c1 = t1, c2 = t2, c3 = t3;
        for (let x = 0; x < rem.length; x++) {
          const A = cand[x], out = new Int32Array(A.length);
          let wr = 0;
          for (let p = 0; p < A.length; p += 4) {
            const m0 = A[p], m1 = A[p + 1], m2 = A[p + 2], m3 = A[p + 3];
            if ((m0 & h0) | (m1 & h1) | (m2 & h2) | (m3 & h3)) continue;
            out[wr] = m0; out[wr + 1] = m1; out[wr + 2] = m2; out[wr + 3] = m3; wr += 4;
            c0 |= m0; c1 |= m1; c2 |= m2; c3 |= m3;
          }
          if (!wr) return;
          next[x] = wr === A.length ? out : out.subarray(0, wr);
          if (best < 0 || wr < next[best].length) best = x;
        }
        const d0 = F0 & ~c0, d1 = F1 & ~c1, d2 = F2 & ~c2, d3 = F3 & ~c3;   // squares nothing can cover: sea
        if (poolsAny(d0, d1, d2, d3)) return;
        if (d0 | d1 | d2 | d3) {
          const a0 = F0 & ~t0, a1 = F1 & ~t1, a2 = F2 & ~t2, a3 = F3 & ~t3;
          let r0 = 0, r1 = 0, r2 = 0, r3 = 0;
          if (d0) r0 = d0 & -d0; else if (d1) r1 = d1 & -d1; else if (d2) r2 = d2 & -d2; else r3 = d3 & -d3;
          for (;;) {
            grow(r0, r1, r2, r3);
            const e0 = g0 & a0, e1 = g1 & a1, e2 = g2 & a2, e3 = g3 & a3;
            if (e0 === r0 && e1 === r1 && e2 === r2 && e3 === r3) break;
            r0 = e0; r1 = e1; r2 = e2; r3 = e3;
          }
          if (((r0 & d0) ^ d0) | ((r1 & d1) ^ d1) | ((r2 & d2) ^ d2) | ((r3 & d3) ^ d3)) return;
        }
        const restRem = [], restCand = [];
        for (let x = 0; x < rem.length; x++) if (x !== best) { restRem.push(rem[x]); restCand.push(next[x]); }
        const B = next[best];
        for (let p = 0; p < B.length && found < limit; p += 4) {
          const m0 = B[p], m1 = B[p + 1], m2 = B[p + 2], m3 = B[p + 3];
          grow(m0, m1, m2, m3);
          rec(restRem, restCand, t0 | m0, t1 | m1, t2 | m2, t3 | m3, h0 | g0, h1 | g1, h2 | g2, h3 | g3);
        }
      }
      rec(keys.map((_, q) => q), base, 0, 0, 0, 0, 0, 0, 0, 0);
      return found;
    }
    const solveRefCount = (clues, limit) => countSolutions(w, h, clues, limit);
    solve.count = count;
    return solve;
  }
  const fastCache = new Map();
  function fastFor(w, h) {
    const k = w * 1000 + h;
    let s = fastCache.get(k);
    if (!s) { s = fastSolver(w, h); fastCache.set(k, s); }
    return s;
  }
  function solveFast(w, h, clues, level = 3, cap = 200000) {
    return w * h > 128 ? solve(w, h, clues, level, cap) : fastFor(w, h)(clues, level, cap);
  }
  function countFast(w, h, clues, limit = 2) {
    return w * h > 128 ? countSolutions(w, h, clues, limit) : fastFor(w, h).count(clues, limit);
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

  // The maker's boards are plain arrays of squares (1 = sea), walked with a small stack: much quicker than BigInt
  // floods, and the random choices are made in the same order as before, so a seed gives the same lagoon.
  function grid(w, h) {
    const n = w * h, nb = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / w), c = i % w, l = [];
      if (r > 0) l.push(i - w);
      if (c > 0) l.push(i - 1);
      if (c < w - 1) l.push(i + 1);
      if (r < h - 1) l.push(i + w);
      nb.push(l);
    }
    return { w, h, n, nb, stack: new Int32Array(n), mark: new Int32Array(n), stamp: 0 };
  }
  // squares with sea[i] === want joined to `start` (start itself counts whatever it is), up to `stop` of them
  function walk(g, sea, start, want, skip, stop, out) {
    const st = g.stack, mk = g.mark, nb = g.nb, me = ++g.stamp;
    let top = 0, cnt = 1;
    st[top++] = start; mk[start] = me;
    if (out) out.push(start);
    if (skip >= 0) mk[skip] = me;
    while (top && cnt <= stop) {
      const i = st[--top], l = nb[i];
      for (let q = 0; q < l.length; q++) {
        const j = l[q];
        if (mk[j] !== me && sea[j] === want) { mk[j] = me; st[top++] = j; cnt++; if (out) out.push(j); }
      }
    }
    return cnt;
  }
  const seaCount = (sea) => { let c = 0; for (let i = 0; i < sea.length; i++) c += sea[i]; return c; };
  function hasPool(g, sea) {
    const w = g.w;
    for (let r = 0; r < g.h - 1; r++) for (let c = 0; c < w - 1; c++) { const t = r * w + c; if (sea[t] && sea[t + 1] && sea[t + w] && sea[t + w + 1]) return true; }
    return false;
  }
  function seaJoined(g, sea, skip) {   // is all the sea (but `skip`) one piece?
    let first = -1, total = 0;
    for (let i = 0; i < g.n; i++) if (sea[i] && i !== skip) { if (first < 0) first = i; total++; }
    return first < 0 || walk(g, sea, first, 1, skip, g.n, null) === total;
  }
  const toBigSea = (sea) => { let m = ZERO; for (let i = 0; i < sea.length; i++) if (sea[i]) m |= bit(i); return m; };

  function randomLayout(rng, g, maxIsland, landShare) {
    const { w, h, n } = g, sea = new Uint8Array(n).fill(1), pl = [], sl = [];
    let nland = 0, tries = 0;
    const target = Math.floor(n * rng.uniform(landShare[0], landShare[1]));
    while (tries < n * 30) {
      tries++;
      pl.length = 0;
      for (let r = 0; r < h - 1; r++) for (let c = 0; c < w - 1; c++) { const t = r * w + c; if (sea[t] && sea[t + 1] && sea[t + w] && sea[t + w + 1]) pl.push(t); }
      if (!pl.length && nland >= target) return sea;
      let cands;
      if (pl.length && rng.random() < 0.7) { const tl = rng.choice(pl); cands = [tl, tl + 1, tl + w, tl + w + 1]; }
      else { sl.length = 0; for (let i = 0; i < n; i++) if (sea[i]) sl.push(i); cands = sl; }
      const i = rng.choice(cands);
      if (!sea[i]) continue;
      const size = walk(g, sea, i, 0, -1, maxIsland, null);   // the island i would join, counted past maxIsland at most
      if (size > maxIsland) continue;
      if (!seaJoined(g, sea, i)) continue;
      if (size === 1 && rng.random() < 0.35) continue;
      sea[i] = 0; nland++;
    }
    return null;
  }

  // the islands (each a list of squares, smallest first), in order of their first square
  function islandsOf(g, sea) {
    const out = [], seen = new Uint8Array(g.n);
    for (let i = 0; i < g.n; i++) {
      if (sea[i] || seen[i]) continue;
      const comp = [];
      walk(g, sea, i, 0, -1, g.n, comp);
      comp.sort((a, c) => a - c);
      for (const j of comp) seen[j] = 1;
      out.push(comp);
    }
    return out;
  }

  function layoutOk(g, sea, maxIsland) {
    if (hasPool(g, sea)) return null;
    if (!seaJoined(g, sea, -1)) return null;
    const isl = islandsOf(g, sea);
    if (isl.some((c) => c.length > maxIsland)) return null;
    const ones = isl.filter((c) => c.length === 1).length;
    if (ones > Math.max(2, Math.floor(isl.length / 4))) return null;
    return isl;
  }

  function placeClues(rng, g, isl, old) {
    const clues = new Map(), owner = new Int32Array(g.n).fill(-1);
    isl.forEach((comp, q) => { for (const j of comp) owner[j] = q; });
    const first = new Int32Array(isl.length).fill(-1);
    for (const k of old.keys()) if (owner[k] >= 0 && first[owner[k]] < 0) first[owner[k]] = k;
    isl.forEach((comp, q) => {
      const k = first[q] >= 0 ? first[q] : rng.choice(comp);
      clues.set(k, comp.length);
    });
    return clues;
  }

  // One board, nudged until the solver finishes it. Returns { clues, sea } or null when out of time.
  function makePuzzle(rng, w, h, maxIsland, landShare, needLevel, deadline) {
    const g = grid(w, h), n = w * h;
    // The solver's answer depends on the clues alone, and the nudges often come back to clues already tried:
    // remember the answers (same results, about a third fewer solves).
    const memo = new Map();
    const solveM = (cl) => {
      const key = [...cl.keys()].sort((x, y) => x - y).map((k) => k * 64 + cl.get(k)).join(",");
      let r = memo.get(key);
      if (r === undefined) { if (memo.size > 50000) memo.clear(); r = solveFast(w, h, cl, needLevel); memo.set(key, r); }
      return r;
    };
    // Hard (2026-12-29): a nudge that finishes the board with easier logic is turned down instead of ending the
    // climb, and the climb may run five times longer. Same test for a Hard lagoon as before (solved only with the
    // island-pair step), about six times fewer boards thrown away. Easy and Medium are made exactly as before.
    const STEPS = n * (needLevel >= 3 ? 15 : 3);
    while (Date.now() < deadline) {
      let sea = randomLayout(rng, g, maxIsland, landShare);
      if (sea === null) continue;
      const isl = layoutOk(g, sea, maxIsland);
      if (isl === null) continue;
      let clues = placeClues(rng, g, isl, new Map());
      let { status, sea: got, stats } = solveM(clues);
      let score = stats.known;
      for (let step = 0; step < STEPS; step++) {
        if (Date.now() > deadline) break;
        if (status === "solved") {
          if (got !== toBigSea(sea)) break; // can't happen: the solver only makes sure moves
          if (needLevel >= 2 && stats.used < needLevel) break; // too easy for this level: start over
          const share = 1 - seaCount(sea) / n;
          if (!(landShare[0] - 0.06 <= share && share <= landShare[1] + 0.04)) break;
          return { clues, sea: got };
        }
        let newSea, newClues;
        if (rng.random() < 0.3) {
          const k = rng.choice([...clues.keys()]);
          const comp = [];
          walk(g, sea, k, 0, -1, n, comp);
          comp.sort((a, c) => a - c);
          const nk = rng.choice(comp);
          newSea = sea;
          newClues = new Map(clues); newClues.delete(k); newClues.set(nk, clues.get(k));
        } else {
          const i = rng.randrange(n);
          newSea = sea.slice(); newSea[i] ^= 1;
          const isl2 = layoutOk(g, newSea, maxIsland);
          if (isl2 === null) continue;
          newClues = placeClues(rng, g, isl2, clues);
        }
        const r2 = solveM(newClues);
        if (needLevel >= 3 && r2.status === "solved" && r2.stats.used < needLevel) continue;
        if (r2.stats.known >= score) {
          sea = newSea; clues = newClues; status = r2.status; got = r2.sea; stats = r2.stats; score = r2.stats.known;
        }
      }
    }
    return null;
  }

  function generate(diff, seed, ms = 600000, n, maxIs) {
    const rng = makeRng(seed);
    const [w, h, maxIsland, share, lvl] = n ? [n, n, maxIs || MAX_ISLAND[n] || 8, SHARE[diff], LEVEL[diff]] : rng.choice(PLAN[diff]);
    const deadline = Date.now() + ms;
    for (;;) {
      const res = makePuzzle(rng, w, h, maxIsland, share, lvl, deadline);
      if (!res) return null;
      if (countFast(w, h, res.clues, 2) !== 1) continue; // independent double check (a plain search, no logic)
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

  root.LagoonGen = { generate, solve, solveFast, countSolutions, countFast, cluesOf, PLAN, SIZES, LEVEL, Board };
})(typeof self !== "undefined" ? self : this);
