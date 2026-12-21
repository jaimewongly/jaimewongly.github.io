// Bath Time engine: makes puzzles and checks that each one has exactly one answer.
// The puzzle is a Battleships-style logic puzzle. A fleet of toys floats in the bath: ducks are one square long,
// boats are two to four squares long. Toys lie in straight lines and never touch, not even at a corner.
// Numbers outside the grid say how many toy squares are in each row and column.
//
// Square kinds used everywhere ("piece types"):
//   "w" bubbles (no toy)    "c" a duck (a one-square toy)
//   "L" "R" a sideways boat's left / right end    "T" "B" an upright boat's top / bottom end    "M" a boat's middle
window.ENGINE = (() => {
  "use strict";

  const SIZES = {
    small: { n: 6, fleet: [3, 2, 2, 1, 1, 1] },
    medium: { n: 8, fleet: [4, 3, 2, 2, 1, 1, 1] },
    large: { n: 10, fleet: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1] },
  };
  // extra squares shown on top of the fewest needed, as a share of the grid's squares
  const EXTRA = { easy: 0.16, medium: 0.07, hard: 0 };

  // a small seeded random number generator, so Daily puzzles are the same for everyone
  function rng(seed) {
    let s = 0;
    for (const ch of String(seed)) s = (Math.imul(s ^ ch.charCodeAt(0), 2654435761) + 0x9e3779b9) >>> 0;
    s = s || 1;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // every way a toy of length len can sit in an n x n bath: its squares and their piece types
  function placements(n, len) {
    const out = [];
    const add = (cells, types) => out.push({ cells, types });
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (len === 1) { add([r * n + c], ["c"]); continue; }
      if (c + len <= n) {
        const cells = [], types = [];
        for (let k = 0; k < len; k++) { cells.push(r * n + c + k); types.push(k === 0 ? "L" : k === len - 1 ? "R" : "M"); }
        add(cells, types);
      }
      if (r + len <= n) {
        const cells = [], types = [];
        for (let k = 0; k < len; k++) { cells.push((r + k) * n + c); types.push(k === 0 ? "T" : k === len - 1 ? "B" : "M"); }
        add(cells, types);
      }
    }
    return out;
  }

  // neighbours of a square, corners included
  function around(n, i) {
    const r = Math.floor(i / n), c = i % n, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
    }
    return out;
  }

  // Count answers (stopping at `limit`). puzzle = { n, fleet, rows, cols, given: {index: type} }.
  // Returns { count, sols: [array of piece types per square] }.
  function solve(p, limit = 2) {
    const { n, rows, cols, given } = p;
    const N = n * n;
    const fleet = p.fleet.slice().sort((a, b) => b - a);
    const givenShip = Object.keys(given).map(Number).filter((i) => given[i] !== "w");
    // placements that agree with the shown squares
    const cache = {};
    const opts = (len) => cache[len] || (cache[len] = placements(n, len).filter((pl) =>
      pl.cells.every((ci, k) => given[ci] === undefined || given[ci] === pl.types[k])));
    const type = new Array(N).fill(null);   // piece type of placed toys
    const block = new Int16Array(N);        // how many placed toys are next to this square
    const rc = new Int16Array(n), cc = new Int16Array(n);
    const sols = [];
    let count = 0;

    function fits(pl) {
      const addR = {}, addC = {};
      for (const ci of pl.cells) {
        if (type[ci] || block[ci]) return false;
        const r = Math.floor(ci / n), c = ci % n;
        addR[r] = (addR[r] || 0) + 1; addC[c] = (addC[c] || 0) + 1;
      }
      for (const r in addR) if (rc[r] + addR[r] > rows[r]) return false;
      for (const c in addC) if (cc[c] + addC[c] > cols[c]) return false;
      return true;
    }
    function place(pl, on) {
      const d = on ? 1 : -1;
      pl.cells.forEach((ci, k) => {
        type[ci] = on ? pl.types[k] : null;
        rc[Math.floor(ci / n)] += d; cc[ci % n] += d;
      });
      const seen = new Set();
      for (const ci of pl.cells) for (const a of around(n, ci)) if (!pl.cells.includes(a)) seen.add(a);
      for (const a of seen) block[a] += d;
    }
    // quick dead-end checks: shown toy squares that can no longer be covered, rows that can't be filled
    function hopeful() {
      for (const gi of givenShip) if (!type[gi] && block[gi]) return false;
      for (let r = 0; r < n; r++) {
        const need = rows[r] - rc[r];
        if (!need) continue;
        let free = 0;
        for (let c = 0; c < n; c++) { const i = r * n + c; if (!type[i] && !block[i] && given[i] !== "w") free++; }
        if (free < need) return false;
      }
      for (let c = 0; c < n; c++) {
        const need = cols[c] - cc[c];
        if (!need) continue;
        let free = 0;
        for (let r = 0; r < n; r++) { const i = r * n + c; if (!type[i] && !block[i] && given[i] !== "w") free++; }
        if (free < need) return false;
      }
      return true;
    }
    function go(k, from) {
      if (count >= limit) return;
      if (k === fleet.length) {
        for (let r = 0; r < n; r++) if (rc[r] !== rows[r]) return;
        for (let c = 0; c < n; c++) if (cc[c] !== cols[c]) return;
        for (const gi of givenShip) if (!type[gi]) return;
        count++;
        sols.push(type.map((t) => t || "w"));
        return;
      }
      const len = fleet[k], list = opts(len);
      // toys of the same length are interchangeable: try them in increasing order only
      const start = k > 0 && fleet[k - 1] === len ? from : 0;
      for (let j = start; j < list.length; j++) {
        const pl = list[j];
        if (!fits(pl)) continue;
        place(pl, true);
        if (hopeful()) go(k + 1, j + 1);
        place(pl, false);
        if (count >= limit) return;
      }
    }
    if (hopeful()) go(0, 0);
    return { count, sols };
  }

  // float the fleet into an empty bath at random
  function scatter(n, fleet, r) {
    for (let tries = 0; tries < 500; tries++) {
      const type = new Array(n * n).fill(null), block = new Uint8Array(n * n);
      let ok = true;
      for (const len of fleet.slice().sort((a, b) => b - a)) {
        const list = shuffle(placements(n, len), r).filter((pl) => pl.cells.every((ci) => !type[ci] && !block[ci]));
        if (!list.length) { ok = false; break; }
        const pl = list[0];
        pl.cells.forEach((ci, k) => { type[ci] = pl.types[k]; });
        for (const ci of pl.cells) for (const a of around(n, ci)) block[a] = 1;
      }
      if (ok) return type.map((t) => t || "w");
    }
    return null;
  }

  // Make a puzzle. size: small | medium | large; diff: easy | medium | hard; seed: anything.
  function make(size, diff, seed) {
    const { n, fleet } = SIZES[size];
    const r = rng(seed + "|" + size + "|" + diff);
    const sol = scatter(n, fleet, r);
    const rows = [], cols = [];
    for (let i = 0; i < n; i++) {
      let a = 0, b = 0;
      for (let j = 0; j < n; j++) { if (sol[i * n + j] !== "w") a++; if (sol[j * n + i] !== "w") b++; }
      rows.push(a); cols.push(b);
    }
    const p = { n, fleet, rows, cols, given: {}, size, diff };
    // show squares where two possible answers still disagree, until only one answer is left
    for (let guard = 0; guard < n * n; guard++) {
      const res = solve(p, 2);
      if (res.count === 1) break;
      const [a, b] = res.sols;
      const differ = [];
      for (let i = 0; i < n * n; i++) if (a[i] !== b[i] && p.given[i] === undefined) differ.push(i);
      // prefer showing a toy square: it tells the player more than bubbles do
      const toys = differ.filter((i) => sol[i] !== "w");
      const pickFrom = toys.length && r() < 0.7 ? toys : differ;
      const i = pickFrom[Math.floor(r() * pickFrom.length)];
      p.given[i] = sol[i];
    }
    // then take away every shown square that isn't needed
    for (const i of shuffle(Object.keys(p.given).map(Number), r)) {
      const t = p.given[i];
      delete p.given[i];
      if (solve(p, 2).count !== 1) p.given[i] = t;
    }
    // easier puzzles show a few more squares
    const extra = Math.round(EXTRA[diff] * n * n);
    const rest = shuffle([...Array(n * n).keys()].filter((i) => p.given[i] === undefined), r);
    const toyFirst = rest.filter((i) => sol[i] !== "w"), waterNext = rest.filter((i) => sol[i] === "w");
    let added = 0;
    for (const i of [...toyFirst.slice(0, Math.ceil(extra / 2)), ...waterNext]) {
      if (added >= extra) break;
      p.given[i] = sol[i]; added++;
    }
    p.sol = sol;
    return p;
  }

  return { SIZES, make, solve, rng, placements, around };
})();
