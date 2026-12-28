// Toot Toot Rally: TRACK CHECK (a test tool, never loaded by the game). Injected into the racer page by track_check.py.
// Everything here only reads the game through its test hooks (window.__racer) and the world objects' own bake(); the
// game's behaviour is never changed. See racer/docs/NEW-TRACK-CHECKLIST.md for what each check is for.
//   TRACK_CHECK.layout(id)    road clearance, props on the ground, props over water or a drop, start grid, hills and
//                             bends, mini-map closure, jumps, parcels and treasures on the road, baked memory
//   TRACK_CHECK.order(id)     draw order: a far picture painted over a nearer one (24 spots round the lap)
//   TRACK_CHECK.items(id)     item visibility: parcels, treasures and a dropped jelly, seen from a little way back
//   TRACK_CHECK.perf(id)      one lap on the autopilot: ms per drawn frame (the python side throttles the CPU and
//                             samples the garbage)
//   TRACK_CHECK.race(id, n)   n races on the autopilot (skill 0.9, the reference line) against the friends
//   TRACK_CHECK.pauseTest(id) real-time: race, pause 5 s, carry on, and look for long frames afterwards
window.TRACK_CHECK = (() => {
  "use strict";
  const R = () => window.__racer;
  const C = { SP: null, WW: null, fresh: {}, bakeMs: {}, last: null, themeWorld: { garden: "SCENE" } };

  // ---------- catch the game's own SP (pictures) and WORLD_W (widths) as a world bakes into them ----------
  function hook() {
    for (const k of Object.keys(window)) {
      let v; try { v = window[k]; } catch (e) { continue; }
      if (k === "SCENE" || !v || typeof v !== "object" || typeof v.bake !== "function" || typeof v.sky !== "function" || typeof v.segment !== "function" || v.__tcHooked) continue;
      const ob = v.bake; v.__tcHooked = true;
      v.bake = function (sp, ww) {
        if (C.SP && sp !== C.SP) return ob.apply(this, arguments);   // a tool baking into its own objects (clip-audit.js): not the game's
        C.SP = sp; C.WW = ww; const before = Object.assign({}, sp), t0 = performance.now();
        const r = ob.apply(this, arguments);
        C.bakeMs[k] = Math.round(performance.now() - t0); C.fresh[k] = Object.keys(sp).filter((q) => sp[q] !== before[q]); C.last = k;
        return r;
      };
    }
  }
  // load a track with its world freshly baked (via the garden, which lets the last world go)
  function load(id) {
    hook(); const r = R(); r.manual = true;
    if (!C.SP) { r.track("harbour"); }
    r.track("garden"); C.last = null;
    r.track(id);
    const T = r.T; if (T.theme !== "garden" && C.last) C.themeWorld[T.theme] = C.last;
    return T;
  }
  const worldOf = (T) => C.themeWorld[T.theme] || null;
  const canvasOf = (kind) => { const v = C.SP && C.SP[kind]; const c = Array.isArray(v) ? v[0] : v; return c && c.getContext ? c : null; };

  // the opaque box of a baked picture (alpha >= 96, rows/columns with at least 2 such pixels)
  const BOX = new WeakMap();
  function box(c) {
    if (BOX.has(c)) return BOX.get(c);
    let r = null;
    try {
      const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data;
      const rowN = new Uint32Array(h), colN = new Uint32Array(w), rowS = new Uint32Array(h); let cnt = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const al = d[(y * w + x) * 4 + 3]; if (al >= 24) rowS[y]++; if (al >= 96) { rowN[y]++; colN[x]++; cnt++; } }
      let t = -1, b = -1, l = -1, rr = -1, foot = -1;
      for (let y = 0; y < h; y++) { if (rowN[y] >= 2) { if (t < 0) t = y; b = y; } if (rowS[y] >= 2) foot = y; }   // foot: the lowest row with anything, a soft shadow included
      for (let x = 0; x < w; x++) if (colN[x] >= 2) { if (l < 0) l = x; rr = x; }
      r = { w, h, t, b, l, r: rr, foot, fill: cnt / (w * h) };
    } catch (e) { r = null; }
    BOX.set(c, r); return r;
  }
  const bump = (o, k, v) => { const e = o[k] || (o[k] = { n: 0, segs: [] }); e.n++; if (e.segs.length < 4) e.segs.push(v.seg); for (const q in v) if (q !== "seg") e[q] = q in e ? Math.min(e[q], v[q]) : v[q]; };

  // ---------- 1. layout: everything that can be checked from the track's data and baked pictures ----------
  function layout(id) {
    const T0 = load(id), world = worldOf(T0);
    const ord = order(id);   // also draws 24 spots round the lap: the world's lazy pieces get made, and we learn which kinds the kits draw
    const T = R().T, K = R().K, N = T.N, SEG = T.SEG, rw = K.roadW, kit = new Set(ord.kit), plain = new Set(ord.plain);
    const shape = R().shape ? R().shape() : { laps: K.laps, legs: null };
    const out = { id, theme: T.theme, world, N, laps: shape.laps, legs: shape.legs, finish: shape.finish, runout: shape.legs ? N - shape.finish : null, draw: K.draw, onRoad: {}, floating: {}, overDrop: {}, noPicture: {}, noWidth: {}, kinds: 0, kit: ord.kit, own: ord.own, order: ord };
    const used = new Set();
    for (let i = 0; i < N; i++) {
      const s = T.segs[i], wall = s.wall || K.wall;
      for (const sp of s.sprites) {
        used.add(sp.kind);
        if (kit.has(sp.kind) || !plain.has(sp.kind)) continue;   // only plain pictures (the game's sprite(), standing on the ground) can be measured; kits and the worlds' own code draw the rest
        const c = canvasOf(sp.kind);
        if (!c) { if (!sp.tie) bump(out.noPicture, sp.kind, { seg: i }); continue; }
        const WWk = C.WW[sp.kind]; if (!WWk) bump(out.noWidth, sp.kind, { seg: i });
        const bx = box(c); if (!bx || bx.b < 0) continue;
        const span = (WWk || 600) / rw, a = sp.x + (bx.l / bx.w - 0.5) * span, b = sp.x + ((bx.r + 1) / bx.w - 0.5) * span;
        const inner = a > 0 ? a : b < 0 ? -b : 0;
        if (!sp.wide) {
          if (inner < 0.92) bump(out.onRoad, sp.kind, { seg: i, inner: +inner.toFixed(2) });
          // standing beyond a bridge deck's edge, or out on the water / over a drop
          const edge = Math.abs(sp.x), side = sp.x < 0 ? "L" : "R";
          if ((s.deck && edge > wall + 0.15) || s.gap) bump(out.overDrop, sp.kind, { seg: i, x: +edge.toFixed(2) });
        }
      }
    }
    // props on the ground: a picture is drawn with its bottom edge on the road's height, so clear rows under the drawing float it
    for (const k of used) {
      if (kit.has(k) || !plain.has(k)) continue;
      const c = canvasOf(k); if (!c) continue; const bx = box(c); if (!bx || bx.b < 0) continue;
      const gap = bx.h - 1 - bx.foot;
      if (gap >= 4 && gap / bx.h > 0.05) out.floating[k] = { gapPx: gap, gapFrac: +(gap / bx.h).toFixed(3), w: bx.w, h: bx.h };
    }
    out.kinds = used.size;
    // start grid: the eight karts stand up to ~10 pieces behind the line; the start should be straight and clear
    const near = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(T.segs[((T.START + i) % N + N) % N]); return r; };
    const grid = near(-12, 40);
    out.start = {
      maxCurve: +Math.max(...grid.map((s) => Math.abs(s.curve))).toFixed(2),
      maxSlope: +Math.max(...grid.map((s) => Math.abs(s.p2.world.y - s.p1.world.y) / SEG)).toFixed(3),
      onRoadProps: grid.reduce((n, s) => n + s.sprites.filter((sp) => !sp.wide && Math.abs(sp.x) < 1).length, 0),
      firstParcel: Math.min(...T.parcels.map((p) => ((p.seg - T.START) % N + N) % N)),
      firstJump: T.jumps && T.jumps.length ? Math.min(...T.jumps.map((j) => ((j.seg - T.START) % N + N) % N)) : null,
      obstaclesNear: T.obstacles ? T.obstacles.list.filter((o) => { const sg = Math.floor(o.z / SEG); const d = ((sg - T.START) % N + N) % N; return d < 60 || d > N - 14; }).map((o) => o.kind) : [],
    };
    // hills and bends: the steepest piece, the sharpest crest (change of slope), the tightest bend; the loop closes
    let maxSlope = 0, maxCrest = 0, maxCurve = 0, prev = null, slopeAt = 0, crestAt = 0;
    const flight = new Set(); for (const j of T.jumps || []) for (let i = j.seg - 2; i < j.seg + 70; i++) flight.add(((i % N) + N) % N);   // the drops under a jump's flight are meant
    for (let i = 0; i < N; i++) {
      const s = T.segs[i], sl = (s.p2.world.y - s.p1.world.y) / SEG;
      if (!flight.has(i) && !s.gap) { if (Math.abs(sl) > maxSlope) { maxSlope = Math.abs(sl); slopeAt = i; } if (prev != null && Math.abs(sl - prev) > maxCrest) { maxCrest = Math.abs(sl - prev); crestAt = i; } }
      prev = sl;
      maxCurve = Math.max(maxCurve, Math.abs(s.curve));
    }
    out.geo = { maxSlope: +maxSlope.toFixed(3), slopeAt, maxCrest: +maxCrest.toFixed(4), crestAt, maxCurve: +maxCurve.toFixed(2),
      heightGap: +Math.abs(T.segs[N - 1].p2.world.y - T.segs[0].p1.world.y).toFixed(1), lapUnits: T.LEN };
    // the mini map is the bends walked and then bent shut: a big closing error means the map is squashed out of shape
    { let tot = 0; for (const s of T.segs) tot += s.curve; const kk = (Math.PI * 2) / tot; let a = 0, x = 0, y = 0, mnx = 0, mxx = 0, mny = 0, mxy = 0;
      for (const s of T.segs) { a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); }
      out.map = { closeErr: +(Math.hypot(x, y) / Math.max(1, Math.max(mxx - mnx, mxy - mny))).toFixed(3), aspect: +(T.mapAspect || 0).toFixed(2), turns: +(tot * kk / (Math.PI * 2)).toFixed(2) }; }
    // jumps: fly at top speed and at the slowest launch; the landing must be on road (not a gap) and the flight sensible
    out.jumps = [];
    if (T.jumps && window.JUMPS) {
      const g = T.gravity || 4200;
      for (const j of T.jumps) {
        const pw = typeof j.power === "function" ? j.power() : j.power;
        const fly = (f) => { const vy = pw * (0.55 + 0.45 * f), v = K.max * f; let wy = 0, vv = vy, z = j.seg * SEG + SEG, t = 0; const y0 = T.segs[j.seg % N].p2.world.y;
          for (; t < 8; t += 1 / 60) { vv -= g / 60; wy += vv / 60; z += v / 60; const s = T.at(z); const ry = s.p1.world.y - y0; if (t > 0.05 && wy <= ry) break; }
          const ls = T.at(z); return { t: +t.toFixed(2), land: ls.i, gap: !!ls.gap, over: Math.round((z - j.seg * SEG) / SEG) }; };
        const top = fly(1), hi = fly(1.36), lo = fly(0.35);
        const wideOver = []; for (let i = j.seg; i <= j.seg + hi.over; i++) for (const sp of T.segs[i % N].sprites) if (sp.wide) wideOver.push(sp.kind);
        out.jumps.push({ seg: j.seg, big: !!j.big, when: !!j.when, gravity: T.gravity || null, top, hi, lo, wideOver: [...new Set(wideOver)] });
      }
    }
    // parcels and treasures sit on the road, not on a gap, and parcel rows leave a lane
    out.items = {
      parcelsOff: T.parcels.filter((p) => Math.abs(p.x) > 0.85).length,
      parcelsOnGap: T.parcels.filter((p) => T.segs[p.seg % N].gap).length,
      parcelRows: [...new Set(T.parcels.map((p) => p.seg))].length,
      // a journey: parcel rows in each leg (from its gate to the next, the last to the finish)
      legRows: shape.legs ? shape.legs.map((l, n) => { const b = n + 1 < shape.legs.length ? shape.legs[n + 1].seg : shape.finish; return [...new Set(T.parcels.filter((p) => p.seg >= l.seg && p.seg < b).map((p) => p.seg))].length; }) : null,
      sweetsOff: T.sweets.filter((w) => Math.abs(w.x) > 0.9).length,
      sweetsOnGap: T.sweets.filter((w) => T.segs[w.seg % N].gap).length,
      sweets: T.sweets.length,
    };
    // baked memory: this world's fresh pictures (all their mip levels), and the biggest canvas side
    const wk = worldOf(T); let bytes = 0, maxSide = 0, maxName = ""; const seen = new Set();   // each canvas once: a name that's another's alias (SP.librib = SP.librib0) costs no memory
    for (const k of (wk && C.fresh[wk]) || []) { const v = C.SP[k]; for (const c of (Array.isArray(v) ? v : [v])) if (c && c.width && !seen.has(c)) { seen.add(c); bytes += c.width * c.height * 4; const m = Math.max(c.width, c.height); if (m > maxSide) { maxSide = m; maxName = k; } } }
    out.mem = { worldMB: Math.round(bytes / 1048576), maxSide, maxName, bakeMs: wk ? C.bakeMs[wk] : null };
    return out;
  }

  // ---------- parking the camera at a spot (like tools/card-shot.js, but the road keeps its parcels) ----------
  const FIXED = { now: 0 };
  let realNow = null, realRandom = null;
  const reseed = () => { FIXED.seed = 12345; };
  function freeze(on) {   // time and dice held still, so two pictures differ only by what we change
    if (on) { realNow = performance.now; realRandom = Math.random; const t = realNow.call(performance); FIXED.now = t; performance.now = () => FIXED.now; reseed(); Math.random = () => ((FIXED.seed = (FIXED.seed * 16807) % 2147483647) / 2147483647); }
    else { if (realNow) performance.now = realNow; if (realRandom) Math.random = realRandom; realNow = realRandom = null; }
  }
  function begin(id, keepKarts) {
    const r = R(); if (!r.T || r.T.id !== id || !C.SP) load(id); r.manual = true; r.auto = true; r.start();
    let n = 0; while (r.state === "count" && n++ < 400) r.steps(1);
    if (!keepKarts) { const ks = r.karts(), p = r.player(); ks.splice(0, ks.length, p); }
    r.shots().length = 0;
    return r;
  }
  function park(r, seg, x, settle) {
    const T = r.T, p = r.player(), SEG = r.SEG, z = (seg + 0.5) * SEG, d = (((z - T.START * SEG) % T.LEN) + T.LEN) % T.LEN;
    for (let i = 0; i < (settle || 40); i++) {
      p.z = z; p.d = d; p.x = x; p.speed = Math.max(p.speed, 0.4 * r.K.max); p.drift.on = false; p.boostT = 0; p.hit = null; p.word = null; p.lean = 0; p.bumpT = 0; p.air = null; if (p.jump) p.jump = null;
      r.steps(1);
    }
    p.z = z; p.d = d; p.x = x; p.boostT = 0; p.drift.on = false; p.hit = null; p.word = null;
  }
  const gameCanvas = () => [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  // (drawImage is watched on the prototype, never by adding and deleting it on the game's own context: that turned the
  // context into a slow "dictionary" object for the rest of the page's life, so every later perf check measured the
  // game far slower and with far more garbage than it really runs: the garden 650 KB a frame instead of about 300)
  const C2D = CanvasRenderingContext2D.prototype;
  function drawLogged(r) {   // one frame, every drawImage noted
    const cv = gameCanvas(), g = cv.getContext("2d"), log = [], orig = C2D.drawImage;
    C2D.drawImage = function (img) { if (this === g) log.push(Array.prototype.slice.call(arguments)); return orig.apply(this, arguments); };
    try { r.steps(0); } finally { C2D.drawImage = orig; }
    return log;
  }
  function pixels() { const cv = gameCanvas(); return cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; }

  // ---------- 2. draw order: far pictures must never be painted over nearer ones ----------
  function order(id, spots) {
    const r = begin(id), T = r.T, N = T.N, cv = gameCanvas(), g = cv.getContext("2d");
    T.parcels.forEach((p) => { p.gone = 999; }); T.sweets.forEach((w) => { w.taken = true; w.back = 99; });   // just the scenery
    const kindOf = new Map();
    for (const k in C.SP) { const v = C.SP[k]; for (const c of (Array.isArray(v) ? v : [v])) if (c && typeof c === "object") kindOf.set(c, k); }
    // Every roadside thing goes through the world's special() first (true: the world drew it with its own code; false:
    // the game's sprite() draws the whole picture standing on the ground). Wrapping it tells us, for every picture drawn,
    // which roadside thing it belongs to and how near that thing is (ww / WORLD_W is its depth scale), and which kinds
    // are plain pictures (their canvas can be measured for road clearance and grounding) or drawn by their own code.
    const th = window[worldOf(T) || "SCENE"] || window.SCENE, KIT = window.SCENE && SCENE.kit, TI = window.TIEINS;
    const kit = new Set(), own = new Set(), plain = new Set(), saved = [];
    let cur = null; const hasSpecial = !!(th && typeof th.special === "function");   // with a special(), draws before the first roadside thing are the sky and road: left out
    const wrap = (obj, name, fn) => { if (obj && typeof obj[name] === "function") { const of = obj[name]; saved.push([obj, name, of]); obj[name] = function () { return fn(of, this, arguments); }; } };
    wrap(th, "special", (of, self, a) => { const sp = a[1]; cur = { k: sp.kind, d: a[4] / ((C.WW && C.WW[sp.kind]) || 600) }; const res = of.apply(self, a); (res ? own : plain).add(sp.kind); return res; });
    wrap(TI, "draw", (of, self, a) => { const sp = a[1]; cur = { k: "tie:" + sp.kind, d: a[4] / ((C.WW && C.WW[sp.kind]) || 600) }; return of.apply(self, a); });
    for (const f of ["fence", "picWalls"]) wrap(KIT, f, (of, self, a) => { const res = of.apply(self, a); if (res !== false && a[1] && a[1].kind) kit.add(a[1].kind); return res; });
    const bad = {}; let draws = 0; spots = spots || 24;
    freeze(true);
    try {
      for (let q = 0; q < spots; q++) {
        const seg = Math.floor((q + 0.5) / spots * N); park(r, seg, 0, 20);
        const list = [], orig = C2D.drawImage; cur = null;
        C2D.drawImage = function (img) {
          const a = arguments; let dx, dy, dw, dh;
          if (this !== g) return orig.apply(this, a);
          if (a.length === 5) { dx = a[1]; dy = a[2]; dw = a[3]; dh = a[4]; } else if (a.length === 9) { dx = a[5]; dy = a[6]; dw = a[7]; dh = a[8]; }
          let who = cur;
          if (!who && !hasSpecial) { const k = kindOf.get(img), ww = k && C.WW && C.WW[k]; if (ww && dw) who = { k, d: dw / ww }; }
          if (who && dw > 6 && dh > 6) list.push({ k: who.k, d: who.d, x0: dx, y0: dy, x1: dx + dw, y1: dy + dh, area: Math.abs(dw * dh) });
          return orig.apply(this, a);
        };
        try { r.steps(0); } finally { C2D.drawImage = orig; }
        draws += list.length;
        for (let j = 1; j < list.length; j++) {
          const b = list[j];
          for (let i = j - 1; i >= 0; i--) {
            const a = list[i]; if (!(b.d < a.d * 0.7) || a.k === b.k) continue;
            const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
            if (ox <= 0 || oy <= 0 || ox * oy < 0.3 * Math.min(a.area, b.area)) continue;
            const key = `${b.k} over ${a.k}`; const e = bad[key] || (bad[key] = { n: 0, segs: [], a: a.k, b: b.k }); e.n++; if (e.segs.length < 3 && !e.segs.includes(seg)) e.segs.push(seg);
            break;
          }
        }
      }
    } finally { freeze(false); for (const [o, n, f] of saved.reverse()) o[n] = f; T.parcels.forEach((p) => { p.gone = 0; }); T.sweets.forEach((w) => { w.taken = false; w.back = 0; }); }
    for (const k in bad) { if (kit.has(bad[k].a) || kit.has(bad[k].b)) delete bad[k]; else { delete bad[k].a; delete bad[k].b; } }
    for (const k of own) plain.delete(k);   // drawn by its own code at least sometimes
    return { id, spots, draws, inversions: bad, kit: [...kit], own: [...own], plain: [...plain] };
  }


  // ---------- 3. item visibility: what you must see (parcels, treasures, a jelly ahead) shows up on the screen ----------
  function diffDraws(a, b) {   // the draws in a that are not in b (by picture)
    const cnt = new Map(); for (const x of b) cnt.set(x[0], (cnt.get(x[0]) || 0) + 1);
    const out = []; for (const x of a) { const n = cnt.get(x[0]) || 0; if (n > 0) cnt.set(x[0], n - 1); else out.push(x); }
    return out;
  }
  function seen(r, hide, show, DPR, imgs) {   // imgs: the item's own pictures (its shadow, glints and sparkles are left out)
    show(); reseed(); const la = drawLogged(r), A = pixels();
    hide(); reseed(); const lb = drawLogged(r), B = pixels();
    show();
    const extra = diffDraws(la, lb); let want = 0;
    for (const a of extra) { const img = a[0]; if (!img || !img.width || (imgs && !imgs.has(img))) continue; const dw = a.length === 9 ? a[7] : a[3], dh = a.length === 9 ? a[8] : a[4]; const bx = box(img); want += Math.abs(dw * dh) * DPR * DPR * (bx ? bx.fill : 0.5); }
    let px = 0, con = 0;
    for (let i = 0; i < A.length; i += 4) { const d = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); if (d > 24) { px++; con += d; } }
    return { vis: want > 0 ? Math.min(1, +(px / want).toFixed(2)) : null, contrast: px ? Math.round(con / px / 3) : 0, px };
  }
  // an item counts as seen if it shows from at least one of a few distances on the way in (an arch passing overhead
  // may cover it for a moment); the best view is kept, and every view is in the JSON
  function best(views) { let b = null; for (const v of views) if (v.vis != null && (!b || v.vis > b.vis)) b = v; return Object.assign({}, b || views[0] || { vis: null, contrast: 0, px: 0 }, { views: views.map((v) => v.vis) }); }
  function items(id) {
    const r = begin(id), T = r.T, N = T.N, DPR = gameCanvas().width / gameCanvas().getBoundingClientRect().width;
    const set = (v) => new Set((Array.isArray(v) ? v : [v]).filter(Boolean));
    const parcelImgs = set(C.SP.parcel), jellyImgs = set(C.SP.jelly), sweetImgs = set(window.TREASURES ? TREASURES.road(TREASURES.forTrack(T.id).id) : null);
    const out = { id, parcels: [], sweets: [], jelly: [] };
    freeze(true);
    try {
      for (const seg of [...new Set(T.parcels.map((p) => p.seg))]) {
        const row = T.parcels.filter((p) => p.seg === seg), views = [];
        for (const back of [30, 20, 12]) {
          park(r, seg - back, 0, 20);
          views.push(seen(r, () => row.forEach((p) => { p.gone = 999; }), () => row.forEach((p) => { p.gone = 0; p.pop = 0; }), DPR, parcelImgs));
        }
        out.parcels.push(Object.assign({ seg }, best(views)));
      }
      // treasure lines: each line (treasures less than 12 pieces apart), from 24, 16 and 10 pieces before its first one
      const lines = []; let cur = null;
      for (const w of T.sweets.slice().sort((a, b) => a.seg - b.seg || a.x - b.x)) { if (!cur || w.seg - cur.last > 12 || !!w.wide !== cur.wide) { cur = { seg: w.seg, last: w.seg, wide: !!w.wide, list: [] }; lines.push(cur); } cur.list.push(w); cur.last = w.seg; }
      for (const L of lines) {
        const views = [];
        for (const back of [24, 16, 10]) {
          park(r, L.seg - back, 0, 20);
          views.push(seen(r, () => L.list.forEach((v) => { v.taken = true; v.back = 99; v.popT = 0; }), () => L.list.forEach((v) => { v.taken = false; v.back = 0; v.popT = 0; }), DPR, sweetImgs));
        }
        out.sweets.push(Object.assign({ seg: L.seg, wide: L.wide }, best(views)));
      }
      // a jelly dropped 8 or 13 pieces ahead, at 12 spots round the lap (tunnels and dark bits included)
      for (let q = 0; q < 12; q++) {
        const seg = Math.floor((q + 0.25) / 12 * N); park(r, seg, 0, 20); const views = [];
        for (const dd of [2600, 1600]) views.push(seen(r, () => { r.shots().length = 0; }, () => { r.shots().length = 0; r.jellyAhead(dd); }, DPR, jellyImgs));
        out.jelly.push(Object.assign({ seg }, best(views)));
      }
    } finally { freeze(false); r.shots().length = 0; }
    return out;
  }

  // ---------- 4. frame cost: one lap on the autopilot, timing every drawn frame ----------
  // warm(id) first: the world's lazy pieces made the way the game makes them under the loading card (world.warm), then
  // a third of a lap driven so every cache is full, as in the second lap of a real race
  async function warm(id) {
    const r = begin(id, true), th = window[worldOf(r.T) || "SCENE"] || window.SCENE;
    if (th && typeof th.warm === "function") await th.warm(() => new Promise((ok) => setTimeout(ok, 0)));
    r.auto = true; const p = r.player(), d0 = p.d; let n = 0;
    while (p.d - d0 < r.T.LEN * 0.35 && n++ < 3000) r.steps(2);
    return { warmed: n };
  }
  // Each frame waits for the browser's next frame (requestAnimationFrame), as the game's own loop does: without that the
  // canvas keeps every drawing call of many frames and pays for them all at once (a 100 ms lump every few frames), which
  // a phone never sees. The time counted is the script's own (2 steps and 1 draw), like the game's own slow-phone rule.
  async function perf(id, opt) {
    opt = opt || {};
    const r = R(), T = r.T, p = r.player(), times = [], step = opt.step || 2, d0 = p && p.d;
    if (!p || T.id !== id) return { id, error: "call warm(id) first" };
    r.auto = true;
    const frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
    let n = 0;
    while (p.d - d0 < T.LEN * (opt.laps || 1) && n++ < 6000) { await frame(); const t0 = performance.now(); r.steps(step); times.push(performance.now() - t0); }
    times.sort((a, b) => a - b);
    const q = (f) => +times[Math.min(times.length - 1, Math.floor(f * times.length))].toFixed(2);
    return { id, frames: times.length, stepsPerFrame: step, mean: +(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2), p50: q(0.5), p95: q(0.95), max: q(0.999) };
  }

  // ---------- 5. balance: races on the autopilot (the reference line) against the friends ----------
  function race(id, n) {
    const res = [];
    for (let k = 0; k < (n || 3); k++) {
      const r = begin(id, true), st = r.stats, s0 = { ow: st.ow || 0, course: st.owCourse || 0, bumps: st.bumpN || 0 };
      const ks = r.karts(), p = r.player(); let guard = 0, stuck = 0;
      const last = ks.map((x) => ({ d: x.d, t: 0 }));
      const lapLen = r.T.laps ? r.T.LEN : Infinity;   // lapped: a whole lap behind (laps only)
      let byRef = null, byWin = null;
      while (guard++ < 2000) {
        r.steps(30);
        const t = r.info().raceT;
        ks.forEach((x, i) => {   // stuck: a kart still racing that hasn't moved 3 road pieces in 6 s
          if (x.finished || x.d - last[i].d > 600) { last[i].d = x.d; last[i].t = t; } else if (t - last[i].t > 6) { stuck++; last[i].t = t; }
        });
        if (byRef == null && p.finished) byRef = ks.filter((x) => x !== p && p.d - x.d >= lapLen).length;
        const w0 = ks.find((x) => x.finished); if (byWin == null && w0) byWin = ks.filter((x) => w0.d - x.d >= lapLen).length;
        if (ks.every((x) => x.finished) || r.state === "results" || r.state === "menu") break;
        if (p.finished && t > p.finishT + 45) break;
        if (t > 400) break;
      }
      const fin = ks.filter((x) => x.finished).sort((a, b) => a.finishT - b.finishT);
      const place = fin.indexOf(p) + 1, win = fin[0], second = fin[1];
      const bots = fin.filter((x) => !x.isPlayer).map((x) => x.finishT);
      res.push({ finished: fin.length, stuck, place: place || 9, refT: p.finished ? +p.finishT.toFixed(2) : null, winT: win ? +win.finishT.toFixed(2) : null,
        gap: p.finished && win ? (win === p ? (second ? +(p.finishT - second.finishT).toFixed(2) : null) : +(p.finishT - win.finishT).toFixed(2)) : null,
        botFast: bots.length ? +Math.min(...bots).toFixed(2) : null, botSlow: bots.length ? +Math.max(...bots).toFixed(2) : null,
        hits: (st.ow || 0) - s0.ow, course: (st.owCourse || 0) - s0.course, bumps: (st.bumpN || 0) - s0.bumps, lappedByRef: byRef || 0, lappedByWinner: byWin || 0 });
    }
    return { id, races: res };
  }

  // ---------- 6. pause: no freezes after a pause (real time, the game's own loop) ----------
  async function pauseTest(id, o) {
    o = o || {};
    const r = R(); load(id); r.manual = false; r.auto = true; r.start();
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    await wait(o.before || 2500);
    document.getElementById("pauseBtn").click();
    await wait(o.paused || 5500);
    document.getElementById("goOn").click();
    const gaps = []; let last = performance.now(), going = true;
    const tick = (t) => { gaps.push(t - last); last = t; if (going) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    await wait(o.after || 7000); going = false;
    r.manual = true;
    const settled = gaps.slice(20);   // the first frames after carrying on may be slow once
    return { id, frames: gaps.length, long: settled.filter((g) => g > 200).length, worst: Math.round(Math.max(0, ...settled)), state: r.state };
  }

  return { layout, order, items, warm, perf, race, pauseTest, load, begin, park, freeze, C };
})();
