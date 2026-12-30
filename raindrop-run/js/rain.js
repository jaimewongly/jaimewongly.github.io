/* Raindrop Run: the puzzle. Rain clouds sit over a garden grid; their rain falls straight down by gravity, and the
 * pieces you set into the empty cells steer it: a leaf turns falling rain to one side, a gutter carries sideways water
 * along, a splitter sends rain both ways at once, a bucket catches a stream. Every flower needs exactly one stream
 * (two flood it), and nothing may splash a paper lantern or a sleeping caterpillar. Water that runs off the garden's
 * edge or down into the pond at the bottom is fine.
 *
 * How water moves. A stream is in a cell, going down, left or right; it never goes up, so the garden is worked out one
 * row at a time. What a cell does with water coming in from the top (N), the left side (W, moving right) or the right
 * side (E, moving left):
 *   "." open grass   anything falls out of the bottom
 *   "L" leaf, left   N -> out the left side; sideways water stops on it
 *   "R" leaf, right  N -> out the right side; sideways water stops on it
 *   "G" gutter       W -> E and E -> W (it carries water along); rain from the top stops in it
 *   "S" splitter     N -> out of both sides (each side a full stream); sideways water stops on it
 *   "B" bucket       catches anything
 *   "#" a rock       anything stops (a harmless puddle)
 *   "F" a flower     drinks anything (wants exactly one stream)
 *   "X" a lantern, "C" a sleeping caterpillar: anything that reaches them splashes them (a try that fails)
 * Streams that meet add up: two streams falling into one cell leave it as a stream of two, and that floods a flower.
 *
 * A puzzle: { w, h, cells, clouds: [col], tray: { L, R, G, S, B: count }, sol: [[cell, type]], size, diff, seed }.
 * cells is a string, one letter a cell, row by row; fixed pieces are written into it with their own letter. The pieces
 * the player places are an array the length of the board ("" or a type), never written into cells.
 *
 * Making a puzzle. Clouds and a few rocks go down at random, then pieces are planted one by one where the rain runs,
 * flowers go where the planted streams run, and a lantern or a caterpillar goes where the rain would fall with no
 * pieces at all. Then the solver searches every way of placing the tray's pieces (a piece only does anything where
 * the water reaches it, so it searches row by row, putting pieces only where the water runs). If it finds another
 * answer, or a way to win without using every piece, a lantern or caterpillar goes on a cell that answer wets and the
 * puzzle doesn't; that repeats until the answer is the only one and every piece in the tray is needed. */
self.Rain = (function () {   // self: the page, or the worker that makes puzzles
  "use strict";
  const SIZES = { small: { w: 5, h: 6 }, big: { w: 6, h: 7 } };
  const TYPES = ["L", "R", "G", "S", "B"];
  const DIFFS = {
    easy: { clouds: { small: [1, 2], big: [2, 2] }, pieces: { small: [3, 3], big: [3, 4] }, types: "LRG",
      flowers: { small: [2, 2], big: [2, 3] }, rocks: { small: [1, 2], big: [1, 3] }, guards: { small: 3, big: 4 }, fixed: [0, 1], minNodes: 0 },
    medium: { clouds: { small: [2, 2], big: [2, 2] }, pieces: { small: [3, 4], big: [4, 5] }, types: "LRGS",
      flowers: { small: [2, 3], big: [3, 3] }, rocks: { small: [1, 3], big: [2, 3] }, guards: { small: 4, big: 5 }, fixed: [0, 1], minNodes: 25 },
    hard: { clouds: { small: [2, 2], big: [2, 3] }, pieces: { small: [4, 5], big: [5, 6] }, types: "LRGSB",
      flowers: { small: [3, 3], big: [3, 4] }, rocks: { small: [1, 3], big: [2, 4] }, guards: { small: 5, big: 6 }, fixed: [1, 2], minNodes: 70 },
  };
  // Easy Small's first gardens (2026-12-29): one new thing at a time, in this order, before Easy's full mix. A lesson only
  // narrows what the maker may use (the pieces, which keep-dry things, rocks, screwed-down pieces); every lesson puzzle
  // is still proven to have one answer that needs every piece. need: the new thing must really be in the garden.
  const LESSONS = [
    { name: "first", types: "LR", guards: "X", rocks: [0, 0], fixed: [0, 0], need: "X", clouds: [1, 1], pieces: [2, 2], flowers: [1, 1] },   // (with nothing to keep dry, no garden has only one answer)
    { name: "lantern", types: "LR", guards: "X", rocks: [0, 0], fixed: [0, 0], need: "X" },
    { name: "rock", types: "LR", guards: "X", rocks: [1, 2], fixed: [0, 0], need: "#" },
    { name: "caterpillar", types: "LR", guards: "CX", rocks: [0, 2], fixed: [0, 0], need: "C" },
    { name: "gutter", types: "LRG", guards: "XC", rocks: [0, 2], fixed: [0, 0], need: "G" },
    { name: "screwed", types: "LRG", guards: "XC", rocks: [1, 2], fixed: [1, 1], need: "fixed" },
  ];
  const BUDGET = 400000;   // solver steps: far more than a real puzzle needs, a safety stop

  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return function () { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const isPiece = (t) => TYPES.includes(t);
  const typeAt = (p, pl, i) => (pl && pl[i]) || p.cells[i];

  /* ---------- one row of water ---------- */
  // n: streams falling in from above (one number a column). Returns what each cell takes in and sends out.
  function row(p, pl, r, n) {
    const w = p.w, inW = new Array(w).fill(0), inE = new Array(w).fill(0), outE = new Array(w).fill(0), outW = new Array(w).fill(0), outS = new Array(w).fill(0);
    const T = [];
    for (let c = 0; c < w; c++) T.push(typeAt(p, pl, r * w + c));
    // rightward water first (left to right), then leftward (right to left): neither can turn into the other
    for (let c = 0; c < w; c++) {
      const x = c > 0 ? outE[c - 1] : 0, t = T[c];
      inW[c] = x;
      outE[c] = t === "G" ? x : t === "R" ? n[c] : t === "S" ? n[c] : 0;
    }
    for (let c = w - 1; c >= 0; c--) {
      const x = c < w - 1 ? outW[c + 1] : 0, t = T[c];
      inE[c] = x;
      outW[c] = t === "G" ? x : t === "L" ? n[c] : t === "S" ? n[c] : 0;
    }
    for (let c = 0; c < w; c++) if (T[c] === ".") outS[c] = n[c] + inW[c] + inE[c];
    return { T, inN: n, inW, inE, outE, outW, outS, offL: outW[0], offR: outE[w - 1] };
  }

  /* ---------- the whole garden, with timings (for drawing the rain as it runs) ---------- */
  // Every cell's water as segments: { i, from: N|W|E, to: S|W|E|stop|drink|splash|catch, n, t } where t is when the water
  // reaches the cell (one step a cell). Also: which flowers drank how much, what was splashed, and where water left.
  function sim(p, pl) {
    const w = p.w, h = p.h, N = w * h, INF = 1e9;
    let n = new Array(w).fill(0), tn = new Array(w).fill(INF);
    p.clouds.forEach((c) => { n[c] = 1; tn[c] = 0; });
    const segs = [], drink = {}, splash = [], stops = [], catches = [], bottoms = [], sides = [], wet = new Uint8Array(N);
    for (let r = 0; r < h; r++) {
      const R = row(p, pl, r, n), tW = new Array(w).fill(INF), tE = new Array(w).fill(INF), tOE = new Array(w).fill(INF), tOW = new Array(w).fill(INF), tS = new Array(w).fill(INF);
      for (let c = 0; c < w; c++) {
        tW[c] = c > 0 ? tOE[c - 1] : INF;
        const t = R.T[c];
        tOE[c] = t === "G" ? tW[c] + 1 : (t === "R" || t === "S") ? tn[c] + 1 : INF;
      }
      for (let c = w - 1; c >= 0; c--) {
        tE[c] = c < w - 1 ? tOW[c + 1] : INF;
        const t = R.T[c];
        tOW[c] = t === "G" ? tE[c] + 1 : (t === "L" || t === "S") ? tn[c] + 1 : INF;
      }
      for (let c = 0; c < w; c++) {
        const i = r * w + c, t = R.T[c], ins = [["N", R.inN[c], tn[c]], ["W", R.inW[c], tW[c]], ["E", R.inE[c], tE[c]]].filter((x) => x[1] > 0);
        if (!ins.length) continue;
        wet[i] = 1;
        ins.forEach(([from, k, at]) => {
          let to;
          if (t === ".") to = "S";
          else if (t === "F") to = "drink";
          else if (t === "X" || t === "C") to = "splash";
          else if (t === "B") to = "catch";
          else if (t === "G") to = from === "W" ? "E" : from === "E" ? "W" : "stop";
          else if (t === "L") to = from === "N" ? "W" : "stop";
          else if (t === "R") to = from === "N" ? "E" : "stop";
          else if (t === "S") to = from === "N" ? "WE" : "stop";
          else to = "stop";
          segs.push({ i, r, c, from, to, n: k, t: at });
        });
        const tot = R.inN[c] + R.inW[c] + R.inE[c];
        if (t === "F") drink[i] = tot;
        else if (t === "X" || t === "C") splash.push(i);
        else if (t === "B") catches.push(i);
        else if (t !== ".") { if (segs.some((s) => s.i === i && s.to === "stop")) stops.push(i); }
        if (t === ".") tS[c] = Math.min(...ins.map((x) => x[2])) + 1;
      }
      if (R.offL) sides.push({ r, side: "L", n: R.offL, t: tOW[0] });
      if (R.offR) sides.push({ r, side: "R", n: R.offR, t: tOE[w - 1] });
      n = R.outS; tn = tS;
    }
    for (let c = 0; c < w; c++) if (n[c]) bottoms.push({ c, n: n[c], t: tn[c] });
    const flowers = [], dry = [], flooded = [];
    for (let i = 0; i < N; i++) if (p.cells[i] === "F") { flowers.push(i); const k = drink[i] || 0; if (!k) dry.push(i); else if (k > 1) flooded.push(i); }
    const end = Math.max(1, ...segs.map((s) => s.t + 1), ...bottoms.map((b) => b.t + 1), ...sides.map((s) => s.t + 1));
    return { segs, drink, splash, stops, catches, bottoms, sides, wet, flowers, dry, flooded, end, win: !dry.length && !flooded.length && !splash.length };
  }
  const wins = (p, pl) => sim(p, pl).win;

  /* ---------- the solver ---------- */
  // Every way to place some or all of the tray's pieces so that the garden wins, row by row from the top. A piece only
  // goes where water reaches it (a dry piece does nothing, so a win with one is just a smaller win), and a row is
  // settled before the next: water never climbs, so once a row is done its flowers and lanterns can't change.
  // Returns { full: [answers that use every piece], fewer: [answers that leave pieces over], nodes, aborted }.
  function solve(p, opts = {}) {
    const w = p.w, h = p.h, N = w * h, limit = opts.limit || 2, budget = opts.budget || BUDGET;
    const pl = new Array(N).fill(""), left = Object.assign({ L: 0, R: 0, G: 0, S: 0, B: 0 }, p.tray);
    const total = TYPES.reduce((a, t) => a + (left[t] | 0), 0);
    const full = [], fewer = [];
    let nodes = 0, aborted = false;
    // flowers still to water at or below each row, and whether any splitter could still be met below
    const flowersFrom = new Array(h + 1).fill(0), fixedSplitFrom = new Array(h + 1).fill(0);
    for (let r = h - 1; r >= 0; r--) {
      let f = 0, s = 0;
      for (let c = 0; c < w; c++) { const t = p.cells[r * w + c]; if (t === "F") f++; if (t === "S") s++; }
      flowersFrom[r] = flowersFrom[r + 1] + f; fixedSplitFrom[r] = fixedSplitFrom[r + 1] + s;
    }
    const done = () => aborted || full.length >= limit || fewer.length > 0;
    function down(r, n, used) {
      if (done()) return;
      if (++nodes > budget) { aborted = true; return; }
      if (r === h) {
        const ans = []; for (let i = 0; i < N; i++) if (pl[i]) ans.push([i, pl[i]]);
        (used === total ? full : fewer).push(ans);
        return;
      }
      const units = n.reduce((a, x) => a + x, 0);
      if (units < flowersFrom[r] && !left.S && !fixedSplitFrom[r]) return;   // not enough streams left for the flowers
      if (!units && flowersFrom[r]) return;
      const open = [];
      for (let c = 0; c < w; c++) if (p.cells[r * w + c] === ".") open.push(c);
      const seen = new Set();
      const inRow = [];   // [c, type] placed in this row
      (function rowStep() {
        if (done()) return;
        const R = row(p, pl, r, n);
        // every piece in the row must be wet (otherwise this is a smaller answer, found on its own)
        for (const [c] of inRow) if (!(R.inN[c] + R.inW[c] + R.inE[c])) return;
        // the row is settled: its flowers must each have exactly one stream, and nothing splashed
        let ok = true;
        for (let c = 0; c < w && ok; c++) {
          const t = R.T[c], tot = R.inN[c] + R.inW[c] + R.inE[c];
          if (t === "F" && tot !== 1) ok = false;
          else if ((t === "X" || t === "C") && tot) ok = false;
        }
        if (ok) down(r + 1, R.outS, used + inRow.length);
        // or add one more piece where the water runs in this row
        for (const c of open) {
          if (pl[r * w + c] || !(R.inN[c] + R.inW[c] + R.inE[c])) continue;
          for (const t of TYPES) {
            if (!left[t]) continue;
            const key = inRow.concat([[c, t]]).map((x) => x[0] * 8 + TYPES.indexOf(x[1])).sort((a, b) => a - b).join(",");
            if (seen.has(key)) continue;
            seen.add(key);
            pl[r * w + c] = t; left[t]--; inRow.push([c, t]);
            rowStep();
            inRow.pop(); left[t]++; pl[r * w + c] = "";
            if (done()) return;
          }
        }
      })();
    }
    const n0 = new Array(w).fill(0); p.clouds.forEach((c) => { n0[c] = 1; });
    down(0, n0, 0);
    return { full, fewer, nodes, aborted };
  }

  /* ---------- making a puzzle ---------- */
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const between = (r, [a, b]) => a + Math.floor(r() * (b - a + 1));
  function weighted(r, list) {   // [[item, weight]]
    const tot = list.reduce((a, x) => a + x[1], 0); let k = r() * tot;
    for (const [it, wt] of list) { k -= wt; if (k <= 0) return it; }
    return list[list.length - 1][0];
  }
  function tryMake(size, diff, r, lesson) {
    const S = SIZES[size], D = DIFFS[diff], w = S.w, h = S.h, N = w * h;
    const LS = lesson != null ? LESSONS[lesson] : null;
    const types = LS ? LS.types : D.types, guardKinds = LS ? LS.guards : "XC";
    const cells = new Array(N).fill(".");
    const nc = between(r, (LS && LS.clouds) || D.clouds[size]);
    const cols = [...Array(w).keys()];
    const clouds = [];
    while (clouds.length < nc) {
      const c = pick(r, cols.filter((x) => !clouds.includes(x) && !clouds.some((y) => Math.abs(x - y) < 2)));
      if (c === undefined) return null;
      clouds.push(c);
    }
    clouds.sort((a, b) => a - b);
    const nr = between(r, LS ? LS.rocks : D.rocks[size]);
    for (let k = 0, tries = 0; k < nr && tries < 50; tries++) {
      const i = w + Math.floor(r() * (N - w));
      if (cells[i] !== ".") continue;
      cells[i] = "#"; k++;
    }
    const P = { w, h, cells: cells.join(""), clouds, tray: {} };
    // plant the pieces where the rain runs
    const PC = (LS && LS.pieces) || D.pieces[size];
    const nTray = between(r, PC), nFix = between(r, LS ? LS.fixed : D.fixed), np = nTray + nFix;
    const pl = new Array(N).fill("");
    const kinds = new Set();
    for (let k = 0; k < np; k++) {
      P.cells = cells.join("");
      const s = sim(P, pl), cand = [];
      const into = {};
      s.segs.forEach((g) => { (into[g.i] = into[g.i] || { N: 0, side: 0 }); if (g.from === "N") into[g.i].N += g.n; else into[g.i].side += g.n; });
      for (let i = 0; i < N; i++) {
        if (cells[i] !== "." || pl[i] || !into[i]) continue;
        const rr = Math.floor(i / w), c = i % w, x = into[i];
        if (x.N && !x.side && rr < h - 1) {
          if (types.includes("L") && c > 0) cand.push([[i, "L"], 3]);
          if (types.includes("R") && c < w - 1) cand.push([[i, "R"], 3]);
          if (types.includes("S") && c > 0 && c < w - 1) cand.push([[i, "S"], 2]);
          if (types.includes("B") && rr > 0) cand.push([[i, "B"], 0.5]);
        }
        if (x.side && !x.N && types.includes("G") && c > 0 && c < w - 1) cand.push([[i, "G"], 4]);
      }
      // at most four kinds of piece in one tray
      const ok = cand.filter(([[, t]]) => kinds.has(t) || kinds.size < 4);
      if (!ok.length) break;
      const [i, t] = weighted(r, ok);
      pl[i] = t; kinds.add(t);
    }
    const planted = []; for (let i = 0; i < N; i++) if (pl[i]) planted.push(i);
    if (planted.length < PC[0]) return null;
    // flowers where the planted streams run (one stream each), mostly low down and away from straight-down rain
    P.cells = cells.join("");
    const nf = between(r, (LS && LS.flowers) || D.flowers[size]);
    for (let k = 0; k < nf; k++) {
      const s = sim(P, pl), cand = [];
      const into = {}; s.segs.forEach((g) => { into[g.i] = (into[g.i] || 0) + g.n; });
      for (let i = w; i < N; i++) {
        if (cells[i] !== "." || pl[i] || into[i] !== 1) continue;
        const rr = Math.floor(i / w), c = i % w;
        let wt = 1 + rr;
        if (clouds.includes(c)) wt *= 0.35;
        cand.push([i, wt]);
      }
      // try the cells in a weighted random order until one keeps every piece wet and every flower on one stream
      let placed = false;
      while (cand.length && !placed) {
        const i = weighted(r, cand);
        cand.splice(cand.findIndex((x) => x[0] === i), 1);
        cells[i] = "F"; P.cells = cells.join("");
        const s2 = sim(P, pl);
        if (planted.some((j) => !s2.wet[j]) || s2.flooded.length || s2.dry.length) { cells[i] = "."; P.cells = cells.join(""); continue; }
        placed = true;
      }
      if (!placed) return null;
    }
    // some planted pieces may be made fixed (part of the garden); the rest go in the tray
    const nfix = Math.min(nFix, planted.length - PC[0]);
    const order = planted.slice().sort(() => r() - 0.5);
    for (let k = 0; k < nfix; k++) { const i = order[k]; cells[i] = pl[i]; pl[i] = ""; }
    const sol = []; const tray = {};
    for (let i = 0; i < N; i++) if (pl[i]) { sol.push([i, pl[i]]); tray[pl[i]] = (tray[pl[i]] || 0) + 1; }
    P.cells = cells.join(""); P.tray = tray;
    if (sol.length < PC[0] || sol.length > PC[1]) return null;
    // a lantern or a caterpillar where the rain would fall with no pieces placed (but not where the answer's water runs)
    const sol0 = sim(P, pl), base = sim(P, null);
    const guardCell = (cands) => {
      if (!cands.length) return false;
      if (!guardKinds) return false;
      const i = pick(r, cands);
      // a lesson's new keep-dry thing comes first (the caterpillar lesson's first guard is a caterpillar)
      cells[i] = guardKinds.length === 1 || (LS && guards === 0) ? guardKinds[0] : r() < 0.5 ? "X" : "C"; P.cells = cells.join("");
      return true;
    };
    const free = (wetA) => { const out = []; for (let i = 0; i < N; i++) if (wetA[i] && !sol0.wet[i] && cells[i] === "." && !pl[i]) out.push(i); return out; };
    let guards = 0;
    if (guardCell(free(base.wet))) guards++;
    // keep adding guards until the answer is the only one and every tray piece is needed
    let nodes = 0;
    for (;;) {
      const res = solve(P, { limit: 2 });
      nodes = res.nodes;
      if (res.aborted) return null;
      const other = res.fewer[0] || res.full.find((a) => a.length !== sol.length || a.some(([i, t], k) => sol[k][0] !== i || sol[k][1] !== t));
      if (!other) { if (!res.full.length) return null; break; }   // (the planted answer always works; never ship one that doesn't)
      const opl = new Array(N).fill(""); other.forEach(([i, t]) => { opl[i] = t; });
      if (guards >= D.guards[size] || !guardCell(free(sim(P, opl).wet))) return null;
      guards++;
    }
    if (nodes < D.minNodes) return null;
    if (base.win) return null;
    if (LS && LS.need && !(LS.need === "fixed" ? /[LRGSB]/.test(P.cells) : LS.need === "G" ? tray.G : P.cells.includes(LS.need))) return null;
    const out = { w, h, cells: P.cells, clouds, tray, sol, size, diff, nodes };
    if (LS) out.lesson = lesson;
    return out;
  }
  // lesson: an index into LESSONS (Easy Small's first gardens), or nothing for the usual mix
  function generate(size, diff, seed, lesson) {
    if (!SIZES[size]) size = "small";
    if (!DIFFS[diff]) diff = "easy";
    if (!(Number.isInteger(lesson) && LESSONS[lesson] && size === "small" && diff === "easy")) lesson = null;
    for (let attempt = 0; attempt < 3000; attempt++) {
      const p = tryMake(size, diff, rng((seed >>> 0) + attempt * 7919), lesson);
      if (p) { p.seed = seed >>> 0; p.attempt = attempt; return p; }
    }
    throw new Error("no puzzle");
  }

  // a saved puzzle is only used if it's whole (a damaged save never breaks the game)
  function valid(p) {
    try {
      if (!p || typeof p !== "object" || !SIZES[p.size] || !DIFFS[p.diff]) return false;
      const S = SIZES[p.size];
      if (p.w !== S.w || p.h !== S.h || typeof p.cells !== "string" || p.cells.length !== p.w * p.h || /[^.#FXCLRGSB]/.test(p.cells)) return false;
      if (!Array.isArray(p.clouds) || !p.clouds.length || !p.clouds.every((c) => Number.isInteger(c) && c >= 0 && c < p.w)) return false;
      if (!p.tray || typeof p.tray !== "object" || !Array.isArray(p.sol)) return false;
      const pl = new Array(p.w * p.h).fill(""), cnt = {};
      for (const x of p.sol) {
        if (!Array.isArray(x) || !Number.isInteger(x[0]) || p.cells[x[0]] !== "." || !isPiece(x[1])) return false;
        pl[x[0]] = x[1]; cnt[x[1]] = (cnt[x[1]] || 0) + 1;
      }
      if (!TYPES.every((t) => (cnt[t] | 0) === (p.tray[t] | 0))) return false;
      return wins(p, pl);
    } catch (e) { return false; }
  }

  return { SIZES, DIFFS, TYPES, LESSONS, rng, row, sim, wins, solve, generate, valid, isPiece, typeAt };
})();
