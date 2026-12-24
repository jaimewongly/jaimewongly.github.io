/* Lantern Festival engine: Light Up (Akari) rules, a human-style logic solver and a generator.
   Puzzle string, row by row: '.' white square, '#' plain wall, '0'-'4' numbered wall.

   The solver only makes certain moves (it never guesses, tries things out or backtracks), so a
   puzzle it finishes has exactly one answer and can be solved by logic alone.
   Techniques by level:
     1 Easy:   a lantern rules out every square it shines on; a number with all its lanterns rules
               out its other neighbours; a number that needs every free neighbour gets them all;
               a dark square that only one square can still light gets that lantern.
     2 Medium: "would darken": a square that sees every square able to light some dark square
               can't hold a lantern; "corner squeeze": a square that sees too many of a number's
               free neighbours can't hold a lantern.
     3 Hard:   "number meets dark square": when a number needs one more lantern and a dark square
               can only be lit from that number's neighbours, the other neighbours are ruled out;
               "shared neighbours": two numbers that share free neighbours are counted together. */
(function (root) {
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const LEVELS = { easy: 1, medium: 2, hard: 3 };
  const WHITE = -1, WALL = 9;

  function parse(str) {
    const n = Math.round(Math.sqrt(str.length));
    const cells = new Int8Array(n * n);
    for (let i = 0; i < n * n; i++) {
      const ch = str[i];
      cells[i] = ch === '.' ? WHITE : ch === '#' ? WALL : +ch;
    }
    return prep({ n, cells });
  }
  function encode(p) {
    let s = '';
    for (let i = 0; i < p.cells.length; i++) { const v = p.cells[i]; s += v === WHITE ? '.' : v === WALL ? '#' : String(v); }
    return s;
  }

  /* vis[i]: the other white squares square i shines on. nb[w]: white neighbours of wall w. */
  function prep(p) {
    const { n, cells } = p, N = n * n;
    p.vis = []; p.nb = []; p.walls = []; p.whites = [];
    for (let i = 0; i < N; i++) {
      const r = (i / n) | 0, c = i % n;
      if (cells[i] === WHITE) {
        p.whites.push(i);
        const v = [];
        for (const [dr, dc] of D4) {
          let y = r + dr, x = c + dc;
          while (y >= 0 && y < n && x >= 0 && x < n && cells[y * n + x] === WHITE) { v.push(y * n + x); y += dr; x += dc; }
        }
        p.vis[i] = v; p.nb[i] = null;
      } else {
        p.vis[i] = null;
        const b = [];
        for (const [dr, dc] of D4) { const y = r + dr, x = c + dc; if (y >= 0 && y < n && x >= 0 && x < n && cells[y * n + x] === WHITE) b.push(y * n + x); }
        p.nb[i] = b;
        if (cells[i] <= 4) p.walls.push(i);
      }
    }
    return p;
  }

  /* ---- the logic solver ----
     st: 0 unknown, 1 lantern, 2 no lantern, 3 wall */
  function solve(p, maxLevel = 3, opt = {}) {
    const { n, cells, vis, nb, walls, whites } = p, N = n * n;
    const st = new Int8Array(N), lit = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (cells[i] !== WHITE) st[i] = 3;
    const steps = [0, 0, 0, 0];
    let bad = false;
    const trace = opt.trace ? [] : null;

    function place(i, lv, why) {
      if (st[i] === 1) return false;
      if (st[i] !== 0) { bad = true; return false; }
      st[i] = 1; lit[i] = 1; steps[lv]++;
      if (trace) trace.push({ cell: i, v: 1, lv, why });
      for (const j of vis[i]) { lit[j] = 1; if (st[j] === 1) bad = true; else if (st[j] === 0) st[j] = 2; }
      return true;
    }
    function cross(i, lv, why) {
      if (st[i] === 2) return false;
      if (st[i] !== 0) { bad = true; return false; }
      st[i] = 2; steps[lv]++;
      if (trace) trace.push({ cell: i, v: 2, lv, why });
      return true;
    }
    const cands = (y) => { const c = st[y] === 0 ? [y] : []; for (const j of vis[y]) if (st[j] === 0) c.push(j); return c; };
    function wallInfo(w) {
      let lamps = 0; const unk = [];
      for (const j of nb[w]) { if (st[j] === 1) lamps++; else if (st[j] === 0) unk.push(j); }
      return { need: cells[w] - lamps, unk };
    }

    function level1() {
      let ch = false;
      for (const w of walls) {
        const { need, unk } = wallInfo(w);
        if (need < 0 || need > unk.length) { bad = true; return false; }
        if (!unk.length) continue;
        if (need === 0) for (const j of unk) ch = cross(j, 1, 'number full') || ch;
        else if (need === unk.length) for (const j of unk) ch = place(j, 1, 'number needs all') || ch;
        if (bad) return false;
      }
      for (const y of whites) {
        if (lit[y]) continue;
        const c = cands(y);
        if (!c.length) { bad = true; return false; }
        if (c.length === 1) ch = place(c[0], 1, 'only light') || ch;
        if (bad) return false;
      }
      return ch;
    }

    const mark = new Int32Array(N);
    function level2() {
      // would darken: X sees every candidate of a dark square Y (and isn't one itself)
      for (const y of whites) {
        if (lit[y]) continue;
        const c = cands(y);
        if (c.length < 2) continue;
        mark.fill(0);
        for (const k of c) for (const x of vis[k]) mark[x]++;
        for (const k of c) mark[k] = -99;
        for (const x of whites) if (st[x] === 0 && mark[x] === c.length) { cross(x, 2, 'would darken'); return true; }
      }
      // corner squeeze: X sees so many free neighbours of a number that it couldn't be met
      for (const w of walls) {
        const { need, unk } = wallInfo(w);
        if (need <= 0) continue;
        mark.fill(0);
        for (const u of unk) for (const x of vis[u]) mark[x]++;
        for (const u of unk) mark[u] = -99;
        for (const x of whites) if (st[x] === 0 && mark[x] > 0 && unk.length - mark[x] < need) { cross(x, 2, 'corner squeeze'); return true; }
      }
      return false;
    }

    function level3() {
      // number meets dark square: need 1, a dark square only lightable from the number's neighbours
      for (const w of walls) {
        const { need, unk } = wallInfo(w);
        if (need !== 1 || unk.length < 2) continue;
        const inU = new Set(unk);
        for (const y of whites) {
          if (lit[y]) continue;
          const c = cands(y);
          if (!c.length || !c.every((k) => inU.has(k))) continue;
          let ch = false;
          for (const u of unk) if (!c.includes(u)) ch = cross(u, 3, 'number meets dark square') || ch;
          if (ch) return true;
        }
      }
      // shared neighbours: two numbers counted together over the squares they share
      for (let a = 0; a < walls.length; a++) for (let b = a + 1; b < walls.length; b++) {
        const A = wallInfo(walls[a]), B = wallInfo(walls[b]);
        if (A.need <= 0 || B.need <= 0) continue;
        const S = A.unk.filter((u) => B.unk.includes(u));
        if (!S.length) continue;
        const Ao = A.unk.filter((u) => !S.includes(u)), Bo = B.unk.filter((u) => !S.includes(u));
        const lo = Math.max(A.need - Ao.length, B.need - Bo.length, 0), hi = Math.min(A.need, B.need, S.length);
        if (lo > hi) { bad = true; return false; }
        let ch = false;
        for (const [W, O] of [[A, Ao], [B, Bo]]) {
          if (!O.length) continue;
          if (W.need - lo === 0) for (const u of O) ch = cross(u, 3, 'shared neighbours') || ch;
          else if (W.need - hi === O.length) for (const u of O) ch = place(u, 3, 'shared neighbours') || ch;
        }
        if (lo === S.length) for (const u of S) ch = place(u, 3, 'shared neighbours') || ch;
        else if (hi === 0) for (const u of S) ch = cross(u, 3, 'shared neighbours') || ch;
        if (bad) return false;
        if (ch) return true;
      }
      return false;
    }

    // opt.given: squares already known (from the player's correct marks), [[square, 1 lantern | 2 no lantern], ...]
    if (opt.given) {
      for (const [i, v] of opt.given) if (v === 1) place(i, 0, 'given');
      for (const [i, v] of opt.given) if (v === 2) cross(i, 0, 'given');
    }
    for (let guard = 0; guard < 10000 && !bad; guard++) {
      if (level1()) continue;
      if (bad) break;
      if (maxLevel >= 2 && level2()) continue;
      if (bad) break;
      if (maxLevel >= 3 && level3()) continue;
      break;
    }
    let solved = !bad;
    if (solved) {
      for (const y of whites) if (!lit[y]) { solved = false; break; }
      if (solved) for (const w of walls) if (wallInfo(w).need !== 0) { solved = false; break; }
    }
    const used = steps[3] ? 3 : steps[2] ? 2 : 1;   // steps[0] counts given squares
    return { solved, bad, steps, used, st, lit, trace };
  }

  /* ---- checking a player's board ----
     lamps: Uint8Array(N), 1 = lantern. Returns lit counts, conflicting lanterns, number states. */
  function check(p, lamps) {
    const { n, cells, vis, nb, walls, whites } = p, N = n * n;
    const lit = new Uint8Array(N), conflict = new Uint8Array(N), wall = {};
    let dark = 0, over = 0, short = 0, nConf = 0;
    for (const i of whites) if (lamps[i]) {
      lit[i]++;
      for (const j of vis[i]) { lit[j]++; if (lamps[j]) { conflict[i] = 1; } }
    }
    for (const i of whites) { if (!lit[i]) dark++; if (conflict[i]) nConf++; }
    for (const w of walls) {
      let k = 0; for (const j of nb[w]) if (lamps[j]) k++;
      wall[w] = k === cells[w] ? 'ok' : k > cells[w] ? 'over' : 'short';
      if (k > cells[w]) over++; else if (k < cells[w]) short++;
    }
    return { lit, conflict, wall, dark, nConf, over, short, done: dark === 0 && nConf === 0 && over === 0 && short === 0 };
  }

  /* ---- the generator ---- */
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const DENSITY = { 7: 0.11, 10: 0.1, 12: 0.1, 14: 0.095 };

  function randomBoard(n, r) {
    const N = n * n, cells = new Int8Array(N).fill(WHITE);
    const d = DENSITY[n] || 0.18;
    for (let i = 0; i < N; i++) if (r() < d) { cells[i] = WALL; cells[N - 1 - i] = WALL; }
    const p = prep({ n, cells });
    // a random answer: light dark squares one by one
    const lamps = new Uint8Array(N), lit = new Uint8Array(N);
    for (;;) {
      const dark = p.whites.filter((i) => !lit[i]);
      if (!dark.length) break;
      const y = dark[(r() * dark.length) | 0];
      const c = [y, ...p.vis[y].filter((j) => !lit[j])];
      const x = c[(r() * c.length) | 0];
      lamps[x] = 1; lit[x] = 1; for (const j of p.vis[x]) lit[j] = 1;
    }
    for (let i = 0; i < N; i++) if (cells[i] === WALL) { let k = 0; for (const j of p.nb[i]) if (lamps[j]) k++; cells[i] = k; }
    return prep({ n, cells });
  }

  /* Make one puzzle that needs exactly the target level. Returns null if this seed didn't work. */
  function generate(n, diff, seed, tries = 40) {
    const L = LEVELS[diff], r = rng(seed);
    for (let t = 0; t < tries; t++) {
      const p = randomBoard(n, r);
      if (!solve(p, L).solved) continue;
      // take numbers away one at a time while the puzzle stays solvable at this level
      const order = p.walls.slice();
      for (let i = order.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
      for (const w of order) {
        const keep = p.cells[w];
        p.cells[w] = WALL; prep(p);
        if (!solve(p, L).solved) { p.cells[w] = keep; prep(p); }
      }
      const res = solve(p, L);
      if (!res.solved) continue;
      if (L > 1 && solve(p, L - 1).solved) continue;
      if (L === 3 && res.steps[3] < 2) continue;
      if (L === 2 && res.steps[2] < Math.max(2, n / 4)) continue;
      return { puzzle: encode(p), level: res.used, steps: Array.from(res.steps) };
    }
    return null;
  }

  /* An exhaustive count of answers (stops at limit), independent of the logic solver. */
  function countSolutions(p, limit = 2) {
    const { n, cells, vis, nb, walls, whites } = p, N = n * n;
    const st = new Int8Array(N); // 0 unknown 1 lamp 2 no
    let count = 0, nodes = 0;
    function ok() {
      for (const w of walls) {
        let l = 0, u = 0; for (const j of nb[w]) { if (st[j] === 1) l++; else if (st[j] === 0) u++; }
        if (l > cells[w] || l + u < cells[w]) return false;
      }
      return true;
    }
    function rec() {
      if (count >= limit || ++nodes > 3e6) return;
      if (!ok()) return;
      // pick the dark square with the fewest ways to be lit
      let best = -1, bc = null;
      for (const y of whites) {
        let litY = st[y] === 1; if (!litY) for (const j of vis[y]) if (st[j] === 1) { litY = true; break; }
        if (litY) continue;
        const c = st[y] === 0 ? [y] : []; for (const j of vis[y]) if (st[j] === 0) c.push(j);
        if (!c.length) return;
        if (!bc || c.length < bc.length) { best = y; bc = c; if (c.length === 1) break; }
      }
      if (best < 0) { // all lit: unknowns must stay empty; check numbers exactly
        for (const w of walls) { let l = 0; for (const j of nb[w]) if (st[j] === 1) l++; if (l !== cells[w]) return; }
        count++; return;
      }
      const x = bc[0];
      // branch 1: lantern at x
      const saved = st.slice();
      st[x] = 1; for (const j of vis[x]) if (st[j] === 0) st[j] = 2;
      rec();
      st.set(saved);
      // branch 2: no lantern at x
      st[x] = 2; rec();
      st.set(saved);
    }
    rec();
    return nodes > 3e6 ? -1 : count;
  }

  root.Akari = { parse, encode, prep, solve, check, generate, countSolutions, LEVELS, WHITE, WALL };
})(typeof self !== 'undefined' ? self : this);
