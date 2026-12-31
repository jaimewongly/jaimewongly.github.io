/* Circuit Trace: the puzzle engine (from Yarn Paws; "yarn" below means one trace). Works in the page and in the Web Worker.

   A puzzle is a string of n*n characters, row by row: "." for an empty square, or a letter
   "a".."l" for one end of that colour's yarn (each letter appears exactly twice).
   A solution is the same size, with a letter on every square.

   Rules (the player's): join each pair with one path of its colour, moving square to square
   up/down/left/right; paths never cross or share a square; every square gets used.

   The generator lays random yarns over the whole board (none touching itself, so there is
   never a shortcut), then keeps only boards that:
     - the solver proves have exactly ONE answer under the player's rules,
     - have no long dull corridors (long straight runs, mostly-straight boards),
     - need the right amount of thinking for Easy / Medium / Hard. */
(function (root) {
  'use strict';
  const MAX_COLOURS = 12;
  const LETTERS = 'abcdefghijkl';

  // small fast seeded random numbers (mulberry32), so the Daily puzzle is the same for everyone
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

  const nbCache = {};
  function neighbours(n) {
    if (nbCache[n]) return nbCache[n];
    const NB = [];
    for (let i = 0; i < n * n; i++) {
      const r = (i / n) | 0, c = i % n, a = [];
      if (r > 0) a.push(i - n);
      if (c < n - 1) a.push(i + 1);
      if (r < n - 1) a.push(i + n);
      if (c > 0) a.push(i - 1);
      NB.push(a);
    }
    return (nbCache[n] = NB);
  }

  /* ---------------- solver ----------------
     Grows each colour from one end toward the other. After every step it checks:
       - every open yarn end still has somewhere to go,
       - no empty square is a dead end (it needs two ways in),
       - each open colour's two ends still share an empty area (or touch),
       - every empty area can still be reached by some open colour from both ends.
     It always extends the colour with the fewest good moves (forced moves first).
     `branches` counts the times it had to pick between two or more good moves: 0 means the
     puzzle falls out by pure logic, more means more thinking. */
  function makeSolver(n, puzzle) {
    const N = n * n, NB = neighbours(n);
    const col = new Int8Array(N).fill(-1);
    const ends = [];
    for (let i = 0; i < N; i++) {
      const ch = puzzle[i];
      if (ch === '.') continue;
      const c = LETTERS.indexOf(ch);
      col[i] = c;
      (ends[c] = ends[c] || []).push(i);
    }
    const K = ends.length;
    const head = new Int16Array(K), tgt = new Int16Array(K), done = new Uint8Array(K);
    for (let c = 0; c < K; c++) {
      if (!ends[c] || ends[c].length !== 2) throw new Error('bad puzzle');
      const [a, b] = ends[c];
      // grow from the tighter end
      const free = (x) => NB[x].filter((y) => col[y] < 0).length;
      if (free(a) <= free(b)) { head[c] = a; tgt[c] = b; } else { head[c] = b; tgt[c] = a; }
    }
    const region = new Int16Array(N);
    const stack = new Int16Array(N);
    const isEnd = new Int8Array(N).fill(-1);   // open head/target of which colour

    function check() {
      // mark open ends
      isEnd.fill(-1);
      for (let c = 0; c < K; c++) if (!done[c]) { isEnd[head[c]] = c; isEnd[tgt[c]] = c; }
      // dead-end empty squares, and label empty areas
      region.fill(-1);
      let R = 0;
      for (let i = 0; i < N; i++) {
        if (col[i] >= 0) continue;
        let ways = 0;
        for (const y of NB[i]) if (col[y] < 0 || isEnd[y] >= 0) ways++;
        if (ways < 2) return false;
        if (region[i] >= 0) continue;
        let sp = 0; stack[sp++] = i; region[i] = R;
        while (sp) {
          const x = stack[--sp];
          for (const y of NB[x]) if (col[y] < 0 && region[y] < 0) { region[y] = R; stack[sp++] = y; }
        }
        R++;
      }
      const served = new Uint8Array(R);
      for (let c = 0; c < K; c++) {
        if (done[c]) continue;
        const h = head[c], t = tgt[c];
        let touching = false, hasRoom = false;
        for (const y of NB[h]) if (y === t) touching = true; else if (col[y] < 0) hasRoom = true;
        if (!touching && !hasRoom) return false;
        // which areas touch the head, which touch the target
        let shared = touching;
        for (const y of NB[h]) {
          if (col[y] >= 0) continue;
          const r = region[y];
          for (const z of NB[t]) if (col[z] < 0 && region[z] === r) { served[r] = 1; shared = true; }
        }
        if (!shared) return false;
      }
      for (let r = 0; r < R; r++) if (!served[r]) return false;
      return true;
    }

    // moves for colour c that pass the checks (each is tried and undone)
    function goodMoves(c, out) {
      out.length = 0;
      const h = head[c];
      for (const y of NB[h]) {
        if (y === tgt[c]) {
          done[c] = 1;
          if (check()) out.push(y);
          done[c] = 0;
        } else if (col[y] < 0) {
          col[y] = c; head[c] = y;
          if (check()) out.push(y);
          col[y] = -1; head[c] = h;
        }
      }
      return out;
    }

    const api = { nodes: 0, branches: 0, solutions: 0, first: null, overBudget: false };
    function emptyLeft() { for (let i = 0; i < N; i++) if (col[i] < 0) return true; return false; }

    function search(limit, budget) {
      if (++api.nodes > budget) { api.overBudget = true; return; }
      // look at the tightest colours first; a forced (or impossible) one ends the look straight away
      let bestC = -1, best = null;
      const tmp = [], order = [];
      for (let c = 0; c < K; c++) {
        if (done[c]) continue;
        let raw = 0;
        for (const y of NB[head[c]]) if (col[y] < 0 || y === tgt[c]) raw++;
        order.push(raw * 16 + c);
      }
      order.sort((a, b) => a - b);
      for (const o of order) {
        const c = o & 15;
        goodMoves(c, tmp);
        if (!tmp.length) return;   // stuck
        if (!best || tmp.length < best.length) { bestC = c; best = tmp.slice(); if (best.length === 1) break; }
      }
      if (bestC < 0) {
        if (emptyLeft()) return;
        api.solutions++;
        if (!api.first) api.first = Array.from(col, (v) => LETTERS[v]).join('');
        return;
      }
      if (best.length > 1) api.branches++;
      const h = head[bestC];
      for (const y of best) {
        if (y === tgt[bestC]) {
          done[bestC] = 1;
          search(limit, budget);
          done[bestC] = 0;
        } else {
          col[y] = bestC; head[bestC] = y;
          search(limit, budget);
          col[y] = -1; head[bestC] = h;
        }
        if (api.solutions >= limit || api.overBudget) return;
      }
    }

    // Logic only (2026-12-31): make only forced moves, from either end of any yarn (the one move that passes the
    // checks above), never choosing. true when that alone joins every pair and fills the board: then there is
    // always a sure next square for the player (and only one answer).
    api.logic = () => {
      if (!check()) return false;
      const tmp = [];
      for (let moved = true; moved;) {
        moved = false;
        for (let c = 0; c < K; c++) for (let side = 0; side < 2 && !done[c]; side++) {
          if (side) { const t = head[c]; head[c] = tgt[c]; tgt[c] = t; }
          goodMoves(c, tmp);
          if (!tmp.length) return false;
          if (tmp.length === 1) {
            const y = tmp[0];
            if (y === tgt[c]) done[c] = 1; else { col[y] = c; head[c] = y; }
            moved = true;
          }
        }
      }
      for (let c = 0; c < K; c++) if (!done[c]) return false;
      return !emptyLeft();
    };

    api.run = (limit = 2, budget = 40000) => {
      if (check()) search(limit, budget);
      return api;
    };
    return api;
  }

  // How many answers (stops at `limit`), the first one found, and how much choosing it needed.
  function solve(n, puzzle, limit = 2, budget = 40000) {
    const s = makeSolver(n, puzzle).run(limit, budget);
    return { solutions: s.solutions, solution: s.first, branches: s.branches, nodes: s.nodes, overBudget: s.overBudget };
  }

  // can it be solved by forced moves alone (no guessing)?
  const logicSolves = (n, puzzle) => makeSolver(n, puzzle).logic();

  /* ---------------- generator ---------------- */

  // does `path` touch itself anywhere (two squares side by side that aren't next in line)?
  function selfTouches(path, n) {
    const NB = neighbours(n), at = new Map();
    path.forEach((x, k) => at.set(x, k));
    for (let k = 0; k < path.length; k++)
      for (const y of NB[path[k]]) { const j = at.get(y); if (j !== undefined && Math.abs(j - k) > 1) return true; }
    return false;
  }

  /* Cover the whole board with random yarns, none touching itself:
     1. a random snake that visits every square (shuffled with "backbite" moves),
     2. cut into pieces wherever a piece would touch itself,
     3. then a random walk: yarn ends hop onto neighbouring yarns' ends, and two yarns join
        whenever their ends meet without touching themselves, until `want` yarns are left.
     Returns a list of paths (lists of squares) or null. */
  function snake(n, rand) {
    const NB = neighbours(n), N = n * n;
    let p = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) p.push(r * n + (r % 2 ? n - 1 - c : c));
    const pos = new Int16Array(N);
    for (let m = 0; m < N * 8; m++) {
      if (rand() < 0.5) p.reverse();
      const end = p[N - 1], nb = NB[end], x = nb[Math.floor(rand() * nb.length)];
      for (let k = 0; k < N; k++) pos[p[k]] = k;
      const i = pos[x];
      if (i >= N - 2) continue;
      p = p.slice(0, i + 1).concat(p.slice(i + 1).reverse());
    }
    return p;
  }
  // the longest straight stretch in one path
  function longestRun(P) {
    let run = 1, best = 1;
    for (let k = 1; k < P.length; k++) {
      run = k > 1 && P[k] - P[k - 1] === P[k - 1] - P[k - 2] ? run + 1 : 2;
      if (run > best) best = run;
    }
    return best;
  }
  function layPaths(n, rand, want, maxLen, maxRun = 99) {
    const N = n * n, NB = neighbours(n);
    const owner = new Int16Array(N);
    let paths = [], cur = [];
    const inCur = new Set();
    for (const x of snake(n, rand)) {
      let touch = false;
      for (const y of NB[x]) if (inCur.has(y) && y !== cur[cur.length - 1]) { touch = true; break; }
      if (touch) { paths.push(cur); cur = []; inCur.clear(); }
      cur.push(x); inCur.add(x);
    }
    paths.push(cur);
    paths.forEach((P, i) => { for (const x of P) owner[x] = i; });
    let count = paths.length;
    const joinAt = (A, B) => {           // A ends where B starts; may they join?
      if (A.length + B.length > maxLen) return null;
      const inB = new Set(B);
      for (let k = 0; k < A.length; k++) for (const z of NB[A[k]]) {
        if (inB.has(z) && !(k === A.length - 1 && z === B[0])) return null;
      }
      const J = A.concat(B);
      return longestRun(J) > maxRun ? null : J;
    };
    const shortest = () => paths.reduce((m, P) => (P ? Math.min(m, P.length) : m), 1e9);
    for (let it = 0; it < N * 160 && (count > want || shortest() < 3); it++) {
      const ai = Math.floor(rand() * paths.length), A = paths[ai];
      if (!A) continue;
      const last = rand() < 0.5, a = last ? A[A.length - 1] : A[0];
      const y = NB[a][Math.floor(rand() * NB[a].length)], bi = owner[y];
      if (bi === ai) continue;
      const B = paths[bi], yFirst = B[0] === y, yLast = B[B.length - 1] === y;
      if (!yFirst && !yLast) continue;
      const Aa = last ? A : A.slice().reverse();         // ...a
      const By = yFirst ? B : B.slice().reverse();      // y...
      const J = joinAt(Aa, By);
      if (J) {                                          // the two yarns become one
        paths[ai] = J; paths[bi] = null; count--;
        for (const x of J) owner[x] = ai;
        continue;
      }
      // otherwise the end square hops over to the other yarn (if that keeps both untangled)
      if (A.length < 2) continue;
      let ok = true;
      for (const z of NB[a]) if (z !== y && owner[z] === bi) { ok = false; break; }
      if (!ok || B.length + 1 > maxLen) continue;
      const B2 = [a].concat(By);
      if (longestRun(B2) > maxRun && longestRun(B2) > longestRun(By)) continue;
      Aa.pop();
      paths[ai] = Aa;
      paths[bi] = B2;
      owner[a] = bi;
    }
    paths = paths.filter(Boolean);
    if (paths.length > Math.min(MAX_COLOURS, want + 1) || paths.some((P) => P.length < 3)) return null;
    return paths;
  }

  // dullness: the longest straight run, and how much of the board is straight yarn
  function shapeStats(paths, n) {
    let longest = 0, straight = 0, inner = 0;
    for (const P of paths) {
      let run = 1;
      for (let k = 1; k < P.length; k++) {
        const d = P[k] - P[k - 1], same = k > 1 && d === P[k - 1] - P[k - 2];
        run = same ? run + 1 : 2;
        longest = Math.max(longest, run);
        if (k < P.length - 1) { inner++; if (P[k + 1] - P[k] === d) straight++; }
      }
    }
    return { longest, straightness: inner ? straight / inner : 0 };
  }

  // per size and difficulty: how many colours (fewer, longer yarns are harder)
  function plan(n, diff, rand) {
    const base = { easy: n + 1, medium: n, hard: n - 1 }[diff] - (n <= 6 ? 1 : 0);
    const want = Math.max(3, Math.min(MAX_COLOURS, base + Math.floor(rand() * 2)));
    return { want, maxLen: Math.ceil((n * n) / Math.max(3, want - 3)) + 2, maxRun: Math.max(4, Math.ceil(n * 0.6)), maxStraight: 0.62 };
  }

  /* How much thinking a board needs, from the solver's guesses (`branches`), by size.
     Measured on thousands of boards: small boards all fall out by pure logic, so there the
     difficulty comes from the plan (fewer, longer yarns). Boards past the Hard limit need too
     much trial and error to be fun, so they're thrown away. */
  const TIERS = { 5: [0, 0, 6], 6: [0, 1, 10], 7: [0, 3, 40], 8: [1, 6, 60], 9: [2, 12, 90], 10: [3, 20, 150] };
  function tierOf(n, branches) {
    const [e, m, h] = TIERS[Math.max(5, Math.min(10, n))];
    if (branches > h) return 'too-hard';
    return branches <= e ? 'easy' : branches <= m ? 'medium' : 'hard';
  }
  // is this board right for the wanted difficulty?
  function fits(n, diff, branches) {
    const t = tierOf(n, branches);
    if (t === 'too-hard') return false;
    if (n <= 6) return diff === 'hard' || (diff === 'medium' ? t !== 'hard' : t === 'easy');
    return t === diff;
  }

  function encode(paths, n, rand) {
    const order = paths.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const p = new Array(n * n).fill('.'), s = new Array(n * n);
    order.forEach((pi, c) => {
      const P = paths[pi], L = LETTERS[c];
      for (const x of P) s[x] = L;
      p[P[0]] = L; p[P[P.length - 1]] = L;
    });
    return { puzzle: p.join(''), solution: s.join('') };
  }

  /* One attempt at a board. Returns { puzzle, solution, branches, tier } or a reason it failed. */
  function attempt(n, diff, rand) {
    const P = plan(n, diff, rand);
    const paths = layPaths(n, rand, P.want, P.maxLen, P.maxRun);
    if (!paths) return { fail: 'lay' };
    if (paths.length > P.want + 1) return { fail: 'stuck' };
    if (paths.some((x) => selfTouches(x, n))) return { fail: 'touch' };
    const st = shapeStats(paths, n);
    if (st.longest > P.maxRun || st.straightness > P.maxStraight) return { fail: 'dull' };
    const { puzzle, solution } = encode(paths, n, rand);
    const r = solve(n, puzzle, 2, 6000);
    if (r.overBudget) return { fail: 'budget' };
    if (r.solutions !== 1) return { fail: 'many' };
    const tier = tierOf(n, r.branches);
    return { puzzle, solution, branches: r.branches, colours: paths.length, tier, ...st };
  }

  /* Keep trying until a board of the wanted tier turns up. Every board handed out must also fall out by forced moves
     alone (logicSolves, 2026-12-31: no guessing at any size). Big boards of the wanted tier can be rare, so after
     `ms` the first logic-only board of this size's plan (fewer, longer yarns for harder) is taken instead. */
  function generate(n, diff, seed, maxTries = 4000, ms = 1500) {
    const rand = rng(seed), t0 = Date.now();
    const stats = {};
    let spare = null;
    for (let t = 0; t < maxTries; t++) {
      const a = attempt(n, diff, rand);
      if (a.fail) { stats[a.fail] = (stats[a.fail] || 0) + 1; continue; }
      if (a.tier === 'too-hard' || !logicSolves(n, a.puzzle)) { stats.guess = (stats.guess || 0) + 1; continue; }
      a.tries = t + 1; a.stats = stats; a.n = n; a.diff = diff;
      if (fits(n, diff, a.branches)) return a;
      stats['tier-' + a.tier] = (stats['tier-' + a.tier] || 0) + 1;
      if (!spare && (diff === 'easy' || a.tier !== 'easy' || n >= 9)) spare = a;
      if (spare && Date.now() - t0 > ms) return spare;
    }
    return spare;
  }

  const api = { LETTERS, MAX_COLOURS, TIERS, rng, neighbours, solve, logicSolves, generate, attempt, plan, tierOf, fits, shapeStats, selfTouches, layPaths };
  root.YarnEngine = api;
})(typeof self !== 'undefined' ? self : this);
