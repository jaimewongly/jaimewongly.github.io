/* Cross sums engine: the board, a logic solver that rates puzzles by the techniques they need,
   a search that counts answers, the puzzle maker and the hint finder.
   Runs in the page and in the Web Worker (worker.js). No DOM here.

   A board is n x n squares. The top row and left column are always clue squares.
   Puzzle text: n*n characters, row by row: "#" for a clue (dark) square, 1-9 for a white square's answer.
   Digits are kept as bit masks: bit d (1..9) set = digit d is still possible. */
(function (root) {
  "use strict";

  const ALL = 0x3fe;
  const DBG = { l2: 0, search: 0, steps: 0, attempts: 0 };
  const POP = new Uint8Array(1024), SUMOF = new Uint8Array(1024), LOW = new Uint8Array(1024);
  for (let m = 0; m < 1024; m++) {
    let p = 0, s = 0, low = 0;
    for (let d = 1; d <= 9; d++) if (m >> d & 1) { p++; s += d; if (!low) low = d; }
    POP[m] = p; SUMOF[m] = s; LOW[m] = low;
  }
  // COMBOS[len][sum] = every set of `len` different digits adding to `sum`, as masks
  const COMBOS = [];
  for (let len = 0; len <= 9; len++) { COMBOS.push([]); for (let s = 0; s <= 45; s++) COMBOS[len].push([]); }
  for (let m = 2; m < 1024; m += 2) COMBOS[POP[m]][SUMOF[m]].push(m);
  const digitsOf = (m) => { const out = []; for (let d = 1; d <= 9; d++) if (m >> d & 1) out.push(d); return out; };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- board shape ----------
  // runs: [{ dir: "a" | "d", clue, cells, sum }]; ra / rd: the across / down run of each white square
  function analyse(n, black) {
    const runs = [], ra = new Int16Array(n * n).fill(-1), rd = new Int16Array(n * n).fill(-1), white = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const i = r * n + c;
      if (black[i]) continue;
      white.push(i);
      if (black[i - 1]) {
        const cells = [];
        for (let k = c; k < n && !black[r * n + k]; k++) cells.push(r * n + k);
        const id = runs.length; runs.push({ dir: "a", clue: i - 1, cells, sum: 0 });
        cells.forEach((x) => (ra[x] = id));
      }
      if (black[i - n]) {
        const cells = [];
        for (let k = r; k < n && !black[k * n + c]; k++) cells.push(k * n + c);
        const id = runs.length; runs.push({ dir: "d", clue: i - n, cells, sum: 0 });
        cells.forEach((x) => (rd[x] = id));
      }
    }
    return { n, black, runs, ra, rd, white };
  }

  function setSums(P, sol) { for (const run of P.runs) run.sum = run.cells.reduce((a, c) => a + sol[c], 0); }

  function parse(n, text) {
    const black = new Uint8Array(n * n), sol = new Int8Array(n * n);
    for (let i = 0; i < n * n; i++) { const ch = text[i]; if (ch === "#") black[i] = 1; else sol[i] = +ch; }
    const P = analyse(n, black);
    P.sol = sol; P.text = text;
    setSums(P, sol);
    return P;
  }
  const pack = (P, sol) => Array.from(P.black, (b, i) => (b ? "#" : String(sol[i]))).join("");

  // ---------- logic ----------
  // Technique 1 (combinations): a run may only use digits from the sets that make its sum and fit what's
  // already known; a known digit can't repeat in the run.
  function runL1(cand, run) {
    const cells = run.cells, len = cells.length;
    let fixed = 0;
    for (let k = 0; k < len; k++) {
      const m = cand[cells[k]];
      if (!m) return -1;
      if (POP[m] === 1) { if (fixed & m) return -1; fixed |= m; }
    }
    let allowed = 0;
    const list = COMBOS[len][run.sum];
    for (let j = 0; j < list.length; j++) {
      const cb = list[j];
      if ((cb & fixed) !== fixed) continue;
      let ok = true, union = 0;
      for (let k = 0; k < len; k++) { const x = cand[cells[k]] & cb; if (!x) { ok = false; break; } union |= x; }
      if (ok && union === cb) allowed |= cb;
    }
    if (!allowed) return -1;
    let changed = 0;
    for (let k = 0; k < len; k++) {
      const c = cells[k], m = cand[c];
      const nm = POP[m] === 1 ? m & allowed : m & allowed & ~fixed;
      if (!nm) return -1;
      if (nm !== m) { cand[c] = nm; changed = 1; }
    }
    return changed;
  }

  // Technique 2 (ways to fill): try every way to fill the run with the digits still possible, one
  // digit set at a time; a digit that never appears in a square in any working way can go.
  // (This covers hidden singles and pairs inside a run.)
  function runL2(cand, run) {
    const cells = run.cells.slice().sort((a, b) => POP[cand[a]] - POP[cand[b]]);
    const len = cells.length;
    let open = 0, fixed = 0;
    for (let k = 0; k < len; k++) { const m = cand[cells[k]]; if (POP[m] > 1) open++; else fixed |= m; }
    if (!open) return 0;
    const seen = new Uint16Array(len), mine = new Uint16Array(len);
    let found = false, done = false;
    function dfs(k, used) {
      DBG.l2++;
      if (k === len) {
        found = true;
        for (let j = 0; j < len; j++) {
          const before = seen[j];
          seen[j] |= mine[j];
          if (before !== seen[j] && seen[j] === cand[cells[j]] && POP[seen[j]] > 1 && --open === 0) done = true;
        }
        return;
      }
      let m = cand[cells[k]] & ~used & cbNow;
      while (m && !done) {
        const b = m & -m; m ^= b;
        mine[k] = b;
        dfs(k + 1, used | b);
      }
    }
    let cbNow = 0;
    const list = COMBOS[len][run.sum];
    for (let j = 0; j < list.length && !done; j++) {
      const cb = list[j];
      if ((cb & fixed) !== fixed) continue;
      let ok = true, adds = false;
      for (let k = 0; k < len; k++) {
        const x = cand[cells[k]] & cb;
        if (!x) { ok = false; break; }
        if (x & ~seen[k]) adds = true;
      }
      if (!ok) continue;
      if (!adds && found) continue;   // this set could only show digits already shown
      cbNow = cb;
      dfs(0, 0);
    }
    if (!found) return -1;
    if (done) return 0;
    let changed = 0;
    for (let j = 0; j < len; j++) {
      const c = cells[j];
      if (cand[c] !== seen[j]) { cand[c] = seen[j]; changed = 1; }
    }
    return changed;
  }

  // apply technique 1 (and 2 if level >= 2) until nothing changes: -1 = impossible.
  // Only runs that touch a changed square are looked at again.
  // `only`: a square that just changed; then only its two runs start out to be looked at
  function settle(P, cand, level, only) {
    const runs = P.runs, nR = runs.length;
    const in1 = new Uint8Array(nR), d2 = new Uint8Array(nR);
    const q = [];
    if (only == null) { for (let r = nR - 1; r >= 0; r--) { q.push(r); in1[r] = 1; if (level >= 2) d2[r] = 1; } }
    else for (const r of [P.ra[only], P.rd[only]]) { q.push(r); in1[r] = 1; if (level >= 2) d2[r] = 1; }
    const before = new Uint16Array(9);
    const touch = (run) => {
      for (let k = 0; k < run.cells.length; k++) {
        const c = run.cells[k];
        if (cand[c] === before[k]) continue;
        for (const o of [P.ra[c], P.rd[c]]) { if (!in1[o]) { in1[o] = 1; q.push(o); } if (level >= 2) d2[o] = 1; }
      }
    };
    let scan = 0;
    for (;;) {
      while (q.length) {
        const r = q.pop(); in1[r] = 0;
        const run = runs[r];
        for (let k = 0; k < run.cells.length; k++) before[k] = cand[run.cells[k]];
        const res = runL1(cand, run);
        if (res < 0) return -1;
        if (res) touch(run);
      }
      if (level < 2) return 0;
      let r = -1;
      for (let t = 0; t < nR; t++) { const x = (scan + t) % nR; if (d2[x]) { r = x; break; } }
      if (r < 0) return 0;
      scan = r + 1; d2[r] = 0;
      const run = runs[r];
      for (let k = 0; k < run.cells.length; k++) before[k] = cand[run.cells[k]];
      const res = runL2(cand, run);
      if (res < 0) return -1;
      if (res) touch(run);
    }
  }
  const solvedAll = (P, cand) => P.white.every((i) => POP[cand[i]] === 1);

  // Solve by logic up to maxLevel. Every step only removes digits that can't be right, so reaching a
  // full board proves the answer is the only one. Returns { status, level, steps, cand }.
  //   level 1 = combinations only (Easy), 2 = ways to fill a run (Medium), 3 = "what if" checks (Hard)
  function solve(P, maxLevel, start) {
    const cand = start ? start.slice() : new Uint16Array(P.n * P.n);
    if (!start) for (const i of P.white) cand[i] = ALL;
    let level = 1, steps2 = 0, steps3 = 0;
    for (;;) {
      if (settle(P, cand, 1) < 0) return { status: "bad", cand };
      if (solvedAll(P, cand)) return { status: "solved", level, steps2, steps3, cand };
      if (maxLevel < 2) break;
      let any = false;
      for (const run of P.runs) { const r = runL2(cand, run); if (r < 0) return { status: "bad", cand }; if (r) any = true; }
      if (any) { level = Math.max(level, 2); steps2++; continue; }
      if (maxLevel < 3) break;
      if (whatIf(P, cand)) { level = 3; steps3++; continue; }
      break;
    }
    return { status: "stuck", level, steps2, steps3, cand };
  }

  // Technique 3: put a digit in a square and follow techniques 1-2; if that breaks a sum, the digit goes.
  function whatIf(P, cand) {
    const order = P.white.filter((i) => POP[cand[i]] > 1).sort((a, b) => POP[cand[a]] - POP[cand[b]]);
    for (const i of order) {
      let m = cand[i];
      while (m) {
        const b = m & -m; m ^= b;
        const t = cand.slice(); t[i] = b;
        if (settle(P, t, 2) < 0) { cand[i] &= ~b; return true; }
      }
    }
    return false;
  }

  // count answers (stops at `limit`, or gives up after `budget` guesses: out.gaveUp); returns the answers found
  function search(P, start, limit, budget) {
    const out = [];
    let nodes = 0;
    (function go(cand, only) {
      if (out.length >= limit || out.gaveUp) return;
      if (budget && ++nodes > budget) { out.gaveUp = true; return; }
      DBG.search++;
      if (settle(P, cand, 2, only) < 0) return;
      let best = -1, bp = 10;
      for (const i of P.white) { const p = POP[cand[i]]; if (p > 1 && p < bp) { bp = p; best = i; } }
      if (best < 0) { out.push(Int8Array.from(cand, (m) => LOW[m])); return; }
      let m = cand[best];
      while (m && out.length < limit) {
        const b = m & -m; m ^= b;
        const t = cand.slice(); t[best] = b;
        go(t, best);
      }
    })(start.slice(), null);
    return out;
  }

  // ---------- making puzzles ----------
  const CFG = {
    easy: { level: 1, maxRun: 4, p: 0.3 },
    medium: { level: 2, maxRun: 5, p: 0.26 },
    hard: { level: 3, maxRun: 6, p: 0.22 },
  };

  // a shape with 180-degree symmetry: every white square in an across and a down run of 2 or more
  function makePattern(n, maxRun, p, R) {
    const twin = (i) => { const r = Math.floor(i / n), c = i % n; return (n - r) * n + (n - c); };
    for (let tries = 0; tries < 400; tries++) {
      const black = new Uint8Array(n * n);
      for (let i = 0; i < n; i++) { black[i] = 1; black[i * n] = 1; }
      for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) {
        const i = r * n + c, t = twin(i);
        if (i <= t && R() < p) { black[i] = 1; black[t] = 1; }
      }
      const set = (i) => { black[i] = 1; black[twin(i)] = 1; };
      for (let pass = 0; pass < 60; pass++) {
        let changed = false;
        for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) {
          const i = r * n + c;
          if (black[i]) continue;
          const lenA = runLen(black, n, i, 1), lenD = runLen(black, n, i, n);
          if (lenA < 2 || lenD < 2) { set(i); changed = true; }
        }
        // break runs that are too long
        for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) {
          const i = r * n + c;
          if (black[i]) continue;
          for (const step of [1, n]) {
            if (!black[i - step]) continue;   // only from a run's first square
            const len = runLen(black, n, i, step);
            if (len > maxRun) { const k = 2 + Math.floor(R() * (len - 4)); set(i + k * step); changed = true; }
          }
        }
        if (!changed) break;
      }
      // still valid, big enough and all in one piece?
      let whites = 0, first = -1, bad = false;
      for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) {
        const i = r * n + c;
        if (black[i]) continue;
        whites++; if (first < 0) first = i;
        const la = runLen(black, n, i, 1), ld = runLen(black, n, i, n);
        if (la < 2 || ld < 2 || la > maxRun || ld > maxRun) bad = true;
      }
      if (bad || whites < (n - 1) * (n - 1) * 0.55) continue;
      const seen = new Uint8Array(n * n), stack = [first]; seen[first] = 1; let got = 0;
      while (stack.length) {
        const i = stack.pop(); got++;
        for (const j of [i - 1, i + 1, i - n, i + n]) if (j >= 0 && j < n * n && !black[j] && !seen[j] && Math.abs((j % n) - (i % n)) <= 1) { seen[j] = 1; stack.push(j); }
      }
      if (got === whites) return black;
    }
    return null;
  }
  function runLen(black, n, i, step) {
    let a = i, b = i;
    while (!black[a - step] && (step === n || Math.floor((a - step) / n) === Math.floor(i / n))) a -= step;
    while (b + step < n * n && !black[b + step] && (step === n || Math.floor((b + step) / n) === Math.floor(i / n))) b += step;
    return (b - a) / step + 1;
  }

  // a random fill: no repeats in any run
  function fill(P, R) {
    const sol = new Int8Array(P.n * P.n), usedR = new Uint16Array(P.runs.length);
    const cells = P.white;
    let tries = 0;
    function go(k) {
      if (k === cells.length) return true;
      if (++tries > 20000) return false;
      const i = cells[k], a = P.ra[i], d = P.rd[i];
      const free = digitsOf(ALL & ~usedR[a] & ~usedR[d]);
      for (let j = free.length - 1; j > 0; j--) { const x = Math.floor(R() * (j + 1)); [free[j], free[x]] = [free[x], free[j]]; }
      for (const v of free) {
        const b = 1 << v;
        sol[i] = v; usedR[a] |= b; usedR[d] |= b;
        if (go(k + 1)) return true;
        usedR[a] &= ~b; usedR[d] &= ~b;
      }
      sol[i] = 0;
      return false;
    }
    return go(0) ? sol : null;
  }

  // change one square's digit to another that still never repeats in its runs, leaning towards the
  // digit whose two new sums have the fewest digit sets (less room for a second answer)
  function nudge(P, sol, i, R, wide) {
    let used = 0;
    const A = P.runs[P.ra[i]], D = P.runs[P.rd[i]];
    for (const c of A.cells) used |= 1 << sol[c];
    for (const c of D.cells) used |= 1 << sol[c];
    const free = digitsOf(ALL & ~used);
    if (!free.length) return false;
    const sa = A.cells.reduce((t, c) => t + sol[c], 0) - sol[i], sd = D.cells.reduce((t, c) => t + sol[c], 0) - sol[i];
    let best = null, bs = Infinity;
    for (const v of free) {
      let sc = COMBOS[A.cells.length][sa + v].length * COMBOS[D.cells.length][sd + v].length * (0.6 + R());
      if (wide) sc = -sc;   // making a puzzle harder: the roomier sums
      if (sc < bs) { bs = sc; best = v; }
    }
    sol[i] = best;
    return true;
  }

  // Make one puzzle: the same seed always makes the same puzzle (Daily relies on it).
  // Returns { n, diff, text, level, steps2, steps3 } or null.
  function generate(n, diff, seed) {
    const cfg = CFG[diff] || CFG.medium;
    const R = rng(seed);
    const maxRun = Math.min(cfg.maxRun, n - 1);
    for (let attempt = 0; attempt < 80; attempt++) {
      const black = makePattern(n, maxRun, cfg.p, R);
      if (!black) continue;
      const P = analyse(n, black);
      const sol = fill(P, R);
      if (!sol) continue;
      let easyStreak = 0;
      DBG.attempts++;
      for (let step = 0; step < 160; step++) {
        DBG.steps++;
        if (DBG.deadline && Date.now() > DBG.deadline) return null;
        setSums(P, sol);
        // the cheap techniques first; the "what if" checks only once the answer is known to be the only one
        let res = solve(P, Math.min(cfg.level, 2));
        if (res.status === "solved") {
          if (res.level === cfg.level) return { n, diff, text: pack(P, sol), level: res.level, steps2: res.steps2, steps3: res.steps3 };
          if (++easyStreak > 6) break;            // too easy: try a fresh board
          nudge(P, sol, P.white[Math.floor(R() * P.white.length)], R, true);
          continue;
        }
        // stuck: is there a second answer? Then change one square where the two differ
        let open = null;
        const sols = search(P, res.cand, 2, 1200);
        if (sols.gaveUp) open = P.white.filter((i) => POP[res.cand[i]] > 1);
        else if (sols.length > 1) {
          const other = sols.find((s) => P.white.some((i) => s[i] !== sol[i])) || sols[1];
          open = P.white.filter((i) => other[i] !== sol[i]);
        }
        if (!open) {
          if (cfg.level === 3) {
            const deep = solve(P, 3, res.cand);
            if (deep.status === "solved") return { n, diff, text: pack(P, sol), level: 3, steps2: res.steps2 + deep.steps2, steps3: deep.steps3 };
            res = deep;
          }
          open = P.white.filter((i) => POP[res.cand[i]] > 1);   // one answer, but it needs more than this level's logic
        }
        if (!open.length) break;
        let ok = false;
        for (let t = 0; t < 6 && !ok; t++) ok = nudge(P, sol, open[Math.floor(R() * open.length)], R);
        if (!ok) break;
      }
    }
    return null;
  }

  // ---------- hints ----------
  const DIRW = { a: "across", d: "down" };
  function runWords(run) { return `${run.sum} ${DIRW[run.dir]} (${run.cells.length} squares)`; }
  // the digits a run can still use, given the numbers already in it
  function runUse(P, run, vals) {
    let placed = 0;
    for (const c of run.cells) if (vals[c]) placed |= 1 << vals[c];
    let allowed = 0, ways = 0;
    for (const cb of COMBOS[run.cells.length][run.sum]) if ((cb & placed) === placed) { allowed |= cb; ways++; }
    return { placed, allowed: allowed & ~placed, ways };
  }
  const list = (ds) => ds.length === 1 ? String(ds[0]) : ds.slice(0, -1).join(", ") + " or " + ds[ds.length - 1];

  // One forced step from the player's correct numbers (vals: 0 = empty). Returns
  // { cell, digit, text, runs: [across, down] } or null.
  function hint(P, vals) {
    const empties = P.white.filter((i) => !vals[i]);
    if (!empties.length) return null;
    // 1. squares a quick look at their two sums settles
    let best = null;
    for (const i of empties) {
      const A = P.runs[P.ra[i]], D = P.runs[P.rd[i]];
      const ua = runUse(P, A, vals), ud = runUse(P, D, vals);
      const m = ua.allowed & ud.allowed;
      if (POP[m] !== 1) continue;
      const d = LOW[m];
      const leftA = A.cells.filter((c) => !vals[c]).length, leftD = D.cells.filter((c) => !vals[c]).length;
      let text, score, focus = P.ra[i];
      if (leftA === 1 || leftD === 1) {
        const run = leftA === 1 ? A : D;
        focus = leftA === 1 ? P.ra[i] : P.rd[i];
        const have = run.cells.filter((c) => vals[c]).map((c) => vals[c]);
        text = `${run.sum} ${DIRW[run.dir]} needs one more number: ${run.sum} − ${have.reduce((a, b) => a + b, 0)} = ${d}.`;
        score = 0;
      } else {
        const sa = digitsOf(ua.allowed), sd = digitsOf(ud.allowed);
        text = `${runWords(A)} can only use ${list(sa)}. ${runWords(D)} can only use ${list(sd)}. The only number in both is ${d}.`;
        score = 1 + sa.length + sd.length;
      }
      if (!best || score < best.score) best = { cell: i, digit: d, text, score, focus };
    }
    if (best) return { cell: best.cell, digit: best.digit, text: best.text, focus: best.focus, runs: [P.ra[best.cell], P.rd[best.cell]] };
    // 2. follow the logic a little further, gentlest technique first
    const start = new Uint16Array(P.n * P.n);
    for (const i of P.white) start[i] = vals[i] ? 1 << vals[i] : ALL;
    const WHY = [
      "",
      "Narrowing down the numbers each sum around here can use leaves only {d} for this square.",
      "Trying every way to fill the sums that cross here, only {d} ever fits this square.",
      "If any other number went here, a nearby sum couldn't be made. So it's {d}.",
    ];
    for (let level = 1; level <= 3; level++) {
      const cand = start.slice();
      if (level === 3) { settle(P, cand, 2); while (!empties.some((i) => POP[cand[i]] === 1) && whatIf(P, cand)) settle(P, cand, 2); }
      else if (settle(P, cand, level) < 0) break;
      const got = empties.filter((i) => POP[cand[i]] === 1);
      if (got.length) {
        // the one closest to the numbers already in
        got.sort((a, b) => near(P, vals, b) - near(P, vals, a));
        const i = got[0], d = LOW[cand[i]];
        return { cell: i, digit: d, text: WHY[level].replace("{d}", d), runs: [P.ra[i], P.rd[i]] };
      }
    }
    return null;
  }
  function near(P, vals, i) {
    let k = 0;
    for (const c of P.runs[P.ra[i]].cells) if (vals[c]) k++;
    for (const c of P.runs[P.rd[i]].cells) if (vals[c]) k++;
    return k;
  }

  // ---------- auto notes (2026-12-29) ----------
  // The digits a run's empty squares could still take from its sum alone: every digit in a set of the run's length and
  // sum that holds all the numbers already in the run, minus those numbers. None if a number is in it twice.
  function runOpen(P, vals, k) {
    const run = P.runs[k];
    let pm = 0;
    for (const c of run.cells) if (vals[c]) { if (pm >> vals[c] & 1) return 0; pm |= 1 << vals[c]; }
    let u = 0;
    for (const cb of COMBOS[run.cells.length][run.sum]) if ((cb & pm) === pm) u |= cb;
    return u & ~pm;
  }
  // each empty square's auto notes, as masks: what both its across run and its down run still allow
  function autoNotes(P, vals) {
    const out = new Uint16Array(P.n * P.n), open = P.runs.map((_, k) => runOpen(P, vals, k));
    for (const i of P.white) if (!vals[i]) out[i] = open[P.ra[i]] & open[P.rd[i]];
    return out;
  }

  const api = { DBG, ALL, POP, COMBOS, digitsOf, rng, analyse, parse, pack, setSums, solve, search, generate, hint, runUse, CFG, autoNotes };
  root.Kakuro = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
