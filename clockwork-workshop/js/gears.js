/* Clockwork Workshop: the gear rules, the puzzle maker and the solver. No drawing here (the worker loads this too).
 *
 * The wall is a grid of whole-number spots; a puzzle has a handful of brass pegs on it. One peg holds the crank's
 * gear (fixed). Some pegs hold a clock face, which needs a gear behind it. The tray holds the gears to place.
 *   - Gears come in three sizes: small (radius 1, 8 teeth), middle (radius 2, 16 teeth, the crank's size) and big
 *     (radius 4, 32 teeth). Every tooth is the same size, so teeth = 8 x radius.
 *   - Two gears mesh when their pegs are exactly the sum of their radii apart (always straight across, or for a small
 *     and a big gear, a 3-4-5 diagonal). Closer than that, they overlap: not allowed. Further: they don't touch.
 *   - Meshing gears turn opposite ways, and a gear's speed is crank teeth / its teeth: small x2, middle x1, big x1/2.
 *   - A loop of gears with an odd count jams. A gear that touches nothing that turns stays still.
 *   - Solved: every clock turns its own way at its own speed, every tray gear is on a peg, every gear turns.
 * Every puzzle has exactly one solution (tools/check.html proves it again with a second, separate solver). */
(function (root) {
  "use strict";
  const KINDS = { s: { r: 1, t: 8, name: "small" }, m: { r: 2, t: 16, name: "middle" }, l: { r: 4, t: 32, name: "big" } };
  const ORDER = ["s", "m", "l"];
  const CRANK = "m";
  const SPEED = { s: "x2", m: "x1", l: "x\u00bd" };
  const WALLS = { small: { w: 12, h: 12 }, big: { w: 14, h: 16 } };
  // gears = how many tray gears (a range), clocks, decoys = spare pegs the answer leaves empty
  const DIFFS = {
    easy: { kinds: ["s", "m"], gears: { small: [3, 4], big: [4, 5] }, clocks: { small: 1, big: 2 }, decoys: { small: 1, big: 2 }, minKinds: 2, pick: 1 },
    medium: { kinds: ["s", "m", "l"], gears: { small: [4, 5], big: [6, 7] }, clocks: { small: 2, big: 2 }, decoys: { small: 2, big: 3 }, minKinds: 3, pick: 4 },
    hard: { kinds: ["s", "m", "l"], gears: { small: [6, 7], big: [8, 9] }, clocks: { small: 2, big: 3 }, decoys: { small: 3, big: 4 }, minKinds: 3, pick: 10 },
  };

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

  const d2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
  const sumR = (ka, kb) => KINDS[ka].r + KINDS[kb].r;
  // 0 = apart, 1 = meshed, 2 = overlapping
  function touch(a, ka, b, kb) { const s = sumR(ka, kb), d = d2(a, b); return d < s * s ? 2 : d === s * s ? 1 : 0; }
  function fits(p, peg, k) { const r = KINDS[k].r; return peg.x - r >= 0 && peg.y - r >= 0 && peg.x + r <= p.w && peg.y + r <= p.h; }

  /* ---------- the gear train: who turns, which way, how fast ----------
   * place[i] = the kind of gear on peg i, or null. Returns a report:
   *   dir[i] = +1 (clockwise) / -1 / 0 (still), jam = true if the crank's train is locked by an odd loop,
   *   jamEdges = the meshes in that loop's train, idle = placed pegs that don't turn, clocks = per clock peg
   *   { i, why } where why is "" (right), "empty", "still", "way", "fast" or "slow"; ok = solved. */
  function run(p, place) {
    const n = p.pegs.length, C = n;   // node n = the crank
    const kind = (i) => (i === C ? CRANK : place[i]), pos = (i) => (i === C ? p.crank : p.pegs[i]);
    const nodes = [C]; for (let i = 0; i < n; i++) if (place[i]) nodes.push(i);
    const adj = new Map(nodes.map((i) => [i, []]));
    let overlap = false;
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
      const i = nodes[a], j = nodes[b], t = touch(pos(i), kind(i), pos(j), kind(j));
      if (t === 2) overlap = true;
      if (t === 1) { adj.get(i).push(j); adj.get(j).push(i); }
    }
    const dir = new Array(n + 1).fill(0), seen = new Array(n + 1).fill(false);
    let jam = false;
    const q = [C]; seen[C] = true; dir[C] = 1;
    while (q.length) {
      const i = q.shift();
      for (const j of adj.get(i)) {
        if (!seen[j]) { seen[j] = true; dir[j] = -dir[i]; q.push(j); }
        else if (dir[j] === dir[i]) jam = true;
      }
    }
    const train = nodes.filter((i) => seen[i]);
    const jamEdges = [];
    if (jam) {
      train.forEach((i) => adj.get(i).forEach((j) => { if (i < j && dir[i] === dir[j]) jamEdges.push([i, j]); }));
      train.forEach((i) => { dir[i] = 0; });
    }
    const idle = nodes.filter((i) => i !== C && (!seen[i] || jam));
    const clocks = [];
    p.pegs.forEach((pg, i) => {
      if (!pg.clock) return;
      let why = "";
      if (!place[i]) why = "empty";
      else if (!dir[i]) why = "still";
      else if (dir[i] !== pg.clock.dir) why = "way";
      else if (place[i] !== pg.clock.k) why = KINDS[place[i]].t < KINDS[pg.clock.k].t ? "fast" : "slow";
      clocks.push({ i, why });
    });
    const left = trayLeft(p, place);
    const used = ORDER.every((k) => left[k] === 0);
    const ok = !overlap && !jam && idle.length === 0 && used && clocks.every((c) => !c.why);
    return { dir, jam, jamEdges, idle, clocks, left, used, overlap, ok, adj };
  }
  function trayLeft(p, place) {
    const left = Object.assign({ s: 0, m: 0, l: 0 }, p.tray);
    place.forEach((k) => { if (k) left[k]--; });
    return left;
  }
  // can a gear of kind k go on peg i right now (on the wall, no overlap with any gear or the crank)?
  function canPlace(p, place, i, k) {
    if (!fits(p, p.pegs[i], k)) return "edge";
    if (touch(p.pegs[i], k, p.crank, CRANK) === 2) return "bump";
    for (let j = 0; j < p.pegs.length; j++) if (j !== i && place[j] && touch(p.pegs[i], k, p.pegs[j], place[j]) === 2) return "bump";
    return "";
  }
  const solved = (p, place) => run(p, place).ok;

  /* ---------- the solver: counts solutions (stops at cap) ---------- */
  function solve(p, cap = 2) {
    const n = p.pegs.length, place = new Array(n).fill(null), left = Object.assign({ s: 0, m: 0, l: 0 }, p.tray);
    let total = ORDER.reduce((s, k) => s + left[k], 0);
    // clocks first (they must hold a gear), then the rest nearest the crank first
    const ord = [...p.pegs.keys()].sort((a, b) => (!!p.pegs[b].clock - !!p.pegs[a].clock) || d2(p.pegs[a], p.crank) - d2(p.pegs[b], p.crank));
    const found = []; let nodes = 0;
    const ok = (i, k) => {
      if (!fits(p, p.pegs[i], k) || touch(p.pegs[i], k, p.crank, CRANK) === 2) return false;
      for (let j = 0; j < n; j++) if (place[j] && touch(p.pegs[i], k, p.pegs[j], place[j]) === 2) return false;
      return true;
    };
    (function go(d) {
      if (found.length >= cap) return;
      nodes++;
      if (total === 0) { if (run(p, place).ok) found.push(place.slice()); return; }
      if (d === n || n - d < total) return;
      const i = ord[d], pg = p.pegs[i];
      for (const k of ORDER) {
        if (!left[k] || (pg.clock && pg.clock.k !== k) || !ok(i, k)) continue;
        place[i] = k; left[k]--; total--;
        go(d + 1);
        place[i] = null; left[k]++; total++;
        if (found.length >= cap) return;
      }
      if (!pg.clock) go(d + 1);
    })(0);
    return { count: found.length, found, nodes };
  }

  /* ---------- the puzzle maker: grow a gear train from the crank, put clocks on it, add spare pegs ---------- */
  const DIAG = [[3, 4], [4, 3], [-3, 4], [-4, 3], [3, -4], [4, -3], [-3, -4], [-4, -3]];
  const AXES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function attempt(size, diff, R) {
    const W = WALLS[size], D = DIFFS[diff], p = { w: W.w, h: W.h, crank: null, pegs: [], tray: { s: 0, m: 0, l: 0 }, size, diff };
    const cr = KINDS[CRANK].r;
    p.crank = { x: cr + Math.floor(R() * (W.w - 2 * cr + 1)), y: cr + Math.floor(R() * (W.h - 2 * cr + 1)) };
    const [lo, hi] = D.gears[size], want = lo + Math.floor(R() * (hi - lo + 1));
    const gears = [{ x: p.crank.x, y: p.crank.y, k: CRANK, crank: true }];
    const pick = () => { const w = D.kinds.map((k) => (k === "l" ? 0.7 : k === "s" ? 1.2 : 1)); let t = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t <= 0) return D.kinds[i]; } return D.kinds[0]; };
    for (let tries = 0; gears.length - 1 < want && tries < 400; tries++) {
      // grow mostly from the newest gears, so the train winds across the wall instead of bunching round the crank
      const from = gears[Math.max(0, gears.length - 1 - Math.floor(R() * R() * gears.length))];
      const k = pick(), s = sumR(from.k, k);
      const dirs = s === 5 ? AXES.concat(DIAG) : AXES, [dx, dy] = dirs[Math.floor(R() * dirs.length)];
      const unit = Math.abs(dx) + Math.abs(dy) === 1 ? s : 1;
      const g = { x: from.x + dx * unit, y: from.y + dy * unit, k };
      if (!fits(p, g, k)) continue;
      if (gears.some((h) => touch(g, k, h, h.k) === 2)) continue;
      gears.push(g);
    }
    if (gears.length - 1 < want) return null;
    const pegs = gears.slice(1).map((g) => ({ x: g.x, y: g.y }));
    const answer = gears.slice(1).map((g) => g.k);
    if (new Set(answer).size < Math.min(D.minKinds, D.kinds.length)) return null;
    p.pegs = pegs;
    const r0 = run(p, answer);
    if (!r0.ok && (r0.jam || r0.idle.length)) return null;   // an odd loop made by chance: try again
    // clocks: on the gears at the ends of the train first, a mix of ways and speeds
    const deg = (i) => r0.adj.get(i).length;
    const cand = [...pegs.keys()].sort((a, b) => (deg(a) === 1 ? 0 : 1) - (deg(b) === 1 ? 0 : 1) || R() - 0.5);
    const nc = Math.min(D.clocks[size], pegs.length);
    const clocks = [];
    for (const i of cand) {
      if (clocks.length >= nc) break;
      // two clocks side by side get crowded: keep their pegs a little apart
      if (clocks.some((j) => d2(pegs[i], pegs[j]) < 9)) continue;
      clocks.push(i);
    }
    if (clocks.length < nc) return null;
    clocks.forEach((i) => { pegs[i].clock = { dir: r0.dir[i], k: answer[i] }; });
    if (nc >= 2 && clocks.every((i) => answer[i] === answer[clocks[0]]) && clocks.every((i) => r0.dir[i] === r0.dir[clocks[0]]) && R() < 0.8) return null;
    // spare pegs: near the train, never under the crank, not too close to another peg
    const nd = D.decoys[size], base = pegs.length;
    for (let t = 0; p.pegs.length < base + nd && t < 300; t++) {
      const q = { x: 1 + Math.floor(R() * (W.w - 1)), y: 1 + Math.floor(R() * (W.h - 1)) };
      if (d2(q, p.crank) < 9) continue;
      if (p.pegs.some((o) => d2(o, q) < 4)) continue;
      if (!p.pegs.some((o) => d2(o, q) <= 25)) continue;
      p.pegs.push(q);
    }
    if (p.pegs.length < base + nd) return null;
    answer.forEach((k) => { p.tray[k]++; });
    // shuffle the peg order so the answer isn't in the list order
    const idx = [...p.pegs.keys()];
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const full = p.pegs.map((_, i) => (i < answer.length ? answer[i] : null));
    p.pegs = idx.map((i) => p.pegs[i]);
    p.answer = idx.map((i) => full[i]);
    return p;
  }
  function generate(size, diff, seed) {
    if (!WALLS[size]) size = "small";
    if (!DIFFS[diff]) diff = "easy";
    const R = rng(seed >>> 0);
    // a few good candidates, and the one that takes the most working out wins (Easy keeps the first)
    const want = DIFFS[diff].pick;
    let best = null, got = 0;
    for (let tries = 1; tries < 4000 && got < want; tries++) {
      const p = attempt(size, diff, R);
      if (!p) continue;
      const s = solve(p, 2);
      if (s.count !== 1) continue;
      got++;
      p.seed = seed >>> 0; p.tries = tries; p.nodes = s.nodes;
      if (!best || p.nodes > best.nodes) best = p;
    }
    if (!best) throw new Error("no puzzle");
    return best;
  }

  // a puzzle from a save: the right shape, or it's thrown away and a new one is made
  function valid(p) {
    try {
      if (!p || !WALLS[p.size] || !DIFFS[p.diff] || p.w !== WALLS[p.size].w || p.h !== WALLS[p.size].h) return false;
      if (!p.crank || !Number.isInteger(p.crank.x) || !Number.isInteger(p.crank.y)) return false;
      if (!Array.isArray(p.pegs) || !p.pegs.length || !Array.isArray(p.answer) || p.answer.length !== p.pegs.length) return false;
      if (!p.pegs.every((g) => g && Number.isInteger(g.x) && Number.isInteger(g.y) && (!g.clock || (KINDS[g.clock.k] && (g.clock.dir === 1 || g.clock.dir === -1))))) return false;
      if (!p.tray || !ORDER.every((k) => Number.isInteger(p.tray[k] || 0))) return false;
      return run(p, p.answer).ok;
    } catch (e) { return false; }
  }

  const api = { KINDS, ORDER, CRANK, SPEED, WALLS, DIFFS, rng, touch, fits, run, trayLeft, canPlace, solved, solve, generate, valid };
  root.Gears = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof self !== "undefined" ? self : this);
