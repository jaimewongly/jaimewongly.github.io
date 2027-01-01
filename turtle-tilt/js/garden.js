/* Turtle Tilt: the puzzle. A garden grid after the rain; tilting it slides every snail at once until it bumps into the
 * garden's edge, a boulder, a tree stump, a log or another snail (sticky moss stops a snail on the spot). Each snail must
 * end on its own mailbox. Puzzles are made from a random garden: a breadth-first search over every way the snails can
 * be tilted finds the positions they can reach, and the mailboxes go where the snails can first be found after the
 * right number of tilts, so the fewest tilts is known exactly. Only gardens with no dead ends are kept: from anywhere
 * the snails can get to, they can still get home (so the Hint always works and nothing is ever lost).
 *
 * A puzzle: { w, h, cells, start: [cell], homes: [cell], best, size, diff, seed }. cells is a string, one letter a cell,
 * row by row: "." grass, "~" a puddle (grass to a snail), "m" moss (sticky), "o" a boulder, "p" a tree stump, "l" a log. */
self.Garden = (function () {   // self: the page, or the worker that makes gardens
  "use strict";
  const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
  const DIR_LIST = ["up", "right", "down", "left"];
  const SIZES = { small: { w: 5, h: 5 }, big: { w: 6, h: 7 } };
  const DIFFS = {
    easy: { snails: { small: 2, big: 2 }, moves: [4, 6], rocks: { small: [4, 6], big: [7, 9] }, moss: 0 },
    medium: { snails: { small: 3, big: 3 }, moves: [6, 9], rocks: { small: [4, 6], big: [7, 10] }, moss: 0 },
    hard: { snails: { small: 3, big: 4 }, moves: [8, 13], rocks: { small: [4, 6], big: [7, 10] }, moss: 2 },
  };
  const BLOCK = { o: 1, p: 1, l: 1 };
  const LIMIT = 400000;   // states: far more than any garden reaches, a safety stop

  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return function () { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // tilt the garden: every snail slides, the one in front first, until something stops it
  function tilt(p, pos, dir) {
    const [dx, dy] = DIRS[dir], w = p.w, h = p.h, out = pos.slice();
    const order = pos.map((c, i) => i).sort((a, b) => {
      const ka = (pos[a] % w) * dx + Math.floor(pos[a] / w) * dy, kb = (pos[b] % w) * dx + Math.floor(pos[b] / w) * dy;
      return kb - ka;
    });
    const taken = new Set();
    for (const i of order) {
      let x = pos[i] % w, y = Math.floor(pos[i] / w);
      for (;;) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) break;
        const n = ny * w + nx;
        if (BLOCK[p.cells[n]] || taken.has(n)) break;
        x = nx; y = ny;
        if (p.cells[n] === "m") break;   // moss: the snail sticks where it lands
      }
      out[i] = y * w + x; taken.add(out[i]);
    }
    return out;
  }
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const solved = (p, pos) => same(pos, p.homes);
  const encode = (pos, N) => pos.reduce((n, c, i) => n + c * Math.pow(N, i), 0);
  function decode(code, N, k) { const out = []; for (let i = 0; i < k; i++) { out.push(code % N); code = Math.floor(code / N); } return out; }

  // every position the snails can reach from pos: depth (fewest tilts) and the four tilts out of each
  function explore(p, pos) {
    const N = p.w * p.h, k = pos.length, s0 = encode(pos, N);
    const depth = new Map([[s0, 0]]), next = new Map(), order = [s0];
    for (let q = 0; q < order.length && order.length < LIMIT; q++) {
      const s = order[q], cur = decode(s, N, k), d = depth.get(s), outs = [];
      for (const dir of DIR_LIST) {
        const t = encode(tilt(p, cur, dir), N);
        outs.push(t);
        if (!depth.has(t)) { depth.set(t, d + 1); order.push(t); }
      }
      next.set(s, outs);
    }
    return { depth, next, order, N, k };
  }
  // how many tilts from every explored position to the goal (missing = it can't get there)
  function toGoal(g, goal) {
    const back = new Map();
    g.next.forEach((outs, s) => outs.forEach((t) => { if (t === s) return; let l = back.get(t); if (!l) back.set(t, (l = [])); l.push(s); }));
    const left = new Map([[goal, 0]]), q = [goal];
    for (let i = 0; i < q.length; i++) {
      const t = q[i], d = left.get(t);
      (back.get(t) || []).forEach((s) => { if (!left.has(s)) { left.set(s, d + 1); q.push(s); } });
    }
    return left;
  }
  // the fewest tilts from pos to the homes (-1 if they can't get there): a plain search, for the checker and the saves
  function fewest(p, pos) {
    const N = p.w * p.h, goal = encode(p.homes, N), s0 = encode(pos, N);
    if (s0 === goal) return 0;
    const seen = new Map([[s0, 0]]), q = [pos];
    for (let i = 0; i < q.length && seen.size < LIMIT; i++) {
      const cur = q[i], d = seen.get(encode(cur, N));
      for (const dir of DIR_LIST) {
        const nx = tilt(p, cur, dir), c = encode(nx, N);
        if (seen.has(c)) continue;
        if (c === goal) return d + 1;
        seen.set(c, d + 1); q.push(nx);
      }
    }
    return -1;
  }
  // the helper for a puzzle in play: distances home from every position the snails can reach from the start
  function solver(p) {
    const g = explore(p, p.start), N = g.N, left = toGoal(g, encode(p.homes, N));
    return {
      left: (pos) => { const d = left.get(encode(pos, N)); return d == null ? -1 : d; },
      // the tilts that make progress home from pos (shortest way), in DIR_LIST order
      best(pos) {
        const d = left.get(encode(pos, N)); if (d == null || d === 0) return [];
        return DIR_LIST.filter((dir) => left.get(encode(tilt(p, pos, dir), N)) === d - 1);
      },
      way(pos) { const out = []; let cur = pos.slice(); for (let i = 0; i < 60; i++) { const b = this.best(cur); if (!b.length) break; out.push(b[0]); cur = tilt(p, cur, b[0]); } return out; },
    };
  }

  function makeGarden(w, h, D, size, r) {
    const cells = new Array(w * h).fill(".");
    const free = () => cells.map((c, i) => (c === "." ? i : -1)).filter((i) => i >= 0);
    const pick = (list) => list[Math.floor(r() * list.length)];
    const [lo, hi] = D.rocks[size], nRocks = lo + Math.floor(r() * (hi - lo + 1));
    for (let k = 0; k < nRocks; k++) {
      const f = free(); if (!f.length) break;
      const roll = r();
      cells[pick(f)] = roll < 0.45 ? "o" : roll < 0.75 ? "p" : "l";
    }
    for (let k = 0; k < D.moss; k++) { const f = free(); cells[pick(f)] = "m"; }
    const nPud = 1 + Math.floor(r() * 2);
    for (let k = 0; k < nPud; k++) { const f = free(); cells[pick(f)] = "~"; }
    return cells.join("");
  }
  // every walkable cell joined up (no sealed-off corner)
  function joined(p) {
    const ok = (i) => !BLOCK[p.cells[i]];
    const all = [...p.cells].map((c, i) => i).filter(ok); if (!all.length) return false;
    const seen = new Set([all[0]]), q = [all[0]];
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % p.w, y = Math.floor(c / p.w);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, n = ny * p.w + nx; if (nx >= 0 && ny >= 0 && nx < p.w && ny < p.h && ok(n) && !seen.has(n)) { seen.add(n); q.push(n); } });
    }
    return seen.size === all.length;
  }

  // homes bunched up (side by side, or all on one row or column) look samey: a small penalty, so spread ones come first
  function bunched(pos, w) {
    let n = 0;
    for (let a = 0; a < pos.length; a++) for (let b = a + 1; b < pos.length; b++) {
      const dx = Math.abs((pos[a] % w) - (pos[b] % w)), dy = Math.abs(Math.floor(pos[a] / w) - Math.floor(pos[b] / w));
      if (dx + dy === 1) n += 1.5;
    }
    if (new Set(pos.map((c) => Math.floor(c / w))).size === 1 || new Set(pos.map((c) => c % w)).size === 1) n += 2;
    return n;
  }
  function generate(size, diff, seed) {
    const S = SIZES[size] || SIZES.small, D = DIFFS[diff] || DIFFS.easy, k = D.snails[size] || 2;
    const [lo, hi] = D.moves;
    let fallback = null;
    for (let attempt = 0; attempt < 400; attempt++) {
      const r = rng((seed >>> 0) + attempt * 7919);
      const p = { w: S.w, h: S.h, cells: makeGarden(S.w, S.h, D, size, r), start: [], homes: [], best: 0, size, diff, seed: seed >>> 0 };
      if (!joined(p)) continue;
      const open = [...p.cells].map((c, i) => (c === "." || c === "~" ? i : -1)).filter((i) => i >= 0);
      for (let i = 0; i < k; i++) { let c; do { c = open[Math.floor(r() * open.length)]; } while (p.start.includes(c)); p.start.push(c); }
      const g = explore(p, p.start);
      if (g.order.length >= LIMIT) continue;
      // the candidate homes: positions first reached after lo..hi tilts, every snail away from its start,
      // no mailbox on moss or a puddle
      const cands = [];
      g.depth.forEach((d, s) => {
        if (d < lo || d > hi) return;
        const pos = decode(s, g.N, k);
        if (pos.some((c, i) => c === p.start[i] || p.cells[c] !== ".")) return;
        cands.push([d, s, r() + bunched(pos, p.w)]);
      });
      if (!cands.length) continue;
      // aim for a par in the upper half of the range (a different one each garden), the nearest below it otherwise
      const want = Math.ceil((lo + hi) / 2) + Math.floor(r() * (hi - Math.ceil((lo + hi) / 2) + 1));
      const gap = (d) => (d <= want ? want - d : 10 + d - want);
      cands.sort((a, b) => gap(a[0]) + a[2] - gap(b[0]) - b[2]);
      // try a few of the nearest: keep the first with no dead ends (and, with moss, one that needs the moss)
      const tries = Math.min(cands.length, 6);
      for (let t = 0; t < tries; t++) {
        const [d, s] = cands[t], left = toGoal(g, s);
        if (left.size !== g.depth.size) continue;   // somewhere the snails could get stuck: not this one
        const q = Object.assign({}, p, { homes: decode(s, g.N, k), best: d });
        if (D.moss) { const plain = Object.assign({}, q, { cells: q.cells.replace(/m/g, ".") }), f = fewest(plain, q.start); if (f >= 0 && f <= d) continue; }
        return q;
      }
      if (!fallback) { const [d, s] = cands[0]; fallback = Object.assign({}, p, { homes: decode(s, g.N, k), best: d }); }
    }
    if (fallback) return fallback;
    throw new Error("no garden found");
  }

  // a saved puzzle is safe to play
  function valid(p) {
    if (!p || typeof p !== "object") return false;
    const S = SIZES[p.size]; if (!S || p.w !== S.w || p.h !== S.h) return false;
    if (typeof p.cells !== "string" || p.cells.length !== p.w * p.h || /[^.~mopl]/.test(p.cells)) return false;
    const N = p.w * p.h, okCell = (c) => Number.isInteger(c) && c >= 0 && c < N && !BLOCK[p.cells[c]];
    if (!Array.isArray(p.start) || !Array.isArray(p.homes) || p.start.length !== p.homes.length || p.start.length < 1 || p.start.length > 4) return false;
    if (!p.start.every(okCell) || !p.homes.every(okCell)) return false;
    if (new Set(p.start).size !== p.start.length || new Set(p.homes).size !== p.homes.length) return false;
    return Number.isInteger(p.best) && p.best > 0;
  }

  return { DIRS, DIR_LIST, SIZES, DIFFS, rng, tilt, solved, same, encode, decode, explore, toGoal, fewest, solver, generate, valid, joined };
})();
