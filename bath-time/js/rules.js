// Ducks Ahoy!: the rules, with no pictures or pages in here (so they can be tested on their own).
// The board is N x N squares, numbered i = r * N + c. A toy is { id, len, look, r, c, v } (v: lies up and down).
// Toys may sit anywhere, touching side by side or at a corner; they just can't overlap (Jaime). Every shot is answered only with "found something" or "nothing":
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
  // every square a toy covers, plus its ring of neighbours (only used to keep the friends' harbours looking natural)
  function halo(t) {
    const s = new Set();
    for (const i of cellsOf(t)) { const r = Math.floor(i / N), c = i % N;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < N && cc < N) s.add(rr * N + cc); } }
    return s;
  }
  // can toy t sit where it says, among the others (t itself is skipped by id)? Inside the harbour, on no other toy.
  function fits(t, toys) {
    if (!inside(t)) return false;
    const mine = cellsOf(t);
    for (const o of toys) { if (o.id === t.id) continue; const c = cellsOf(o); if (mine.some((i) => c.includes(i))) return false; }
    return true;
  }
  // does toy t touch another (side by side or at a corner)?
  const touches = (t, toys) => toys.some((o) => o.id !== t.id && cellsOf(t).some((i) => halo(o).has(i)));
  // a fresh random harbour, longest first. Touching is allowed, but a spot that touches another toy is picked less
  // often, so a harbour looks natural (sometimes two toys side by side, never always packed together)
  function randomFleet(rand = Math.random) {
    const out = [];
    for (const f of FLEET) {
      const spots = []; let total = 0;
      for (const v of [false, true]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const t = { ...f, r, c, v: f.len > 1 && v };
        if (!(f.len === 1 && v) && fits(t, out)) { const w = touches(t, out) ? 0.3 : 1; spots.push([t, w]); total += w; }
      }
      let x = rand() * total, pickT = spots[spots.length - 1][0];
      for (const [t, w] of spots) { x -= w; if (x <= 0) { pickT = t; break; } }
      out.push(pickT);
    }
    return out;
  }
  // which toy (if any) is on square i
  function toyAt(toys, i) { for (const t of toys) if (cellsOf(t).includes(i)) return t; return null; }
  // shots: a Map/obj of square -> true (found something) / false (nothing). How many toy squares found?
  const foundCount = (shots) => Object.values(shots).filter(Boolean).length;
  const allFound = (shots) => foundCount(shots) >= TOTAL;
  const toyFullyFound = (t, shots) => cellsOf(t).every((i) => shots[i] === true);

  return { N, FLEET, TOTAL, isDuck, cellsOf, inside, halo, fits, touches, randomFleet, toyAt, foundCount, allFound, toyFullyFound };
})();
