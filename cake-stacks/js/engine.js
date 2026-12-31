// Cake Stacks puzzle engine: makes Skyscrapers puzzles and checks each one has exactly one answer.
// A grid of size n holds cakes 1..n tall, one of each in every row and column. Clues sit round the
// edge: a customer there counts the cakes they can see, because taller cakes hide shorter ones behind.
// Clues are kept as one array of 4n numbers (0 = no customer there), in this order:
//   top (left to right), right (top to bottom), bottom (left to right), left (top to bottom).
self.Stacks = (() => {
  "use strict";

  // a small seeded random number maker, so puzzle number 12 is always the same puzzle
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // how many cakes you can see looking along a line
  function seen(line) { let m = 0, s = 0; for (const v of line) if (v > m) { m = v; s++; } return s; }

  // the cells of each clue's line, in the order that customer looks along it
  function clueLine(n, k) {
    const side = Math.floor(k / n), j = k % n, out = [];
    for (let t = 0; t < n; t++) {
      if (side === 0) out.push(t * n + j);                 // top: looking down column j
      else if (side === 1) out.push(j * n + (n - 1 - t));  // right: looking left along row j
      else if (side === 2) out.push((n - 1 - t) * n + j);  // bottom: looking up column j
      else out.push(j * n + t);                            // left: looking right along row j
    }
    return out;
  }

  function allClues(n, sol) {
    const c = [];
    for (let k = 0; k < 4 * n; k++) c.push(seen(clueLine(n, k).map(i => sol[i])));
    return c;
  }

  // a random full grid: every row and column has each height once
  function randomGrid(n, r) {
    const g = new Array(n * n).fill(0), rowU = new Array(n).fill(0), colU = new Array(n).fill(0);
    const order = [...Array(n)].map((_, i) => i + 1);
    function fill(i) {
      if (i === n * n) return true;
      const row = Math.floor(i / n), col = i % n;
      for (const v of shuffle(order.slice(), r)) {
        const b = 1 << v;
        if (rowU[row] & b || colU[col] & b) continue;
        g[i] = v; rowU[row] |= b; colU[col] |= b;
        if (fill(i + 1)) return true;
        rowU[row] &= ~b; colU[col] &= ~b;
      }
      g[i] = 0;
      return false;
    }
    fill(0);
    return g;
  }

  // every ordering of 1..n (720 for n = 6)
  const permCache = {};
  function perms(n) {
    if (permCache[n]) return permCache[n];
    const out = [], a = [...Array(n)].map((_, i) => i + 1);
    (function go(k) {
      if (k === n) { out.push(a.slice()); return; }
      for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
    })(0);
    return (permCache[n] = out);
  }

  // Count answers (stopping at `limit`). Rows are filled top to bottom from the orderings that suit
  // their own left and right customers and any cakes already given; columns are checked as they grow.
  // Returns { count, first, second } where first/second are the answers found.
  function solve(n, clues, givens, limit = 2) {
    const P = perms(n), rows = [];
    for (let r = 0; r < n; r++) {
      const L = clues[3 * n + r], R = clues[n + r];
      rows.push(P.filter(p => {
        for (let c = 0; c < n; c++) { const g = givens[r * n + c]; if (g && p[c] !== g) return false; }
        if (L && seen(p) !== L) return false;
        if (R) { let m = 0, s = 0; for (let c = n - 1; c >= 0; c--) if (p[c] > m) { m = p[c]; s++; } if (s !== R) return false; }
        return true;
      }));
    }
    const colUsed = new Array(n).fill(0), colMax = new Array(n).fill(0), colSeen = new Array(n).fill(0);
    const pick = new Array(n), found = [];
    let count = 0;
    function go(r) {
      if (count >= limit) return;
      if (r === n) {
        // bottom customers
        for (let c = 0; c < n; c++) {
          const B = clues[2 * n + c];
          if (!B) continue;
          let m = 0, s = 0;
          for (let t = n - 1; t >= 0; t--) { const v = pick[t][c]; if (v > m) { m = v; s++; } }
          if (s !== B) return;
        }
        count++;
        if (found.length < 2) found.push(pick.flat());
        return;
      }
      const left = n - r - 1;
      outer: for (const p of rows[r]) {
        for (let c = 0; c < n; c++) {
          const v = p[c];
          if (colUsed[c] & (1 << v)) continue outer;
          const T = clues[c];
          if (T) {
            const s = colSeen[c] + (v > colMax[c] ? 1 : 0), m = Math.max(colMax[c], v);
            if (s > T) continue outer;
            if (m === n && s !== T) continue outer;         // the tallest cake hides the rest
            if (s + left < T) continue outer;               // not enough rows left to see more
          }
        }
        const save = [];
        for (let c = 0; c < n; c++) {
          const v = p[c];
          save.push(colMax[c], colSeen[c]);
          colUsed[c] |= 1 << v;
          if (v > colMax[c]) { colMax[c] = v; colSeen[c]++; }
        }
        pick[r] = p;
        go(r + 1);
        for (let c = 0; c < n; c++) { colUsed[c] &= ~(1 << p[c]); colMax[c] = save[2 * c]; colSeen[c] = save[2 * c + 1]; }
        if (count >= limit) return;
      }
    }
    go(0);
    return { count, first: found[0], second: found[1] };
  }

  // Logic only, no guessing (2026-12-31): every row and column keeps only the orderings that suit its own
  // customers and what each of its squares can still be; that is repeated until nothing changes. A puzzle is only
  // handed out when this finishes it, so there is always a sure next cake (and finishing means one answer).
  // `passes` stops early (for the hint). Returns { ok, cand } (cand[i] = bit mask of sizes square i can still be).
  function logic(n, clues, givens, passes = Infinity) {
    const P = perms(n), FULL = (1 << (n + 1)) - 2;
    const cand = givens.map(g => (g ? 1 << g : FULL)), lines = [];
    const seenR = p => { let m = 0, s = 0; for (let i = p.length - 1; i >= 0; i--) if (p[i] > m) { m = p[i]; s++; } return s; };
    for (let r = 0; r < n; r++) lines.push({ cells: [...Array(n)].map((_, c) => r * n + c), a: clues[3 * n + r], b: clues[n + r] });
    for (let c = 0; c < n; c++) lines.push({ cells: [...Array(n)].map((_, r) => r * n + c), a: clues[c], b: clues[2 * n + c] });
    for (const L of lines) L.perms = P.filter(p => (!L.a || seen(p) === L.a) && (!L.b || seenR(p) === L.b));
    for (let changed = true, pass = 0; changed && pass < passes; pass++) {
      changed = false;
      for (const L of lines) {
        L.perms = L.perms.filter(p => { for (let i = 0; i < n; i++) if (!(cand[L.cells[i]] & (1 << p[i]))) return false; return true; });
        if (!L.perms.length) return { ok: false, cand };
        const un = new Array(n).fill(0);
        for (const p of L.perms) for (let i = 0; i < n; i++) un[i] |= 1 << p[i];
        for (let i = 0; i < n; i++) { const c = L.cells[i]; if ((cand[c] & un[i]) !== cand[c]) { cand[c] &= un[i]; changed = true; } }
      }
    }
    return { ok: cand.every(m => !(m & (m - 1))), cand };
  }
  const logicOk = (n, clues, givens) => logic(n, clues, givens).ok;

  // How much of the edge each difficulty keeps. Easy keeps lots of customers; Hard keeps only the
  // ones needed (every one left is needed for there to be just one answer).
  const KEEP = { easy: 0.62, medium: 0.4, hard: 0 };

  // Make a puzzle: { n, sol, clues, givens }. Same seed, same puzzle.
  function generate(n, diff, seed) {
    const r = rng(seed);
    const sol = randomGrid(n, r);
    const clues = allClues(n, sol), givens = new Array(n * n).fill(0);
    // all customers rarely leave two answers; when they do, set out a cake where the answers differ
    for (let guard = 0; guard < n * n; guard++) {
      const res = solve(n, clues, givens);
      if (res.count === 1) break;
      const diffs = [];
      for (let i = 0; i < n * n; i++) if (res.first[i] !== res.second[i] && !givens[i]) diffs.push(i);
      const i = diffs[Math.floor(r() * diffs.length)];
      givens[i] = sol[i];
    }
    // and enough to work it out without guessing: if line logic gets stuck, set out a cake where it got stuck
    for (let guard = 0; guard < n * n; guard++) {
      const res = logic(n, clues, givens);
      if (res.ok) break;
      const open = [];
      for (let i = 0; i < n * n; i++) if (res.cand[i] & (res.cand[i] - 1)) open.push(i);
      const i = open[Math.floor(r() * open.length)];
      givens[i] = sol[i];
    }
    // send customers home one at a time, as long as the puzzle can still be worked out by logic alone
    const floor = Math.ceil(4 * n * KEEP[diff]);
    let left = 4 * n;
    for (const k of shuffle([...Array(4 * n)].map((_, i) => i), r)) {
      if (left <= floor) break;
      const was = clues[k];
      clues[k] = 0;
      if (!logicOk(n, clues, givens)) clues[k] = was;
      else left--;
    }
    // Hard also tries taking back any cakes that were set out
    if (diff === "hard") for (let i = 0; i < n * n; i++) if (givens[i]) {
      const was = givens[i]; givens[i] = 0;
      if (!logicOk(n, clues, givens)) givens[i] = was;
    }
    return { n, sol, clues, givens };
  }

  return { rng, seen, clueLine, allClues, solve, logic, generate, perms };
})();
