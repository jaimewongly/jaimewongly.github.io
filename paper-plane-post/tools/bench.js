// Paper Plane Post bench: for each delivery and each plane, the fewest throws that get the letter in (a search over
// aim and power from the start, then from where the first throws come to rest). Every delivery must be beatable with
// every plane; par is set from the plane it favours. Open tools/bench.html and run PPB.all() (or PPB.one("roofs-1")).
window.PPB = (() => {
  "use strict";
  const P = PPP_PHYS;
  const find = (id) => { for (const n of PPP_LEVELS) for (const d of n.deliveries) if (d.id === id) return d; return null; };
  const D2R = Math.PI / 180;
  function fan(L, kind, x, y, opt = {}) {
    const res = [], A0 = opt.a0 == null ? -40 : opt.a0, A1 = opt.a1 == null ? 88 : opt.a1, da = opt.da || 3, dp = opt.dp || 0.05;
    const loops = P.PLANES[kind].loop ? (opt.loops || [null, 0.35, 0.7, 1.1]) : [null];
    for (let a = A0; a <= A1; a += da) for (let p = dp; p <= 1.0001; p += dp) for (const lt of loops) {
      const r = P.simulate(L, kind, x, y, a * D2R, p, { loopAt: lt });
      res.push({ a, p: +p.toFixed(3), lt, end: r.end, rest: r.rest, hoops: r.hoops });
    }
    return res;
  }
  // the most forgiving one-throw shot: an "in" whose neighbours (aim +-da, power +-dp) are mostly "in" too
  function bestShot(res) {
    const ins = res.filter((r) => r.end === "in");
    if (!ins.length) return null;
    const key = (r) => `${r.a}|${r.p}|${r.lt}`, set = new Set(ins.map(key));
    let best = null, bs = -1;
    for (const r of ins) {
      let s = 0; for (const da of [-6, -3, 0, 3, 6]) for (const dp of [-0.1, -0.05, 0, 0.05, 0.1]) if (set.has(`${r.a + da}|${+(r.p + dp).toFixed(3)}|${r.lt}`)) s++;
      if (s > bs) { bs = s; best = r; }
    }
    return { a: best.a, p: best.p, lt: best.lt, score: bs };
  }
  function analyse(d, kinds = ["dart", "glider", "looper"], opt = {}) {
    const L = P.build(d), out = {};
    for (const k of kinds) {
      const t0 = performance.now();
      const first = fan(L, k, d.start[0], d.start[1], opt);
      const ins = first.filter((r) => r.end === "in").length;
      let min = ins ? 1 : null, two = 0;
      if (!ins && opt.deep !== false) {
        // where can a first throw come to rest? bucket them, keep the ones nearest the window, try again from each
        const W = d.win, wx = W.x + W.w / 2, wy = W.y + W.h / 2, seen = new Map();
        first.forEach((r) => { if (r.end === "rest" && r.rest) { const kk = Math.round(r.rest[0] / 30) + "," + Math.round(r.rest[1] / 30); if (!seen.has(kk)) seen.set(kk, r.rest); } });
        const spots = [...seen.values()].sort((a, b) => Math.hypot(a[0] - wx, a[1] - wy) - Math.hypot(b[0] - wx, b[1] - wy)).slice(0, opt.spots || 10);
        for (const s of spots) {
          const r2 = fan(L, k, s[0], s[1], { a0: -60, a1: 240, da: 4, dp: 0.07, loops: [null, 0.5] });
          const n = r2.filter((r) => r.end === "in").length;
          if (n) { two += n; min = 2; }
        }
      }
      out[k] = { min, ins, of: first.length, two, best: bestShot(first), ms: Math.round(performance.now() - t0) };
    }
    return out;
  }
  function one(id, opt) { const d = find(id); const r = analyse(d, undefined, opt); return id + " par " + d.par + " fav " + d.fav + "\n" + Object.entries(r).map(([k, v]) => `  ${k}: min ${v.min} (${v.ins}/${v.of} one-throw, ${v.two} two-throw) best ${JSON.stringify(v.best)} ${v.ms}ms`).join("\n"); }
  function all(opt) { const out = []; for (const n of PPP_LEVELS) for (const d of n.deliveries) out.push(one(d.id, opt)); return out.join("\n"); }
  return { fan, analyse, one, all, find, bestShot };
})();
