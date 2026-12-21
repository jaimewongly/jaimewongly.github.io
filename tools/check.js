// Level check: proves every level can be won. Open the game, then run this in the browser console
// (or load it with a script tag). It plays each recorded solution with the real physics, sped up,
// and lists any level that didn't end in a win. Edit SOLUTIONS when you change a level.
// Each step: [block index, centre x of the block's box, bottom y of its box, turns of 45 degrees].
window.SOLUTIONS = {
  b0: [[0, 300, 560], [1, 300, 510]],
  b1: [[0, 231, 560], [1, 369, 560], [2, 300, 560]],
  b2: [[0, 300, 560], [1, 300, 440]],
  b3: [[0, 300, 560], [1, 300, 560, 4], [2, 300, 490]],
  b4: [[0, 300, 560, 1], [1, 300, 490], [2, 212, 560]],
  b5: [[0, 300, 560], [1, 300, 524, 4], [2, 300, 414]],
  b6: [[0, 300, 560, 4], [1, 300, 508], [2, 300, 456]],
  b7: [[0, 300, 560], [1, 300, 508], [2, 280, 456]],
  b8: [[0, 230, 560], [1, 370, 560], [2, 300, 496], [3, 300, 470]],
  b9: [[0, 240, 560], [1, 360, 560], [2, 300, 474], [3, 300, 448]],
  b10: [[0, 228, 560], [1, 395, 560, 6], [2, 318, 560]],
  b11: [[0, 230, 560, 1], [1, 370, 560, 1], [2, 230, 490], [3, 370, 490], [4, 300, 400]],
  b12: [[0, 300, 560], [1, 231, 534], [2, 369, 534], [3, 300, 534], [4, 231, 472], [5, 369, 472]],
  b13: [[0, 300, 560], [1, 266, 460], [2, 334, 460]],
  b14: [[0, 300, 560], [1, 300, 474], [2, 300, 448], [3, 300, 404]],
  b15: [[0, 300, 560, 4], [1, 300, 460], [2, 300, 434], [3, 265, 382]],
  b16: [[0, 300, 560, 1], [1, 300, 490], [2, 300, 386], [3, 300, 360]],
  b17: [[0, 235, 560, 1], [1, 365, 560, 1], [2, 300, 470], [3, 300, 440], [4, 300, 414, 4], [5, 300, 362]],
  "t-vanish": [[0, 300, 560], [2, 180, 534], [3, 420, 534], [1, 300, 534]],
  "t-gravity": [[0, 300, 560], [1, 300, 510], [2, 300, 448]],
  "t-gravity2": [[2, 200, 560], [0, 300, 560], [1, 300, 440], [3, 300, 320]],
  "t-ice": [[0, 300, 560], [1, 300, 510], [2, 300, 448], [3, 300, 422]],
};
// jitter: shift every placement by up to this many units at random, to see how forgiving a level is
window.checkLevels = (only, jitter = 0) => {
  const B = window.__balance, out = [];
  const sets = [["base", LEVELS.base, i => "b" + i], ["twists", LEVELS.twists, i => "t-" + LEVELS.twists[i].id]];
  for (const [set, list, id] of sets) list.forEach((lv, i) => {
    const key = id(i);
    if (only && !only.includes(key)) return;
    const sol = SOLUTIONS[key];
    if (!sol) { out.push(key + ": no solution recorded"); return; }
    B.loadLevel(set, i);
    for (const [j, cx, bottom, turns = 0] of sol) {
      const ang = turns * Math.PI / 4, e = ART.extent(lv.blocks[j].k, ang);
      const dx = (Math.random() * 2 - 1) * jitter;
      B.place(j, cx + dx - (e.minX + e.maxX) / 2, bottom - e.maxY - 0.5 - Math.random() * jitter, ang);
      B.run(1200);
    }
    B.run(6000);
    out.push(`${key} ${lv.name}: ${B.phase() === "won" ? "won" : "NOT WON"}, splashes ${B.splashes()}`);
    out.won = (out.won || 0) + (B.phase() === "won" ? 1 : 0);
  });
  return out;
};
// how often each level is still won when every placement is a little off (a rough "fair for fingers" score)
window.forgiveness = (keys, tries = 6, jitter = 6) => keys.map(k => {
  let won = 0;
  for (let t = 0; t < tries; t++) won += checkLevels([k], jitter).won || 0;
  return `${k}: ${won}/${tries}`;
});
