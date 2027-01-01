/* Moon Dials: the puzzle itself, no drawing. Shared by the game (js/app.js) and the checker (tools/check.html).
 *
 * An orrery is a set of nested rings, one painted planet on each. Ring i has n[i] notches; its planet sits on notch
 * pos[i] and must end on notch goal[i] (its dotted silhouette). Each lever turns a group of rings at once:
 * lever = [{ r, s }, ...] turns ring r by s notches (s < 0 turns it backwards).
 *
 * Puzzles are made by scrambling a solved orrery with random lever presses, so every one can be solved. A breadth-first
 * search over every position the levers can reach (a few thousand at most) gives the fewest presses from any position:
 * that is the "best" score and what the Hint button follows. A scramble that is too easy for its difficulty is thrown
 * away (each difficulty has a smallest fewest-presses count), and so is one with a planet already home.
 */
(function (root) {
  "use strict";

  // seeded random numbers (mulberry32), so a seed always makes the same orrery
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const mod = (a, n) => ((a % n) + n) % n;

  // The twelve painted bodies (art.js draws them). Each has its own shape and markings, so no two are told apart by
  // colour alone. The first five ids are the old ones, so old saves still load: ringed is Saturn, striped Jupiter,
  // crater Mercury. Each orrery takes a different few, never the same one twice.
  const PLANETS = ["ringed", "striped", "moon", "crater", "sun", "venus", "earth", "mars", "uranus", "neptune", "pluto", "nebula"];

  // Difficulty rules. rings: how many rings (no size picker since 2026-12-31: Easy and Medium are three rings, Hard is
  // four, and every ring of a difficulty has the same notches, so Hard is more levers to think about, not wrap-around
  // sums). notches: per ring, outermost first. steps: the turns a lever may give a ring. group: how many rings one
  // lever turns. minD / maxD: the fewest presses must be in this range.
  const DIFFS = {
    easy: {
      rings: 3, levers: () => 3, notches: (R) => Array(R).fill(6),
      steps: [1], need: [], group: (R) => (R === 2 ? [1, 2] : [2, 2]),
      minD: (R) => (R === 2 ? 4 : 5), maxD: (R) => (R === 2 ? 8 : 10), scramble: [6, 12],
    },
    medium: {
      rings: 3, levers: (R) => R, notches: (R) => Array(R).fill(8),
      steps: [1, 1, 2], need: [2], group: () => [2, 3],
      minD: (R) => (R === 3 ? 7 : 8), maxD: () => 16, scramble: [12, 24],
    },
    hard: {
      rings: 4, levers: (R) => R, notches: (R) => Array(R).fill(8),
      steps: [1, 1, 2, -1], need: [-1, 2], group: () => [2, 3],
      minD: () => 11, maxD: () => 16, scramble: [16, 32],
    },
  };
  // how many rings a difficulty has; ringCount(size, diff) from before the picker went still works (the size is ignored)
  const ringCount = (a, b) => DIFFS[DIFFS[a] ? a : b].rings;

  // ---------- states ----------
  // A position is one whole number: the notches of every ring, mixed-radix (ring 0 changes fastest).
  function encode(pos, n) { let k = 0, m = 1; for (let i = 0; i < n.length; i++) { k += pos[i] * m; m *= n[i]; } return k; }
  function decode(k, n) { const pos = []; for (let i = 0; i < n.length; i++) { pos.push(k % n[i]); k = Math.floor(k / n[i]); } return pos; }
  function press(pos, lever, n, times = 1) {
    const out = pos.slice();
    for (const { r, s } of lever) out[r] = mod(out[r] + s * times, n[r]);
    return out;
  }
  const solved = (pos, goal) => pos.every((p, i) => p === goal[i]);

  // Fewest presses to the goal from every position that can reach it: a search outwards from the goal with each lever
  // turned backwards. Returns a Map from encoded position to presses.
  function distances(p) {
    const n = p.n, start = encode(p.goal, n), dist = new Map([[start, 0]]), q = [start];
    for (let h = 0; h < q.length; h++) {
      const k = q[h], pos = decode(k, n), d = dist.get(k);
      for (const L of p.levers) {
        const k2 = encode(press(pos, L, n, -1), n);
        if (!dist.has(k2)) { dist.set(k2, d + 1); q.push(k2); }
      }
    }
    return dist;
  }
  function fewest(p, pos, dist) { const d = (dist || distances(p)).get(encode(pos, p.n)); return d === undefined ? -1 : d; }
  // the levers that each take the planets one press nearer home (the Hint button shows the first)
  function bestLevers(p, pos, dist) {
    dist = dist || distances(p);
    const d = dist.get(encode(pos, p.n));
    if (!d) return [];
    return p.levers.map((L, i) => i).filter((i) => dist.get(encode(press(pos, p.levers[i], p.n), p.n)) === d - 1);
  }
  // one shortest way home, as lever numbers (the checker and the "?demo=mid" test page use it)
  function solution(p, pos, dist) {
    dist = dist || distances(p);
    const out = []; let cur = pos.slice();
    for (let guard = 0; guard < 200 && !solved(cur, p.goal); guard++) {
      const b = bestLevers(p, cur, dist); if (!b.length) return null;
      out.push(b[0]); cur = press(cur, p.levers[b[0]], p.n);
    }
    return out;
  }

  // ---------- making an orrery ----------
  function makeLevers(r, D, R) {
    const count = D.levers(R), [gmin, gmax] = D.group(R);
    for (let tries = 0; tries < 400; tries++) {
      const levers = [];
      for (let k = 0; k < count; k++) {
        const g = gmin + Math.floor(r() * (gmax - gmin + 1));
        const rings = [];
        while (rings.length < Math.min(g, R)) { const x = Math.floor(r() * R); if (!rings.includes(x)) rings.push(x); }
        rings.sort((a, b) => a - b);
        levers.push(rings.map((x) => ({ r: x, s: pick(r, D.steps) })));
      }
      // every ring is turned by some lever, no two levers alike, and the special steps this difficulty needs appear
      const covered = new Set(levers.flat().map((t) => t.r));
      if (covered.size < R) continue;
      const sig = levers.map((L) => L.map((t) => `${t.r}:${t.s}`).join(","));
      if (new Set(sig).size < levers.length) continue;
      const steps = levers.flat().map((t) => t.s);
      if (!D.need.every((s) => steps.includes(s))) continue;
      // every ring is turned by at least two levers when there are three rings or more, so the rings are linked
      if (R >= 3 && [...Array(R).keys()].some((i) => levers.filter((L) => L.some((t) => t.r === i)).length < 2)) continue;
      // a backwards turn on every lever would just be a forwards puzzle again: keep the backwards ones to one lever
      if (levers.filter((L) => L.some((t) => t.s < 0)).length > 1) continue;
      // a lever that turns rings both ways is the tricky one; keep its other turns forwards so it can be read
      return levers;
    }
    return null;
  }

  // generate(diff, seed); the older generate(size, diff, seed) still works (the size is ignored)
  function generate(diff, seed, seed2) {
    if (!DIFFS[diff]) { diff = seed; seed = seed2; }
    const D = DIFFS[diff], R = ringCount(diff), r = rng(seed);
    const n = D.notches(R);
    for (let attempt = 0; attempt < 300; attempt++) {
      const levers = makeLevers(r, D, R);
      if (!levers) continue;
      const goal = n.map((k) => Math.floor(r() * k));
      const planets = PLANETS.slice();
      for (let i = 0; i < R; i++) { const j = i + Math.floor(r() * (planets.length - i)); [planets[i], planets[j]] = [planets[j], planets[i]]; }
      planets.length = R;
      const p = { v: 2, diff, seed, n, goal, levers, planets };
      const dist = distances(p);
      // the hardest position these levers allow must reach this difficulty's smallest count
      let far = 0; for (const d of dist.values()) if (d > far) far = d;
      if (far < D.minD(R)) continue;
      // with a backwards lever (Hard), the puzzle must need it: without that lever the way home is longer, or gone
      const back = levers.findIndex((L) => L.some((t) => t.s < 0));
      const noBack = back < 0 ? null : distances({ n, goal, levers: levers.filter((L, i) => i !== back) });
      for (let s = 0; s < 40; s++) {
        // scramble: random lever presses from the solved orrery
        const [lo, hi] = D.scramble, depth = lo + Math.floor(r() * (hi - lo + 1));
        let pos = goal.slice();
        for (let k = 0; k < depth; k++) pos = press(pos, pick(r, levers), n);
        const d = dist.get(encode(pos, n));
        if (d === undefined || d < D.minD(R) || d > D.maxD(R)) continue;
        if (pos.some((x, i) => x === goal[i])) continue;   // no planet starts at home
        if (noBack) { const d2 = noBack.get(encode(pos, n)); if (d2 !== undefined && d2 <= d) continue; }
        p.start = pos; p.best = d; p.attempts = attempt + 1;
        return p;
      }
    }
    throw new Error(`no orrery for ${diff} seed ${seed}`);
  }

  // a saved orrery is checked before it is trusted (a damaged save never stops the game)
  function valid(p) {
    const int = Number.isInteger, arr = Array.isArray;
    if (!p || typeof p !== "object" || !DIFFS[p.diff]) return false;
    // the difficulty's own rings and notches (an orrery from the old size picker or the old mixed-notch Hard is dropped)
    const R = ringCount(p.diff), want = DIFFS[p.diff].notches(R);
    if (!arr(p.n) || p.n.length !== R || !p.n.every((k, i) => k === want[i])) return false;
    const inRange = (a) => arr(a) && a.length === R && a.every((x, i) => int(x) && x >= 0 && x < p.n[i]);
    if (!inRange(p.goal) || !inRange(p.start)) return false;
    // the comet was a planet for a day (2026-12-31); a saved orrery with one gets Pluto in its place
    if (arr(p.planets) && p.planets.includes("comet") && !p.planets.includes("pluto")) p.planets = p.planets.map((x) => (x === "comet" ? "pluto" : x));
    if (!arr(p.planets) || p.planets.length !== R || !p.planets.every((x) => PLANETS.includes(x))) return false;
    if (!arr(p.levers) || p.levers.length < 2 || p.levers.length > 5) return false;
    if (!p.levers.every((L) => arr(L) && L.length >= 1 && L.every((t) => t && int(t.r) && t.r >= 0 && t.r < R && int(t.s) && t.s !== 0 && Math.abs(t.s) <= 3))) return false;
    return int(p.best) && fewest(p, p.start) === p.best;
  }

  const api = { rng, PLANETS, DIFFS, ringCount, encode, decode, press, solved, distances, fewest, bestLevers, solution, generate, valid, mod };
  root.Orrery = api;
})(typeof self !== "undefined" ? self : this);
