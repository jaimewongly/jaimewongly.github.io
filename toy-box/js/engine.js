// Toy Box engine: a 6x6 sliding-block escape puzzle. No drawing here, so the game, the worker and
// tools/ can all share it.
//
// A puzzle is a 36-character string, row by row: "." is empty, "x" is the red block (always
// horizontal, two long, on the exit row), and each other letter is one wooden block (2 or 3 long).
// Blocks only slide along their length. Sliding one block any distance counts as ONE move.
// The red block gets out when it reaches the right-hand edge of row EXIT_ROW (the gap in the box).
(function (root) {
  "use strict";
  const N = 6, EXIT_ROW = 2, GOAL = N - 2;   // the red block's left column when it is at the gap

  // ---------- puzzles <-> blocks ----------
  // a block: { id, h (horizontal?), len, lane (row if h, col if not), pos (col if h, row if not) }
  function parse(str) {
    const seen = new Map();
    for (let i = 0; i < N * N; i++) {
      const ch = str[i];
      if (ch === "." || ch === undefined) continue;
      if (!seen.has(ch)) seen.set(ch, []);
      seen.get(ch).push(i);
    }
    const blocks = [];
    for (const [ch, cells] of seen) {
      const r0 = Math.floor(cells[0] / N), c0 = cells[0] % N;
      const h = cells.length > 1 && Math.floor(cells[1] / N) === r0;
      blocks.push({ id: ch, h, len: cells.length, lane: h ? r0 : c0, pos: h ? c0 : r0 });
    }
    // the red block always comes first
    blocks.sort((a, b) => (a.id === "x" ? -1 : b.id === "x" ? 1 : 0));
    return blocks;
  }
  function toString(blocks, pos) {
    const g = new Array(N * N).fill(".");
    blocks.forEach((b, k) => {
      const p = pos ? pos[k] : b.pos;
      for (let j = 0; j < b.len; j++) g[b.h ? b.lane * N + p + j : (p + j) * N + b.lane] = b.id;
    });
    return g.join("");
  }

  // ---------- states ----------
  // a state is just each block's position, as a short string key (one character per block)
  const key = (pos) => String.fromCharCode.apply(null, pos.map((p) => 48 + p));
  const unkey = (k) => Array.from(k, (ch) => ch.charCodeAt(0) - 48);

  function occupancy(blocks, pos) {
    const occ = new Int8Array(N * N).fill(-1);
    for (let k = 0; k < blocks.length; k++) {
      const b = blocks[k], p = pos[k];
      for (let j = 0; j < b.len; j++) occ[b.h ? b.lane * N + p + j : (p + j) * N + b.lane] = k;
    }
    return occ;
  }
  // how far block k can slide: [lowest position, highest position]
  function range(blocks, pos, k, occ) {
    occ = occ || occupancy(blocks, pos);
    const b = blocks[k], cell = (p) => (b.h ? b.lane * N + p : p * N + b.lane);
    let lo = pos[k], hi = pos[k];
    while (lo > 0 && occ[cell(lo - 1)] < 0) lo--;
    while (hi + b.len < N && occ[cell(hi + b.len)] < 0) hi++;
    return [lo, hi];
  }
  // every state one move away, as [block, new position, state]
  function moves(blocks, pos) {
    const occ = occupancy(blocks, pos), out = [];
    for (let k = 0; k < blocks.length; k++) {
      const [lo, hi] = range(blocks, pos, k, occ);
      for (let p = lo; p <= hi; p++) if (p !== pos[k]) { const q = pos.slice(); q[k] = p; out.push([k, p, q]); }
    }
    return out;
  }
  const solved = (pos) => pos[0] === GOAL;

  // ---------- solving: breadth-first search, so the answer has the fewest moves ----------
  // returns { moves: [[block, newPos], ...] } with the shortest solution, or null if there is none
  function solve(blocks, pos, cap = 400000) {
    const start = key(pos);
    if (solved(pos)) return { moves: [] };
    const prev = new Map([[start, null]]);
    let frontier = [pos];
    while (frontier.length) {
      const next = [];
      for (const cur of frontier) {
        const ck = key(cur);
        for (const [k, p, q] of moves(blocks, cur)) {
          const qk = key(q);
          if (prev.has(qk)) continue;
          prev.set(qk, [ck, k, p]);
          if (solved(q)) {
            const path = []; let at = qk;
            while (prev.get(at)) { const [from, bk, bp] = prev.get(at); path.push([bk, bp]); at = from; }
            return { moves: path.reverse() };
          }
          next.push(q);
          if (prev.size > cap) return null;
        }
      }
      frontier = next;
    }
    return null;
  }

  // ---------- making puzzles ----------
  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // scatter some blocks at random (none lying across the exit row, which could never move out of the way)
  function scatter(R, count) {
    const occ = new Int8Array(N * N).fill(-1);
    const blocks = [{ id: "x", h: true, len: 2, lane: EXIT_ROW, pos: Math.floor(R() * 3) }];
    for (let j = 0; j < 2; j++) occ[EXIT_ROW * N + blocks[0].pos + j] = 0;
    const ids = "abcdefghijklmnopqrstuvw";
    for (let tries = 0; blocks.length < count + 1 && tries < 400; tries++) {
      const h = R() < 0.5, len = R() < 0.28 ? 3 : 2;
      const lane = Math.floor(R() * N), pos = Math.floor(R() * (N - len + 1));
      if (h && lane === EXIT_ROW) continue;
      const cells = []; for (let j = 0; j < len; j++) cells.push(h ? lane * N + pos + j : (pos + j) * N + lane);
      if (cells.some((c) => occ[c] >= 0)) continue;
      for (const c of cells) occ[c] = blocks.length;
      blocks.push({ id: ids[blocks.length - 1], h, len, lane, pos });
    }
    return blocks;
  }

  // Explore every state the layout can reach, then measure how far each one is from getting out.
  // Returns the hardest states found: [{ pos, dist }] (dist = fewest moves to get out), or null.
  function explore(blocks, cap) {
    const start = blocks.map((b) => b.pos);
    const index = new Map([[key(start), 0]]), states = [start];
    for (let i = 0; i < states.length; i++) {
      for (const [, , q] of moves(blocks, states[i])) {
        const qk = key(q);
        if (!index.has(qk)) { index.set(qk, states.length); states.push(q); if (states.length > cap) return null; }
      }
    }
    // a breadth-first search backwards from every "out" state
    const dist = new Int16Array(states.length).fill(-1);
    let frontier = [];
    states.forEach((s, i) => { if (solved(s)) { dist[i] = 0; frontier.push(i); } });
    if (!frontier.length) return null;
    let d = 0;
    while (frontier.length) {
      const next = [];
      d++;
      for (const i of frontier) for (const [, , q] of moves(blocks, states[i])) {
        const j = index.get(key(q));
        if (dist[j] < 0) { dist[j] = d; next.push(j); }
      }
      frontier = next;
    }
    return { states, dist };
  }

  // every block should matter: take away blocks the puzzle doesn't need (same fewest moves without it)
  function trim(blocks, pos, best) {
    let bs = blocks, ps = pos;
    for (let k = bs.length - 1; k >= 1; k--) {
      const b2 = bs.filter((_, j) => j !== k), p2 = ps.filter((_, j) => j !== k);
      const s = solve(b2, p2, 200000);
      if (s && s.moves.length === best) { bs = b2; ps = p2; }
    }
    return { blocks: bs, pos: ps };
  }

  // Make one puzzle whose fewest-moves answer is between lo and hi. Returns { str, best } or null.
  function generate(seed, lo, hi, opts = {}) {
    const R = rng(seed), tries = opts.tries || 60, cap = opts.cap || 120000;
    const [cMin, cMax] = opts.count || [8, 12];
    for (let t = 0; t < tries; t++) {
      const blocks = scatter(R, cMin + Math.floor(R() * (cMax - cMin + 1)));
      const ex = explore(blocks, cap);
      if (!ex) continue;
      let top = -1;
      for (let i = 0; i < ex.dist.length; i++) if (ex.dist[i] <= hi && ex.dist[i] > top) top = ex.dist[i];
      if (top < lo) continue;
      const picks = [];
      for (let i = 0; i < ex.dist.length; i++) if (ex.dist[i] === top) picks.push(i);
      const pos = ex.states[picks[Math.floor(R() * picks.length)]];
      const tr = trim(blocks, pos, top);
      // give the blocks tidy letters in reading order
      const str = relabel(toString(tr.blocks, tr.pos));
      const check = solve(parse(str), parse(str).map((b) => b.pos));
      if (!check || check.moves.length !== top) continue;
      return { str, best: top };
    }
    return null;
  }
  function relabel(str) {
    const map = new Map([["x", "x"], [".", "."]]), ids = "abcdefghijklmnopqrstuvw";
    let n = 0;
    return Array.from(str, (ch) => { if (!map.has(ch)) map.set(ch, ids[n++]); return map.get(ch); }).join("");
  }

  root.TOYBOX = { N, EXIT_ROW, GOAL, parse, toString, key, unkey, occupancy, range, moves, solved, solve, rng, generate, explore };
})(typeof self !== "undefined" ? self : globalThis);
