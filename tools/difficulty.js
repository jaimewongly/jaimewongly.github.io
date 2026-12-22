// Difficulty check: node tools/difficulty.js
// For each shape and par band, makes puzzles and reports how long they take to make and how often
// simple strategies solve them: "greedy" always takes the spin that fixes the most horses right now,
// "lookahead" tries every two-spin combination and takes the best. If greedy players breeze through
// Hard, it's too easy; Easy should give way to a few sensible tries.
const E = typeof require !== "undefined" ? require("../js/engine.js") : window.CarouselEngine;
const log = typeof document !== "undefined" ? (s) => { document.body.insertAdjacentHTML("beforeend", "<pre>" + s + "</pre>"); console.log(s); } : console.log;

function greedy(sh, s, R, look, limit = 80) {
  let steps = 0, last = null;
  const moves = E.allMoves(sh);
  while (s !== sh.target && steps < limit) {
    let best = -1, picks = [];
    for (const m of moves) {
      if (last && m[0] === last[0] && m[1] === -last[1]) continue;
      const t = E.spin(sh, s, m[0], m[1]);
      let v = E.score(sh, t);
      if (look) for (const m2 of moves) v = Math.max(v, E.score(sh, E.spin(sh, t, m2[0], m2[1])) - 0.5);
      if (v > best) { best = v; picks = [m]; } else if (v === best) picks.push(m);
    }
    const m = picks[Math.floor(R() * picks.length)];
    s = E.spin(sh, s, m[0], m[1]); last = m; steps++;
  }
  return s === sh.target ? steps : null;
}

const bands = [["duo8", 3, 5], ["duo8", 5, 7], ["trio6", 5, 7], ["trio6", 7, 9], ["duo12", 6, 8], ["trio12", 8, 10], ["trio12", 10, 12], ["trio12", 12, 14]];
for (const name of Object.keys(E.SHAPES)) {
  const sh = E.shape(name);
  log(`${name}: ${sh.spots.length} spots, ${sh.rings.length} carousels, shared ${sh.owners.filter((o) => o.length > 1).length}, min gap ${sh.minGap.toFixed(3)} radii, target ${sh.target}`);
}
(async () => {
for (const [name, lo, hi] of bands) {
  await new Promise((r) => setTimeout(r, 30));
  const sh = E.shape(name), R = E.rng(7);
  let made = 0, t0 = Date.now(), g = 0, l = 0, pars = [], gl = [], ll = [], worst = 0;
  for (let i = 0; i < 30; i++) {
    const a = Date.now();
    const pz = E.generate(name, lo, hi, 1000 + i * 31);
    worst = Math.max(worst, Date.now() - a);
    if (!pz) continue;
    made++; pars.push(pz.par);
    let gs = 0, ls = 0;
    for (let k = 0; k < 10; k++) { const r = greedy(sh, pz.start, R, false); if (r !== null) { gs++; gl.push(r - pz.par); } }
    for (let k = 0; k < 4; k++) { const r = greedy(sh, pz.start, R, true); if (r !== null) { ls++; ll.push(r - pz.par); } }
    g += gs / 10; l += ls / 4;
  }
  const avg = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "-");
  log(`${name} par ${lo}-${hi}: made ${made}/30, avg ${((Date.now() - t0) / 30).toFixed(0)}ms (worst ${worst}ms), par avg ${avg(pars)}; greedy solves ${(100 * g / made).toFixed(0)}% (extra spins ${avg(gl)}), 2-step lookahead solves ${(100 * l / made).toFixed(0)}% (extra ${avg(ll)})`);
}
// how long one hint takes from a messy board (player wandered 6 random spins away from a Hard puzzle)
{
  const sh = E.shape("trio12"), R = E.rng(3);
  const pz = E.generate("trio12", 12, 14, 99);
  let s = pz.start;
  for (let i = 0; i < 6; i++) s = E.spin(sh, s, Math.floor(R() * 3), R() < 0.5 ? 1 : -1);
  for (const cap of [200000, 400000, 800000]) {
    const t = Date.now(), p = E.solve(sh, s, cap);
    log(`hint after wandering, cap ${cap}: ${p ? p.length + " spins" : "gave up"} in ${Date.now() - t}ms`);
  }
}
log("DONE");
})();
