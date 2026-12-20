// Sparkle Swap: the rules, with no drawing at all (so they can be tested on their own).
// The board is a flat array, index = row * W + col, row 0 at the top. Each cell holds a gem
// { id, k, sp } — a unique id (so the game can animate the same gem as it moves), its kind
// (0..kinds-1) and sp = true for a "sparkly gem" (only made when that setting is on).
(function (root) {
  "use strict";
  const W = 8, H = 8;

  // a small seeded random generator (mulberry32), so a Daily board is the same for everyone
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.state = () => a;
    return next;
  }
  // a seed from a day, e.g. "2026-12-20"
  function daySeed(day) { let h = 2166136261; for (const ch of "sparkle-" + day) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  const rc = (i) => [Math.floor(i / W), i % W];
  const at = (r, c) => r * W + c;
  const adjacent = (a, b) => { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1; };

  function Game(opts) {
    this.kinds = opts.kinds || 6;
    this.sparkles = !!opts.sparkles;
    this.seed = opts.seed >>> 0;
    this.rand = rng(opts.rngState != null ? opts.rngState : this.seed);
    this.nextId = 1;
    if (opts.grid) {
      this.grid = opts.grid.map((g) => g && { id: this.nextId++, k: g.k, sp: !!g.sp });
    } else this.fill();
  }
  const G = Game.prototype;
  G.gem = function (k, sp) { return { id: this.nextId++, k: k == null ? Math.floor(this.rand() * this.kinds) : k, sp: !!sp }; };
  // a fresh board with no ready-made rows of three and at least one move
  G.fill = function () {
    for (let tries = 0; tries < 200; tries++) {
      this.grid = new Array(W * H);
      for (let i = 0; i < W * H; i++) {
        const [r, c] = rc(i);
        let k;
        do k = Math.floor(this.rand() * this.kinds);
        while ((c >= 2 && this.grid[i - 1].k === k && this.grid[i - 2].k === k) || (r >= 2 && this.grid[i - W].k === k && this.grid[i - 2 * W].k === k));
        this.grid[i] = this.gem(k);
      }
      if (this.findMove()) return;
    }
  };
  G.save = function () { return { grid: this.grid.map((g) => ({ k: g.k, sp: g.sp ? 1 : 0 })), rngState: this.rand.state(), seed: this.seed, kinds: this.kinds }; };

  // every straight run of 3 or more of a kind: { cells: [...], len, dir: "h"|"v", k }
  G.runs = function (grid) {
    grid = grid || this.grid;
    const out = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; ) {
      const k = grid[at(r, c)] && grid[at(r, c)].k; let e = c + 1;
      while (e < W && grid[at(r, e)] && grid[at(r, e)].k === k) e++;
      if (k != null && e - c >= 3) out.push({ cells: Array.from({ length: e - c }, (_, j) => at(r, c + j)), len: e - c, dir: "h", k });
      c = e;
    }
    for (let c = 0; c < W; c++) for (let r = 0; r < H; ) {
      const k = grid[at(r, c)] && grid[at(r, c)].k; let e = r + 1;
      while (e < H && grid[at(e, c)] && grid[at(e, c)].k === k) e++;
      if (k != null && e - r >= 3) out.push({ cells: Array.from({ length: e - r }, (_, j) => at(r + j, c)), len: e - r, dir: "v", k });
      r = e;
    }
    return out;
  };
  // would swapping a and b make a match?
  G.swapMakesMatch = function (a, b) {
    const g = this.grid; [g[a], g[b]] = [g[b], g[a]];
    const ok = this.lineAt(a) || this.lineAt(b);
    [g[a], g[b]] = [g[b], g[a]];
    return ok;
  };
  // is cell i part of a run of 3 (quick check used for moves)
  G.lineAt = function (i) {
    const g = this.grid, k = g[i].k, [r, c] = rc(i);
    let n = 1; for (let x = c - 1; x >= 0 && g[at(r, x)].k === k; x--) n++; for (let x = c + 1; x < W && g[at(r, x)].k === k; x++) n++;
    if (n >= 3) return true;
    n = 1; for (let y = r - 1; y >= 0 && g[at(y, c)].k === k; y--) n++; for (let y = r + 1; y < H && g[at(y, c)].k === k; y++) n++;
    return n >= 3;
  };
  // one move that works [a, b], or null; every move with all = true
  G.findMove = function (all) {
    const list = [];
    for (let i = 0; i < W * H; i++) {
      const [r, c] = rc(i);
      for (const j of [c < W - 1 ? i + 1 : -1, r < H - 1 ? i + W : -1]) {
        if (j < 0 || this.grid[i].k === this.grid[j].k) continue;
        if (this.swapMakesMatch(i, j)) { if (!all) return [i, j]; list.push([i, j]); }
      }
    }
    return all ? list : null;
  };
  // a hint: prefer a move that makes the longest line, so a hint is always a nice one
  G.bestMove = function () {
    let best = null, bestScore = -1;
    for (const [a, b] of this.findMove(true)) {
      const g = this.grid; [g[a], g[b]] = [g[b], g[a]];
      const n = this.runs().reduce((s, r) => s + r.len, 0);
      [g[a], g[b]] = [g[b], g[a]];
      if (n > bestScore) { bestScore = n; best = [a, b]; }
    }
    return best;
  };

  // Play a swap. Returns null (and changes nothing) if it doesn't make a match.
  // Otherwise returns the steps for the game to animate, one per cascade:
  //   { chain, cleared: [{i, id, k, sp}], made: [{i, gem}], falls: [{id, from, to}], spawns: [{gem, from, to}], points, runs }
  G.swap = function (a, b) {
    if (!adjacent(a, b) || !this.swapMakesMatch(a, b)) return null;
    const g = this.grid; [g[a], g[b]] = [g[b], g[a]];
    const steps = []; let chain = 0;
    let runs = this.runs();
    while (runs.length) {
      chain++;
      steps.push(this.clearStep(runs, chain, chain === 1 ? [b, a] : null));
      runs = this.runs();
    }
    return steps;
  };

  G.clearStep = function (runs, chain, swapped) {
    const g = this.grid, clear = new Set(), made = [];
    let points = 0;
    for (const run of runs) {
      run.cells.forEach((i) => clear.add(i));
      points += run.len >= 5 ? 100 + (run.len - 5) * 30 : run.len === 4 ? 60 : 30;
    }
    // sparkly gems (setting): a run of 4+ leaves one behind, where the player moved if they can see it
    if (this.sparkles) {
      for (const run of runs) {
        if (run.len < 4) continue;
        let spot = swapped && swapped.find((i) => run.cells.includes(i));
        if (spot == null) spot = run.cells[Math.floor(run.len / 2) - (run.len % 2 ? 0 : 1)];
        if (made.some((m) => m.i === spot)) continue;
        made.push({ i: spot, gem: this.gem(run.k, true) });
      }
    }
    // a sparkly gem that is cleared also clears the gems around it (a 3x3), which can chain
    const queue = [...clear].filter((i) => g[i].sp);
    const blasts = [];
    while (queue.length) {
      const i = queue.pop(), [r, c] = rc(i);
      blasts.push(i);
      for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) {
        if (y < 0 || y >= H || x < 0 || x >= W) continue;
        const j = at(y, x);
        if (clear.has(j)) continue;
        clear.add(j); points += 10;
        if (g[j].sp) queue.push(j);
      }
    }
    const cleared = [...clear].map((i) => ({ i, id: g[i].id, k: g[i].k, sp: g[i].sp }));
    for (const i of clear) g[i] = null;
    for (const m of made) g[m.i] = m.gem;
    // gems fall; new ones drop in from above
    const falls = [], spawns = [];
    for (let c = 0; c < W; c++) {
      let write = H - 1;
      for (let r = H - 1; r >= 0; r--) {
        const gm = g[at(r, c)];
        if (!gm) continue;
        if (r !== write) { g[at(write, c)] = gm; g[at(r, c)] = null; falls.push({ id: gm.id, from: at(r, c), to: at(write, c) }); }
        write--;
      }
      const n = write + 1;
      for (let r = write; r >= 0; r--) {
        const gm = this.gem();
        g[at(r, c)] = gm;
        spawns.push({ gem: gm, to: at(r, c), fromRow: r - n });
      }
    }
    return { chain, cleared, made, falls, spawns, blasts, points: points * chain, runs: runs.map((r) => ({ len: r.len, k: r.k, cells: r.cells })) };
  };

  // no moves left: mix the same gems up until the board has a move and no ready-made lines
  G.shuffle = function () {
    const gems = this.grid.slice();
    for (let tries = 0; tries < 300; tries++) {
      for (let i = gems.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [gems[i], gems[j]] = [gems[j], gems[i]]; }
      this.grid = gems.slice();
      if (!this.runs().length && this.findMove()) return;
    }
    this.fill();
  };

  const api = { Game, W, H, rng, daySeed, rc, at, adjacent };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
