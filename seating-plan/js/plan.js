/* Seating Plan: the tables, the wishes, the puzzle maker and the solver. No drawing here (art.js) and no page code
 * (app.js), so tools/check.html can prove the puzzles on its own.
 *
 * A table plan is a list of seats. Each seat has a plate (x, y) in board units (390 x 440), the way it faces out
 * (ox, oy: the chair is on that side) and the table it belongs to. Around each table the seats sit on "sides" in
 * order; next to = side by side around the same table, and round a corner counts, but a side with no chair breaks
 * the ring (the two corner seats of a bare table end face each other, they are not next to each other).
 *
 * Wishes (every one is true in the answer, and together they allow exactly one seating):
 *   next a b     a sits next to b          apart a b   a does not sit next to b
 *   across a b   a sits right across from b           same a b    a and b at the same table (two tables)
 *   window a     a sits by the window                 door a      a sits by the kitchen door
 *   end a        a sits at an end
 * The room has the kitchen door on the left of the wall and the window on the right, so no table is the same turned
 * round or mirrored: without them a long table read the same both ways and no puzzle could have only one answer. */
(function (root) {
  "use strict";
  const W = 390, H = 440, CX = 195, CY = 214;

  // the whole cast, from the Dress-Up Closet (ids and names as in dress-up/js/closet.js); visit.js draws them
  const CAST = [
    ["tumble", "Tumble"], ["capy", "Capy"], ["baba", "Baba"], ["skunky", "Skunky"], ["leelee", "Leelee"], ["jingles", "Jingles"],
    ["daisy", "Daisy"], ["mabel", "Mabel"], ["snowball", "Pudding"], ["hazel", "Hazel"], ["lion", "Lion"], ["pepper", "Pepper"],
    ["lenteja", "Lenteja"], ["pip", "Pip"], ["luigi", "Luigi"], ["cheese", "Cheese"], ["snowpig", "Snowball"], ["blueberry", "Blueberry"],
    ["gator", "Pickle"], ["camel", "Camel"], ["typhoon", "Typhoon"], ["rosie", "Rosie"],
  ];
  const NAME = Object.fromEntries(CAST);

  const SHAPES = ["long", "round", "corner", "two"];
  const SHAPE_NAME = { long: "Long table", round: "Round table", corner: "Corner table", two: "Two tables" };
  const DIFFS = ["easy", "medium", "hard"];
  // how many friends come to dinner (Two tables starts at Medium)
  const SIZES = {
    long: { easy: [4, 5], medium: [6], hard: [7, 8] },
    round: { easy: [4, 5], medium: [6], hard: [7, 8] },
    corner: { easy: [6], medium: [7], hard: [8] },
    two: { easy: null, medium: [6], hard: [7, 8] },
  };
  const MAX_WISHES = 8;

  function rngOf(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- the tables ---------- */
  // INSET: plate centre from the table edge. Each builder returns { tables, seats, across, door, window, end, stands, candles }
  const INSET = 25, SP = 58;
  function seat(x, y, ox, oy, table) { return { x, y, ox, oy, table }; }

  // a long table: k seats along the top and the bottom, and a seat at the left end, the right end, both or neither.
  // opt (0/1) picks which end gets the one seat for 5 or 7 friends.
  function longPlan(n, opt) {
    const k = n <= 6 ? 2 : 3, e = n - 2 * k;   // 4: 2+2, 5: 2+2+1, 6: 2+2+2, 7: 3+3+1, 8: 3+3+2
    const endL = e === 2 || (e === 1 && opt === 0), endR = e === 2 || (e === 1 && opt === 1);
    const half = ((k - 1) / 2) * SP, hh = 80;   // table half-depth: room for two rows of cards and the candles between
    const hl = half + (endL ? 82 : 46), hr = half + (endR ? 82 : 46);
    const x0 = CX - (hl + hr) / 2 + 0, left = x0, right = x0 + hl + hr, mid = x0 + hl, top = CY - hh, bot = CY + hh;
    const seats = [], sides = [[], [], [], []];
    for (let i = 0; i < k; i++) { sides[0].push(seats.length); seats.push(seat(mid + (i - (k - 1) / 2) * SP, top + INSET, 0, -1, 0)); }
    if (endR) { sides[1].push(seats.length); seats.push(seat(right - INSET, CY, 1, 0, 0)); }
    for (let i = k - 1; i >= 0; i--) { sides[2].push(seats.length); seats.push(seat(mid + (i - (k - 1) / 2) * SP, bot - INSET, 0, 1, 0)); }
    if (endL) { sides[3].push(seats.length); seats.push(seat(left + INSET, CY, -1, 0, 0)); }
    const across = [];
    for (let i = 0; i < k; i++) across.push([sides[0][i], sides[2][k - 1 - i]]);
    if (endL && endR) across.push([sides[1][0], sides[3][0]]);
    const tops = sides[0];
    return {
      tables: [{ kind: "rect", x: left, y: top, w: right - left, h: bot - top, sides }],
      seats, across, door: [tops[0]], window: [tops[k - 1]], end: [].concat(sides[1], sides[3]),
      stands: [{ x: mid, y: CY, r: 19 }],
      candles: [[mid - (k === 3 ? 58 : 42), CY + 4], [mid + (k === 3 ? 58 : 42), CY + 4]],
      doorX: tops.length ? seats[tops[0]].x : mid - 40, windowX: seats[tops[k - 1]].x,
    };
  }

  // a round table: the seats evenly round it, two of them at the top (the kitchen door is over the left one,
  // the window over the right one)
  function roundPlan(n) {
    const TR = { 4: 84, 5: 90, 6: 96, 7: 102, 8: 108 }[n], ring = TR - INSET - 3;
    const seats = [], ring0 = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / n, c = Math.cos(a), s = Math.sin(a);
      ring0.push(seats.length); seats.push(seat(CX + ring * c, CY + ring * s, c, s, 0));
    }
    const across = [];
    if (n % 2 === 0) for (let i = 0; i < n / 2; i++) across.push([i, i + n / 2]);
    // seat 0 is just right of the top, seat n-1 just left of it
    const even = n % 2 === 0;
    return {
      tables: [{ kind: "round", x: CX, y: CY, r: TR, sides: [ring0], ring: true }],
      seats, across, door: [n - 1], window: [0], end: [],
      stands: [{ x: CX, y: CY, r: 19 }],
      candles: even ? [[CX, CY - 40], [CX, CY + 48]] : [[CX - 30, CY + 6], [CX + 30, CY + 6]],
      doorX: seats[n - 1].x, windowX: seats[0].x,
    };
  }

  // a corner (L-shaped) table: a corner square at the top left, an arm of h cells going right and an arm of v cells
  // going down, each with or without a seat at its far end. The corner square has no seats: the pie stand and the
  // candles sit there. The window is over the top arm.
  const CORNER_OPTS = { 6: [[2, 1, 0, 0], [1, 2, 0, 0], [1, 1, 1, 1]], 7: [[2, 1, 1, 0], [2, 1, 0, 1], [1, 2, 1, 0]], 8: [[2, 2, 0, 0], [2, 1, 1, 1]] };
  function cornerPlan(n, opt) {
    const list = CORNER_OPTS[n], [h, v, eh, ev] = list[opt % list.length];
    // the down arm's end seat sits a little further out (54) so its card stays clear of the side card above it
    const A = 110, armH = h * SP + 16 + (eh ? 44 : 0), armV = v * SP + 6 + (ev ? 54 : 0);
    const w = A + armH, ht = A + armV, X0 = Math.round(CX - w / 2), Y0 = Math.round(CY - ht / 2) - (ev ? 5 : 0);   // with an end chair below, up a little so it clears the sideboard
    const seats = [], sides = [[], [], [], [], [], [], [], []];   // corner top, arm top, arm end, arm bottom, down-arm right, down-arm end, down-arm left, corner left
    const cellX = (j) => X0 + A + SP / 2 + 16 + j * SP, cellY = (j) => Y0 + A + SP / 2 + 6 + j * SP;   // a little clear of the inner corner
    for (let j = 0; j < h; j++) { sides[1].push(seats.length); seats.push(seat(cellX(j), Y0 + INSET, 0, -1, 0)); }
    if (eh) { sides[2].push(seats.length); seats.push(seat(X0 + w - INSET, Y0 + A / 2, 1, 0, 0)); }
    for (let j = h - 1; j >= 0; j--) { sides[3].push(seats.length); seats.push(seat(cellX(j), Y0 + A - INSET, 0, 1, 0)); }
    for (let j = 0; j < v; j++) { sides[4].push(seats.length); seats.push(seat(X0 + A - INSET, cellY(j), 1, 0, 0)); }
    if (ev) { sides[5].push(seats.length); seats.push(seat(X0 + A / 2, Y0 + ht - INSET, 0, 1, 0)); }
    for (let j = v - 1; j >= 0; j--) { sides[6].push(seats.length); seats.push(seat(X0 + INSET, cellY(j), -1, 0, 0)); }
    const across = [];
    for (let j = 0; j < h; j++) across.push([sides[1][j], sides[3][h - 1 - j]]);
    for (let j = 0; j < v; j++) across.push([sides[4][j], sides[6][v - 1 - j]]);
    const cx = X0 + A / 2, cy = Y0 + A / 2;
    return {
      tables: [{ kind: "L", x: X0, y: Y0, w, h: ht, A, sides }],
      seats, across, door: [], window: sides[1].slice(), end: [].concat(sides[2], sides[5]),
      stands: [{ x: cx, y: cy + 2, r: 19 }],
      candles: [[cx - 30, cy - 18], [cx + 30, cy + 22]],
      doorX: X0 + 8, windowX: (seats[sides[1][0]].x + seats[sides[1][h - 1]].x) / 2,
    };
  }

  // two small square tables side by side: up to four seats each (top, right, bottom, left). The kitchen door is over
  // the left table, the window over the right one, and the two outer seats are the ends of the row.
  function twoPlan(n) {
    const sizes = n === 6 ? [3, 3] : n === 7 ? [3, 4] : [4, 4];
    const half = 64, inset = 21, seats = [], tables = [], across = [], door = [], windowS = [], end = [], stands = [], candles = [];
    sizes.forEach((m, t) => {
      // pushed out to the sides as far as the outer chairs allow and set on a strong slant (the left one further
      // back), so the two inner chairs sit well apart and never read as back to back
      const room = m === 3 ? 80 : 104, cx = t === 0 ? room : W - room, cy = CY + (t === 0 ? -36 : 38);
      // a three-seat table has no chair on its outer side
      const drop = m === 3 ? (t === 0 ? 3 : 1) : -1;
      const sides = [[], [], [], []], at = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      at.forEach(([ox, oy], k) => {
        if (k === drop) return;
        sides[k].push(seats.length);
        seats.push(Object.assign(seat(cx + ox * (half - inset), cy + oy * (half - inset), ox, oy, t), { inset }));
      });
      tables.push({ kind: "square", x: cx - half, y: cy - half, w: half * 2, h: half * 2, sides, cx, cy });
      if (sides[0].length && sides[2].length) across.push([sides[0][0], sides[2][0]]);
      if (sides[1].length && sides[3].length) across.push([sides[1][0], sides[3][0]]);
      (t === 0 ? door : windowS).push(sides[0][0]);
      const outer = t === 0 ? sides[3] : sides[1];
      if (outer.length) end.push(outer[0]);
      stands.push({ x: cx, y: cy, r: 15 });
      candles.push([cx + (t === 0 ? -1 : 1) * 40, cy + 44]);
    });
    return { tables, seats, across, door, window: windowS, end, stands, candles,
      doorX: seats[door[0]].x, windowX: seats[windowS[0]].x };
  }

  const PLAN_OPTS = { long: (n) => (n % 2 ? 2 : 1), round: () => 1, corner: (n) => CORNER_OPTS[n].length, two: () => 1 };
  // the plan, with every relation worked out: adj[a][b], acr[a][b], and flags per seat
  function plan(shape, n, opt) {
    const P = shape === "long" ? longPlan(n, opt) : shape === "round" ? roundPlan(n) : shape === "corner" ? cornerPlan(n, opt) : twoPlan(n);
    const m = P.seats.length, grid = () => [...Array(m)].map(() => new Array(m).fill(false));
    const adj = grid(), acr = grid();
    const link = (a, b) => { adj[a][b] = adj[b][a] = true; };
    for (const t of P.tables) {
      const S = t.sides, L = S.length;
      if (t.ring) { const r = S[0]; for (let i = 0; i < r.length; i++) link(r[i], r[(i + 1) % r.length]); continue; }
      for (let i = 0; i < L; i++) {
        const s = S[i];
        for (let j = 0; j + 1 < s.length; j++) link(s[j], s[j + 1]);
        const nx = S[(i + 1) % L];   // round the corner to the next side, unless one of the two is bare
        if (s.length && nx.length && s[s.length - 1] !== nx[0]) link(s[s.length - 1], nx[0]);
      }
    }
    for (const [a, b] of P.across) acr[a][b] = acr[b][a] = true;
    const flag = (list) => { const f = new Array(m).fill(false); list.forEach((i) => { f[i] = true; }); return f; };
    return Object.assign(P, { cardOut: shape === "two" ? 9 : 5, shape, n: m, opt, W, H, adj, acr, isDoor: flag(P.door), isWindow: flag(P.window), isEnd: flag(P.end) });
  }

  /* ---------- wishes ---------- */
  const PAIR = { next: 1, apart: 1, across: 1, same: 1 };
  const WISH_WORDS = { next: "Next to", apart: "Not next to", across: "Across from", same: "Same table as", window: "By the window", door: "By the door", end: "At an end" };
  // is wish w true with friend f in seat pos[f]? (every friend in it must be seated)
  function holds(P, w, pos) {
    const a = pos[w.a], b = PAIR[w.t] ? pos[w.b] : 0;
    switch (w.t) {
      case "next": return P.adj[a][b];
      case "apart": return !P.adj[a][b];
      case "across": return P.acr[a][b];
      case "same": return P.seats[a].table === P.seats[b].table;
      case "window": return P.isWindow[a];
      case "door": return P.isDoor[a];
      case "end": return P.isEnd[a];
    }
    return false;
  }
  const friendsOf = (w) => (PAIR[w.t] ? [w.a, w.b] : [w.a]);

  // count the seatings that make every wish true (stops at limit); returns { count, pos }
  function solve(P, wishes, limit = 2, fixed = null) {
    const n = P.n;
    const by = [...Array(n)].map(() => []);
    wishes.forEach((w) => friendsOf(w).forEach((f) => by[f].push(w)));
    // seat the friends with the most wishes first, each next one linked to someone already seated where possible
    const order = [], used = new Array(n).fill(false);
    while (order.length < n) {
      let best = -1, score = -1;
      for (let f = 0; f < n; f++) {
        if (used[f]) continue;
        let s = by[f].length * 2;
        for (const w of by[f]) if (friendsOf(w).some((g) => g !== f && used[g])) s += 5;
        if (s > score) { score = s; best = f; }
      }
      used[best] = true; order.push(best);
    }
    const placed = new Array(n).fill(false), pos = new Array(n).fill(-1), taken = new Array(n).fill(false);
    let count = 0, found = null;
    (function go(k) {
      if (count >= limit) return;
      if (k === n) { count++; if (!found) found = pos.slice(); return; }
      const f = order[k];
      for (let s = 0; s < n; s++) {
        if (taken[s]) continue;
        if (fixed && fixed[f] >= 0 && fixed[f] !== s) continue;
        pos[f] = s; let ok = true;
        for (const w of by[f]) {
          if (friendsOf(w).some((g) => g !== f && !placed[g])) continue;
          if (!holds(P, w, pos)) { ok = false; break; }
        }
        if (!ok) continue;
        taken[s] = true; placed[f] = true;
        go(k + 1);
        taken[s] = false; placed[f] = false;
        if (count >= limit) break;
      }
      pos[f] = -1;
    })(0);
    return { count, pos: found };
  }

  /* ---------- logic only, no guessing (2026-12-31) ---------- */
  // Works a dinner out the way a person does, never guessing. Each friend keeps the seats they could still have:
  // a place wish (window, door, end) keeps only those seats; a pair wish keeps a seat for one friend only while the
  // other friend still has a seat that makes it true; a friend with one seat left takes it, and a seat only one
  // friend can still have goes to them; two friends who can only share the same two seats keep everyone else out.
  // A dinner is only handed out when this finishes it, so there is always a sure next card (and one answer).
  // `fixed[f]` (seat or -1) are cards already down; `passes` stops early (for the hint). Returns { ok, cand }.
  function logic(P, wishes, fixed = null, passes = Infinity) {
    const n = P.n, FULL = (1 << n) - 1, cand = new Array(n).fill(FULL);
    if (fixed) fixed.forEach((s, f) => { if (s >= 0) cand[f] = 1 << s; });
    const one = (m) => m && !(m & (m - 1));
    const pop = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
    const pos = new Array(n).fill(-1);
    for (let changed = true, pass = 0; changed && pass < passes; pass++) {
      changed = false;
      for (const w of wishes) {
        const fs = friendsOf(w);
        if (fs.length === 1) {
          const f = fs[0];
          let keep = 0;
          for (let s = 0; s < n; s++) if ((cand[f] >> s) & 1) { pos[f] = s; if (holds(P, w, pos)) keep |= 1 << s; }
          pos[f] = -1;
          if (keep !== cand[f]) { cand[f] = keep; changed = true; }
          continue;
        }
        const [a, b] = fs;
        let ka = 0, kb = 0;
        for (let s = 0; s < n; s++) if ((cand[a] >> s) & 1) for (let t = 0; t < n; t++) if (t !== s && (cand[b] >> t) & 1) {
          pos[a] = s; pos[b] = t;
          if (holds(P, w, pos)) { ka |= 1 << s; kb |= 1 << t; }
        }
        pos[a] = pos[b] = -1;
        if (ka !== cand[a]) { cand[a] = ka; changed = true; }
        if (kb !== cand[b]) { cand[b] = kb; changed = true; }
      }
      for (let f = 0; f < n; f++) if (one(cand[f])) for (let g = 0; g < n; g++) if (g !== f && cand[g] & cand[f]) { cand[g] &= ~cand[f]; changed = true; }
      for (let s = 0; s < n; s++) {
        let who = -1, cnt = 0;
        for (let f = 0; f < n; f++) if ((cand[f] >> s) & 1) { who = f; cnt++; }
        if (!cnt) return { ok: false, cand };
        if (cnt === 1 && cand[who] !== 1 << s) { cand[who] = 1 << s; changed = true; }
      }
      for (let a = 0; a < n; a++) if (pop(cand[a]) === 2) for (let b = a + 1; b < n; b++) if (cand[b] === cand[a])
        for (let g = 0; g < n; g++) if (g !== a && g !== b && cand[g] & cand[a]) { cand[g] &= ~cand[a]; changed = true; }
      if (cand.some((m) => !m)) return { ok: false, cand };
    }
    return { ok: cand.every(one), cand };
  }

  /* ---------- making a dinner ---------- */
  // how much each kind of wish is wanted at each difficulty (the maker draws them in a weighted order); keepers:
  // the order the maker tries to take wishes away again (the first kinds go first)
  const WANT = {
    easy: { window: 4, door: 4, end: 4, across: 3, next: 3, same: 2, apart: 0.6 },
    medium: { window: 2, door: 2, end: 2, across: 2.5, next: 3, same: 2.5, apart: 2 },
    hard: { window: 1.2, door: 1.2, end: 1.2, across: 2, next: 3, same: 3, apart: 3.2 },
  };
  const DROP_FIRST = { easy: ["apart", "same", "next", "across", "end", "door", "window"], medium: [], hard: ["window", "door", "end", "across"] };

  function make(shape, diff, seed) {
    const sizes = SIZES[shape] && SIZES[shape][diff];
    if (!sizes) throw new Error("no " + shape + " at " + diff);
    const r = rngOf(seed);
    for (let tries = 0; tries < 200; tries++) {
      const n = pick(r, sizes), opt = Math.floor(r() * PLAN_OPTS[shape](n)), P = plan(shape, n, opt);
      const ids = shuffle(r, CAST.map((c) => c[0])).slice(0, n);
      const sol = shuffle(r, [...Array(n).keys()]);   // sol[f] = the seat friend f sits in
      const cand = [];
      for (let a = 0; a < n; a++) {
        const s = sol[a];
        if (P.isWindow[s]) cand.push({ t: "window", a });
        if (P.isDoor[s]) cand.push({ t: "door", a });
        if (P.isEnd[s]) cand.push({ t: "end", a });
        for (let b = a + 1; b < n; b++) {
          const u = sol[b], [x, y] = r() < 0.5 ? [a, b] : [b, a];
          if (P.adj[s][u]) cand.push({ t: "next", a: x, b: y }); else cand.push({ t: "apart", a: x, b: y });
          if (P.acr[s][u]) cand.push({ t: "across", a: x, b: y });
          if (shape === "two" && P.seats[s].table === P.seats[u].table && !P.adj[s][u]) cand.push({ t: "same", a: x, b: y });
        }
      }
      const want = WANT[diff];
      cand.forEach((c) => { c.k = -Math.log(1 - r()) / (want[c.t] || 1); });
      cand.sort((p, q) => p.k - q.k);
      let wishes = [];
      for (const c of cand) {
        wishes.push(c);
        if (wishes.length >= 3 && logic(P, wishes).ok) break;
      }
      if (!logic(P, wishes).ok) continue;   // logic alone must seat everyone (no guessing), which also means one answer
      // take away every wish that isn't needed (the difficulty decides which kinds go first)
      const first = DROP_FIRST[diff];
      const rank = (w) => { const i = first.indexOf(w.t); return i < 0 ? first.length : i; };
      const tryOrder = shuffle(r, wishes).sort((p, q) => rank(p) - rank(q));
      for (const w of tryOrder) {
        const rest = wishes.filter((x) => x !== w);
        if (logic(P, rest).ok) wishes = rest;
      }
      if (wishes.length > MAX_WISHES) continue;
      if (diff === "hard" && !wishes.some((w) => w.t === "apart")) continue;   // Hard always has a "not next to"
      if (diff === "easy" && wishes.filter((w) => w.t === "apart").length > 1) continue;
      // each friend owns about the same number of wishes: a pair wish belongs to whichever of the two has fewer
      const owns = new Array(n).fill(0);
      wishes.forEach((w) => { if (!PAIR[w.t]) owns[w.a]++; });
      wishes.forEach((w) => {
        if (!PAIR[w.t]) return;
        if (owns[w.b] < owns[w.a] || (owns[w.b] === owns[w.a] && r() < 0.5)) { const t = w.a; w.a = w.b; w.b = t; }
        owns[w.a]++;
      });
      // the list reads in seat order of the owners' first appearance, by kind: places first, then pairs
      const KIND = { window: 0, door: 1, end: 2, across: 3, same: 4, next: 5, apart: 6 };
      wishes.sort((p, q) => KIND[p.t] - KIND[q.t] || p.a - q.a);
      return { v: 1, shape, diff, seed: seed >>> 0, n, opt, ids, sol, wishes: wishes.map((w) => (PAIR[w.t] ? { t: w.t, a: w.a, b: w.b } : { t: w.t, a: w.a })), tries };
    }
    throw new Error("could not make a dinner");
  }

  // a saved puzzle is sound: the right shape, every friend known, and still exactly one answer
  function valid(p) {
    try {
      if (!p || p.v !== 1 || !SHAPES.includes(p.shape) || !DIFFS.includes(p.diff)) return false;
      if (!Array.isArray(p.ids) || p.ids.length !== p.n || !p.ids.every((id) => NAME[id])) return false;
      if (!Array.isArray(p.sol) || p.sol.length !== p.n || !Array.isArray(p.wishes) || !p.wishes.length) return false;
      if (!(p.n >= 4 && p.n <= 8)) return false;
      const P = plan(p.shape, p.n, p.opt | 0);
      if (P.n !== p.n) return false;
      for (const w of p.wishes) {
        if (!WISH_WORDS[w.t] || !(w.a >= 0 && w.a < p.n) || (PAIR[w.t] && !(w.b >= 0 && w.b < p.n && w.b !== w.a))) return false;
      }
      const s = solve(P, p.wishes, 2);
      return s.count === 1 && s.pos.every((v, i) => v === p.sol[i]);
    } catch (e) { return false; }
  }

  // the state of every wish for a (partial) seating: seatOf[f] = seat or -1. "wait": someone in it isn't seated yet
  function wishStates(P, p, seatOf) {
    return p.wishes.map((w) => {
      if (friendsOf(w).some((f) => seatOf[f] < 0)) return "wait";
      return holds(P, w, seatOf) ? "ok" : "no";
    });
  }

  root.SEAT = { W, H, CAST, NAME, SHAPES, SHAPE_NAME, DIFFS, SIZES, MAX_WISHES, WISH_WORDS, PAIR, rngOf, plan, make, solve, logic, holds, valid, wishStates, friendsOf, PLAN_OPTS };
})(typeof self !== "undefined" ? self : this);
