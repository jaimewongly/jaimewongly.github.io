// Marble Run level check. Proves every level can be won, and that it can't be won for nothing:
//  1. the recorded build (level.sol, [[kind, x, y, turns]]) is legal (each piece fits: no overlaps, on the board;
//     pieces from the tray), wins with the real physics, and every piece in it is touched by a marble
//  2. the empty board does NOT win
//  3. trivial tries do NOT win: the whole tray dropped in unturned, each piece at the free spot nearest the top left,
//     and the recorded build with every piece left unturned (when that differs from the recorded build)
//  4. forgiveness: each piece of the recorded build nudged 6 units (4 ways) or one turn (2 ways); how many still win
// Run it with Node (node tools/check.js), or open tools/check.html in a browser (the result shows on the page).
// The game runs checks 1 in the page too (MARBLE.checkLevels, the smoke robot's "levels" hook).
(function () {
  const NODE = typeof module !== "undefined" && typeof require !== "undefined";
  const P = NODE ? require("../js/physics.js") : window.MR_PHYS;
  const LV = NODE ? require("../js/levels.js") : window.MR_LEVELS;
  const out = [], log = (s) => out.push(s);
  let bad = 0;
  const asPlaced = (sol) => sol.map(([k, x, y, rot]) => ({ k, x, y, rot }));
  LV.LEVELS.forEach((lv, n) => {
    const name = `${n + 1}. ${lv.id} ${lv.name}`, sol = asPlaced(lv.sol || []), probs = [], used = {};
    // 1. legal and winning
    sol.forEach((p, i) => {
      if (!P.fits(lv, p, sol.filter((_, j) => j !== i))) probs.push(`${p.k} at ${p.x},${p.y} doesn't fit`);
      used[p.k] = (used[p.k] || 0) + 1;
    });
    Object.entries(used).forEach(([k, c]) => { if (c > (lv.tray[k] | 0)) probs.push(`uses ${c} ${k}, the tray has ${lv.tray[k] | 0}`); });
    if (!lv.bells || !lv.bells.length) probs.push("no bells");
    const W = P.run(lv, sol);
    if (!W.won) probs.push(`recorded build does NOT win (${W.reason})`);
    W.pieces.forEach((p) => { if (!p.touched) probs.push(`the recorded build's ${p.k} at ${p.x},${p.y} is never touched (it isn't needed)`); });
    // 2. empty board
    if (P.run(lv, []).won) probs.push("the EMPTY board wins");
    // 3. trivial tries
    const all = []; Object.entries(lv.tray).forEach(([k, c]) => { for (let i = 0; i < c; i++) all.push(k); });
    const dump = [];
    all.forEach((k) => { const at = P.place(lv, { k, x: 0, y: 0, rot: 0 }, dump, true); if (at) dump.push({ k, x: at.x, y: at.y, rot: 0 }); });
    if (P.run(lv, dump).won) probs.push("the tray dropped in unturned (top left) wins");
    const flat = sol.map((p) => Object.assign({}, p, { rot: 0 }));
    if (sol.some((p) => p.rot) && P.run(lv, flat).won) probs.push("the recorded build left unturned wins");
    // 4. forgiveness
    let tries = 0, wins = 0;
    sol.forEach((p, i) => {
      const nudges = [[6, 0, 0], [-6, 0, 0], [0, 6, 0], [0, -6, 0], [0, 0, 1], [0, 0, -1]];
      nudges.forEach(([dx, dy, dt]) => {
        const turns = P.TURNS[p.k];
        if (dt && turns < 2) return;
        const q = { k: p.k, x: p.x + dx, y: p.y + dy, rot: ((p.rot + dt) % turns + turns) % turns };
        const others = sol.filter((_, j) => j !== i);
        if (!P.fits(lv, q, others)) return;
        tries++; if (P.run(lv, sol.map((o, j) => (j === i ? q : o))).won) wins++;
      });
    });
    const bonus = lv.bonus || all.length;
    log(`${probs.length ? "FAIL" : "ok  "} ${name}: ${W.won ? `wins in ${W.wonAt.toFixed(1)} s` : "-"}, ${sol.length} piece${sol.length === 1 ? "" : "s"} (bonus ${bonus}), nudged builds still winning ${wins}/${tries}` + (probs.length ? "\n       " + probs.join("\n       ") : ""));
    if (probs.length) bad++;
  });
  // the fan's promise: a marble that touches the drawn breeze box anywhere is pushed clearly; one that misses it
  // isn't pushed at all. Marbles are dropped straight down through a level fan's box at every few units across it.
  {
    const F = P.FAN, fx = 60, fy = 200, lv = { fixed: [], bells: [], start: { x: 0, y: 0, vx: 0, vy: 0 } }, weak = [], leak = [];
    for (let x = fx + F.S0 - P.R - 8; x <= fx + F.S0 + F.LEN + P.R + 8; x += 4) {
      const Wd = P.build(Object.assign({}, lv, { start: { x, y: fy - 120, vx: 0, vy: 0 } }), [{ k: "fan", x: fx, y: fy, rot: 0 }]);
      Wd.balls[0].y = fy - 120;
      let maxV = 0;
      while (!Wd.done && Wd.n < 240 * 3 && Wd.balls[0].y < fy + 80) { Wd.step(); maxV = Math.max(maxV, Wd.balls[0].vx); }
      // (a marble overlapping the box by 4 units or more must get a clear push; one just grazing the far end gets a
      // smaller one, as the push carries it straight out; one clear of the box gets nothing)
      const inside = x > fx + F.S0 - P.R + 4 && x < fx + F.S0 + F.LEN + P.R - 4, clear = x <= fx + F.S0 - P.R || x >= fx + F.S0 + F.LEN + P.R;
      if (inside && maxV < 100) weak.push(x - fx);
      if (clear && maxV > 1) leak.push(x - fx);
    }
    const ok = !weak.length && !leak.length;
    log(`${ok ? "ok  " : "FAIL"} the fan: every drop through its drawn breeze is pushed hard, every drop outside it isn't` +
      (weak.length ? `\n       too weak at ${weak.join(", ")}` : "") + (leak.length ? `\n       pushed outside the box at ${leak.join(", ")}` : ""));
    if (!ok) bad++;
  }
  log(bad ? `${bad} check(s) need a look.` : `All ${LV.LEVELS.length} levels pass.`);
  const text = out.join("\n");
  if (NODE) { console.log(text); if (bad) process.exitCode = 1; }
  else if (window.__JSRUN) console.log(text);
  else if (typeof document !== "undefined" && document.body) { const pre = document.createElement("pre"); pre.textContent = text; document.body.appendChild(pre); window.__check = text; }
  else console.log(text);
})();
