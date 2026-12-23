// Ducks Ahoy!: the rules, with no pictures or pages in here (so they can be tested on their own).
// The board is N x N squares, numbered i = r * N + c. A toy is { id, len, look, r, c, v } (v: lies up and down).
// Toys never touch, not even at a corner. Every shot is answered only with "found something" or "nothing":
// nobody is told what they found, or when a toy is all found (Jaime: hits stay secret).
window.RULES = (() => {
  "use strict";
  const N = 8;
  // the fleet: one long boat, two middling boats, a little boat and two rubber duckies (14 toy squares in all)
  const FLEET = [
    { id: "b4", len: 4, look: 0 }, { id: "b3a", len: 3, look: 1 }, { id: "b3b", len: 3, look: 2 },
    { id: "b2", len: 2, look: 3 }, { id: "d1", len: 1, look: 0 }, { id: "d2", len: 1, look: 0 },
  ];
  const TOTAL = FLEET.reduce((s, t) => s + t.len, 0);
  const isDuck = (t) => t.len === 1;

  const cellsOf = (t) => { const out = []; for (let k = 0; k < t.len; k++) out.push((t.r + (t.v ? k : 0)) * N + t.c + (t.v ? 0 : k)); return out; };
  const inside = (t) => t.r >= 0 && t.c >= 0 && (t.v ? t.r + t.len : t.c + t.len) <= N && (t.v ? t.c : t.r) < N;
  // every square a toy covers, plus its ring of neighbours (no other toy may be there)
  function halo(t) {
    const s = new Set();
    for (const i of cellsOf(t)) { const r = Math.floor(i / N), c = i % N;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < N && cc < N) s.add(rr * N + cc); } }
    return s;
  }
  // can toy t sit where it says, among the others (t itself is skipped by id)?
  function fits(t, toys) {
    if (!inside(t)) return false;
    const mine = cellsOf(t);
    for (const o of toys) { if (o.id === t.id) continue; const h = halo(o); if (mine.some((i) => h.has(i))) return false; }
    return true;
  }
  // a fresh random harbour: longest first, retrying if it paints itself into a corner
  function randomFleet(rand = Math.random) {
    for (let tries = 0; tries < 500; tries++) {
      const out = []; let ok = true;
      for (const f of FLEET) {
        const spots = [];
        for (const v of [false, true]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const t = { ...f, r, c, v: f.len > 1 && v };
          if (!(f.len === 1 && v) && fits(t, out)) spots.push(t);
        }
        if (!spots.length) { ok = false; break; }
        out.push(spots[Math.floor(rand() * spots.length)]);
      }
      if (ok) return out;
    }
    return null;
  }
  // which toy (if any) is on square i
  function toyAt(toys, i) { for (const t of toys) if (cellsOf(t).includes(i)) return t; return null; }
  // shots: a Map/obj of square -> true (found something) / false (nothing). How many toy squares found?
  const foundCount = (shots) => Object.values(shots).filter(Boolean).length;
  const allFound = (shots) => foundCount(shots) >= TOTAL;
  const toyFullyFound = (t, shots) => cellsOf(t).every((i) => shots[i] === true);

  // What anyone can work out from the answers alone, as the rule "toys never touch" allows:
  //  - a square diagonal to a find is water;
  //  - a find with a find beside it is part of a boat lying that way, so the squares across from it are water;
  //  - a run of finds closed at both ends (by water or the edge) is a whole toy, so its ends are water.
  // Returns { water: Set of squares that can't hold a toy, runs: [[squares of each closed run]] }.
  function deduce(shots) {
    const water = new Set(), hit = (i) => shots[i] === true, known = (i) => i in shots;
    const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c);
    const wet = (r, c) => { const i = at(r, c); return i < 0 || water.has(i) || shots[i] === false; };
    for (const k of Object.keys(shots)) {
      const i = +k; if (!hit(i)) continue;
      const r = Math.floor(i / N), c = i % N;
      for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const j = at(r + dr, c + dc); if (j >= 0 && !known(j)) water.add(j); }
      const across = (a, b) => { for (const [rr, cc] of [a, b]) { const j = at(rr, cc); if (j >= 0 && !known(j)) water.add(j); } };
      if (hit(at(r, c - 1)) || hit(at(r, c + 1))) across([r - 1, c], [r + 1, c]);
      if (hit(at(r - 1, c)) || hit(at(r + 1, c))) across([r, c - 1], [r, c + 1]);
    }
    // closed runs (repeat until nothing new: closing one run can't close another, but water from it is useful)
    const runs = [], seen = new Set();
    for (const k of Object.keys(shots)) {
      const i = +k; if (!hit(i) || seen.has(i)) continue;
      const r = Math.floor(i / N), c = i % N;
      const horiz = hit(at(r, c - 1)) || hit(at(r, c + 1)), vert = hit(at(r - 1, c)) || hit(at(r + 1, c));
      let run = [i];
      if (horiz || !vert) { let a = c, b = c; while (hit(at(r, a - 1))) a--; while (hit(at(r, b + 1))) b++; if (horiz) { run = []; for (let x = a; x <= b; x++) run.push(at(r, x)); }
        const closed = horiz ? wet(r, a - 1) && wet(r, b + 1) : wet(r, c - 1) && wet(r, c + 1) && wet(r - 1, c) && wet(r + 1, c);
        run.forEach((j) => seen.add(j));
        if (closed) { runs.push(run); if (horiz) { const j1 = at(r, a - 1), j2 = at(r, b + 1); if (j1 >= 0 && !known(j1)) water.add(j1); if (j2 >= 0 && !known(j2)) water.add(j2); } }
      } else {
        let a = r, b = r; while (hit(at(a - 1, c))) a--; while (hit(at(b + 1, c))) b++; run = []; for (let y = a; y <= b; y++) run.push(at(y, c));
        run.forEach((j) => seen.add(j));
        if (wet(a - 1, c) && wet(b + 1, c)) { runs.push(run); const j1 = at(a - 1, c), j2 = at(b + 1, c); if (j1 >= 0 && !known(j1)) water.add(j1); if (j2 >= 0 && !known(j2)) water.add(j2); }
      }
    }
    return { water, runs };
  }

  return { N, FLEET, TOTAL, isDuck, cellsOf, inside, halo, fits, randomFleet, toyAt, foundCount, allFound, toyFullyFound, deduce };
})();
