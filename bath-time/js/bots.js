// Ducks Ahoy!: how each friend picks a square. They only ever know what the player would know: where they've
// looked, and whether each look found something (never what, and never when a toy is all found). Nobody peeks,
// and nobody ever looks in the same square twice. Toys may touch, so a find says nothing about the squares round it.
//   BOTS.pick(style, shots, rand) -> square    style: "easy" (dreamy) | "medium" (splashy) | "hard" (sneaky)
//   BOTS.best(shots) -> square                 the strongest pick, for the player's Hint
window.BOTS = (() => {
  "use strict";
  const R = window.RULES, N = R.N;
  const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c);
  const ORTH = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const pickOne = (a, rand) => a[Math.floor(rand() * a.length)];
  const unknown = (shots) => { const out = []; for (let i = 0; i < N * N; i++) if (!(i in shots)) out.push(i); return out; };
  const nbrs = (i) => { const r = Math.floor(i / N), c = i % N; return ORTH.map(([dr, dc]) => at(r + dr, c + dc)).filter((j) => j >= 0); };
  // finds with an untried square beside them ("open"), and how keen we are on each untried neighbour:
  // along a line of two finds counts much more than across it
  function openNext(shots, alongLines) {
    const next = new Map();
    for (const k of Object.keys(shots)) {
      const i = +k; if (shots[i] !== true) continue;
      const r = Math.floor(i / N), c = i % N;
      const h = shots[at(r, c - 1)] === true || shots[at(r, c + 1)] === true;
      const v = shots[at(r - 1, c)] === true || shots[at(r + 1, c)] === true;
      for (const [dr, dc] of ORTH) {
        const j = at(r + dr, c + dc); if (j < 0 || j in shots) continue;
        let w = 1;
        if (alongLines) { if (h && dr === 0) w = 4; else if (v && dc === 0) w = 4; else if (h || v) w = 0.5; }
        next.set(j, (next.get(j) || 0) + w);
      }
    }
    return next;
  }
  const keenest = (m, rand) => { let best = -1, out = []; for (const [i, w] of m) { if (w > best + 1e-9) { best = w; out = [i]; } else if (Math.abs(w - best) < 1e-9) out.push(i); } return out.length ? pickOne(out, rand) : -1; };

  // dreamy: looks wherever their nose points; after a find they sometimes look next door
  function easy(shots, rand) {
    const next = openNext(shots, false);
    if (next.size && rand() < 0.55) return pickOne([...next.keys()], rand);
    return pickOne(unknown(shots), rand);
  }
  // splashy: splashes all round a find, then sweeps the rest in a checkerboard (every other square)
  function medium(shots, rand) {
    const next = openNext(shots, true);
    if (next.size) return keenest(next, rand);
    const free = unknown(shots), even = free.filter((i) => (Math.floor(i / N) + i % N) % 2 === 0);
    return pickOne(even.length && rand() < 0.7 ? even : free, rand);
  }
  // sneaky: counts every way each toy could lie on squares not yet shown to be water, and looks where the most of
  // them meet; around an open find, only the ways that pass through it count (much more)
  function density(shots) {
    const open = new Set(Object.keys(shots).map(Number).filter((i) => shots[i] === true && nbrs(i).some((j) => !(j in shots))));
    const score = new Float64Array(N * N);
    for (const t0 of R.FLEET) for (const vert of t0.len > 1 ? [false, true] : [false]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = { len: t0.len, r, c, v: vert }; if (!R.inside(t)) continue;
      const cells = R.cellsOf(t); if (cells.some((i) => shots[i] === false)) continue;
      const h = cells.filter((i) => open.has(i)).length;
      if (open.size && !h) continue;
      if (cells.every((i) => i in shots)) continue;
      const w = open.size ? Math.pow(30, h) : 1;
      for (const i of cells) if (!(i in shots)) score[i] += w;
    }
    return score;
  }
  function hard(shots, rand) {
    const score = density(shots);
    let best = 0, out = -1;
    for (let i = 0; i < N * N; i++) { if (i in shots) continue; const s = score[i] * (1 + rand() * 0.04); if (s > best) { best = s; out = i; } }
    return out >= 0 ? out : medium(shots, rand);
  }
  const LEVEL = { easy, medium, hard };
  function pick(level, shots, rand = Math.random) {
    const i = (LEVEL[level] || medium)(shots, rand);
    if (i >= 0 && !(i in shots)) return i;
    const u = unknown(shots); return u.length ? pickOne(u, rand) : -1;
  }
  return { pick, best: (shots) => hard(shots, Math.random), density };
})();
