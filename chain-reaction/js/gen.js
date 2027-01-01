/* Chain Reaction: the rules, the puzzle maker and the solvers. No drawing in here.
 *
 * Shells: 0 RING, 1 CROSS, 2 WILLOW, 3 SPINNER (Medium and Hard only).
 *   RING    lights the 8 squares exactly 2 away: (+-2,0) (0,+-2) (+-2,+-2). It jumps over anything in between.
 *   CROSS   sparks run along its row and column, all 4 ways, until a blocker; every mortar they pass is lit.
 *   WILLOW  sparks fall straight down until a blocker.
 *   SPINNER sparks run along the 4 diagonals until a blocker, like a Cross turned on its side.
 * The match lights its starting mortar. A fired shell lights every mortar its sparks reach; loaded ones fire too.
 * Win: every mortar is filled and every one fires, in the single chain from the match.
 *
 * A puzzle is made by building a working answer first (each new mortar sits where an earlier shell's sparks land),
 * then hiding it: the player gets the tray (the answer's shells, counted) and has to place them.
 */
(typeof window !== "undefined" ? window : self).CHAIN = (() => {
  "use strict";
  const RING = 0, CROSS = 1, WILLOW = 2, SPINNER = 3;
  const NAMES = ["Ring", "Cross", "Willow", "Spinner"];
  const SIZES = { small: { w: 6, h: 7 }, big: { w: 7, h: 9 } };
  // [min, max] mortars, and blockers, per size and difficulty
  const PLAN = {
    small: { easy: { n: [5, 6], b: [0, 1] }, medium: { n: [6, 7], b: [3, 4] }, hard: { n: [8, 9], b: [3, 5] } },
    big: { easy: { n: [6, 7], b: [0, 1] }, medium: { n: [8, 9], b: [4, 6] }, hard: { n: [10, 11], b: [5, 7] } },
  };
  const DEEP = { easy: 0.3, medium: 0.7, hard: 0.85 };
  const typesFor = (diff) => (diff === "easy" ? 3 : 4);

  function rng(seed) {   // small seeded random: the same seed gives the same puzzle
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---- geometry ----
  function sparkCells(w, h, block, x, y, t) {
    const out = [], ok = (a, b) => a >= 0 && b >= 0 && a < w && b < h;
    const ray = (dx, dy) => { let a = x + dx, b = y + dy; while (ok(a, b) && !block[b * w + a]) { out.push(b * w + a); a += dx; b += dy; } };
    if (t === RING) {
      for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [2, -2], [-2, 2], [-2, -2]]) if (ok(x + dx, y + dy)) out.push((y + dy) * w + x + dx);
    } else if (t === CROSS) { ray(1, 0); ray(-1, 0); ray(0, 1); ray(0, -1); }
    else if (t === WILLOW) ray(0, 1);
    else { ray(1, 1); ray(1, -1); ray(-1, 1); ray(-1, -1); }
    return out;
  }

  // puz: { w, h, block:[cell index], mortars:[[x,y]], start, match:[x,y], quota:[n per type], sol:[type per mortar], ntypes }
  function prep(puz) {
    const { w, h } = puz, n = puz.mortars.length;
    puz.isBlock = new Uint8Array(w * h); puz.block.forEach((i) => { puz.isBlock[i] = 1; });
    puz.at = new Int16Array(w * h).fill(-1); puz.mortars.forEach(([x, y], i) => { puz.at[y * w + x] = i; });
    puz.cells = []; puz.lit = [];
    for (let m = 0; m < n; m++) {
      const [x, y] = puz.mortars[m], cs = [], ls = [];
      for (let t = 0; t < 4; t++) {
        const c = sparkCells(w, h, puz.isBlock, x, y, t); let mask = 0;
        c.forEach((ci) => { if (puz.at[ci] >= 0) mask |= 1 << puz.at[ci]; });
        cs.push(c); ls.push(mask);
      }
      puz.cells.push(cs); puz.lit.push(ls);
    }
    puz.full = (1 << n) - 1;
    return puz;
  }

  // the chain from the match: assign[m] = type or -1. Returns lit (mask), fired (mask) and the firing order.
  function chain(puz, assign) {
    const n = puz.mortars.length, order = [], depth = new Array(n).fill(-1);
    let lit = 1 << puz.start, fired = 0;
    const q = [];
    if (assign[puz.start] >= 0) { q.push(puz.start); fired |= 1 << puz.start; depth[puz.start] = 0; }
    for (let i = 0; i < q.length; i++) {
      const m = q[i]; order.push(m);
      const ls = puz.lit[m][assign[m]]; lit |= ls;
      for (let k = 0; k < n; k++) if ((ls >> k & 1) && !(fired >> k & 1) && assign[k] >= 0) { fired |= 1 << k; depth[k] = depth[m] + 1; q.push(k); }
    }
    return { lit, fired, order, depth };
  }
  const isWin = (puz, assign) => assign.every((t) => t >= 0) && chain(puz, assign).fired === puz.full;

  // all answers (up to cap) that agree with fixed[] (type or -1), using exactly the tray's counts.
  // Walks the chain itself: the next shell to decide is always the lowest-numbered mortar already lit but not yet
  // fired, so every answer is found once and dead ends (something nothing can reach) are dropped at once.
  function solutions(puz, cap, fixed) {
    const n = puz.mortars.length, nt = puz.quota.length, left = puz.quota.slice(), a = new Array(n).fill(-1), out = [];
    const lit = puz.lit, full = puz.full;
    for (let i = 0; i < n; i++) if (fixed && fixed[i] >= 0) { left[fixed[i]]--; }
    if (left.some((v) => v < 0)) return out;
    function go(fired, litm) {
      if (out.length >= cap) return;
      const fr = litm & ~fired;
      if (!fr) { if (fired === full) out.push(a.slice()); return; }
      const m = 31 - Math.clz32(fr & -fr);
      if (fixed && fixed[m] >= 0) { a[m] = fixed[m]; go(fired | 1 << m, litm | lit[m][a[m]]); a[m] = -1; return; }
      for (let t = 0; t < nt; t++) if (left[t] > 0) { left[t]--; a[m] = t; go(fired | 1 << m, litm | lit[m][t]); a[m] = -1; left[t]++; if (out.length >= cap) return; }
    }
    go(0, 1 << puz.start);
    return out;
  }

  // ---- reasoning solver: what a player can work out by rules, no guessing ----
  // Rules: (1) tray counts: a type that's used up leaves the others; a type with only as many possible homes as
  // shells left must go in exactly those; (2) every mortar but the first needs a lighter: if only one mortar could
  // light it, that mortar's type is pinned; (3) "that shell there would leave something nobody can reach": a shell
  // type is struck out of a mortar when, with it there, some mortar could no longer be lit by any chain (a plain
  // look at the map, no trying out of whole boards). relaxed=false turns rule 3 off.
  function deduce(puz, relaxed) {
    const n = puz.mortars.length, nt = puz.quota.length, dom = new Array(n).fill((1 << nt) - 1), pc = (v) => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1) + (v >> 3 & 1);
    const reachAll = (d) => {
      let seen = 1 << puz.start; const q = [puz.start];
      for (let i = 0; i < q.length; i++) {
        let ls = 0; for (let t = 0; t < nt; t++) if (d[q[i]] >> t & 1) ls |= puz.lit[q[i]][t];
        let nw = ls & ~seen; while (nw) { const b = nw & -nw; nw ^= b; seen |= b; q.push(31 - Math.clz32(b)); }
      }
      return seen === puz.full;
    };
    let changed = true, used3 = false;
    while (changed) {
      changed = false;
      for (let t = 0; t < nt; t++) {
        let a = 0, hcount = 0; for (let m = 0; m < n; m++) { if (dom[m] === 1 << t) a++; if (dom[m] >> t & 1) hcount++; }
        if (a > puz.quota[t] || hcount < puz.quota[t]) return { solved: false, broken: true };
        if (a === puz.quota[t]) for (let m = 0; m < n; m++) if (dom[m] !== 1 << t && (dom[m] >> t & 1)) { dom[m] &= ~(1 << t); changed = true; }
        if (hcount === puz.quota[t]) for (let m = 0; m < n; m++) if ((dom[m] >> t & 1) && dom[m] !== 1 << t) { dom[m] = 1 << t; changed = true; }
      }
      for (let m = 0; m < n; m++) {
        if (m === puz.start) continue;
        const who = new Map();
        for (let p = 0; p < n; p++) if (p !== m) for (let t = 0; t < nt; t++) if ((dom[p] >> t & 1) && (puz.lit[p][t] >> m & 1)) who.set(p, (who.get(p) || 0) | 1 << t);
        if (!who.size) return { solved: false, broken: true };
        if (who.size === 1) { const [p, mask] = [...who][0]; if ((dom[p] & mask) !== dom[p]) { dom[p] &= mask; changed = true; } }
      }
      if (!changed && relaxed) {
        for (let p = 0; p < n && !changed; p++) if (pc(dom[p]) > 1) for (let t = 0; t < nt; t++) if (dom[p] >> t & 1) {
          const old = dom[p]; dom[p] = 1 << t; const ok = reachAll(dom); dom[p] = old;
          if (!ok) { dom[p] &= ~(1 << t); changed = true; used3 = true; }
        }
      }
      if (dom.some((d) => !d)) return { solved: false, broken: true };
    }
    return { solved: dom.every((d) => pc(d) === 1), usedLookahead: used3, dom };
  }

  // ---- the maker ----
  function build(size, diff, r, deep) {
    const { w, h } = SIZES[size], plan = PLAN[size][diff], nt = typesFor(diff);
    const pick = (a, b) => a + Math.floor(r() * (b - a + 1));
    const N = pick(plan.n[0], plan.n[1]), nb = pick(plan.b[0], plan.b[1]);
    const block = new Uint8Array(w * h), taken = new Uint8Array(w * h);
    const list = [];
    for (let i = 0; i < nb; i++) { const c = Math.floor(r() * w * h); if (!block[c]) { block[c] = 1; taken[c] = 1; list.push(c); } }
    const mortars = [], types = [];
    let c0; do { c0 = (h - 1 - Math.floor(r() * 3)) * w + Math.floor(r() * w); } while (taken[c0]);
    taken[c0] = 1; mortars.push([c0 % w, Math.floor(c0 / w)]); types.push(Math.floor(r() * nt));
    let guard = 0;
    while (mortars.length < N && guard++ < 200) {
      // prefer growing from a recent mortar so the chain runs deep, not wide
      const pi = r() < deep ? mortars.length - 1 : r() < 0.5 ? Math.max(0, mortars.length - 1 - Math.floor(r() * 3)) : Math.floor(r() * mortars.length);
      const opts = sparkCells(w, h, block, mortars[pi][0], mortars[pi][1], types[pi]).filter((c) => !taken[c]);
      if (!opts.length) continue;
      const c = opts[Math.floor(r() * opts.length)];
      taken[c] = 1; mortars.push([c % w, Math.floor(c / w)]); types.push(Math.floor(r() * nt));
    }
    if (mortars.length < N) return null;
    // all shell types should be used, and none should be a lone copy on the harder boards
    const quota = new Array(nt).fill(0); types.forEach((t) => quota[t]++);
    if (quota.some((q) => q === 0) || (diff === "hard" && quota.some((q) => q < 2))) return null;
    // the match post stands just under the board, in the first mortar's column; its fuse runs up to the mortar,
    // so nothing else may sit in the squares under that mortar
    const [sx, sy] = mortars[0];
    for (let y = sy + 1; y < h; y++) if (taken[y * w + sx]) return null;
    const match = [sx, h];
    const puz = prep({ w, h, block: list, mortars, start: 0, match, quota, sol: types, ntypes: nt, size, diff });
    if (!isWin(puz, types)) return null;
    puz.taken = taken;
    return puz;
  }

  // a few more clouds, each kept only if the answer still works and there are fewer other answers
  function clouds(puz, r) {
    const { w, h } = puz, extra = puz.diff === "hard" ? 5 : 3;
    let cnt = solutions(puz, 40, null).length;
    for (let k = 0; k < extra * 10 && cnt > 1 && puz.block.length < PLAN[puz.size][puz.diff].b[1] + extra; k++) {
      const c = Math.floor(r() * w * h); if (puz.taken[c] || puz.match[0] === c % w && Math.floor(c / w) > puz.mortars[0][1]) continue;
      const blk = puz.block.concat(c), t = prep({ w, h, block: blk, mortars: puz.mortars, start: 0, match: puz.match, quota: puz.quota, sol: puz.sol, ntypes: puz.ntypes, size: puz.size, diff: puz.diff });
      if (!isWin(t, t.sol)) continue;
      const c2 = solutions(t, 40, null).length;
      if (c2 < cnt) { cnt = c2; Object.assign(puz, { block: t.block, isBlock: t.isBlock, cells: t.cells, lit: t.lit }); puz.taken[c] = 1; }
    }
  }

  // make(size, diff, seed) -> puzzle with .stats. Easy: any working board. Medium: one answer, and reasoning finds it.
  // Hard: one answer, more mortars, and reasoning (the plain rules, or the look-at-the-map rule) still finds it.
  function make(size, diff, seed, budgetMs) {
    const r = rng(seed == null ? (Math.random() * 4294967296) >>> 0 : seed), t0 = Date.now(), lim = budgetMs || 2200;
    let tries = 0, loops = 0, best = null, bestScore = -1;
    const deep = DEEP[diff];
    while (true) {
      const puz = build(size, diff, r, deep); if (puz) tries++;
      loops++;
      if (puz) {
        let score, info = {};
        if (diff !== "easy" && tries > 0) clouds(puz, r);
        if (diff === "easy") { score = 1; info.answers = solutions(puz, 6, null).length; }
        else {
          const sols = solutions(puz, 2, null).length, plain = deduce(puz, false), look = deduce(puz, true);
          info = { answers: sols, plain: plain.solved, lookahead: look.solved };
          score = (sols === 1 ? 2 : 0) + (look.solved ? 1 : 0) + (plain.solved && diff === "medium" ? 0.5 : 0);
          if (diff === "hard" && plain.solved) score -= 0.25;   // Hard: prefer ones that need the look-at-the-map rule
        }
        if (score > bestScore) { best = puz; bestScore = score; best.stats = Object.assign({ tries: 0, ms: 0 }, info); }
        if (diff === "easy") break;
        if (score >= (diff === "hard" ? 2.75 : 3)) break;
        if (score >= 2 && Date.now() - t0 > (diff === "hard" ? 900 : 1200)) break;   // unique answer found, reasoning check out of time
      }
      if (best && ((Date.now() - t0 > lim && (diff === "easy" || bestScore >= 2)) || Date.now() - t0 > lim * 3)) break;
      if (loops > 600000) break;
    }
    best.stats.tries = tries; best.stats.ms = Date.now() - t0; best.stats.score = bestScore;
    return best;
  }

  // the plain data worth saving, and getting it back
  const pack = (p) => ({ w: p.w, h: p.h, block: p.block, mortars: p.mortars, start: p.start, match: p.match, quota: p.quota, sol: p.sol, ntypes: p.ntypes, size: p.size, diff: p.diff });
  const unpack = (d) => prep(JSON.parse(JSON.stringify(d)));

  return { RING, CROSS, WILLOW, SPINNER, NAMES, SIZES, PLAN, typesFor, rng, sparkCells, prep, chain, isWin, solutions, deduce, make, pack, unpack };
})();
