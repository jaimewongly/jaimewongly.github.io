// Big Top Meadow: the puzzle generator (every show is made fresh, endless only since 2026-12-27).
// A line-for-line port of the old Python builder that made the ready-made shows: random tree/tent layout, a human-style logic solver
// graded Easy/Medium/Hard, and a separate exhaustive search that must find exactly one answer.
// Works in a Web Worker (js/worker.js) and in a plain page (tools/check_gen.html).
(function (root) {
  "use strict";
  const U = 0, T = 1, G = 2, TREE = 3;
  const DENSITY = { 6: 7, 8: 12, 10: 19, 12: 27 };
  const GRADE = { easy: 1, medium: 2, hard: 3 };
  class Contradiction extends Error {}

  // small seeded random (mulberry32), so a puzzle can be rebuilt from its seed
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

  const nbrCache = {};
  function neighbours(n) {
    if (nbrCache[n]) return nbrCache[n];
    const orth = [], king = [];
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n), c = i % n, o = [], k = [];
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && a < n && b >= 0 && b < n) o.push(a * n + b);
      for (let a = r - 1; a <= r + 1; a++) for (let b = c - 1; b <= c + 1; b++) if ((a !== r || b !== c) && a >= 0 && a < n && b >= 0 && b < n) k.push(a * n + b);
      orth.push(o); king.push(k);
    }
    return (nbrCache[n] = { orth, king });
  }

  function makeLayout(n, want, rnd) {
    const tent = new Array(n * n).fill(0), tree = new Array(n * n).fill(0);
    const { orth, king } = neighbours(n);
    let placed = 0, tries = 0;
    while (placed < want && tries < 20000) {
      tries++;
      const i = Math.floor(rnd() * n * n);
      if (tent[i] || tree[i] || king[i].some(j => tent[j])) continue;
      const free = orth[i].filter(j => !tent[j] && !tree[j]);
      if (!free.length) continue;
      tent[i] = 1;
      tree[free[Math.floor(rnd() * free.length)]] = 1;
      placed++;
    }
    return placed < want ? null : { tent, tree };
  }

  function clues(n, tent) {
    const rows = [], cols = [];
    for (let r = 0; r < n; r++) { let s = 0; for (let c = 0; c < n; c++) s += tent[r * n + c]; rows.push(s); }
    for (let c = 0; c < n; c++) { let s = 0; for (let r = 0; r < n; r++) s += tent[r * n + c]; cols.push(s); }
    return { rows, cols };
  }

  function hasMatching(trees, tents, orth) {
    if (trees.length !== tents.length) return false;
    const tentset = new Set(tents), match = new Map();
    function aug(t, seen) {
      for (const x of orth[t]) {
        if (tentset.has(x) && !seen.has(x)) {
          seen.add(x);
          if (!match.has(x) || aug(match.get(x), seen)) { match.set(x, t); return true; }
        }
      }
      return false;
    }
    return trees.every(t => aug(t, new Set()));
  }

  // all k-subsets of arr (in order) with no two adjacent positions
  function combos(arr, k) {
    const out = [], cur = [];
    (function go(s) {
      if (cur.length === k) { out.push(cur.slice()); return; }
      for (let i = s; i <= arr.length - (k - cur.length); i++) {
        if (cur.length && arr[i] - cur[cur.length - 1] === 1) continue;
        cur.push(arr[i]); go(i + 1); cur.pop();
      }
    })(0);
    return out;
  }
  const inter = (a, b) => { const o = new Set(); for (const x of a) if (b.has(x)) o.add(x); return o; };

  class Solver {
    constructor(n, tree, rows, cols) {
      this.n = n;
      const nb = neighbours(n); this.orth = nb.orth; this.king = nb.king;
      this.v = tree.map(t => (t ? TREE : U));
      this.trees = [];
      for (let i = 0; i < n * n; i++) if (tree[i]) this.trees.push(i);
      this.lines = [];
      for (let r = 0; r < n; r++) this.lines.push([Array.from({ length: n }, (_, c) => r * n + c), rows[r], "r", r]);
      for (let c = 0; c < n; c++) this.lines.push([Array.from({ length: n }, (_, r) => r * n + c), cols[c], "c", c]);
    }
    apply(ded) {
      let changed = false;
      for (const [i, val] of ded) {
        if (this.v[i] === U) { this.v[i] = val; changed = true; }
        else if (this.v[i] !== val) throw new Contradiction();
      }
      return changed;
    }
    // ---------- easy ----------
    t_no_tree() {
      const out = [];
      for (let i = 0; i < this.n * this.n; i++) if (this.v[i] === U && !this.orth[i].some(j => this.v[j] === TREE)) out.push([i, G]);
      return out;
    }
    t_around_tents() {
      const out = [];
      this.v.forEach((x, i) => { if (x === T) for (const j of this.king[i]) if (this.v[j] === U) out.push([j, G]); });
      return out;
    }
    t_line_counts() {
      const out = [];
      for (const [cells, clue] of this.lines) {
        let t = 0; const u = [];
        for (const i of cells) { if (this.v[i] === T) t++; else if (this.v[i] === U) u.push(i); }
        if (!u.length) continue;
        if (t > clue || t + u.length < clue) throw new Contradiction();
        if (t === clue) for (const i of u) out.push([i, G]);
        else if (t + u.length === clue) for (const i of u) out.push([i, T]);
      }
      return out;
    }
    t_lonely_tree() {
      const out = [];
      for (const t of this.trees) {
        if (this.orth[t].some(j => this.v[j] === T)) continue;
        const u = this.orth[t].filter(j => this.v[j] === U);
        if (!u.length) throw new Contradiction();
        if (u.length === 1) out.push([u[0], T]);
      }
      return out;
    }
    // ---------- medium ----------
    locks() {
      const tentOf = new Map(), treeOf = new Map();
      let changed = true;
      while (changed) {
        changed = false;
        for (let x = 0; x < this.n * this.n; x++) {
          if (this.v[x] !== T || treeOf.has(x)) continue;
          const free = this.orth[x].filter(t => this.v[t] === TREE && !tentOf.has(t));
          if (!free.length) throw new Contradiction();
          if (free.length === 1) { treeOf.set(x, free[0]); tentOf.set(free[0], x); changed = true; }
        }
        for (const t of this.trees) {
          if (tentOf.has(t)) continue;
          const cand = this.orth[t].filter(x => this.v[x] === U || (this.v[x] === T && !treeOf.has(x)));
          if (!cand.length) throw new Contradiction();
          if (cand.length === 1 && this.v[cand[0]] === T) { treeOf.set(cand[0], t); tentOf.set(t, cand[0]); changed = true; }
        }
      }
      return { tentOf, treeOf };
    }
    t_pairing() {
      const { tentOf, treeOf } = this.locks(), out = [];
      for (const t of this.trees) {
        if (tentOf.has(t)) continue;
        const cand = this.orth[t].filter(x => this.v[x] === U || (this.v[x] === T && !treeOf.has(x)));
        if (cand.length === 1 && this.v[cand[0]] === U) out.push([cand[0], T]);
      }
      for (let x = 0; x < this.n * this.n; x++) {
        if (this.v[x] === U && this.orth[x].filter(t => this.v[t] === TREE).every(t => tentOf.has(t))) out.push([x, G]);
      }
      return out;
    }
    placements(cells, clue) {
      let t = 0; const u = [];
      cells.forEach((i, p) => { if (this.v[i] === T) t++; else if (this.v[i] === U) u.push(p); });
      const k = clue - t;
      if (k < 0 || k > u.length) return [];
      return combos(u, k);
    }
    sideCells(kind, idx, p) {
      const n = this.n, out = [];
      for (const d of [-1, 1]) {
        const j = idx + d;
        if (j >= 0 && j < n) for (const q of [p - 1, p, p + 1]) if (q >= 0 && q < n) out.push(kind === "r" ? j * n + q : q * n + j);
      }
      return out;
    }
    t_line_logic() {
      let out = [];
      for (const [cells, clue, kind, idx] of this.lines) {
        if (!cells.some(i => this.v[i] === U)) continue;
        const pl = this.placements(cells, clue);
        if (!pl.length) throw new Contradiction();
        let always = new Set(pl[0]);
        const ever = new Set();
        let forced = null;
        for (const combo of pl) {
          const cs = new Set(combo);
          always = inter(always, cs);
          for (const p of combo) ever.add(p);
          const f = new Set();
          for (const p of combo) for (const x of this.sideCells(kind, idx, p)) if (this.v[x] === U) f.add(x);
          forced = forced === null ? f : inter(forced, f);
        }
        cells.forEach((i, p) => {
          if (this.v[i] === U) {
            if (always.has(p)) out.push([i, T]);
            else if (!ever.has(p)) out.push([i, G]);
          }
        });
        for (const x of forced || []) out.push([x, G]);
        if (out.length) return out;
      }
      return out;
    }
    t_tree_choices() {
      const out = [];
      for (const t of this.trees) {
        if (this.orth[t].some(j => this.v[j] === T)) continue;
        const cand = this.orth[t].filter(j => this.v[j] === U);
        if (cand.length < 2) continue;
        let common = new Set(this.king[cand[0]]);
        for (const c of cand.slice(1)) common = inter(common, new Set(this.king[c]));
        for (const x of common) if (this.v[x] === U && !cand.includes(x)) out.push([x, G]);
      }
      return out;
    }
    // ---------- hard ----------
    t_two_lines() {
      const n = this.n, out = [];
      for (const kind of ["r", "c"]) {
        const L = this.lines.filter(l => l[2] === kind);
        for (let a = 0; a < n - 1; a++) {
          const [c1, k1, , i1] = L[a], [c2, k2, , i2] = L[a + 1];
          if (!c1.concat(c2).some(i => this.v[i] === U)) continue;
          const p1 = this.placements(c1, k1), p2 = this.placements(c2, k2);
          if (!p1.length || !p2.length) throw new Contradiction();
          if (p1.length * p2.length > 40000) continue;
          let al1 = null, al2 = null, forced = null, seen = false;
          const ev1 = new Set(), ev2 = new Set();
          for (const x of p1) {
            const xs = new Set(x), near = new Set();
            for (const p of x) { near.add(p - 1); near.add(p); near.add(p + 1); }
            for (const y of p2) {
              if (y.some(q => near.has(q))) continue;
              seen = true;
              const ys = new Set(y);
              al1 = al1 === null ? xs : inter(al1, xs);
              al2 = al2 === null ? ys : inter(al2, ys);
              for (const p of x) ev1.add(p);
              for (const p of y) ev2.add(p);
              const f = new Set();
              if (a - 1 >= 0) for (const p of x) for (const q of [p - 1, p, p + 1]) if (q >= 0 && q < n) {
                const cell = kind === "r" ? (i1 - 1) * n + q : q * n + (i1 - 1);
                if (this.v[cell] === U) f.add(cell);
              }
              if (a + 2 < n) for (const p of y) for (const q of [p - 1, p, p + 1]) if (q >= 0 && q < n) {
                const cell = kind === "r" ? (i2 + 1) * n + q : q * n + (i2 + 1);
                if (this.v[cell] === U) f.add(cell);
              }
              forced = forced === null ? f : inter(forced, f);
            }
          }
          if (!seen) throw new Contradiction();
          for (const [cells, al, ev] of [[c1, al1, ev1], [c2, al2, ev2]]) {
            cells.forEach((i, p) => {
              if (this.v[i] === U) {
                if (al.has(p)) out.push([i, T]);
                else if (!ev.has(p)) out.push([i, G]);
              }
            });
          }
          for (const x of forced || []) out.push([x, G]);
          if (out.length) return out;
        }
      }
      return out;
    }
    t_tree_pairs() {
      const { tentOf, treeOf } = this.locks();
      const free = new Map();
      for (const t of this.trees) {
        if (tentOf.has(t)) continue;
        free.set(t, new Set(this.orth[t].filter(x => this.v[x] === U || (this.v[x] === T && !treeOf.has(x)))));
      }
      const out = [], ts = [...free.keys()];
      for (let a = 0; a < ts.length; a++) {
        for (let b = a + 1; b < ts.length; b++) {
          const un = new Set([...free.get(ts[a]), ...free.get(ts[b])]);
          if (un.size === 2) {
            for (const x of un) if (this.v[x] === U) out.push([x, T]);
            for (const t of ts) {
              if (t !== ts[a] && t !== ts[b]) {
                const rest = [...free.get(t)].filter(x => !un.has(x));
                if (rest.length === 1 && this.v[rest[0]] === U) out.push([rest[0], T]);
              }
            }
          }
        }
      }
      return out;
    }
    solve(level) {
      const steps = { 1: 0, 2: 0, 3: 0 };
      const LEVELS = [[1, "t_around_tents"], [1, "t_line_counts"], [1, "t_lonely_tree"], [2, "t_pairing"], [2, "t_tree_choices"],
        [3, "t_tree_pairs"], [3, "t_line_logic"], [3, "t_two_lines"]];
      try {
        this.apply(this.t_no_tree());
        while (this.v.includes(U)) {
          let moved = false;
          for (const [lv, name] of LEVELS) {
            if (lv > level) continue;
            const ded = this[name]();
            if (ded.length && this.apply(ded)) { steps[lv]++; moved = true; break; }
          }
          if (!moved) return { ok: false, steps };
        }
      } catch (e) {
        if (e instanceof Contradiction) return { ok: false, steps };
        throw e;
      }
      return { ok: true, steps };
    }
  }

  // Plain exhaustive search, independent of the logic solver.
  function countSolutions(n, tree, rows, cols, limit = 2) {
    const { orth, king } = neighbours(n);
    const cand = Array.from({ length: n * n }, (_, i) => !tree[i] && orth[i].some(j => tree[j]));
    const trees = []; for (let i = 0; i < n * n; i++) if (tree[i]) trees.push(i);
    const tent = new Array(n * n).fill(0), rc = new Array(n).fill(0), cc = new Array(n).fill(0);
    let found = 0;
    const treeOkUpto = r => trees.every(t => Math.floor(t / n) > r - 1 || orth[t].some(j => tent[j]));
    const eq = (a, b) => a.every((x, i) => x === b[i]);
    function go(i) {
      if (found >= limit) return;
      if (i === n * n) {
        if (eq(rc, rows) && eq(cc, cols) && treeOkUpto(n)) {
          const ts = []; for (let k = 0; k < n * n; k++) if (tent[k]) ts.push(k);
          if (hasMatching(trees, ts, orth)) found++;
        }
        return;
      }
      const r = Math.floor(i / n), c = i % n;
      if (c === 0 && r > 0) {
        if (rc[r - 1] !== rows[r - 1] || !treeOkUpto(r - 1)) return;
        for (let k = 0; k < n; k++) if (cc[k] > cols[k]) return;
      }
      if (cand[i] && rc[r] < rows[r] && cc[c] < cols[c] && !king[i].some(j => tent[j])) {
        tent[i] = 1; rc[r]++; cc[c]++;
        go(i + 1);
        tent[i] = 0; rc[r]--; cc[c]--;
      }
      let left = 0; for (let k = c + 1; k < n; k++) if (cand[r * n + k]) left++;
      let below = 0; for (let k = r + 1; k < n; k++) if (cand[k * n + c]) below++;
      if (rc[r] + left >= rows[r] && cols[c] - cc[c] <= below) go(i + 1);
    }
    go(0);
    return found;
  }

  // One try. Returns the puzzle string ('T' tree, 'A' tent, '.' grass) if this seed makes a puzzle of
  // exactly this size and grade with one answer, else null.
  function attempt(n, diff, seed) {
    const rnd = rng(seed);
    const lay = makeLayout(n, DENSITY[n], rnd);
    if (!lay) return null;
    const { tent, tree } = lay, { rows, cols } = clues(n, tent);
    const want = GRADE[diff];
    let grade = null, steps = null;
    for (let lv = 1; lv <= 3; lv++) {
      const res = new Solver(n, tree, rows, cols).solve(lv);
      if (res.ok) { grade = lv; steps = res.steps; break; }
      if (lv >= want) break; // it already failed at the level we want: not this grade
    }
    if (grade !== want) return null;
    const need = n <= 8 ? 1 : 2;
    if (grade >= 2 && steps[grade] < need) return null; // barely this grade: skip
    if (countSolutions(n, tree, rows, cols) !== 1) return null;
    let s = "";
    for (let i = 0; i < n * n; i++) s += tree[i] ? "T" : tent[i] ? "A" : ".";
    return s;
  }

  // Keep trying seeds until one works. Returns { p, seed, tries }.
  function generate(n, diff, startSeed) {
    let seed = startSeed >>> 0;
    for (let tries = 1; ; tries++, seed = (seed + 1) >>> 0) {
      const p = attempt(n, diff, seed);
      if (p) return { p, seed, tries };
    }
  }

  root.TentsGen = { generate, attempt, countSolutions, Solver, neighbours, clues, DENSITY };
})(typeof self !== "undefined" ? self : this);
