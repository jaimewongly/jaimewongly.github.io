/* Just a Splash: the pouring rules, the shortest-pour solver and the puzzle maker (no drawing here).
 *
 * A puzzle is a row of unmarked jugs with whole-cup sizes, an order (or two on Master) and a drink.
 * The moves, each one "pour" on the counter:
 *   "f<i>"     fill jug i from the tap, to the brim
 *   "t<i>"     tip jug i out into the sink
 *   "p<i><j>"  pour jug i into jug j, until j is full or i is empty
 * An order is served when a jug holds exactly its amount (Master: two orders, in two different jugs at once).
 * Par is the fewest pours, found by a breadth-first search over every way the jugs can be filled. */
(function () {
  "use strict";

  function rng(seed) {   // mulberry32: the same seed always makes the same puzzle
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  const DIFFS = {
    // n: how many jugs; caps: the smallest and biggest jug; par: the fewest pours allowed; fresh: chance the biggest
    // jug starts full (a fresh pot already brewed)
    easy:   { n: [2],    caps: [2, 8],  par: [3, 6],  fresh: 0 },
    medium: { n: [3],    caps: [2, 10], par: [6, 8],  fresh: 0.3 },
    hard:   { n: [3, 3, 4], caps: [3, 13], par: [8, 12], par4: [7, 11], fresh: 0.3 },   // four jugs give more ways round, so a shorter best
    master: { n: [3, 4], caps: [3, 12], caps4: 11, par: [7, 12], fresh: 0.25, two: true },
  };
  const DRINKS = ["tea", "chocolate", "lemonade", "pinkmilk", "mint"];   // (milk is too close to clear glass to read)
  const ORDER = { easy: 0, medium: 1, hard: 2, master: 3 };

  // the moves from one fill state: [move, next state]; a move that changes nothing is not a move
  function moves(caps, a) {
    const out = [], n = caps.length;
    for (let i = 0; i < n; i++) {
      if (a[i] < caps[i]) { const b = a.slice(); b[i] = caps[i]; out.push(["f" + i, b]); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j || !a[i] || a[j] >= caps[j]) continue;
      const m = Math.min(a[i], caps[j] - a[j]), b = a.slice(); b[i] -= m; b[j] += m;
      out.push(["p" + i + j, b]);
    }
    for (let i = 0; i < n; i++) if (a[i]) { const b = a.slice(); b[i] = 0; out.push(["t" + i, b]); }
    return out;
  }
  // one move, or null if it's not allowed (or would change nothing)
  function apply(caps, a, mv) {
    if (typeof mv !== "string") return null;
    const k = mv[0], i = +mv[1], j = +mv[2], n = caps.length;
    if (!(i >= 0 && i < n)) return null;
    const b = a.slice();
    if (k === "f") { if (a[i] >= caps[i] || mv.length !== 2) return null; b[i] = caps[i]; return b; }
    if (k === "t") { if (!a[i] || mv.length !== 2) return null; b[i] = 0; return b; }
    if (k === "p") {
      if (mv.length !== 3 || !(j >= 0 && j < n) || i === j || !a[i] || a[j] >= caps[j]) return null;
      const m = Math.min(a[i], caps[j] - a[j]); b[i] -= m; b[j] += m; return b;
    }
    return null;
  }
  const keyOf = (a) => a.join(",");

  // is every order served by this fill state? Master: the two orders in two different jugs
  function served(orders, a) {
    if (orders.length === 1) return a.indexOf(orders[0]) >= 0;
    for (let i = 0; i < a.length; i++) if (a[i] === orders[0]) for (let j = 0; j < a.length; j++) if (j !== i && a[j] === orders[1]) return [i, j];
    return false;
  }
  // which jug serves which order (for the win show): [jug for order 0, jug for order 1]
  function servers(orders, a) {
    if (orders.length === 1) return [a.indexOf(orders[0])];
    const s = served(orders, a); return s || [];
  }

  // the shortest list of pours from fill state a to a served order (null if none, which never happens: every jug can
  // be tipped out and started again)
  function solve(p, a) {
    const caps = p.caps, start = keyOf(a);
    if (served(p.orders, a)) return [];
    const prev = new Map([[start, null]]), q = [a];
    for (let h = 0; h < q.length; h++) {
      const cur = q[h], ck = keyOf(cur);
      for (const [mv, b] of moves(caps, cur)) {
        const bk = keyOf(b);
        if (prev.has(bk)) continue;
        prev.set(bk, [ck, mv]);
        if (served(p.orders, b)) {
          const path = []; let k = bk;
          while (prev.get(k)) { const [pk, m] = prev.get(k); path.unshift(m); k = pk; }
          return path;
        }
        q.push(b);
      }
    }
    return null;
  }

  // every fill state reachable from the start, with its fewest pours. States are numbered (each jug one digit, in
  // base size + 1), so the search runs on plain number arrays: fast enough for four jugs on a phone.
  function reach(caps, start) {
    const n = caps.length, mul = [], R = caps.map((c) => c + 1);
    let total = 1;
    for (let i = 0; i < n; i++) { mul.push(total); total *= R[i]; }
    const enc = (a) => a.reduce((t, x, i) => t + x * mul[i], 0);
    const dist = new Int16Array(total).fill(-1), q = new Int32Array(total), a = new Array(n);
    let head = 0, tail = 0;
    const s0 = enc(start); dist[s0] = 0; q[tail++] = s0;
    while (head < tail) {
      const c = q[head++], d = dist[c] + 1;
      for (let i = 0, r = c; i < n; i++) { a[i] = r % R[i]; r = (r - a[i]) / R[i]; }
      const push = (code) => { if (dist[code] < 0) { dist[code] = d; q[tail++] = code; } };
      for (let i = 0; i < n; i++) {
        if (a[i] < caps[i]) push(c + (caps[i] - a[i]) * mul[i]);
        if (a[i]) push(c - a[i] * mul[i]);
        if (!a[i]) continue;
        for (let j = 0; j < n; j++) {
          if (j === i || a[j] >= caps[j]) continue;
          const m = Math.min(a[i], caps[j] - a[j]);
          push(c - m * mul[i] + m * mul[j]);
        }
      }
    }
    const states = [];
    for (let k = 0; k < tail; k++) {
      const c = q[k], st = new Array(n);
      for (let i = 0, r = c; i < n; i++) { st[i] = r % R[i]; r = (r - st[i]) / R[i]; }
      states.push([st, dist[c]]);
    }
    return states;
  }

  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function shuffle(r, list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // jug shapes by size: small ones are mugs and bottles, middling ones teapots and jars, big ones jugs and pitchers
  function kindsFor(r, caps) {
    const pools = (c) => c <= 3 ? ["mug", "bottle"] : c <= 5 ? ["teapot", "jar", "bottle"] : c <= 8 ? ["teapot", "jar", "jug"] : ["pitcher", "jug", "jar"];
    const used = new Set();
    return caps.map((c) => {
      const pool = pools(c), fresh = shuffle(r, pool).find((k) => !used.has(k)) || pick(r, pool);
      used.add(fresh); return fresh;
    });
  }

  // make one puzzle: random jug sizes, then the order with the longest fewest-pours inside the difficulty's range
  function generate(diff, seed, friends) {
    const D = DIFFS[diff] || DIFFS.easy, r = rng(seed);
    let best = null;
    const n = pick(r, D.n);   // how many jugs: chosen once, so a four-jug puzzle isn't given up for an easier find
    for (let tries = 0; tries < 400; tries++) {
      const lo = D.caps[0], hi = n === 4 && D.caps4 ? D.caps4 : D.caps[1];
      const all = shuffle(r, Array.from({ length: hi - lo + 1 }, (_, k) => lo + k));
      const caps = all.slice(0, n);
      if (Math.max(...caps) < 4) continue;
      const fresh = r() < D.fresh, big = caps.indexOf(Math.max(...caps));
      const start = caps.map((c, i) => (fresh && i === big ? c : 0));
      const states = reach(caps, start);
      // the fewest pours for each order (or pair of orders)
      const par = new Map();
      for (const [s, d] of states) {
        if (D.two) {
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            if (i === j || !s[i] || !s[j] || s[i] < s[j]) continue;   // the bigger order first; never two of a size jug can't tell apart
            const k = s[i] + "," + s[j];
            if (!par.has(k) || par.get(k) > d) par.set(k, d);
          }
        } else {
          for (let i = 0; i < n; i++) if (s[i] && (!par.has(String(s[i])) || par.get(String(s[i])) > d)) par.set(String(s[i]), d);
        }
      }
      const range = (n === 4 && D.par4) || D.par;
      const fits = [...par].filter(([k, d]) => {
        if (d < range[0] || d > range[1]) return false;
        const o = k.split(",").map(Number);
        if (o.some((x) => caps.includes(x))) return false;   // an order the size of a jug is one fill: too easy
        if (o.length === 2 && o[0] === o[1]) return false;
        return true;
      });
      if (!fits.length) {
        // keep the hardest one seen, in case no try lands in the range
        const any = [...par].filter(([k]) => !k.split(",").map(Number).some((x) => caps.includes(x))).sort((x, y) => y[1] - x[1])[0];
        if (any && (!best || any[1] > best.par)) best = { caps, start, orders: any[0].split(",").map(Number), par: any[1] };
        continue;
      }
      // lean to the harder end of the range, with some spread
      fits.sort((x, y) => y[1] - x[1]);
      const [k, d] = fits[Math.floor(r() * Math.min(fits.length, 3))];
      best = { caps, start, orders: k.split(",").map(Number), par: d };
      break;
    }
    // the jugs stand on the counter in a shuffled order (not always smallest to biggest)
    const order = shuffle(r, best.caps.map((_, i) => i));
    const caps = order.map((i) => best.caps[i]), start = order.map((i) => best.start[i]);
    const p = { v: 1, diff, seed, caps, start, orders: best.orders, par: best.par, drink: pick(r, DRINKS), kinds: kindsFor(r, caps) };
    const cast = (friends && friends.length ? friends : ["capy"]).slice();
    p.friends = shuffle(r, cast).slice(0, p.orders.length);
    p.sol = solve(p, p.start);
    p.par = p.sol.length;
    return p;
  }

  // replay a list of pours from the start: { a: fill state, ok: every pour allowed, won }
  function replay(p, path) {
    let a = p.start.slice(), ok = true;
    for (const mv of path) { const b = apply(p.caps, a, mv); if (!b) { ok = false; break; } a = b; }
    return { a, ok, won: ok && !!served(p.orders, a) };
  }
  function valid(p) {
    try {
      if (!p || typeof p !== "object" || p.v !== 1 || !DIFFS[p.diff]) return false;
      const n = p.caps.length;
      if (n < 2 || n > 4 || !p.caps.every((c) => Number.isInteger(c) && c >= 1 && c <= 15)) return false;
      if (!Array.isArray(p.start) || p.start.length !== n || !p.start.every((x, i) => Number.isInteger(x) && x >= 0 && x <= p.caps[i])) return false;
      if (!Array.isArray(p.orders) || !(p.orders.length === 1 || p.orders.length === 2) || !p.orders.every((x) => Number.isInteger(x) && x > 0)) return false;
      if (!DRINKS.includes(p.drink) || !Array.isArray(p.kinds) || p.kinds.length !== n || !Array.isArray(p.friends)) return false;
      if (!Array.isArray(p.sol) || !replay(p, p.sol).won || p.par !== p.sol.length) return false;
      return true;
    } catch (e) { return false; }
  }

  window.Splash = { DIFFS, DRINKS, ORDER, rng, moves, apply, served, servers, solve, generate, replay, valid };
})();
