// Flea Market deals (the folder and the save keep their old names): layouts, the free-tile rule, solvable deals, solvable shuffles and a small solver.
// Positions are in half-tile units (a tile covers 2 x 2), z is the layer. No drawing here.
window.DEAL = (() => {
  // ---------- layouts ----------
  const rect = (out, x0, y0, cols, rows, z) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push([x0 + i * 2, y0 + j * 2, z]); return out; };
  // rows of full-tile x positions (in tiles) for one layer
  const rows = (out, z, spec, dx = 0, dy = 0) => { spec.forEach((xs, j) => xs.forEach(x => out.push([dx + x * 2, dy + j * 2, z]))); return out; };
  // Flea Market's three boards (2027-01-02): six boxes across and five down, so a box stays big on a phone; the harder
  // ones go up in layers, not out. New ids, so an old garden's best time never sits against one of these.
  const LAYOUTS = {
    easy: {
      name: "Easy", build() {   // 36
        const t = [];
        rows(t, 0, [[1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [1, 2, 3, 4]]);
        rows(t, 1, [[], [1, 2, 3, 4], [2, 3], [1, 2, 3, 4], []]);
        return t;
      },
    },
    medium: {
      name: "Medium", build() {   // 56
        const t = [];
        rect(t, 0, 0, 6, 5, 0);
        rows(t, 1, [[2, 3], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [2, 3]]);
        rows(t, 2, [[], [2, 3], [1, 2, 3, 4], [2, 3], []]);
        rows(t, 3, [[], [], [2, 3], [], []]);
        return t;
      },
    },
    hard: {
      name: "Hard", build() {   // 80
        const t = [];
        rect(t, 0, 0, 6, 5, 0);
        rows(t, 1, [[1, 2, 3, 4], [1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [1, 2, 3, 4], [1, 2, 3, 4]]);
        rows(t, 2, [[2, 3], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [2, 3]]);
        rows(t, 3, [[], [2, 3], [1, 2, 3, 4], [2, 3], []]);
        rect(t, 4, 3, 2, 2, 4);
        return t;
      },
    },
    // the four old Tile Garden boards: no longer offered, kept so a half-played one still opens and can be finished
    seedling: {
      name: "Your old board", build() {
        const t = [];
        rows(t, 0, [[0, 1, 2, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 5, 6, 7]]);
        rect(t, 2, 2, 2, 4, 1); rect(t, 10, 2, 2, 4, 1); rect(t, 6, 4, 2, 2, 1);
        return t;
      },
    },
    flowerbed: {
      name: "Your old board", build() {
        const t = [];
        rows(t, 0, [[1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6]]);
        rect(t, 2, 2, 6, 5, 1);
        rect(t, 4, 4, 4, 3, 2);
        rect(t, 6, 6, 2, 1, 3);
        return t;
      },
    },
    butterfly: {
      name: "Your old board", build() {
        const t = [];
        rows(t, 0, [[0, 1, 6, 7], [0, 1, 2, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 5, 6, 7], [0, 1, 6, 7]]);
        rows(t, 1, [[0, 6], [0, 1, 5, 6], [], [0, 1, 5, 6], [0, 6]], 1, 2);
        [2, 4, 6, 8, 10].forEach(y => t.push([7, y, 1]));
        [4, 6, 8].forEach(y => t.push([7, y, 2]));
        t.push([7, 6, 3]);
        return t;
      },
    },
    pagoda: {
      name: "Your old board", build() {
        const t = [];
        rect(t, 0, 0, 9, 8, 0);
        rect(t, 2, 2, 7, 6, 1);
        rect(t, 4, 4, 5, 4, 2);
        rect(t, 6, 6, 3, 2, 3);
        t.push([8, 7, 4]);
        return t;
      },
    },
  };
  const ORDER = ["easy", "medium", "hard"];
  const OLD = { seedling: "easy", butterfly: "easy", flowerbed: "medium", pagoda: "hard" };   // an old board, and the level that took its place
  const built = {};
  function layout(id) {
    if (!built[id]) {
      let t = LAYOUTS[id].build();
      if (t.length % 2) t = t.slice(0, -1); // always an even number of tiles
      built[id] = t;
    }
    return built[id];
  }

  // ---------- the rule: a tile is free if nothing sits on it and its left or right side is open ----------
  // pos: [[x,y,z]...], alive: array of booleans. Returns an array of booleans.
  function neighbours(pos) {
    // for each tile: tiles on top of it, tiles touching its left side, tiles touching its right side
    const on = pos.map(() => []), left = pos.map(() => []), right = pos.map(() => []);
    for (let a = 0; a < pos.length; a++) for (let b = 0; b < pos.length; b++) {
      if (a === b) continue;
      const [ax, ay, az] = pos[a], [bx, by, bz] = pos[b];
      if (Math.abs(ay - by) >= 2) continue;
      if (bz === az + 1 && Math.abs(ax - bx) < 2) on[a].push(b);
      else if (bz === az && bx === ax - 2) left[a].push(b);
      else if (bz === az && bx === ax + 2) right[a].push(b);
    }
    return { on, left, right };
  }
  function freeOf(nb, alive, i) {
    if (!alive[i]) return false;
    if (nb.on[i].some(j => alive[j])) return false;
    return !nb.left[i].some(j => alive[j]) || !nb.right[i].some(j => alive[j]);
  }
  // why a tile can't move, for the friendly message: "under" or "sides"
  function whyBlocked(nb, alive, i) { return nb.on[i].some(j => alive[j]) ? "under" : "sides"; }

  // ---------- seeded randomness ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffleArr = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // play the board forward at random, removing two free tiles at a time, until it is empty.
  // The order found is a real solution, so giving each removed pair a matching kind makes a solvable deal.
  function pairOrder(pos, nb, alive0, r) {
    for (let attempt = 0; attempt < 400; attempt++) {
      const alive = alive0.slice(), pairs = [];
      let left = alive.filter(Boolean).length, ok = true;
      while (left > 0) {
        const free = [];
        for (let i = 0; i < pos.length; i++) if (freeOf(nb, alive, i)) free.push(i);
        if (free.length < 2) { ok = false; break; }
        // lean toward taking the higher tiles first, so tall stacks get spread across the game
        free.sort((a, b) => pos[b][2] - pos[a][2] + (r() - 0.5) * 2.4);
        const a = free[0], rest = free.slice(1);
        const b = rest[Math.floor(r() * rest.length)];
        alive[a] = alive[b] = false; left -= 2;
        pairs.push([a, b]);
      }
      if (ok) return pairs;
    }
    return null;
  }

  // a new deal: kinds[i] for every position, drawn from N kinds (the finds; one deal uses at most 36)
  function deal(layoutId, seed, N = 60) {
    const pos = layout(layoutId), nb = neighbours(pos), r = rng(seed);
    const pairs = pairOrder(pos, nb, pos.map(() => true), r);
    const P = pairs.length, K = Math.min(36, Math.ceil(P / 2), N);
    const kindsPick = shuffleArr(Array.from({ length: N }, (_, k) => k), r).slice(0, K);
    // each kind is used for two pairs (four tiles), handed out in a shuffled order
    let bag = []; do kindsPick.forEach(k => bag.push(k, k)); while (bag.length < P);   // (only goes round again with fewer than 36 finds)
    bag = shuffleArr(bag, r).slice(0, P);
    const kinds = pos.map(() => -1);
    pairs.forEach(([a, b], p) => { kinds[a] = kinds[b] = bag[p]; });
    return { layout: layoutId, seed, kinds };
  }

  // shuffle what's left so it can still be cleared: same tiles, new places
  function reshuffle(layoutId, kinds, alive, seed) {
    const pos = layout(layoutId), nb = neighbours(pos), r = rng(seed);
    const pairs = pairOrder(pos, nb, alive, r);
    if (!pairs) return null; // the tiles left are stacked so that no deal could work
    const count = {};
    kinds.forEach((k, i) => { if (alive[i]) count[k] = (count[k] || 0) + 1; });
    const bag = [];
    Object.entries(count).forEach(([k, c]) => { for (let n = 0; n < c / 2; n++) bag.push(+k); });
    shuffleArr(bag, r);
    const out = kinds.slice();
    pairs.forEach(([a, b], p) => { out[a] = out[b] = bag[p]; });
    return out;
  }

  // the matching pairs you can take right now
  function moves(nb, kinds, alive) {
    const free = [];
    for (let i = 0; i < kinds.length; i++) if (freeOf(nb, alive, i)) free.push(i);
    const out = [];
    for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) if (kinds[free[a]] === kinds[free[b]]) out.push([free[a], free[b]]);
    return out;
  }

  // can this board still be cleared? Depth-first search with memory, capped.
  // Safe moves are taken without branching: a kind whose last two tiles are both free, or whose
  // four tiles are all free, can never hurt to clear. Other pairs are tried, the most helpful first.
  // Returns { ok: true, first: [a,b] } | { ok: false } (proved stuck) | { ok: null } (ran out of time)
  function solve(layoutId, kinds, alive0, cap = 60000) {
    const pos = layout(layoutId), nb = neighbours(pos), n = pos.length;
    const blocks = pos.map(() => []); // the tiles each tile is holding down or hemming in
    for (let i = 0; i < n; i++) { nb.on[i].forEach(j => blocks[j].push(i)); nb.left[i].forEach(j => blocks[j].push(i)); nb.right[i].forEach(j => blocks[j].push(i)); }
    const seen = new Set();
    let nodes = 0;
    const key = al => { let s = ""; for (let i = 0; i < n; i += 30) { let v = 0; for (let j = i; j < Math.min(i + 30, n); j++) v = v * 2 + (al[j] ? 1 : 0); s += v.toString(36) + "."; } return s; };
    function safeMove(alive) {
      const byKind = {};
      for (let i = 0; i < n; i++) if (alive[i]) (byKind[kinds[i]] || (byKind[kinds[i]] = [])).push(i);
      for (const list of Object.values(byKind)) {
        if ((list.length === 2 || list.length === 4) && list.every(i => freeOf(nb, alive, i))) return [list[0], list[1]];
      }
      return null;
    }
    function rec(alive) {
      // take every safe move first, remembering them so they can be put back
      const taken = [];
      let m;
      while ((m = safeMove(alive))) { alive[m[0]] = alive[m[1]] = false; taken.push(m); }
      const undo = () => taken.forEach(([a, b]) => { alive[a] = alive[b] = true; });
      if (!alive.includes(true)) { const f = taken[0]; undo(); return { r: true, first: f }; }
      if (++nodes > cap) { undo(); return { r: null }; }
      const k = key(alive);
      if (seen.has(k)) { undo(); return { r: false }; }
      seen.add(k);
      const ms = moves(nb, kinds, alive);
      const score = ([a, b]) => blocks[a].filter(i => alive[i]).length + blocks[b].filter(i => alive[i]).length + 0.5 * (pos[a][2] + pos[b][2]);
      ms.sort((m1, m2) => score(m2) - score(m1));
      let timedOut = false;
      for (const mv of ms) {
        alive[mv[0]] = alive[mv[1]] = false;
        const res = rec(alive);
        alive[mv[0]] = alive[mv[1]] = true;
        if (res.r === true) { const f = taken[0] || mv; undo(); return { r: true, first: f }; }
        if (res.r === null) { timedOut = true; break; }
      }
      undo();
      return { r: timedOut ? null : false };
    }
    const res = rec(alive0.slice());
    if (res.r === true) return { ok: true, first: res.first };
    return { ok: res.r === null ? null : false };
  }

  return { LAYOUTS, ORDER, OLD, layout, neighbours, freeOf, whyBlocked, deal, reshuffle, moves, solve, rng };
})();
