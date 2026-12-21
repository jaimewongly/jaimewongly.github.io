// Sparkle Swap: the rules, with no drawing at all (so they can be tested on their own).
// The board is a flat array, index = row * W + col, row 0 at the top. Each cell holds a gem
// { id, k, sp } — a unique id (so the game can animate the same gem as it moves), its kind
// (0..kinds-1) and sp, its special power (only made when the "Special gems" setting is on):
//   "burst"   made by a line of 4: when cleared it also clears the 3x3 around it
//   "cross"   made by an L or T (a row and a column of one colour that share a gem): clears its row and column
//   "rainbow" made by a line of 5: has no colour (k = null); swap it with any gem to clear every gem of that colour
// A special caught in another special's blast goes off too (a rainbow then takes the commonest colour).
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
    this.sparkles = opts.specials != null ? !!opts.specials : !!opts.sparkles; // "specials" (old name: sparkles)
    this.seed = opts.seed >>> 0;
    this.rand = rng(opts.rngState != null ? opts.rngState : this.seed);
    this.nextId = 1;
    if (opts.grid) {
      this.grid = opts.grid.map((g) => g && { id: this.nextId++, k: g.k, sp: spType(g.sp) });
    } else this.fill();
  }
  // saves from before the three specials kept sp = 1 for the old sparkly (3x3) gem
  function spType(sp) { return sp === "cross" || sp === "rainbow" || sp === "burst" ? sp : sp ? "burst" : false; }
  const G = Game.prototype;
  G.gem = function (k, sp) {
    if (sp === "rainbow") return { id: this.nextId++, k: null, sp };
    return { id: this.nextId++, k: k == null ? Math.floor(this.rand() * this.kinds) : k, sp: sp || false };
  };
  const isRainbow = (g) => !!g && g.sp === "rainbow";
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
  G.save = function () { return { grid: this.grid.map((g) => ({ k: g.k, sp: g.sp || 0 })), rngState: this.rand.state(), seed: this.seed, kinds: this.kinds }; };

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
    const g = this.grid;
    if (isRainbow(g[a]) || isRainbow(g[b])) return true; // a rainbow gem works with any neighbour
    [g[a], g[b]] = [g[b], g[a]];
    const ok = this.lineAt(a) || this.lineAt(b);
    [g[a], g[b]] = [g[b], g[a]];
    return ok;
  };
  // is cell i part of a run of 3 (quick check used for moves)
  G.lineAt = function (i) {
    const g = this.grid, k = g[i].k, [r, c] = rc(i);
    if (k == null) return false;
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
        if (j < 0 || (this.grid[i].k === this.grid[j].k && !isRainbow(this.grid[i]))) continue;
        if (this.swapMakesMatch(i, j)) { if (!all) return [i, j]; list.push([i, j]); }
      }
    }
    return all ? list : null;
  };
  // a hint: prefer a move that makes the longest line, so a hint is always a nice one
  G.bestMove = function () {
    let best = null, bestScore = -1;
    for (const [a, b] of this.findMove(true)) {
      const g = this.grid;
      if (isRainbow(g[a]) || isRainbow(g[b])) { const n = 50; if (n > bestScore) { bestScore = n; best = [a, b]; } continue; }
      [g[a], g[b]] = [g[b], g[a]];
      const n = this.runs().reduce((s, r) => s + r.len + (r.len >= 4 ? 4 : 0), 0);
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
    // a rainbow gem swapped with a gem: every gem of that colour goes (two rainbows: the whole board)
    const ra = isRainbow(g[a]) ? a : isRainbow(g[b]) ? b : -1;
    if (ra >= 0) {
      const other = ra === a ? b : a, ok = g[other].k;
      const cells = [ra];
      for (let i = 0; i < W * H; i++) if (i !== ra && (isRainbow(g[other]) || g[i].k === ok)) cells.push(i);
      g[ra] = Object.assign({}, g[ra], { fired: true });
      if (isRainbow(g[other])) g[other] = Object.assign({}, g[other], { fired: true });
      chain++;
      steps.push(this.clearStep([], chain, null, { cells, from: ra, k: ok }));
    }
    let runs = this.runs();
    while (runs.length) {
      chain++;
      steps.push(this.clearStep(runs, chain, chain === 1 ? [b, a] : null));
      runs = this.runs();
    }
    return steps;
  };

  G.clearStep = function (runs, chain, swapped, forced) {
    const g = this.grid, clear = new Set(), made = [];
    let points = 0;
    for (const run of runs) {
      run.cells.forEach((i) => clear.add(i));
      points += run.len >= 5 ? 100 + (run.len - 5) * 30 : run.len === 4 ? 60 : 30;
    }
    const rainbow = [];
    if (forced) { forced.cells.forEach((i) => clear.add(i)); points += forced.cells.length * 12; rainbow.push({ i: forced.from, k: forced.k, cells: forced.cells }); }
    // special gems (setting): a line of 5 leaves a rainbow gem, an L/T a cross gem, a line of 4 a burst gem.
    // They appear where the player moved if that gem was part of the match, else in the middle of it.
    if (this.sparkles) {
      const used = new Set(), place = (cells) => {
        let spot = swapped && swapped.find((i) => cells.includes(i));
        if (spot == null) spot = cells[Math.floor(cells.length / 2) - (cells.length % 2 ? 0 : 1)];
        return spot;
      };
      const add = (spot, k, sp) => { if (!made.some((m) => m.i === spot)) made.push({ i: spot, gem: this.gem(k, sp) }); };
      // L and T shapes first: a row and a column of the same colour that share a gem
      runs.forEach((h, x) => {
        if (h.dir !== "h" || used.has(x)) return;
        runs.forEach((v, y) => {
          if (v.dir !== "v" || used.has(y) || used.has(x) || v.k !== h.k) return;
          const shared = h.cells.find((c) => v.cells.includes(c));
          if (shared == null) return;
          used.add(x); used.add(y);
          add(shared, h.k, h.len >= 5 || v.len >= 5 ? "rainbow" : "cross");
        });
      });
      runs.forEach((run, x) => {
        if (used.has(x) || run.len < 4) return;
        add(place(run.cells), run.k, run.len >= 5 ? "rainbow" : "burst");
      });
    }
    // a special gem that is cleared goes off; what it clears can set off more specials
    const queue = [...clear].filter((i) => g[i].sp && !g[i].fired);
    const blasts = [];
    const hit = (j) => {
      if (clear.has(j)) return;
      clear.add(j); points += 10;
      if (g[j].sp) queue.push(j);
    };
    const seen = new Set();
    while (queue.length) {
      const i = queue.shift();
      if (seen.has(i)) continue; seen.add(i);
      const [r, c] = rc(i), type = g[i].sp;
      if (type === "burst") {
        blasts.push({ i, type });
        for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (y >= 0 && y < H && x >= 0 && x < W) hit(at(y, x));
      } else if (type === "cross") {
        blasts.push({ i, type });
        for (let x = 0; x < W; x++) hit(at(r, x));
        for (let y = 0; y < H; y++) hit(at(y, c));
      } else if (type === "rainbow") {
        // caught in a blast: takes the commonest colour still on the board
        const count = {};
        for (let j = 0; j < W * H; j++) if (!clear.has(j) && g[j].k != null) count[g[j].k] = (count[g[j].k] || 0) + 1;
        const k = Object.keys(count).sort((p, q) => count[q] - count[p])[0];
        const cells = [];
        if (k != null) for (let j = 0; j < W * H; j++) if (g[j].k === +k && !clear.has(j)) { cells.push(j); hit(j); }
        rainbow.push({ i, k: k == null ? null : +k, cells });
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
    return { chain, cleared, made, falls, spawns, blasts, rainbow, points: points * chain, runs: runs.map((r) => ({ len: r.len, k: r.k, cells: r.cells })) };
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
