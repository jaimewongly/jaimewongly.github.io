/* Marble Machine: following the marbles through a machine (endless, 2026-12-31; see README.md).
 *
 * The machines are made by js/gen.js (in js/worker.js, one made ahead). A machine is
 *   { n, jars: { column: colour or "rainbow" }, diff, seed, cells: [{ r, c, kind, ins, out, side, colour, gap,
 *     choices, start }], audit }
 * A cell takes marbles from the sides in `ins` (N, W, E); `out` is its way out (for a turnable part: the answer).
 *   hop     the sweet jar; way out E or W           stick  top in, down out      lolly  a funnel: side in, down out
 *   elbow   a brass elbow (top in, out to a side)    cane   a candy-cane rail (side to the other side)
 *   join    a funnel with two or three ways in, down out
 *   gum     TURN: a gumball machine (top in; out two or three of W / S / E)
 *   trough  TURN: the switch box (side in; across or down)
 *   sorter  a sorter drum: its colour goes out the side, every other colour straight down
 * A colour jar takes only its colour; the rainbow jar takes "other" (red, the glass colours no drum sorts, and the
 * special marbles from the player's jar). The machine works when every colour reaches its own jar.
 */
window.MR_LEVELS = (() => {
  "use strict";
  const STEP = { E: [0, 1], W: [0, -1], S: [1, 0] };
  const BACK = { E: "W", W: "E", S: "N" };
  const OTHER = "other";
  // a made machine as the game's level: cells with `in` (the first way in, for the drawings)
  function fromMachine(x) {
    const L = {
      n: x.n, jars: {}, diff: x.diff, seed: x.seed, audit: x.audit,
      cells: x.cells.map((c) => {
        const cell = { r: c.r, c: c.c, kind: c.kind, ins: c.ins || "", in: c.ins ? c.ins[0] : null, out: c.out };
        if (c.kind === "sorter") { cell.side = c.side; cell.colour = c.colour; cell.out = "S"; }
        if (c.gap) { cell.gap = true; cell.choices = c.choices; cell.start = c.start; }
        return cell;
      }),
    };
    Object.keys(x.jars).forEach((k) => { L.jars[+k] = x.jars[k]; });
    L.rainbow = Object.values(L.jars).includes("rainbow");
    L.classes = Object.values(L.jars).map((v) => (v === "rainbow" ? OTHER : v)).sort();
    return L;
  }
  const startState = (L) => L.cells.map((x) => (x.gap ? x.start : x.out));
  const solvedState = (L) => L.cells.map((x) => x.out);
  // follow one colour: { steps: [{ i, out, inn }], end: { jar: col } or { spill: true, i, out } }
  function flow(L, state, colour) {
    const at = {}; L.cells.forEach((x, i) => { at[x.r + "," + x.c] = i; });
    const steps = [], seen = {};
    let i = 0, inn = null;
    for (;;) {
      const cell = L.cells[i];
      const out = cell.kind === "sorter" ? (colour === cell.colour ? cell.side : "S") : state[i];
      steps.push({ i, out, inn }); seen[i] = 1;
      const [dr, dc] = STEP[out], r = cell.r + dr, c = cell.c + dc;
      if (out === "S" && r === L.n) return { steps, end: L.jars[cell.c] !== undefined ? { jar: cell.c } : { spill: true, i, out } };
      const j = at[r + "," + c];
      if (j === undefined || seen[j] || L.cells[j].ins.indexOf(BACK[out]) < 0) return { steps, end: { spill: true, i, out } };
      i = j; inn = BACK[out];
    }
  }
  const takes = (want, colour) => (want === "rainbow" ? colour === OTHER : want === colour);
  function works(L, state) {
    return L.classes.every((k) => { const e = flow(L, state, k).end; return e.jar !== undefined && takes(L.jars[e.jar], k); });
  }
  return { OTHER, fromMachine, flow, works, takes, startState, solvedState };
})();
