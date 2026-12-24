// Checks the maker: every puzzle has exactly one answer, clue counts, and speed. Run: node tools/test-engine.js
const E = (typeof require !== "undefined") ? require("../js/engine.js") : self.CookieEngine;
let fail = 0;
for (const diff of ["easy", "medium", "hard"]) {
  const counts = {}, kinds = {}; let t0 = Date.now(), worst = 0;
  const N = diff === "hard" ? 200 : 400;
  for (let i = 0; i < N; i++) {
    const s = Date.now();
    const p = E.generate(diff, E.hash(diff + "-" + i));
    worst = Math.max(worst, Date.now() - s);
    const G = E.geo(p.r, p.c);
    const sols = E.solve(G, p.cookies, p.clues, p.givens, 3);
    if (sols.length !== 1 || sols[0].join() !== p.sol.join()) { fail++; console.log("NOT UNIQUE", diff, i, sols.length); }
    if (Object.keys(p.givens).length) { fail++; console.log("HAS GIVENS", diff, i); }
    counts[p.clues.length] = (counts[p.clues.length] || 0) + 1;
    p.clues.forEach((c) => (kinds[c.t] = (kinds[c.t] || 0) + 1));
    if (p.text.some((t) => !t || /undefined/.test(t))) { fail++; console.log("BAD TEXT", p.text); }
  }
  console.log(diff, "avg ms", ((Date.now() - t0) / N).toFixed(1), "worst", worst, "clues", JSON.stringify(counts), JSON.stringify(kinds));
  const p = E.generate(diff, 7);
  console.log("  sample", p.r + "x" + p.c, "givens", JSON.stringify(p.givens), "\n   - " + p.text.join("\n   - "));
}
// the game's own seeds: Orders and a year of Dailies, every difficulty; no cookie may start in the box
{
  const keys = [];
  for (const d of ["easy", "medium", "hard"]) {
    for (let o = 1; o <= 150; o++) keys.push([d, `order-${d}-${o}`]);
    for (let day = 0; day < 365; day += 3) { const t = new Date(Date.UTC(2026, 11, 21) + day * 864e5).toISOString().slice(0, 10); keys.push([d, `daily-${t}-${d}`]); }
  }
  let given = 0, notUnique = 0, worst = 0, sum = 0, hardN = 0, hardClues = {};
  for (const [d, k] of keys) {
    const s = Date.now(), p = E.generate(d, E.hash(k)), ms = Date.now() - s;
    if (d === "hard") { worst = Math.max(worst, ms); sum += ms; hardN++; hardClues[p.clues.length] = (hardClues[p.clues.length] || 0) + 1; }
    if (Object.keys(p.givens).length) given++;
    const sols = E.solve(E.geo(p.r, p.c), p.cookies, p.clues, {}, 3);
    if (sols.length !== 1) notUnique++;
  }
  fail += given + notUnique;
  console.log("game seeds", keys.length, "with givens", given, "not unique (clues alone)", notUnique, "| hard avg ms", (sum / hardN).toFixed(1), "worst", worst, "clues", JSON.stringify(hardClues));
}
for (const size of ["small", "long", "big"]) for (let i = 0; i < 200; i++) {
  const f = E.makeFree(size, i), G = E.geo(f.r, f.c);
  const bad = f.rules.filter((r) => E.freeTest(G, r, f.target).st !== "ok");
  if (bad.length || f.rules.length < 3) { fail++; console.log("FREE BAD", size, i, bad.map((r) => r.text), f.rules.length); }
  if (i === 3) console.log("free", size, f.rules.map((r) => r.text));
}
console.log(fail ? fail + " FAILURES" : "all good");
if (typeof process !== "undefined") process.exit(fail ? 1 : 0);
