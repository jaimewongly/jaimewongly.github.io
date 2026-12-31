// Masyu engine: the rules, a solver, and a generator that only makes puzzles with exactly one answer.
//
// The board is n x n cells. The loop runs through cell centres along "edges" between neighbouring cells.
// Beads: 1 = light bead (go straight through it, and turn in the cell just before or just after it)
//        2 = dark bead  (turn on it, and go straight through the next cell on both sides)
// Edge state: -1 unknown, 0 no line, 1 line.
(function () {
  "use strict";

  // ---------- the grid ----------
  const grids = {};
  // dirs: 0 up, 1 right, 2 down, 3 left
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  function grid(n) {
    if (grids[n]) return grids[n];
    const H = n * (n - 1), E = 2 * n * (n - 1);
    const cellEdge = [], cellNb = [], edgeCells = new Array(E);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const es = [-1, -1, -1, -1], nb = [-1, -1, -1, -1];
      if (r > 0) { es[0] = H + (r - 1) * n + c; nb[0] = (r - 1) * n + c; }
      if (c < n - 1) { es[1] = r * (n - 1) + c; nb[1] = r * n + c + 1; }
      if (r < n - 1) { es[2] = H + r * n + c; nb[2] = (r + 1) * n + c; }
      if (c > 0) { es[3] = r * (n - 1) + c - 1; nb[3] = r * n + c - 1; }
      cellEdge.push(es); cellNb.push(nb);
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) edgeCells[r * (n - 1) + c] = [r * n + c, r * n + c + 1];
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) edgeCells[H + r * n + c] = [r * n + c, (r + 1) * n + c];
    // the edge between two neighbouring cells, or -1
    const between = (a, b) => { const k = cellNb[a].indexOf(b); return k < 0 ? -1 : cellEdge[a][k]; };
    return (grids[n] = { n, N: n * n, E, H, cellEdge, cellNb, edgeCells, between });
  }

  // ---------- checking a finished drawing (used for the win, and by the solver at the end) ----------
  // Returns { ok, why, bad: [cells whose bead rule is broken], loose: [cells with a dead end or a fork] }
  function check(n, beads, edges) {
    const G = grid(n), deg = new Int8Array(G.N);
    let total = 0;
    for (let e = 0; e < G.E; e++) if (edges[e] === 1) { const [a, b] = G.edgeCells[e]; deg[a]++; deg[b]++; total++; }
    const loose = [];
    for (let i = 0; i < G.N; i++) if (deg[i] !== 0 && deg[i] !== 2) loose.push(i);
    const bad = beadBreaks(n, beads, edges, true);
    if (total === 0) return { ok: false, why: "empty", bad, loose };
    // one loop: walk from any used cell and count
    let start = -1; for (let i = 0; i < G.N; i++) if (deg[i]) { start = i; break; }
    let seen = 0, prev = -1, cur = start;
    if (!loose.length) {
      do {
        let next = -1;
        for (let d = 0; d < 4; d++) { const e = G.cellEdge[cur][d]; if (e >= 0 && edges[e] === 1 && G.cellNb[cur][d] !== prev) { next = G.cellNb[cur][d]; break; } }
        prev = cur; cur = next; seen++;
      } while (cur !== start && cur >= 0 && seen <= G.N);
    }
    const oneLoop = !loose.length && seen === total;
    const missed = []; for (let i = 0; i < G.N; i++) if (beads[i] && !deg[i]) missed.push(i);
    const ok = oneLoop && !bad.length && !missed.length;
    return { ok, why: ok ? "" : loose.length ? "loose" : !oneLoop ? "loops" : missed.length ? "missed" : "bead", bad, loose, missed };
  }

  // cells whose bead rule is surely broken by the lines drawn so far.
  // final = true treats every missing line as "no line" (the drawing is finished).
  function beadBreaks(n, beads, edges, final) {
    const G = grid(n), bad = [];
    const on = (e) => e >= 0 && edges[e] === 1;
    const off = (e) => e < 0 || edges[e] === 0 || (final && edges[e] !== 1);
    for (let i = 0; i < G.N; i++) {
      const b = beads[i]; if (!b) continue;
      const es = G.cellEdge[i], nb = G.cellNb[i];
      const cnt = es.filter(on).length;
      let broken = cnt > 2;
      if (b === 1) {
        if (cnt === 2 && !((on(es[0]) && on(es[2])) || (on(es[1]) && on(es[3])))) broken = true;   // it turned
        for (const [x, y] of [[1, 3], [0, 2]]) if (on(es[x]) && on(es[y])) {   // straight through: one side must turn
          const s1 = on(G.cellEdge[nb[x]][x]), s2 = on(G.cellEdge[nb[y]][y]);
          if (s1 && s2) broken = true;
        }
        if (final && cnt < 2) broken = true;
      } else {
        if ((on(es[0]) && on(es[2])) || (on(es[1]) && on(es[3]))) broken = true;   // went straight
        for (let d = 0; d < 4; d++) if (on(es[d])) {
          const j = nb[d], x = G.cellEdge[j][d];
          if (off(x)) broken = true;   // didn't go straight through the next cell
          const p1 = G.cellEdge[j][(d + 1) % 4], p2 = G.cellEdge[j][(d + 3) % 4];
          if (on(p1) || on(p2)) broken = true;
        }
        if (final && cnt < 2) broken = true;
      }
      if (broken) bad.push(i);
    }
    return bad;
  }

  // ---------- the solver ----------
  // propagate(): apply every simple rule until nothing changes. Returns false on a contradiction.
  function propagate(G, beads, st) {
    const { N, cellEdge: CE, cellNb: NB, edgeCells: EC } = G;
    let changed = true, ok = true;
    const set = (e, v) => {
      if (e < 0) { if (v === 1) ok = false; return; }
      if (st[e] === v) return;
      if (st[e] !== -1) { ok = false; return; }
      st[e] = v; changed = true;
    };
    const val = (e) => (e < 0 ? 0 : st[e]);
    const parent = new Int32Array(N), deg = new Int8Array(N);
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    let guard = 0;
    while (changed && ok && guard++ < 400) {
      changed = false;
      for (let i = 0; i < N && ok; i++) {
        const es = CE[i];
        let on = 0, unk = 0;
        for (let d = 0; d < 4; d++) { const v = val(es[d]); if (v === 1) on++; else if (v === -1) unk++; }
        if (on > 2) { ok = false; break; }
        const b = beads[i];
        if (on === 2) { for (let d = 0; d < 4; d++) if (val(es[d]) === -1) set(es[d], 0); }
        else if (b) {
          if (on + unk < 2) { ok = false; break; }
          if (on + unk === 2) for (let d = 0; d < 4; d++) if (val(es[d]) === -1) set(es[d], 1);
        } else if (on === 1) {
          if (unk === 0) { ok = false; break; }
          if (unk === 1) for (let d = 0; d < 4; d++) if (val(es[d]) === -1) set(es[d], 1);
        } else if (unk === 1) { for (let d = 0; d < 4; d++) if (val(es[d]) === -1) set(es[d], 0); }

        if (b === 1) {
          // straight through: one axis on, the other off
          for (const [x, y, p, q] of [[1, 3, 0, 2], [0, 2, 1, 3]]) {
            if (val(es[x]) === 1 || val(es[y]) === 1 || val(es[p]) === 0 || val(es[q]) === 0) {
              set(es[x], 1); set(es[y], 1); set(es[p], 0); set(es[q], 0);
              // and one of the two cells beside it must turn
              const fx = es[x] >= 0 ? CE[NB[i][x]][x] : -1, fy = es[y] >= 0 ? CE[NB[i][y]][y] : -1;
              if (val(fx) === 1) set(fy, 0);
              if (val(fy) === 1) set(fx, 0);
            }
          }
        } else if (b === 2) {
          for (const [x, y] of [[1, 3], [0, 2]]) {
            const vx = val(es[x]), vy = val(es[y]);
            if (vx === 1) set(es[y], 0); if (vy === 1) set(es[x], 0);
            if (vx === 0) set(es[y], 1); if (vy === 0) set(es[x], 1);
          }
          for (let d = 0; d < 4; d++) {
            const e = es[d]; if (e < 0) continue;
            const x = CE[NB[i][d]][d];
            if (val(x) === 0) set(e, 0);
            if (val(e) === 1) set(x, 1);
          }
        }
      }
      if (!ok) break;
      // no little loops: an edge that would close a loop is only allowed if it finishes the whole puzzle
      for (let i = 0; i < N; i++) { parent[i] = i; deg[i] = 0; }
      let total = 0, closed = -1;
      for (let e = 0; e < st.length; e++) if (st[e] === 1) {
        const [a, b] = EC[e]; deg[a]++; deg[b]++; total++;
        const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; else closed = a;
      }
      const compEdges = new Int32Array(N);
      for (let e = 0; e < st.length; e++) if (st[e] === 1) compEdges[find(EC[e][0])]++;
      if (closed >= 0) {
        // the loop has closed: it must be the whole answer, and every other line is out
        const r = find(closed);
        if (compEdges[r] !== total) { ok = false; break; }
        for (let k = 0; k < N; k++) if (beads[k] && (deg[k] === 0 || find(k) !== r)) { ok = false; break; }
        if (!ok) break;
        for (let e = 0; e < st.length; e++) if (st[e] === -1) set(e, 0);
        continue;
      }
      for (let e = 0; e < st.length; e++) {
        if (st[e] !== -1) continue;
        const [a, b] = EC[e];
        if (deg[a] !== 1 || deg[b] !== 1) continue;
        const r = find(a); if (r !== find(b)) continue;
        let finishes = compEdges[r] === total;
        if (finishes) for (let k = 0; k < N; k++) if (beads[k] && (deg[k] === 0 || find(k) !== r)) { finishes = false; break; }
        if (!finishes) set(e, 0);
      }
    }
    return ok;
  }

  // pick the next edge to guess: one at a loose end if there is one
  function pickEdge(G, st) {
    const { N, cellEdge: CE } = G;
    let best = -1, bestScore = -1;
    for (let i = 0; i < N; i++) {
      let on = 0, unk = 0, ue = -1;
      for (let d = 0; d < 4; d++) { const e = CE[i][d]; if (e < 0) continue; if (st[e] === 1) on++; else if (st[e] === -1) { unk++; ue = e; } }
      if (on === 1 && unk) { const s = 10 - unk; if (s > bestScore) { bestScore = s; best = ue; } }
    }
    if (best >= 0) return best;
    for (let e = 0; e < st.length; e++) if (st[e] === -1) return e;
    return -1;
  }

  // the finished state is a real answer (the propagation checks local rules; this checks the whole loop)
  function finished(n, beads, st) {
    const edges = Array.from(st, (v) => (v === 1 ? 1 : 0));
    return check(n, beads, edges).ok;
  }

  // count answers (stops at `limit`). opts.maxNodes caps the work.
  function solve(n, beads, limit = 2, opts = {}) {
    const G = grid(n);
    const st = new Int8Array(G.E).fill(-1);
    let count = 0, solution = null, nodes = 0, gaveUp = false;
    const solutions = [];
    const maxNodes = opts.maxNodes || 200000;
    function rec(s) {
      if (count >= limit || gaveUp) return;
      if (++nodes > maxNodes) { gaveUp = true; return; }
      if (!propagate(G, beads, s)) return;
      const e = pickEdge(G, s);
      if (e < 0) { if (finished(n, beads, s)) { count++; solutions.push(Array.from(s, (v) => (v === 1 ? 1 : 0))); if (!solution) solution = Array.from(s); } return; }
      for (const v of [1, 0]) { const t = s.slice(); t[e] = v; rec(t); if (count >= limit || gaveUp) return; }
    }
    rec(st);
    return { count, solution, solutions, nodes, gaveUp };
  }

  // can it be solved with simple logic? level 0: the rules alone; level 1: also "if I drew this line,
  // would something break?" one step ahead (what a person does when they try a line in their head).
  function logicSolves(n, beads, level) {
    const G = grid(n), st = new Int8Array(G.E).fill(-1);
    if (!propagate(G, beads, st)) return false;
    if (level >= 1) {
      let progress = true;
      while (progress) {
        progress = false;
        for (let e = 0; e < G.E; e++) {
          if (st[e] !== -1) continue;
          for (const v of [1, 0]) {
            const t = st.slice(); t[e] = v;
            if (!propagate(G, beads, t)) {
              st[e] = 1 - v;
              if (!propagate(G, beads, st)) return false;
              progress = true; break;
            }
          }
        }
      }
    }
    for (let e = 0; e < G.E; e++) if (st[e] === -1) return false;
    return finished(n, beads, st);
  }

  // ---------- making puzzles ----------
  function rng(seed) {   // mulberry32: the same seed always makes the same puzzle (for the daily puzzle)
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // A random loop: grow a blob of the little squares between cell centres; its outline is the loop.
  function randomLoop(n, R) {
    const G = grid(n), m = n - 1, inR = new Uint8Array(m * m);
    const fin = (fr, fc) => fr >= 0 && fc >= 0 && fr < m && fc < m && inR[fr * m + fc] === 1;
    const edgesOf = () => {
      const ed = new Int8Array(G.E);
      for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) ed[r * (n - 1) + c] = fin(r - 1, c) !== fin(r, c) ? 1 : 0;
      for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) ed[G.H + r * n + c] = fin(r, c - 1) !== fin(r, c) ? 1 : 0;
      return ed;
    };
    // a blob is fine if its outline is one simple loop (no pinched corners, no holes)
    const simple = () => {
      for (let r = 0; r <= m; r++) for (let c = 0; c <= m; c++) {   // every corner point: no diagonal-only touch
        const a = fin(r - 1, c - 1), b = fin(r - 1, c), d = fin(r, c - 1), e = fin(r, c);
        if ((a && e && !b && !d) || (b && d && !a && !e)) return false;
      }
      // no holes: every outside square reaches the border
      const seen = new Uint8Array(m * m), stack = [];
      for (let i = 0; i < m; i++) for (const [fr, fc] of [[0, i], [m - 1, i], [i, 0], [i, m - 1]]) {
        const k = fr * m + fc; if (!inR[k] && !seen[k]) { seen[k] = 1; stack.push(k); }
      }
      while (stack.length) {
        const k = stack.pop(), fr = (k / m) | 0, fc = k % m;
        for (let d = 0; d < 4; d++) {
          const r2 = fr + DR[d], c2 = fc + DC[d]; if (r2 < 0 || c2 < 0 || r2 >= m || c2 >= m) continue;
          const k2 = r2 * m + c2; if (!inR[k2] && !seen[k2]) { seen[k2] = 1; stack.push(k2); }
        }
      }
      for (let k = 0; k < m * m; k++) if (!inR[k] && !seen[k]) return false;
      return true;
    };
    const target = Math.round(m * m * (0.42 + R() * 0.16));
    inR[Math.floor(R() * m * m)] = 1;
    let size = 1, tries = 0;
    while (size < target && tries++ < m * m * 40) {
      const cand = [];
      for (let k = 0; k < m * m; k++) if (!inR[k]) {
        const fr = (k / m) | 0, fc = k % m;
        let nbs = 0; for (let d = 0; d < 4; d++) if (fin(fr + DR[d], fc + DC[d])) nbs++;
        if (nbs) cand.push([k, nbs]);
      }
      if (!cand.length) break;
      // prefer squares that only touch the blob on one side: long arms make a twisty loop
      let tot = 0; for (const c of cand) { c[2] = 1 / (c[1] * c[1] * c[1]); tot += c[2]; }
      let x = R() * tot, pick = cand[0][0];
      for (const c of cand) { x -= c[2]; if (x <= 0) { pick = c[0]; break; } }
      inR[pick] = 1;
      if (simple()) size++; else inR[pick] = 0;
    }
    return edgesOf();
  }

  // every bead the loop allows at each cell
  function beadSpots(n, loop) {
    const G = grid(n), { cellEdge: CE, cellNb: NB } = G;
    const dirs = (i) => { const r = []; for (let d = 0; d < 4; d++) { const e = CE[i][d]; if (e >= 0 && loop[e]) r.push(d); } return r; };
    const straight = (ds) => ds.length === 2 && (ds[0] + 2) % 4 === ds[1];
    const spots = [];
    for (let i = 0; i < G.N; i++) {
      const ds = dirs(i); if (ds.length !== 2) continue;
      if (straight(ds)) {
        if (ds.some((d) => !straight(dirs(NB[i][d])))) spots.push([i, 1]);
      } else if (ds.every((d) => { const j = NB[i][d], e = CE[j][d]; return e >= 0 && loop[e] === 1; })) spots.push([i, 2]);
    }
    return spots;
  }

  const LEVELS = {
    // logic: how clever the solving must be; extra: share of the removable beads put back to make it gentler
    easy: { logic: 0, extra: 0.3 },
    // (2026-12-31, no guessing: every level is solved by the rules alone, never "what if I drew this line";
    // Medium and Hard are harder by having fewer beads. Before, most Medium/Hard boards needed what-if steps.)
    medium: { logic: 0, extra: 0.12 },
    hard: { logic: 0, extra: 0 },
  };

  // make one puzzle. Returns { n, beads, solution } or null if this loop didn't work out.
  function attempt(n, level, R) {
    const L = LEVELS[level], G = grid(n);
    // Start from a random loop with every bead it allows. If another loop also fits those beads,
    // switch to that other loop: it fits every bead so far and allows new ones that the first loop
    // breaks, so the bead set only grows. Stop when the answer is unique (or nothing new appears).
    let loop = randomLoop(n, R), spots, beads;
    for (let round = 0; ; round++) {
      spots = beadSpots(n, loop);
      beads = new Int8Array(G.N);
      for (const [i, t] of spots) beads[i] = t;
      const s = solve(n, beads, 2, { maxNodes: 30000 });
      if (s.gaveUp || round > 20) return null;
      if (s.count === 1) break;
      const alt = s.solutions.find((x) => x.some((v, e) => v !== loop[e]));
      if (!alt || beadSpots(n, alt).length === spots.length) return null;
      loop = alt;
    }
    const good = (b) => { if (L.logic < 2) return logicSolves(n, b, L.logic); const s = solve(n, b, 2, { maxNodes: 4000 }); return !s.gaveUp && s.count === 1; };
    if (!good(beads)) return null;
    // take beads away while it stays solvable the right way
    const removed = [];
    for (const [i] of shuffle(spots.slice(), R)) {
      const t = beads[i]; beads[i] = 0;
      if (good(beads)) removed.push([i, t]); else beads[i] = t;
    }
    // gentler levels: put some back (more beads never adds answers)
    for (const [i, t] of shuffle(removed, R).slice(0, Math.round(removed.length * L.extra))) beads[i] = t;
    let count = 0; for (let i = 0; i < G.N; i++) if (beads[i]) count++;
    if (count < 3) return null;
    const check1 = solve(n, beads, 2, { maxNodes: 20000 });
    if (check1.gaveUp || check1.count !== 1) return null;
    return { n, level, beads: Array.from(beads), solution: Array.from(loop) };
  }

  function generate(n, level, seed) {
    const R = rng(seed == null ? (Math.random() * 2 ** 32) >>> 0 : seed);
    for (let k = 0; k < 200; k++) { const p = attempt(n, level, R); if (p) return p; }
    return null;
  }

  (typeof self !== "undefined" ? self : globalThis).MASYU = { grid, check, beadBreaks, solve, logicSolves, generate, rng, LEVELS, randomLoop, beadSpots };
})();
