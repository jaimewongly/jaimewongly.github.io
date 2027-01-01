// Fish Tanks: the puzzle maker (every puzzle is made fresh, endless only since 2026-12-27).
// A line-for-line port of the old Python tools that made the ready-made levels (tanks, the graded logic solver,
// the brute-force answer counter, random tanks and water levels, and the search).
// Runs in a Web Worker (js/worker.js).
(function (root) {
  "use strict";
  const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  class Contradiction extends Error {}

  class Board {
    constructor(regions) {
      this.R = regions.length; this.C = regions[0].length; this.regions = regions;
      const ids = [...new Set(regions.flat())].sort();
      this.idx = new Map(ids.map((t, i) => [t, i]));
      this.n = ids.length;
      this.cells = Array.from({ length: this.n }, () => []);
      for (let r = 0; r < this.R; r++) for (let c = 0; c < this.C; c++) this.cells[this.idx.get(regions[r][c])].push([r, c]);
      this.top = this.cells.map((cs) => Math.min(...cs.map(([r]) => r)));
      this.bot = this.cells.map((cs) => Math.max(...cs.map(([r]) => r)));
      this.lines = [];
      for (let r = 0; r < this.R; r++) {
        const parts = [];
        for (let t = 0; t < this.n; t++) {
          const w = this.cells[t].filter(([rr]) => rr === r).length;
          if (w) { const tab = new Map(); for (const L of this.levels(t)) tab.set(L, L <= r ? w : 0); parts.push([t, tab]); }
        }
        this.lines.push(parts);
      }
      for (let c = 0; c < this.C; c++) {
        const parts = [];
        for (let t = 0; t < this.n; t++) {
          const rows = this.cells[t].filter(([, cc]) => cc === c).map(([rr]) => rr);
          if (rows.length) { const tab = new Map(); for (const L of this.levels(t)) tab.set(L, rows.filter((rr) => rr >= L).length); parts.push([t, tab]); }
        }
        this.lines.push(parts);
      }
      this.tankLines = Array.from({ length: this.n }, () => []);
      this.lines.forEach((parts, li) => { for (const [t] of parts) this.tankLines[t].push(li); });
    }
    levels(t) { const out = []; for (let L = this.top[t]; L <= this.bot[t] + 1; L++) out.push(L); return out; }
    water(levels) {
      const g = Array.from({ length: this.R }, () => new Array(this.C).fill(0));
      for (let t = 0; t < this.n; t++) for (const [r, c] of this.cells[t]) if (r >= levels[t]) g[r][c] = 1;
      return g;
    }
    clues(levels) {
      const g = this.water(levels);
      return [g.map((row) => row.reduce((a, b) => a + b, 0)), Array.from({ length: this.C }, (_, c) => g.reduce((a, row) => a + row[c], 0))];
    }
    targets(rows, cols) { return rows.concat(cols); }
  }

  const minOf = (tab, set) => { let m = Infinity; for (const L of set) m = Math.min(m, tab.get(L)); return m; };
  const maxOf = (tab, set) => { let m = -Infinity; for (const L of set) m = Math.max(m, tab.get(L)); return m; };
  const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

  function lineSimple(b, li, k, opts) {
    const parts = b.lines[li];
    const mins = parts.map(([t, tab]) => minOf(tab, opts[t])), maxs = parts.map(([t, tab]) => maxOf(tab, opts[t]));
    const smin = mins.reduce((a, x) => a + x, 0), smax = maxs.reduce((a, x) => a + x, 0);
    if (k < smin || k > smax) throw new Contradiction();
    const changed = new Set();
    if (k === smin || k === smax) {
      parts.forEach(([t, tab], i) => {
        const want = k === smin ? mins[i] : maxs[i];
        const keep = new Set([...opts[t]].filter((L) => tab.get(L) === want));
        if (!sameSet(keep, opts[t])) { opts[t] = keep; changed.add(t); }
      });
    }
    return changed;
  }

  function lineBounds(b, li, k, opts) {
    const parts = b.lines[li];
    const mins = parts.map(([t, tab]) => minOf(tab, opts[t])), maxs = parts.map(([t, tab]) => maxOf(tab, opts[t]));
    const smin = mins.reduce((a, x) => a + x, 0), smax = maxs.reduce((a, x) => a + x, 0);
    if (k < smin || k > smax) throw new Contradiction();
    const changed = new Set();
    parts.forEach(([t, tab], i) => {
      const lo = k - (smax - maxs[i]), hi = k - (smin - mins[i]);
      const keep = new Set([...opts[t]].filter((L) => lo <= tab.get(L) && tab.get(L) <= hi));
      if (!keep.size) throw new Contradiction();
      if (!sameSet(keep, opts[t])) { opts[t] = keep; changed.add(t); }
    });
    return changed;
  }

  function lineDp(b, li, k, opts) {
    const parts = b.lines[li], m = parts.length;
    const cnts = parts.map(([t, tab]) => new Set([...opts[t]].map((L) => tab.get(L))));
    const fw = [new Set([0])];
    for (let i = 0; i < m; i++) { const s = new Set(); for (const a of fw[i]) for (const x of cnts[i]) if (a + x <= k) s.add(a + x); fw.push(s); }
    if (!fw[m].has(k)) throw new Contradiction();
    const bw = new Array(m + 1); bw[m] = new Set([0]);
    for (let i = m - 1; i >= 0; i--) { const s = new Set(); for (const a of bw[i + 1]) for (const x of cnts[i]) if (a + x <= k) s.add(a + x); bw[i] = s; }
    const changed = new Set();
    parts.forEach(([t, tab], i) => {
      const okc = new Set([...cnts[i]].filter((x) => [...fw[i]].some((a) => bw[i + 1].has(k - x - a))));
      const keep = new Set([...opts[t]].filter((L) => okc.has(tab.get(L))));
      if (!keep.size) throw new Contradiction();
      if (!sameSet(keep, opts[t])) { opts[t] = keep; changed.add(t); }
    });
    return changed;
  }

  // spread = false: only look at the lines in `queue` once (a quick local look, used by tier 3)
  function propagate(b, targets, opts, tier, queue, spread = true) {
    const fn = tier <= 0 ? lineSimple : tier === 1 ? lineBounds : lineDp;
    const pending = new Set(queue === undefined ? b.lines.keys() : queue);
    while (pending.size) {
      const li = pending.values().next().value; pending.delete(li);
      const moved = fn(b, li, targets[li], opts);
      if (spread) for (const t of moved) for (const l of b.tankLines[t]) pending.add(l);
    }
  }

  const copyOpts = (opts) => opts.map((o) => new Set(o));
  const sameOpts = (a, b) => a.every((s, i) => sameSet(s, b[i]));

  // Returns { ok, tier, stats }: logic only, always the simplest tier that makes progress.
  function solve(b, targets, maxTier = 3) {
    const opts = Array.from({ length: b.n }, (_, t) => new Set(b.levels(t)));
    const stats = {};
    let used = 0;
    try {
      for (;;) {
        propagate(b, targets, opts, 0);
        if (opts.every((o) => o.size === 1)) return { ok: true, tier: used, stats, levels: opts.map((o) => [...o][0]) };
        let progressed = false;
        for (const tier of [1, 2]) {
          if (tier > maxTier) break;
          const before = copyOpts(opts);
          propagate(b, targets, opts, tier);
          if (!sameOpts(opts, before)) { used = Math.max(used, tier); stats[tier] = (stats[tier] || 0) + 1; progressed = true; break; }
        }
        if (progressed) continue;
        if (maxTier < 3) return { ok: false, tier: used, stats };
        const order = [...opts.keys()].sort((x, y) => opts[x].size - opts[y].size || x - y);
        for (const t of order) {
          if (opts[t].size < 2) continue;
          for (const L of [...opts[t]].sort((x, y) => x - y)) {
            const trial = copyOpts(opts);
            trial[t] = new Set([L]);
            // (2026-12-31, no guessing: only the tank's own rows and columns are checked, a short local look;
            // this used to follow the change across the whole board, which is trial and error)
            try { propagate(b, targets, trial, 2, b.tankLines[t], false); }
            catch (e) { if (!(e instanceof Contradiction)) throw e; opts[t].delete(L); progressed = true; }
          }
          if (progressed) break;
        }
        if (!progressed) return { ok: false, tier: used, stats };
        used = 3; stats[3] = (stats[3] || 0) + 1;
      }
    } catch (e) {
      if (!(e instanceof Contradiction)) throw e;
      return { ok: false, tier: used, stats };
    }
  }

  // Plain backtracking over tank levels with tier-1 pruning (independent check).
  function countSolutions(b, targets, cap = 2) {
    let found = 0;
    function rec(opts) {
      try { propagate(b, targets, opts, 1); } catch (e) { if (!(e instanceof Contradiction)) throw e; return; }
      const free = [...opts.keys()].filter((t) => opts[t].size > 1);
      if (!free.length) { found++; return; }
      const t = free.reduce((a, x) => (opts[x].size < opts[a].size ? x : a));
      for (const L of [...opts[t]].sort((x, y) => x - y)) {
        const o2 = copyOpts(opts); o2[t] = new Set([L]);
        rec(o2);
        if (found >= cap) return;
      }
    }
    rec(Array.from({ length: b.n }, (_, t) => new Set(b.levels(t))));
    return found;
  }

  function randomRegions(R, C, rnd, avg) {
    const parent = [...Array(R * C).keys()], size = new Array(R * C).fill(1);
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    const target = Math.max(2, Math.round(R * C / avg)), maxsize = Math.floor(avg * 2.2);
    let count = R * C, stall = 0;
    const edges = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (c + 1 < C) edges.push([r * C + c, r * C + c + 1]);
      if (r + 1 < R) edges.push([r * C + c, (r + 1) * C + c]);
    }
    while (count > target && stall < 5000) {
      const [a, bb] = edges[Math.floor(rnd() * edges.length)];
      const ra = find(a), rb = find(bb);
      if (ra === rb || size[ra] + size[rb] > maxsize) { stall++; continue; }
      if (size[ra] + size[rb] > avg && rnd() < 0.5) { stall++; continue; }
      parent[rb] = ra; size[ra] += size[rb]; count--;
    }
    for (let x = 0; x < R * C; x++) {
      if (size[find(x)] === 1) {
        const r = Math.floor(x / C), c = x % C;
        const nbs = [[0, 1], [1, 0], [0, -1], [-1, 0]].filter(([dr, dc]) => r + dr >= 0 && r + dr < R && c + dc >= 0 && c + dc < C).map(([dr, dc]) => (r + dr) * C + c + dc);
        const nb = nbs.reduce((a, y) => (size[find(y)] < size[find(a)] ? y : a));
        const ra = find(nb), rb = find(x);
        parent[rb] = ra; size[ra] += size[rb];
      }
    }
    const roots = new Map(), grid = [];
    for (let r = 0; r < R; r++) {
      const row = [];
      for (let c = 0; c < C; c++) { const rt = find(r * C + c); if (!roots.has(rt)) roots.set(rt, ALPHA[roots.size]); row.push(roots.get(rt)); }
      grid.push(row);
    }
    return grid;
  }

  function randomLevels(b, rnd) {
    const out = [];
    for (let t = 0; t < b.n; t++) {
      const x = rnd();
      if (x < 0.14) out.push(b.bot[t] + 1);
      else if (x < 0.30) out.push(b.top[t]);
      else out.push(b.top[t] + Math.floor(rnd() * (b.bot[t] + 2 - b.top[t])));
    }
    return out;
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- the search ----------
  const SIZES = { 6: 4.5, 8: 5.0, 10: 5.5, 12: 6.0 };
  const WANT = { easy: (t) => t === 0, medium: (t) => t === 1, hard: (t) => t >= 2 };

  // Search for `ms` (at least until one is found) and keep the one with the most harder steps.
  // Returns { r: tank letters row by row, rows, cols: water counts }.
  function generate(N, diff, seed, ms = 700) {
    const rnd = rng(seed), avg = SIZES[N], t0 = Date.now();
    let best = null;
    while (!best || Date.now() - t0 < ms) {
      const reg = randomRegions(N, N, rnd, avg), b = new Board(reg);
      if (b.n < N * N / (avg * 1.4)) continue;
      const lv = randomLevels(b, rnd), [rows, cols] = b.clues(lv);
      const frac = rows.reduce((a, x) => a + x, 0) / (N * N);
      if (!(frac >= 0.35 && frac <= 0.65)) continue;
      if (rows.concat(cols).filter((x) => x === 0).length > Math.floor(N / 3)) continue;
      const tg = b.targets(rows, cols), res = solve(b, tg);
      if (!res.ok || !WANT[diff](res.tier)) continue;
      if (countSolutions(b, tg, 2) !== 1) continue; // independent double check
      const st = res.stats, score = diff === "easy" ? 0 : (st[1] || 0) + 3 * (st[2] || 0) + 6 * (st[3] || 0) + rnd();
      if (!best || score > best.score) best = { score, p: { r: reg.map((row) => row.join("")).join(""), rows, cols } };
      if (diff !== "hard") break; // Easy and Medium puzzles all feel alike: take the first
    }
    return best.p;
  }

  // grade a puzzle (for checks)
  function grade(N, p) {
    const reg = Array.from({ length: N }, (_, r) => p.r.slice(r * N, r * N + N).split(""));
    const b = new Board(reg), tg = b.targets(p.rows, p.cols), res = solve(b, tg);
    return { ok: res.ok, tier: res.tier, answers: countSolutions(b, tg, 2), score: (res.stats[1] || 0) + 3 * (res.stats[2] || 0) + 6 * (res.stats[3] || 0) };
  }

  root.TankGen = { generate, grade, solve, countSolutions, Board };
})(typeof self !== "undefined" ? self : this);
