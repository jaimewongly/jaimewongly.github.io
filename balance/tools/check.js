// Level check: proves every level can be won. Open the game, then run this in the browser console
// (or load it with a script tag). It plays each recorded solution with the real physics, sped up,
// and lists any level that didn't end in a win. Edit SOLUTIONS when you change a level.
// Each step: [block index, centre x of the block's box, bottom y of its box, turns of 45 degrees].
window.SOLUTIONS = {
  b0: [[0, 220, 560], [2, 380, 560, 4], [1, 300, 498], [3, 300, 472], [4, 300, 422]],
  b1: [[3, 240, 560, 4], [5, 360, 560, 4], [2, 300, 498], [1, 240, 472], [4, 360, 472], [0, 300, 472]],
  b2: [[0, 300, 560], [1, 240, 534], [2, 360, 534], [3, 240, 504], [4, 360, 509]],
  b3: [[0, 300, 560, 1], [1, 300, 489], [2, 240, 463], [3, 360, 463]],
  b4: [[0, 300, 560], [1, 300, 480], [2, 240, 454, 4], [3, 360, 454, 4], [4, 300, 392]],
  b5: [[0, 240, 560], [1, 320, 560], [2, 280, 480], [3, 250, 454], [4, 310, 454]],
  b6: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 300, 472], [4, 300, 356]],
  b7: [[4, 300, 560], [1, 300, 474], [2, 300, 448], [3, 300, 386], [0, 300, 360]],
  b8: [[3, 300, 560], [2, 300, 472], [0, 266, 440], [1, 334, 440]],
  b9: [[6, 300, 560], [4, 300, 472], [2, 300, 440], [1, 240, 412], [5, 360, 412], [0, 240, 355], [3, 360, 355]],
  b10: [[0, 200, 560], [1, 400, 560], [2, 300, 440], [3, 220, 414], [4, 380, 414], [5, 220, 384], [6, 380, 384]],
  b11: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 300, 472], [4, 300, 356], [5, 300, 306], [6, 300, 190]],
  b12: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 220, 472], [4, 380, 472], [5, 220, 442], [6, 380, 442]],
  b13: [[0, 300, 560], [1, 300, 480], [2, 240, 454], [4, 370, 454], [3, 240, 430], [5, 370, 394]],
  b14: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 240, 472, 4], [4, 360, 472, 4], [5, 300, 410], [6, 300, 384]],
  b15: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 300, 472], [4, 300, 352], [5, 300, 322]],
  b16: [[0, 300, 560, 1], [1, 300, 489], [2, 300, 463, 1], [3, 300, 392], [4, 300, 366]],
  b17: [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 200, 472], [4, 400, 472], [5, 300, 352], [6, 220, 326], [7, 380, 326], [8, 220, 296], [9, 380, 296]],
  "t-scaffold": [[0, 300, 560], [1, 432, 610], [2, 412, 534], [3, 228, 534]],
  "t-scaffold2": [[0, 300, 560], [1, 168, 610], [2, 198, 534], [3, 198, 520], [4, 388, 534]],
  "t-order2": [[0, 300, 560], [1, 205, 560], [2, 395, 560], [3, 300, 440], [4, 300, 414], [5, 300, 400]],
  "t-order3": [[0, 240, 560, 4], [1, 360, 560, 4], [2, 300, 498], [3, 220, 472], [4, 380, 472], [5, 300, 352], [6, 300, 326], [7, 300, 312]],
  "t-seesaw": [[0, 300, 560], [1, 395, 534], [2, 255, 534], [3, 395, 520]],
  "t-seesaw2": [[0, 300, 560], [1, 300, 534], [2, 364, 534], [3, 236, 534], [4, 428, 534]],
  "t-gravity2": [[2, 200, 560], [0, 300, 560], [1, 300, 440], [3, 300, 320]],
  // chapter three, tricky stones (each step settles 1.5 s before the next). Re-recorded 2026-12-30 with grip (game.js):
  // c0 the coconut a touch left in the dip, c4 the moon nearer the middle, c6 the slab a touch right, c7 the moon and its coconut on the plank's right end
  c0: [[0, 296, 559], [1, 282, 489], [2, 296, 446], [3, 288, 398]],
  c1: [[0, 300, 560], [2, 300, 528], [1, 300, 528, 4], [3, 300, 446]],
  c2: [[0, 235, 559], [1, 355, 559], [2, 295, 489], [3, 240, 463], [4, 340, 463], [5, 300, 414]],
  c3: [[0, 280, 558, 4], [1, 300, 461], [4, 390, 435], [2, 260, 436], [3, 260, 390]],
  c4: [[0, 290, 559], [1, 285, 489], [2, 255, 464], [3, 265, 408], [4, 385, 464]],
  c5: [[0, 300, 560], [1, 130, 535], [2, 430, 535], [3, 290, 464], [4, 180, 430], [5, 170, 374], [6, 340, 440], [7, 334, 392]],
  c6: [[0, 332, 564], [1, 210, 520], [2, 400, 524], [3, 322, 502]],
  c7: [[0, 235, 559], [1, 355, 559], [2, 295, 489], [3, 190, 463], [4, 280, 463], [5, 235, 420, 4], [6, 267, 322], [7, 267, 276], [8, 385, 463], [9, 375, 407]],
};
// jitter: shift every placement by up to this many units at random, to see how forgiving a level is
window.checkLevels = (only, jitter = 0) => {
  const B = window.__balance, out = [];
  const sets = [["base", LEVELS.base, i => LEVELS.base[i].id]];   // one sequence; solutions are keyed by level id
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
      B.run(lv.id[0] === "c" ? 1500 : 1200);
    }
    for (let ms = 0; B.phase() === "play" && ms < 15000; ms += 250) B.run(250);   // wait as a player would, up to 15 s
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
    const key = lv.id;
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

// Try a draft level without editing levels.js: tryLevel({platform, blocks}, solution, jitter, tries).
// The first try is exact; the rest jiggle every placement. "W2.4" = won, 2.4 seconds after the last block
// went down (how long the tower rocked before it settled); "lost@j" = block j's placement ended the round.
// Also runs the naive stack three times.
window.slab = (w, top = 560, x = 300) => ({ x, y: top + 70, w, h: 140 });
window.tryLevel = (def, sol, jitter = 5, tries = 4) => {
  const B = window.__balance, lv = { gravity: 1, name: def.name || "draft", tip: "", platform: def.platform, blocks: def.blocks.map(b => typeof b === "string" ? { k: b } : b) };
  LEVELS.base.push(lv); const i = LEVELS.base.length - 1, res = [];
  const settle = (ms = 0) => { while (B.phase() === "play" && ms < 15000) { B.run(100); ms += 100; } return ms; };
  for (let t = 0; t < tries; t++) {
    B.loadLevel("base", i); let fail = "";
    sol.forEach(([j, cx, bot, tn = 0], n) => {
      if (fail) return;
      const a = tn * Math.PI / 4, e = ART.extent(lv.blocks[j].k, a), jx = t ? (Math.random() * 2 - 1) * jitter : 0, jy = t ? Math.random() * jitter : 0;
      B.place(j, cx + jx - (e.minX + e.maxX) / 2, bot - e.maxY - 0.5 - jy, a);
      if (n < sol.length - 1) { B.run(1500); if (B.phase() === "lost") fail = "lost@" + j; }
    });
    const ms = fail ? 0 : settle();
    res.push(fail || (B.phase() === "won" ? "W" + (ms / 1000).toFixed(1) : B.phase()));
  }
  let nv = 0;
  for (let t = 0; t < 3; t++) {
    B.loadLevel("base", i);
    lv.blocks.forEach((b, j) => {
      let top = 560; for (const o of B.blocks()) if (o.state === "world") top = Math.min(top, o.body.bounds.min.y);
      const ang = (b.turn || 0) * Math.PI / 4, e = ART.extent(b.k, ang);
      B.place(j, 300 + (Math.random() * 2 - 1) * 8 - (e.minX + e.maxX) / 2, top - 4 - e.maxY, ang); B.run(1200);
    });
    settle(); if (B.phase() === "won") nv++;
  }
  LEVELS.base.pop();
  return res.join(" ") + " | naive " + nv + "/3";
};

// Grip (game.js, chapter three only) must undo the slow creep but never hold a stone on a steep face.
// A small square set on a stone ramp: at 20 and 30 degrees it should (nearly) stay put, at 40 and 50 it must slide off.
window.gripCheck = () => {
  const B = window.__balance, out = [];
  for (const deg of [20, 30, 40, 50]) {
    const h = Math.tan(deg * Math.PI / 180) * 200;
    LEVELS.base.push({ gravity: 1, name: "ramp", tip: "", grip: true, platform: [{ pts: [[200, 560], [400, 560 - h], [400, 560]] }], blocks: [{ k: "small" }] });
    B.loadLevel("base", LEVELS.base.length - 1);
    B.place(0, 278, 560 - h / 2 - 70, -deg * Math.PI / 180);
    const b = B.blocks()[0].body, x0 = b.position.x; let ms = 0;
    while (ms < 4000 && B.phase() === "play") { B.run(100); ms += 100; }
    const slid = B.phase() === "lost" || Math.abs(b.position.x - x0) > 40;
    out.push(`${deg} degrees: ${slid ? "slid off" : "stayed"} ${deg >= 40 === slid ? "ok" : "WRONG"}`);
    LEVELS.base.pop();
  }
  return out;
};
