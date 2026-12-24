// Sun-and-moon grid engine: rules, a human-style logic solver, a puzzle generator and a brute-force checker.
// Cells: -1 empty, 0 sun, 1 moon. A grid is a flat array of n*n cells, row by row.
// No DOM here, so it runs in the page, in a worker or in the build tool.
(function (root) {
  "use strict";

  // ---------- random ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- every valid line of length n (as bitmasks, bit i set = moon) ----------
  const validCache = {};
  function validLines(n) {
    if (validCache[n]) return validCache[n];
    const out = [];
    for (let m = 0; m < 1 << n; m++) {
      let pop = 0;
      for (let i = 0; i < n; i++) pop += (m >> i) & 1;
      if (pop !== n / 2) continue;
      let ok = true;
      for (let i = 0; i + 2 < n && ok; i++) {
        const a = (m >> i) & 7;
        if (a === 0 || a === 7) ok = false;
      }
      if (ok) out.push(m);
    }
    return (validCache[n] = out);
  }

  // line index lists: rows 0..n-1, then columns n..2n-1
  const lineCache = {};
  function lines(n) {
    if (lineCache[n]) return lineCache[n];
    const L = [];
    for (let r = 0; r < n; r++) L.push(Array.from({ length: n }, (_, c) => r * n + c));
    for (let c = 0; c < n; c++) L.push(Array.from({ length: n }, (_, r) => r * n + c));
    return (lineCache[n] = L);
  }

  // ---------- rule checking (for the player's board and for the solver) ----------
  // Returns { triples: Set of cells in 3-in-a-row, over: [{line, sym}], dups: [[lineA, lineB]], ok }
  function check(g, n) {
    const L = lines(n), half = n / 2;
    const triples = new Set(), over = [], dups = [];
    L.forEach((idx, li) => {
      let c0 = 0, c1 = 0;
      for (let i = 0; i < n; i++) {
        const v = g[idx[i]];
        if (v === 0) c0++; else if (v === 1) c1++;
        if (i >= 2 && v !== -1 && g[idx[i - 1]] === v && g[idx[i - 2]] === v) {
          triples.add(idx[i]); triples.add(idx[i - 1]); triples.add(idx[i - 2]);
        }
      }
      if (c0 > half) over.push({ line: li, sym: 0 });
      if (c1 > half) over.push({ line: li, sym: 1 });
    });
    for (const base of [0, n]) {
      const key = [];
      for (let k = 0; k < n; k++) {
        const idx = L[base + k];
        key.push(idx.some(i => g[i] === -1) ? null : idx.map(i => g[i]).join(""));
      }
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++)
        if (key[a] !== null && key[a] === key[b]) dups.push([base + a, base + b]);
    }
    return { triples, over, dups, ok: !triples.size && !over.length && !dups.length };
  }
  const isFull = g => g.every(v => v !== -1);

  // ---------- logic solver ----------
  // Technique levels (the solver always uses the easiest one that makes progress):
  //  1  pairs (XX_ -> other), sandwiches (X_X), a line that already has all of one symbol
  //  2  line logic: of all ways to finish a row/column legally, a cell that is the same in every one
  //  3  line logic that also knows no two rows (or two columns) may be identical
  // Every step is a certain deduction from one row or column: the solver never guesses or backtracks,
  // so a puzzle it finishes can be solved by a player one sure move at a time.
  function stepBasic(g, n) {
    const L = lines(n), half = n / 2;
    let changed = false;
    for (const idx of L) {
      for (let i = 0; i < n; i++) {
        const v = g[idx[i]];
        if (v === -1) continue;
        if (i + 1 < n && g[idx[i + 1]] === v) {
          if (i - 1 >= 0 && g[idx[i - 1]] === -1) { g[idx[i - 1]] = 1 - v; changed = true; }
          if (i + 2 < n && g[idx[i + 2]] === -1) { g[idx[i + 2]] = 1 - v; changed = true; }
        }
        if (i + 2 < n && g[idx[i + 2]] === v && g[idx[i + 1]] === -1) { g[idx[i + 1]] = 1 - v; changed = true; }
      }
      let c0 = 0, c1 = 0;
      for (const i of idx) { if (g[i] === 0) c0++; else if (g[i] === 1) c1++; }
      if ((c0 === half) !== (c1 === half) && c0 + c1 < n) {
        const fillWith = c0 === half ? 1 : 0;
        for (const i of idx) if (g[i] === -1) { g[i] = fillWith; changed = true; }
      }
    }
    return changed;
  }

  // returns true if changed, or "x" on contradiction
  function stepLines(g, n, useDup) {
    const L = lines(n), valid = validLines(n);
    let changed = false;
    for (let li = 0; li < 2 * n; li++) {
      const idx = L[li];
      let K = 0, V = 0, empty = false;
      for (let i = 0; i < n; i++) {
        const v = g[idx[i]];
        if (v === -1) { empty = true; continue; }
        K |= 1 << i; if (v === 1) V |= 1 << i;
      }
      if (!empty) continue;
      let banned = null;
      if (useDup) {
        banned = [];
        const base = li < n ? 0 : n;
        for (let k = 0; k < n; k++) {
          const o = L[base + k];
          if (base + k === li) continue;
          let m = 0, full = true;
          for (let i = 0; i < n; i++) { const v = g[o[i]]; if (v === -1) { full = false; break; } if (v === 1) m |= 1 << i; }
          if (full) banned.push(m);
        }
      }
      let and = -1, or = 0, count = 0;
      for (const m of valid) {
        if ((m & K) !== V) continue;
        if (banned && banned.includes(m)) continue;
        and &= m; or |= m; count++;
      }
      if (!count) return "x";
      for (let i = 0; i < n; i++) {
        if (g[idx[i]] !== -1) continue;
        if (and & (1 << i)) { g[idx[i]] = 1; changed = true; }
        else if (!(or & (1 << i))) { g[idx[i]] = 0; changed = true; }
      }
    }
    return changed;
  }

  // Propagate with techniques up to `maxLevel` (no trials). Returns { g, level, bad }.
  function propagate(g, n, maxLevel, stats) {
    let used = 0;
    for (;;) {
      if (!check(g, n).ok) return { g, level: used, bad: true };
      if (stepBasic(g, n)) { used = Math.max(used, 1); if (stats) stats[1]++; continue; }
      if (maxLevel >= 2) {
        const r = stepLines(g, n, false);
        if (r === "x") return { g, level: used, bad: true };
        if (r) { used = Math.max(used, 2); if (stats) stats[2]++; continue; }
      }
      if (maxLevel >= 3) {
        const r = stepLines(g, n, true);
        if (r === "x") return { g, level: used, bad: true };
        if (r) { used = Math.max(used, 3); if (stats) stats[3]++; continue; }
      }
      return { g, level: used, bad: false };
    }
  }

  // The hint's next step: the cells that one pass of the easiest technique that makes progress
  // fills in from this grid (each one a certain deduction). Returns { level, cells: [[i, v]] },
  // { level: 0, cells: [] } if nothing is forced, or null if the grid already breaks a rule.
  function nextStep(g, n, maxLevel = 3) {
    if (!check(g, n).ok) return null;
    for (let level = 1; level <= maxLevel; level++) {
      const t = g.slice();
      const r = level === 1 ? stepBasic(t, n) : stepLines(t, n, level === 3);
      if (r === "x") return null;
      if (r) {
        const cells = [];
        for (let i = 0; i < t.length; i++) if (t[i] !== g[i]) cells.push([i, t[i]]);
        return { level, cells };
      }
    }
    return { level: 0, cells: [] };
  }

  // Full logic solve: only forced moves, never a guess. Returns { solved, level, grid, stats }.
  function solve(givens, n, maxLevel = 3) {
    const g = givens.slice();
    const stats = [0, 0, 0, 0];
    const p = propagate(g, n, maxLevel, stats);
    return { solved: !p.bad && isFull(g), bad: p.bad, level: p.level, grid: g, stats };
  }

  // ---------- exhaustive search: count solutions (stops at `limit`) ----------
  // Tries both symbols in an empty cell, every time, after filling in only what the rules force.
  // It never relies on the solver finishing, so it finds every solution there is.
  function countSolutions(givens, n, limit = 2) {
    let found = 0;
    const go = g => {
      if (found >= limit) return;
      if (propagate(g, n, 3).bad) return;
      const i = g.indexOf(-1);
      if (i === -1) { if (check(g, n).ok) found++; return; }
      for (const v of [0, 1]) { const t = g.slice(); t[i] = v; go(t); }
    };
    go(givens.slice());
    return found;
  }

  // ---------- plain brute force (slow on big boards; a second, fully independent check for 6x6 and 8x8) ----------
  // Tries whole legal rows, checks columns as it goes.
  function countSolutionsBrute(givens, n, limit = 2) {
    const valid = validLines(n), half = n / 2;
    const rowsOK = [];
    for (let r = 0; r < n; r++) {
      let K = 0, V = 0;
      for (let c = 0; c < n; c++) { const v = givens[r * n + c]; if (v !== -1) { K |= 1 << c; if (v === 1) V |= 1 << c; } }
      rowsOK.push(valid.filter(m => (m & K) === V));
    }
    const chosen = [];
    let found = 0;
    const colOK = r => {
      for (let c = 0; c < n; c++) {
        let ones = 0;
        for (let k = 0; k <= r; k++) ones += (chosen[k] >> c) & 1;
        if (ones > half || r + 1 - ones > half) return false;
        if (r >= 2) {
          const a = (chosen[r] >> c) & 1, b = (chosen[r - 1] >> c) & 1, d = (chosen[r - 2] >> c) & 1;
          if (a === b && b === d) return false;
        }
      }
      return true;
    };
    const go = r => {
      if (found >= limit) return;
      if (r === n) {
        const cols = new Set();
        for (let c = 0; c < n; c++) { let m = 0; for (let k = 0; k < n; k++) m |= ((chosen[k] >> c) & 1) << k; cols.add(m); }
        if (cols.size === n) found++;
        return;
      }
      for (const m of rowsOK[r]) {
        if (chosen.slice(0, r).includes(m)) continue;
        chosen[r] = m;
        if (colOK(r)) go(r + 1);
      }
    };
    go(0);
    return found;
  }

  // ---------- generator ----------
  function randomSolution(n, rnd) {
    const valid = validLines(n), half = n / 2;
    const chosen = [];
    const colOK = r => {
      for (let c = 0; c < n; c++) {
        let ones = 0;
        for (let k = 0; k <= r; k++) ones += (chosen[k] >> c) & 1;
        if (ones > half || r + 1 - ones > half) return false;
        if (r >= 2) {
          const a = (chosen[r] >> c) & 1;
          if (a === ((chosen[r - 1] >> c) & 1) && a === ((chosen[r - 2] >> c) & 1)) return false;
        }
      }
      return true;
    };
    const go = r => {
      if (r === n) {
        const cols = new Set();
        for (let c = 0; c < n; c++) { let m = 0; for (let k = 0; k < n; k++) m |= ((chosen[k] >> c) & 1) << k; cols.add(m); }
        return cols.size === n;
      }
      for (const m of shuffle(valid.slice(), rnd)) {
        if (chosen.slice(0, r).includes(m)) continue;
        chosen[r] = m;
        if (colOK(r) && go(r + 1)) return true;
      }
      return false;
    };
    go(0);
    const g = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g.push((chosen[r] >> c) & 1);
    return g;
  }

  // difficulty -> [max technique allowed, technique that must be needed]
  const LEVELS = { easy: [1, 1], medium: [2, 2], hard: [3, 3] };

  // Make one puzzle: dig out clues while the logic solver (limited to the difficulty) can still finish it.
  function generate(n, diff, seed) {
    const [maxL, needL] = LEVELS[diff];
    for (let attempt = 0; attempt < 60; attempt++) {
      const rnd = rng(seed * 7919 + attempt * 104729 + n);
      const sol = randomSolution(n, rnd);
      const g = sol.slice();
      for (const i of shuffle([...Array(n * n).keys()], rnd)) {
        const keep = g[i];
        g[i] = -1;
        if (!solve(g, n, maxL).solved) g[i] = keep;
      }
      const res = solve(g, n, maxL);
      if (!res.solved || res.level < needL) continue;
      // and enough of those harder steps that the difficulty is felt, not just touched once
      const adv = res.stats[2] + res.stats[3];
      if (diff === "medium" && adv < Math.floor(n / 4)) continue;
      if (diff === "hard" && adv < n / 2 - 1) continue;
      // easy puzzles get a few clues back so they feel gentle
      if (diff === "easy") {
        const empties = shuffle(g.map((v, i) => (v === -1 ? i : -1)).filter(i => i >= 0), rnd);
        empties.slice(0, Math.round(n * n * 0.06)).forEach(i => (g[i] = sol[i]));
      }
      return { n, diff, seed, givens: g, solution: sol, level: res.level, attempt };
    }
    return null;
  }

  // ---------- compact text form: "." empty, "0" sun, "1" moon ----------
  const encode = g => g.map(v => (v === -1 ? "." : String(v))).join("");
  const decode = s => [...s].map(ch => (ch === "." ? -1 : +ch));

  root.Binairo = { rng, validLines, lines, check, isFull, solve, nextStep, countSolutions, countSolutionsBrute, generate, randomSolution, encode, decode, LEVELS };
})(typeof self !== "undefined" ? self : this);
