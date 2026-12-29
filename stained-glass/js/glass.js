/* Stained Glass: the puzzle engine (no drawing). Loaded by the page, by the worker and by tools/check.html.
 *
 * A window is a grid of glass cells. Sunlight comes in from a sun at the left or right edge, clear.
 *   mirror  (M)  turns the light a quarter turn; the player taps it to swap "/" and "\" (the only moving piece)
 *   prism   (P)  splits CLEAR light three ways: red turns left, yellow goes straight on, blue turns right.
 *                Coloured light passes through a prism unchanged.
 *   pane    (G)  a fixed coloured pane: light passing through picks up its colour (red, yellow or blue)
 *   lantern (L)  stops the light; it lights when light of exactly its colour reaches it
 * Colours are mixed like paint: red + blue = purple, red + yellow = orange, yellow + blue = green, and all three
 * make a muddy brown that no lantern wants. Light beams cross each other without mixing.
 *
 * Every puzzle is built backward from its answer (a random setting of every mirror, with lanterns put where
 * that light ends) and then checked by the solver: only puzzles with exactly ONE mirror setting that lights
 * every lantern are kept.
 */
(function (root) {
  "use strict";
  // colour bits
  const RED = 1, YEL = 2, BLU = 4, BROWN = 7;
  const NAMES = { 0: "clear", 1: "red", 2: "yellow", 4: "blue", 5: "purple", 3: "orange", 6: "green", 7: "brown" };
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // E S W N (y grows downward)

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (R, a) => a[Math.floor(R() * a.length)];
  const between = (R, lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
  function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const SIZES = { small: { w: 5, h: 6 }, medium: { w: 6, h: 7 }, large: { w: 7, h: 8 } };
  // mirrors: how many turning mirrors are kept (after unused ones are cleared away); lanterns; panes; suns
  const DIFFS = {
    // keepMax caps the mirrors left on the board (Jaime, 2026-12-28: Hard was overwhelming; hard should come from
    // thinking, not clutter). Hard keeps two suns: a prism only splits clear light, so a second prism needs its own sun.
    easy:   { suns: [1, 1], prisms: 1, mirrors: [4, 6], keepMin: 3, keepMax: 4, minTurns: 2, lanterns: [2, 3], panes: [2, 3], mixes: 1 },
    medium: { suns: [1, 1], prisms: 1, mirrors: [7, 10], keepMin: 4, keepMax: 5, minTurns: 3, lanterns: [3, 3], panes: [3, 4], mixes: 1 },
    hard:   { suns: [2, 2], prisms: 2, mirrors: [9, 12], keepMin: 5, keepMax: 6, minTurns: 4, lanterns: [4, 4], panes: [3, 5], mixes: 2 },
  };
  const SIZE_SCALE = { small: 0.8, medium: 1, large: 1.2 };

  // ---------- cells ----------
  // A puzzle: { w, h, suns: [{ side: "L"|"R", r }], cells: ["." | "M" | "P" | "G1".."G4" | "L1".."L6"], mirrors: [cell index],
  //             goal: [0|1 per mirror], start: [0|1 per mirror], seed, size, diff }
  // Mirror state 0 = "/", 1 = "\".
  const kind = (c) => c[0];
  const colourOf = (c) => +c.slice(1) || 0;

  // ---------- light ----------
  // simulate(p, states): follows every beam. states[i] is mirror i's state (-1 = not decided, for the solver).
  // Returns { pieces: [{ col, pts: [[x, y]...] }], lit: Set of lantern cell indexes, got: Map lantern -> Set of colours
  //           that reached it, hit: Set of mirror numbers touched, need: first undecided mirror hit (or -1),
  //           passed: Map cell index -> colour bits of light that crossed it (for the finished window) }
  // Points are in cell units: the centre of cell (x, y) is (x + 0.5, y + 0.5).
  const MNO = new WeakMap();   // puzzle -> (cell index -> mirror number), worked out once per puzzle
  function simulate(p, states, stopAtUnknown) {
    const { w, h, cells } = p;
    let mirrorNo = MNO.get(p);
    if (!mirrorNo || mirrorNo.size !== p.mirrors.length) { mirrorNo = new Map(); p.mirrors.forEach((ci, i) => mirrorNo.set(ci, i)); MNO.set(p, mirrorNo); }
    const pieces = [], lit = new Set(), got = new Map(), hit = new Set(), passed = new Map(), split = new Set();
    const queue = [];
    for (const s of p.suns) {
      if (s.side === "L") queue.push({ x: -1, y: s.r, d: 0, col: 0, from: [-0.62, s.r + 0.5] });
      else queue.push({ x: w, y: s.r, d: 2, col: 0, from: [w + 0.62, s.r + 0.5] });
    }
    const seen = new Set();
    let need = -1, guard = 0;
    while (queue.length) {
      const b = queue.shift();
      let { x, y, d, col } = b;
      let piece = { col, pts: [b.from] };
      pieces.push(piece);
      for (;;) {
        if (++guard > 20000) break;
        x += DIRS[d][0]; y += DIRS[d][1];
        if (x < 0 || y < 0 || x >= w || y >= h) {   // out through the frame
          piece.pts.push([x + 0.5 - DIRS[d][0] * 0.38, y + 0.5 - DIRS[d][1] * 0.38]);
          break;
        }
        const ci = y * w + x, cell = cells[ci], k = kind(cell), cx = x + 0.5, cy = y + 0.5;
        const key = ci * 32 + d * 8 + col;
        if (seen.has(key)) { piece.pts.push([cx, cy]); break; }   // a loop (can't happen from outside, but be safe)
        seen.add(key);
        if (!passed.has(ci)) passed.set(ci, col || 8);
        if (k === "M") {
          const mi = mirrorNo.get(ci), st = states[mi];
          if (st < 0 || st === undefined) { if (stopAtUnknown) { need = mi; return { need }; } }
          hit.add(mi);
          piece.pts.push([cx, cy]);
          // "/" : E->N, N->E, W->S, S->W ;  "\" : E->S, S->E, W->N, N->W
          d = st === 0 ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d];
        } else if (k === "P" && col === 0) {
          piece.pts.push([cx, cy]); split.add(ci);
          queue.push({ x, y, d: (d + 3) % 4, col: RED, from: [cx, cy] });
          queue.push({ x, y, d, col: YEL, from: [cx, cy] });
          queue.push({ x, y, d: (d + 1) % 4, col: BLU, from: [cx, cy] });
          break;
        } else if (k === "G") {
          const nc = col | colourOf(cell);
          if (nc !== col) {
            piece.pts.push([cx, cy]);
            col = nc; piece = { col, pts: [[cx, cy]] }; pieces.push(piece);
          }
        } else if (k === "L") {
          piece.pts.push([cx, cy]);
          if (!got.has(ci)) got.set(ci, new Set());
          got.get(ci).add(col);
          if (col === colourOf(cell)) lit.add(ci);
          break;
        }
      }
    }
    return { pieces, lit, got, hit, need, passed, split };
  }

  function lanterns(p) { const out = []; p.cells.forEach((c, i) => { if (kind(c) === "L") out.push(i); }); return out; }
  function solved(p, states) { const r = simulate(p, states); return lanterns(p).every((i) => r.lit.has(i)); }

  // How many mirror settings light every lantern (stops counting at `limit`). Branches only on mirrors the
  // light actually reaches, so it is quick; a mirror the light never touches would double the count.
  function countSolutions(p, limit = 2) {
    const L = lanterns(p), assign = p.mirrors.map(() => -1);
    let found = 0, first = null;
    (function go() {
      if (found >= limit) return;
      const r = simulate(p, assign, true);
      if (r.need >= 0) {
        for (const v of [0, 1]) { assign[r.need] = v; go(); if (found >= limit) break; }
        assign[r.need] = -1;
        return;
      }
      if (!L.every((i) => r.lit.has(i))) return;
      const free = assign.filter((v) => v < 0).length;
      if (!first) first = assign.slice();
      found += free ? limit : 1;
    })();
    return { count: Math.min(found, limit), first };
  }

  // ---------- making a puzzle ----------
  function generate(sizeKey, diff, seed) {
    if (diff === "master") return generateMaster(sizeKey, seed);
    const S = SIZES[sizeKey] || SIZES.medium, D = DIFFS[diff] || DIFFS.easy, sc = SIZE_SCALE[sizeKey] || 1;
    const R = rng(seed);
    const { w, h } = S;
    let tries = 0;
    for (;;) {
      tries++;
      const relax = tries > 40000;   // never hang: after many tries, accept a little less
      const p = attempt(R, w, h, D, sc, relax);
      if (p) { p.seed = seed; p.size = sizeKey; p.diff = diff; p.tries = tries; return p; }
      if (tries > 120000) throw new Error("no puzzle");
    }
  }

  function attempt(R, w, h, D, sc, relax) {
    const cells = new Array(w * h).fill(".");
    const nSuns = between(R, D.suns[0], D.suns[1]);
    const suns = [];
    const rows = shuffle(R, [...Array(h).keys()]);
    const firstSide = R() < 0.5 ? "L" : "R";
    for (let i = 0; i < nSuns; i++) suns.push({ side: i === 0 ? firstSide : (firstSide === "L" ? "R" : "L"), r: rows[i] });
    const free = () => { const f = []; cells.forEach((c, i) => { if (c === ".") f.push(i); }); return f; };
    const put = (t) => { const f = free(); if (!f.length) return -1; const i = pick(R, f); cells[i] = t; return i; };

    // a prism on each sun's row, a little way in, so the clear light usually meets it after a mirror or two
    for (let i = 0; i < Math.min(D.prisms, nSuns); i++) {
      const s = suns[i];
      // the prism sits somewhere the sun's light can reach: on its row, or a turn away (a mirror will be placed)
      if (R() < 0.55) {
        const x = s.side === "L" ? between(R, 1, w - 2) : between(R, 1, w - 2);
        if (cells[s.r * w + x] === ".") cells[s.r * w + x] = "P";
      } else {
        const mx = s.side === "L" ? between(R, 0, Math.floor(w / 2)) : between(R, Math.ceil(w / 2) - 1, w - 1);
        const up = R() < 0.5;
        const py = up ? between(R, 0, s.r - 1) : between(R, s.r + 1, h - 1);
        if (py >= 0 && py < h && cells[s.r * w + mx] === "." && cells[py * w + mx] === ".") {
          cells[s.r * w + mx] = "M"; cells[py * w + mx] = "P";
        }
      }
    }
    const nM = Math.round(between(R, D.mirrors[0], D.mirrors[1]) * sc);
    while (cells.filter((c) => c === "M").length < nM) if (put("M") < 0) break;
    const nG = between(R, D.panes[0], D.panes[1]) + (sc > 1 ? 1 : 0);
    for (let i = 0; i < nG; i++) put("G" + pick(R, [RED, YEL, BLU]));

    const p = { w, h, suns, cells, mirrors: [], goal: [] };
    const reindex = () => { p.mirrors = []; cells.forEach((c, i) => { if (c === "M") p.mirrors.push(i); }); MNO.delete(p); };
    reindex();
    let goal = p.mirrors.map(() => (R() < 0.5 ? 0 : 1));
    const goalMap = new Map(p.mirrors.map((ci, i) => [ci, goal[i]]));

    // the light with the answer set, before any lanterns
    let r = simulate(p, goal);
    // the prisms must split sunlight (that's where the colours come from)
    if (r.split.size < Math.min(D.prisms, nSuns) - (relax ? 1 : 0) || r.split.size < 1) return null;

    // lanterns: one at the far end of the beams, in the colour that arrives there
    const ends = [];
    r.pieces.forEach((pc) => {
      const last = pc.pts[pc.pts.length - 1];
      if (pc.col === 0 || pc.col === BROWN) return;
      // the cells this piece crosses, in order (skip its first cell)
      const path = [];
      for (let i = 1; i < pc.pts.length; i++) {
        const [ax, ay] = pc.pts[i - 1], [bx, by] = pc.pts[i];
        const n = Math.round(Math.abs(bx - ax) + Math.abs(by - ay));
        const sx = Math.sign(bx - ax), sy = Math.sign(by - ay);
        for (let k = 1; k <= n; k++) {
          const cx = Math.floor(ax + sx * k), cy = Math.floor(ay + sy * k);
          if (cx >= 0 && cy >= 0 && cx < w && cy < h) path.push(cy * w + cx);
        }
      }
      const empties = path.filter((ci) => cells[ci] === ".");
      if (empties.length) ends.push({ col: pc.col, cands: empties });
    });
    shuffle(R, ends);
    const wantL = between(R, D.lanterns[0], D.lanterns[1]);
    // colour mixes first (they make the puzzle about colour), then the rest
    ends.sort((a, b) => (popc(b.col) - popc(a.col)));
    const used = new Set();
    let placed = 0, mixes = 0;
    for (const e of ends) {
      if (placed >= wantL) break;
      const late = e.cands.slice(Math.floor(e.cands.length / 3)).filter((ci) => !used.has(ci));
      if (!late.length) continue;
      const ci = pick(R, late);
      cells[ci] = "L" + e.col; used.add(ci); placed++;
      if (popc(e.col) === 2) mixes++;
    }
    if (placed < D.lanterns[0] - (relax ? 1 : 0) || placed < 2) return null;
    if (mixes < D.mixes - (relax ? 1 : 0)) return null;

    // the light again, with lanterns in: all must light.
    r = simulate(p, goal);
    const L = lanterns(p);
    if (!L.every((i) => r.lit.has(i))) return null;
    // every coloured pane must matter to the answer (Jaime, 2026-12-28: no decoys). A pane the answer still works
    // without is taken away, so each pane left is crossed by the answer's light and changes a lantern's colour.
    for (let ci = 0; ci < cells.length; ci++) {
      if (kind(cells[ci]) !== "G") continue;
      const keep = cells[ci]; cells[ci] = ".";
      if (!solved(p, goal)) cells[ci] = keep;
    }
    // Clear away mirrors the light never touches.
    r = simulate(p, goal);
    p.mirrors.forEach((ci, i) => { if (!r.hit.has(i)) cells[ci] = "."; });
    reindex();
    goal = p.mirrors.map((ci) => goalMap.get(ci));
    if (p.mirrors.length < D.keepMin - (relax ? 2 : 0) || p.mirrors.length < 2 || p.mirrors.length > D.keepMax) return null;
    if (!solved(p, goal)) return null;
    // exactly one answer
    const sol = countSolutions(p, 2);
    if (sol.count !== 1) return null;
    p.goal = goal;
    // a scrambled start (Jaime, 2026-12-28: the board must not come half solved): no lantern lit at the start, and
    // at least minTurns mirrors to turn (at least half of them). Hard may keep one lantern lit if nothing else works.
    const M = p.mirrors.length, need = Math.max(D.minTurns, Math.ceil(M / 2));
    if (M < need) return null;
    let fallback = null;
    for (let k = 0; k < 200; k++) {
      const st = goal.map((g) => (R() < 0.7 ? 1 - g : g));
      const wrong = st.filter((v, i) => v !== goal[i]).length;
      if (wrong < need) continue;
      const litNow = L.filter((i) => simulate(p, st).lit.has(i)).length;
      if (litNow === 0) { p.start = st; return p; }
      if (litNow === 1 && D.minTurns >= 4 && !fallback) fallback = st;
    }
    if (fallback && relax) { p.start = fallback; return p; }
    return null;
  }
  function popc(c) { return (c & 1) + ((c >> 1) & 1) + ((c >> 2) & 1); }

  // ---------- Master: the player places the pieces ----------
  // A Master window starts with only the suns, the prisms and the lanterns. A tray below holds a fixed set of pieces
  // (mirrors, and panes with fixed colours). The player puts each piece on an empty cell and turns the mirrors.
  // A Master puzzle: { master: true, w, h, suns, cells (fixed: "." | "P" | "L1".."L6"), tray: ["M", "M", "G4", ...],
  //                    answer: [{ ci, t, s }] one per tray piece (s = mirror state, 0 "/" 1 "\"), seed, size, diff }
  // The player's board: placed[k] = { ci, s } or null for tray piece k.
  //
  // Uniqueness: a "solution" is any set of pieces from the tray, put on empty cells, where every lantern lights and
  // every piece put down is touched by the light (a piece the light never reaches changes nothing). masterCount
  // finds them all: it follows the light in a fixed order, and the first time the light reaches a cell nobody has
  // decided, it branches: the cell stays empty, or gets one of the pieces still in the tray. Every solution is
  // reached exactly once. A puzzle is kept only if there is exactly ONE solution and it uses every tray piece, so
  // any board that lights every lantern is the answer (a stray piece the light never reaches can't be part of it).
  const MASTER = {
    // mirrors / panes in the tray; lanterns; suns (and one fixed prism per sun); nodes: how big the solver's search
    // must be (the difficulty band: under minNodes it is a quick read, over maxNodes it is too much guessing)
    small:  { suns: 1, mirrors: [3, 3], panes: [1, 1], lanterns: [3, 3], mixes: 1, links: 1, minNodes: 100, maxNodes: 3000 },
    medium: { suns: 1, mirrors: [4, 4], panes: [1, 2], lanterns: [3, 3], mixes: 1, links: 2, minNodes: 350, maxNodes: 6000 },
    large:  { suns: 2, mirrors: [4, 5], panes: [1, 2], lanterns: [4, 5], mixes: 2, links: 2, minNodes: 1200, maxNodes: 15000 },
  };
  const isMaster = (p) => !!(p && p.master);

  // the light on a board of fixed cells plus placed pieces ("M0" / "M1" mirrors, "G1".."G4" panes; "x" = a cell
  // the solver decided stays empty). Same rules and the same beam order as simulate(). With stop set, it stops at
  // the first "." cell the light reaches and returns it as need.
  function traceM(w, h, suns, cells, stop) {
    const q = [], lit = new Set(), touched = new Set(), seen = new Set();
    for (const s of suns) q.push(s.side === "L" ? [-1, s.r, 0, 0] : [w, s.r, 2, 0]);
    let guard = 0;
    while (q.length) {
      let [x, y, d, col] = q.shift();
      for (;;) {
        if (++guard > 20000) return { need: -1, lit, touched };
        x += DIRS[d][0]; y += DIRS[d][1];
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const ci = y * w + x, c = cells[ci];
        const key = ci * 32 + d * 8 + col;
        if (seen.has(key)) break;
        seen.add(key);
        if (c === ".") {
          // stopped: how many lanterns could the light still reach at most? Each beam still on its way ends at one
          // lantern at most, and a clear one can split at a prism into three.
          if (stop) { const pend = [col]; for (const e of q) pend.push(e[3]); return { need: ci, lit, pend }; }
          continue;
        }
        const k = c[0];
        if (k === "M") { touched.add(ci); d = c[1] === "0" ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; }
        else if (k === "P") { if (col === 0) { q.push([x, y, (d + 3) % 4, RED], [x, y, d, YEL], [x, y, (d + 1) % 4, BLU]); break; } }
        else if (k === "G") { touched.add(ci); col |= colourOf(c); }
        else if (k === "L") { if (col === colourOf(c)) lit.add(ci); break; }
      }
    }
    return { need: -1, lit, touched };
  }

  // the player's board as an ordinary puzzle (placed mirrors and panes become cells), for simulate() and design()
  function compose(p, placed) {
    const cells = p.cells.slice(), mirrors = [], states = [], pieceAt = new Map();
    placed.forEach((pl, k) => {
      if (!pl) return;
      const t = p.tray[k];
      cells[pl.ci] = t; pieceAt.set(pl.ci, k);
    });
    cells.forEach((c, ci) => { if (c === "M") { mirrors.push(ci); states.push(placed[pieceAt.get(ci)].s); } });
    return { pz: { w: p.w, h: p.h, suns: p.suns, cells, mirrors, seed: p.seed, size: p.size, diff: p.diff }, states, pieceAt };
  }
  function masterSolved(p, placed) { const { pz, states } = compose(p, placed); return solved(pz, states); }
  const answerPlaced = (p) => { const used = new Set(); return p.tray.map((t) => { const a = p.answer.find((a, i) => !used.has(i) && a.t === t && (used.add(i), true)); return { ci: a.ci, s: a.s | 0 }; }); };

  // ---------- the Master solver (fast) ----------
  // The same search as before, cell for cell and in the same order (so the same node counts and the same puzzles),
  // on small number codes and reusable typed arrays instead of strings, Sets and fresh arrays at every node.
  // Codes: 0 "." undecided, 1 "x" stays empty, 2 prism, 3 "/" mirror, 4 "\" mirror, 8 + colour a pane,
  // 16 + colour a lantern.
  const codeOf = (c) => c === "." ? 0 : c === "x" ? 1 : c === "P" ? 2 : c === "M0" ? 3 : c === "M1" ? 4 : c[0] === "G" ? 8 + colourOf(c) : c[0] === "L" ? 16 + colourOf(c) : 1;
  const TURN_L = [3, 0, 1, 2], TURN_R = [1, 2, 3, 0];   // (d + 3) % 4, (d + 1) % 4
  const BOUNCE0 = [3, 2, 1, 0], BOUNCE1 = [1, 0, 3, 2];   // "/" and "\"
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  function makeSolver(p) {
    const { w, h, suns } = p, n = w * h;
    const code = new Int8Array(n);
    p.cells.forEach((c, ci) => { code[ci] = codeOf(c); });
    const L = []; for (let ci = 0; ci < n; ci++) if (code[ci] >= 16) L.push(ci);
    const seen = new Uint32Array(n * 32), litAt = new Uint32Array(n), touchAt = new Uint32Array(n);
    const seen2 = new Uint32Array(n * 32), reachAt = new Uint32Array(n);
    let stamp = 0, stamp2 = 0;
    const q = new Int32Array(4 * (suns.length + 12 * n + 4));
    const pend = [];
    const S = { code, L, need: -1, pend, stamp: 0, litAt, touchAt };
    // traceM on the codes: sets S.need (first undecided cell, or -1), S.stamp (lit / touched cells carry it) and,
    // when stopped, S.pend (the colour of the stopped beam and of every beam still waiting)
    S.trace = (stop) => {
      const st = ++stamp; S.stamp = st;
      let qt = 0, qh = 0;
      for (const s of suns) { if (s.side === "L") { q[qt++] = -1; q[qt++] = s.r; q[qt++] = 0; } else { q[qt++] = w; q[qt++] = s.r; q[qt++] = 2; } q[qt++] = 0; }
      let guard = 0;
      while (qh < qt) {
        let x = q[qh++], y = q[qh++], d = q[qh++], col = q[qh++];
        for (;;) {
          if (++guard > 20000) { S.need = -1; return; }
          x += DX[d]; y += DY[d];
          if (x < 0 || y < 0 || x >= w || y >= h) break;
          const ci = y * w + x, c = code[ci], key = ci * 32 + d * 8 + col;
          if (seen[key] === st) break;
          seen[key] = st;
          if (c === 0) {
            if (stop) { pend.length = 0; pend.push(col); for (let i = qh + 3; i < qt; i += 4) pend.push(q[i]); S.need = ci; return; }
            continue;
          }
          if (c === 3) { touchAt[ci] = st; d = BOUNCE0[d]; }
          else if (c === 4) { touchAt[ci] = st; d = BOUNCE1[d]; }
          else if (c === 2) { if (col === 0) { q[qt++] = x; q[qt++] = y; q[qt++] = TURN_L[d]; q[qt++] = RED; q[qt++] = x; q[qt++] = y; q[qt++] = d; q[qt++] = YEL; q[qt++] = x; q[qt++] = y; q[qt++] = TURN_R[d]; q[qt++] = BLU; break; } }
          else if (c >= 16) { if (col === c - 16) litAt[ci] = st; break; }
          else if (c >= 8) { touchAt[ci] = st; col |= c - 8; }
        }
      }
      S.need = -1;
    };
    S.allLit = () => { const st = S.stamp; for (let i = 0; i < L.length; i++) if (litAt[L[i]] !== st) return false; return true; };
    // canReach: can the beams still on their way light every lantern not yet lit? (a matching of lanterns to beams)
    const want = [], slots = [], match = [], vis = [];
    const fits = (sc, wc) => sc === 0 || (sc & wc) === sc;
    const tryL = (li, mark) => {
      for (let si = 0; si < slots.length; si++) {
        if (vis[si] === mark || !fits(slots[si], want[li])) continue;
        vis[si] = mark;
        if (match[si] < 0 || tryL(match[si], mark)) { match[si] = li; return true; }
      }
      return false;
    };
    let markN = 0;
    S.canReach = () => {
      const st = S.stamp; want.length = 0;
      for (let i = 0; i < L.length; i++) if (litAt[L[i]] !== st) want.push(code[L[i]] - 16);
      if (!want.length) return true;
      slots.length = 0;
      for (const c of pend) { if (c) slots.push(c); else slots.push(0, 0, 0); }
      if (want.length > slots.length) return false;
      match.length = slots.length; match.fill(-1);
      if (vis.length < slots.length) for (let i = vis.length; i < slots.length; i++) vis.push(0);
      for (let li = 0; li < want.length; li++) if (!tryL(li, ++markN)) return false;
      return true;
    };
    // turnReach: with m mirrors left, can some beam still reach every unlit lantern in its colour, turning at most m
    // times on undecided cells? (a search over cell, direction and colour, by number of turns)
    let dq = [], next = [];
    const needCol = new Int8Array(n);
    S.turnReach = (m, paneBits) => {
      const st = S.stamp, st2 = ++stamp2;
      let needN = 0;
      for (let i = 0; i < L.length; i++) { const ci = L[i]; if (litAt[ci] !== st) { needN++; needCol[ci] = code[ci] - 16; } else needCol[ci] = -1; }
      if (!needN) return true;
      dq.length = 0; next.length = 0;
      for (const s of suns) { if (s.side === "L") dq.push(-1, s.r, 0, 0); else dq.push(w, s.r, 2, 0); }
      let reached = 0;
      for (let t = 0; t <= m; t++) {
        while (dq.length) {
          let col = dq.pop(), d = dq.pop(), y = dq.pop(), x = dq.pop();
          for (;;) {
            x += DX[d]; y += DY[d];
            if (x < 0 || y < 0 || x >= w || y >= h) break;
            const ci = y * w + x, c = code[ci], key = (ci * 4 + d) * 8 + col;
            if (seen2[key] === st2) break;
            seen2[key] = st2;
            if (c === 3) d = BOUNCE0[d];
            else if (c === 4) d = BOUNCE1[d];
            else if (c === 2) { if (col === 0) dq.push(x, y, TURN_L[d], RED, x, y, d, YEL, x, y, TURN_R[d], BLU); }
            else if (c >= 16) {
              const wc = needCol[ci];
              if (wc >= 0 && reachAt[ci] !== st2 && (wc & col) === col && ((wc & ~col) & ~paneBits) === 0) { reachAt[ci] = st2; if (++reached === needN) return true; }
              break;
            }
            else if (c >= 8) col |= c - 8;
            else if (c === 0 && t < m) next.push(x, y, TURN_R[d], col, x, y, TURN_L[d], col);
          }
        }
        if (reached === needN) return true;
        const tmp = dq; dq = next; next = tmp; next.length = 0;
      }
      return false;
    };
    return S;
  }
  let TURN_CHECK = 2;
  // Is there a second answer one piece away from the planted one: one piece moved to another empty cell (a mirror
  // either way), a mirror turned, or one piece left out? An answer here means every lantern lights and every piece
  // put down is touched by the light, the same as masterCount's, so masterCount would find two answers too.
  function secondNearby(mp) {
    const S = makeSolver(mp), code = S.code, A = mp.answer, n = code.length;
    const codeA = (a) => (a.t === "M" ? 3 + (a.s | 0) : 8 + colourOf(a.t));
    A.forEach((a) => { code[a.ci] = codeA(a); });
    const ok = (skip, at) => {
      S.trace(false);
      if (!S.allLit()) return false;
      const st = S.stamp;
      for (let j = 0; j < A.length; j++) if (j !== skip && S.touchAt[A[j].ci] !== st) return false;
      return at < 0 || S.touchAt[at] === st;
    };
    for (let k = 0; k < A.length; k++) {
      const a = A[k], home = codeA(a);
      code[a.ci] = 0;
      if (ok(k, -1)) { code[a.ci] = home; return true; }   // left out
      const opts = a.t === "M" ? [3, 4] : [home];
      for (let ci = 0; ci < n; ci++) {
        if (code[ci] !== 0) continue;
        for (const o of opts) {
          if (ci === a.ci && o === home) continue;
          code[ci] = o;
          const hit = ok(k, ci);
          code[ci] = 0;
          if (hit) { code[a.ci] = home; return true; }
        }
      }
      code[a.ci] = home;
    }
    return false;
  }

  // count the solutions (stops at `limit`); budget caps the search. Returns { count, first, nodes, over }
  function masterCount(p, limit = 2, budget = 1e6) {
    const S = makeSolver(p), code = S.code, left = {}, total = p.tray.length;
    p.tray.forEach((t) => { left[t] = (left[t] || 0) + 1; });
    const types = Object.keys(left).sort();
    const optsOf = types.map((t) => (t === "M" ? [3, 4] : [8 + colourOf(t)]));
    let found = 0, first = null, nodes = 0, over = false;
    const decided = [];
    (function go(used) {
      if (found >= limit || over) return;
      if (++nodes > budget) { over = true; return; }
      S.trace(used < total);
      if (S.need >= 0) {
        if (!S.canReach()) return;   // too few beams left to light the rest
        if ((left.M | 0) <= TURN_CHECK && !S.turnReach(left.M | 0, (left.G1 ? RED : 0) | (left.G2 ? YEL : 0) | (left.G4 ? BLU : 0))) return;   // no way left to reach a lantern
        const ci = S.need;
        code[ci] = 1; go(used);
        for (let ti = 0; ti < types.length; ti++) {
          const t = types[ti];
          if (!left[t] || found >= limit || over) continue;
          left[t]--;
          for (const o of optsOf[ti]) { code[ci] = o; decided.push(ci); go(used + 1); decided.pop(); if (found >= limit || over) break; }
          left[t]++;
        }
        code[ci] = 0;
        return;
      }
      if (!S.allLit()) return;
      const st = S.stamp;
      for (let i = 0; i < decided.length; i++) if (S.touchAt[decided[i]] !== st) return;
      found++;
      if (!first) first = decided.map((ci) => { const c = code[ci]; return c === 3 || c === 4 ? { ci, t: "M", s: c - 3 } : { ci, t: "G" + (c - 8), s: 0 }; });
    })(0);
    return { count: Math.min(found, limit), first, nodes, over };
  }

  // how much the answer's beams lean on each other: every extra placed piece one beam needs beyond its first, plus
  // every extra beam through one pane
  function links(mp) {
    const { w, h, suns } = mp, cells = mp.cells.slice(), placed = new Set(), through = new Map();
    mp.answer.forEach((a) => { cells[a.ci] = a.t === "M" ? "M" + a.s : a.t; placed.add(a.ci); });
    const q = suns.map((s) => (s.side === "L" ? [-1, s.r, 0, 0] : [w, s.r, 2, 0]));
    let score = 0, guard = 0;
    while (q.length) {
      let [x, y, d, col] = q.shift(), hits = 0;
      for (;;) {
        if (++guard > 20000) break;
        x += DIRS[d][0]; y += DIRS[d][1];
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const ci = y * w + x, c = cells[ci], k = c[0];
        if (placed.has(ci)) { hits++; if (k === "G") through.set(ci, (through.get(ci) || 0) + 1); }
        if (k === "M") d = c[1] === "0" ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d];
        else if (k === "P") { if (col === 0) { q.push([x, y, (d + 3) % 4, RED], [x, y, d, YEL], [x, y, (d + 1) % 4, BLU]); break; } }
        else if (k === "G") col |= colourOf(c);
        else if (k === "L") break;
      }
      score += Math.max(0, hits - 1);
    }
    through.forEach((n) => { score += n - 1; });
    return score;
  }

  function generateMaster(sizeKey, seed) {
    const S = SIZES[sizeKey] || SIZES.medium, D = MASTER[sizeKey] || MASTER.medium;
    const R = rng(seed ^ 0x6d617374);
    // never hang: after many tries accept a little less (a smaller search, then fewer linked beams)
    for (let tries = 1; tries < 400000; tries++) {
      const p = masterAttempt(R, S.w, S.h, D, tries > 50000, tries > 100000);
      if (p) { p.seed = seed; p.size = sizeKey; p.diff = "master"; p.tries = tries; return p; }
    }
    throw new Error("no puzzle");
  }

  // How many prisms the sunlight splits with the mirrors set to states (in cell order): the same answer as
  // simulate(...).split.size, with nothing kept but the count.
  const SEEN_S = { a: new Uint32Array(0), st: 0 }, MST = { a: new Int8Array(0) };
  function splitCount(w, h, suns, cells, states) {
    const n = w * h;
    if (SEEN_S.a.length < n * 32) { SEEN_S.a = new Uint32Array(n * 32); SEEN_S.st = 0; }
    if (MST.a.length < n) MST.a = new Int8Array(n);
    const seen = SEEN_S.a, st = ++SEEN_S.st, ms = MST.a, q = [];
    for (let ci = 0, m = 0; ci < n; ci++) if (cells[ci] === "M") ms[ci] = states[m++];
    for (const s of suns) { if (s.side === "L") q.push(-1, s.r, 0, 0); else q.push(w, s.r, 2, 0); }
    const split = []; let qh = 0, guard = 0;
    while (qh < q.length) {
      let x = q[qh++], y = q[qh++], d = q[qh++], col = q[qh++];
      for (;;) {
        if (++guard > 20000) break;
        x += DX[d]; y += DY[d];
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const ci = y * w + x, cell = cells[ci], key = ci * 32 + d * 8 + col;
        if (seen[key] === st) break;
        seen[key] = st;
        const k = cell[0];
        if (k === "M") d = ms[ci] === 0 ? BOUNCE0[d] : BOUNCE1[d];
        else if (k === "P" && col === 0) { if (split.indexOf(ci) < 0) split.push(ci); q.push(x, y, TURN_L[d], RED, x, y, d, YEL, x, y, TURN_R[d], BLU); break; }
        else if (k === "G") col |= colourOf(cell);
        else if (k === "L") break;
      }
    }
    return split.length;
  }

  // The coloured stretches of light with the mirrors set to states, as Master's lantern step wants them: for each
  // stretch of one colour (not clear, not brown), in the order simulate() lists its pieces, the empty cells it
  // crosses after its first cell, in order. The same lists simulate()'s piece paths give, made without the paths.
  function beamEnds(w, h, suns, cells, states) {
    const n = w * h;
    if (SEEN_S.a.length < n * 32) { SEEN_S.a = new Uint32Array(n * 32); SEEN_S.st = 0; }
    if (MST.a.length < n) MST.a = new Int8Array(n);
    const seen = SEEN_S.a, st = ++SEEN_S.st, ms = MST.a, q = [], pieces = [];
    for (let ci = 0, m = 0; ci < n; ci++) if (cells[ci] === "M") ms[ci] = states[m++];
    for (const s of suns) { if (s.side === "L") q.push(-1, s.r, 0, 0); else q.push(w, s.r, 2, 0); }
    let qh = 0, guard = 0;
    while (qh < q.length) {
      let x = q[qh++], y = q[qh++], d = q[qh++], col = q[qh++];
      let piece = { col, cands: [] };
      pieces.push(piece);
      for (;;) {
        if (++guard > 20000) break;
        x += DX[d]; y += DY[d];
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const ci = y * w + x, cell = cells[ci], key = ci * 32 + d * 8 + col;
        if (cell === ".") piece.cands.push(ci);
        if (seen[key] === st) break;
        seen[key] = st;
        const k = cell[0];
        if (k === "M") d = ms[ci] === 0 ? BOUNCE0[d] : BOUNCE1[d];
        else if (k === "P" && col === 0) { q.push(x, y, TURN_L[d], RED, x, y, d, YEL, x, y, TURN_R[d], BLU); break; }
        else if (k === "G") { const nc = col | colourOf(cell); if (nc !== col) { col = nc; piece = { col, cands: [] }; pieces.push(piece); } }
        else if (k === "L") break;
      }
    }
    return pieces.filter((pc) => pc.col !== 0 && pc.col !== BROWN && pc.cands.length);
  }

  const STATS = {}, PANE_COLS = [RED, YEL, BLU];
  let FREE = new Int16Array(0);
  const no = (why) => { STATS[why] = (STATS[why] || 0) + 1; return null; };
  function masterAttempt(R, w, h, D, relax, loose) {
    const cells = new Array(w * h).fill(".");
    const rows = []; for (let i = 0; i < h; i++) rows.push(i);
    shuffle(R, rows);
    const firstSide = R() < 0.5 ? "L" : "R", suns = [];
    for (let i = 0; i < D.suns; i++) suns.push({ side: i === 0 ? firstSide : (firstSide === "L" ? "R" : "L"), r: rows[i] });
    // one fixed prism per sun, on its row or a mirror's turn away from it (that mirror is part of the answer)
    for (const s of suns) {
      if (R() < 0.45) {
        const x = between(R, 1, w - 2);
        if (cells[s.r * w + x] === ".") cells[s.r * w + x] = "P";
      } else {
        const mx = s.side === "L" ? between(R, 0, Math.floor(w / 2)) : between(R, Math.ceil(w / 2) - 1, w - 1);
        const py = R() < 0.5 ? between(R, 0, s.r - 1) : between(R, s.r + 1, h - 1);
        if (py >= 0 && py < h && cells[s.r * w + mx] === "." && cells[py * w + mx] === ".") { cells[s.r * w + mx] = "M"; cells[py * w + mx] = "P"; }
      }
    }
    // the answer's pieces: more mirrors and panes than the tray will hold; the ones that don't matter go away
    // (each piece goes on a random empty cell: the empty cells are listed once, in order, and kept up to date; the
    // same picks as listing them afresh for every piece, but quicker)
    const nM = between(R, D.mirrors[1] + 3, D.mirrors[1] + 7);
    const freeList = FREE.length >= cells.length ? FREE : (FREE = new Int16Array(cells.length));
    let haveM = 0, nFree = 0;
    for (let i = 0; i < cells.length; i++) { if (cells[i] === ".") freeList[nFree++] = i; else if (cells[i] === "M") haveM++; }
    const take = (t) => { const j = Math.floor(R() * nFree); cells[freeList[j]] = t; freeList.copyWithin(j, j + 1, nFree); nFree--; };
    for (; haveM < nM && nFree; haveM++) take("M");
    const nG = between(R, D.panes[1] + 1, D.panes[1] + 3);
    for (let i = 0; i < nG; i++) { const col = PANE_COLS[Math.floor(R() * 3)]; if (nFree) take("G" + col); }
    const p = { w, h, suns, cells, mirrors: [], goal: [] };
    const reindex = () => { p.mirrors = []; for (let i = 0; i < cells.length; i++) if (cells[i] === "M") p.mirrors.push(i); MNO.delete(p); };
    reindex();
    let goal = new Array(p.mirrors.length);
    for (let i = 0; i < goal.length; i++) goal[i] = R() < 0.5 ? 0 : 1;
    // most tries end here (a prism the sunlight misses): a quick count first, before the full light with its paths
    if (splitCount(w, h, suns, cells, goal) < suns.length - (relax ? 1 : 0)) return no("split");
    let r;
    // lanterns at the far end of coloured beams (colour mixes first)
    const ends = beamEnds(w, h, suns, cells, goal);
    shuffle(R, ends);
    ends.sort((a, b) => popc(b.col) - popc(a.col));
    const wantL = between(R, D.lanterns[0], D.lanterns[1]), used = new Set();
    // never right beside a prism (that would give the first move away)
    const nearP = new Uint8Array(w * h);
    for (let ci = 0; ci < w * h; ci++) {
      if (cells[ci] !== "P") continue;
      const x = ci % w, y = (ci - x) / w;
      if (x > 0) nearP[ci - 1] = 1; if (x < w - 1) nearP[ci + 1] = 1; if (y > 0) nearP[ci - w] = 1; if (y < h - 1) nearP[ci + w] = 1;
    }
    const byPrism = (ci) => nearP[ci] === 1;
    let placed = 0, mixes = 0;
    for (const e of ends) {
      if (placed >= wantL) break;
      const late = e.cands.slice(Math.floor(e.cands.length / 3)).filter((ci) => !used.has(ci) && !byPrism(ci));
      if (!late.length) continue;
      const ci = pick(R, late);
      cells[ci] = "L" + e.col; used.add(ci); placed++;
      if (popc(e.col) === 2) mixes++;
    }
    if (placed < D.lanterns[0] || mixes < D.mixes - (relax ? 1 : 0)) return no("lanterns");
    if (!solved(p, goal)) return no("unsolved");
    // no decoys: panes and mirrors the answer works without go away
    for (let ci = 0; ci < cells.length; ci++) {
      if (kind(cells[ci]) !== "G") continue;
      const keep = cells[ci]; cells[ci] = ".";
      if (!solved(p, goal)) cells[ci] = keep;
    }
    const goalMap = new Map(p.mirrors.map((ci, i) => [ci, goal[i]]));
    r = simulate(p, goal);
    p.mirrors.forEach((ci, i) => { if (!r.hit.has(i)) cells[ci] = "."; });
    reindex();
    goal = p.mirrors.map((ci) => goalMap.get(ci));
    if (!solved(p, goal)) return null;
    const nm = p.mirrors.length, np = cells.filter((c) => kind(c) === "G").length;
    if (nm < D.mirrors[0] || nm > D.mirrors[1] || np < D.panes[0] || np > D.panes[1]) return no("count");
    // lift the pieces into the tray
    const answer = [];
    p.mirrors.forEach((ci, i) => answer.push({ ci, t: "M", s: goal[i] }));
    cells.forEach((c, ci) => { if (kind(c) === "G") answer.push({ ci, t: c, s: 0 }); });
    answer.forEach((a) => { cells[a.ci] = "."; });
    const mp = { master: true, w, h, suns, cells, tray: answer.map((a) => a.t).sort(), answer };
    // no lantern right beside a prism (it gives the first move away), and enough beams that meet the same pieces
    // (a pane two beams cross, or a beam that needs two bends) that the beams can't be solved one at a time
    if (links(mp) < D.links - (loose ? 1 : 0)) return no("links");
    // the empty board lights nothing (a fresh start, never half done)
    const L = lanterns(mp);
    const r0 = traceM(w, h, suns, cells, false);
    if (L.some((ci) => r0.lit.has(ci))) return no("startlit");
    // exactly one solution, using every piece, in the difficulty band. First a quick look for a second answer a
    // single piece away (moved, turned or left out): most windows with two answers are caught here, without the
    // full search (which would turn them down all the same).
    if (secondNearby(mp)) return no("near");
    const t0 = Date.now(), sol = masterCount(mp, 2, D.maxNodes); STATS.ms = (STATS.ms || 0) + Date.now() - t0;
    if (sol.over) return no("over");
    if (sol.count !== 1) return no("multi");
    if (sol.first.length !== mp.tray.length) return no("subset");
    // (with exactly one answer, the search for a second has gone through the whole tree: its size is the difficulty)
    if (sol.nodes < (relax ? D.minNodes / 3 : D.minNodes)) return no("small");
    mp.nodes = sol.nodes;
    mp.answer = sol.first;
    return mp;
  }

  // ---------- the finished window's design ----------
  // Every solve leaves its own window: the glass the light crossed takes the light's colour, and the rest of the
  // window gets a pattern, a palette, a frame paint and a transom motif, all picked from the puzzle's seed.
  // jewel-tone palettes: deep, saturated glass, so the lit paths, panes and lanterns sing against them
  const PALETTES = [
    { name: "Ruby", tones: ["#c8102e", "#ff9f0a", "#1a47a8"] },
    { name: "Sapphire", tones: ["#1a47a8", "#c8102e", "#6a23b8"] },
    { name: "Emerald", tones: ["#0b8a4a", "#ff9f0a", "#c8102e"] },
    { name: "Amethyst", tones: ["#6a23b8", "#c8102e", "#1a47a8"] },
    { name: "Amber", tones: ["#ff9f0a", "#6a23b8", "#c8102e"] },
    { name: "Tangerine", tones: ["#ff6a13", "#0b8a4a", "#6a23b8"] },
    { name: "Peacock", tones: ["#0c8f8c", "#1a47a8", "#c8102e"] },
    { name: "Garnet", tones: ["#9e1240", "#6a23b8", "#ff9f0a"] },
  ];
  const MOTIFS = [
    { id: "vine", name: "Vines" }, { id: "tulips", name: "Tulips" }, { id: "waves", name: "Ripples" },
    { id: "diamonds", name: "Diamonds" }, { id: "berries", name: "Berries" }, { id: "leaves", name: "Leaves" },
  ];
  const FRAMES = ["#fffdf8", "#f3c98b", "#9fd6ca", "#f4a9a0", "#bba8ea", "#acd492"];
  const PATTERNS = ["rings", "diamond", "mirror", "corners", "cross", "bands"];
  // glass the light crossed: the bright, sunlit version of each colour
  // (clear sunlight leaves gold glass behind it; the prism's own cell is bright sky glass)
  const LIT = { 1: "#ff2e4f", 2: "#ffe03a", 4: "#3d8bff", 5: "#b05cff", 3: "#ff8a1f", 6: "#22d47c", 7: "#c08a55", 0: "#ffc21a", 8: "#ffc21a" };
  const PANE = { 1: "#d81e3c", 2: "#ffb81c", 4: "#1f62e0", 5: "#8a2be2", 3: "#ff6a13", 6: "#10a35a" };
  const PRISM_GLASS = "#5fb0ff";

  // Windows saved before the jewel-tone rework (2026-12-28) stored the old pastel colours: upgrade them to the
  // matching bold colour, so the gallery is all jewel glass. Old and new colours never overlap, so it is safe to rerun.
  const OLD_TONES = [["#ffd8c4", "#ffe9b8", "#f7c6cf"], ["#cdeed9", "#d8eef7", "#f1f0c4"], ["#e3d6f5", "#f6d3e2", "#d6e4f7"],
    ["#fde2a6", "#f8cfa0", "#fff0c8"], ["#d7ecb8", "#bfe3d0", "#f6e3b4"], ["#f7c6d0", "#e6d1f2", "#ffe0e6"],
    ["#cde7f6", "#c9ece4", "#f3ead2"], ["#ffd9b0", "#e3efc0", "#f9c9b8"]];
  const OLD_LIT = { 1: "#f6a898", 2: "#ffe08a", 4: "#a9d2f2", 5: "#c9aef0", 3: "#ffc184", 6: "#b5e39b", 7: "#d8b98f", 0: "#fff6d6" };
  const OLD_PANE = { 1: "#e8694f", 2: "#f6d36b", 4: "#8fc8ee", 5: "#b9a3e3", 3: "#f6a05c", 6: "#9bd583" };
  const OLD_FRAMES = ["#fffdf8", "#d6ead0", "#cfe9e6", "#f9dfb0", "#f6d2c8", "#e2d6f0"];
  const CELL_MAP = { "#fffdf8": PRISM_GLASS };
  OLD_TONES.forEach((t, i) => t.forEach((c, j) => { CELL_MAP[c] = PALETTES[i].tones[j]; }));
  Object.keys(OLD_LIT).forEach((k) => { CELL_MAP[OLD_LIT[k]] = LIT[k]; });
  Object.keys(OLD_PANE).forEach((k) => { CELL_MAP[OLD_PANE[k]] = PANE[k]; });
  const FRAME_MAP = {}; OLD_FRAMES.forEach((c, i) => { FRAME_MAP[c] = FRAMES[i]; });
  function upgrade(d) {
    const m = (c) => (typeof c === "string" && CELL_MAP[c.toLowerCase()]) || c;
    if (Array.isArray(d.colours)) d.colours = d.colours.map(m);
    if (Array.isArray(d.tones)) d.tones = d.tones.map(m);
    if (Array.isArray(d.gcol)) d.gcol = d.gcol.map((g) => (typeof g === "string" ? m(g) : g));
    if (typeof d.frame === "string" && FRAME_MAP[d.frame.toLowerCase()]) d.frame = FRAME_MAP[d.frame.toLowerCase()];
    return d;
  }

  function design(p, states) {
    const R = rng((p.seed ^ 0x5bd1e995) >>> 0);
    const pal = pick(R, PALETTES), motif = pick(R, MOTIFS), frame = pick(R, FRAMES), pattern = pick(R, PATTERNS);
    const { w, h } = p, r = simulate(p, states || p.goal);
    const half = [];
    for (let i = 0; i < Math.ceil(w / 2) * h; i++) half.push(Math.floor(R() * 3));
    const shift = Math.floor(R() * 3);
    const colours = [], glyphs = [], gcol = [];
    // each window has two glass shapes (diamond, circle, corners, flower, leaf) set into its cells in a
    // left-right mirrored arrangement, so the finished window reads as a designed piece, not a mosaic
    const g1 = 1 + Math.floor(R() * 5); let g2 = 1 + Math.floor(R() * 5); if (g2 === g1) g2 = (g1 % 5) + 1;
    const gpat = pick(R, ["rings", "border", "mirror", "centre"]);
    const ghalf = []; for (let i = 0; i < Math.ceil(w / 2) * h; i++) ghalf.push(R() < 0.45 ? 1 : R() < 0.5 ? 2 : 0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ci = y * w + x, c = p.cells[ci], k = kind(c);
      const mx = Math.min(x, w - 1 - x), cxm = (w - 1) / 2, cym = (h - 1) / 2;
      let col, gl = 0, gc = 3;
      if (k === "G") col = PANE[colourOf(c)];
      else if (k === "L") { col = PANE[colourOf(c)]; gl = 2; gc = LIT[colourOf(c)]; }   // a lantern: a jewel roundel
      else if (k === "P") col = PRISM_GLASS;
      else if (r.passed.has(ci)) {
        col = LIT[r.passed.get(ci) & 7] || LIT[0];
      } else {
        let t;
        if (pattern === "rings") t = Math.round(Math.max(Math.abs(x - cxm), Math.abs(y - cym)));
        else if (pattern === "diamond") t = Math.round(Math.abs(x - cxm) + Math.abs(y - cym));
        else if (pattern === "mirror") t = half[y * Math.ceil(w / 2) + mx];
        else if (pattern === "corners") t = Math.min(mx, Math.min(y, h - 1 - y));
        else if (pattern === "cross") t = (Math.abs(x - cxm) < 1 || Math.abs(y - cym) < 1) ? 0 : 1 + ((mx + y) % 2);
        else t = Math.floor(y / 2);
        const ti = (t + shift) % 3;
        col = pal.tones[ti];
        let which;
        if (gpat === "rings") which = Math.round(Math.max(Math.abs(x - cxm), Math.abs(y - cym))) % 2 ? 1 : 2;
        else if (gpat === "border") which = (mx === 0 || y === 0 || y === h - 1) ? 1 : ((mx + y) % 3 === 0 ? 2 : 0);
        else if (gpat === "centre") which = Math.abs(x - cxm) < 1.1 ? 1 : (y % 2 ? 2 : 0);
        else which = ghalf[y * Math.ceil(w / 2) + mx];
        gl = which === 1 ? g1 : which === 2 ? g2 : 0;
        gc = (ti + 1 + (which === 2 ? 1 : 0)) % 3;
      }
      colours.push(col); glyphs.push(gl); gcol.push(gc);
    }
    return { w, h, colours, glyphs, gcol, motif: motif.id, frame, tones: pal.tones, name: `${pal.name} ${motif.name}`, suns: p.suns.map((s) => s.side + s.r) };
  }

  const api = { setTurnCheck: (n) => { TURN_CHECK = n; }, STATS, MASTER, isMaster, traceM, compose, masterSolved, answerPlaced, masterCount, generateMaster, upgrade, RED, YEL, BLU, BROWN, NAMES, SIZES, DIFFS, PANE, LIT, simulate, solved, lanterns, countSolutions, generate, design, rng, kind, colourOf, popc };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Glass = api;
})(typeof self !== "undefined" ? self : this);
