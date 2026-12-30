/* The word-grid puzzle maker, shared by Sliding Vines and Word Square Garden (2026-12-30).
 * Load house/js/wordgrid-words.js first (made by house/tools/build_wordgrid.py). Works on the page and in a worker
 * (house/js/wordgrid-worker.js). Every puzzle is built backward from its answer and kept only if the counter finds
 * exactly one way to solve it, counting every word in the wider word list (not only the friendly answers).
 *
 *   WordGrid.isWord("PEAR")                  any word that counts on the board (3 to 5 letters)
 *   WordGrid.vines.generate(diff, seed)      { kind: "vines", diff, seed, rows, len, extra, vines: ["ABCDEF", ...], sol, start, words }
 *       each vine is rows + extra letters, top to bottom; an offset o shows letters o .. o + rows - 1 in the window.
 *   WordGrid.vines.rowsAt(p, offs)           the words the window shows for these offsets
 *   WordGrid.vines.count(p, limit)           how many offset sets make every row a word
 *   WordGrid.square.generate(diff, seed)     { kind: "square", diff, seed, n, sol: "ABC#...", givens: [cell], tray: "LETTERS" }
 *       sol is row by row, "#" a block (Hard's little hedges). Every run of 2+ open cells, across and down, is a word.
 *   WordGrid.square.runs(p)                  [{ dir: "a" | "d", cells: [i, ...] }]
 *   WordGrid.square.count(p, limit)          how many fillings of the tray letters (around the givens) make every run a word
 */
(function (root) {
  "use strict";
  const SRC = root.WORDGRID_WORDS;
  const LENS = [3, 4, 5];

  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  function shuffle(r, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- the words ----------
  let D = null;
  function dict() {
    if (D) return D;
    D = { answers: {}, words: {}, aPre: {}, wPre: {} };
    for (const n of LENS) {
      D.answers[n] = SRC.answers[n].split(" ");
      const all = SRC.words[n].split(" ");
      D.words[n] = new Set(all);
      D.aPre[n] = prefixes(D.answers[n]);
      D.wPre[n] = prefixes(all);
    }
    return D;
  }
  // prefix -> the letters that can come next (a string of letters)
  function prefixes(list) {
    const m = new Map();
    for (const w of list) for (let k = 0; k < w.length; k++) {
      const p = w.slice(0, k), s = m.get(p) || "";
      if (!s.includes(w[k])) m.set(p, s + w[k]);
    }
    return m;
  }
  // rows that must never show while sliding (house/tools/build_wordgrid.py writes them as FNV-1a hashes)
  let AVOID = null;
  function fnv(w) { let h = 0x811c9dc5; for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w.charCodeAt(i), 0x01000193) >>> 0; return h; }
  function avoided(w) {
    if (!AVOID) AVOID = new Set((SRC.avoid || "").split(" ").filter(Boolean).map((x) => parseInt(x, 36)));
    return AVOID.has(fnv(w));
  }
  // does any row, with its vines at any heights, spell a word that must never show?
  function vRude(p) {
    for (let i = 0; i < p.rows; i++) {
      let rows = [""];
      for (let j = 0; j < p.len; j++) {
        const next = [];
        for (const s of rows) for (let o = 0; o <= p.extra; o++) next.push(s + p.vines[j][i + o]);
        rows = next;
      }
      if (rows.some(avoided)) return true;
    }
    return false;
  }
  // the friendly everyday words the puzzles are built from: only these light a row up (a rarer word still counts
  // for the one-answer proof, so it can never be part of a different answer)
  let ASET = null;
  const isAnswer = (w) => { if (!ASET) { ASET = {}; for (const n of LENS) ASET[n] = new Set(dict().answers[n]); } return !!ASET[w.length] && ASET[w.length].has(w); };
  const isWord = (w) => { const d = dict(); return !!d.words[w.length] && d.words[w.length].has(w); };

  // ---------- Sliding Vines ----------
  // rows: words in the window; len: letters in a word (= vines); extra: letters each vine has beyond the window
  const VSIZES = {
    easy: { rows: 3, len: 4, extra: 2, tries: 3, want: "low" },
    medium: { rows: 4, len: 5, extra: 3, tries: 6, want: "mid" },
    hard: { rows: 5, len: 5, extra: 3, tries: 12, want: "high" },
  };
  // decoy letters: common letters, vowels a little more often, so the hanging letters look like they could fit
  const DECOY = "EEEEAAAIIIOOOUTTTNNNSSSRRRLLLDDHCCMMPPBGGYFKW";
  function rowsAt(p, offs) {
    const out = [];
    for (let i = 0; i < p.rows; i++) { let w = ""; for (let j = 0; j < p.len; j++) w += p.vines[j][i + offs[j]]; out.push(w); }
    return out;
  }
  function forOffsets(p, fn) {   // every set of offsets, as an array (reused)
    const o = new Array(p.len).fill(0), E = p.extra;
    for (;;) {
      if (fn(o) === false) return;
      let j = 0;
      while (j < p.len && o[j] === E) { o[j] = 0; j++; }
      if (j === p.len) return;
      o[j]++;
    }
  }
  function vCount(p, limit = 2) {
    let n = 0;
    forOffsets(p, (o) => { if (rowsAt(p, o).every(isWord)) n++; if (n >= limit) return false; });
    return n;
  }
  // how tempting the decoys are: the number of offset sets that make at least one row a word (more = trickier)
  function vTempt(p) {
    let n = 0;
    forOffsets(p, (o) => { if (rowsAt(p, o).some(isWord)) n++; });
    return n;
  }
  function vOne(cfg, diff, seed, r) {
    const d = dict(), list = d.answers[cfg.len];
    const words = [];
    while (words.length < cfg.rows) { const w = pick(r, list); if (!words.includes(w)) words.push(w); }
    const sol = [], vines = [];
    for (let j = 0; j < cfg.len; j++) {
      const o = Math.floor(r() * (cfg.extra + 1));
      let v = "";
      for (let k = 0; k < o; k++) v += pick(r, DECOY);
      for (let i = 0; i < cfg.rows; i++) v += words[i][j];
      for (let k = o; k < cfg.extra; k++) v += pick(r, DECOY);
      sol.push(o); vines.push(v);
    }
    const p = { kind: "vines", diff, seed, rows: cfg.rows, len: cfg.len, extra: cfg.extra, vines, sol, words };
    if (vCount(p, 2) !== 1 || vRude(p)) return null;
    // the start: no row reads a word yet, and most vines are out of place
    for (let t = 0; t < 60; t++) {
      const st = sol.map(() => Math.floor(r() * (cfg.extra + 1)));
      const wrong = st.filter((o, j) => o !== sol[j]).length;
      if (wrong < cfg.len - 1) continue;
      if (rowsAt(p, st).some(isWord)) continue;
      p.start = st;
      return p;
    }
    return null;
  }
  function vGenerate(diff, seed) {
    const cfg = VSIZES[diff] || VSIZES.easy, r = rng(seed);
    let best = null, bestScore = 0;
    for (let k = 0, got = 0; k < 400 && got < cfg.tries; k++) {
      const p = vOne(cfg, diff, seed, r);
      if (!p) continue;
      got++;
      const t = vTempt(p), score = cfg.want === "low" ? -t : cfg.want === "high" ? t : -Math.abs(t - 22);
      if (!best || score > bestScore) { best = p; bestScore = score; }
    }
    best.tempt = vTempt(best);
    return best;
  }
  function vValid(p) {
    if (!p || p.kind !== "vines" || !VSIZES[p.diff]) return false;
    const c = VSIZES[p.diff];
    if (p.rows !== c.rows || p.len !== c.len || p.extra !== c.extra) return false;
    if (!Array.isArray(p.vines) || p.vines.length !== p.len || !p.vines.every((v) => typeof v === "string" && /^[A-Z]+$/.test(v) && v.length === p.rows + p.extra)) return false;
    const okO = (a) => Array.isArray(a) && a.length === p.len && a.every((o) => Number.isInteger(o) && o >= 0 && o <= p.extra);
    return okO(p.sol) && okO(p.start) && rowsAt(p, p.sol).every(isWord);
  }

  // ---------- Word Square Garden ----------
  // n: the bed's size; pats: the blocks Hard may use (cells as [row, col]); givens: letters already planted
  const SSIZES = {
    easy: { n: 3, pats: [[]], givens: 1 },
    medium: { n: 4, pats: [[]], givens: 1 },
    hard: { n: 5, pats: [
      [[0, 0], [4, 4]], [[0, 4], [4, 0]], [[0, 0], [0, 4], [4, 0], [4, 4]],
      [[0, 0], [0, 1], [4, 3], [4, 4]], [[0, 3], [0, 4], [4, 0], [4, 1]],
      [[0, 0], [1, 0], [3, 4], [4, 4]], [[0, 4], [1, 4], [3, 0], [4, 0]],
    ], givens: 1 },
  };
  function runsOf(n, sol) {
    const open = (r, c) => r >= 0 && c >= 0 && r < n && c < n && sol[r * n + c] !== "#";
    const out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!open(r, c)) continue;
      if (!open(r, c - 1) && open(r, c + 1)) { const cells = []; for (let k = c; open(r, k); k++) cells.push(r * n + k); out.push({ dir: "a", cells }); }
      if (!open(r - 1, c) && open(r + 1, c)) { const cells = []; for (let k = r; open(k, c); k++) cells.push(k * n + c); out.push({ dir: "d", cells }); }
    }
    return out;
  }
  // fill the open cells in reading order; each cell's letter must keep its across and down runs on a word prefix
  // pre: the prefix maps to use; bag: letter counts that must be used exactly (or null); fixed: cell -> letter
  function fillCells(n, blocks, pre, opts) {
    const { bag, fixed, limit = 1, r, maxSteps = 4e6, distinct } = opts;
    const sol = new Array(n * n).fill("");
    blocks.forEach((i) => { sol[i] = "#"; });
    const runs = runsOf(n, sol.map((x) => x || "A").join(""));
    const across = new Array(n * n).fill(null), down = new Array(n * n).fill(null);
    runs.forEach((ru) => ru.cells.forEach((c, k) => { (ru.dir === "a" ? across : down)[c] = { ru, k }; }));
    const cells = []; for (let i = 0; i < n * n; i++) if (sol[i] !== "#") cells.push(i);
    const found = []; let steps = 0;
    const pref = (info) => { let s = ""; for (let k = 0; k < info.k; k++) s += sol[info.ru.cells[k]]; return s; };
    function allowed(i) {
      const a = across[i], d = down[i];
      let s = null;
      for (const info of [a, d]) {
        if (!info) continue;
        const m = pre[info.ru.cells.length]; if (!m) return "";
        const nx = m.get(pref(info)) || "";
        s = s == null ? nx : [...s].filter((ch) => nx.includes(ch)).join("");
        if (!s) return "";
      }
      return s == null ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : s;
    }
    function go(k) {
      if (found.length >= limit || ++steps > maxSteps) return;
      if (k === cells.length) {
        const g = sol.join("");
        if (distinct) { const ws = runs.map((ru) => ru.cells.map((c) => g[c]).join("")); if (new Set(ws).size !== ws.length) return; }
        found.push(g); return;
      }
      const i = cells[k];
      let s = allowed(i);
      if (fixed && fixed[i]) s = s.includes(fixed[i]) ? fixed[i] : "";
      else if (bag) s = [...s].filter((ch) => bag[ch] > 0).join("");
      const order = r ? shuffle(r, [...s]) : [...s];
      for (const ch of order) {
        sol[i] = ch; if (bag && !(fixed && fixed[i])) bag[ch]--;
        go(k + 1);
        if (bag && !(fixed && fixed[i])) bag[ch]++;
        sol[i] = "";
      }
    }
    go(0);
    return { found, out: steps > maxSteps };
  }
  const blocksOf = (n, pat) => pat.map(([r, c]) => r * n + c);
  // every filling of the tray letters around the givens (counting every real word); limit stops early
  function sCount(p, limit = 2, maxSteps = 4e6) {
    const d = dict(), n = p.n, blocks = [], fixed = {}, bag = {};
    for (let i = 0; i < n * n; i++) if (p.sol[i] === "#") blocks.push(i);
    p.givens.forEach((i) => { fixed[i] = p.sol[i]; });
    for (const ch of p.tray) bag[ch] = (bag[ch] || 0) + 1;
    const res = fillCells(n, blocks, d.wPre, { bag, fixed, limit, maxSteps });
    return res.out ? Infinity : res.found.length;
  }
  function sGenerate(diff, seed) {
    const cfg = SSIZES[diff] || SSIZES.easy, r = rng(seed), d = dict(), n = cfg.n;
    for (let t = 0; t < 200; t++) {
      const pat = pick(r, cfg.pats), blocks = blocksOf(n, pat);
      const res = fillCells(n, blocks, d.aPre, { limit: 1, r, maxSteps: 60000, distinct: true });
      if (!res.found.length) continue;
      const sol = res.found[0];
      // skip a square that reads the same down as across (a plain word square): a double square is more fun
      const runs = runsOf(n, sol), ws = runs.map((ru) => ru.cells.map((c) => sol[c]).join(""));
      if (new Set(ws).size < ws.length) continue;
      const open = []; for (let i = 0; i < n * n; i++) if (sol[i] !== "#") open.push(i);
      // givens: the set number, then more until the answer is the only one
      const givens = [];
      // cells whose letter differs from the mirror cell's come first: one of those settles which way round the bed goes
      const mirrorDiff = (i) => { const rr = Math.floor(i / n), cc = i % n; return sol[cc * n + rr] !== sol[i]; };
      const pool = shuffle(r, open.slice()).sort((a, b) => mirrorDiff(b) - mirrorDiff(a));
      const make = () => {
        const tray = shuffle(r, open.filter((i) => !givens.includes(i)).map((i) => sol[i])).join("");
        return { kind: "square", diff, seed, n, sol, givens: givens.slice().sort((a, b) => a - b), tray, words: ws };
      };
      while (givens.length < cfg.givens) givens.push(pool[givens.length]);
      let p = make(), c = sCount(p, 2);
      // a given is best where the answer differs from its mirror, so it settles which way round the bed goes
      while (c !== 1 && givens.length < Math.min(open.length - 4, cfg.givens + 3)) {
        const cand = pool.filter((i) => !givens.includes(i));
        const better = cand.find((i) => { const rr = Math.floor(i / n), cc = i % n, m = cc * n + rr; return sol[m] !== sol[i]; });
        givens.push(better != null ? better : cand[0]);
        p = make(); c = sCount(p, 2);
      }
      if (c !== 1) continue;
      return p;
    }
    return null;
  }
  function sValid(p) {
    if (!p || p.kind !== "square" || !SSIZES[p.diff] || SSIZES[p.diff].n !== p.n) return false;
    const n = p.n;
    if (typeof p.sol !== "string" || p.sol.length !== n * n || !/^[A-Z#]+$/.test(p.sol)) return false;
    if (!Array.isArray(p.givens) || !p.givens.every((i) => Number.isInteger(i) && i >= 0 && i < n * n && p.sol[i] !== "#")) return false;
    const open = [...p.sol].filter((ch, i) => ch !== "#" && !p.givens.includes(i)).sort().join("");
    if (typeof p.tray !== "string" || [...p.tray].sort().join("") !== open) return false;
    return runsOf(n, p.sol).every((ru) => isWord(ru.cells.map((c) => p.sol[c]).join("")));
  }

  root.WordGrid = {
    rng, shuffle, isWord, isAnswer, dict,
    vines: { SIZES: VSIZES, generate: vGenerate, rowsAt, count: vCount, tempt: vTempt, valid: vValid },
    square: { SIZES: SSIZES, generate: sGenerate, runs: (p) => runsOf(p.n, p.sol), count: sCount, valid: sValid },
  };
})(typeof self !== "undefined" ? self : window);
