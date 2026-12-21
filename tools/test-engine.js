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
    counts[p.clues.length] = (counts[p.clues.length] || 0) + 1;
    p.clues.forEach((c) => (kinds[c.t] = (kinds[c.t] || 0) + 1));
    if (p.text.some((t) => !t || /undefined/.test(t))) { fail++; console.log("BAD TEXT", p.text); }
  }
  console.log(diff, "avg ms", ((Date.now() - t0) / N).toFixed(1), "worst", worst, "clues", JSON.stringify(counts), JSON.stringify(kinds));
  const p = E.generate(diff, 7);
  console.log("  sample", p.r + "x" + p.c, "givens", JSON.stringify(p.givens), "\n   - " + p.text.join("\n   - "));
}
for (const size of ["small", "long", "big"]) for (let i = 0; i < 200; i++) {
  const f = E.makeFree(size, i), G = E.geo(f.r, f.c);
  const bad = f.rules.filter((r) => E.freeTest(G, r, f.target).st !== "ok");
  if (bad.length || f.rules.length < 3) { fail++; console.log("FREE BAD", size, i, bad.map((r) => r.text), f.rules.length); }
  if (i === 3) console.log("free", size, f.rules.map((r) => r.text));
}
console.log(fail ? fail + " FAILURES" : "all good");
if (typeof process !== "undefined") process.exit(fail ? 1 : 0);
