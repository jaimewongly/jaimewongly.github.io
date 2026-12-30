/* Garden Strands: the puzzle maker and checker (no page code; runs in the page or a worker).
 *
 * A plot is rows x cols letters. One spanning word runs from one side to the opposite side; the theme words fill
 * every other square. Each word is a path of touching squares (any of the 8 directions), no square used twice, and
 * no two diagonal steps cross. Built by randomized backtracking: the spanning word first, then always the emptiest
 * corner of what is left (the square with the fewest empty neighbours) starts or ends the next word, with a check
 * that every empty pocket can still be filled. Then the finished grid is VERIFIED:
 *   - every square belongs to exactly one word, and the spanning word touches both of its sides;
 *   - each word placed can be traced only on its own squares (no second copy anywhere);
 *   - no other word of the theme (not placed) can be traced anywhere, so no fair guess is ever refused.
 * GS.make(diff, seed, themeIndex?) -> { diff, seed, theme, clue, rows, cols, letters, words: [{ w, cells, span }] }
 * GS.verify(p) -> "" when fine, or what is wrong. GS.SIZES gives the plot sizes. */
(function (root) {
  "use strict";
  const SIZES = { easy: { cols: 5, rows: 6 }, medium: { cols: 6, rows: 7 }, hard: { cols: 6, rows: 8 } };
  // how many theme words (besides the spanning word) each size wants
  const COUNT = { easy: [3, 5], medium: [4, 7], hard: [5, 8] };
  const MAXLEN = { easy: 7, medium: 8, hard: 9 };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function themes() { return root.GS_THEMES || []; }
  function themeData(i) {
    const t = themes()[i];
    return { clue: t[0], spans: t[1].split(" ").map((s) => s.toUpperCase()), words: t[2].split(" ").map((s) => s.toUpperCase()) };
  }
  const rev = (s) => s.split("").reverse().join("");
  const inside = (a, b) => b.includes(a) || b.includes(rev(a));   // can a be traced inside b's letters?

  // ---------- the grid helpers
  function geom(rows, cols) {
    const N = rows * cols, nb = [];
    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / cols), c = i % cols, out = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(rr * cols + cc);
      }
      nb.push(out);
    }
    return { rows, cols, N, nb };
  }
  // a diagonal step a-b uses the 2x2 block at its top-left; "\" and "/" in one block would cross
  function diagKey(g, a, b) {
    const ra = Math.floor(a / g.cols), ca = a % g.cols, rb = Math.floor(b / g.cols), cb = b % g.cols;
    if (ra === rb || ca === cb) return -1;
    const r = Math.min(ra, rb), c = Math.min(ca, cb);
    const back = (ra < rb) === (ca < cb);   // "\" goes down-right
    return (r * g.cols + c) * 2 + (back ? 0 : 1);
  }
  const crossOf = (k) => (k ^ 1);

  // ---------- making one plot
  function tryBuild(g, span, side, words, r, budget) {
    const owner = new Int16Array(g.N).fill(-1), diag = new Uint8Array(g.N * 2);
    let nodes = 0;
    const onSide = (i, s) => {
      const rr = Math.floor(i / g.cols), cc = i % g.cols;
      return s === "L" ? cc === 0 : s === "R" ? cc === g.cols - 1 : s === "T" ? rr === 0 : rr === g.rows - 1;
    };
    const distTo = (i, s) => {
      const rr = Math.floor(i / g.cols), cc = i % g.cols;
      return s === "L" ? cc : s === "R" ? g.cols - 1 - cc : s === "T" ? rr : g.rows - 1 - rr;
    };
    // a random path of len squares from start over empty squares; fit(path) may reject
    function walk(start, len, id, ok, opts) {
      const path = [start]; owner[start] = id;
      const keys = [];
      let stop = false;
      function step() {
        if (stop || ++nodes > budget) return false;
        if (path.length === len) { const v = ok(path); if (v === null) stop = true; return v === true; }
        const cur = path[path.length - 1];
        const left = len - path.length;
        if (opts && !opts.can(cur, left, path)) return false;
        const nx = shuffle(g.nb[cur].slice(), r);
        for (const n of nx) {
          if (owner[n] !== -1) continue;
          const k = diagKey(g, cur, n);
          if (k >= 0 && diag[crossOf(k)]) continue;
          owner[n] = id; path.push(n); if (k >= 0) { diag[k]++; keys.push(k); } else keys.push(-1);
          if (step()) return true;
          owner[n] = -1; path.pop(); const kk = keys.pop(); if (kk >= 0) diag[kk]--;
          if (stop) break;
        }
        return false;
      }
      if (step()) return path.slice();
      owner[start] = -1;
      return null;
    }
    // every empty pocket must be a sum of some of the lengths still to place
    function pocketsOk(lens) {
      const seen = new Uint8Array(g.N);
      let reach = 1n;
      for (const L of lens) reach |= reach << BigInt(L);
      for (let i = 0; i < g.N; i++) {
        if (owner[i] !== -1 || seen[i]) continue;
        let size = 0; const st = [i]; seen[i] = 1;
        while (st.length) { const x = st.pop(); size++; for (const n of g.nb[x]) if (owner[n] === -1 && !seen[n]) { seen[n] = 1; st.push(n); } }
        if (size < 4 || !((reach >> BigInt(size)) & 1n)) return false;
      }
      return true;
    }

    const placed = [];
    // 1. the spanning word: from a square on one side to the opposite side
    const opp = { L: "R", R: "L", T: "B", B: "T" }[side];
    const starts = shuffle([...Array(g.N).keys()].filter((i) => onSide(i, side)), r);
    let sp = null;
    const wordLens = words.map((w) => w.length);
    for (const s0 of starts) {
      sp = walk(s0, span.length, 0, (p) => p.some((i) => onSide(i, opp)) && pocketsOk(wordLens), {
        can: (cur, left, path) => left >= distTo(cur, opp) || path.some((i) => onSide(i, opp)),
      });
      if (sp) break;
      if (nodes > budget) return null;
    }
    if (!sp) return null;
    placed.push({ w: span, cells: sp, span: true });

    // 2. the theme words, the tightest empty square first
    const rest = words.map((w, k) => ({ w, k }));
    function fill(left) {
      if (!left.length) return true;
      if (nodes > budget) return false;
      let best = -1, bestN = 9;
      for (let i = 0; i < g.N; i++) {
        if (owner[i] !== -1) continue;
        let n = 0; for (const x of g.nb[i]) if (owner[x] === -1) n++;
        if (n < bestN || (n === bestN && r() < 0.35)) { bestN = n; best = i; }
      }
      if (best < 0) return false;
      const order = shuffle(left.slice(), r);
      for (const it of order) {
        const others = left.filter((x) => x !== it);
        const lens = others.map((x) => x.w.length);
        for (const back of shuffle([false, true], r)) {
          let tries = 0, got = null;
          const p = walk(best, it.w.length, 1 + it.k, (path) => {
            if (++tries > 6) return null;   // a few shapes per word, then try another word
            if (!pocketsOk(lens)) return false;
            got = path.slice();
            if (fill(others)) return true;
            got = null; return false;
          });
          if (p) {
            placed.push({ w: it.w, cells: back ? p : p.slice().reverse(), span: false, _back: back });
            return true;
          }
          if (nodes > budget) return false;
        }
      }
      return false;
    }
    if (!fill(rest)) return null;
    // the walk starts at the tight square; "back" decides whether that square is the word's first or last letter
    const letters = new Array(g.N).fill("");
    for (const pw of placed) {
      delete pw._back;
      pw.cells.forEach((c, j) => { letters[c] = pw.w[j]; });
    }
    return { letters, words: placed };
  }

  // pick theme words whose lengths add up to exactly need (count between lo and hi), none inside another
  function pickWords(pool, need, lo, hi, r) {
    const ws = shuffle(pool.slice(), r);
    const out = [];
    let tries = 0;
    function go(i, sum) {
      if (++tries > 4000) return false;
      if (sum === need) return out.length >= lo;
      if (out.length >= hi || i >= ws.length || sum > need) return false;
      for (let j = i; j < ws.length; j++) {
        const w = ws[j];
        if (sum + w.length > need) continue;
        if (need - sum - w.length > 0 && need - sum - w.length < 4) continue;
        if (out.some((o) => inside(o, w) || inside(w, o))) continue;
        out.push(w);
        if (go(j + 1, sum + w.length)) return true;
        out.pop();
      }
      return false;
    }
    return go(0, 0) ? out.slice() : null;
  }

  const STATS = { side: 0, words: 0, build: 0, verify: {} };
  function make(diff, seed, themeIndex) {
    const S = SIZES[diff] || SIZES.medium, g = geom(S.rows, S.cols);
    const r = rng(seed * 2654435761 + 12345);
    const T = themes();
    for (let attempt = 0; attempt < 60; attempt++) {
      const ti = themeIndex != null && attempt < 40 ? themeIndex : Math.floor(r() * T.length);
      const t = themeData(ti);
      const span = t.spans[Math.floor(r() * t.spans.length)];
      const sides = [];
      if (span.length >= g.cols) sides.push("L", "R");
      if (span.length >= g.rows) sides.push("T", "B");
      if (!sides.length || span.length > g.N - 12) { STATS.side++; continue; }
      const pool = t.words.filter((w) => w.length <= MAXLEN[diff] && !inside(w, span));
      const [lo, hi] = COUNT[diff];
      const words = pickWords(pool, g.N - span.length, lo, hi, r);
      if (!words) { STATS.words++; continue; }
      const built = tryBuild(g, span, sides[Math.floor(r() * sides.length)], words, r, 25000);
      if (!built) { STATS.build++; continue; }
      const p = { diff, seed, theme: ti, clue: t.clue, rows: g.rows, cols: g.cols, letters: built.letters, words: built.words };
      const why = verify(p); if (why) { STATS.verify[why.split(':')[0]] = (STATS.verify[why.split(':')[0]] || 0) + 1; continue; }
      return p;
    }
    return null;
  }

  // every way the word can be traced in the grid (lists of squares), stopping after max
  function traces(p, word, max) {
    const g = geom(p.rows, p.cols), out = [], used = new Uint8Array(g.N), path = [];
    function go(i, k) {
      if (out.length >= max) return;
      if (p.letters[i] !== word[k]) return;
      used[i] = 1; path.push(i);
      if (k === word.length - 1) out.push(path.slice());
      else for (const n of g.nb[i]) if (!used[n]) go(n, k + 1);
      used[i] = 0; path.pop();
    }
    for (let i = 0; i < g.N; i++) go(i, 0);
    return out;
  }
  const NEAR = 2;   // squares a near-copy may differ by
  const sameSet = (a, b) => a.length === b.length && a.slice().sort((x, y) => x - y).join() === b.slice().sort((x, y) => x - y).join();

  function verify(p) {
    const g = geom(p.rows, p.cols);
    const own = new Array(g.N).fill(0);
    for (const w of p.words) {
      if (w.cells.length !== w.w.length) return "length " + w.w;
      w.cells.forEach((c, j) => {
        own[c]++;
        if (p.letters[c] !== w.w[j]) own[c] = 99;
        if (j && !g.nb[w.cells[j - 1]].includes(c)) own[c] = 99;
      });
    }
    if (own.some((n) => n !== 1)) return "a square is not used exactly once";
    const sp = p.words.filter((w) => w.span);
    if (sp.length !== 1) return "one spanning word";
    const cs = sp[0].cells, rs = cs.map((c) => Math.floor(c / g.cols)), cl = cs.map((c) => c % g.cols);
    const spans = (Math.min(...cl) === 0 && Math.max(...cl) === g.cols - 1) || (Math.min(...rs) === 0 && Math.max(...rs) === g.rows - 1);
    if (!spans) return "the spanning word does not touch two opposite sides";
    // no crossing diagonals
    const dk = new Uint8Array(g.N * 2);
    for (const w of p.words) for (let j = 1; j < w.cells.length; j++) { const k = diagKey(g, w.cells[j - 1], w.cells[j]); if (k >= 0) dk[k]++; }
    for (let i = 0; i < g.N; i++) if (dk[i * 2] && dk[i * 2 + 1]) return "two diagonal steps cross";
    for (const w of p.words) {
      // another tracing of the word is fine if it is nearly the same squares (the game then grows the vine on the word's
      // own squares); a copy somewhere else is not
      const tr = traces(p, w.w, 80), mine = new Set(w.cells);
      if (tr.length >= 80) return "too many ways to trace " + w.w;
      if (tr.some((t) => t.filter((c) => !mine.has(c)).length > NEAR)) return "a second copy of " + w.w;
    }
    const t = themeData(p.theme), placed = new Set(p.words.map((w) => w.w));
    for (const w of t.words.concat(t.spans)) {
      if (placed.has(w)) continue;
      // fine only when it sits inside one placed word's squares (TINY inside TEENYTINY)
      const sets = p.words.map((x) => new Set(x.cells));
      if (traces(p, w, 40).some((t) => !sets.some((S) => t.every((c) => S.has(c))))) return "an unplaced theme word can be traced: " + w;
    }
    return "";
  }

  root.GS = { SIZES, NEAR, make, verify, traces, sameSet, geom, rng, themeData, count: () => themes().length, STATS };
})(typeof self !== "undefined" ? self : window);
