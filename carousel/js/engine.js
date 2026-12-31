// Carousel puzzle engine: the board shapes, spinning, scrambling and the shortest-path solver.
// No drawing here. Works in the browser (window.CarouselEngine) and in node (require) for the tools.
(function (root) {
  "use strict";

  // ---------- board shapes ----------
  // Every carousel is a circle of evenly spaced horse spots. Two carousels overlap so that the two
  // points where their circles cross are spots on both: a horse standing there rides whichever one spins.
  // theta = half the angle (seen from a carousel's middle) between the two crossing points; it sets how far
  // apart the middles are (2·cos(theta), in carousel radii) and the spots are lined up so the crossings land on spots.
  const RAD = Math.PI / 180;
  const SHAPES = {
    // two carousels of 6 that just touch (10 spots, 2 shared): the calm, simplified board
    duo6: { n: 6, theta: 30, centres: (d) => [[0, 0], [d, 0]] },
    // two carousels of 8 (14 spots, 2 shared)
    duo8: { n: 8, theta: 45, centres: (d) => [[0, 0], [d, 0]] },
    // three small carousels of 6 in a triangle, one spot shared by all three in the middle (13 spots)
    trio6: { n: 6, theta: 30, centres: (d) => [[0, 0], [d, 0], [d / 2, -d * Math.sqrt(3) / 2]] },
    // two carousels of 12 (22 spots, 2 shared)
    duo12: { n: 12, theta: 45, centres: (d) => [[0, 0], [d, 0]] },
    // three carousels of 12 in a triangle (30 spots, 6 shared)
    trio12: { n: 12, theta: 45, centres: (d) => [[0, 0], [d, 0], [d / 2, -d * Math.sqrt(3) / 2]] },
  };

  const GOLD = 3;   // colour index of the "star horses" that belong on the shared spots

  function buildShape(name) {
    const S = SHAPES[name];
    const d = 2 * Math.cos(S.theta * RAD);
    const centres = S.centres(d);
    const step = 360 / S.n;
    const spots = [];          // {x, y}
    const find = (x, y) => spots.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 1e-6);
    const rings = centres.map(([cx, cy], i) => {
      // line the spots up with the first neighbour's crossing point
      const [nx, ny] = centres[i === 0 ? 1 : 0];
      const toN = Math.atan2(ny - cy, nx - cx) / RAD;
      const off = (((toN + S.theta) % step) + step) % step;
      const ids = [];
      for (let k = 0; k < S.n; k++) {
        const a = (off + k * step) * RAD;
        const x = cx + Math.cos(a), y = cy + Math.sin(a);
        let id = find(x, y);
        if (id < 0) { id = spots.length; spots.push({ x, y }); }
        ids.push(id);
      }
      return { cx, cy, off, ids };
    });
    // which carousels each spot belongs to
    const owners = spots.map(() => []);
    rings.forEach((r, ri) => r.ids.forEach((id) => owners[id].push(ri)));
    // the goal: own spots wear their carousel's colour, shared spots are gold
    const target = owners.map((o) => (o.length > 1 ? GOLD : o[0])).join("");
    let minGap = Infinity;
    for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++)
      minGap = Math.min(minGap, Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y));
    return { name, n: S.n, rings, spots, owners, target, minGap, moves: rings.length * 2 };
  }

  // ---------- rainbow boards (Rainbow loop, chosen by Jaime 2026-12-21) ----------
  // "rb3x5" = 3 bands of 5 horses arching over like a rainbow. Every band is a loop you slide along (the
  // horse leaving one end comes back in at the other), and every ray (one horse from each band) is a loop
  // too: moving a ray out sends each horse one band out and the outside one back in at the bottom.
  // Rings are the bands first (ids left to right; dir +1 slides right), then the rays (ids outside in;
  // dir +1 moves each horse one band in, so "out" is dir -1). Goal: each band one colour.
  const BANDS = [0, 3, 2, 1];   // outside in: coral, gold, mint, blue
  // Easy's little 3x4 rainbow rides red, yellow and blue (Jaime, 2026-12-30) instead of coral, gold and mint.
  // Only which colours sit on which band changes: the moves, the search and the puzzles are the same.
  const BANDS_OF = { rb3x4: [0, 3, 1] };
  function buildRainbow(name) {
    const m = /^rb(\d+)x(\d+)$/.exec(name);
    const R = +m[1], C = +m[2];
    const spots = [], rings = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) spots.push({ r, c });
    for (let r = 0; r < R; r++) rings.push({ kind: "band", r, ids: Array.from({ length: C }, (_, c) => r * C + c) });
    for (let c = 0; c < C; c++) rings.push({ kind: "ray", c, ids: Array.from({ length: R }, (_, r) => r * C + c) });
    const bands = BANDS_OF[name] || BANDS.slice(0, R);
    const target = spots.map((p) => bands[p.r]).join("");
    return { name, rainbow: true, R, C, rings, spots, target, bands, n: C };
  }

  const cache = {};
  const shape = (name) => cache[name] || (cache[name] = /^rb/.test(name) ? buildRainbow(name) : buildShape(name));

  // ---------- spinning ----------
  // a move is [ring, dir]: dir +1 turns the carousel clockwise on screen by one spot, -1 anticlockwise
  // each move's "where does every spot's horse come from" list is worked out once per shape
  function perm(sh, ring, dir) {
    const key = ring * 32 + dir + 16;
    if (!sh.perms) sh.perms = [];
    if (sh.perms[key]) return sh.perms[key];
    const from = sh.spots.map((_, i) => i), ids = sh.rings[ring].ids, n = ids.length;
    for (let k = 0; k < n; k++) from[ids[(((k + dir) % n) + n) % n]] = ids[k];
    return (sh.perms[key] = from);
  }
  function spin(sh, state, ring, dir) {
    const from = perm(sh, ring, dir);
    let o = "";
    for (let i = 0; i < from.length; i++) o += state[from[i]];
    return o;
  }
  // a move is one carousel spin; on a rainbow it is one swipe, which may slide a band or ray several spots
  const allMoves = (sh) => {
    if (sh._mv) return sh._mv;
    const m = [];
    for (let r = 0; r < sh.rings.length; r++) {
      if (!sh.rainbow) { m.push([r, 1], [r, -1]); continue; }
      const k = sh.rings[r].ids.length;
      for (let d = 1; d <= k / 2; d++) { m.push([r, d]); if (d !== k - d) m.push([r, -d]); }
    }
    return (sh._mv = m);
  };
  const score = (sh, state) => { let s = 0; for (let i = 0; i < state.length; i++) if (state[i] === sh.target[i]) s++; return s; };

  // ---------- shortest path (two-way search) ----------
  // Searches out from the puzzle and back from the goal at the same time, so a 14-spin answer only
  // needs two 7-spin searches. Returns the list of moves, [] if solved, or null if it gave up: more than
  // cap boards looked at, or no answer of maxLen spins or fewer.
  function solve(sh, start, cap = 400000, maxLen = 99) {
    const goal = sh.target;
    if (start === goal) return [];
    const moves = allMoves(sh);
    const fw = new Map([[start, null]]), bw = new Map([[goal, null]]);
    let ff = [start], bf = [goal], seen = 2, fd = 0, bd = 0;
    const pathFrom = (meet) => {
      const a = [];
      for (let s = meet; fw.get(s); s = fw.get(s)[0]) a.unshift(fw.get(s)[1]);
      for (let s = meet; bw.get(s); s = bw.get(s)[0]) { const m = bw.get(s)[1]; a.push([m[0], -m[1]]); }
      return a;
    };
    while (ff.length && bf.length) {
      if (fd + bd + 1 > maxLen) return null;
      const fwd = ff.length <= bf.length;
      const front = fwd ? ff : bf, mine = fwd ? fw : bw, other = fwd ? bw : fw, next = [];
      let meet = null;
      for (const s of front) {
        for (const m of moves) {
          const t = spin(sh, s, m[0], m[1]);
          if (mine.has(t)) continue;
          mine.set(t, [s, m]);
          if (other.has(t) && !meet) meet = t;
          next.push(t);
        }
      }
      if (meet) {
        // finish the layer and pick the shortest meeting point
        let best = meet, bl = Infinity;
        for (const t of next) if (other.has(t)) { const l = depth(fw, t) + depth(bw, t); if (l < bl) { bl = l; best = t; } }
        return pathFrom(best);
      }
      seen += next.length;
      if (seen > cap) return null;
      if (fwd) { ff = next; fd++; } else { bf = next; bd++; }
    }
    return null;
  }
  function depth(map, s) { let d = 0; for (let p = map.get(s); p; p = map.get(p[0])) d++; return d; }

  // ---------- random numbers (seeded, so numbered levels never change) ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- making a puzzle ----------
  // Start from the finished carousel and spin it at random, so every puzzle can be solved. The par is the
  // true shortest answer (found by the solver), not the scramble length, and must land in [lo, hi].
  // Scrambles favour runs of spins on one carousel, the way a player would mix it up.
  function generate(name, lo, hi, seed) {
    const sh = shape(name), R = rng(seed);
    for (let tries = 0; tries < 400; tries++) {
      let s = sh.target, last = null;
      const len = lo + Math.floor(R() * (hi - lo + 3));
      for (let i = 0; i < len; i++) {
        let m;
        if (last && R() < 0.55) m = last;                       // keep spinning the same way
        else { do { m = [Math.floor(R() * sh.rings.length), R() < 0.5 ? 1 : -1]; } while (last && m[0] === last[0] && m[1] === -last[1]); }
        s = spin(sh, s, m[0], m[1]); last = m;
      }
      if (score(sh, s) > sh.spots.length - 3) continue;       // too close to done
      const path = solve(sh, s, 400000, hi);
      if (!path || path.length < lo || path.length > hi) continue;
      return { shape: name, start: s, par: path.length };
    }
    return null;
  }

  const API = { SHAPES, GOLD, BANDS, shape, spin, allMoves, score, solve, generate, rng };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.CarouselEngine = API;
})(typeof window !== "undefined" ? window : globalThis);
