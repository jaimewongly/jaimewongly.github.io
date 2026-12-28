// Golf ace bench core: runs in a worker (or page). Needs physics.js + shapes.js + worlds/*.js loaded first.
(function () {
  'use strict';
  const PHY = self.TG_PHYS, PH = PHY.PH, TAU = Math.PI * 2;

  function getHole(wid, i, patch) {
    const h = JSON.parse(JSON.stringify(self.TG_WORLDS[wid].holes[i]));
    if (patch) new Function('h', patch)(h);
    if (wid === 'space') {   // as game.js hole(): the rocket beside the cup is solid
      const xs = h.course.map((p) => p[0]), sd = Math.max(...xs) - h.cup[0] < 52 ? -1 : 1;
      h.bumpers = (h.bumpers || []).concat([{ x: h.cup[0] - sd * 34, y: h.cup[1] - 2, r: 11, kind: 'rocket', feel: 'firm', hide: true }]);
    }
    return PHY.prep(h);
  }

  function timing(h) {
    const ps = [];
    for (const m of h.movers) {
      if (m.type === 'hand') ps.push((m.back ? Math.PI : TAU) / Math.abs(m.speed));
      else if (m.type === 'orbit') ps.push(TAU / ((m.n || 1) * Math.abs(m.speed)));
      else if (m.type === 'platform') { if (!m.r) ps.push(m.period); }
      else if (m.period) ps.push(m.period);
    }
    for (const f of h.puffs) { if (f.period) ps.push(f.period); if (f.spin) ps.push(TAU / Math.abs(f.spin)); }
    for (const c of h.bumpers) { if (c.period) ps.push(c.period); if (c.pulse) ps.push(c.pulse); }
    for (const s of h.bridges) if (s.period) ps.push(s.period);
    if (!ps.length) return 0;
    return Math.min(12, Math.max(...ps));
  }

  function reset(h) { for (const k of ['ramps', 'slopes', 'boosts', 'tiles']) for (const o of h[k]) o.on = false; }

  // one putt from the tee, as the game plays it. rec: keep the path and the events.
  function run(h, deg, p, t0, rec) {
    reset(h);
    const a = (deg * Math.PI) / 180, v = PHY.launch(Math.min(1, Math.max(0.03, p)));
    const b = { x: h.tee[0], y: h.tee[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, nudges: 0, board: null };
    for (const m of h.movers) if (m.type === 'platform') { const q = PHY.platAt(m, t0); if (m.r ? Math.hypot(b.x - q.x, b.y - q.y) < m.r - 2 : Math.abs(b.x - q.x) < m.w / 2 && Math.abs(b.y - q.y) < m.h / 2) { b.board = m; b.caught = true; } }
    const ev = [], cx = h.cup[0], cy = h.cup[1];
    const kinds = rec ? {} : null, path = rec ? [[b.x, b.y]] : null;
    let t = t0, minD = 1e9, moved = false;
    const n = PH.MAX_ROLL / PH.DT;
    for (let i = 0; i < n; i++) {
      ev.length = 0;
      const r = PHY.step(b, h, t, PH.DT, ev);
      t += PH.DT;
      if (rec) { for (const e of ev) kinds[e[0]] = (kinds[e[0]] || 0) + 1; if (i % 4 === 0) path.push([b.x, b.y]); }
      const d = Math.hypot(b.x - cx, b.y - cy); if (d < minD) minD = d;
      if (r === 'sink') { if (rec) path.push([cx, cy]); return { sink: 1, minD: 0, t: t - t0, kinds, path }; }
      if (r === 'out') return { sink: 0, out: 1, minD, kinds, path };
      if (b.vx === 0 && b.vy === 0 && !b.air) {
        const rm = b.ride && !b.ride.r ? Math.abs(PHY.glide(b.ride, t).vx) + Math.abs(PHY.glide(b.ride, t).vy) > 0.5 : false;
        if (rm) moved = true;
        if (!(b.ride && !b.ride.r && (rm || !moved))) return { sink: 0, minD, end: [b.x, b.y], kinds, path };
      }
    }
    return { sink: 0, minD, kinds, path };
  }

  // seeded normal noise, the same for every hole (paired comparisons with fixes)
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const NOISE = (() => { const r = rng(12345), out = []; for (let i = 0; i < 400; i++) { const u1 = r() || 1e-9, u2 = r(), u3 = r() || 1e-9, u4 = r(); out.push([Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2), Math.sqrt(-2 * Math.log(u1)) * Math.sin(TAU * u2), Math.sqrt(-2 * Math.log(u3)) * Math.cos(TAU * u4)]); } return out; })();

  function human(h, deg, p, t0, timed, o) {
    const N = o.samples || 200, sa = o.sa != null ? o.sa : 1.5, sp = o.sp != null ? o.sp : 0.04, st = o.st != null ? o.st : 0.1;
    let k = 0;
    for (let i = 0; i < N; i++) { const z = NOISE[i]; if (run(h, deg + z[0] * sa, p * (1 + z[1] * sp), timed ? t0 + z[2] * st : t0).sink) k++; }
    return k / N;
  }

  const FA = 0.1, FP = 0.004;   // fine grid
  function measure(job) {
    const T0 = Date.now(), o = job.opts || {};
    const h = getHole(job.wid, job.hi, job.patch), P = timing(h), timed = P > 0;
    const K = timed ? (o.phases || 12) : 1, phases = [];
    for (let k = 0; k < K; k++) phases.push(timed ? (P * k) / K + 0.37 : 0);
    const CA = timed ? (o.ca || 1) : (o.ca || 0.5), CP = timed ? (o.cp || 0.025) : (o.cp || 0.02);
    let sims = 0;
    const perPhase = [], dirC = Math.atan2(h.cup[1] - h.tee[1], h.cup[0] - h.tee[0]) * 180 / Math.PI;
    const bad = (deg) => o.fwd && Math.abs(((deg - dirC + 540) % 360) - 180) > o.fwd;
    for (const t0 of phases) {
      const cells = [];
      for (let deg = 0; deg < 360; deg += CA) for (let p = 0.04; p <= 1.0001; p += CP) { if (bad(deg)) continue; const r = run(h, deg, p, t0); sims++; cells.push([r.minD, deg, p]); }
      const fine = new Map();
      const refine = (list, ra, rp) => {
        for (const [, d0, p0] of list) {
          for (let da = -ra; da <= ra + 1e-9; da += FA) for (let dp = -rp; dp <= rp + 1e-9; dp += FP) {
            const ia = Math.round((((d0 + da) % 360) + 360) % 360 / FA), ip = Math.round((p0 + dp) / FP);
            if (ip < 8 || ip > 250 || bad(ia * FA)) continue;
            const key = ia * 1000 + ip; if (fine.has(key)) continue;
            const r = run(h, ia * FA, ip * FP, t0); sims++; fine.set(key, r.minD);
          }
        }
      };
      cells.sort((a, b) => a[0] - b[0]);
      const pick = []; for (const c of cells) { if (c[0] > PH.CUP + 14 || pick.length >= (o.cand || 40)) break; if (!pick.some((q) => Math.abs(q[1] - c[1]) < CA * 1.5 && Math.abs(q[2] - c[2]) < CP * 1.5)) pick.push(c); }
      refine(pick, CA, CP);
      // second round: around fine aces / nearest misses
      const f2 = [...fine.entries()].sort((a, b) => a[1] - b[1]).slice(0, 30).map(([k, d]) => [d, Math.floor(k / 1000) * FA, (k % 1000) * FP]);
      refine(f2, 0.6, 0.024);
      const aces = [...fine.entries()].filter(([, d]) => d === 0).map(([k]) => [Math.floor(k / 1000), k % 1000]);
      perPhase.push({ t0, aces, best: cells[0] });
    }
    // human rate: candidates = ace fine points with most ace neighbours, per phase
    let best = { rate: 0 }, totalAce = 0, phasesWithAce = 0, maxArea = 0;
    for (const ph of perPhase) {
      const A = ph.aces; totalAce += A.length; if (A.length) phasesWithAce++;
      maxArea = Math.max(maxArea, A.length);
      if (!A.length) continue;
      const set = new Set(A.map(([a, p]) => a * 1000 + p));
      const score = A.map(([a, p]) => { let s = 0; for (let da = -10; da <= 10; da += 2) for (let dp = -10; dp <= 10; dp += 2) if (set.has(((a + da + 3600) % 3600) * 1000 + p + dp)) s++; return [s, a, p]; }).sort((x, y) => y[0] - x[0]);
      const cand = []; for (const c of score) { if (cand.length >= (o.hc || 6)) break; if (!cand.some((q) => Math.abs(q[1] - c[1]) < 5 && Math.abs(q[2] - c[2]) < 5)) cand.push(c); }
      for (const [, a, p] of cand) { const rate = human(h, a * FA, p * FP, ph.t0, timed, o); sims += o.samples || 200; if (rate > best.rate || best.deg == null) best = { rate, deg: a * FA, power: p * FP, t0: ph.t0 }; }
    }
    // window at the best phase: angle width at its power, power range at its angle
    let rec = null, widthA = 0, widthP = 0, area = 0;
    if (best.deg != null) {
      const ph = perPhase.find((q) => q.t0 === best.t0), set = new Set(ph.aces.map(([a, p]) => a * 1000 + p));
      area = ph.aces.length * FA * FP * 100;   // degrees x power-percent
      const ia = Math.round(best.deg / FA), ip = Math.round(best.power / FP);
      let l = 0, r = 0; while (set.has(((ia - l - 1 + 3600) % 3600) * 1000 + ip)) l++; while (set.has(((ia + r + 1) % 3600) * 1000 + ip)) r++; widthA = (l + r + 1) * FA;
      let d = 0, u = 0; while (set.has(ia * 1000 + ip - d - 1)) d++; while (set.has(ia * 1000 + ip + u + 1)) u++; widthP = (d + u + 1) * FP * 100;
      const rr = run(h, best.deg, best.power, best.t0, true);
      const inWell = h.wells.length && rr.path.some(([x, y]) => h.wells.some((w) => Math.hypot(x - w.x, y - w.y) < w.r * 0.8));
      const onSlope = h.slopes.length && rr.path.some(([x, y]) => h.slopes.some((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h));
      rec = { kinds: rr.kinds, path: rr.path.map(([x, y]) => [Math.round(x), Math.round(y)]), inWell: !!inWell, onSlope: !!onSlope, t: rr.t };
    }
    return {
      wid: job.wid, hi: job.hi, name: h.name, par: h.par, timed, period: P, phases: K, phasesWithAce, totalAce,
      area: +area.toFixed(3), maxAreaCells: maxArea, widthA: +widthA.toFixed(1), widthP: +widthP.toFixed(1),
      rate: best.rate, best: best.deg != null ? { deg: +best.deg.toFixed(1), power: +best.power.toFixed(3), t0: +best.t0.toFixed(2) } : null,
      rec, nearest: perPhase.map((q) => +q.best[0].toFixed(1)), sims, ms: Date.now() - T0, patched: !!job.patch,
    };
  }
  self.BENCH = { getHole, timing, run, human, measure };
})();
