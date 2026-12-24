// Hamster Tubes engine: makes "Net" puzzles and solves them.
// A board is n x n tiles. Each tile is a 4-bit mask of the sides its tube opens on:
// 1 = up, 2 = right, 4 = down, 8 = left. Turning a tile a quarter clockwise moves every bit one side on.
// A finished board is one tree, with no loops, that joins every tile to the snack bowl.
// Puzzles are only kept when the solver finds exactly one answer.
(function (root) {
  "use strict";
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const OPP = [2, 3, 0, 1];

  const rot = (m, k) => { k = ((k % 4) + 4) % 4; return ((m << k) | (m >> (4 - k))) & 15; };
  const bits = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  // the different ways a tile can face (a straight has 2, a corner, T or dead-end has 4)
  function turns(m) { const out = []; for (let k = 0; k < 4; k++) { const r = rot(m, k); if (!out.includes(r)) out.push(r); } return out; }

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function nb(n, i, d) {
    const r = Math.floor(i / n) + DR[d], c = (i % n) + DC[d];
    return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c;
  }

  // ---------- solver ----------
  // Counts answers (stopping at `limit`). Returns { count, sols: [masks...] }.
  function solve(n, tiles, limit = 2, budget = 200000) {
    const N = n * n;
    const dom0 = tiles.map(turns);
    const sols = [];
    let steps = 0, gaveUp = false;
    const leaf = tiles.map((m) => bits(m) === 1);

    const has = (dom, i, d, on) => dom[i].some((m) => !!(m & (1 << d)) === on);
    const all = (dom, i, d) => dom[i].every((m) => m & (1 << d));
    const none = (dom, i, d) => dom[i].every((m) => !(m & (1 << d)));

    function filter(dom, i, keep) {
      const nd = dom[i].filter(keep);
      if (nd.length === dom[i].length) return 0;
      dom[i] = nd;
      return nd.length ? 1 : -1;
    }

    // local rules until nothing changes; false if something can't fit
    function propagate(dom) {
      for (let guard = 0; guard < 100; guard++) {
        let changed = false;
        const q = []; for (let i = 0; i < N; i++) q.push(i);
        const inQ = new Uint8Array(N).fill(1);
        while (q.length) {
          const i = q.pop(); inQ[i] = 0;
          for (let d = 0; d < 4; d++) {
            const j = nb(n, i, d), b = 1 << d;
            let r = 0;
            if (j < 0) r = filter(dom, i, (m) => !(m & b));
            else if (leaf[i] && leaf[j] && N > 2) r = filter(dom, i, (m) => !(m & b));
            else if (all(dom, j, OPP[d])) r = filter(dom, i, (m) => m & b);
            else if (none(dom, j, OPP[d])) r = filter(dom, i, (m) => !(m & b));
            if (r < 0) return false;
            if (r > 0) { changed = true; for (let e = 0; e < 4; e++) { const k = nb(n, i, e); if (k >= 0 && !inQ[k]) { inQ[k] = 1; q.push(k); } } if (!inQ[i]) { inQ[i] = 1; q.push(i); } }
          }
        }
        // no loops: tubes already joined for certain make groups; a tube between two tiles of one group is shut
        const par = new Int32Array(N); for (let i = 0; i < N; i++) par[i] = i;
        const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        for (let i = 0; i < N; i++) for (const d of [1, 2]) {
          const j = nb(n, i, d); if (j < 0) continue;
          if (all(dom, i, d)) { const a = find(i), b = find(j); if (a === b) return false; par[a] = b; }
        }
        let shut = false;
        for (let i = 0; i < N; i++) for (const d of [1, 2]) {
          const j = nb(n, i, d); if (j < 0 || all(dom, i, d) || none(dom, i, d)) continue;
          if (find(i) === find(j)) { if (filter(dom, i, (m) => !(m & (1 << d))) < 0) return false; shut = true; }
        }
        // everything must still be able to reach everything else
        const seen = new Uint8Array(N); const st = [0]; seen[0] = 1; let cnt = 1;
        while (st.length) { const i = st.pop(); for (let d = 0; d < 4; d++) { const j = nb(n, i, d); if (j < 0 || seen[j]) continue; if (has(dom, i, d, true)) { seen[j] = 1; cnt++; st.push(j); } } }
        if (cnt < N) return false;
        if (!changed && !shut) return true;
      }
      return true;
    }

    function go(dom) {
      if (sols.length >= limit || gaveUp) return;
      if (++steps > budget) { gaveUp = true; return; }
      if (!propagate(dom)) return;
      let best = -1, bl = 9;
      for (let i = 0; i < N; i++) if (dom[i].length > 1 && dom[i].length < bl) { bl = dom[i].length; best = i; }
      if (best < 0) { sols.push(dom.map((d) => d[0])); return; }
      for (const m of dom[best]) {
        const nd = dom.slice(); nd[best] = [m];
        go(nd);
        if (sols.length >= limit || gaveUp) return;
      }
    }
    go(dom0.map((d) => d.slice()));
    return { count: sols.length, sols, gaveUp, steps };
  }

  // ---------- generator ----------
  // a random spanning tree grown out from the bowl, with no tile joined on all four sides
  function growTree(n, R, bowl) {
    const N = n * n, deg = new Int8Array(N), inT = new Uint8Array(N), edges = [];
    inT[bowl] = 1;
    const front = [];
    const addFront = (i) => { for (let d = 0; d < 4; d++) { const j = nb(n, i, d); if (j >= 0 && !inT[j]) front.push([i, d, j]); } };
    addFront(bowl);
    let count = 1;
    while (count < N) {
      // drop stale entries
      for (let k = front.length - 1; k >= 0; k--) { const [i, , j] = front[k]; if (inT[j] || deg[i] >= 3) front.splice(k, 1); }
      if (!front.length) return null;
      const [i, d, j] = front[Math.floor(R() * front.length)];
      inT[j] = 1; deg[i]++; deg[j]++; count++;
      edges.push([i, d, j]);
      addFront(j);
    }
    return edges;
  }
  function masksOf(n, edges) {
    const m = new Array(n * n).fill(0);
    for (const [i, d, j] of edges) { m[i] |= 1 << d; m[j] |= 1 << OPP[d]; }
    return m;
  }
  function edgeList(n, masks) {
    const out = [];
    for (let i = 0; i < n * n; i++) for (const d of [1, 2]) if (masks[i] & (1 << d)) out.push([i, d, nb(n, i, d)]);
    return out;
  }
  // path of edges between a and b inside a tree
  function treePath(n, masks, a, b) {
    const prev = new Map([[a, null]]), q = [a];
    while (q.length) {
      const i = q.shift(); if (i === b) break;
      for (let d = 0; d < 4; d++) if (masks[i] & (1 << d)) { const j = nb(n, i, d); if (!prev.has(j)) { prev.set(j, [i, d]); q.push(j); } }
    }
    const path = []; let x = b;
    while (prev.get(x)) { const [i, d] = prev.get(x); path.push([i, d, x]); x = i; }
    return path;
  }

  // Make one puzzle: { n, bowl, sol, start, houses }. Same seed, same puzzle.
  function generate(n, seed) {
    const R = rng(seed);
    const bowl = Math.floor(n / 2) * n + Math.floor(n / 2);
    for (let attempt = 0; attempt < 400; attempt++) {
      const edges = growTree(n, R, bowl);
      if (!edges) continue;
      let sol = masksOf(n, edges);
      // keep the bowl a hub, not a dead-end, so it reads as the middle of the run
      if (bits(sol[bowl]) < 2) continue;
      for (let fix = 0; fix < 80; fix++) {
        const res = solve(n, sol, 2, 60000);
        if (res.gaveUp) break;
        if (res.count === 1) return finish(n, R, bowl, sol);
        // two answers: take a tube from the other answer into ours and drop one from the loop it makes
        const other = res.sols.find((s) => s.some((m, i) => m !== sol[i]));
        if (!other) break;
        const extra = edgeList(n, other).filter(([i, d]) => !(sol[i] & (1 << d)));
        if (!extra.length) break;
        const [a, d, b] = extra[Math.floor(R() * extra.length)];
        const loop = treePath(n, sol, a, b);
        const next = sol.slice(); next[a] |= 1 << d; next[b] |= 1 << OPP[d];
        const opts = loop.filter(([i, , j]) => {
          const t = next.slice(); const dd = loop.find((e) => e[0] === i && e[2] === j)[1];
          t[i] &= ~(1 << dd); t[j] &= ~(1 << OPP[dd]);
          return t.every((m) => bits(m) >= 1 && bits(m) <= 3) && bits(t[bowl]) >= 2;
        });
        if (!opts.length) break;
        const [i, dd, j] = opts[Math.floor(R() * opts.length)];
        next[i] &= ~(1 << dd); next[j] &= ~(1 << OPP[dd]);
        sol = next;
      }
    }
    return null;
  }

  function finish(n, R, bowl, sol) {
    // scramble: every tile turned at random, and most of them away from their answer
    let start;
    for (let t = 0; t < 50; t++) {
      start = sol.map((m) => rot(m, Math.floor(R() * 4)));
      start[bowl] = sol[bowl];          // the bowl's own tubes always start the right way: tapping it pours snacks instead
      const right = start.filter((m, i) => m === sol[i]).length;
      if (right <= Math.ceil(n * n * 0.25)) break;
    }
    const houses = [];
    for (let i = 0; i < n * n; i++) if (i !== bowl && bits(sol[i]) === 1) houses.push(i);
    return { n, bowl, sol, start, houses };
  }

  // Tiles joined to the bowl through tubes that meet on both sides.
  function lit(n, masks, bowl) {
    const on = new Uint8Array(n * n); on[bowl] = 1; const q = [bowl];
    while (q.length) {
      const i = q.pop();
      for (let d = 0; d < 4; d++) {
        if (!(masks[i] & (1 << d))) continue;
        const j = nb(n, i, d);
        if (j < 0 || on[j] || !(masks[j] & (1 << OPP[d]))) continue;
        on[j] = 1; q.push(j);
      }
    }
    return on;
  }
  // the route from a tile back to the bowl, through the finished tree
  function pathCells(n, masks, a, b) {
    const p = treePath(n, masks, b, a);   // edges from b back to a, listed from a's end
    const cells = [a];
    for (const [i] of p) cells.push(i);
    return cells;
  }

  const api = { rot, bits, turns, nb, solve, generate, lit, routeHome: pathCells, DR, DC, OPP };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Tubes = api;
})(typeof self !== "undefined" ? self : this);
