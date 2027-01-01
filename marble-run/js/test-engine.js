/* Marble Machine TEST page only (test.html): turns MR_TEST_MACHINES (tools/test_machines.py) into the MR_LEVELS
 * shape the game expects. Parts may take marbles from more than one side (cell.ins), e.g. the candy funnel "join".
 * The real game's js/levels.js is not loaded on the test page.
 */
window.MR_LEVELS = (() => {
  "use strict";
  const T = window.MR_TEST_MACHINES;
  const FLOORS = T.floors;
  const TIPS = {
    A: "Every way leads to a jar. Trace where each colour goes.",
    B: "Some parts carry two colours. Get one home, then fix the other further down.",
    C: "Most parts are already right. Which ones aren't?",
  };
  const STEP = { E: [0, 1], W: [0, -1], S: [1, 0] };
  const BACK = { E: "W", W: "E", S: "N" };
  const OTHER = "other";
  const LEVELS = T.machines.map((x, k) => ({
    id: "t" + (k + 1), num: k + 1, floor: x.floor, n: x.n, jars: x.jars, set: x.set, hidden: x.hidden, audit: x.audit,
    tip: TIPS[x.set],
    cells: x.cells.map((c) => {
      const cell = { r: c.r, c: c.c, kind: c.kind, ins: c.ins, in: c.ins ? c.ins[0] : null, out: c.out };
      if (c.kind === "sorter") { cell.side = c.side; cell.colour = c.colour; cell.out = "S"; }
      if (c.gap) { cell.gap = true; cell.choices = c.choices; cell.start = c.start; }
      return cell;
    }),
  }));
  LEVELS.forEach((l) => {
    l.rainbow = false;
    l.classes = [...new Set(Object.values(l.jars))].sort();
  });
  const startState = (L) => L.cells.map((x) => (x.gap ? x.start : x.out));
  const solvedState = (L) => L.cells.map((x) => x.out);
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
      if (j === undefined || seen[j] || !L.cells[j].ins.includes(BACK[out])) return { steps, end: { spill: true, i, out } };
      i = j; inn = BACK[out];
    }
  }
  const takes = (want, colour) => want === "rainbow" || want === colour;
  // every colour in its own jar (no rainbow jar on the test machines)
  function works(L, state) {
    return L.classes.every((k) => { const e = flow(L, state, k).end; return e.jar !== undefined && takes(L.jars[e.jar], k); });
  }
  return { FLOORS, LEVELS, OTHER, flow, works, takes, startState, solvedState };
})();
