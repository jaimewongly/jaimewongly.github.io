/* Strata: the cliff's rules, with no drawing (game.js draws, this decides). After Neopets' Destruct-O-Match (see the
 * research note): tap a group of 2+ touching blocks of one rock, it crumbles, rock falls, empty columns close up.
 *
 *   const b = STRATA_BOARD.make({ cols, rows, kinds, diff, rnd, fossils: [pieceIds], carry: [pieceIds], layer })
 *   STRATA_BOARD.groupAt(b, r, c)   -> [[r, c], ...] the group a tap there would crumble (empty: not a move)
 *   STRATA_BOARD.tap(b, r, c)       -> null, or { steps: [...], points, freed: [pieceIds], specials: [names] }
 *   STRATA_BOARD.hasMove(b), .left(b), .bonus(left), .fossilsLeft(b), .clone(b)
 *   test version (?juice=1): .opts.curve = "big" (steeper points), .rise(b, rnd, { special }) -> { over, moves, add },
 *   .drop(b, piece, rnd) -> { r, c, cell } or null, .height(b)
 * A cell is null or { id, k (rock kind 0..4; -1 none), sp (special or ""), n (setting stone's taps left), piece }.
 *   rock: k >= 0. Specials on a rock: "gold" (x3), "fault" (every block of its rock crumbles), "fall" (a new row
 *   tumbles in), "set" (sets into ironstone when n reaches 0). Blocks of their own (k -1): "crystal" (joins every
 *   group of rock touching it, all colours, into one crumble),
 *   "thunder" (tap it alone: breaks the 8 round it), "iron" (only thunder breaks it), "fossil" (holds piece; falls with
 *   the rock; freed when it reaches the bottom row).
 * steps (for the animation): { kind: "crumble", cells: [{ r, c, id }] }, { kind: "fall", moves: [{ id, r, c }] },
 *   { kind: "free", cells: [{ id, r, c, piece }] }, { kind: "shift", moves }, { kind: "add", cells: [{ r, c, cell }] },
 *   { kind: "set", cells } (setting stones turned to iron), { kind: "tick" } (setting stones counted down) */
window.STRATA_BOARD = (() => {
  "use strict";
  let nid = 1;
  const cell = (o) => Object.assign({ id: nid++, k: -1, sp: "", n: 0, piece: "" }, o);
  const isRock = (x) => !!x && x.k >= 0;
  const SET_TAPS = { medium: 10, hard: 8 };
  // the specials each difficulty can bring
  const SPECIALS = { easy: ["gold", "fault", "fall", "thunder", "crystal"], medium: ["gold", "fault", "fall", "thunder", "crystal", "set"], hard: ["gold", "fault", "thunder", "crystal", "set", "set"] };

  // a fresh layer. kinds: how many rocks (4 or 5). specials: how many specials to scatter (one of each at most, like
  // Destructo). fossils: piece ids to bury in the top half; carry: pieces still stuck from the last layer (also buried).
  function make(o) {
    const C = o.cols, R = o.rows, rnd = o.rnd || Math.random, kinds = o.kinds;
    const g = [];
    for (let r = 0; r < R; r++) { g.push([]); for (let c = 0; c < C; c++) g[r].push(cell({ k: Math.floor(rnd() * kinds) })); }
    // a touch of clumping, so groups are good to look for: each cell may copy its left or upper neighbour
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const p = rnd();
      if (p < 0.18 && c > 0) g[r][c].k = g[r][c - 1].k; else if (p < 0.32 && r > 0) g[r][c].k = g[r - 1][c].k;
    }
    const b = { C, R, g, kinds, diff: o.diff || "medium", layer: o.layer || 0, score: 0, min: o.min || 2 };
    const spots = []; for (let r = 1; r < R - 1; r++) for (let c = 0; c < C; c++) spots.push([r, c]);
    const take = (filter) => { const ok = spots.filter(filter || (() => true)); if (!ok.length) return null; const s = ok[Math.floor(rnd() * ok.length)]; spots.splice(spots.indexOf(s), 1); return s; };
    // fossils (and stuck ones carried down) in the top rows, never two in a column
    const used = new Set();
    [...(o.carry || []), ...(o.fossils || [])].forEach((piece) => {
      const s = take(([r, c]) => r <= Math.max(2, Math.floor(R / 2) - 1) && !used.has(c)); if (!s) return;
      used.add(s[1]); g[s[0]][s[1]] = cell({ sp: "fossil", piece });
    });
    // the specials: a mix chosen by difficulty
    const pool = SPECIALS[b.diff];
    const n = { easy: 2, medium: 3, hard: 3 }[b.diff];
    const bag = pool.slice(), chosen = [];
    while (chosen.length < n && bag.length) { const i = Math.floor(rnd() * bag.length); const sp = bag.splice(i, 1)[0]; if (sp !== "set" || !chosen.includes("set") || b.diff === "hard") chosen.push(sp); }
    chosen.forEach((sp) => {
      const s = take(([r]) => r >= 1); if (!s) return; const x = g[s[0]][s[1]];
      if (sp === "crystal" || sp === "thunder") g[s[0]][s[1]] = cell({ sp });
      else { x.sp = sp; if (sp === "set") x.n = SET_TAPS[b.diff] || 10; }
    });
    return b;
  }

  const at = (b, r, c) => (r >= 0 && r < b.R && c >= 0 && c < b.C ? b.g[r][c] : null);
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function flood(b, r0, c0, k) {
    const seen = new Set(), out = [], st = [[r0, c0]];
    while (st.length) {
      const [r, c] = st.pop(), key = r * 64 + c; if (seen.has(key)) continue;
      const x = at(b, r, c); if (!x) continue;
      if (!(x.k === k || x.sp === "crystal")) continue;
      seen.add(key); out.push([r, c]);
      N4.forEach(([dr, dc]) => st.push([r + dr, c + dc]));
    }
    return out.some(([r, c]) => b.g[r][c].k === k) ? out : [];
  }
  // A crystal joins EVERY group of rock touching it, of any colour, each with its whole connected group (Jaime
  // 2026-12-30), so tapping the crystal, or any rock in one of those groups, crumbles them all together as one.
  // (mode "biggest", the old rule, only for tools/sim.html's comparison: it joined just the biggest group touching it.)
  const opts = { crystal: "all" };
  function crystalJoin(b, start) {
    const seen = new Set(), out = [], push = (g) => g.forEach(([r, c]) => { const key = r * 64 + c; if (!seen.has(key)) { seen.add(key); out.push([r, c]); } });
    push(start);
    for (let i = 0; i < out.length; i++) {
      const [r, c] = out[i], y = b.g[r][c]; if (!y || y.sp !== "crystal" || y._j) continue;
      y._j = 1;
      for (let k = 0; k < b.kinds; k++) push(flood(b, r, c, k));
    }
    out.forEach(([r, c]) => { delete b.g[r][c]._j; });
    return out;
  }
  const hasCrystal = (b, g) => g.some(([r, c]) => b.g[r][c].sp === "crystal");
  function groupAt(b, r, c) {
    const x = at(b, r, c); if (!x) return [];
    if (x.sp === "thunder") return [[r, c]];
    const min = b.min || 2;
    if (opts.crystal === "biggest") {
      if (isRock(x)) { const g = flood(b, r, c, x.k); return g.length >= min ? g : []; }
      if (x.sp === "crystal") { let best = []; for (let k = 0; k < b.kinds; k++) { const g = flood(b, r, c, k); if (g.length > best.length) best = g; } return best.length >= min ? best : []; }
      return [];
    }
    if (isRock(x)) { let g = flood(b, r, c, x.k); if (hasCrystal(b, g)) g = crystalJoin(b, g); return g.length >= min ? g : []; }
    if (x.sp === "crystal") { const g = crystalJoin(b, [[r, c]]); return g.some(([rr, cc]) => isRock(b.g[rr][cc])) && g.length >= min ? g : []; }
    return [];
  }
  function hasMove(b) {
    for (let r = 0; r < b.R; r++) for (let c = 0; c < b.C; c++) { const x = b.g[r][c]; if (!x) continue; if (x.sp === "thunder") return true; if ((isRock(x) || x.sp === "crystal") && groupAt(b, r, c).length) return true; }
    return false;
  }
  const left = (b) => b.g.flat().filter((x) => x && x.sp !== "fossil").length;
  const fossilsLeft = (b) => b.g.flat().filter((x) => x && x.sp === "fossil").map((x) => x.piece);
  // the end-of-layer bonus, by blocks left (Destructo's recipe)
  const bonus = (n) => (n === 0 ? 500 : n <= 4 ? 250 : n <= 9 ? 100 : n <= 15 ? 50 : 0);
  // opts.curve "big" (the test version, ?juice=1): a steeper curve, so big groups pay off much more
  const points = (n) => (opts.curve === "big" ? 10 * (n - 1) * (n - 1) : n * (n - 1) * 5);

  // blocks fall; fossils on the bottom row are freed; repeat; then empty columns close up to the left
  function settle(b, steps, freed) {
    for (let guard = 0; guard < 20; guard++) {
      const moves = [];
      for (let c = 0; c < b.C; c++) {
        let w = b.R - 1;
        for (let r = b.R - 1; r >= 0; r--) { const x = b.g[r][c]; if (!x) continue; if (w !== r) { b.g[w][c] = x; b.g[r][c] = null; moves.push({ id: x.id, r: w, c }); } w--; }
      }
      if (moves.length) steps.push({ kind: "fall", moves });
      const out = [];
      for (let c = 0; c < b.C; c++) { const x = b.g[b.R - 1][c]; if (x && x.sp === "fossil") { out.push({ id: x.id, r: b.R - 1, c, piece: x.piece }); freed.push(x.piece); b.g[b.R - 1][c] = null; } }
      if (!out.length) break;
      steps.push({ kind: "free", cells: out });
    }
    const cols = []; for (let c = 0; c < b.C; c++) if (b.g.some((row) => row[c])) cols.push(c);
    if (cols.length < b.C && cols.some((c, i) => c !== i)) {
      const moves = [], ng = b.g.map(() => new Array(b.C).fill(null));
      cols.forEach((c, i) => { for (let r = 0; r < b.R; r++) { const x = b.g[r][c]; ng[r][i] = x; if (x && i !== c) moves.push({ id: x.id, r, c: i }); } });
      b.g = ng; steps.push({ kind: "shift", moves });
    }
  }

  // a tap crumbles its group (wave 0). Specials caught in a crumble go off one after another as a chain reaction, each
  // its own wave: a thunder stone breaks the 8 round it, a fault line crumbles every block of its rock, a gold seam
  // makes its wave worth 3 times, a rockfall brings a new row. Falling rock never matches by itself (Destructo's rule).
  function tap(b, r, c, rnd) {
    const x = at(b, r, c); if (!x) return null;
    const grp = groupAt(b, r, c); if (!grp.length) return null;
    const steps = [], freed = [], specials = [];
    let pts = 0, size = 0, queue = [], wave = null, gold = false;
    b._fall = false;
    const kill = (rr, cc) => {
      const y = b.g[rr][cc]; if (!y || y.sp === "fossil") return;
      wave.set(y.id, { r: rr, c: cc, id: y.id, k: y.k, sp: y.sp }); b.g[rr][cc] = null;
      if (y.sp === "thunder") queue.push({ sp: "thunder", r: rr, c: cc });
      else if (y.sp === "fault") queue.push({ sp: "fault", k: y.k, r: rr, c: cc });
      else if (y.sp === "gold") gold = true;
      else if (y.sp === "fall") b._fall = true;
    };
    const blast = (rr, cc) => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) { const y = at(b, rr + dr, cc + dc); if (y) { if (y.sp === "thunder" && !specials.includes("thunder2")) specials.push("thunder2"); kill(rr + dr, cc + dc); } } };
    // wave 0: the tap itself
    wave = new Map();
    if (x.sp === "thunder") {
      specials.push("thunder");
      kill(r, c); queue = []; blast(r, c);
    } else {
      const cells = grp.map(([rr, cc]) => b.g[rr][cc]);
      if (cells.some((y) => y.sp === "set")) specials.push("setclear");
      if (cells.some((y) => y.sp === "crystal")) specials.push("crystal");
      grp.forEach(([rr, cc]) => kill(rr, cc));
    }
    const w0 = wave.size;
    pts += points(x.sp === "thunder" ? w0 : grp.length) * (gold ? 3 : 1);
    if (gold) specials.push("gold"); if (b._fall) specials.push("fall");
    if (queue.some((q) => q.sp === "fault")) specials.push("fault");
    steps.push({ kind: "crumble", wave: 0, cells: [...wave.values()] }); size += wave.size;
    // the chain reaction
    let n = 0;
    while (queue.length && n < 12) {
      n++;
      const go = queue; queue = []; wave = new Map(); gold = false;
      go.forEach((q) => { if (q.sp === "thunder") { if (!specials.includes("thunder")) specials.push("thunder"); blast(q.r, q.c); } else { if (!specials.includes("fault")) specials.push("fault"); for (let rr = 0; rr < b.R; rr++) for (let cc = 0; cc < b.C; cc++) { const y = b.g[rr][cc]; if (y && y.k === q.k) kill(rr, cc); } } });
      if (gold && !specials.includes("gold")) specials.push("gold");
      if (b._fall && !specials.includes("fall")) specials.push("fall");
      if (!wave.size) continue;
      pts += points(wave.size) * (gold ? 3 : 1);
      steps.push({ kind: "crumble", wave: n, from: go.map((q) => ({ sp: q.sp, r: q.r, c: q.c })), cells: [...wave.values()] }); size += wave.size;
    }
    const chain = steps.length;
    // setting stones count down; at 0 they set into ironstone
    const ticked = [], set = [];
    for (let rr = 0; rr < b.R; rr++) for (let cc = 0; cc < b.C; cc++) { const y = b.g[rr][cc]; if (y && y.sp === "set") { y.n--; ticked.push(y.id); if (y.n <= 0) { y.sp = "iron"; y.k = -1; set.push({ id: y.id, r: rr, c: cc }); } } }
    if (ticked.length) steps.push({ kind: "tick", ids: ticked });
    if (set.length) { steps.push({ kind: "set", cells: set }); specials.push("set"); }
    settle(b, steps, freed);
    // a rockfall: a fresh row tumbles in at the top of every column with room, in rocks still on the board
    if (b._fall) {
      b._fall = false;
      const have = [...new Set(b.g.flat().filter(isRock).map((y) => y.k))], ks = have.length ? have : [0, 1];
      const add = [], R0 = rnd || Math.random;
      for (let cc = 0; cc < b.C; cc++) {
        if (b.g[0][cc]) continue;
        let rr = b.R - 1; while (rr > 0 && b.g[rr][cc]) rr--;
        if (b.g[rr][cc]) continue;
        const y = cell({ k: ks[Math.floor(R0() * ks.length)] }); b.g[rr][cc] = y; add.push({ r: rr, c: cc, cell: y });
      }
      if (add.length) steps.push({ kind: "add", cells: add });
    }
    b.score += pts;
    return { steps, points: pts, freed, specials, size, chain };
  }

  // ---------- the test version's endless dig (?juice=1) ----------
  // rise: a fresh row of rock comes up at the bottom and pushes the cliff up one row (you are digging down). If any
  // column is already full to the top, the cliff caves in instead ({ over: true }, nothing moves). The new row leans
  // on its neighbours and the rock above (so it makes groups), and may hold one special from the difficulty's pool.
  function rise(b, rnd, o) {
    const R0 = rnd || Math.random, sp = (o && o.special) || 0;
    for (let c = 0; c < b.C; c++) if (b.g[0][c]) return { over: true, moves: [], add: [] };
    const moves = [];
    for (let r = 0; r < b.R - 1; r++) for (let c = 0; c < b.C; c++) { const x = b.g[r + 1][c]; b.g[r][c] = x; if (x) moves.push({ id: x.id, r, c }); }
    const row = [];
    for (let c = 0; c < b.C; c++) {
      let k = Math.floor(R0() * b.kinds); const p = R0(), up = b.g[b.R - 2][c];
      if (c > 0 && p < 0.22) k = row[c - 1].k; else if (p < 0.36 && isRock(up)) k = up.k;
      row.push(cell({ k }));
    }
    if (R0() < sp) {
      const pool = SPECIALS[b.diff] || SPECIALS.medium, s = pool[Math.floor(R0() * pool.length)], c = Math.floor(R0() * b.C);
      if (s === "crystal" || s === "thunder") row[c] = cell({ sp: s }); else { row[c].sp = s; if (s === "set") row[c].n = SET_TAPS[b.diff] || 10; }
    }
    const add = row.map((x, c) => { b.g[b.R - 1][c] = x; return { r: b.R - 1, c, cell: x }; });
    return { over: false, moves, add };
  }
  // drop: a fossil comes in from the top and lands on a column with rock under it (never one already holding a fossil,
  // never so high it touches the top). Dig the rock out from under it, as ever, to free it. null: no room just now.
  function drop(b, piece, rnd) {
    const R0 = rnd || Math.random, ok = [];
    for (let c = 0; c < b.C; c++) {
      let n = 0, fos = false; for (let r = 0; r < b.R; r++) { const x = b.g[r][c]; if (x) { n++; if (x.sp === "fossil") fos = true; } }
      if (n >= 2 && n <= b.R - 3 && !fos) ok.push([b.R - 1 - n, c]);
    }
    if (!ok.length) return null;
    const [r, c] = ok[Math.floor(R0() * ok.length)], x = cell({ sp: "fossil", piece });
    b.g[r][c] = x; return { r, c, cell: x };
  }
  // the tallest column, in rows (for the test version's "near the top" warning)
  const height = (b) => { let h = 0; for (let c = 0; c < b.C; c++) for (let r = 0; r < b.R; r++) if (b.g[r][c]) { h = Math.max(h, b.R - r); break; } return h; };

  const clone = (b) => JSON.parse(JSON.stringify(b));
  const restore = (o) => { const b = clone(o); let m = 0; b.g.flat().forEach((x) => { if (x && x.id > m) m = x.id; }); if (m >= nid) nid = m + 1; return b; };
  return { make, groupAt, tap, hasMove, left, fossilsLeft, bonus, points, clone, restore, isRock, opts, rise, drop, height };
})();
