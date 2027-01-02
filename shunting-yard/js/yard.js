/* Shunting Yard: the puzzle itself, no drawing. Shared by the game (js/app.js) and the checker (tools/check.html).
 *
 * The yard: Baba's engine waits on the main line. Its train is a row of freight cars coupled behind it, listed from
 * the engine outwards. Each siding is a dead end with room for a few cars, listed from its open end (the mouth)
 * inwards to the buffer stop. One trip into a siding is one move: the engine pushes its train in until it touches
 * the cars already there, then pulls out with any number of the cars, counted from the engine. So a trip either
 * leaves the last few cars of the train in the siding, or picks up the first few cars at the siding's mouth.
 * Cars keep their order (the train read from the engine and a siding read from its mouth line up end to end).
 * On a turntable siding, one more move: turn it, so the cars on it face the other way (their order flips).
 *
 * Goal: the train holds every car, in the order on the station board. Each car's number is its place on the board
 * (0 rides right behind the engine), so one breadth-first search from the finished train, per yard layout, gives the
 * fewest moves from every arrangement at once. That gives par, the Hint and the proof that a puzzle can be done.
 * A puzzle is a random arrangement (engine alone, cars in the sidings) whose fewest moves is in the layout's range;
 * a turntable puzzle must need its turntable (without it, it takes more moves).
 */
(function (root) {
  "use strict";

  // seeded random numbers (mulberry32), so a seed always makes the same puzzle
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

  // The freight cars (art.js draws them): six colours, each with its own shape mark, so none is told apart by colour alone.
  const CARS = ["red", "blue", "yellow", "green", "orange", "purple"];

  // The yards. caps: room in each siding, top to bottom; tt: the turntable siding (or -1); par: the fewest-moves range.
  const LAYOUTS = {
    "easy-small": { cars: 4, caps: [3, 2], tt: -1, par: [5, 8] },
    "easy-large": { cars: 5, caps: [3, 3], tt: -1, par: [6, 9] },
    "medium-small": { cars: 5, caps: [3, 3, 2], tt: -1, par: [7, 9] },
    "medium-large": { cars: 6, caps: [3, 3, 3], tt: -1, par: [8, 10] },
    "hard-small": { cars: 6, caps: [3, 2, 2], tt: -1, par: [9, 11] },
    "hard-large": { cars: 6, caps: [3, 3, 2], tt: 2, par: [8, 10] },
  };
  const SIZES = ["small", "large"], DIFFS = ["easy", "medium", "hard"];
  const layoutOf = (size, diff) => LAYOUTS[`${diff}-${size}`];

  // ---------- states ----------
  // A state is [train, siding 1, siding 2, ...], each an array of car numbers. Its key: "012|3|45|".
  const key = (st) => st.map((a) => a.join("")).join("|");
  const unkey = (k) => k.split("|").map((p) => (p ? p.split("").map(Number) : []));
  const goalOf = (L) => [[...Array(L.cars).keys()], ...L.caps.map(() => [])];

  // every move from a state: { s, j } = a trip into siding s leaving the train j cars long; { s, turn: true } = turn it
  function moves(st, L, tt = L.tt) {
    const out = [], T = st[0];
    L.caps.forEach((cap, i) => {
      const S = st[i + 1], n = T.length + S.length;
      for (let j = Math.max(0, n - cap); j <= n; j++) if (j !== T.length) out.push({ s: i, j });
      if (i === tt && S.length >= 2) out.push({ s: i, turn: true });
    });
    return out;
  }
  function apply(st, m) {
    const out = st.slice(), S = st[m.s + 1];
    if (m.turn) { out[m.s + 1] = S.slice().reverse(); return out; }
    const C = st[0].concat(S);
    out[0] = C.slice(0, m.j); out[m.s + 1] = C.slice(m.j);
    return out;
  }
  // what a trip does, in words the game uses: drop n cars, or pick up n cars
  const kind = (st, m) => (m.turn ? { turn: true, n: st[m.s + 1].length } : m.j < st[0].length ? { drop: true, n: st[0].length - m.j } : { pick: true, n: m.j - st[0].length });

  // ---------- the fewest moves from every arrangement (one search per layout, kept) ----------
  const tables = {};
  function table(id, tt) {
    const L = LAYOUTS[id], tk = id + (tt === undefined ? "" : "/" + tt);
    if (tables[tk]) return tables[tk];
    const g = goalOf(L), d = new Map([[key(g), 0]]);
    let front = [g], k = 0;
    while (front.length) {
      const next = [];
      k++;
      for (const st of front) for (const m of moves(st, L, tt === undefined ? L.tt : tt)) {
        const n = apply(st, m), nk = key(n);
        if (!d.has(nk)) { d.set(nk, k); next.push(n); }
      }
      front = next;
    }
    return (tables[tk] = d);
  }
  const solved = (st) => st[0].every((c, i) => c === i) && st.slice(1).every((s) => !s.length) && st[0].length > 0;
  function fewest(p, st) { const d = table(p.lay).get(key(st)); return d === undefined ? -1 : d; }
  // the moves that lead one step nearer the finished train (the Hint), best first: pick-ups and drops before turns
  function bestMoves(p, st) {
    const L = LAYOUTS[p.lay], d = table(p.lay), here = d.get(key(st));
    if (!here) return [];
    return moves(st, L).filter((m) => d.get(key(apply(st, m))) === here - 1);
  }
  function solution(p, st) {
    const out = []; let cur = st;
    for (let guard = 0; guard < 99 && !solved(cur); guard++) { const b = bestMoves(p, cur); if (!b.length) return null; out.push(b[0]); cur = apply(cur, b[0]); }
    return out;
  }

  // ---------- making a puzzle ----------
  const pools = {};
  // every starting arrangement for a layout: the engine alone, the cars in the sidings, fewest moves in range; at least two
  // sidings with cars in them; a turntable yard's puzzle must need the turntable
  function pool(id) {
    if (pools[id]) return pools[id];
    const L = LAYOUTS[id], d = table(id), plain = L.tt >= 0 ? table(id, -1) : null, out = [];
    for (const [k, v] of d) {
      if (v < L.par[0] || v > L.par[1]) continue;
      const st = unkey(k);
      if (st[0].length || st.slice(1).filter((s) => s.length).length < 2) continue;
      if (plain && !(plain.get(k) > v)) continue;
      // no freebie: car 0 isn't waiting at a siding's mouth with car 1 right behind it
      if (st.slice(1).some((s) => s[0] === 0 && s[1] === 1)) continue;
      out.push(k);
    }
    out.sort();
    return (pools[id] = out);
  }
  // last: the cars of the yard played just before (if any). The colours that sat out of it all ride in this one, so no
  // colour misses two yards in a row (Jaime, 2027-01-02)
  function generate(size, diff, seed, last) {
    const id = `${diff}-${size}`, L = LAYOUTS[id], r = rng(seed), list = pool(id);
    if (!list.length) throw new Error("no puzzles for " + id);
    const st = unkey(list[Math.floor(r() * list.length)]);
    // which colours ride where: a random few of the six, in a random order
    const cols = CARS.map((c, i) => i);
    for (let i = cols.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [cols[i], cols[k]] = [cols[k], cols[i]]; }
    if (Array.isArray(last) && last.length === L.cars && L.cars < cols.length) {
      cols.sort((a, b) => last.includes(a) - last.includes(b));   // the ones that sat out come first (a steady sort, so still shuffled)
      cols.length = L.cars;
      for (let i = cols.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [cols[i], cols[k]] = [cols[k], cols[i]]; }
    }
    return { lay: id, cars: cols.slice(0, L.cars), start: st, best: table(id).get(key(st)), seed: seed >>> 0 };
  }

  // ---------- checks for saved games ----------
  function validState(st, L) {
    if (!Array.isArray(st) || st.length !== L.caps.length + 1) return false;
    const seen = [];
    for (let i = 0; i < st.length; i++) {
      const a = st[i];
      if (!Array.isArray(a) || (i > 0 && a.length > L.caps[i - 1])) return false;
      for (const c of a) { if (!Number.isInteger(c) || c < 0 || c >= L.cars || seen[c]) return false; seen[c] = true; }
    }
    return seen.filter(Boolean).length === L.cars;
  }
  function valid(p) {
    const L = p && LAYOUTS[p.lay];
    if (!L || !Array.isArray(p.cars) || p.cars.length !== L.cars || new Set(p.cars).size !== L.cars) return false;
    if (!p.cars.every((c) => Number.isInteger(c) && c >= 0 && c < CARS.length)) return false;
    if (!validState(p.start, L) || p.start[0].length) return false;
    return Number.isInteger(p.best) && fewest(p, p.start) === p.best;
  }
  function validMove(st, L, m) {
    if (!m || typeof m !== "object" || !Number.isInteger(m.s) || m.s < 0 || m.s >= L.caps.length) return false;
    return moves(st, L).some((x) => x.s === m.s && (m.turn ? x.turn : !x.turn && x.j === m.j));
  }

  const Yard = { rng, CARS, LAYOUTS, SIZES, DIFFS, layoutOf, key, unkey, goalOf, moves, apply, kind, table, solved, fewest, bestMoves, solution, pool, generate, valid, validState, validMove };
  root.Yard = Yard;
})(typeof window !== "undefined" ? window : globalThis);
