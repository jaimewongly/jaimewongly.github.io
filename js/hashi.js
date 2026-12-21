/* Hashi engine: puzzle graph, logic solver and generator.
   No DOM here, so it also runs inside a Web Worker.

   A puzzle is { w, h, islands: [{x, y, n}] }.
   Every pair of islands that can "see" each other along a row or column is an edge.
   The solver keeps, for every edge, the set of bridge counts still possible
   (a 3-bit mask: bit0 = 0 bridges, bit1 = 1, bit2 = 2) and narrows them with
   logic only. Each step removes only counts that can't be part of any answer,
   so if it ends with every edge decided, that answer is the only one.

   Logic levels (used to grade difficulty):
     1  counting: an island's number vs what its edges can still hold, and
        bridges can't cross
     2  connection: everything must join up (no closed-off groups, and an edge
        that is the only link between two parts must have a bridge)
     3  "what if": try a count on one edge, follow the logic, and drop it if it
        leads to a contradiction                                              */
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- graph ---------- */

  // dir: 0 right, 1 down, 2 left, 3 up
  function buildGraph(p) {
    const { w, h, islands } = p;
    const at = new Int16Array(w * h).fill(-1);
    islands.forEach((s, i) => { at[s.y * w + s.x] = i; });
    const edges = [];
    const adj = islands.map(() => []);
    const dirEdge = islands.map(() => [-1, -1, -1, -1]);

    function addEdge(a, b, horiz) {
      const id = edges.length;
      edges.push({ id, a, b, horiz, cross: [] });
      adj[a].push(id); adj[b].push(id);
      if (horiz) { dirEdge[a][0] = id; dirEdge[b][2] = id; }
      else { dirEdge[a][1] = id; dirEdge[b][3] = id; }
    }
    islands.forEach((s, i) => {
      for (let x = s.x + 1; x < w; x++) { const j = at[s.y * w + x]; if (j >= 0) { addEdge(i, j, true); break; } }
      for (let y = s.y + 1; y < h; y++) { const j = at[y * w + s.x]; if (j >= 0) { addEdge(i, j, false); break; } }
    });
    const H = edges.filter(e => e.horiz), V = edges.filter(e => !e.horiz);
    for (const he of H) {
      const y = islands[he.a].y, x1 = islands[he.a].x, x2 = islands[he.b].x;
      for (const ve of V) {
        const x = islands[ve.a].x, y1 = islands[ve.a].y, y2 = islands[ve.b].y;
        if (x > x1 && x < x2 && y > y1 && y < y2) { he.cross.push(ve.id); ve.cross.push(he.id); }
      }
    }
    return { puzzle: p, islands, edges, adj, dirEdge, at };
  }

  /* ---------- masks ---------- */

  const LO = [9, 0, 1, 0, 2, 0, 1, 0];   // index = mask (9 = empty)
  const HI = [-1, 0, 1, 1, 2, 2, 2, 2];
  function rangeMask(l, h) { let m = 0; for (let v = Math.max(0, l); v <= Math.min(2, h); v++) m |= 1 << v; return m; }
  const decided = m => m === 1 || m === 2 || m === 4;
  const valueOf = m => (m === 1 ? 0 : m === 2 ? 1 : 2);

  /* ---------- level 1: counting + crossing ---------- */

  function basic(g, dom) {
    const { edges, adj, islands } = g;
    let changed = true, any = false;
    while (changed) {
      changed = false;
      for (const e of edges) {
        if (dom[e.id] === 0) return -1;
        if (LO[dom[e.id]] >= 1) {
          for (const c of e.cross) {
            if (LO[dom[c]] >= 1) return -1;
            if (dom[c] !== 1) { dom[c] = 1; changed = true; }
          }
        }
      }
      for (let i = 0; i < islands.length; i++) {
        const n = islands[i].n, E = adj[i];
        let sLo = 0, sHi = 0;
        for (const e of E) { sLo += LO[dom[e]]; sHi += HI[dom[e]]; }
        if (sLo > n || sHi < n) return -1;
        for (const e of E) {
          const m = dom[e];
          const nl = n - (sHi - HI[m]), nh = n - (sLo - LO[m]);
          const nm = m & rangeMask(nl, nh);
          if (nm !== m) {
            if (nm === 0) return -1;
            sLo += LO[nm] - LO[m]; sHi += HI[nm] - HI[m];
            dom[e] = nm; changed = true;
          }
        }
      }
      if (changed) any = true;
    }
    return any ? 1 : 0;
  }

  /* ---------- level 2: connection ---------- */

  function find(par, x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }

  function connection(g, dom) {
    const { edges, adj, islands } = g;
    const N = islands.length;
    if (N < 2) return 0;
    let any = false;

    // a) the graph of edges that can still hold a bridge must be connected;
    //    an edge that is its only link between two parts must hold a bridge.
    const disc = new Int32Array(N).fill(-1), low = new Int32Array(N);
    let time = 0, seen = 0;
    const cut = [];
    // iterative Tarjan bridge finding
    const stack = [];
    disc[0] = low[0] = time++; seen++;
    stack.push([0, -1, 0]);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const [u, pe] = top;
      if (top[2] < adj[u].length) {
        const eid = adj[u][top[2]++];
        if (eid === pe || HI[dom[eid]] === 0) continue;
        const e = edges[eid], v = e.a === u ? e.b : e.a;
        if (disc[v] === -1) { disc[v] = low[v] = time++; seen++; stack.push([v, eid, 0]); }
        else low[u] = Math.min(low[u], disc[v]);
      } else {
        stack.pop();
        if (stack.length) {
          const p = stack[stack.length - 1][0];
          low[p] = Math.min(low[p], low[u]);
          if (low[u] > disc[p]) cut.push(pe);
        }
      }
    }
    if (seen < N) return -1;
    for (const eid of cut) {
      if (LO[dom[eid]] === 0) { dom[eid] &= ~1; if (dom[eid] === 0) return -1; any = true; }
    }

    // b) no closed-off groups: if giving an edge k bridges would finish every
    //    island in its group while islands outside remain, k is impossible.
    const par = new Int32Array(N); for (let i = 0; i < N; i++) par[i] = i;
    for (const e of edges) if (LO[dom[e.id]] >= 1) par[find(par, e.a)] = find(par, e.b);
    const need = new Int32Array(N);       // remaining after the minimum bridges
    for (let i = 0; i < N; i++) { let s = 0; for (const e of adj[i]) s += LO[dom[e]]; need[i] = islands[i].n - s; }
    const compSize = new Int32Array(N), compNeed = new Int32Array(N);
    for (let i = 0; i < N; i++) { const r = find(par, i); compSize[r]++; compNeed[r] += need[i]; }
    for (const e of edges) {
      const m = dom[e.id];
      if (decided(m)) continue;
      const ra = find(par, e.a), rb = find(par, e.b);
      const size = ra === rb ? compSize[ra] : compSize[ra] + compSize[rb];
      if (size >= N) continue;
      const base = ra === rb ? compNeed[ra] : compNeed[ra] + compNeed[rb];
      const lo = LO[m];
      for (let k = lo + 1; k <= 2; k++) {
        if (!(dom[e.id] & (1 << k))) continue;
        // the edge uses (k - lo) of the remaining need at both ends
        if (base - 2 * (k - lo) === 0) {
          dom[e.id] &= ~(1 << k); any = true;
          if (dom[e.id] === 0) return -1;
        }
      }
    }
    return any ? 1 : 0;
  }

  function propagate(g, dom, level) {
    for (;;) {
      if (basic(g, dom) < 0) return false;
      if (level < 2) return true;
      const r = connection(g, dom);
      if (r < 0) return false;
      if (r === 0) return true;
    }
  }

  /* ---------- level 3: what-if ---------- */

  function trial(g, dom) {
    let any = false;
    for (const e of g.edges) {
      const m = dom[e.id];
      if (decided(m)) continue;
      for (let v = 0; v <= 2; v++) {
        if (!(dom[e.id] & (1 << v))) continue;
        const d2 = dom.slice(); d2[e.id] = 1 << v;
        if (!propagate(g, d2, 2)) {
          dom[e.id] &= ~(1 << v); any = true;
          if (dom[e.id] === 0) return -1;
        }
      }
      if (any) return 1;   // go back to the simpler logic before trying more
    }
    return 0;
  }

  function allDecided(dom) { for (let i = 0; i < dom.length; i++) if (!decided(dom[i])) return false; return true; }

  // Check a full set of bridge counts against the rules.
  function checkCounts(g, counts) {
    const { islands, adj, edges } = g;
    for (let i = 0; i < islands.length; i++) {
      let s = 0; for (const e of adj[i]) s += counts[e];
      if (s !== islands[i].n) return false;
    }
    for (const e of edges) if (counts[e.id] > 0) for (const c of e.cross) if (counts[c] > 0) return false;
    return connectedCount(g, counts) === islands.length;
  }

  // How many islands are joined (by placed bridges) to island `from`.
  function connectedCount(g, counts, from = 0) {
    return groupOf(g, counts, from).length;
  }

  function groupOf(g, counts, from) {
    const seen = new Uint8Array(g.islands.length);
    const out = [from]; seen[from] = 1;
    for (let k = 0; k < out.length; k++) {
      const u = out[k];
      for (const eid of g.adj[u]) {
        if (!counts[eid]) continue;
        const e = g.edges[eid], v = e.a === u ? e.b : e.a;
        if (!seen[v]) { seen[v] = 1; out.push(v); }
      }
    }
    return out;
  }

  /* Solve with logic up to maxLevel.
     Returns { status: 'solved' | 'stuck' | 'none', level, steps, counts } */
  function solve(g, maxLevel = 3) {
    const dom = new Uint8Array(g.edges.length).fill(7);
    let level = 1, trials = 0;
    for (;;) {
      if (basic(g, dom) < 0) return { status: 'none', level };
      if (allDecided(dom)) break;
      if (maxLevel >= 2) {
        const r = connection(g, dom);
        if (r < 0) return { status: 'none', level };
        if (r > 0) { level = Math.max(level, 2); continue; }
      }
      if (maxLevel >= 3) {
        const r = trial(g, dom);
        if (r < 0) return { status: 'none', level };
        if (r > 0) { level = 3; trials++; continue; }
      }
      return { status: 'stuck', level, dom };
    }
    const counts = Array.from(dom, valueOf);
    if (!checkCounts(g, counts)) return { status: 'none', level };
    return { status: 'solved', level, trials, counts };
  }

  /* Hint: the next step for a player whose bridges so far are `counts`.
     Returns null if the puzzle can't be solved, else
       { answer, fix: [edges with more bridges than the answer],
         forced: [edges the logic says need at least one more bridge], level }
     Wrong bridges come first (forced is then empty). Otherwise the solver starts
     from the player's bridges (each edge holds at least what it has now) and runs
     the simplest logic first, stopping as soon as some edge must gain a bridge. */
  function hint(g, counts) {
    const r = solve(g, 3);
    if (r.status !== 'solved') return null;
    const answer = r.counts;
    const fix = [];
    for (let k = 0; k < answer.length; k++) if (counts[k] > answer[k]) fix.push(k);
    if (fix.length) return { answer, fix, forced: [], level: 0 };
    const dom = new Uint8Array(g.edges.length);
    for (let k = 0; k < dom.length; k++) dom[k] = rangeMask(counts[k], 2);
    const more = () => { const out = []; for (let k = 0; k < dom.length; k++) if (LO[dom[k]] > counts[k]) out.push(k); return out; };
    let level = 1;
    for (;;) {
      if (basic(g, dom) < 0) break;
      const f = more();
      if (f.length) return { answer, fix, forced: f, level };
      if (allDecided(dom)) break;
      let rc = connection(g, dom);
      if (rc < 0) break;
      if (rc > 0) { level = Math.max(level, 2); continue; }
      rc = trial(g, dom);
      if (rc < 0) break;
      if (rc > 0) { level = 3; continue; }
      break;
    }
    return { answer, fix, forced: [], level: 0 };
  }

  /* ---------- generator ---------- */

  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  function makeLayout(w, h, rng, target, opt) {
    const grid = new Int16Array(w * h).fill(-1);
    const occ = new Uint8Array(w * h);
    const isl = [];
    const bridges = [];
    const maxLen = opt.maxLen;

    const free = (x, y) => x >= 0 && y >= 0 && x < w && y < h && grid[y * w + x] < 0 && !occ[y * w + x];
    const isIsland = (x, y) => x >= 0 && y >= 0 && x < w && y < h && grid[y * w + x] >= 0;
    function addIsland(x, y) { grid[y * w + x] = isl.length; isl.push({ x, y, n: 0 }); return isl.length - 1; }
    function addBridge(a, b, c) {
      const A = isl[a], B = isl[b];
      const dx = Math.sign(B.x - A.x), dy = Math.sign(B.y - A.y);
      for (let x = A.x + dx, y = A.y + dy; x !== B.x || y !== B.y; x += dx, y += dy) occ[y * w + x] = dx ? 1 : 2;
      bridges.push({ a, b, c }); isl[a].n += c; isl[b].n += c;
    }
    const pickCount = () => (rng() < opt.doubles ? 2 : 1);

    // start somewhere away from the very edge
    addIsland(Math.floor(rng() * w), Math.floor(rng() * h));
    let fails = 0;
    while (isl.length < target && fails < 600) {
      const i = Math.floor(rng() * isl.length), d = Math.floor(rng() * 4);
      const L = 2 + Math.floor(rng() * (maxLen - 1));
      const s = isl[i];
      const tx = s.x + DX[d] * L, ty = s.y + DY[d] * L;
      let ok = free(tx, ty);
      for (let k = 1; ok && k < L; k++) ok = free(s.x + DX[d] * k, s.y + DY[d] * k);
      // islands never touch side by side
      for (let q = 0; ok && q < 4; q++) if (isIsland(tx + DX[q], ty + DY[q])) ok = false;
      if (!ok) { fails++; continue; }
      const j = addIsland(tx, ty);
      addBridge(i, j, pickCount());
    }

    // a few extra bridges to make loops
    for (let i = 0; i < isl.length; i++) {
      for (let d = 0; d < 2; d++) {
        const s = isl[i];
        let x = s.x + DX[d], y = s.y + DY[d], blocked = false;
        while (x < w && y < h && grid[y * w + x] < 0) { if (occ[y * w + x]) blocked = true; x += DX[d]; y += DY[d]; }
        if (x >= w || y >= h || blocked) continue;
        const j = grid[y * w + x];
        if (bridges.some(b => (b.a === i && b.b === j) || (b.a === j && b.b === i))) continue;
        if (rng() < opt.extra) addBridge(i, j, pickCount());
      }
    }
    return { w, h, islands: isl.map(s => ({ x: s.x, y: s.y, n: s.n })) };
  }

  const SETTINGS = {
    easy:   { density: 0.20, extra: 0.30, doubles: 0.45, level: 1 },
    medium: { density: 0.24, extra: 0.30, doubles: 0.40, level: 2 },
    hard:   { density: 0.27, extra: 0.40, doubles: 0.35, level: 3 },
  };

  /* Make a puzzle with exactly one answer, reachable by logic.
     Tries to hit the difficulty's logic level; if it can't within the time
     budget it returns the closest one it found. */
  function generate(size, difficulty, seed, budgetMs = 2500) {
    const set = SETTINGS[difficulty] || SETTINGS.medium;
    const rng = mulberry32(seed >>> 0);
    const start = Date.now();
    const target = Math.round(size * size * set.density);
    const opt = { maxLen: size <= 7 ? 4 : size <= 9 ? 5 : 6, extra: set.extra, doubles: set.doubles };
    let best = null, bestScore = Infinity, tries = 0;
    while (tries < 2000) {
      tries++;
      const p = makeLayout(size, size, rng, target, opt);
      if (p.islands.length < target * 0.8) continue;
      const g = buildGraph(p);
      const r = solve(g, 3);
      if (r.status !== 'solved') continue;
      const score = Math.abs(r.level - set.level) * 10 + (set.level === 3 ? Math.max(0, 2 - r.trials) : 0);
      if (score < bestScore) {
        best = { puzzle: p, solution: r.counts, level: r.level, trials: r.trials, tries };
        bestScore = score;
      }
      if (score === 0) break;
      if (Date.now() - start > budgetMs && best) break;
    }
    best.ms = Date.now() - start;
    return best;
  }

  const api = { mulberry32, buildGraph, solve, hint, generate, checkCounts, groupOf, connectedCount, SETTINGS };
  root.Hashi = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof self !== 'undefined' ? self : this);
