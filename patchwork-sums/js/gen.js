// Patchwork Sums: the puzzle maker (every puzzle is made fresh, endless only since 2026-12-27).
// A line-for-line port of the old Python tools that made the ready-made puzzles (random grids and cages, the tiered
// human-style logic solver, the independent answer counter; repair cages until the solver finishes, then grade by
// the techniques it needed). Runs in Web Workers (js/worker.js).
(function (root) {
  "use strict";
  const ALL = 0x3FE; // bits 1..9
  const ROWS = [...Array(9)].map((_, r) => [...Array(9)].map((_, c) => r * 9 + c));
  const COLS = [...Array(9)].map((_, c) => [...Array(9)].map((_, r) => r * 9 + c));
  const BOXES = [];
  for (let br = 0; br < 3; br++) for (let bc = 0; bc < 3; bc++) {
    const b = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) b.push((br * 3 + r) * 9 + bc * 3 + c);
    BOXES.push(b);
  }
  const HOUSES = ROWS.concat(COLS, BOXES);
  const HOUSES_OF = [...Array(81)].map((_, i) => HOUSES.map((h, k) => (h.includes(i) ? k : -1)).filter((k) => k >= 0));
  const PEERS = [...Array(81)].map((_, i) => { const s = new Set(); for (const k of HOUSES_OF[i]) for (const c of HOUSES[k]) s.add(c); s.delete(i); return [...s].sort((a, b) => a - b); });
  const PEERSET = PEERS.map((p) => new Set(p));
  const POP = new Uint8Array(1024), BITS = [];
  for (let m = 0; m < 1024; m++) { const l = []; for (let d = 1; d <= 9; d++) if ((m >> d) & 1) l.push(d); BITS.push(l); POP[m] = l.length; }
  const bits = (m) => BITS[m];
  const popcount = (m) => POP[m];
  function neighbours(i) {
    const r = Math.floor(i / 9), c = i % 9, out = [];
    if (r > 0) out.push(i - 9);
    if (r < 8) out.push(i + 9);
    if (c > 0) out.push(i - 1);
    if (c < 8) out.push(i + 1);
    return out;
  }
  const NB = [...Array(81)].map((_, i) => neighbours(i));
  function* combinations(arr, k, start = 0, cur = []) {
    if (cur.length === k) { yield cur.slice(); return; }
    for (let i = start; i <= arr.length - (k - cur.length); i++) { cur.push(arr[i]); yield* combinations(arr, k, i + 1, cur); cur.pop(); }
  }
  const interAll = (sets) => { let out = new Set(sets[0]); for (const s of sets.slice(1)) out = new Set([...out].filter((x) => s.has(x))); return [...out].sort((a, b) => a - b); };

  // ---------- random numbers (Python's random module, as used) ----------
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
      choice: (arr) => arr[Math.floor(random() * arr.length)],
      shuffle: (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
      choices: (items, weights) => { const tot = weights.reduce((x, y) => x + y, 0); let r = random() * tot; for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r < 0) return items[i]; } return items[items.length - 1]; },
    };
  }
  // sort by key(x) then a random tie-break, like Python's sort(key=lambda i: (k(i), rng.random()))
  const sortRand = (arr, key, rng) => arr.map((x) => [key(x), rng.random(), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((p) => p[2]);

  // ---------- generation ----------
  function randomGrid(rng) {
    const grid = new Array(81).fill(0);
    (function fill(pos) {
      if (pos === 81) return true;
      let used = 0;
      for (const p of PEERS[pos]) if (grid[p]) used |= 1 << grid[p];
      const digits = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !((used >> d) & 1)));
      for (const d of digits) { grid[pos] = d; if (fill(pos + 1)) return true; }
      grid[pos] = 0;
      return false;
    })(0);
    return grid;
  }

  function randomCages(grid, rng, sizeWeights) {
    const owner = new Array(81).fill(-1), cages = [];
    const sizes = Object.keys(sizeWeights).map(Number), weights = sizes.map((s) => sizeWeights[s]);
    rng.shuffle([...Array(81).keys()]);
    const freeNb = (i) => NB[i].filter((n) => owner[n] < 0).length;
    for (;;) {
      let free = [...Array(81).keys()].filter((i) => owner[i] < 0);
      if (!free.length) break;
      free = sortRand(free, freeNb, rng);
      const start = free[0], target = rng.choices(sizes, weights), cells = [start];
      owner[start] = cages.length;
      const digits = new Set([grid[start]]);
      while (cells.length < target) {
        let options = [];
        for (const c of cells) for (const n of NB[c]) if (owner[n] < 0 && !digits.has(grid[n])) options.push(n);
        if (!options.length) break;
        options = sortRand(options, freeNb, rng);
        const pick = rng.random() < 0.7 ? options[0] : rng.choice(options);
        owner[pick] = cages.length; cells.push(pick); digits.add(grid[pick]);
      }
      cages.push(cells);
    }
    let out = cages;
    if (!(1 in sizeWeights)) out = mergeSingles(grid, cages, rng, Math.max(...sizes) + 1);
    return out.map((cells) => ({ sum: cells.reduce((a, c) => a + grid[c], 0), cells: cells.slice().sort((a, b) => a - b) }));
  }

  function mergeSingles(grid, cages, rng, maxSize) {
    cages = cages.map((c) => c.slice());
    let changed = true;
    while (changed) {
      changed = false;
      const owner = new Map();
      cages.forEach((cells, k) => { for (const c of cells) owner.set(c, k); });
      for (let k = 0; k < cages.length; k++) {
        const cells = cages[k];
        if (cells.length !== 1) continue;
        const c = cells[0];
        let opts = [...new Set(NB[c].filter((n) => owner.has(n)).map((n) => owner.get(n)))];
        opts = opts.filter((o) => cages[o].length < maxSize && !cages[o].some((x) => grid[x] === grid[c]));
        if (opts.length) {
          const o = opts.map((x) => [cages[x].length, rng.random(), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1])[0][2];
          cages[o].push(c); cages[k] = []; changed = true;
          break;
        }
      }
      cages = cages.filter((c) => c.length);
    }
    return cages;
  }

  class Contradiction extends Error {}
  class TooBig extends Error {}

  // ---------- regions for the 45 rule ----------
  const MULTI_REGIONS = (() => {
    const regs = [];
    for (const group of [ROWS, COLS]) for (const size of [2, 3, 4]) for (let start = 0; start < 10 - size; start++)
      regs.push([size, group.slice(start, start + size).flat().sort((a, b) => a - b)]);
    for (let b = 0; b < 9; b++) {
      const br = Math.floor(b / 3), bc = b % 3;
      if (bc < 2) regs.push([2, BOXES[b].concat(BOXES[b + 1]).sort((x, y) => x - y)]);
      if (br < 2) regs.push([2, BOXES[b].concat(BOXES[b + 3]).sort((x, y) => x - y)]);
    }
    return regs;
  })();

  class LogicSolver {
    // Tiers: 1 singles + cage combinations; 2 locked candidates, naked pairs, cage-forced digits,
    // single-house 45 rule; 3 multi-house 45 rule, naked triples, X-wings.
    constructor(cages, build = true) {
      this.cages = cages;
      this.cand = new Array(81).fill(ALL);
      this.cageOf = new Array(81).fill(0);
      cages.forEach((cg, k) => { for (const c of cg.cells) this.cageOf[c] = k; });
      this.uses = { 1: 0, 2: 0, 3: 0 };
      if (build) this.buildHouseConstraints();
    }
    eliminate(i, mask) {
      const old = this.cand[i], nw = old & ~mask;
      if (nw === old) return false;
      if (nw === 0) throw new Contradiction();
      this.cand[i] = nw;
      return true;
    }
    restrict(i, mask) { return this.eliminate(i, ALL & ~mask); }
    solved() { return this.cand.every((m) => POP[m] === 1); }
    grid() { return this.cand.map((m) => BITS[m][0]); }

    enumerate(cells, total, cap = 40000) {
      const n = cells.length;
      const order = [...Array(n).keys()].sort((a, b) => POP[this.cand[cells[a]]] - POP[this.cand[cells[b]]]);
      const cellsO = order.map((j) => cells[j]), candO = cellsO.map((c) => BITS[this.cand[c]]);
      let prod = 1;
      for (const cs of candO) prod *= cs.length;
      if (prod > cap * 20) return null;
      const conflicts = cellsO.map((cj, j) => { const o = []; for (let k = 0; k < j; k++) if (PEERSET[cj].has(cellsO[k])) o.push(k); return o; });
      const sufMin = new Array(n + 1).fill(0), sufMax = new Array(n + 1).fill(0);
      for (let j = n - 1; j >= 0; j--) { sufMin[j] = sufMin[j + 1] + Math.min(...candO[j]); sufMax[j] = sufMax[j + 1] + Math.max(...candO[j]); }
      const seen = new Array(n).fill(0), chosen = new Array(n).fill(0);
      let steps = 0;
      const rec = (j, s) => {
        if (++steps > cap) throw new TooBig();
        if (j === n) { if (s === total) for (let k = 0; k < n; k++) seen[k] |= 1 << chosen[k]; return; }
        for (const d of candO[j]) {
          const rest = total - s - d;
          if (rest < sufMin[j + 1] || rest > sufMax[j + 1]) continue;
          let clash = false;
          for (const k of conflicts[j]) if (chosen[k] === d) { clash = true; break; }
          if (clash) continue;
          chosen[j] = d;
          rec(j + 1, s + d);
        }
      };
      try { rec(0, 0); } catch (e) { if (e instanceof TooBig) return null; throw e; }
      const out = new Array(n).fill(0);
      for (let j = 0; j < n; j++) out[order[j]] = seen[j];
      return out;
    }
    applySum(cells, total) {
      const res = this.enumerate(cells, total);
      if (res === null) return false;
      let changed = false;
      cells.forEach((c, j) => { if (res[j] === 0) throw new Contradiction(); if (this.restrict(c, res[j])) changed = true; });
      return changed;
    }

    regionConstraints(region, houses) {
      const rs = new Set(region);
      let insideSum = 0, touchingSum = 0;
      const innies = [], outies = [];
      for (const cg of this.cages) {
        const inn = cg.cells.filter((c) => rs.has(c));
        if (!inn.length) continue;
        touchingSum += cg.sum;
        if (inn.length === cg.cells.length) insideSum += cg.sum;
        else { innies.push(...inn); for (const c of cg.cells) if (!rs.has(c)) outies.push(c); }
      }
      const out = [];
      if (innies.length && innies.length <= 6) out.push([innies.slice().sort((a, b) => a - b), 45 * houses - insideSum]);
      if (outies.length && outies.length <= 6) out.push([outies.slice().sort((a, b) => a - b), touchingSum - 45 * houses]);
      return out;
    }
    buildHouseConstraints() {
      this.houseConstraints = [];
      for (const h of HOUSES) this.houseConstraints.push(...this.regionConstraints(h, 1));
      this.multiConstraints = [];
      for (const [houses, reg] of MULTI_REGIONS) this.multiConstraints.push(...this.regionConstraints(reg, houses));
    }

    t1Pass() {
      let changed = false;
      for (let i = 0; i < 81; i++) {
        const m = this.cand[i];
        if (POP[m] === 1) for (const p of PEERS[i]) if (this.cand[p] & m) { this.eliminate(p, m); changed = true; }
      }
      for (const h of HOUSES) for (let d = 1; d <= 9; d++) {
        const b = 1 << d;
        let where = -1, cnt = 0;
        for (const c of h) if (this.cand[c] & b) { cnt++; where = c; }
        if (!cnt) throw new Contradiction();
        if (cnt === 1 && this.cand[where] !== b) { this.cand[where] = b; changed = true; }
      }
      for (const cg of this.cages) if (this.applySum(cg.cells, cg.sum)) changed = true;
      return changed;
    }

    t2Step() {
      for (let d = 1; d <= 9; d++) {
        const b = 1 << d;
        for (let hi = 0; hi < HOUSES.length; hi++) {
          const where = HOUSES[hi].filter((c) => this.cand[c] & b);
          if (where.length < 2) continue;
          for (const hj of interAll(where.map((c) => new Set(HOUSES_OF[c])))) {
            if (hj === hi) continue;
            let changed = false;
            for (const c of HOUSES[hj]) if (!where.includes(c) && this.cand[c] & b) { this.eliminate(c, b); changed = true; }
            if (changed) return true;
          }
        }
      }
      for (const cg of this.cages) {
        const cells = cg.cells;
        let union = 0;
        for (const c of cells) union |= this.cand[c];
        const n = cells.length, s = cg.sum;
        const combos = [];
        for (const cb of combinations(BITS[union], n)) if (cb.reduce((a, x) => a + x, 0) === s && this.comboFits(cells, cb)) combos.push(new Set(cb));
        if (!combos.length) throw new Contradiction();
        for (const d of interAll(combos)) {
          const b = 1 << d;
          const where = cells.filter((c) => this.cand[c] & b);
          const common = interAll(where.map((c) => new Set(HOUSES_OF[c])));
          let changed = false;
          for (const hj of common) for (const c of HOUSES[hj]) if (!cells.includes(c) && this.cand[c] & b) { this.eliminate(c, b); changed = true; }
          if (changed) return true;
        }
      }
      if (this.nakedSubsets(2)) return true;
      for (const [cells, total] of this.houseConstraints) if (this.applySum(cells, total)) return true;
      return false;
    }
    comboFits(cells, combo) {
      let cm = 0;
      for (const d of combo) cm |= 1 << d;
      for (const c of cells) if (!(this.cand[c] & cm)) return false;
      for (const d of combo) if (!cells.some((c) => (this.cand[c] >> d) & 1)) return false;
      return true;
    }
    nakedSubsets(size) {
      for (const h of HOUSES) {
        const open = h.filter((c) => POP[this.cand[c]] > 1);
        const small = open.filter((c) => POP[this.cand[c]] <= size);
        for (const group of combinations(small, size)) {
          let m = 0;
          for (const c of group) m |= this.cand[c];
          if (POP[m] === size) {
            let changed = false;
            for (const c of open) if (!group.includes(c) && this.cand[c] & m) { this.eliminate(c, m); changed = true; }
            if (changed) return true;
          }
        }
      }
      return false;
    }

    t3Step() {
      for (const [cells, total] of this.multiConstraints) if (this.applySum(cells, total)) return true;
      if (this.nakedSubsets(3)) return true;
      for (const [lines] of [[ROWS, COLS], [COLS, ROWS]]) {
        for (let d = 1; d <= 9; d++) {
          const b = 1 << d;
          const pos = lines.map((line) => line.map((c, j) => (this.cand[c] & b ? j : -1)).filter((j) => j >= 0).join(","));
          for (let a = 0; a < 9; a++) for (let bb = a + 1; bb < 9; bb++) {
            const pa = pos[a].split(",");
            if (pos[a] !== "" && pa.length === 2 && pos[a] === pos[bb]) {
              let changed = false;
              for (const js of pa) {
                const j = +js;
                lines.forEach((line, li) => {
                  if (li === a || li === bb) return;
                  const c = line[j];
                  if (this.cand[c] & b) { this.eliminate(c, b); changed = true; }
                });
              }
              if (changed) return true;
            }
          }
        }
      }
      return false;
    }

    solve(maxTier = 3) {
      try {
        while (!this.solved()) {
          if (this.t1Pass()) { this.uses[1]++; continue; }
          if (maxTier >= 2 && this.t2Step()) { this.uses[2]++; continue; }
          if (maxTier >= 3 && this.t3Step()) { this.uses[3]++; continue; }
          return false;
        }
        const g = this.grid();
        for (const h of HOUSES) if (new Set(h.map((c) => g[c])).size !== 9) return false;
        for (const cg of this.cages) if (cg.cells.reduce((a, c) => a + g[c], 0) !== cg.sum) return false;
        return true;
      } catch (e) {
        if (e instanceof Contradiction) return false;
        throw e;
      }
    }
  }

  // Backtracking with only tier-1 propagation between guesses (independent of the graded solver).
  // `until` (a Date.now() time) gives up on a search that runs too long and returns -1: very rarely a Master
  // layout made this search run for over twenty minutes (check 2026-12-29), so the maker just skips those.
  function countSolutionsFast(cages, limit = 2, until = Infinity) {
    let found = 0, steps = 0;
    function rec(cand) {
      if (found >= limit) return;
      if ((++steps & 63) === 0 && Date.now() > until) throw new TooLong();
      const s = new LogicSolver(cages, false);
      s.cand = cand.slice();
      try { while (s.t1Pass()); } catch (e) { if (e instanceof Contradiction) return; throw e; }
      if (s.solved()) {
        const g = s.grid();
        if (HOUSES.every((h) => new Set(h.map((c) => g[c])).size === 9) &&
          cages.every((cg) => cg.cells.reduce((a, c) => a + g[c], 0) === cg.sum && new Set(cg.cells.map((c) => g[c])).size === cg.cells.length)) found++;
        return;
      }
      let i = -1;
      for (let k = 0; k < 81; k++) if (POP[s.cand[k]] > 1 && (i < 0 || POP[s.cand[k]] < POP[s.cand[i]])) i = k;
      for (const d of BITS[s.cand[i]]) {
        const nxt = s.cand.slice(); nxt[i] = 1 << d;
        rec(nxt);
        if (found >= limit) return;
      }
    }
    try { rec(new Array(81).fill(ALL)); } catch (e) { if (e instanceof TooLong) return -1; throw e; }
    return found;
  }
  class TooLong extends Error {}

  // ---------- making and grading ----------
  const PROFILES = {
    small: { 1: 1, 2: 6, 3: 4 },
    mid: { 2: 4, 3: 5, 4: 2 },
    big: { 2: 3, 3: 4, 4: 3, 5: 1 },
    huge: { 2: 2, 3: 3, 4: 3, 5: 2, 6: 1 },
    giant: { 2: 1, 3: 3, 4: 3, 5: 3, 6: 2 },
  };
  const FEEDS = { easy: ["small"], medium: ["mid", "small"], hard: ["mid", "big"], expert: ["big", "huge"], master: ["huge", "giant"] };
  const MASTER_SCORE = 230;

  function classify(u, n, singles) {
    if (u[2] === 0 && u[3] === 0) return n >= 33 ? "easy" : null;
    if (singles) return null;
    if (u[3] === 0 && u[2] <= 16) return "medium";
    if (u[3] <= 2 && u[2] <= 28) return "hard";
    if (n <= 26 && u[3] >= 2 && u[1] + 4 * u[2] + 12 * u[3] >= MASTER_SCORE) return "master";
    return n <= 29 ? "expert" : "hard";
  }

  function recage(grid, cages, cells, rng, weights) {
    const cellset = new Set(cells);
    const keep = cages.filter((cg) => !cg.cells.some((c) => cellset.has(c)));
    const sizes = Object.keys(weights).map(Number), wts = sizes.map((s) => weights[s]);
    const owner = new Map(cells.map((c) => [c, null]));
    const nw = [];
    for (;;) {
      const free = cells.filter((c) => owner.get(c) === null);
      if (!free.length) break;
      const start = rng.choice(free), target = rng.choices(sizes, wts), group = [start];
      owner.set(start, 1);
      const digits = new Set([grid[start]]);
      while (group.length < target) {
        const opts = [];
        for (const g of group) for (const n of NB[g]) if (owner.has(n) && owner.get(n) === null && !digits.has(grid[n])) opts.push(n);
        if (!opts.length) break;
        const p = rng.choice(opts); owner.set(p, 1); group.push(p); digits.add(grid[p]);
      }
      nw.push({ sum: group.reduce((a, c) => a + grid[c], 0), cells: group.slice().sort((a, b) => a - b) });
    }
    let out = keep.concat(nw);
    if (!(1 in weights)) {
      const merged = mergeSingles(grid, out.map((cg) => cg.cells), rng, Math.max(...sizes) + 1);
      out = merged.map((g) => ({ sum: g.reduce((a, c) => a + grid[c], 0), cells: g.slice().sort((a, b) => a - b) }));
    }
    return out;
  }

  function openCells(cages) {
    const s = new LogicSolver(cages), ok = s.solve();
    return [ok, [...Array(81).keys()].filter((i) => POP[s.cand[i]] > 1), s];
  }

  function make(rng, weights, tries = 40) {
    const grid = randomGrid(rng);
    let cages = randomCages(grid, rng, weights);
    let [ok, opn, s] = openCells(cages);
    for (let t = 0; t < tries; t++) {
      if (ok) return { grid, cages, s };
      const c = rng.choice(opn);
      const cageOf = new Map();
      cages.forEach((cg, k) => { for (const x of cg.cells) cageOf.set(x, k); });
      const k = cageOf.get(c);
      let cells = cages[k].cells.slice();
      const nbr = [];
      for (const x of cells) for (const n of NB[x]) if (cageOf.get(n) !== k) nbr.push(cageOf.get(n));
      if (nbr.length) cells = cells.concat(cages[rng.choice(nbr)].cells);
      const cand = recage(grid, cages, cells, rng, weights);
      const [ok2, opn2, s2] = openCells(cand);
      if (ok2 || opn2.length <= opn.length) { cages = cand; ok = ok2; opn = opn2; s = s2; }
    }
    return ok ? { grid, cages, s } : null;
  }

  // Keep making puzzles until one grades as `level` (or `ms` runs out: null). Returns a puzzle
  // { cages: [[sum, ...cells]], solution: 81 digits }. `also(level, puzzle)` is called for any other level found on the way, so
  // nothing good is wasted.
  function generate(level, seed, ms = 600000, also = null) {
    const rng = makeRng(seed), t0 = Date.now();
    while (Date.now() - t0 < ms) {
      const prof = rng.choice(FEEDS[level]);
      const r = make(rng, PROFILES[prof]);
      if (!r) continue;
      const singles = r.cages.filter((cg) => cg.cells.length === 1).length;
      const lvl = classify(r.s.uses, r.cages.length, singles);
      if (lvl === null) continue;
      if (countSolutionsFast(r.cages, 2, Date.now() + 20000) !== 1) continue; // independent double check (a search over 20 s is skipped)
      const p = { cages: r.cages.map((cg) => [cg.sum, ...cg.cells]), solution: r.grid.join(""), score: r.s.uses[1] + 4 * r.s.uses[2] + 12 * r.s.uses[3] };
      if (lvl === level) return p;
      if (also) also(lvl, p);
    }
    return null;
  }

  // re-grade a puzzle (for checks)
  function grade(p) {
    const cages = p.cages.map(([sum, ...cells]) => ({ sum, cells }));
    const s = new LogicSolver(cages), ok = s.solve();
    const singles = cages.filter((cg) => cg.cells.length === 1).length;
    return { ok, level: ok ? classify(s.uses, cages.length, singles) : null, grid: ok ? s.grid().join("") : "", answers: countSolutionsFast(cages, 2), uses: s.uses };
  }

  root.KillerGen = { generate, grade, classify, LogicSolver, countSolutionsFast, FEEDS };
})(typeof self !== "undefined" ? self : this);
