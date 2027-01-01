/* Vine Weaver: the puzzle maker and solver (no drawing here, so the worker can load it too).
 *
 * A trellis is a grid of pegs, C across and R down; cell i = r * C + c, row 0 at the top. The vine starts at the pot's
 * peg (a bottom corner) and must visit every peg once, moving to a peg beside it along a slat (a Hamiltonian path).
 * Rules on the board:
 *   knots: pegs where the vine must turn (it can't go straight through);
 *   gaps:  missing slats [a, b]: the vine can't go straight between those two pegs;
 *   end:   the bud peg, where the vine must finish.
 * Every puzzle is made backward from its answer: a random path (backbite moves on a snake, the start kept fixed), then
 * every turn becomes a knot and every unused slat a gap, then clues are taken away one by one while the solver still
 * finds exactly one answer.
 *
 * VW_GEN.make(diff, seed)  -> { C, R, start, end, knots, gaps, sol, diff, seed }
 * VW_GEN.count(p, limit, cap) -> { n, nodes, aborted }   (n solutions, stopping at limit)
 * VW_GEN.SIZES, VW_GEN.rng(seed) */
(function (root) {
  "use strict";
  const SIZES = { easy: { C: 4, R: 5 }, medium: { C: 5, R: 6 }, hard: { C: 6, R: 7 } };
  // after the clues are cut to the fewest, Easy and Medium get some knots back so the first moves are kinder
  const GIVE_BACK = { easy: 0.25, medium: 0.1, hard: 0 };
  const MAX_KNOTS = { easy: 6, medium: 7, hard: 11 };   // a busier board than this is set aside for a calmer one
  // a lively answer: share of pegs where the vine turns, and no straight run across a whole row or column (Medium, Hard)
  const MIN_TURNS = { easy: 0.4, medium: 0.5, hard: 0.55 };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (a, rand) => { for (let i = a.length - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // grid neighbours of every cell
  function grid(C, R) {
    const N = [];
    for (let i = 0; i < C * R; i++) {
      const r = (i / C) | 0, c = i % C, L = [];
      if (r > 0) L.push(i - C);
      if (c < C - 1) L.push(i + 1);
      if (r < R - 1) L.push(i + C);
      if (c > 0) L.push(i - 1);
      N.push(L);
    }
    return N;
  }
  // direction from a to its neighbour b: 0 up, 1 right, 2 down, 3 left
  const dirOf = (C, a, b) => (b === a - C ? 0 : b === a + 1 ? 1 : b === a + C ? 2 : 3);

  // a random Hamiltonian path from the bottom-left corner. A snake, then many backbite moves at BOTH ends (so the start
  // gets mixed as well as the finish), then more moves until one end sits on a corner; that end becomes the start and
  // the grid is turned (mirrored) so it is the bottom-left corner.
  function randomPath(C, R, rand) {
    const n = C * R, N = grid(C, R);
    let path = [];
    if (rand() < 0.5) for (let c = 0; c < C; c++) for (let k = 0; k < R; k++) path.push((c % 2 ? k : R - 1 - k) * C + c);
    else for (let k = 0; k < R; k++) { const r = R - 1 - k; for (let j = 0; j < C; j++) path.push(r * C + (k % 2 ? C - 1 - j : j)); }
    const pos = new Int32Array(n);
    const bite = () => {
      for (let i = 0; i < n; i++) pos[path[i]] = i;
      const e = path[n - 1], prev = path[n - 2], cand = N[e].filter((x) => x !== prev);
      if (!cand.length) return;
      const k = pos[cand[(rand() * cand.length) | 0]];
      for (let a = k + 1, b = n - 1; a < b; a++, b--) { const t = path[a]; path[a] = path[b]; path[b] = t; }
    };
    const corners = [0, C - 1, n - C, n - 1];
    for (let m = 0; m < n * 80; m++) { if (rand() < 0.5) path.reverse(); bite(); }
    for (let m = 0; m < n * 40 && !corners.includes(path[0]) && !corners.includes(path[n - 1]); m++) { if (rand() < 0.5) path.reverse(); bite(); }
    if (!corners.includes(path[0])) path.reverse();
    if (!corners.includes(path[0])) return null;
    const r0 = (path[0] / C) | 0, c0 = path[0] % C, flipR = r0 !== R - 1, flipC = c0 !== 0;
    return path.map((i) => { let r = (i / C) | 0, c = i % C; if (flipR) r = R - 1 - r; if (flipC) c = C - 1 - c; return r * C + c; });
  }

  // ---------------------------------------------------------------- the solver
  // Counts paths from start to end that visit every cell, obey the knots and avoid the gaps. Stops at `limit`
  // answers or `cap` search steps (aborted: true, so the caller treats it as "not proved unique").
  function count(P, limit = 2, cap = 400000) {
    const { C, R, start, end } = P, n = C * R;
    const knot = new Uint8Array(n); (P.knots || []).forEach((k) => { knot[k] = 1; });
    const blocked = new Uint8Array(n * n); (P.gaps || []).forEach(([a, b]) => { blocked[a * n + b] = blocked[b * n + a] = 1; });
    const G = grid(C, R), adj = G.map((L, i) => L.filter((j) => !blocked[i * n + j]));
    const isAdj = (a, b) => !blocked[a * n + b] && (b === a - C || b === a + C || (b === a + 1 && a % C !== C - 1) || (b === a - 1 && a % C !== 0));
    const vis = new Uint8Array(n), deg = new Int32Array(n);
    for (let i = 0; i < n; i++) deg[i] = adj[i].length;
    const visit = (v) => { vis[v] = 1; for (const u of adj[v]) deg[u]--; };
    const leave = (v) => { vis[v] = 0; for (const u of adj[v]) deg[u]++; };
    let found = 0, nodes = 0, aborted = false;
    const stack = new Int32Array(n), seen = new Uint8Array(n);
    let stamp = 0; const mark = new Int32Array(n);

    // after the head moved from p to h: every free cell still has enough ways in and out, knots can still turn,
    // and the free cells are all joined to the head
    function ok(h, p, remaining) {
      stamp++;
      const check = (u) => {
        if (vis[u] || mark[u] === stamp) return true;
        mark[u] = stamp;
        const av = deg[u] + (isAdj(u, h) ? 1 : 0);
        if (av < (u === end ? 1 : 2)) return false;
        if (knot[u]) {
          let hz = 0, vt = 0;
          for (const w of adj[u]) if (!vis[w] || w === h) { if (w === u - 1 || w === u + 1) hz = 1; else vt = 1; }
          if (!hz || !vt) return false;
        }
        return true;
      };
      for (const u of adj[h]) if (!check(u)) return false;
      if (p >= 0) for (const u of adj[p]) if (!check(u)) return false;
      if (remaining === 0) return true;
      // joined: flood the free cells from the head
      seen.fill(0); let top = 0, got = 0; stack[top++] = h; seen[h] = 1;
      while (top) { const v = stack[--top]; for (const u of adj[v]) if (!vis[u] && !seen[u]) { seen[u] = 1; got++; stack[top++] = u; } }
      return got === remaining;
    }

    function dfs(h, dIn, remaining) {
      if (aborted || found >= limit) return;
      if (++nodes > cap) { aborted = true; return; }
      if (remaining === 0) { if (h === end) found++; return; }
      if (h === end) return;
      let cands = [], forced = -1, nForced = 0;
      for (const u of adj[h]) {
        if (vis[u]) continue;
        if (u !== end && deg[u] === 1) { forced = u; nForced++; }
        cands.push(u);
      }
      if (nForced > 1) return;
      if (nForced === 1) cands = [forced];
      for (const u of cands) {
        const d = dirOf(C, h, u);
        if (knot[h] && (d & 1) === (dIn & 1)) continue;   // a knot: the vine must turn here
        if (u === end && remaining > 1) continue;
        visit(u);
        if (ok(u, h, remaining - 1)) dfs(u, d, remaining - 1);
        leave(u);
        if (aborted || found >= limit) return;
      }
    }
    visit(start);
    if (ok(start, -1, n - 1)) dfs(start, 0, n - 1);   // the vine comes up out of the pot: it arrives going up
    return { n: found, nodes, aborted };
  }

  // ---------------------------------------------------------------- logic only (2026-12-31)
  // Works a trellis out the way a person does, never guessing, one slat at a time (used, not used, or open):
  // - the pot and bud pegs take one slat, every other peg two: a peg with its slats already full drops the rest;
  //   a peg with only just enough open slats left uses them all;
  // - a knot turns: it uses one slat across and one up-down, so when one of a pair is out the other is in;
  // - a slat that would close a ring, or join pot to bud before every peg is on, is out;
  // - `peek`: a short look ahead (if using a slat breaks a peg beside it within two rounds, it is the other way).
  //   NOT used by the maker any more (2026-12-31, Jaime: no "what if" at all); kept only for checks.
  // A trellis is only handed out when the rules alone finish it, so there is always a sure next slat (and one answer).
  function logic(P, peek = false) {
    const { C, R, start, end } = P, n = C * R, G = grid(C, R);
    const knot = new Uint8Array(n); (P.knots || []).forEach((k) => { knot[k] = 1; });
    const blocked = new Set((P.gaps || []).map(([a, b]) => Math.min(a, b) * n + Math.max(a, b)));
    const E = [], at = G.map(() => []);
    for (let a = 0; a < n; a++) for (const b of G[a]) if (a < b && !blocked.has(a * n + b)) { at[a].push(E.length); at[b].push(E.length); E.push([a, b]); }
    const need = (v) => (v === start || v === end ? 1 : 2);
    const horiz = (e) => E[e][1] === E[e][0] + 1;
    const par = new Int32Array(n);
    const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    function run(st, rounds) {
      for (let changed = true; changed && rounds-- > 0;) {
        changed = false;
        for (let v = 0; v < n; v++) {
          let on = 0, un = 0;
          for (const e of at[v]) { if (st[e] === 1) on++; else if (st[e] < 0) un++; }
          if (on > need(v) || on + un < need(v)) return false;
          if (un && on === need(v)) { for (const e of at[v]) if (st[e] < 0) st[e] = 0; changed = true; }
          else if (un && on + un === need(v)) { for (const e of at[v]) if (st[e] < 0) st[e] = 1; changed = true; }
          if (knot[v]) for (const hz of [true, false]) {
            const pair = at[v].filter((e) => horiz(e) === hz);
            const pOn = pair.filter((e) => st[e] === 1).length, pUn = pair.filter((e) => st[e] < 0).length;
            if (pOn > 1 || pOn + pUn < 1) return false;
            if (pOn === 1 && pUn) { for (const e of pair) if (st[e] < 0) st[e] = 0; changed = true; }
            else if (!pOn && pUn === 1) { for (const e of pair) if (st[e] < 0) st[e] = 1; changed = true; }
          }
        }
        if (changed) continue;
        // no rings, and pot and bud only joined at the very end
        for (let v = 0; v < n; v++) par[v] = v;
        let onCount = 0;
        for (let e = 0; e < E.length; e++) if (st[e] === 1) { const a = find(E[e][0]), b = find(E[e][1]); if (a === b) return false; par[a] = b; onCount++; }
        if (onCount === n - 1) return find(start) === find(end);
        if (find(start) === find(end)) return false;
        for (let e = 0; e < E.length; e++) if (st[e] < 0) {
          const a = find(E[e][0]), b = find(E[e][1]);
          const joinsEnds = (a === find(start) && b === find(end)) || (a === find(end) && b === find(start));
          if (a === b || (joinsEnds && onCount + 1 < n - 1)) { st[e] = 0; changed = true; }
        }
      }
      return true;
    }
    const st = new Int8Array(E.length).fill(-1);
    if (!run(st, Infinity)) return { ok: false };
    let peeks = 0;
    for (let again = true; again && peek;) {
      again = false;
      for (let e = 0; e < E.length && !again; e++) if (st[e] < 0) for (const v of [1, 0]) {
        const t = Int8Array.from(st); t[e] = v;
        if (!run(t, 2)) { st[e] = 1 - v; peeks++; if (!run(st, Infinity)) return { ok: false }; again = true; break; }
      }
    }
    return { ok: st.every((x) => x >= 0), peeks, st, E };
  }
  const logicSolves = (P, peek) => logic(P, peek).ok;

  const unique = (P, cap) => { const r = count(P, 2, cap); return r.n === 1 && !r.aborted; };

  // ---------------------------------------------------------------- the maker
  function make(diff, seed) {
    const { C, R } = SIZES[diff] || SIZES.medium, n = C * R;
    seed = seed >>> 0;
    for (let attempt = 0; attempt < 60; attempt++) {
      const rand = rng(seed + attempt * 7919);
      let sol = randomPath(C, R, rand);
      if (!sol) continue;
      if (rand() < 0.5) sol = sol.map((i) => { const r = (i / C) | 0, c = i % C; return r * C + (C - 1 - c); });   // the pot on the right
      const start = sol[0], end = sol[n - 1];
      if (Math.abs(((end / C) | 0) - ((start / C) | 0)) + Math.abs((end % C) - (start % C)) < 3) continue;   // a bud too near the pot
      // no rote sweeps: enough turns, and (above Easy) no straight run the width of the whole trellis
      let turns = 0, run = 1, longest = 1;
      for (let i = 1; i < n - 1; i++) {
        const straight = (dirOf(C, sol[i - 1], sol[i]) & 1) === (dirOf(C, sol[i], sol[i + 1]) & 1);
        if (straight) { run++; longest = Math.max(longest, run + 1); } else { turns++; run = 1; }
      }
      if (turns < (n - 2) * (MIN_TURNS[diff] || 0.4) && attempt < 56) continue;
      if (diff !== "easy" && longest >= C && attempt < 56) continue;
      // every turn is a knot, every unused slat a gap
      const used = new Set();
      for (let i = 0; i < n - 1; i++) { const a = Math.min(sol[i], sol[i + 1]), b = Math.max(sol[i], sol[i + 1]); used.add(a * n + b); }
      let knots = [], gaps = [];
      const corner = (i) => (i === 0 || i === C - 1 || i === n - C || i === n - 1);   // a corner always turns: a knot there says nothing
      for (let i = 1; i < n - 1; i++) if (!corner(sol[i]) && (dirOf(C, sol[i - 1], sol[i]) & 1) !== (dirOf(C, sol[i], sol[i + 1]) & 1)) knots.push(sol[i]);
      const G = grid(C, R);
      for (let a = 0; a < n; a++) for (const b of G[a]) if (a < b && !used.has(a * n + b)) gaps.push([a, b]);
      const P = { C, R, start, end, knots, gaps };
      // logic only (no guessing, no "what if"): every size is finished by the peg, knot and ring rules alone; Hard is
      // harder by its bigger trellis and fewer knots left
      const fair = (Q) => logicSolves(Q, false);
      if (!fair(P)) continue;
      // take gaps away first (a full trellis looks best), then knots
      for (const g of shuffle(gaps.slice(), rand)) {
        const trial = Object.assign({}, P, { gaps: P.gaps.filter((x) => x !== g) });
        if (fair(trial)) P.gaps = trial.gaps;
      }
      const all = P.knots.slice();
      for (const k of shuffle(all.slice(), rand)) {
        const trial = Object.assign({}, P, { knots: P.knots.filter((x) => x !== k) });
        if (fair(trial)) P.knots = trial.knots;
      }
      // give some knots back on the easier sizes (still unique: more clues never add answers)
      const spare = shuffle(all.filter((k) => !P.knots.includes(k)), rand);
      const back = Math.round(spare.length * (GIVE_BACK[diff] || 0));
      P.knots = P.knots.concat(spare.slice(0, back));
      if (!unique(P, 2e6)) continue;
      if (P.knots.length > (MAX_KNOTS[diff] || 99) && attempt < 56) continue;
      P.knots.sort((a, b) => a - b);
      P.gaps.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return Object.assign(P, { sol, diff, seed });
    }
    return null;
  }

  const api = { SIZES, rng, grid, dirOf, randomPath, count, unique, logic, logicSolves, make };
  root.VW_GEN = api;
})(typeof self !== "undefined" ? self : this);
