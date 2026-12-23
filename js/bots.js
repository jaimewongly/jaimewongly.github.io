// Ducks Ahoy!: how each friend picks a square. They only ever know what the player would know: where they've
// looked, and whether each look found something (never what, and never when a toy is all found). Nobody peeks.
//   BOTS.pick(level, shots, rand) -> square    level: "easy" | "medium" | "hard"; shots: { square: true/false }
//   BOTS.best(shots) -> square                 the strongest pick, for the player's Hint
window.BOTS = (() => {
  "use strict";
  const R = window.RULES, N = R.N;
  const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c);
  const ORTH = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const pickOne = (a, rand) => a[Math.floor(rand() * a.length)];
  const unknown = (shots) => { const out = []; for (let i = 0; i < N * N; i++) if (!(i in shots)) out.push(i); return out; };

  // finds that may still have more toy beside them, and the untried squares beside those
  function openNext(shots, water, alongLines) {
    const runsClosed = new Set(R.deduce(shots).runs.flat());
    const next = new Map();   // square -> how keen we are
    for (const k of Object.keys(shots)) {
      const i = +k; if (shots[i] !== true || runsClosed.has(i)) continue;
      const r = Math.floor(i / N), c = i % N;
      const h = shots[at(r, c - 1)] === true || shots[at(r, c + 1)] === true;
      const v = shots[at(r - 1, c)] === true || shots[at(r + 1, c)] === true;
      for (const [dr, dc] of ORTH) {
        const j = at(r + dr, c + dc); if (j < 0 || j in shots || (water && water.has(j))) continue;
        let w = 1;
        if (alongLines) { if (h && dr === 0) w = 4; else if (v && dc === 0) w = 4; else if (h || v) w = 0.2; }
        next.set(j, (next.get(j) || 0) + w);
      }
    }
    return next;
  }
  const keenest = (m, rand) => { let best = -1, out = []; for (const [i, w] of m) { if (w > best + 1e-9) { best = w; out = [i]; } else if (Math.abs(w - best) < 1e-9) out.push(i); } return out.length ? pickOne(out, rand) : -1; };

  // Capy (easy): looks wherever her sleepy nose points; after a find she sometimes remembers to look next door
  function easy(shots, rand) {
    const next = openNext(shots, null, false);
    if (next.size && rand() < 0.55) return pickOne([...next.keys()], rand);
    return pickOne(unknown(shots), rand);
  }
  // Pip (medium): splashes around a find until it's all found, and sweeps the rest in a checkerboard
  function medium(shots, rand) {
    const { water } = R.deduce(shots);
    const next = openNext(shots, water, false);
    if (next.size) return keenest(next, rand);
    // he sweeps in a checkerboard, skipping squares a find has ruled out (but not the ones only a whole toy rules out)
    const near = new Set(); for (const k of Object.keys(shots)) if (shots[+k] === true) { const r = Math.floor(+k / N), c = +k % N;
      for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) near.add(at(r + dr, c + dc)); }
    const free = unknown(shots).filter((i) => !near.has(i));
    const even = free.filter((i) => (Math.floor(i / N) + i % N) % 2 === 0);
    return pickOne(even.length && rand() < 0.5 ? even : free.length ? free : unknown(shots), rand);
  }
  // Pickle (hard): counts every way the toys still hidden could lie, given everything known, and looks where
  // the most of them meet; around a find, only the ways that pass through it count (much more)
  function density(shots) {
    const { water, runs } = R.deduce(shots);
    const closed = new Set(runs.flat());
    const left = R.FLEET.map((t) => t.len);
    for (const run of runs) { const k = left.indexOf(run.length); if (k >= 0) left.splice(k, 1); }
    const blocked = (i) => shots[i] === false || water.has(i) || closed.has(i);
    const openHit = (i) => shots[i] === true && !closed.has(i);
    const anyOpen = Object.keys(shots).some((k) => openHit(+k));
    const score = new Float64Array(N * N);
    for (const len of left) for (const vert of len > 1 ? [false, true] : [false]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = { len, r, c, v: vert }; if (!R.inside(t)) continue;
      const cells = R.cellsOf(t); if (cells.some(blocked)) continue;
      const h = cells.filter(openHit).length;
      if (anyOpen && !h) continue;
      // a placement can't end right next to another find in its own line (they'd be one longer toy)
      const before = vert ? at(r - 1, c) : at(r, c - 1), after = vert ? at(r + len, c) : at(r, c + len);
      if ((before >= 0 && shots[before] === true) || (after >= 0 && shots[after] === true)) continue;
      const w = anyOpen ? Math.pow(30, h) : 1;
      for (const i of cells) if (!(i in shots)) score[i] += w;
    }
    return score;
  }
  function hard(shots, rand) {
    const score = density(shots);
    let best = 0, out = [];
    for (let i = 0; i < N * N; i++) { if (i in shots) continue; const s = score[i] * (1 + rand() * 0.04); if (s > best) { best = s; out = [i]; } }
    if (out.length) return out[0];
    return medium(shots, rand);
  }
  const LEVEL = { easy, medium, hard };
  function pick(level, shots, rand = Math.random) {
    const i = (LEVEL[level] || medium)(shots, rand);
    if (i >= 0 && !(i in shots)) return i;
    const u = unknown(shots); return u.length ? pickOne(u, rand) : -1;
  }
  return { pick, best: (shots) => hard(shots, Math.random), density };
})();
