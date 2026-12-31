/* Marble Machine: the 24 machines (see README.md).
 *
 * A machine is a square board of n x n cells. The sweet jar (the hopper) sits in one cell and pours to its left or
 * right; from there the path is written as the way out of each next cell: E, W or S, with * marking a gap (a part
 * the player turns). The way in is wherever the marble came from, and the part is picked from the way in and out:
 *   side to the other side: candy-cane rail (a gap: the caramel chute)
 *   side to down:           lollipop        (a gap: the caramel chute, turned to drop)
 *   top to down:            glass sweet tube (a gap: the gumball machine)
 *   top to a side:          brass elbow      (a gap: the gumball machine)
 * The last cell drops out of the bottom row into the chute to the jars. A gap starts turned a wrong way (one that
 * does not reach the jars); tools: MARBLE.checkLevels() proves every machine works when fixed and not before.
 */
window.MR_LEVELS = (() => {
  "use strict";
  const FLOORS = [
    { id: 1, name: "The Gumball Floor", need: 0 },
    { id: 2, name: "The Caramel Floor", need: 6 },
    { id: 3, name: "The Big Machines", need: 6 },
  ];
  // [floor, n, hopper row, hopper col, hopper way out, path, jars]
  const SPECS = [
    [1, 3, 0, 0, "E", "S S* S", 1],
    [1, 3, 0, 2, "W", "S S S*", 1],
    [1, 3, 0, 0, "E", "E S S* S", 1],
    [1, 3, 0, 0, "E", "S W* S S", 1],
    [1, 3, 0, 0, "E", "E* S S* S", 1],
    [1, 3, 0, 2, "W", "S* E* S S", 2],
    [1, 3, 0, 0, "E", "E S W* W S* S", 2],
    [1, 3, 0, 1, "E", "S W* S* S", 2],
    [2, 3, 0, 0, "E", "E S W* S* S*", 2],
    [2, 3, 0, 2, "W", "W S E* E S* S*", 2],
    [2, 3, 0, 0, "E", "S* S* E* S", 2],
    [2, 3, 0, 1, "W", "S E* E S* W* S*", 2],
    [2, 3, 0, 2, "W", "S* W* S E* E S*", 2],
    [2, 3, 0, 0, "E", "E* S W* W S E E* S", 3],
    [2, 3, 0, 1, "E", "S W* W S E* E S*", 3],
    [2, 3, 0, 0, "E", "S* E* S W* W* S", 3],
    [3, 4, 0, 0, "E", "E E S W* W S* S E* E S", 2],
    [3, 4, 0, 3, "W", "W S* E* S W* W S S", 2],
    [3, 4, 0, 1, "E", "E S* W* W W S E* E S* S", 3],
    [3, 4, 0, 0, "E", "S S* E* E S* W* W S*", 3],
    [3, 4, 0, 3, "W", "S* W* W S E E* E S W* S*", 3],
    [3, 4, 0, 0, "E", "E* E S W* S* S E* S", 2],
    [3, 4, 0, 1, "W", "S E* E E S* W* W W S E* E* E S", 3],
    [3, 4, 0, 2, "E", "S W* W W* S S* E* E E* S", 3],
  ];
  const STEP = { E: [0, 1], W: [0, -1], S: [1, 0] };
  const BACK = { E: "W", W: "E", S: "N" };
  function kindFor(inS, outS, gap) {
    if (inS === "N") return gap ? "gum" : outS === "S" ? "stick" : "elbow";
    return gap ? "trough" : outS === "S" ? "lolly" : "cane";
  }
  // the ways a gap can be turned, in the order a tap steps through them
  function choicesFor(inS) { return inS === "N" ? ["W", "S", "E"] : [inS === "W" ? "E" : "W", "S"]; }
  function build(spec, idx) {
    const [floor, n, hr, hc, hout, path, jars] = spec;
    const cells = [{ r: hr, c: hc, in: null, out: hout, kind: "hop" }];
    let r = hr, c = hc, out = hout;
    path.trim().split(/\s+/).forEach((tok) => {
      const [dr, dc] = STEP[out]; r += dr; c += dc;
      const inS = BACK[out], o = tok[0], gap = tok.length > 1;
      cells.push({ r, c, in: inS, out: o, kind: kindFor(inS, o, gap), gap, choices: gap ? choicesFor(inS) : null });
      out = o;
    });
    const L = { id: "m" + (idx + 1), num: idx + 1, floor, n, cells, jars };
    // each gap starts on a wrong way; if those happen to reach the jars anyway, the next wrong way is tried
    const gaps = cells.filter((x) => x.gap);
    gaps.forEach((g, k) => { const wrong = g.choices.filter((o) => o !== g.out); g.start = wrong[(k + idx) % wrong.length]; });
    for (let tries = 0; tries < 9 && flow(L, startState(L)).done; tries++) {
      const g = gaps[tries % gaps.length], wrong = g.choices.filter((o) => o !== g.out);
      g.start = wrong[(wrong.indexOf(g.start) + 1) % wrong.length];
    }
    return L;
  }
  const startState = (L) => L.cells.map((x) => (x.gap ? x.start : x.out));
  const solvedState = (L) => L.cells.map((x) => x.out);
  // follow the marbles: through each part the way it is turned, until they reach the jars or roll out of the machine.
  // Returns { steps: [{ i, in, out }], done, spill: { i, out } }.
  function flow(L, state) {
    const at = {}; L.cells.forEach((x, i) => { at[x.r + "," + x.c] = i; });
    const steps = [{ i: 0, in: null, out: state[0] }], seen = { 0: 1 };
    const last = L.cells.length - 1;
    for (;;) {
      const cur = steps[steps.length - 1], cell = L.cells[cur.i];
      if (cur.i === last && cur.out === "S") return { steps, done: true };
      const [dr, dc] = STEP[cur.out], j = at[(cell.r + dr) + "," + (cell.c + dc)];
      if (j === undefined || seen[j] || L.cells[j].in !== BACK[cur.out]) return { steps, done: false, spill: { i: cur.i, out: cur.out } };
      seen[j] = 1;
      steps.push({ i: j, in: L.cells[j].in, out: state[j] });
    }
  }
  const LEVELS = SPECS.map(build);
  return { FLOORS, LEVELS, flow, startState, solvedState };
})();
