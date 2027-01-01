/* Galaxies engine: puzzle rules, a logic solver and a generator.
   The board is W x H cells. Dots sit on a doubled grid: (dx, dy) runs 0..2W, 0..2H, so a cell's
   centre is (2c+1, 2r+1), the middle of an edge is even on one axis, and a corner is even on both.
   Every region (a "galaxy") holds exactly one dot and looks the same after a half turn around it:
   the partner of cell (c, r) around dot (dx, dy) is (dx-1-c, dy-1-r).
   The solver only uses certain logic (no guessing); a puzzle it finishes has one answer, and a
   separate counter double-checks that no second answer exists. Works in a page or a worker. */
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- geometry ---- */
  function mirror(p, i, d) {
    const c = i % p.w, r = (i - c) / p.w, dot = p.dots[d];
    const c2 = dot.x - 1 - c, r2 = dot.y - 1 - r;
    if (c2 < 0 || r2 < 0 || c2 >= p.w || r2 >= p.h) return -1;
    return r2 * p.w + c2;
  }
  // the 1, 2 or 4 cells a dot touches: they always belong to it
  function core(p, d) {
    const dot = p.dots[d], xs = dot.x % 2 ? [(dot.x - 1) / 2] : [dot.x / 2 - 1, dot.x / 2];
    const ys = dot.y % 2 ? [(dot.y - 1) / 2] : [dot.y / 2 - 1, dot.y / 2];
    const out = [];
    for (const y of ys) for (const x of xs) if (x >= 0 && y >= 0 && x < p.w && y < p.h) out.push(y * p.w + x);
    return out;
  }
  function neighbours(p, i) {
    const c = i % p.w, out = [];
    if (c > 0) out.push(i - 1);
    if (c < p.w - 1) out.push(i + 1);
    if (i >= p.w) out.push(i - p.w);
    if (i < p.w * (p.h - 1)) out.push(i + p.w);
    return out;
  }

  /* ---- is a finished (or partial) colouring right? ----
     own[i] = dot index or -1. Returns per dot whether its region is whole and symmetric,
     and whether the whole board is solved. */
  function check(p, own) {
    const n = p.w * p.h, D = p.dots.length, ok = new Array(D).fill(true);
    for (let i = 0; i < n; i++) {
      const d = own[i];
      if (d < 0) continue;
      const m = mirror(p, i, d);
      if (m < 0 || own[m] !== d) ok[d] = false;
    }
    for (let d = 0; d < D; d++) {
      const cs = core(p, d);
      if (cs.some((i) => own[i] !== d)) { ok[d] = false; continue; }
      // connected: everything painted d is reachable from the dot
      const seen = new Uint8Array(n), st = cs.slice();
      cs.forEach((i) => { seen[i] = 1; });
      let cnt = 0;
      while (st.length) { const i = st.pop(); cnt++; for (const j of neighbours(p, i)) if (!seen[j] && own[j] === d) { seen[j] = 1; st.push(j); } }
      let total = 0;
      for (let i = 0; i < n; i++) if (own[i] === d) total++;
      if (cnt !== total) ok[d] = false;
    }
    const full = own.every((d) => d >= 0);
    return { ok, solved: full && ok.every(Boolean) };
  }

  /* ---- the logic solver ----
     cand is a flat Uint8Array: cand[i * D + d] = 1 while dot d is still possible for cell i. */
  function prep(p) {
    const n = p.w * p.h, D = p.dots.length;
    const mir = new Int16Array(n * D), cores = [];
    for (let i = 0; i < n; i++) for (let d = 0; d < D; d++) mir[i * D + d] = mirror(p, i, d);
    for (let d = 0; d < D; d++) cores.push(core(p, d));
    const nb = [];
    for (let i = 0; i < n; i++) nb.push(neighbours(p, i));
    return { n, D, mir, cores, nb };
  }
  function freshCand(p, G) {
    const { n, D, mir, cores } = G, cand = new Uint8Array(n * D);
    for (let i = 0; i < n; i++) for (let d = 0; d < D; d++) if (mir[i * D + d] >= 0) cand[i * D + d] = 1;
    for (let d = 0; d < D; d++) for (const i of cores[d]) { for (let e = 0; e < D; e++) cand[i * D + e] = 0; cand[i * D + d] = 1; }
    return cand;
  }
  // level-1 logic until nothing changes; returns false on a contradiction
  // `rounds` stops early (a quick look ahead for level 2)
  function propagate(G, cand, rounds = 1000) {
    const { n, D, mir, cores, nb } = G;
    const seen = new Uint8Array(n), stack = [];
    for (let guard = 0; guard < rounds; guard++) {
      let ch = false;
      for (let i = 0; i < n; i++) {
        let cnt = 0, last = -1;
        for (let d = 0; d < D; d++) {
          if (!cand[i * D + d]) continue;
          const m = mir[i * D + d];
          if (m < 0 || !cand[m * D + d]) { cand[i * D + d] = 0; ch = true; continue; }
          cnt++; last = d;
        }
        if (cnt === 0) return false;
        if (cnt === 1) {   // settled: its partner must be the same galaxy
          const m = mir[i * D + last];
          for (let e = 0; e < D; e++) if (e !== last && cand[m * D + e]) { cand[m * D + e] = 0; ch = true; }
        }
      }
      // a cell can only join a galaxy it can reach from the dot through cells that could also join it
      for (let d = 0; d < D; d++) {
        seen.fill(0); stack.length = 0;
        for (const i of cores[d]) { seen[i] = 1; stack.push(i); }
        while (stack.length) { const i = stack.pop(); for (const j of nb[i]) if (!seen[j] && cand[j * D + d]) { seen[j] = 1; stack.push(j); } }
        for (let i = 0; i < n; i++) if (cand[i * D + d] && !seen[i]) { cand[i * D + d] = 0; ch = true; }
      }
      // a settled cell must be joined to its dot: if every route runs through one cell, that cell is settled too
      if (!ch) { ch = bridges(G, cand); if (ch && G.work) G.work.b++; }
      if (!ch) return true;
    }
    return true;
  }
  // For each galaxy: settled cells far from the dot need a path back; a cell that every such path
  // must pass through (it cuts them off when removed) is settled to that galaxy as well.
  function bridges(G, cand) {
    const { n, D, cores, nb } = G;
    let ch = false;
    const seen = new Uint8Array(n);
    for (let d = 0; d < D; d++) {
      const fixed = [];
      for (let i = 0; i < n; i++) {
        if (!cand[i * D + d]) continue;
        let only = true;
        for (let e = 0; e < D; e++) if (e !== d && cand[i * D + e]) { only = false; break; }
        if (only) fixed.push(i);
      }
      const coreSet = new Set(cores[d]);
      const targets = fixed.filter((i) => !coreSet.has(i));
      if (!targets.length) continue;
      for (let x = 0; x < n; x++) {
        if (!cand[x * D + d] || coreSet.has(x)) continue;
        let free = false;
        for (let e = 0; e < D; e++) if (e !== d && cand[x * D + e]) { free = true; break; }
        if (!free) continue;
        // remove x: can every settled cell still reach the dot?
        seen.fill(0); seen[x] = 1;
        const st = [];
        for (const i of cores[d]) { seen[i] = 1; st.push(i); }
        while (st.length) { const i = st.pop(); for (const j of nb[i]) if (!seen[j] && cand[j * D + d]) { seen[j] = 1; st.push(j); } }
        if (targets.some((t) => !seen[t])) {
          for (let e = 0; e < D; e++) if (e !== d) cand[x * D + e] = 0;
          ch = true;
        }
      }
    }
    return ch;
  }
  const settled = (G, cand) => {
    const { n, D } = G;
    for (let i = 0; i < n; i++) { let c = 0; for (let d = 0; d < D; d++) c += cand[i * D + d]; if (c !== 1) return false; }
    return true;
  };
  // old level 2: "if this cell joined that galaxy, something right beside it breaks", so it can't. New puzzles never
  // need it (2026-12-31: no "what if" at any level; every board is finished by the level-1 rules alone).
  const PEEK = 2;
  function tryOut(G, cand) {
    const { n, D } = G;
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let d = 0; d < D; d++) c += cand[i * D + d];
      if (c < 2) continue;
      for (let d = 0; d < D; d++) {
        if (!cand[i * D + d]) continue;
        const t = cand.slice();
        for (let e = 0; e < D; e++) if (e !== d) t[i * D + e] = 0;
        if (!propagate(G, t, PEEK)) { cand[i * D + d] = 0; return true; }
      }
    }
    return false;
  }
  // Solve with logic only. Returns { solved, own, l2 } where l2 counts the harder steps used.
  function solve(p, maxLevel = 2) {
    const G = Object.assign({}, prep(p), { work: { b: 0 } }), cand = freshCand(p, G);
    let l2 = 0;
    if (!propagate(G, cand)) return { solved: false, l2 };
    while (!settled(G, cand)) {
      if (maxLevel < 2 || !tryOut(G, cand)) return { solved: false, l2 };
      l2++;
      if (!propagate(G, cand)) return { solved: false, l2 };
    }
    return { solved: true, own: toOwn(G, cand), l2, bridges: G.work.b };
  }
  function toOwn(G, cand) {
    const own = new Array(G.n).fill(-1);
    for (let i = 0; i < G.n; i++) for (let d = 0; d < G.D; d++) if (cand[i * G.D + d]) { own[i] = d; break; }
    return own;
  }
  // What logic can be sure of from the squares painted so far (own[i] = dot or -1, trusted as right).
  // Returns, per square, the one galaxy it must belong to, or -1 if that isn't certain yet.
  function deduce(p, own) {
    const G = prep(p), cand = freshCand(p, G);
    for (let i = 0; i < G.n; i++) if (own[i] >= 0) for (let e = 0; e < G.D; e++) if (e !== own[i]) cand[i * G.D + e] = 0;
    const out = new Array(G.n).fill(-1);
    if (!propagate(G, cand)) return out;
    for (let i = 0; i < G.n; i++) { let c = 0, last = -1; for (let d = 0; d < G.D; d++) if (cand[i * G.D + d]) { c++; last = d; } if (c === 1) out[i] = last; }
    return out;
  }
  // how many answers (stops at `limit`): a plain search, used to double-check uniqueness
  function countSolutions(p, limit = 2) {
    const G = prep(p);
    let count = 0, nodes = 0;
    function rec(cand) {
      if (count >= limit || nodes++ > 20000) return;
      if (!propagate(G, cand)) return;
      let best = -1, bc = 99;
      for (let i = 0; i < G.n; i++) {
        let c = 0;
        for (let d = 0; d < G.D; d++) c += cand[i * G.D + d];
        if (c > 1 && c < bc) { bc = c; best = i; }
      }
      if (best < 0) { if (check(p, toOwn(G, cand)).solved) count++; return; }
      for (let d = 0; d < G.D; d++) {
        if (!cand[best * G.D + d]) continue;
        const t = cand.slice();
        for (let e = 0; e < G.D; e++) if (e !== d) t[best * G.D + e] = 0;
        rec(t);
      }
    }
    rec(freshCand(p, G));
    return nodes > 20000 ? limit : count;
  }

  /* ---- the generator ---- */
  const SETTINGS = {
    // bigger galaxies leave fewer giveaways. Every level is solved by the rules alone (no "what if", 2026-12-31);
    // Hard makes `pick` boards and keeps the one with the fewest (so the biggest) galaxies.
    easy:   { grow: [3, 7],  pick: 1 },
    medium: { grow: [5, 12], pick: 1 },
    hard:   { grow: [8, 20], pick: 3 },
  };
  function carve(w, h, rng, grow) {
    const n = w * h, own = new Int16Array(n).fill(-1), dots = [];
    const order = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const p = { w, h, dots };
    for (const start of order) {
      if (own[start] >= 0) continue;
      const c = start % w, r = (start - c) / w;
      // seed: a single cell, two side by side, two stacked, or a 2x2 block (dot on a centre, edge or corner)
      const seeds = [];
      if (c + 1 < w && own[start + 1] < 0) seeds.push({ x: 2 * c + 2, y: 2 * r + 1, cells: [start, start + 1] });
      if (r + 1 < h && own[start + w] < 0) seeds.push({ x: 2 * c + 1, y: 2 * r + 2, cells: [start, start + w] });
      if (c + 1 < w && r + 1 < h && own[start + 1] < 0 && own[start + w] < 0 && own[start + w + 1] < 0)
        seeds.push({ x: 2 * c + 2, y: 2 * r + 2, cells: [start, start + 1, start + w, start + w + 1] });
      let seed = { x: 2 * c + 1, y: 2 * r + 1, cells: [start] };
      if (seeds.length && rng() < 0.6) seed = seeds[Math.floor(rng() * seeds.length)];
      const d = dots.length;
      dots.push({ x: seed.x, y: seed.y });
      const region = seed.cells.slice();
      region.forEach((i) => { own[i] = d; });
      const target = grow[0] + Math.floor(rng() * (grow[1] - grow[0] + 1));
      for (let tries = 0; region.length < target && tries < 60; tries++) {
        const fr = [];
        for (const i of region) for (const j of neighbours(p, i)) if (own[j] < 0) fr.push(j);
        if (!fr.length) break;
        const j = fr[Math.floor(rng() * fr.length)], m = mirror(p, j, d);
        if (m < 0 || own[m] >= 0) continue;
        own[j] = d; region.push(j);
        if (m !== j) { own[m] = d; region.push(m); }
      }
    }
    return tidy(p, Array.from(own), rng, grow[1]);
  }
  // Leftover one-cell galaxies: join two neighbouring galaxies whenever the pair is itself symmetric
  // (its dot moves to the new centre). Small ones first, so few lone cells are left.
  function tidy(p, own, rng, maxSize) {
    const { w } = p, D = p.dots.length;
    const cells = Array.from({ length: D }, () => []);
    own.forEach((d, i) => cells[d].push(i));
    for (let round = 0; round < 6; round++) {
      let merged = false;
      const pairs = [];
      for (let i = 0; i < own.length; i++) for (const j of neighbours(p, i)) {
        const a = own[i], b = own[j];
        if (a < b && (cells[a].length <= 2 || cells[b].length <= 2)) pairs.push([a, b]);
      }
      for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
      pairs.sort((x, y) => Math.min(cells[x[0]].length, cells[x[1]].length) - Math.min(cells[y[0]].length, cells[y[1]].length));
      for (const [a, b] of pairs) {
        if (!cells[a].length || !cells[b].length) continue;
        const u = cells[a].concat(cells[b]);
        if (u.length > Math.max(maxSize, 4)) continue;
        let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
        for (const i of u) { const c = i % w, r = (i - c) / w; x0 = Math.min(x0, c); x1 = Math.max(x1, c); y0 = Math.min(y0, r); y1 = Math.max(y1, r); }
        const cx = x0 + x1 + 1, cy = y0 + y1 + 1, set = new Set(u);
        if (!u.every((i) => { const c = i % w, r = (i - c) / w; return set.has((cy - 1 - r) * w + (cx - 1 - c)); })) continue;
        const keep = { w: p.w, h: p.h, dots: [{ x: cx, y: cy }] };
        if (!core(keep, 0).every((i) => set.has(i))) continue;
        p.dots[a] = { x: cx, y: cy };
        for (const i of cells[b]) own[i] = a;
        cells[a] = u; cells[b] = [];
        merged = true;
      }
      if (!merged) break;
    }
    // renumber so there are no empty galaxies
    const map = new Array(D).fill(-1), dots = [];
    for (let d = 0; d < D; d++) if (cells[d].length) { map[d] = dots.length; dots.push(p.dots[d]); }
    p.dots = dots;
    return { p, own: own.map((d) => map[d]) };
  }
  function generate(w, h, diff, seed) {
    const rng = mulberry32(seed >>> 0), S = SETTINGS[diff] || SETTINGS.easy;
    let best = null, found = 0;
    for (let tries = 0; tries < 400; tries++) {
      const { p, own } = carve(w, h, rng, S.grow);
      const sizes = new Array(p.dots.length).fill(0);
      own.forEach((d) => { sizes[d]++; });
      const singles = sizes.filter((s) => s === 1).length;
      if (singles > Math.max(2, Math.floor(w * h / 24))) continue;
      if (p.dots.length < Math.ceil(w * h / 9)) continue;   // a handful of galaxies at least, so no board is a giveaway
      const r = solve(p, 1);
      if (!r.solved) continue;
      if (countSolutions(p, 2) !== 1) continue;
      const out = { w, h, dots: p.dots, solution: r.own, l2: 0, tries };
      // the one that needs the most "this square is the only way through" steps, then the fewest galaxies
      const score = r.bridges * 100 - p.dots.length;
      if (!best || score > best.score) best = Object.assign(out, { score });
      if (++found >= S.pick) break;
    }
    if (best) delete best.score;
    return best;
  }
  // colours: neighbouring galaxies get different colour numbers
  function colourise(pz, k) {
    const D = pz.dots.length, adj = Array.from({ length: D }, () => new Set());
    const p = { w: pz.w, h: pz.h, dots: pz.dots };
    pz.solution.forEach((d, i) => { for (const j of neighbours(p, i)) { const e = pz.solution[j]; if (e !== d) { adj[d].add(e); adj[e].add(d); } } });
    const col = new Array(D).fill(-1);
    const order = [...Array(D).keys()].sort((a, b) => adj[b].size - adj[a].size);
    for (const d of order) {
      const used = new Set([...adj[d]].map((e) => col[e]));
      let c = (d * 3) % k;
      for (let t = 0; t < k && used.has(c); t++) c = (c + 1) % k;
      col[d] = c;
    }
    return col;
  }

  const api = { deduce, carve, mulberry32, mirror, core, neighbours, check, solve, countSolutions, generate, colourise, SETTINGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Galaxies = api;
})(typeof self !== 'undefined' ? self : this);
