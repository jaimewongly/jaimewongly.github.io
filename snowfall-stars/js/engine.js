/* Sticker Stars engine: Star Battle puzzles.
   A puzzle is n*n letters, one per square, naming its patch ('a' + index). k stars go in every
   row, column and patch (k = 2 on 10x10, else 1), and no two stars touch, not even diagonally.

   The solver only uses logic a person can do, sorted into three levels:
     1 (easy)   a star crosses out its 8 neighbours; a full line or patch crosses out the rest; a line or
                patch with exactly as many open squares as stars still needed fills them; a patch that
                sits inside one row (or column) owns that line's stars, and the other way round.
     2 (medium) "it would leave a line or patch with no room": try a star, cross out its neighbours,
                and see if anything is left short; two patches inside two lines (and the other way round).
     3 (hard)   three or four patches inside as many lines (and the other way round).
   No level uses "what if" (2026-12-31): Hard is harder by its bigger patch-and-line patterns, never by trying a
   star and following it. A puzzle the solver finishes has exactly one answer, because every step is a sure thing. */
(function () {
  const STAR = 1, EMPTY = 2;

  function parse(str) {
    const n = Math.round(Math.sqrt(str.length));
    const reg = Int8Array.from(str, (ch) => ch.charCodeAt(0) - 97);
    return prep(n, reg);
  }
  const encode = (p) => Array.from(p.reg, (r) => String.fromCharCode(97 + r)).join('');
  const starsFor = (n) => (n >= 10 ? 2 : 1);

  function prep(n, reg) {
    const N = n * n, k = starsFor(n);
    const rows = [], cols = [], regs = [];
    for (let i = 0; i < n; i++) { rows.push([]); cols.push([]); regs.push([]); }
    for (let i = 0; i < N; i++) { rows[(i / n) | 0].push(i); cols[i % n].push(i); regs[reg[i]].push(i); }
    const nb = [];
    for (let i = 0; i < N; i++) {
      const r = (i / n) | 0, c = i % n, a = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && cc >= 0 && rr < n && cc < n) a.push(rr * n + cc);
      }
      nb.push(a);
    }
    // units: rows 0..n-1, cols n..2n-1, patches 2n..3n-1; each cell's three units
    const units = rows.concat(cols, regs), line = units.map((u, i) => i < 2 * n);
    const cu = [];
    for (let i = 0; i < N; i++) cu.push([(i / n) | 0, n + (i % n), 2 * n + reg[i]]);
    return { n, k, N, reg, rows, cols, regs, units, line, cu, nb };
  }

  /* how many stars can still fit in a line: open squares can't be next to each other */
  function lineRoom(p, st, u) {
    let room = 0, prev = false;
    for (const i of p.units[u]) {
      if (st[i] === STAR) { room++; prev = true; }
      else if (st[i] === 0 && !prev) { room++; prev = true; }
      else prev = false;
    }
    return room;
  }
  /* how many stars can still fit in a patch (exact for up to two stars) */
  function regRoom(p, st, u) {
    const cells = p.units[u], o = [];
    let s = 0;
    for (const i of cells) { if (st[i] === STAR) s++; else if (st[i] === 0) o.push(i); }
    if (p.k === 1 || s >= p.k) return s + Math.min(o.length, 1);
    if (s === 1) return 1 + Math.min(o.length, 1);
    // two stars still needed: is there a pair of open squares that don't touch?
    for (let a = 0; a < o.length; a++) for (let b = a + 1; b < o.length; b++) if (!p.nb[o[a]].includes(o[b])) return 2;
    return Math.min(o.length, 1);
  }

  /* false if the state already breaks a rule or can't be finished */
  function ok(p, st) {
    const { k, units, N, nb } = p;
    for (let i = 0; i < N; i++) if (st[i] === STAR) for (const j of nb[i]) if (st[j] === STAR) return false;
    for (let u = 0; u < units.length; u++) {
      let s = 0, o = 0;
      for (const i of units[u]) { if (st[i] === STAR) s++; else if (st[i] === 0) o++; }
      if (s > k || s + o < k) return false;
      if (s < k && (p.line[u] ? lineRoom(p, st, u) : regRoom(p, st, u)) < k) return false;
    }
    return true;
  }

  const need = (p, st, u) => { let s = 0; for (const i of p.units[u]) if (st[i] === STAR) s++; return p.k - s; };
  const open = (p, st, u) => p.units[u].filter((i) => st[i] === 0);

  /* level 1 steps; returns how many squares changed (0 = stuck), or -1 on a contradiction */
  function easySteps(p, st, conf = true) {
    const { k, units, N, nb, n } = p;
    let changed = 0;
    for (let i = 0; i < N; i++) if (st[i] === STAR) for (const j of nb[i]) if (st[j] === 0) { st[j] = EMPTY; changed++; }
    if (changed) return changed;
    for (let u = 0; u < units.length; u++) {
      let s = 0; const o = [];
      for (const i of units[u]) { if (st[i] === STAR) s++; else if (st[i] === 0) o.push(i); }
      if (s > k || s + o.length < k) return -1;
      if (!o.length) continue;
      if (s === k) { o.forEach((i) => (st[i] = EMPTY)); return o.length; }
      if (s + o.length === k) {
        // all must be stars (they must not touch each other)
        for (let a = 0; a < o.length; a++) for (let b = a + 1; b < o.length; b++) if (nb[o[a]].includes(o[b])) return -1;
        o.forEach((i) => (st[i] = STAR)); return o.length;
      }
    }
    if (!conf) return 0;
    // a patch inside one line (or a line inside one patch) with the same need: the rest is empty
    const r = setRule(p, st, 1);
    return r;
  }

  /* m patches whose open squares all sit inside m rows (or columns) own those lines' stars,
     and m lines whose open squares sit inside m patches own those patches' stars. */
  function setRule(p, st, m) {
    const { n } = p;
    for (const kind of [0, 1]) {        // 0 rows, 1 columns
      const lineOf = (i) => (kind ? i % n : (i / n) | 0), lineU = (l) => kind * n + l;
      // patches -> lines
      const pl = [];
      for (let g = 0; g < n; g++) {
        const u = 2 * n + g, o = open(p, st, u);
        if (!o.length || need(p, st, u) <= 0) { pl.push(null); continue; }
        pl.push(new Set(o.map(lineOf)));
      }
      // lines -> patches
      const lp = [];
      for (let l = 0; l < n; l++) {
        const u = lineU(l), o = open(p, st, u);
        if (!o.length || need(p, st, u) <= 0) { lp.push(null); continue; }
        lp.push(new Set(o.map((i) => p.reg[i])));
      }
      for (const [src, dstUnit, srcUnit] of [[pl, lineU, (g) => 2 * n + g], [lp, (g) => 2 * n + g, lineU]]) {
        const idx = src.map((s, i) => (s && s.size <= m ? i : -1)).filter((i) => i >= 0);
        const tryCombo = (combo) => {
          const union = new Set(); combo.forEach((g) => src[g].forEach((x) => union.add(x)));
          if (union.size !== m) return 0;
          // stars the combo still needs = stars the target lines still need?
          let a = 0, b = 0;
          combo.forEach((g) => (a += need(p, st, srcUnit(g))));
          union.forEach((x) => (b += need(p, st, dstUnit(x))));
          if (a !== b) return 0;
          const inCombo = new Set(combo), cells = [];
          union.forEach((x) => p.units[dstUnit(x)].forEach((i) => {
            if (st[i] !== 0) return;
            const owner = src === pl ? p.reg[i] : lineOf(i);
            if (!inCombo.has(owner)) cells.push(i);
          }));
          cells.forEach((i) => (st[i] = EMPTY));
          return cells.length;
        };
        const rec = (start, combo) => {
          if (combo.length === m) return tryCombo(combo);
          for (let t = start; t < idx.length; t++) { const r = rec(t + 1, combo.concat(idx[t])); if (r) return r; }
          return 0;
        };
        const r = rec(0, []);
        if (r) return r;
      }
    }
    return 0;
  }

  /* "if I put a star here, a line or patch next to it would have no room" */
  function wouldStarve(p, st) {
    for (let i = 0; i < p.N; i++) {
      if (st[i] !== 0) continue;
      const t = st.slice(); t[i] = STAR;
      for (const j of p.nb[i]) if (t[j] === 0) t[j] = EMPTY;
      // a full unit empties its other squares too
      for (const u of p.cu[i]) if (need(p, t, u) === 0) for (const j of p.units[u]) if (t[j] === 0) t[j] = EMPTY;
      if (!ok(p, t)) { st[i] = EMPTY; return 1; }
    }
    return 0;
  }

  /* old look ahead: try a star and follow the easy steps two rounds; if something breaks, no star there. New
     windows never need it (2026-12-31: no "what if" at any level). solve() only reaches it (level 4) on a window
     saved before then, so the Hint can still find that window's answer. */
  const PEEK = 2;
  function deepTry(p, st) {
    for (let i = 0; i < p.N; i++) {
      if (st[i] !== 0) continue;
      const t = st.slice(); t[i] = STAR;
      let bad = false, guard = 0;
      for (;;) {
        if (!ok(p, t)) { bad = true; break; }
        const r = easySteps(p, t);
        if (r < 0) { bad = true; break; }
        if (r === 0 || ++guard >= PEEK) break;
      }
      if (!bad && !ok(p, t)) bad = true;
      if (bad) { st[i] = EMPTY; return 1; }
    }
    return 0;
  }

  function solve(p, maxLevel = 4, givenSt) {
    const st = givenSt ? Int8Array.from(givenSt) : new Int8Array(p.N);
    const steps = [0, 0, 0, 0];
    let guard = 0;
    while (guard++ < 5000) {
      if (!ok(p, st)) return { solved: false, broken: true, steps, st };
      let r = easySteps(p, st);
      if (r < 0) return { solved: false, broken: true, steps, st };
      if (r > 0) { steps[1]++; continue; }
      if (maxLevel >= 2) {
        r = wouldStarve(p, st) || setRule(p, st, 2);
        if (r) { steps[2]++; continue; }
      }
      if (maxLevel >= 3) {
        r = setRule(p, st, 3) || setRule(p, st, 4);
        if (r) { steps[3]++; continue; }
      }
      if (maxLevel >= 4 && deepTry(p, st)) continue;   // only a window saved before 2026-12-31
      break;
    }
    let done = 0; for (let i = 0; i < p.N; i++) if (st[i]) done++;
    return { solved: done === p.N && ok(p, st), steps, st, done };
  }

  /* exhaustive count of answers (stops at `limit`): a second, independent check */
  function countSolutions(p, limit = 2) {
    const { n, k, reg } = p, colC = new Int8Array(n), regC = new Int8Array(n), star = new Uint8Array(n * n);
    let found = 0;
    const combos = [];
    const mk = (start, pick) => {
      if (pick.length === k) { combos.push(pick.slice()); return; }
      for (let c = start; c < n; c++) { if (pick.length && c - pick[pick.length - 1] < 2) continue; pick.push(c); mk(c + 1, pick); pick.pop(); }
    };
    mk(0, []);
    const rec = (r) => {
      if (found >= limit) return;
      if (r === n) { for (let g = 0; g < n; g++) if (regC[g] !== k) return; found++; return; }
      for (const cs of combos) {
        let good = true;
        for (const c of cs) {
          if (colC[c] >= k || regC[reg[r * n + c]] >= k) { good = false; break; }
          if (r > 0) for (let d = -1; d <= 1; d++) { const cc = c + d; if (cc >= 0 && cc < n && star[(r - 1) * n + cc]) { good = false; break; } }
          if (!good) break;
        }
        if (!good) continue;
        // two stars of this row in one patch beyond k is caught by regC
        const bump = [];
        for (const c of cs) { colC[c]++; regC[reg[r * n + c]]++; star[r * n + c] = 1; bump.push(c); }
        let fine = true;
        for (const c of cs) if (regC[reg[r * n + c]] > k) fine = false;
        if (fine) rec(r + 1);
        for (const c of bump) { colC[c]--; regC[reg[r * n + c]]--; star[r * n + c] = 0; }
      }
    };
    rec(0);
    return found;
  }

  /* ---------- making puzzles ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function plantStars(n, k, R) {
    const star = new Uint8Array(n * n), colC = new Int8Array(n);
    const combos = [];
    const mk = (start, pick) => {
      if (pick.length === k) { combos.push(pick.slice()); return; }
      for (let c = start; c < n; c++) { if (pick.length && c - pick[pick.length - 1] < 2) continue; pick.push(c); mk(c + 1, pick); pick.pop(); }
    };
    mk(0, []);
    let tries = 0;
    const rec = (r) => {
      if (++tries > 20000) return false;
      if (r === n) return true;
      const order = combos.slice().sort(() => R() - 0.5);
      for (const cs of order) {
        if (cs.some((c) => colC[c] >= k)) continue;
        if (r > 0 && cs.some((c) => [-1, 0, 1].some((d) => c + d >= 0 && c + d < n && star[(r - 1) * n + c + d]))) continue;
        cs.forEach((c) => { colC[c]++; star[r * n + c] = 1; });
        if (rec(r + 1)) return true;
        cs.forEach((c) => { colC[c]--; star[r * n + c] = 0; });
      }
      return false;
    };
    return rec(0) ? star : null;
  }

  /* grow n patches so that each holds exactly k of the planted stars */
  function growRegions(n, k, star, R) {
    const N = n * n, reg = new Int8Array(N).fill(-1);
    const stars = []; for (let i = 0; i < N; i++) if (star[i]) stars.push(i);
    const orth = (i) => { const r = (i / n) | 0, c = i % n, a = []; if (r) a.push(i - n); if (r < n - 1) a.push(i + n); if (c) a.push(i - 1); if (c < n - 1) a.push(i + 1); return a; };
    if (k === 1) stars.forEach((s, g) => (reg[s] = g));
    else {
      // pair nearby stars and join each pair with a path of plain squares
      const left = stars.slice().sort(() => R() - 0.5);
      let g = 0;
      while (left.length) {
        const a = left.shift();
        left.sort((x, y) => dist(n, a, x) - dist(n, a, y));
        let done = false;
        for (let t = 0; t < Math.min(3, left.length) && !done; t++) {
          const b = left[t], path = bfsPath(n, a, b, (i) => reg[i] === -1 && (!star[i] || i === b), orth);
          if (!path) continue;
          path.forEach((i) => (reg[i] = g));
          reg[a] = g; left.splice(t, 1); g++; done = true;
        }
        if (!done) return null;
      }
    }
    // flood the rest: grow a random patch into a random free neighbour
    let free = 0; for (let i = 0; i < N; i++) if (reg[i] === -1) free++;
    let guard = 0;
    while (free && guard++ < N * 50) {
      const i = (R() * N) | 0;
      if (reg[i] !== -1) continue;
      const ns = orth(i).filter((j) => reg[j] !== -1);
      if (!ns.length) continue;
      reg[i] = reg[ns[(R() * ns.length) | 0]]; free--;
    }
    return free ? null : reg;
  }
  const dist = (n, a, b) => Math.abs(((a / n) | 0) - ((b / n) | 0)) + Math.abs((a % n) - (b % n));
  function bfsPath(n, a, b, can, orth) {
    const prev = new Map([[a, -1]]), q = [a];
    while (q.length) {
      const i = q.shift();
      if (i === b) { const path = []; for (let x = b; x !== -1; x = prev.get(x)) path.push(x); return path; }
      for (const j of orth(i)) if (!prev.has(j) && can(j)) { prev.set(j, i); q.push(j); }
    }
    return null;
  }

  function connectedWithout(n, reg, g, skip) {
    const cells = []; for (let i = 0; i < reg.length; i++) if (reg[i] === g && i !== skip) cells.push(i);
    if (!cells.length) return false;
    const seen = new Set([cells[0]]), q = [cells[0]];
    while (q.length) {
      const i = q.pop(), r = (i / n) | 0, c = i % n;
      for (const j of [r ? i - n : -1, r < n - 1 ? i + n : -1, c ? i - 1 : -1, c < n - 1 ? i + 1 : -1]) if (j >= 0 && j !== skip && reg[j] === g && !seen.has(j)) { seen.add(j); q.push(j); }
    }
    return seen.size === cells.length;
  }

  const LEVELS = { easy: 1, medium: 2, hard: 3 };
  /* the rule for each difficulty: solvable at its level, not at the one below, and using enough of its level */
  function grade(p, L) {
    const r = solve(p, L);
    if (!r.solved) return { score: r.done, r };
    if (L > 1) {
      const lo = solve(p, L - 1);
      if (lo.solved) return { score: p.N + (p.N - lo.done) * 0.5, r, tooEasy: true };
      const want = L === 3 ? 1 : Math.max(1, Math.round(p.n / 4));
      if (r.steps[L] < want) return { score: p.N + (p.N - lo.done) * 0.5, r, tooEasy: true };
    }
    return { score: 3 * p.N, r, good: true };
  }

  function generate(n, diff, seed) {
    // a 5x5 window has no room for the level-3 patterns, so its Hard is graded like Medium straight away (the same
    // kind of window it always fell back to, without a second of fruitless trying)
    const R = rng(seed), k = starsFor(n), L = diff === 'hard' && n <= 5 ? 2 : LEVELS[diff];
    let spare = null;   // Hard: a rules-only window past Easy, in case none needs the level-3 patterns (small windows)
    for (let attempt = 0; attempt < 60; attempt++) {
      const star = plantStars(n, k, R); if (!star) continue;
      let reg = growRegions(n, k, star, R); if (!reg) continue;
      let p = prep(n, reg), cur = grade(p, L);
      const minSize = k === 2 ? 3 : 2;
      const sizeOk = (rg) => { const cnt = new Int8Array(n); rg.forEach((g) => cnt[g]++); return cnt.every((c) => c >= minSize); };
      for (let it = 0; it < (n >= 10 ? 500 : 350) && !cur.good; it++) {
        // move one plain square to a neighbouring patch
        const i = (R() * p.N) | 0;
        if (star[i]) continue;
        const r = (i / n) | 0, c = i % n;
        const ns = [r ? i - n : -1, r < n - 1 ? i + n : -1, c ? i - 1 : -1, c < n - 1 ? i + 1 : -1].filter((j) => j >= 0 && reg[j] !== reg[i]);
        if (!ns.length) continue;
        const to = reg[ns[(R() * ns.length) | 0]];
        if (!connectedWithout(n, reg, reg[i], i)) continue;
        const nreg = Int8Array.from(reg); nreg[i] = to;
        if (!sizeOk(nreg)) continue;
        const np = prep(n, nreg), ng = grade(np, L);
        if (ng.score >= cur.score || R() < 0.04) { reg = nreg; p = np; cur = ng; }
      }
      if (cur.good) return { str: encode(p), steps: cur.r.steps, seed };
      if (L === 3 && !spare && cur.r.solved && !solve(p, 1).solved) spare = { str: encode(p), steps: cur.r.steps, seed };
    }
    return spare;
  }

  window.StarEngine = { parse, encode, prep, solve, ok, countSolutions, generate, grade, starsFor, LEVELS, STAR, EMPTY };
})();
