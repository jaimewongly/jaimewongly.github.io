// Level check: proves every level can be won. Open the game, then run this in the browser console
// (or load it with a script tag). It plays each recorded solution with the real physics, sped up,
// and lists any level that didn't end in a win. Edit SOLUTIONS when you change a level.
// Each step: [block index, centre x of the block's box, bottom y of its box, turns of 45 degrees].
window.SOLUTIONS = {
  b0: [[1, 300, 566], [0, 300, 500]],
  b1: [[1, 300, 558], [0, 300, 540]],
  b2: [[1, 300, 560, 1], [0, 300, 490]],
  b3: [[0, 300, 560], [1, 300, 560, 4], [2, 300, 490]],
  b4: [[1, 300, 560], [0, 300, 472], [2, 300, 440]],
  b5: [[0, 300, 560], [1, 300, 524, 4], [2, 300, 414]],
  b6: [[0, 228, 560], [1, 395, 560, 6], [2, 318, 560]],
  b7: [[3, 230, 560], [4, 370, 560], [1, 230, 500], [2, 370, 500], [0, 300, 450]],
  b8: [[3, 300, 560], [2, 300, 472], [0, 266, 440], [1, 334, 440]],
  b9: [[2, 242, 560], [4, 358, 560], [1, 242, 540], [3, 358, 540], [0, 300, 470]],
  b10: [[2, 230, 560, 1], [4, 370, 560, 1], [0, 230, 490], [3, 370, 490], [1, 300, 400]],
  b11: [[6, 300, 560], [4, 300, 472], [2, 300, 440], [1, 240, 412], [5, 360, 412], [0, 240, 355], [3, 360, 355]],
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

// The naive try: every block in tray order, unturned, dropped in the middle on top of the pile.
// A good puzzle level should NOT be won this way (most wrong placements should topple).
window.naive = (only, tries = 4, jitter = 8) => {
  const B = window.__balance, out = [];
  LEVELS.base.forEach((lv, i) => {
    const key = "b" + i;
    if (only && !only.includes(key)) return;
    let won = 0;
    for (let t = 0; t < tries; t++) {
      B.loadLevel("base", i);
      lv.blocks.forEach((b, j) => {
        let top = 560;
        for (const o of B.blocks()) if (o.state === "world") top = Math.min(top, o.body.bounds.min.y);
        const ang = (b.turn || 0) * Math.PI / 4, e = ART.extent(b.k, ang);   // as it starts in the tray
        B.place(j, 300 + (Math.random() * 2 - 1) * jitter - (e.minX + e.maxX) / 2, top - 4 - e.maxY, ang);
        B.run(1200);
      });
      B.run(6000);
      if (B.phase() === "won") won++;
    }
    out.push(`${key} ${lv.name}: naive won ${won}/${tries}`);
  });
  return out;
};
