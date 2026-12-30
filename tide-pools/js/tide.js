/* Tide Pools: the rules, the puzzle maker and the solver.
 *
 * The rules. A grid of rocks (each with a height) and open water. A hermit crab starts on its home rock, the highest.
 * Every step the crab takes, the tide rises one level. A rock whose height is at or below the tide is under water. The
 * crab steps to a rock next to it (up, down, left or right), and the tide rises as it lands, so it can only land on a
 * rock taller than the tide after the step: with the tide at T, rocks of height T + 1 go under with the next step
 * (the game tints them) and can't be stepped onto. Landing on a shell picks it up. Collect every shell and get back
 * to the home rock to win. Some water cells hold a current (an arrow): stepping into one carries the crab along it,
 * in one step, to the rock where it ends (never against the arrow).
 *
 * Why earliest is best: rocks only ever sink, so any route that works from tide T also works from any lower tide.
 * The solver can keep only the first time it reaches each (rock, shells held) pair, and a breadth-first search gives
 * the fewest steps (the par). tools/check.html proves every puzzle again with a separate solver.
 *
 * A puzzle: { w, h, size, diff, seed, hts: [height per cell, 0 = water], cur: "..NES.." (a current per cell, "." none),
 *   shells: [cell, ...], kinds: [shell look, ...], home: cell, par, sol: [cell after each step, ...] }.
 */
(function () {
  "use strict";
  function rng(seed) {   // mulberry32: a seed always makes the same beach
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // columns x rows; 7 x 8 is the biggest (Jaime's phone rule)
  const SIZES = { small: { w: 5, h: 6 }, big: { w: 7, h: 8 } };
  // shells: how many; slack: spare tide on the rocks along the made route; home: spare steps on the home rock;
  // currents: how many; need: how much longer than the tide-free route the par must be (the tide must matter)
  const DIFFS = {
    easy:   { shells: { small: [2, 2], big: [3, 3] }, slack: 3, home: 3, currents: { small: [0, 0], big: [0, 0] }, need: 0, low: 0.45, par: { small: [5, 10], big: [9, 14] } },
    medium: { shells: { small: [3, 3], big: [3, 4] }, slack: 1, home: 1, currents: { small: [0, 1], big: [1, 1] }, need: 1, low: 0.6, par: { small: [8, 14], big: [12, 20] } },
    hard:   { shells: { small: [3, 4], big: [4, 5] }, slack: 0, home: 0, currents: { small: [1, 1], big: [1, 2] }, need: 2, low: 0.75, par: { small: [10, 16], big: [15, 24] } },
  };
  const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const BACK = { N: "S", S: "N", E: "W", W: "E" };
  const KINDS = 4;   // shell looks (art.js)

  function nb(p, i, d) {
    const x = i % p.w + DIRS[d][0], y = (i / p.w | 0) + DIRS[d][1];
    return x < 0 || y < 0 || x >= p.w || y >= p.h ? -1 : y * p.w + x;
  }
  // where a step from cell i in direction d lands with the tide at T, or -1. ride: the current cells passed over.
  function land(p, i, d, T, ride) {
    const n = nb(p, i, d);
    if (n < 0) return -1;
    if (p.hts[n] > 0) return p.hts[n] > T + 1 ? n : -1;
    const c0 = p.cur[n];
    if (c0 === "." || c0 === BACK[d]) return -1;   // open water, or swimming against the current
    let c = n;
    for (let k = 0; k < 12; k++) {
      if (ride) ride.push(c);
      const nx = nb(p, c, p.cur[c]);
      if (nx < 0 || nx === i) return -1;
      if (p.hts[nx] > 0) return p.hts[nx] > T + 1 ? nx : -1;
      if (p.cur[nx] === ".") return -1;
      c = nx;
    }
    return -1;
  }
  // every step the crab can take from cell i at tide T: [{ d, to }]
  function moves(p, i, T) {
    const out = [];
    for (const d of "NESW") { const to = land(p, i, d, T); if (to >= 0 && to !== i) out.push({ d, to }); }
    return out;
  }
  const shellBit = (p, i) => { const k = p.shells.indexOf(i); return k < 0 ? 0 : 1 << k; };
  // the shells held after walking a route (cells after each step) from home
  function maskOf(p, path) { let m = 0; for (const i of path) m |= shellBit(p, i); return m; }

  // fewest steps from (pos, mask, T) to home with every shell; returns { n, path } or null.
  // noTide: every rock stays dry (the tide-free route, used to make sure the tide matters).
  function solve(p, pos = p.home, mask = 0, T = 0, noTide = false) {
    const full = (1 << p.shells.length) - 1, M = 1 << p.shells.length;
    if (pos === p.home && mask === full && T > 0) return { n: 0, path: [] };
    const seen = new Uint8Array(p.w * p.h * M), par = new Map();
    let layer = [pos * M + mask], t = T;
    seen[pos * M + mask] = 1;
    const tide = noTide ? () => 0 : (x) => x;
    while (layer.length && t < 200) {
      const next = [];
      for (const s of layer) {
        const at = (s / M) | 0, m = s % M;
        for (const d of "NESW") {
          const to = land(p, at, d, tide(t));
          if (to < 0 || to === at) continue;
          const m2 = m | shellBit(p, to), k = to * M + m2;
          if (seen[k]) continue;
          seen[k] = 1; par.set(k, s);
          if (to === p.home && m2 === full) {
            const path = []; let c = k;
            while (c !== pos * M + mask) { path.push((c / M) | 0); c = par.get(c); }
            return { n: path.length, path: path.reverse() };
          }
          next.push(k);
        }
      }
      layer = next; t++;
    }
    return null;
  }

  // how many orders of collecting the shells still get home in time (up to cap), each leg the earliest way
  function orders(p, cap = 99) {
    const n = p.shells.length;
    let count = 0;
    function leg(from, T, target, mask) {   // earliest arrival at target from (from, T), passing only dry rocks
      let layer = [from], t = T; const seen = new Set([from]);
      while (layer.length && t < 200) {
        const next = [];
        for (const a of layer) for (const d of "NESW") {
          const to = land(p, a, d, t);
          if (to < 0 || seen.has(to)) continue;
          if (to === target) return t + 1;
          const b = shellBit(p, to);
          if (b && !(mask & b)) continue;   // another shell on the way would change the order
          seen.add(to); next.push(to);
        }
        layer = next; t++;
      }
      return -1;
    }
    (function go(at, T, mask, k) {
      if (count >= cap) return;
      if (k === n) { if (leg(at, T, p.home, mask) >= 0) count++; return; }
      for (let j = 0; j < n; j++) {
        if (mask & (1 << j)) continue;
        const t2 = leg(at, T, p.shells[j], mask);
        if (t2 >= 0) go(p.shells[j], t2, mask | (1 << j), k + 1);
      }
    })(p.home, 0, 0, 0);
    return count;
  }

  /* ---------- making a beach ---------- */
  function tryMake(size, diff, r, strict) {
    const { w, h } = SIZES[size], D = DIFFS[diff], N = w * h;
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    const hts = new Array(N).fill(0), cur = new Array(N).fill(".");
    // 1. the rocks: grown out from the home rock, so they all join up (about 60% of the beach)
    const home = ri(0, N - 1), want = Math.round(N * (0.56 + r() * 0.1));
    const rock = new Set([home]), edge = [home];
    const p = { w, h, size, diff, hts, cur };
    while (rock.size < want && edge.length) {
      const a = edge[Math.floor(r() * edge.length)], d = "NESW"[ri(0, 3)], n = nb(p, a, d);
      if (n < 0 || rock.has(n)) { if (r() < 0.08) edge.splice(edge.indexOf(a), 1); continue; }
      // keep a little open water inside: don't fill a 2x2 block solid too often
      rock.add(n); edge.push(n);
    }
    rock.forEach((i) => { hts[i] = 1; });
    // 2. the currents: short straight runs of water ending at a rock, which can be entered from a rock
    const nCur = ri(...D.currents[size]);
    for (let k = 0, tries = 0; k < nCur && tries < 80; tries++) {
      const c = ri(0, N - 1), d = "NESW"[ri(0, 3)];
      if (hts[c] || cur[c] !== ".") continue;
      const end = nb(p, c, d);
      if (end < 0 || !hts[end]) continue;
      const run = [c], up = nb(p, c, BACK[d]);
      if (up >= 0 && !hts[up] && cur[up] === "." && r() < 0.5) run.push(up);
      const first = run[run.length - 1];
      // a rock to step in from: behind the run's start, or beside it
      const entry = "NESW".split("").filter((e) => e !== d).map((e) => nb(p, first, e)).filter((x) => x >= 0 && hts[x]);
      if (!entry.length || entry.every((x) => x === end)) continue;
      run.forEach((x) => { cur[x] = d; });
      k++;
    }
    // 3. the shells, spread out and away from home
    const nShell = ri(...D.shells[size]), rocks = [...rock].filter((i) => i !== home);
    const dist = (a, b) => Math.abs(a % w - b % w) + Math.abs((a / w | 0) - (b / w | 0));
    const shells = [];
    for (let tries = 0; shells.length < nShell && tries < 200; tries++) {
      const c = rocks[ri(0, rocks.length - 1)];
      if (dist(c, home) < 2 || shells.some((s) => dist(s, c) < 2)) continue;
      shells.push(c);
    }
    if (shells.length < nShell) return null;
    p.shells = shells; p.home = home;
    // 4. a route: the shells in a random order, each leg a shortest walk (ties broken at random), then home again
    const order = shells.slice().sort(() => r() - 0.5);
    const route = [];
    let at = home;
    for (const goal of [...order, home]) {
      const prev = new Map([[at, -1]]); let layer = [at];
      while (layer.length && !prev.has(goal)) {
        const next = [];
        for (const a of layer) for (const d of "NESW".split("").sort(() => r() - 0.5)) {
          const to = land(p, a, d, -9);
          if (to < 0 || prev.has(to)) continue;
          prev.set(to, a); next.push(to);
        }
        layer = next;
      }
      if (!prev.has(goal)) return null;
      const leg = []; for (let c = goal; c !== at; c = prev.get(c)) leg.push(c);
      route.push(...leg.reverse()); at = goal;
    }
    const L = route.length;
    if (L < 4) return null;
    // 5. the heights: each rock on the route stays dry a little past its last visit; the others are mostly low,
    //    so they make shortcuts that close early
    const last = new Map(); route.forEach((c, t) => last.set(c, t + 1));
    const top = L + 1 + D.home;
    rock.forEach((i) => {
      if (i === home) hts[i] = top;
      else if (last.has(i)) hts[i] = Math.min(top - 1, last.get(i) + 1 + ri(0, D.slack));
      else hts[i] = Math.max(2, Math.min(top - 1, 2 + Math.floor(Math.pow(r(), 1 + D.low * 2) * (L * 0.9))));
    });
    // 6. the par, and how much the tide matters
    const s = solve(p);
    if (!s) return null;
    const free = solve(p, home, 0, 0, true);
    if (!free) return null;
    p.par = s.n; p.sol = s.path;
    if (strict) {
      if (s.n - free.n < D.need) return null;
      if (diff !== "easy" && orders(p, 3) > (diff === "hard" ? 1 : 2)) return null;
      if (p.cur.some((c) => c !== ".") && diff !== "easy" && !usesRide(p, p.sol)) return null;
      const [lo, hi] = D.par[size];
      if (s.n < lo || s.n > hi) return null;
    }
    p.kinds = shells.map((_, k) => (k + Math.floor(r() * KINDS)) % KINDS);
    p.cur = cur.join("");
    p.hts = hts.slice();
    return p;
  }
  // does a route ride a current anywhere?
  function usesRide(p, path) {
    let at = p.home;
    for (const c of path) { if (Math.abs(at % p.w - c % p.w) + Math.abs((at / p.w | 0) - (c / p.w | 0)) !== 1) return true; at = c; }
    return false;
  }
  function generate(size, diff, seed) {
    if (!SIZES[size]) size = "small";
    if (!DIFFS[diff]) diff = "easy";
    let loose = null;
    for (let attempt = 0; attempt < 1500; attempt++) {
      const r = rng((seed >>> 0) + attempt * 7919);
      const p = tryMake(size, diff, r, true);
      if (p) { p.seed = seed >>> 0; return p; }
      if (!loose && attempt > 200) { const q = tryMake(size, diff, rng((seed >>> 0) + attempt * 104729), false); if (q) loose = q; }
    }
    for (let attempt = 0; !loose && attempt < 500; attempt++) loose = tryMake(size, diff, rng((seed >>> 0) + attempt * 31337), false);
    loose.seed = seed >>> 0;
    return loose;
  }

  // a saved puzzle is checked before it's used, so a damaged save never breaks the game
  function valid(p) {
    try {
      if (!p || !SIZES[p.size] || !DIFFS[p.diff]) return false;
      const { w, h } = SIZES[p.size], N = w * h;
      if (p.w !== w || p.h !== h || !Array.isArray(p.hts) || p.hts.length !== N || typeof p.cur !== "string" || p.cur.length !== N) return false;
      if (!p.hts.every((x) => Number.isInteger(x) && x >= 0 && x < 200)) return false;
      if (![...p.cur].every((c, i) => c === "." || (DIRS[c] && p.hts[i] === 0))) return false;
      if (!Number.isInteger(p.home) || !(p.hts[p.home] > 0) || p.hts.some((x, i) => i !== p.home && x >= p.hts[p.home])) return false;
      if (!Array.isArray(p.shells) || !p.shells.length || p.shells.length > 6) return false;
      if (!p.shells.every((i) => Number.isInteger(i) && p.hts[i] > 0 && i !== p.home)) return false;
      if (new Set(p.shells).size !== p.shells.length) return false;
      if (!Array.isArray(p.kinds) || p.kinds.length !== p.shells.length) return false;
      if (!Array.isArray(p.sol) || p.sol.length !== p.par) return false;
      return replay(p, p.sol).won;
    } catch (e) { return false; }
  }
  // walk a route from home: { ok (every step legal), at, mask, T, won }
  function replay(p, path) {
    let at = p.home, mask = 0, T = 0;
    for (const c of path) {
      const m = moves(p, at, T).find((x) => x.to === c);
      if (!m) return { ok: false, at, mask, T, won: false };
      at = c; mask |= shellBit(p, c); T++;
    }
    return { ok: true, at, mask, T, won: at === p.home && mask === (1 << p.shells.length) - 1 && T > 0 };
  }

  globalThis.Tide = { SIZES, DIFFS, DIRS, BACK, KINDS, rng, nb, land, moves, shellBit, maskOf, solve, orders, generate, valid, replay, usesRide };
})();
