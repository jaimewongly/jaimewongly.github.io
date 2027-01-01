/* Marble Machine: the machine maker (endless, 2026-12-31; ported from the 2026-12-31 test page's generator, since removed).
 * No DOM here, so it also runs inside the Web Worker (js/worker.js).
 *
 * A machine is a grid of parts; marbles move E, W or S only. Every edge between two cells is agreed on both sides,
 * so nothing is decoration: every way in is fed, and every way out (and every turn of a turnable part) leads into a
 * real part or down into a jar. Every marble lands in SOME jar; the puzzle is sending each colour to its own.
 *   hop    the brass horn (out E or W)          stick  top in, down out            funnel  side in, down out ("lolly")
 *   elbow  top in, out to a side               cane   side to the other side      join    two or three ways in, down out
 *   gum    TURN: top in; out two or three of W / S / E       trough  TURN: the switch box, side in; across or down
 *   sorter top in; its colour out of the side, every other colour down
 * jars: { column: colour or "rainbow" }. The rainbow jar wants "other" (red, the glass colours no drum sorts, and the
 * special marbles from the player's jar); a colour jar wants only its colour.
 * A machine works when every colour reaches its own jar (and "other" the rainbow jar). Each one has exactly one
 * working setting and is solved by reasoning alone: the checker rules a turn out only when, with it, some colour can
 * no longer reach its jar whatever the undecided parts do (tracing, no guessing). The rounds of that reasoning are
 * the difficulty: round 1 is one colour alone; later rounds need turns decided earlier (the shared pieces).
 */
(function (root) {
  "use strict";
  const STEP = { E: [0, 1], W: [0, -1], S: [1, 0] };
  const OPP = { E: "W", W: "E", N: "S", S: "N" };
  const PALETTE = ["pink", "blue", "plum", "green"];   // no sun: a sun drum reads as plain brass
  const OTHER = "other";
  // [kind, ins, outs, turnable]
  const CAT = [["stick", "N", "S", 0], ["lolly", "W", "S", 0], ["lolly", "E", "S", 0], ["elbow", "N", "E", 0], ["elbow", "N", "W", 0],
    ["cane", "W", "E", 0], ["cane", "E", "W", 0],
    ["join", "WE", "S", 0], ["join", "WN", "S", 0], ["join", "EN", "S", 0], ["join", "WEN", "S", 0],
    ["gum", "N", "WS", 1], ["gum", "N", "SE", 1], ["gum", "N", "WE", 1], ["gum", "N", "WSE", 1],
    ["trough", "W", "ES", 1], ["trough", "E", "WS", 1],
    ["sorter", "N", "SE", 0], ["sorter", "N", "SW", 0]];
  const W8 = { stick: 3, lolly: 3, elbow: 3, cane: 3, join: 4, gum: 4, trough: 4, sorter: 4 };
  const sig = (t) => { const s = { N: 0, S: 0, E: 0, W: 0 }; for (const d of t[1]) s[d] = 1; for (const d of t[2]) s[d] = 2; return s; };   // 1 in, 2 out
  const CATS = CAT.map((t) => ({ t, s: sig(t), w: W8[t[0]] }));
  const NONE = { t: null, s: { N: 0, S: 0, E: 0, W: 0 } };

  // the difficulty levels (measured in the browser, see README.md)
  const LEVELS = {
    easy: { n: 4, jars: 2, rainbow: 0.35, gmin: 3, gmax: 4, rmin: 1, rmax: 2, shared: 1, late: 0, sorters: 1, smax: 2, maxEmpty: 3, empty: 2, right: 0.34 },
    medium: { n: 4, jars: 3, rainbow: 0.4, gmin: 4, gmax: 5, rmin: 2, rmax: 3, shared: 2, late: 1, sorters: 2, smax: 3, maxEmpty: 2, empty: 2, right: 0.34 },
    hard: { n: 5, jars: 3, rainbow: 0.4, gmin: 5, gmax: 7, rmin: 2, rmax: 4, shared: 3, late: 2, sorters: 2, smax: 3, maxEmpty: 5, empty: 3, right: 0.34 },
  };

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (R, xs) => xs[Math.floor(R() * xs.length)];
  function shuffle(R, xs) { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; }

  // a random grid with agreeing edges (row by row, backtracking)
  function layout(n, R, spec, jarSet) {
    const hc = Math.floor(R() * n), grid = new Array(n * n);
    const ok = (r, c, s) => {
      if (r === n - 1 && (s.S === 2) !== jarSet.has(c)) return false;
      if (c === 0 && s.W) return false;
      if (c === n - 1 && s.E) return false;
      if (r === 0 && s.N) return false;
      const wE = c > 0 ? grid[r * n + c - 1].s.E : 0;
      if (s.W !== (wE === 2 ? 1 : wE === 1 ? 2 : 0)) return false;
      const uS = r > 0 ? grid[(r - 1) * n + c].s.S : 0;
      if ((uS === 2) !== (s.N === 1)) return false;
      return true;
    };
    let steps = 0;
    const rec = (k) => {
      if (k === n * n) return true;
      if (++steps > 4000) return false;
      const r = Math.floor(k / n), c = k % n;
      let opts;
      if (r === 0 && c === hc) {
        opts = shuffle(R, ["E", "W"]).map((o) => { const s = { N: 0, S: 0, E: 0, W: 0 }; s[o] = 2; return { t: ["hop", "", o, 0], s }; });
      } else {
        // a weighted shuffle of the catalogue and a few empty cells
        const pool = CATS.concat(new Array(spec.empty).fill(NONE).map((x) => Object.assign({ w: 1 }, x)));
        opts = pool.map((o) => ({ o, key: -Math.log(R() + 1e-9) / (o.w || 1) })).sort((a, b) => a.key - b.key).map((x) => x.o);
      }
      for (const o of opts) {
        if (!ok(r, c, o.s)) continue;
        grid[k] = o;
        if (rec(k + 1)) return true;
      }
      grid[k] = undefined;
      return false;
    };
    if (!rec(0)) return null;
    const cells = [];
    const h = grid[hc];
    cells.push({ r: 0, c: hc, kind: "hop", ins: "", out: h.t[2] });
    for (let k = 0; k < n * n; k++) {
      const o = grid[k], r = Math.floor(k / n), c = k % n;
      if (!o.t || k === hc) continue;
      const [kind, ins, outs, turn] = o.t, cell = { r, c, kind, ins };
      if (kind === "sorter") { cell.side = outs.replace("S", ""); cell.out = "S"; }
      else if (turn) { cell.gap = true; cell.choices = outs.split(""); }
      else cell.out = outs;
      cells.push(cell);
    }
    return cells;
  }

  // ---------------------------------------------------------------- following the marbles
  function index(m) {
    const at = new Map();
    m.cells.forEach((c, i) => at.set(c.r * 16 + c.c, i));
    m.at = at;
    m.gapIx = m.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0);
  }
  // where one colour ends up: the jar column, or -1 (off the machine / a loop)
  function route(m, st, colour, path) {
    let i = 0, guard = 0;
    for (;;) {
      if (path) path.push(i);
      const cell = m.cells[i];
      const out = cell.kind === "sorter" ? (colour === cell.colour ? cell.side : "S") : cell.gap ? st[i] : cell.out;
      const r = cell.r + STEP[out][0], c = cell.c + STEP[out][1];
      if (out === "S" && r === m.n) return m.jars[c] !== undefined ? c : -1;
      const j = m.at.get(r * 16 + c);
      if (j === undefined || m.cells[j].ins.indexOf(OPP[out]) < 0 || ++guard > 60) return -1;
      i = j;
    }
  }
  const classes = (m) => Object.values(m.jars).map((v) => (v === "rainbow" ? OTHER : v)).sort();
  const wantCol = (m, k) => +Object.keys(m.jars).find((c) => (m.jars[c] === "rainbow" ? OTHER : m.jars[c]) === k);
  function works(m, st) {
    for (const k of m.cls) if (route(m, st, k) !== m.want[k]) return false;
    return true;
  }
  // every working setting (stops at `stop`)
  function solutions(m, stop) {
    const g = m.gapIx, st = new Array(m.cells.length), sols = [];
    const rec = (k) => {
      if (sols.length >= stop) return;
      if (k === g.length) { if (works(m, st)) sols.push(st.slice()); return; }
      for (const o of m.cells[g[k]].choices) { st[g[k]] = o; rec(k + 1); }
    };
    rec(0);
    return sols;
  }
  // can this colour reach its jar with some turn of each undecided part?
  function canReach(m, dom, colour) {
    const want = m.want[colour], seen = new Uint8Array(m.cells.length), stack = [0];
    while (stack.length) {
      const i = stack.pop();
      if (seen[i]) continue;
      seen[i] = 1;
      const cell = m.cells[i];
      const outs = cell.kind === "sorter" ? [colour === cell.colour ? cell.side : "S"] : cell.gap ? dom[i] : [cell.out];
      for (const out of outs) {
        const r = cell.r + STEP[out][0], c = cell.c + STEP[out][1];
        if (out === "S" && r === m.n) { if (c === want) return true; continue; }
        const j = m.at.get(r * 16 + c);
        if (j !== undefined && m.cells[j].ins.indexOf(OPP[out]) >= 0) stack.push(j);
      }
    }
    return false;
  }
  // the human-style reasoning: rounds of "with this turn, colour X can't get home"
  function reason(m) {
    const dom = {};
    m.gapIx.forEach((i) => { dom[i] = m.cells[i].choices.slice(); });
    const fixedAt = {};
    let rnd = 0;
    for (;;) {
      rnd++;
      const snap = {}; for (const i in dom) snap[i] = dom[i];
      let changed = false;
      for (const i of m.gapIx) {
        if (snap[i].length === 1) continue;
        const keep = [];
        for (const v of snap[i]) {
          const d2 = Object.assign({}, snap); d2[i] = [v];
          if (m.cls.every((k) => canReach(m, d2, k))) keep.push(v);
        }
        if (keep.length < dom[i].length) { dom[i] = keep; changed = true; if (keep.length === 1) fixedAt[i] = rnd; }
      }
      if (!changed) break;
    }
    const solved = m.gapIx.every((i) => dom[i].length === 1);
    return { solved, rounds: Math.max(0, ...Object.values(fixedAt)), fixedAt };
  }

  function audit(m, spec) {
    const sols = solutions(m, 2);
    if (sols.length !== 1) return null;
    const sol = sols[0];
    const use = m.cells.map(() => []);
    for (const k of m.cls) { const p = []; route(m, sol, k, p); p.forEach((i) => use[i].push(k)); }
    // a drum that never sees its own colour in the answer is pointless
    if (m.cells.some((c, i) => c.kind === "sorter" && use[i].indexOf(c.colour) < 0)) return null;
    const shared = m.gapIx.filter((i) => use[i].length >= 2).length;
    if (shared < spec.shared) return null;
    const rs = reason(m);
    if (!rs.solved || rs.rounds < spec.rmin || rs.rounds > spec.rmax) return null;
    const late = m.gapIx.filter((i) => rs.fixedAt[i] >= 2).length;
    if (late < spec.late) return null;
    return { sol, rounds: rs.rounds, shared, late };
  }

  // one machine for a difficulty and a seed (the same seed always makes the same machine)
  function make(diff, seed) {
    const spec = LEVELS[diff] || LEVELS.easy, R = rng(seed), t0 = Date.now(), n = spec.n;
    for (let tries = 1; tries < 400000; tries++) {
      const jarCols = shuffle(R, [...Array(n).keys()]).slice(0, spec.jars).sort((a, b) => a - b);
      const cells = layout(n, R, spec, new Set(jarCols));
      if (!cells) continue;
      if (n * n - cells.length > spec.maxEmpty) continue;
      const gi = cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0);
      if (gi.length < spec.gmin || gi.length > spec.gmax) continue;
      const srt = cells.map((c, i) => (c.kind === "sorter" ? i : -1)).filter((i) => i >= 0);
      if (srt.length < spec.sorters || srt.length > spec.smax) continue;
      const rain = R() < spec.rainbow;
      const cols = shuffle(R, PALETTE.slice()).slice(0, rain ? spec.jars - 1 : spec.jars);
      const cls = cols.concat(rain ? [OTHER] : []).sort();
      // every way to colour the drums (they never sort "other"); for each, where every class ends for every
      // setting. A jar colouring has one answer exactly when its ends pattern turns up for one setting only.
      const combos = [];
      const sc = (k, acc) => { if (k === srt.length) { combos.push(acc.slice()); return; } for (const c of cols) { acc.push(c); sc(k + 1, acc); acc.pop(); } };
      sc(0, []);
      shuffle(R, combos);
      for (const sCols of combos) {
        const m = { n, jars: {}, cells: cells.map((c) => Object.assign({}, c)) };
        jarCols.forEach((c) => { m.jars[c] = "?"; });
        srt.forEach((i, j) => { m.cells[i].colour = sCols[j]; });
        index(m); m.cls = cls;
        const tally = new Map(), st = new Array(m.cells.length);
        const rec = (k) => {
          if (k === gi.length) {
            const ends = cls.map((q) => route(m, st, q)), key = ends.join(",");
            const e = tally.get(key);
            if (e) e.n++; else tally.set(key, { n: 1, ends, st: st.slice() });
            return;
          }
          for (const o of m.cells[gi[k]].choices) { st[gi[k]] = o; rec(k + 1); }
        };
        rec(0);
        const cands = shuffle(R, [...tally.values()].filter((e) => e.n === 1 && e.ends.every((x) => x >= 0) && new Set(e.ends).size === cls.length));
        for (const e of cands) {
          cls.forEach((q, j) => { m.jars[e.ends[j]] = q === OTHER ? "rainbow" : q; });
          m.want = {}; cls.forEach((q, j) => { m.want[q] = e.ends[j]; });
          const a = audit(m, spec);
          if (!a) continue;
          // the start: most turns wrong, and not already working
          let start = null;
          for (let q = 0; q < 200 && !start; q++) {
            const s2 = a.sol.slice(), keep = shuffle(R, m.gapIx.slice()).slice(0, Math.round(m.gapIx.length * spec.right));
            m.gapIx.forEach((i) => { if (keep.indexOf(i) < 0) s2[i] = pick(R, m.cells[i].choices.filter((o) => o !== a.sol[i])); });
            if (!works(m, s2)) start = s2;
          }
          if (!start) continue;
          return { n, jars: Object.assign({}, m.jars), diff, seed, cells: m.cells.map((c, i) => {
            const x = { r: c.r, c: c.c, kind: c.kind, ins: c.ins, out: c.gap ? a.sol[i] : c.out };
            if (c.kind === "sorter") { x.side = c.side; x.colour = c.colour; }
            if (c.gap) { x.gap = true; x.choices = c.choices; x.start = start[i]; }
            return x;
          }), audit: { rounds: a.rounds, shared: a.shared, late: a.late, gaps: m.gapIx.length, toFix: m.gapIx.filter((i) => start[i] !== a.sol[i]).length, tries, ms: Date.now() - t0 } };
        }
      }
    }
    return null;
  }

  // check a made machine from scratch (the smoke robot and the page use it)
  function check(x) {
    const m = { n: x.n, jars: x.jars, cells: x.cells.map((c) => Object.assign({}, c)) };
    index(m); m.cls = classes(m); m.want = {}; m.cls.forEach((k) => { m.want[k] = wantCol(m, k); });
    const sols = solutions(m, 2), st = m.cells.map((c) => (c.gap ? c.start : c.out)), sol = m.cells.map((c) => c.out);
    const rs = reason(m);
    // no dead ends: every turn of every part leads into a part that takes it, or down into a jar
    const dead = m.cells.some((c) => (c.kind === "sorter" ? [c.side, "S"] : c.gap ? c.choices : [c.out]).some((o) => {
      const r = c.r + STEP[o][0], cc = c.c + STEP[o][1];
      if (o === "S" && r === m.n) return m.jars[cc] === undefined;
      const j = m.at.get(r * 16 + cc);
      return j === undefined || m.cells[j].ins.indexOf(OPP[o]) < 0;
    }));
    return { one: sols.length === 1 && works(m, sol), startWorks: works(m, st), reasoned: rs.solved, rounds: rs.rounds, dead };
  }

  root.MR_GEN = { make, check, LEVELS, OTHER, PALETTE };
})(typeof self !== "undefined" ? self : this);
