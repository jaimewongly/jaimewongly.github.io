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
    for (const w of h.devils || []) if (w.period) ps.push(w.period);
    if (!ps.length) return 0;
    return Math.min(12, Math.max(...ps));
  }

  function reset(h) { for (const k of ['ramps', 'slopes', 'boosts', 'tiles']) for (const o of h[k]) o.on = false; if (PHY.reset) PHY.reset(h); }

  // one putt from the tee, as the game plays it. rec: keep the path and the events.
  function run(h, deg, p, t0, rec) {
    reset(h);
    const a = (deg * Math.PI) / 180, v = PHY.launch(Math.min(PH.PMAX || 1, Math.max(0.03, p)));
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
      for (let deg = 0; deg < 360; deg += CA) for (let p = 0.04; p <= (o.pmax || PH.PMAX || 1) + 0.0001; p += CP) { if (bad(deg)) continue; const r = run(h, deg, p, t0); sims++; cells.push([r.minD, deg, p]); }
      const fine = new Map();
      const refine = (list, ra, rp) => {
        for (const [, d0, p0] of list) {
          for (let da = -ra; da <= ra + 1e-9; da += FA) for (let dp = -rp; dp <= rp + 1e-9; dp += FP) {
            const ia = Math.round((((d0 + da) % 360) + 360) % 360 / FA), ip = Math.round((p0 + dp) / FP);
            if (ip < 8 || ip > Math.round((o.pmax || PH.PMAX || 1) / FP) || bad(ia * FA)) continue;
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
  // ---- the par bench: a careful ordinary player. Each stroke it tries a sweep of putts, keeps the few that end
  // nearest the cup (by the walking distance round walls and water), plays the steadiest of them with human noise,
  // and carries on from where the ball stops, until it sinks (at most 10 strokes). trials rounds per hole.
  function field(h) {
    const S = 4, NX = 90, NY = 150, D = new Float32Array(NX * NY).fill(1e9), ok = new Uint8Array(NX * NY);
    const inP = PHY.inPoly;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = i * S + 2, y = j * S + 2;
      let f = inP(h.course, x, y);
      if (f) for (const d of h.drops) if (inP(d, x, y) && !h.bridges.some((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h)) { f = false; break; }
      if (f) for (const e of h.edges) { if (e.open) continue; const [qx, qy] = PHY.segClosest(x, y, e[0], e[1], e[2], e[3]); if (Math.hypot(x - qx, y - qy) < 3) { f = false; break; } }
      ok[j * NX + i] = f ? 1 : 0;
    }
    const ci = Math.max(0, Math.min(NX - 1, Math.floor(h.cup[0] / S))), cj = Math.max(0, Math.min(NY - 1, Math.floor(h.cup[1] / S)));
    // Dijkstra-lite: a bucket queue on 8 neighbours
    const q = [[ci, cj]]; D[cj * NX + ci] = 0; let head = 0;
    const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    while (head < q.length) {
      const [i, j] = q[head++], d0 = D[j * NX + i];
      for (const [di, dj, c] of N8) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NY || !ok[b * NX + a]) continue; const nd = d0 + c * S; if (nd < D[b * NX + a] - 0.01) { D[b * NX + a] = nd; q.push([a, b]); } }
    }
    return (x, y) => { const i = Math.max(0, Math.min(NX - 1, Math.floor(x / S))), j = Math.max(0, Math.min(NY - 1, Math.floor(y / S))); const v = D[j * NX + i]; return v < 1e8 ? v : 2000; };
  }
  function putt(h, x, y, deg, p, t0) {   // one putt from (x, y), the hole's state carried on (bales, gates)
    for (const k of ['ramps', 'slopes', 'boosts', 'tiles']) for (const o of h[k]) o.on = false;
    const a = (deg * Math.PI) / 180, v = PHY.launch(p), b = { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, nudges: 0, board: null }, ev = [];
    let t = t0, moved = false;
    for (let i = 0, n = PH.MAX_ROLL / PH.DT; i < n; i++) {
      ev.length = 0; const r = PHY.step(b, h, t, PH.DT, ev); t += PH.DT;
      if (r === 'sink') return { sink: 1, x: h.cup[0], y: h.cup[1], t };
      if (r === 'out') return { out: 1, x, y, t };
      if (b.vx === 0 && b.vy === 0 && !b.air) {
        const rm = b.ride && !b.ride.r ? Math.abs(PHY.glide(b.ride, t).vx) + Math.abs(PHY.glide(b.ride, t).vy) > 0.5 : false;
        if (rm) moved = true;
        if (!(b.ride && !b.ride.r && (rm || !moved))) return { x: b.x, y: b.y, t };
      }
    }
    return { x: b.x, y: b.y, t };
  }
  // a player reads the tip: stepping on a footprint that opens the way counts as getting closer
  const pressed = (h) => (h.buttons || []).filter((q) => q.down).length + (h.topples || []).filter((r) => r.t0 != null).length;   // (knocking a run of toppling blocks counts too)
  function parBot(job) {
    const T0 = Date.now(), o = job.opts || {}, h = getHole(job.wid, job.hi, job.patch), dist = field(h), P = timing(h);
    const trials = o.trials || 10, r = rng(777 + job.hi * 31), gauss = () => { const u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
    const scores = [], firsts = [];
    for (let k = 0; k < trials; k++) {
      PHY.reset(h); reset(h);
      let x = h.tee[0], y = h.tee[1], t = P ? P * r() : 0, n = 0;
      while (n < 10) {
        n++;
        const kept = PHY.keep(h), cand = [];
        for (let deg = 0; deg < 360; deg += o.da || 4) for (let p = 0.08; p <= PH.PMAX + 1e-6; p += o.dp || 0.07) {
          const q = putt(h, x, y, deg, p, t), pr = pressed(h); PHY.restore(h, kept);
          cand.push([(q.sink ? -50 : q.out ? dist(x, y) + 60 : dist(q.x, q.y)) - 150 * (pr - pressed(h)), deg, p]);
        }
        cand.sort((a, b) => a[0] - b[0]);
        let best = null;
        for (const [, deg, p] of cand.slice(0, 6)) {   // the steadiest of the best few, under a little noise
          let sum = 0;
          for (let i = 0; i < 6; i++) { const z = NOISE[(i * 7 + n) % 400]; const q = putt(h, x, y, deg + z[0] * 1.5, p * (1 + z[1] * 0.04), t + (P ? z[2] * 0.1 : 0)); const pr = pressed(h); PHY.restore(h, kept); sum += (q.sink ? -50 : q.out ? dist(x, y) + 60 : dist(q.x, q.y)) - 150 * (pr - pressed(h)); }
          if (!best || sum < best[0]) best = [sum, deg, p];
        }
        const q = putt(h, x, y, best[1] + gauss() * 1.5, best[2] * (1 + gauss() * 0.04), t + (P ? gauss() * 0.1 : 0));
        if (n === 1) firsts.push(+best[2].toFixed(2));
        if (q.sink) break;
        x = q.x; y = q.y; t = q.t + 1 + r() * (P || 1);
      }
      scores.push(n);
    }
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    return { wid: job.wid, hi: job.hi, name: h.name, par: h.par, scores, mean: +mean.toFixed(2), parRate: scores.filter((v) => v <= h.par).length / scores.length,
      aces: scores.filter((v) => v === 1).length, worst: Math.max(...scores), firstPower: firsts, ms: Date.now() - T0 };
  }

  // ---- the tunnel check: hard putts in every direction; does the ball's middle ever cross a rail or a wall?
  function cross(ax, ay, bx, by, cx, cy, dx, dy) {
    const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(d) < 1e-9) return false;
    const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
    return u > 0 && u < 1 && v > 0 && v < 1;
  }
  function tunnel(job) {
    const T0 = Date.now(), o = job.opts || {}, h = getHole(job.wid, job.hi, job.patch), P = timing(h), bad = [], powers = o.powers || [0.8, 1, 1.15, 1.3];
    let sims = 0, outs = 0;
    for (const t0 of P ? [0.37, P * 0.33 + 0.37, P * 0.66 + 0.37] : [0]) for (let deg = 0; deg < 360; deg += o.da || 2) for (const p of powers) {
      reset(h);
      const a = (deg * Math.PI) / 180, v = PHY.launch(p), b = { x: h.tee[0], y: h.tee[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, nudges: 0, board: null }, ev = [];
      let t = t0; sims++;
      for (let i = 0, n = PH.MAX_ROLL / PH.DT; i < n; i++) {
        const x0 = b.x, y0 = b.y; ev.length = 0;
        const r = PHY.step(b, h, t, PH.DT, ev); t += PH.DT;
        if (r === 'sink') break;
        if (r === 'out') { if (!h.drops.some((d) => PHY.inPoly(d, b.x, b.y))) { outs++; if (bad.length < 6) bad.push({ deg, p, kind: 'left the course', at: [Math.round(b.x), Math.round(b.y)] }); } break; }
        if (ev.some((e) => e[0] === 'tunnel')) continue;
        for (const e of h.edges) if (!e.open && cross(x0, y0, b.x, b.y, e[0], e[1], e[2], e[3])) { if (bad.length < 6) bad.push({ deg, p, kind: 'crossed a wall', at: [Math.round(b.x), Math.round(b.y)], ev: ev.map((q) => q[0]) }); outs++; break; }
        for (const g of h.gates || []) if (!g.open && cross(x0, y0, b.x, b.y, g.ax, g.ay, g.bx, g.by)) { outs++; if (bad.length < 6) bad.push({ deg, p, kind: 'crossed a gate', at: [Math.round(b.x), Math.round(b.y)] }); break; }
        for (const r of h.topples || []) {   // a toppling-block run's standing part (the first block may be knocked through)
          const s0 = r.t0 == null ? r.blk : r.blk + (t - r.t0) * r.v; let hit = false;
          for (let i = 0; i < r.pts.length - 1 && !hit; i++) { if (r.cum[i + 1] <= s0) continue; const f = Math.max(0, (s0 - r.cum[i]) / (r.cum[i + 1] - r.cum[i])), [ax, ay] = r.pts[i], [bx, by] = r.pts[i + 1];
            if (cross(x0, y0, b.x, b.y, ax + (bx - ax) * f, ay + (by - ay) * f, bx, by)) hit = true; }
          if (hit) { outs++; if (bad.length < 6) bad.push({ deg, p, kind: 'crossed standing blocks', at: [Math.round(b.x), Math.round(b.y)] }); break; }
        }
        if (b.vx === 0 && b.vy === 0 && !b.air && !b.ride) break;
      }
    }
    return { wid: job.wid, hi: job.hi, name: h.name, sims, fails: outs, bad, ms: Date.now() - T0 };
  }
  self.BENCH = { getHole, timing, run, human, measure, parBot, tunnel, field };
})();
