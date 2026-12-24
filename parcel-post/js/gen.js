// Parcel Post: Shikaku puzzle maker and logic solver. Runs in a Web Worker (worker.js) or on the page.
//
// A puzzle is a square grid with numbered stamps. Split it into rectangles so each holds exactly one
// stamp whose number is its area. The maker cuts a random partition, drops one stamp in each piece,
// then asks the logic solver to finish it using only sound deductions. If logic alone reaches the end,
// the answer is unique (every step only removed impossible choices), and the hardest step it needed
// sets the difficulty:
//   1 Easy:   a stamp has only one rectangle left that fits.
//   2 Medium: a square only one stamp can still reach; squares every option of a stamp shares.
//   3 Hard:   "if this rectangle went here, some stamp or square would be left with no option".
(function (root) {
  "use strict";

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // How big the parcels tend to be, per size and difficulty: [mean area, spread, max area, allowed 1s]
  const SHAPE = {
    5: { easy: [3.6, 1.6, 6, 1], medium: [4.2, 1.8, 8, 1], hard: [4.6, 2.0, 9, 1] },
    7: { easy: [4.4, 2.0, 9, 1], medium: [5.2, 2.4, 10, 2], hard: [5.8, 2.6, 12, 2] },
    9: { easy: [5.0, 2.2, 10, 2], medium: [6.0, 2.8, 12, 2], hard: [6.6, 3.0, 14, 3] },
    12: { easy: [5.6, 2.6, 12, 3], medium: [6.6, 3.0, 15, 3], hard: [7.4, 3.4, 18, 4] },
  };
  const LEVEL = { easy: 1, medium: 2, hard: 3 };

  // Cut the N x N grid into rectangles: take the first empty square in reading order (it must be the
  // top-left corner of its piece) and pick a random rectangle that fits there.
  function partition(N, R, shape) {
    const [mean, sd, maxA] = shape;
    const own = new Int16Array(N * N).fill(-1), rects = [];
    for (let i = 0; i < N * N; i++) {
      if (own[i] >= 0) continue;
      const r0 = (i / N) | 0, c0 = i % N, opts = [];
      let tot = 0, wl = N - c0;
      for (let h = 1; r0 + h <= N; h++) {
        let w = 0;
        const rr = (r0 + h - 1) * N + c0;
        while (w < wl && own[rr + w] < 0) w++;
        wl = w;
        if (!wl) break;
        for (let w2 = 1; w2 <= wl; w2++) {
          const a = h * w2;
          if (a > maxA) break;
          let wt = a === 1 ? 0.03 : Math.exp(-((a - mean) ** 2) / (2 * sd * sd));
          const ratio = Math.max(h, w2) / Math.min(h, w2);
          if (ratio > 4) wt *= 0.25; else if (ratio > 2.5) wt *= 0.6;
          if (wt > 0) { opts.push([h, w2, wt]); tot += wt; }
        }
      }
      let h = 1, w = 1;
      if (tot > 0) {
        let x = R() * tot;
        for (const o of opts) { x -= o[2]; if (x <= 0) { h = o[0]; w = o[1]; break; } }
      }
      const id = rects.length;
      for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) own[(r0 + a) * N + c0 + b] = id;
      rects.push({ r: r0, c: c0, h, w });
    }
    return rects;
  }

  // ---------- the logic solver ----------
  // clues: [{ r, c, n }]. Returns { ok, level, steps, rects } where rects[i] = [r, c, h, w] for clue i.
  function solve(N, clues, maxLevel = 3) {
    const K = clues.length, at = new Int16Array(N * N).fill(-1);
    clues.forEach((q, i) => { at[q.r * N + q.c] = i; });
    // every rectangle each stamp could be
    const cands = clues.map((q, i) => {
      const out = [];
      for (let h = 1; h <= q.n; h++) {
        if (q.n % h) continue;
        const w = q.n / h;
        if (h > N || w > N) continue;
        for (let r0 = Math.max(0, q.r - h + 1); r0 <= q.r && r0 + h <= N; r0++) {
          for (let c0 = Math.max(0, q.c - w + 1); c0 <= q.c && c0 + w <= N; c0++) {
            let clean = true;
            for (let a = 0; a < h && clean; a++) for (let b = 0; b < w; b++) {
              const j = at[(r0 + a) * N + c0 + b];
              if (j >= 0 && j !== i) { clean = false; break; }
            }
            if (clean) out.push([r0, c0, h, w]);
          }
        }
      }
      return out;
    });
    // which (stamp, option) pairs cover each square
    const cover = Array.from({ length: N * N }, () => []);
    cands.forEach((l, i) => l.forEach(([r0, c0, h, w], j) => {
      for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) cover[(r0 + a) * N + c0 + b].push(i, j);
    }));
    const has = (rc, x) => { const r = (x / N) | 0, c = x % N; return r >= rc[0] && r < rc[0] + rc[2] && c >= rc[1] && c < rc[1] + rc[3]; };

    const mk = () => ({ alive: cands.map(l => new Uint8Array(l.length).fill(1)), cnt: Int16Array.from(cands.map(l => l.length)), fixed: new Int16Array(K).fill(-1), left: K });
    const clone = s => ({ alive: s.alive.map(a => a.slice()), cnt: s.cnt.slice(), fixed: s.fixed.slice(), left: s.left });
    const kill = (s, i, j) => { if (s.alive[i][j]) { s.alive[i][j] = 0; s.cnt[i]--; return true; } return false; };
    function fix(s, i, j) {
      s.fixed[i] = j; s.left--;
      const a = s.alive[i];
      for (let t = 0; t < a.length; t++) if (t !== j && a[t]) { a[t] = 0; s.cnt[i]--; }
      const [r0, c0, h, w] = cands[i][j];
      for (let p = 0; p < h; p++) for (let q = 0; q < w; q++) {
        const L = cover[(r0 + p) * N + c0 + q];
        for (let t = 0; t < L.length; t += 2) if (L[t] !== i) kill(s, L[t], L[t + 1]);
      }
    }
    // run the deductions up to `lv`; returns the hardest level used, or -1 on a contradiction
    function run(s, lv, count) {
      let used = 0;
      for (;;) {
        let changed = false;
        // 1: a stamp with a single option left
        for (let i = 0; i < K; i++) {
          if (s.fixed[i] >= 0) continue;
          if (s.cnt[i] === 0) return -1;
          if (s.cnt[i] === 1) { fix(s, i, s.alive[i].indexOf(1)); changed = true; used = Math.max(used, 1); if (count) count[1]++; }
        }
        if (changed) continue;
        if (s.left === 0) return used;
        if (lv < 2) return used;
        // 2a: a square only one stamp can still reach must belong to it
        for (let x = 0; x < N * N; x++) {
          const L = cover[x];
          let who = -1, many = false, covered = false;
          for (let t = 0; t < L.length; t += 2) {
            const i = L[t];
            if (!s.alive[i][L[t + 1]]) continue;
            if (s.fixed[i] >= 0) { covered = true; break; }
            if (who === -1) who = i; else if (who !== i) { many = true; break; }
          }
          if (covered || many) continue;
          if (who === -1) return -1; // nobody can wrap this square
          const a = s.alive[who];
          let k = false;
          for (let j = 0; j < a.length; j++) if (a[j] && !has(cands[who][j], x)) { a[j] = 0; s.cnt[who]--; k = true; }
          if (k) { changed = true; used = Math.max(used, 2); if (count) count[2]++; }
        }
        if (changed) continue;
        // 2b: the squares every option of a stamp shares are that stamp's
        for (let i = 0; i < K; i++) {
          if (s.fixed[i] >= 0) continue;
          let R0 = 0, C0 = 0, R1 = N, C1 = N;
          const a = s.alive[i];
          for (let j = 0; j < a.length; j++) if (a[j]) {
            const [r0, c0, h, w] = cands[i][j];
            R0 = Math.max(R0, r0); C0 = Math.max(C0, c0); R1 = Math.min(R1, r0 + h); C1 = Math.min(C1, c0 + w);
          }
          let k = false;
          for (let r = R0; r < R1; r++) for (let c = C0; c < C1; c++) {
            const L = cover[r * N + c];
            for (let t = 0; t < L.length; t += 2) if (L[t] !== i && kill(s, L[t], L[t + 1])) k = true;
          }
          if (k) { changed = true; used = Math.max(used, 2); if (count) count[2]++; }
        }
        if (changed) continue;
        if (lv < 3) return used;
        // 3: try each option; if the easier steps then hit a dead end, that option is impossible
        outer: for (let i = 0; i < K; i++) {
          if (s.fixed[i] >= 0) continue;
          const a = s.alive[i];
          for (let j = 0; j < a.length; j++) {
            if (!a[j]) continue;
            const t = clone(s);
            fix(t, i, j);
            if (run(t, 2, null) < 0) { kill(s, i, j); changed = true; used = 3; if (count) count[3]++; break outer; }
          }
        }
        if (!changed) return used;
      }
    }
    const s = mk(), count = [0, 0, 0, 0];
    const level = run(s, maxLevel, count);
    const ok = level >= 0 && s.left === 0;
    return { ok, level, count, rects: ok ? clues.map((_, i) => cands[i][s.fixed[i]]) : null };
  }

  // ---------- the maker ----------
  // Returns { n, diff, seed, clues: [[r, c, n]], sol: [[r, c, h, w]] (per clue), level }
  function generate(N, diff, seed) {
    const R = rng(seed), want = LEVEL[diff];
    let shape = SHAPE[N][diff];
    let best = null, bestScore = -1e9;
    for (let attempt = 0; attempt < 400; attempt++) {
      const rects = partition(N, R, shape);
      const ones = rects.filter(q => q.h * q.w === 1).length;
      if (ones > shape[3]) continue;
      // a few tries at where the stamps go: placement changes the logic a lot
      for (let place = 0; place < 6; place++) {
        const clues = rects.map(q => ({ r: q.r + ((R() * q.h) | 0), c: q.c + ((R() * q.w) | 0), n: q.h * q.w }));
        // big Easy sheets rarely finish on one-way fits alone; after a while allow a couple of Medium steps
        const lax = want === 1 && attempt >= 60;
        const res = solve(N, clues, lax ? 2 : want);
        if (!res.ok) continue;
        if (lax && res.level === 2 && res.count[2] <= 3) res.level = 1;
        // score: the right level first; for Hard, more hard steps is better; for Easy, fewer big parcels
        let score = res.level === want ? 1000 : -100 * Math.abs(res.level - want);
        if (want === 3) score += Math.min(6, res.count[3]) * 20;
        if (want === 2) score += Math.min(8, res.count[2]) * 5;
        if (score > bestScore) {
          bestScore = score;
          best = { n: N, diff, seed, level: res.level, clues: clues.map(q => [q.r, q.c, q.n]), sol: res.rects };
        }
        if (res.level === want && (want < 3 || res.count[3] >= 2)) return best;
      }
      if (best && best.level === want && attempt > 40) return best;
      // big Easy sheets sometimes need a few more 1-square parcels; allow them after a while
      if (attempt === 150) shape = shape.slice(0, 3).concat(shape[3] + 3);
    }
    return best;
  }

  const api = { rng, solve, generate, partition, SHAPE };
  if (typeof module !== "undefined") module.exports = api;
  root.ParcelGen = api;
})(typeof self !== "undefined" ? self : this);
