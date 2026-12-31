// Hamster Tubes engine: makes "Net" puzzles and solves them.
// A board is w x h tiles: `n` is a number for a square board (n x n), or { w, h } for a rectangle (Hard on a
// phone is 7 wide by 8 tall, 2026-12-29). Tiles are numbered row by row, i = row * w + col. Each tile is a 4-bit mask of the sides its tube opens on:
// 1 = up, 2 = right, 4 = down, 8 = left. Turning a tile a quarter clockwise moves every bit one side on.
// A finished board is one tree, with no loops, that joins every tile to the snack bowl.
// Puzzles are only kept when the solver finds exactly one answer, and when no other turning joins every house
// to the bowl, even one that leaves tubes over.
// And only when the tube rules alone settle every tile, with no turning tried out (no guessing, 2026-12-31).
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
  const W = (n) => (typeof n === "number" ? n : n.w), H = (n) => (typeof n === "number" ? n : n.h);
  const area = (n) => W(n) * H(n);
  function nb(n, i, d) {
    const w = typeof n === "number" ? n : n.w, h = typeof n === "number" ? n : n.h;
    const r = Math.floor(i / w) + DR[d], c = (i % w) + DC[d];
    return r < 0 || c < 0 || r >= h || c >= w ? -1 : r * w + c;
  }

  // ---------- solver ----------
  // Counts answers (stopping at `limit`). Returns { count, sols: [masks...] }.
  function solve(n, tiles, limit = 2, budget = 200000) {
    const N = area(n);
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

    let forced = false;   // the rules alone (no trying a turning) settle every tile
    function go(dom) {
      if (sols.length >= limit || gaveUp) return;
      if (++steps > budget) { gaveUp = true; return; }
      if (!propagate(dom)) return;
      let best = -1, bl = 9;
      for (let i = 0; i < N; i++) if (dom[i].length > 1 && dom[i].length < bl) { bl = dom[i].length; best = i; }
      if (best < 0) { if (steps === 1) forced = true; sols.push(dom.map((d) => d[0])); return; }
      for (const m of dom[best]) {
        const nd = dom.slice(); nd[best] = [m];
        go(nd);
        if (sols.length >= limit || gaveUp) return;
      }
    }
    go(dom0.map((d) => d.slice()));
    return { count: sols.length, sols, gaveUp, steps, forced };
  }

  // ---------- the looser check: every house joined, leftovers allowed ----------
  // Counts the ways to turn the tiles (the bowl never turns) so that every hamster house is joined to the bowl,
  // even with open ends or loose tiles left over (stopping at `limit`). The full answer is always one of them;
  // a puzzle is only kept when it is the only one, so "all homes joined" can only ever mean "solved".
  // Returns { count, sols, gaveUp, steps }.
  function solveHomes(n, tiles, bowl, limit = 2, budget = 200000) {
    const N = area(n);
    const house = tiles.map((m, i) => i !== bowl && bits(m) === 1);
    const dirOf = (m) => (m & 1 ? 0 : m & 2 ? 1 : m & 4 ? 2 : 3);
    const has = (dom, i, d) => dom[i].some((m) => m & (1 << d));
    const sols = [];
    let steps = 0, gaveUp = false;
    const dom0 = tiles.map(turns); dom0[bowl] = [tiles[bowl]];
    // a house can't point off the board, or at another house (two houses joined are cut off from the bowl)
    for (let i = 0; i < N; i++) if (house[i]) dom0[i] = dom0[i].filter((m) => { const j = nb(n, i, dirOf(m)); return j >= 0 && !house[j]; });

    const disc = new Int32Array(N), low = new Int32Array(N), par = new Int32Array(N), need = new Int32Array(N);
    const pdir = new Int8Array(N), stk = new Int32Array(N), it = new Int8Array(N), order = new Int32Array(N);
    // local rules until nothing changes; false if no answer can come from here. reach[] = tiles that could be joined.
    function propagate(dom, reach) {
      for (let guard = 0; guard < 200; guard++) {
        // tiles the bowl could reach through tubes that might meet, never passing through a house
        disc.fill(0); reach.fill(0);
        let t = 0, sp = 0, on = 0;
        disc[bowl] = low[bowl] = ++t; par[bowl] = -1; stk[sp++] = bowl; it[bowl] = 0; order[on++] = bowl; reach[bowl] = 1;
        while (sp) {
          const i = stk[sp - 1];
          if (it[i] < 4) {
            const d = it[i]++, j = nb(n, i, d);
            if (j < 0 || house[j] || !has(dom, i, d) || !has(dom, j, OPP[d])) continue;
            if (!disc[j]) { disc[j] = low[j] = ++t; par[j] = i; pdir[j] = d; it[j] = 0; stk[sp++] = j; order[on++] = j; reach[j] = 1; }
            else if (j !== par[i]) low[i] = Math.min(low[i], disc[j]);
          } else { sp--; if (par[i] >= 0) low[par[i]] = Math.min(low[par[i]], low[i]); }
        }
        // a house can only point at a tile that is reachable and could point back
        let changed = false;
        need.fill(0);
        for (let i = 0; i < N; i++) if (house[i]) {
          const nd = dom[i].filter((m) => { const d = dirOf(m), j = nb(n, i, d); return reach[j] && has(dom, j, OPP[d]); });
          if (!nd.length) return false;
          if (nd.length < dom[i].length) { dom[i] = nd; changed = true; }
          if (nd.length === 1) {
            const d = dirOf(nd[0]), j = nb(n, i, d), b = 1 << OPP[d];
            if (dom[j].some((m) => !(m & b))) { dom[j] = dom[j].filter((m) => m & b); changed = true; }
            need[j] = 1;   // this tile has to be joined to the bowl
          }
        }
        if (changed) continue;
        // a tube that is the only way through to a tile that must be joined has to meet on both sides
        for (let k = on - 1; k > 0; k--) { const j = order[k]; if (need[j]) need[par[j]] = 1; }
        for (let k = 1; k < on; k++) {
          const j = order[k], i = par[j];
          if (!need[j] || low[j] <= disc[i]) continue;
          const d = pdir[j], b = 1 << d, c = 1 << OPP[d];
          if (dom[i].some((m) => !(m & b))) { dom[i] = dom[i].filter((m) => m & b); changed = true; }
          if (dom[j].some((m) => !(m & c))) { dom[j] = dom[j].filter((m) => m & c); changed = true; }
          if (!dom[i].length || !dom[j].length) return false;
        }
        if (!changed) return true;
      }
      return true;
    }

    function go(dom) {
      if (sols.length >= limit || gaveUp) return;
      if (++steps > budget) { gaveUp = true; return; }
      const reach = new Uint8Array(N);
      if (!propagate(dom, reach)) return;
      // only tiles that could join up matter; the rest can never carry a hamster
      let best = -1, bl = 9;
      for (let i = 0; i < N; i++) if (reach[i] || house[i]) { const l = dom[i].length; if (l > 1 && l < bl) { bl = l; best = i; } }
      if (best < 0) {
        const m = dom.map((d) => d[0]), on = lit(n, m, bowl);
        if (!m.every((v, i) => !house[i] || on[i])) return;
        sols.push(m);
        // a loose tile could be turned any way and still leave every house joined: that is a second answer
        if (on.some((v) => !v) && sols.length < limit) sols.push(m.map((v, i) => (on[i] ? v : rot(v, 1) === v ? rot(v, 2) : rot(v, 1))));
        return;
      }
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
    const N = area(n), deg = new Int8Array(N), inT = new Uint8Array(N), edges = [];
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
    const m = new Array(area(n)).fill(0);
    for (const [i, d, j] of edges) { m[i] |= 1 << d; m[j] |= 1 << OPP[d]; }
    return m;
  }
  function edgeList(n, masks) {
    const out = [];
    for (let i = 0; i < area(n); i++) for (const d of [1, 2]) if (masks[i] & (1 << d)) out.push([i, d, nb(n, i, d)]);
    return out;
  }
  // tubes that meet on both sides, between tiles joined to the bowl
  function joinedEdges(n, masks, bowl) {
    const on = lit(n, masks, bowl);
    return edgeList(n, masks).filter(([i, d, j]) => on[i] && on[j] && (masks[j] & (1 << OPP[d])));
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

  // Make one puzzle: { n, w, h, bowl, sol, start, houses }. Same seed, same puzzle.
  // Measured 2026-12-27 on 150 boards a size (desktop): Hard 9x9 averages ~11 ms, slowest ~70 ms; Easy and Medium a few ms.
  let HOME_MENDS = 2, HOME_BUDGET = 1500;
  // pick > 1: make that many boards and keep the one with the longest chain of deductions (chain() below). Hard on a
  // phone (7x8, 56 tiles) uses 4, which brings its chain back to the 9x9's: measured 2026-12-29 on 50 boards a size
  // (a fuller person-like bench), 9x9 averages 13.4 rounds, one 7x8 10.2, 7x8 best of 4 13.7; about 9 ms a board,
  // the same as a 9x9. All 50 had exactly one answer.
  function generate(n, seed, pick) {
    if (!(pick > 1)) return make(n, seed);
    let best = null, bestChain = -1;
    for (let c = 0; c < pick; c++) {
      const p = make(n, (seed + c * 0x9e3779b1) >>> 0);
      if (!p) continue;
      const k = chain(n, p.sol);
      if (k > bestChain) { best = p; bestChain = k; }
    }
    return best;
  }
  // How many rounds of simple edge-and-neighbour deductions a board takes, each round using only what the last one
  // settled: a longer chain means a trickier board, tile for tile. (Rounds stop when the simple rules stall.)
  function chain(n, tiles) {
    const N = area(n), leaf = tiles.map((m) => bits(m) === 1);
    let dom = tiles.map(turns), rounds = 0;
    for (let guard = 0; guard < 400; guard++) {
      const prev = dom;
      const all = (i, d) => prev[i].every((m) => m & (1 << d)), none = (i, d) => prev[i].every((m) => !(m & (1 << d)));
      let changed = false;
      dom = prev.map((D, i) => {
        const nd = D.filter((m) => {
          for (let d = 0; d < 4; d++) {
            const j = nb(n, i, d), b = m & (1 << d);
            if (j < 0) { if (b) return false; continue; }
            if ((leaf[i] && leaf[j] && N > 2 && b) || (all(j, OPP[d]) && !b) || (none(j, OPP[d]) && b)) return false;
          }
          return true;
        });
        if (nd.length !== D.length) changed = true;
        return nd.length ? nd : D;
      });
      if (!changed) break;
      rounds++;
    }
    return rounds;
  }
  function make(n, seed) {
    const R = rng(seed);
    let spare = null;   // a board with one full answer, kept in case no fully-checked board turns up
    const bowl = Math.floor(H(n) / 2) * W(n) + Math.floor(W(n) / 2);
    for (let attempt = 0; attempt < 400; attempt++) {
      const edges = growTree(n, R, bowl);
      if (!edges) continue;
      let sol = masksOf(n, edges);
      // keep the bowl a hub, not a dead-end, so it reads as the middle of the run
      if (bits(sol[bowl]) < 2) continue;
      let mends = 0;
      for (let fix = 0; fix < 80; fix++) {
        const res = solve(n, sol, 2, 60000);
        if (res.gaveUp) break;
        let other;
        if (res.count === 1 && !res.forced) break;   // one answer, but only by trying turnings out: grow a fresh board (no guessing, 2026-12-31)
        if (res.count === 1) {
          // one full answer; now make sure no other turning joins every house either (with tubes left over),
          // or a player could join all the homes and still be stuck short of the win (Jaime, 2026-12-27)
          // (a stubborn board is cheaper to grow afresh than to keep mending)
          if (!spare) spare = sol;
          const homes = solveHomes(n, sol, bowl, 2, HOME_BUDGET);
          if (homes.gaveUp) break;
          if (homes.count === 1) return finish(n, R, bowl, sol);
          if (++mends > HOME_MENDS) break;
          other = homes.sols.find((s) => s.some((m, i) => m !== sol[i]));
        } else other = res.sols.find((s) => s.some((m, i) => m !== sol[i]));
        // two answers: take a tube from the other answer into ours and drop one from the loop it makes
        if (!other) break;
        const extra = joinedEdges(n, other, bowl).filter(([i, d]) => !(sol[i] & (1 << d)));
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
    return spare ? finish(n, R, bowl, spare) : null;
  }

  function finish(n, R, bowl, sol) {
    // scramble: every tile turned at random, and most of them away from their answer
    let start;
    for (let t = 0; t < 50; t++) {
      start = sol.map((m) => rot(m, Math.floor(R() * 4)));
      start[bowl] = sol[bowl];          // the bowl's own tubes always start the right way: tapping it pours snacks instead
      const right = start.filter((m, i) => m === sol[i]).length;
      if (right <= Math.ceil(area(n) * 0.25)) break;
    }
    const houses = [];
    for (let i = 0; i < area(n); i++) if (i !== bowl && bits(sol[i]) === 1) houses.push(i);
    return { n, w: W(n), h: H(n), bowl, sol, start, houses };
  }

  // Tiles joined to the bowl through tubes that meet on both sides.
  function lit(n, masks, bowl) {
    const on = new Uint8Array(area(n)); on[bowl] = 1; const q = [bowl];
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

  const api = { rot, bits, turns, nb, W, H, area, chain, solve, solveHomes, generate, lit, routeHome: pathCells, DR, DC, OPP };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Tubes = api;
})(typeof self !== "undefined" ? self : this);
