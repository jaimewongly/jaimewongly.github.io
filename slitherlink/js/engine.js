// Slitherlink engine: board shape, a logic solver, a solution counter and a puzzle maker.
// Works on the page and in the worker (attaches to self.SLINK). No drawing here.
(function (root) {
  "use strict";

  // ---------- board shape for an n x n puzzle ----------
  // dots: (n+1) x (n+1), id = r*(n+1)+c
  // edges: horizontal h(r,c) = r*n+c (r 0..n, c 0..n-1), then vertical v(r,c) = H + r*(n+1)+c (r 0..n-1, c 0..n)
  const topoCache = {};
  function topo(n) {
    if (topoCache[n]) return topoCache[n];
    const D = n + 1, H = (n + 1) * n, E = H + n * (n + 1), V = D * D;
    const ends = [], vEdges = Array.from({ length: V }, () => []), cEdges = [], eCells = [];
    for (let e = 0; e < E; e++) eCells.push([]);
    for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) { const e = r * n + c; ends[e] = [r * D + c, r * D + c + 1]; }
    for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) { const e = H + r * D + c; ends[e] = [r * D + c, (r + 1) * D + c]; }
    for (let e = 0; e < E; e++) { vEdges[ends[e][0]].push(e); vEdges[ends[e][1]].push(e); }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const k = r * n + c, es = [r * n + c, (r + 1) * n + c, H + r * D + c, H + r * D + c + 1];
      cEdges.push(es); es.forEach(e => eCells[e].push(k));
    }
    return (topoCache[n] = { n, D, H, E, V, ends, vEdges, cEdges, eCells });
  }

  // ---------- seeded random ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ---------- union-find over dots ----------
  function find(p, x) { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }

  // clues: Int8Array(n*n), -1 = no number. st: Int8Array(E), -1 unknown, 0 no line, 1 line.
  function cluesMet(T, clues, st) {
    for (let k = 0; k < clues.length; k++) {
      if (clues[k] < 0) continue;
      let on = 0; for (const e of T.cEdges[k]) if (st[e] === 1) on++;
      if (on !== clues[k]) return false;
    }
    return true;
  }

  // Deductions anyone can make: number counts, two lines per dot, and no small closed loops.
  // Changes st in place. Returns false if the position is impossible. `rounds` stops early (a quick look ahead).
  function propagate(T, clues, st, rounds = Infinity) {
    const { E, V, ends, vEdges, cEdges } = T;
    let changed = true;
    const par = new Int32Array(V), ecount = new Int32Array(V);
    while (changed && rounds-- > 0) {
      changed = false;
      // numbers
      for (let k = 0; k < clues.length; k++) {
        const q = clues[k]; if (q < 0) continue;
        let on = 0, un = 0; for (const e of cEdges[k]) { if (st[e] === 1) on++; else if (st[e] < 0) un++; }
        if (on > q || on + un < q) return false;
        if (un && on === q) { for (const e of cEdges[k]) if (st[e] < 0) st[e] = 0; changed = true; }
        else if (un && on + un === q) { for (const e of cEdges[k]) if (st[e] < 0) st[e] = 1; changed = true; }
      }
      // dots: none or two lines
      for (let v = 0; v < V; v++) {
        let on = 0, un = 0, ue = -1; for (const e of vEdges[v]) { if (st[e] === 1) on++; else if (st[e] < 0) { un++; ue = e; } }
        if (on > 2 || (on === 1 && un === 0)) return false;
        if (!un) continue;
        if (on === 2) { for (const e of vEdges[v]) if (st[e] < 0) st[e] = 0; changed = true; }
        else if (on === 1 && un === 1) { st[ue] = 1; changed = true; }
        else if (on === 0 && un === 1) { st[ue] = 0; changed = true; }
      }
      if (changed) continue;
      // one loop only
      for (let v = 0; v < V; v++) { par[v] = v; ecount[v] = 0; }
      let total = 0, cycleRoot = -1;
      for (let e = 0; e < E; e++) if (st[e] === 1) {
        total++;
        const a = find(par, ends[e][0]), b = find(par, ends[e][1]);
        if (a === b) cycleRoot = a; else par[a] = b;
      }
      for (let e = 0; e < E; e++) if (st[e] === 1) ecount[find(par, ends[e][0])]++;
      if (cycleRoot >= 0) {
        // a closed loop exists: it must be the whole answer
        const r = find(par, cycleRoot);
        if (ecount[r] !== total) return false;
        for (let e = 0; e < E; e++) if (st[e] < 0) st[e] = 0;
        return cluesMet(T, clues, st);
      }
      for (let e = 0; e < E; e++) {
        if (st[e] >= 0) continue;
        const a = find(par, ends[e][0]), b = find(par, ends[e][1]);
        if (a !== b) continue;
        // this line would close a loop: only fine if that loop uses every line and meets every number
        let ok = ecount[a] === total;
        if (ok) { st[e] = 1; const sv = []; for (let f = 0; f < E; f++) if (st[f] < 0) { sv.push(f); st[f] = 0; } ok = cluesMet(T, clues, st); sv.forEach(f => st[f] = -1); st[e] = -1; }
        if (!ok) { st[e] = 0; changed = true; }
      }
    }
    return true;
  }

  function isValidLoop(T, clues, st) {
    const { E, V, ends, vEdges } = T;
    for (let v = 0; v < V; v++) { let on = 0; for (const e of vEdges[v]) if (st[e] === 1) on++; if (on !== 0 && on !== 2) return false; }
    if (!cluesMet(T, clues, st)) return false;
    const par = new Int32Array(V); for (let v = 0; v < V; v++) par[v] = v;
    let total = 0, first = -1;
    for (let e = 0; e < E; e++) if (st[e] === 1) { total++; if (first < 0) first = ends[e][0]; const a = find(par, ends[e][0]), b = find(par, ends[e][1]); if (a !== b) par[a] = b; }
    if (!total) return false;
    const r = find(par, first);
    for (let e = 0; e < E; e++) if (st[e] === 1 && find(par, ends[e][0]) !== r) return false;
    return true;
  }

  const unknowns = st => { let u = 0; for (let i = 0; i < st.length; i++) if (st[i] < 0) u++; return u; };

  // level 1: plain deductions. level 2: also a quick look ahead, the way a person spots a pattern: "if this were a
  // line (or not), a number or dot right beside it breaks within two quick steps". (2026-12-31, no guessing: the
  // look ahead used to run the whole board to a contradiction, which is trial and error; now it is kept short.)
  const PEEK = 2;
  function solve(clues, n, level = 2, start) {
    const T = topo(n), st = start ? Int8Array.from(start) : new Int8Array(T.E).fill(-1);
    if (!propagate(T, clues, st)) return { solved: false, st, bad: true };
    if (level >= 2) {
      let progress = true;
      while (progress && unknowns(st)) {
        progress = false;
        for (let e = 0; e < T.E; e++) {
          if (st[e] >= 0) continue;
          for (const val of [1, 0]) {
            const t = Int8Array.from(st); t[e] = val;
            if (!propagate(T, clues, t, PEEK)) {
              st[e] = 1 - val;
              if (!propagate(T, clues, st)) return { solved: false, st, bad: true };
              progress = true; break;
            }
          }
        }
      }
    }
    return { solved: !unknowns(st) && isValidLoop(T, clues, st), st };
  }

  // how many answers (stops at limit)
  function countSolutions(clues, n, limit = 2) {
    const T = topo(n);
    let found = 0;
    const go = st => {
      if (found >= limit) return;
      if (!propagate(T, clues, st)) return;
      let pick = -1;
      for (let v = 0; v < T.V && pick < 0; v++) {
        let on = 0, ue = -1; for (const e of T.vEdges[v]) { if (st[e] === 1) on++; else if (st[e] < 0) ue = e; }
        if (on === 1 && ue >= 0) pick = ue;
      }
      if (pick < 0) for (let e = 0; e < T.E; e++) if (st[e] < 0) { pick = e; break; }
      if (pick < 0) { if (isValidLoop(T, clues, st)) found++; return; }
      for (const val of [1, 0]) { const t = Int8Array.from(st); t[pick] = val; go(t); }
    };
    go(new Int8Array(T.E).fill(-1));
    return found;
  }

  // ---------- making a loop: grow one blob of squares with no holes; its edge is the loop ----------
  function makeLoop(n, R) {
    const T = topo(n), N = n * n, inside = new Uint8Array(N);
    const at = (r, c) => (r < 0 || c < 0 || r >= n || c >= n) ? 0 : inside[r * n + c];
    const pinch = (r, c) => { // any inner dot round square (r,c) touched corner to corner?
      for (const [dr, dc] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
        const vr = r + dr, vc = c + dc; if (vr <= 0 || vc <= 0 || vr >= n || vc >= n) continue;
        const a = at(vr - 1, vc - 1), b = at(vr - 1, vc), cc = at(vr, vc - 1), d = at(vr, vc);
        if (a === d && b === cc && a !== b) return true;
      }
      return false;
    };
    const outsideOpen = () => { // every outside square reaches the edge of the board
      const seen = new Uint8Array(N), q = [];
      for (let k = 0; k < N; k++) { const r = (k / n) | 0, c = k % n; if (!inside[k] && (r === 0 || c === 0 || r === n - 1 || c === n - 1)) { seen[k] = 1; q.push(k); } }
      while (q.length) { const k = q.pop(), r = (k / n) | 0, c = k % n;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue; const j = rr * n + cc; if (!inside[j] && !seen[j]) { seen[j] = 1; q.push(j); } } }
      for (let k = 0; k < N; k++) if (!inside[k] && !seen[k]) return false;
      return true;
    };
    inside[Math.floor(R() * N)] = 1;
    let count = 1;
    const target = Math.round(N * (0.42 + R() * 0.16));
    let fails = 0;
    while (count < target && fails < N * 40) {
      const cand = [];
      for (let k = 0; k < N; k++) if (!inside[k]) { const r = (k / n) | 0, c = k % n; if (at(r - 1, c) || at(r + 1, c) || at(r, c - 1) || at(r, c + 1)) cand.push(k); }
      if (!cand.length) break;
      const k = cand[Math.floor(R() * cand.length)], r = (k / n) | 0, c = k % n;
      // prefer wiggly shapes: squares with few inside neighbours are kept more often
      const nb = at(r - 1, c) + at(r + 1, c) + at(r, c - 1) + at(r, c + 1);
      if (nb >= 2 && R() < 0.55) { fails++; continue; }
      inside[k] = 1;
      if (pinch(r, c) || !outsideOpen()) { inside[k] = 0; fails++; continue; }
      count++;
    }
    const st = new Int8Array(T.E);
    for (let e = 0; e < T.E; e++) { const cs = T.eCells[e]; const a = inside[cs[0]], b = cs.length > 1 ? inside[cs[1]] : 0; st[e] = a !== b ? 1 : 0; }
    return { st, inside };
  }

  const LEVEL = { easy: 1, medium: 1, hard: 2 };
  // keep at least this share of numbers on easy, so it stays relaxing
  const EASY_KEEP = 0.62;

  function makePuzzle(n, diff, seed) {
    const T = topo(n);
    for (let attempt = 0; attempt < 400; attempt++) {
      const R = rng(seed * 31 + attempt * 7919 + n * 131 + 1);
      const { st: sol, inside } = makeLoop(n, R);
      const clues = new Int8Array(n * n);
      for (let k = 0; k < n * n; k++) { let on = 0; for (const e of T.cEdges[k]) on += sol[e]; clues[k] = on; }
      // some loops can't be worked out step by step even with every number showing: those would come
      // out as a full board that needs guessing, so try another loop
      if (!solve(clues, n, LEVEL[diff]).solved) continue;   // (never hand out a board that needs guessing)
      const order = [...Array(n * n).keys()];
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const minKeep = diff === "easy" ? Math.ceil(n * n * EASY_KEEP) : 0;
      let kept = n * n;
      for (const k of order) {
        if (kept <= minKeep) break;
        const was = clues[k]; clues[k] = -1;
        let ok = solve(clues, n, 1).solved;
        if (!ok && LEVEL[diff] >= 2) ok = solve(clues, n, 2).solved;
        if (ok) kept--; else clues[k] = was;
      }
      if (diff === "hard" && solve(clues, n, 1).solved && attempt < 29) continue; // too easy for hard: try another loop
      return { n, clues: encode(clues), sol: Array.from(sol).join(""), inside: Array.from(inside).join("") };
    }
  }

  const encode = clues => Array.from(clues, v => v < 0 ? "." : String(v)).join("");
  const decode = s => Int8Array.from(s, ch => ch === "." ? -1 : +ch);

  root.SLINK = { topo, rng, hashStr, propagate, solve, countSolutions, isValidLoop, makePuzzle, encode, decode, cluesMet };
})(typeof self !== "undefined" ? self : globalThis);
