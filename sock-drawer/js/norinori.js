// Norinori engine: solver, grader and generator. Runs in the page, in a Web Worker and in Node.
// Rules: every region has exactly 2 shaded cells; every shaded cell touches exactly one other
// shaded cell side by side (so they pair into dominoes); pairs never touch side by side.
(function (root) {
  const U = 0, S = 1, E = 2; // unknown, shaded (sock), empty (dot)

  function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // A puzzle: { n, reg: Int16Array(n*n) region ids 0..R-1 }
  function prep(p) {
    const n = p.n, N = n * n, nb = [], R = Math.max(...p.reg) + 1, cellsOf = Array.from({ length: R }, () => []);
    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / n), c = i % n, a = [];
      if (r > 0) a.push(i - n); if (r < n - 1) a.push(i + n); if (c > 0) a.push(i - 1); if (c < n - 1) a.push(i + 1);
      nb.push(a); cellsOf[p.reg[i]].push(i);
    }
    return { n, N, nb, R, reg: p.reg, cellsOf };
  }

  // ---------- single deductions (used for grading and for hints) ----------
  // Each returns {sets:[[cell,val],...], why, focus:[cells]} or null. `bad` means a contradiction.
  function contradiction(G, st) {
    for (let r = 0; r < G.R; r++) {
      let sh = 0, un = 0;
      for (const i of G.cellsOf[r]) { if (st[i] === S) sh++; else if (st[i] === U) un++; }
      if (sh > 2 || sh + un < 2) return { why: sh > 2 ? "drawer-over" : "drawer-short", focus: G.cellsOf[r] };
    }
    for (let i = 0; i < G.N; i++) if (st[i] === S) {
      let sh = 0, un = 0;
      for (const j of G.nb[i]) { if (st[j] === S) sh++; else if (st[j] === U) un++; }
      if (sh > 1) return { why: "mixed", focus: [i, ...G.nb[i].filter(j => st[j] === S)] };
      if (sh === 0 && un === 0) return { why: "alone", focus: [i] };
    }
    return null;
  }

  function easyStep(G, st) {
    for (let r = 0; r < G.R; r++) {
      let sh = 0; const un = [];
      for (const i of G.cellsOf[r]) { if (st[i] === S) sh++; else if (st[i] === U) un.push(i); }
      if (!un.length) continue;
      if (sh === 2) return { sets: un.map(i => [i, E]), why: "drawer-full", focus: G.cellsOf[r] };
      if (sh + un.length === 2) return { sets: un.map(i => [i, S]), why: "drawer-needs", focus: G.cellsOf[r] };
    }
    for (let i = 0; i < G.N; i++) if (st[i] === S) {
      const shN = G.nb[i].filter(j => st[j] === S), unN = G.nb[i].filter(j => st[j] === U);
      if (shN.length === 1) {
        const j = shN[0], around = [...new Set([...unN, ...G.nb[j].filter(k => st[k] === U)])];
        if (around.length) return { sets: around.map(k => [k, E]), why: "pair-done", focus: [i, j] };
      }
      if (shN.length === 0 && unN.length === 1) return { sets: [[unN[0], S]], why: "only-partner", focus: [i] };
    }
    for (let i = 0; i < G.N; i++) if (st[i] === U) {
      const shN = G.nb[i].filter(j => st[j] === S);
      if (shN.length >= 2) return { sets: [[i, E]], why: "between", focus: [i, ...shN] };
      if (G.nb[i].every(j => st[j] === E)) return { sets: [[i, E]], why: "no-room", focus: [i] };
    }
    return null;
  }

  // Can these `pick` cells be the region's remaining socks? A quick local check.
  function placementOk(G, st, r, pick) {
    const tmp = st.slice();
    for (const i of G.cellsOf[r]) if (tmp[i] === U) tmp[i] = E;
    for (const i of pick) tmp[i] = S;
    const touched = new Set();
    for (const i of G.cellsOf[r]) if (tmp[i] === S) { touched.add(i); G.nb[i].forEach(j => { if (tmp[j] === S) touched.add(j); }); }
    for (const i of touched) {
      let sh = 0, un = 0;
      for (const j of G.nb[i]) { if (tmp[j] === S) sh++; else if (tmp[j] === U) un++; }
      if (sh > 1 || (sh === 0 && un === 0)) return false;
      // a cell paired up inside this region must not touch another sock
    }
    // two picked cells can't both be unpaired with each other's only partner taken... covered above
    return true;
  }
  function mediumStep(G, st) {
    for (let r = 0; r < G.R; r++) {
      let sh = 0; const un = [];
      for (const i of G.cellsOf[r]) { if (st[i] === S) sh++; else if (st[i] === U) un.push(i); }
      const k = 2 - sh;
      if (k <= 0 || un.length <= k || un.length > 24) continue;
      const ways = [];
      if (k === 1) un.forEach(a => { if (placementOk(G, st, r, [a])) ways.push([a]); });
      else for (let x = 0; x < un.length; x++) for (let y = x + 1; y < un.length; y++) if (placementOk(G, st, r, [un[x], un[y]])) ways.push([un[x], un[y]]);
      if (!ways.length) return { bad: true, why: "drawer-short", focus: G.cellsOf[r] };
      const count = new Map(); ways.forEach(w => w.forEach(i => count.set(i, (count.get(i) || 0) + 1)));
      const sets = [];
      un.forEach(i => { const c = count.get(i) || 0; if (c === ways.length) sets.push([i, S]); else if (c === 0) sets.push([i, E]); });
      if (sets.length) return { sets, why: "drawer-only-ways", focus: G.cellsOf[r] };
      // cells outside the region that every placement rules out (they'd touch a finished pair)
      const outside = new Map();
      ways.forEach(w => {
        const tmp = st.slice(); w.forEach(i => tmp[i] = S);
        const gone = new Set();
        w.forEach(i => { const p = G.nb[i].filter(j => tmp[j] === S); if (p.length === 1) { [i, p[0]].forEach(q => G.nb[q].forEach(z => { if (tmp[z] === U && G.reg[z] !== r) gone.add(z); })); } });
        gone.forEach(z => outside.set(z, (outside.get(z) || 0) + 1));
      });
      const os = []; outside.forEach((c, z) => { if (c === ways.length) os.push([z, E]); });
      if (os.length) return { sets: os, why: "drawer-only-ways", focus: G.cellsOf[r] };
    }
    return null;
  }

  function apply(st, d) { d.sets.forEach(([i, v]) => st[i] = v); }
  function runRules(G, st, level, limit = 100000) {
    // level 0 easy, 1 medium; returns false on contradiction
    for (let k = 0; k < limit; k++) {
      if (contradiction(G, st)) return false;
      let d = easyStep(G, st);
      if (!d && level >= 1) { d = mediumStep(G, st); if (d && d.bad) return false; }
      if (!d) return true;
      apply(st, d);
    }
    return true;
  }
  function trialStep(G, st) {
    for (let i = 0; i < G.N; i++) if (st[i] === U) {
      for (const v of [S, E]) {
        const t = st.slice(); t[i] = v;
        if (!runRules(G, t, 1)) return { sets: [[i, v === S ? E : S]], why: v === S ? "trial-not-sock" : "trial-sock", focus: [i] };
      }
    }
    return null;
  }
  const solved = (st) => st.indexOf(U) < 0;

  // Score: 0 = basic rules only, 1 = needs drawer-counting, 2+k = needs k "what if" trials; -1 = needs real guessing.
  function score(p) {
    const G = prep(p), st = new Int8Array(G.N);
    runRules(G, st, 0); if (solved(st)) return contradiction(G, st) ? -1 : 0;
    runRules(G, st, 1); if (solved(st)) return contradiction(G, st) ? -1 : 1;
    for (let k = 1; k < 400; k++) {
      const d = trialStep(G, st); if (!d) return -1; apply(st, d);
      runRules(G, st, 1); if (solved(st)) return contradiction(G, st) ? -1 : 1 + k;
    }
    return -1;
  }

  // Count solutions up to `max` (search with easy propagation).
  let LVL = 0;
  function countSolutions(p, max = 2) {
    const G = prep(p); let found = 0, sol = null; const sols = [];
    function dfs(st) {
      if (found >= max) return;
      if (!runRules(G, st, LVL)) return;
      if (solved(st)) { if (!contradiction(G, st)) { found++; if (!sol) sol = st.slice(); sols.push(st.slice()); } return; }
      // branch on an unknown cell in the region with the fewest unknowns
      let best = -1, bc = 1e9;
      for (let r = 0; r < G.R; r++) { let u = 0; for (const i of G.cellsOf[r]) if (st[i] === U) u++; if (u && u < bc) { bc = u; best = r; } }
      const i = G.cellsOf[best].find(c => st[c] === U);
      const a = st.slice(); a[i] = S; dfs(a);
      const b = st.slice(); b[i] = E; dfs(b);
    }
    dfs(new Int8Array(G.N));
    return { count: found, sol, sols };
  }

  // ---------- generator ----------
  function nbrOf(n, i) { const r = Math.floor(i / n), c = i % n, a = []; if (r > 0) a.push(i - n); if (r < n - 1) a.push(i + n); if (c > 0) a.push(i - 1); if (c < n - 1) a.push(i + 1); return a; }
  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Pack non-touching dominoes as densely as a few greedy tries allow.
  function pack(n, rnd) {
    const N = n * n, cand = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (c < n - 1) cand.push([r * n + c, r * n + c + 1]); if (r < n - 1) cand.push([r * n + c, (r + 1) * n + c]); }
    let best = null;
    for (let t = 0; t < 30; t++) {
      shuffle(cand, rnd);
      const sh = new Int8Array(N), doms = [];
      for (const [a, b] of cand) {
        if (sh[a] || sh[b]) continue;
        if (nbrOf(n, a).some(x => x !== b && sh[x]) || nbrOf(n, b).some(x => x !== a && sh[x])) continue;
        sh[a] = sh[b] = 1; doms.push([a, b]);
      }
      if (!best || doms.length > best.doms.length) best = { sh, doms };
    }
    return best;
  }

  function regionConnected(n, reg, r, skip) {
    const cells = []; for (let i = 0; i < reg.length; i++) if (reg[i] === r && i !== skip) cells.push(i);
    if (!cells.length) return false;
    const seen = new Set([cells[0]]), q = [cells[0]];
    while (q.length) { const x = q.pop(); for (const y of nbrOf(n, x)) if (y !== skip && reg[y] === r && !seen.has(y)) { seen.add(y); q.push(y); } }
    return seen.size === cells.length;
  }

  function makeLayout(n, rnd) {
    const N = n * n, { sh, doms } = pack(n, rnd);
    const reg = new Int16Array(N).fill(-1);
    doms.forEach(([a, b], k) => { reg[a] = k; reg[b] = k; });
    const size = doms.map(() => 2);
    let left = N - doms.length * 2;
    while (left > 0) {
      const front = [];
      for (let i = 0; i < N; i++) if (reg[i] < 0) { const rs = nbrOf(n, i).filter(j => reg[j] >= 0).map(j => reg[j]); if (rs.length) front.push([i, rs]); }
      const [i, rs] = front[Math.floor(rnd() * front.length)];
      rs.sort((x, y) => size[x] - size[y] + (rnd() - 0.5) * 3);
      reg[i] = rs[0]; size[rs[0]]++; left--;
    }
    // some pairs straddle two drawers: swap one sock of each of two neighbouring pairs' drawers
    for (let t = 0; t < doms.length; t++) {
      if (rnd() < 0.6) continue;
      const [a1, a2] = doms[Math.floor(rnd() * doms.length)], A = reg[a1];
      if (reg[a2] !== A) continue;
      for (const [b1, b2] of shuffle(doms.slice(), rnd)) {
        const B = reg[b1]; if (B === A || reg[b2] !== B) continue;
        reg[a2] = B; reg[b1] = A;
        if (regionConnected(n, reg, A, -1) && regionConnected(n, reg, B, -1)) break;
        reg[a2] = A; reg[b1] = B;
      }
    }
    return { n, reg: Array.from(reg), sol: Array.from(sh) };
  }

  // Break every other solution: take a cell that is a sock only in the other solution and move it
  // into a neighbouring drawer. The other solution then has a drawer with one sock; ours is untouched.
  function makeUnique(L, rnd, steps) {
    const n = L.n, reg = L.reg;
    for (let k = 0; k < steps; k++) {
      const res = countSolutions(L, 2);
      if (res.count === 1) return true;
      const other = res.sols.find(s => s.some((v, i) => (v === S) !== (L.sol[i] === 1)));
      const xs = shuffle([...other.keys()].filter(i => other[i] === S && !L.sol[i]), rnd);
      let moved = false;
      for (const x of xs) {
        const from = reg[x];
        // shortest path of empty (in our solution) cells from x to the drawer's edge
        const prev = new Map([[x, -1]]), q = [x]; let end = -1, to = -1;
        while (q.length && end < 0) {
          const a = q.shift();
          const f = shuffle(nbrOf(n, a).filter(b => reg[b] !== from), rnd);
          if (f.length) { end = a; to = reg[f[0]]; break; }
          for (const b of nbrOf(n, a)) if (reg[b] === from && !L.sol[b] && !prev.has(b)) { prev.set(b, a); q.push(b); }
        }
        if (end < 0) continue;
        const path = new Set(); for (let a = end; a !== -1; a = prev.get(a)) path.add(a);
        const socks = []; for (let i = 0; i < reg.length; i++) if (reg[i] === from && L.sol[i]) socks.push(i);
        const keep = new Set([socks[0]]), q2 = [socks[0]];
        while (q2.length) { const a = q2.pop(); for (const b of nbrOf(n, a)) if (!path.has(b) && reg[b] === from && !keep.has(b)) { keep.add(b); q2.push(b); } }
        if (!keep.has(socks[1])) continue;
        for (let i = 0; i < reg.length; i++) if (reg[i] === from && !keep.has(i)) reg[i] = to;
        moved = true; break;
      }
      if (!moved) return false;
    }
    return countSolutions(L, 2).count === 1;
  }

  // Tiers by board size, from the number of "what if" trials a solver needs (see score()).
  const TIERS = { 6: [1, 5], 7: [2, 8], 8: [3, 11], 10: [6, 18] };
  function tierFor(n, sc) { const [a, b] = TIERS[n] || TIERS[8]; return sc < 0 ? -1 : sc <= a ? 0 : sc <= b ? 1 : 2; }

  // Make a unique puzzle of the wanted tier (0 gentle, 1 tricky, 2 tough). Deterministic for a seed
  // (it counts attempts, not time), so a daily seed gives everyone the same puzzle.
  const TRIES = { 6: 400, 7: 300, 8: 160, 10: 40 };
  function generate(n, want, seed, tries = TRIES[n] || 100) {
    const rnd = mulberry(seed);
    let best = null, bestGap = 9;
    for (let k = 0; k < tries || !best; k++) {
      const L = makeLayout(n, rnd);
      if (!makeUnique(L, rnd, n * n)) continue;
      const sc = score(L), tier = tierFor(n, sc);
      if (tier < 0) continue;
      const P = Object.assign(L, { score: sc, tier, seed });
      if (tier === want) return P;
      if (Math.abs(tier - want) < bestGap) { best = P; bestGap = Math.abs(tier - want); }
    }
    return best;
  }

  const pack36 = (P) => ({ n: P.n, r: P.reg.map(x => x.toString(36)).join(""), s: P.sol.join(""), sc: P.score, t: P.tier });
  const unpack36 = (o) => ({ n: o.n, reg: [...o.r].map(ch => parseInt(ch, 36)), sol: [...o.s].map(Number), score: o.sc, tier: o.t });

  // Next hint for a player's board: a wrong cell first, else the simplest deduction.
  function hint(p, playerSt) {
    const G = prep(p), st = Int8Array.from(playerSt);
    for (let i = 0; i < G.N; i++) {
      if (st[i] === S && p.sol[i] !== 1) return { wrong: i, why: "wrong-sock", focus: [i] };
      if (st[i] === E && p.sol[i] === 1) return { wrong: i, why: "wrong-dot", focus: [i] };
    }
    let d = easyStep(G, st) || mediumStep(G, st);
    if (d && !d.bad) return d;
    d = trialStep(G, st);
    if (d) return d;
    const i = st.findIndex((v, k) => v === U);
    return i < 0 ? null : { sets: [[i, p.sol[i] ? S : E]], why: "peek", focus: [i] };
  }

  const api = { U, S, E, mulberry, prep, score, tierFor, pack36, unpack36, easyStep, countSolutions, makeLayout, makeUnique, generate, hint, contradiction };
  root.NORI = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
