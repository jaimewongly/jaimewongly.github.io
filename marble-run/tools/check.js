// Marble Run level check. Proves every level can be won, and that it can't be won for nothing:
//  1. the recorded build (level.sol) is legal (cells free, pieces from the tray) and wins with the real physics
//  2. the empty board does NOT win
//  3. trivial tries do NOT win: the whole tray dropped in unturned, row by row from the top left, and the recorded
//     build with every piece left unturned (when that differs from the recorded build)
//  4. forgiveness: each piece of the recorded build nudged one cell (4 ways) or one turn (2 ways); how many still win
// Run it with Node (node tools/check.js), or open tools/check.html in a browser (the result shows on the page).
(function () {
  const NODE = typeof module !== "undefined" && typeof require !== "undefined";
  const P = NODE ? require("../js/physics.js") : window.MR_PHYS;
  const LV = NODE ? require("../js/levels.js") : window.MR_LEVELS;
  const out = [], log = (s) => out.push(s);
  let bad = 0;
  const asPlaced = (sol) => sol.map(([k, c, r, rot]) => ({ k, c, r, rot }));
  LV.LEVELS.forEach((lv, n) => {
    const name = `${n + 1}. ${lv.id} ${lv.name}`, sol = asPlaced(lv.sol || []), probs = [];
    // 1. legal and winning
    const bl = P.blocked(lv), taken = new Set(), used = {};
    sol.forEach((p) => {
      if (!P.fits(lv, p.k, p.c, p.r, taken, bl)) probs.push(`${p.k} at ${p.c},${p.r} doesn't fit`);
      taken.add(p.c + "," + p.r); used[p.k] = (used[p.k] || 0) + 1;
    });
    Object.entries(used).forEach(([k, c]) => { if (c > (lv.tray[k] | 0)) probs.push(`uses ${c} ${k}, the tray has ${lv.tray[k] | 0}`); });
    if (!lv.bells || !lv.bells.length) probs.push("no bells");
    const W = P.run(lv, sol);
    if (!W.won) probs.push(`recorded build does NOT win (${W.reason})`);
    // 2. empty board
    if (P.run(lv, []).won) probs.push("the EMPTY board wins");
    // 3. trivial tries
    const all = []; Object.entries(lv.tray).forEach(([k, c]) => { for (let i = 0; i < c; i++) all.push(k); });
    const dump = [], t2 = new Set();
    for (let r = 0; r < P.ROWS && dump.length < all.length; r++) for (let c = 0; c < P.COLS && dump.length < all.length; c++) {
      const k = all[dump.length];
      if (P.fits(lv, k, c, r, t2, bl)) { dump.push({ k, c, r, rot: 0 }); t2.add(c + "," + r); }
    }
    if (P.run(lv, dump).won) probs.push("the tray dropped in unturned (top left) wins");
    const flat = sol.map((p) => Object.assign({}, p, { rot: 0 }));
    if (sol.some((p) => p.rot) && P.run(lv, flat).won) probs.push("the recorded build left unturned wins");
    // 4. forgiveness
    let tries = 0, wins = 0;
    sol.forEach((p, i) => {
      const nudges = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      nudges.forEach(([dc, dr, dt]) => {
        const turns = P.TURNS[p.k];
        if (dt && turns < 2) return;
        const q = { k: p.k, c: p.c + dc, r: p.r + dr, rot: ((p.rot + dt) % turns + turns) % turns };
        const others = new Set(sol.filter((_, j) => j !== i).map((o) => o.c + "," + o.r));
        if (!P.fits(lv, q.k, q.c, q.r, others, bl)) return;
        tries++; if (P.run(lv, sol.map((o, j) => (j === i ? q : o))).won) wins++;
      });
    });
    const bonus = lv.bonus || all.length;
    log(`${probs.length ? "FAIL" : "ok  "} ${name}: ${W.won ? `wins in ${W.wonAt.toFixed(1)} s` : "-"}, ${sol.length} piece${sol.length === 1 ? "" : "s"} (bonus ${bonus}), nudged builds still winning ${wins}/${tries}` + (probs.length ? "\n       " + probs.join("\n       ") : ""));
    if (probs.length) bad++;
  });
  log(bad ? `${bad} level(s) need a look.` : `All ${LV.LEVELS.length} levels pass.`);
  const text = out.join("\n");
  if (NODE) { console.log(text); if (bad) process.exitCode = 1; }
  else if (window.__JSRUN) console.log(text);
  else if (typeof document !== "undefined" && document.body) { const pre = document.createElement("pre"); pre.textContent = text; document.body.appendChild(pre); window.__check = text; }
  else console.log(text);
})();
