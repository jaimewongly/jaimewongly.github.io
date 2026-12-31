/* Best in Show: the puzzle maker, the plain checker and the deduction rater (no drawing here).
 *
 * A puzzle is n things, each with a hidden whole weight from 1 to hi, no two the same. Balance scales compare one or
 * more things on each pan: the left pan is heavier (1), lighter (-1) or they balance (0).
 *
 * The maker rolls fresh weights, adds random scales until a brute-force check over every weight assignment leaves
 * exactly one answer, then drops every scale that isn't needed. The rater then solves it the way a person would:
 * each step takes the fewest scales at once (with "no two the same" and what is already known) that pins down
 * something new. The difficulty is the most scales one step ever needs; Easy uses one scale at a time.
 *
 *   WEIGH.make(diff, seed)   -> { diff, n, hi, seed, w: [weights], scales: [{ l: [i], r: [i], tip }], order, why, need }
 *   WEIGH.count(p)           -> how many weight assignments agree with every scale (1 for a good puzzle)
 *   WEIGH.holds(sc, w)       -> true if weights w agree with that scale
 *   WEIGH.valid(p)           -> a saved puzzle is well formed (and still has exactly one answer)
 */
window.WEIGH = (function () {
  "use strict";
  // Easy: 3 things weighing 1 to 4 (with 1 to 6 three things can never have one answer: the scales only see order
  // and sums). Medium: 5 things, 1 to 6. Hard: 6 things, 1 to 6, stacked pans, and a step that needs two scales at once.
  const DIFFS = ["easy", "medium", "hard"];
  const SPEC = {
    easy:   { n: 3, hi: 4, pan: 2, minS: 2, maxS: 3, maxK: 1, minK: 1, stacked: 0 },
    medium: { n: 5, hi: 6, pan: 2, minS: 3, maxS: 5, maxK: 2, minK: 1, stacked: 1 },
    hard:   { n: 6, hi: 6, pan: 3, minS: 4, maxS: 6, maxK: 3, minK: 2, stacked: 2 },
  };

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // every way to give n things different weights from 1..hi
  const cache = {};
  function assigns(n, hi) {
    const k = n + "/" + hi;
    if (cache[k]) return cache[k];
    const out = [], cur = [], used = new Array(hi + 1).fill(false);
    (function rec() {
      if (cur.length === n) { out.push(cur.slice()); return; }
      for (let v = 1; v <= hi; v++) if (!used[v]) { used[v] = true; cur.push(v); rec(); cur.pop(); used[v] = false; }
    })();
    return (cache[k] = out);
  }
  const sum = (w, list) => list.reduce((a, i) => a + w[i], 0);
  const tipOf = (w, l, r) => Math.sign(sum(w, l) - sum(w, r));
  const holds = (sc, w) => tipOf(w, sc.l, sc.r) === sc.tip;
  function count(p) { return assigns(p.n, p.hi).filter((w) => p.scales.every((sc) => holds(sc, w))).length; }

  function randomScale(R, n, pan) {
    for (;;) {
      const idx = [...Array(n).keys()];
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      // mostly one or two a pan; three only where the pans stack (Hard)
      const pick = () => { const x = R(); return pan >= 3 && x < 0.22 ? 3 : pan >= 2 && x < 0.62 ? 2 : 1; };
      const a = pick(), b = pick();
      if (a + b > n) continue;
      return { l: idx.slice(0, a).sort((x, y) => x - y), r: idx.slice(a, a + b).sort((x, y) => x - y) };
    }
  }
  const sameScale = (s, t) => (s.l.join() === t.l.join() && s.r.join() === t.r.join()) || (s.l.join() === t.r.join() && s.r.join() === t.l.join());

  // Solve it like a person: each step the fewest scales at once that rule out a weight for something.
  // Returns { need: the most scales one step used, order: things in the order they get pinned, why: the scales that
  // pinned each one }, or null if it can't be finished that way.
  function rate(p) {
    const { n, hi, scales } = p, all = assigns(n, hi);
    let dom = [...Array(n)].map(() => new Set([...Array(hi)].map((_, v) => v + 1)));
    const order = [], why = new Array(n).fill(null);
    let need = 0;
    const combos = (m, k) => { const out = []; (function rec(st, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = st; i < m; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } })(0, []); return out; };
    let guard = 0;
    while (dom.some((d) => d.size > 1) && guard++ < 60) {
      let moved = false;
      const live = all.filter((w) => w.every((v, i) => dom[i].has(v)));
      for (let k = 1; k <= scales.length && !moved; k++) {
        for (const S of combos(scales.length, k)) {
          const ok = live.filter((w) => S.every((s) => holds(scales[s], w)));
          const nd = [...Array(n)].map((_, i) => new Set(ok.map((w) => w[i])));
          if (nd.some((d, i) => d.size < dom[i].size)) {
            nd.forEach((d, i) => {
              if (d.size < dom[i].size) {
                dom[i] = d;
                if (d.size === 1 && why[i] === null) { why[i] = S; order.push(i); }
              }
            });
            need = Math.max(need, k); moved = true; break;
          }
        }
      }
      // "no two the same" alone (a weight only one thing can still have) needs no scale
      if (!moved) return null;
    }
    for (let i = 0; i < n; i++) if (why[i] === null) { why[i] = []; order.push(i); }
    return { need, order, why };
  }

  function makeOnce(diff, R) {
    const S = SPEC[diff], { n, hi } = S, all = assigns(n, hi);
    const w = all[Math.floor(R() * all.length)].slice();
    let scales = [], live = all;
    for (let tries = 0; tries < 60 && live.length > 1; tries++) {
      const s = randomScale(R, n, S.pan);
      if (scales.some((t) => sameScale(s, t))) continue;
      s.tip = tipOf(w, s.l, s.r);
      const next = live.filter((x) => holds(s, x));
      if (next.length < live.length) { scales.push(s); live = next; }
    }
    if (live.length !== 1) return null;
    // drop every scale that isn't needed, trying them in a random order
    const tryOrder = scales.slice().sort(() => R() - 0.5);
    for (const s of tryOrder) {
      const rest = scales.filter((t) => t !== s);
      if (all.filter((x) => rest.every((t) => holds(t, x))).length === 1) scales = rest;
    }
    if (scales.length < S.minS || scales.length > S.maxS) return null;
    if (scales.filter((s) => s.l.length + s.r.length > 2).length < S.stacked) return null;
    // a heavy-looking side left, a light one right, mixed up: put the scales in a random order
    scales.sort(() => R() - 0.5);
    const p = { diff, n, hi, w, scales };
    const r = rate(p);
    if (!r || r.need > S.maxK || r.need < S.minK) return null;
    return Object.assign(p, r);
  }
  function make(diff, seed) {
    if (!SPEC[diff]) diff = "easy";
    const R = rng(seed);
    for (let i = 0; i < 4000; i++) { const p = makeOnce(diff, R); if (p) { p.seed = seed >>> 0; return p; } }
    throw new Error("no puzzle");
  }
  function valid(p) {
    try {
      if (!p || !SPEC[p.diff]) return false;
      const S = SPEC[p.diff];
      if (p.n !== S.n || p.hi !== S.hi || !Array.isArray(p.w) || p.w.length !== p.n || new Set(p.w).size !== p.n) return false;
      if (!p.w.every((v) => Number.isInteger(v) && v >= 1 && v <= p.hi)) return false;
      if (!Array.isArray(p.scales) || !p.scales.length || p.scales.length > 6) return false;
      for (const s of p.scales) {
        if (!Array.isArray(s.l) || !Array.isArray(s.r) || !s.l.length || !s.r.length || ![-1, 0, 1].includes(s.tip)) return false;
        if (![...s.l, ...s.r].every((i) => Number.isInteger(i) && i >= 0 && i < p.n)) return false;
        if (new Set([...s.l, ...s.r]).size !== s.l.length + s.r.length) return false;
        if (!holds(s, p.w)) return false;
      }
      if (!Array.isArray(p.order) || !Array.isArray(p.why)) return false;
      return count(p) === 1;
    } catch (e) { return false; }
  }
  return { DIFFS, SPEC, make, count, holds, valid, rate, assigns, rng };
})();
