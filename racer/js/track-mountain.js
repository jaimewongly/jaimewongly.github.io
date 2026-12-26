// Toot Toot Rally: Rocky Mountain Trek (Cup 2), a mountain drive in the Rockies (Jaime lives in Alberta).
// Built the same way as the other tracks (js/track.js, js/track-west.js): a long list of short road pieces with a bend
// and a height each. Every piece also knows its zone (village, forest, cliff, ridge, tunnel, lake), which side the
// mountain is on, whether the railway runs beside it (s.rail, road half-widths out) and how far the glacier lake is.
// The lap: the log-cabin village and the lodge, a pine forest and the wooden creek bridge by the waterfall, then the
// switchbacks: hairpin after hairpin climbing round the mountain, up to the ridge where the railway joins you. Then the
// long railway TUNNEL through the peak: dark rock, a row of warm lamps passing over you, the music muffled. You pop out
// high above the turquoise glacier lake, and wind all the way down beside it, past a second waterfall, home.
// The railway: once a lap a little train comes the other way on the line beside the road (it toots as it goes by).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "forest", deck: false, hill: 0, lake: 60, rail: 0,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  const at = {};
  const mark = (name) => { at[name] = segs.length; };
  mark("start");   road(0, 110, 0, 0, 0);          // the village: log cabins, the lodge, the start arch
  mark("meadow");  road(30, 60, 30, 2.2, 2);       // an easy right through the pines
  mark("creek");   road(10, 90, 10, 0, 0);         // the wooden bridge over the creek, the waterfall beside it
  mark("sw1");     road(40, 60, 40, -5.2, 8);      // switchback one: a big climbing hairpin, left
  mark("leg1");    road(20, 60, 20, 0, 6);         //   a straight climb along the cliff
  mark("sw2");     road(40, 60, 40, 5.4, 8);       // switchback two: hairpin right
  mark("leg2");    road(30, 40, 30, -3.0, 5);      //   a climbing kink left
  mark("sw3");     road(40, 70, 40, 5.0, 6);       // switchback three: hairpin right, nearly at the top
  mark("ridge");   road(20, 80, 20, 1.4, 2);       // the ridge: snow by the road, the railway joins on the right
  mark("tunnel");  road(12, 196, 12, 1.1, 0);      // the railway tunnel through the peak (a gentle bend: the exit hides)
  mark("vista");   road(10, 80, 10, 0, -10);       // pop out: down towards the glacier lake on the left
  mark("lakeside"); road(50, 190, 50, 3.0, -18);   // the long sweeping descent beside the lake
  mark("falls");   road(30, 50, 30, -3.2, -6);     // an S past the second waterfall
  road(30, 50, 30, 3.2, 0);
  mark("home");    road(40, 70, 40, 2.6, 0);       // round home into the village
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  range(at.start - 40, at.meadow + 10, (s) => { s.zone = "village"; });
  range(at.home + 120, N + 40, (s) => { s.zone = "village"; });
  range(at.creek, at.sw1, (s) => { s.deck = true; s.wall = 1.2; s.zone = "bridge"; });
  // the switchbacks: the mountain on the inside of each hairpin, the drop on the outside
  range(at.sw1, at.ridge, (s) => { s.zone = "cliff"; s.hill = s.curve < -0.5 ? -1 : s.curve > 0.5 ? 1 : -1; });
  range(at.ridge, at.tunnel, (s) => { s.zone = "ridge"; s.hill = -1; });
  // the mountain road is narrow: the rock wall on one side, the guard rail over the drop on the other
  range(at.sw1, at.tunnel, (s) => { s.wall = 1.6; });
  range(at.tunnel, at.vista, (s) => { s.zone = "tunnel"; s.wall = 1.5; });
  range(at.vista, at.falls, (s) => { s.zone = "lake"; });
  // the glacier lake on the left, closest at the bottom of the descent
  range(at.vista, at.vista + 100, (s, i) => { s.lake = 2.5 + 2.1 * Math.min(1, (i - at.vista) / 100); });   // right there as you pop out
  range(at.vista + 100, at.falls, (s, i) => { const p = (i - at.vista - 100) / (at.falls - at.vista - 100); s.lake = 4.6 - 1.6 * Math.sin(p * Math.PI); });
  range(at.falls, at.falls + 30, (s, i) => { s.lake = 4.6 + (i - at.falls) * 0.6; });
  // the railway: on the right from the ridge, through the tunnel, down beside the lake
  const RAIL = 2.2, RAIL0 = at.ridge + 16, RAIL1 = at.falls + 20;
  range(RAIL0, RAIL1, (s) => { s.rail = RAIL; });
  // the tunnel's lamps: one every 24 road pieces (lamp = 0 right under one; the light pools on the road use it)
  const LAMP = 24;   // (Jaime: "like strobing" at 6: now a lamp every 24 pieces, under 3 a second even at full boost)
  range(at.tunnel, at.vista, (s, i) => { s.lamp = (i - at.tunnel) % LAMP; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const PINES = ["pine0", "pine1", "pine2"];
  const gN = { "-1": 0, "1": 0 };   // the cable rail's posts, numbered along each side (a gap every sixth span)
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (s.deck) { if (i % 6 === 0) { S(i, "mrail", -1.3); S(i, "mrail", 1.3); } continue; }
    if (s.zone === "tunnel") continue;   // the tunnel's rings are placed below
    if (s.zone === "village") continue;   // placed by hand below
    for (const side of [-1, 1]) {
      const r = rnd();
      if (s.zone === "cliff" || s.zone === "ridge") {
        if (side === s.hill) {   // the mountain side: a towering rock wall right beside the road (an overhang now and then)
          const wallHere = true;
          if (wallHere) S(i, (i % 39 === 0 && s.zone === "cliff") ? "cwall3" : "cwall" + Math.floor(rnd() * 3), side * (1.86 + rnd() * 0.06));
          if (wallHere && rnd() < 0.25) S(i + 1, "cwall" + Math.floor(rnd() * 3), side * (1.9 + rnd() * 0.08));
          if (r < 0.1) S(i, "aflowers", side * 1.36);
        } else {   // the drop: a low post-and-cable rail (gaps now and then, so you see the lake), pine tops poking up from far below, the valley beyond
          const n = gN[side]++; S(i, "guard", side * 1.62, { n, gap: n % 6 === 5 });
          if (!s.rail) for (let k = 0; k < 2; k++) if (rnd() < 0.45) S(i, "deep", side * (2.1 + rnd() * 3.6), { v: Math.floor(rnd() * 3), d: 1200 + rnd() * 2400 });
        }
        if (s.zone === "ridge" && rnd() < 0.08 && side === s.hill) S(i, "snowbank", side * 1.5);
        continue;
      }
      if (s.zone === "lake" && side < 0 && s.lake < 30) {   // the lake shore: a few pines and flowers, then water
        if (r < 0.1 && s.lake > 3.4) S(i, PINES[Math.floor(rnd() * 3)], -(1.9 + rnd() * (s.lake - 2.6)));
        else if (r < 0.16) S(i, "aflowers", -(1.5 + rnd() * 0.4));
        continue;
      }
      if (side > 0 && s.rail) {   // the railway side: telegraph poles beside the line, pines beyond it
        if (i % 12 === 0) S(i, "pole", RAIL + 0.75);
        if (r < 0.3) S(i, PINES[Math.floor(rnd() * 3)], RAIL + 1.3 + rnd() * 3);
        continue;
      }
      // the pine forest: lots of pines, flowers by the kerb, a few boulders
      if (r < 0.42) S(i, PINES[Math.floor(rnd() * 3)], side * (2.2 + rnd() * 3.6));
      else if (r < 0.5) S(i, "boulder", side * (2.4 + rnd() * 2.5));
      if (rnd() < 0.06) S(i, "aflowers", side * (1.55 + rnd() * 0.3));
    }
  }
  // bend signs on the outside of every proper bend (not in the tunnel)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !seg(i + 6).deck && seg(i + 6).zone !== "tunnel") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // the village: log cabins with smoking chimneys, the lodge, a woodpile, the welcome sign, bunting over the road
  const village = (i0, lodge) => {
    S(i0 + 8, "cabin0", 3.2); S(i0 + 12, "cabin1", -3.3);
    if (lodge) S(i0 + 34, "lodge", -3.6); else S(i0 + 34, "cabin0", -3.3);
    S(i0 + 30, "cabin1", 3.3); S(i0 + 52, "cabin0", 3.25); S(i0 + 58, "cabin1", -3.3);
    for (let k = 0; k < 5; k++) S(i0 + 4 + k * 14, k % 2 ? "woodpile" : "lamp", (k % 2 ? 1 : -1) * 1.8);
    [i0 + 20, i0 + 62].forEach((i, k) => S(i, "mbunt" + (k % 2), 0, { wide: true, ph: i * 0.37 }));
    for (let k = 0; k < 6; k++) S(i0 + 70 + k * 7, PINES[k % 3], (k % 2 ? 1 : -1) * (2.4 + (k % 3) * 0.6));
  };
  village(at.start - 4, true);
  village(at.home + 124, false);
  S(at.meadow + 6, "msign", -2.4);
  S(at.home + 100, "msign", 2.4);
  // the creek: the waterfall pouring off the cliff beside the bridge, spray at its foot; the bridge posts
  S(at.creek + 40, "falls", 4.4, { ph: 0 });
  S(at.creek - 2, "mpost", -1.45); S(at.creek - 2, "mpost", 1.45);
  S(at.sw1 + 2, "mpost", -1.45); S(at.sw1 + 2, "mpost", 1.45);
  // the second waterfall, down by the lake
  S(at.falls + 50, "falls", 4.6, { ph: 2 });
  // the tunnel: the mouth, then a ring of rock every 2 road pieces (a stone rib and two lamps every 24), the last one the
  // far mouth (daylight spills in near it)
  S(at.tunnel, "portal", 0, { wide: true, lamp: true, ph: 0, toExit: 99 });
  const lastRing = at.vista - 2;
  for (let i = at.tunnel + 2; i <= lastRing; i += 2) { const ph = (i - at.tunnel) % LAMP; S(i, "tun", 0, { wide: true, ph, lamp: ph === 0, toExit: (lastRing - i) / 2, exit: i === lastRing }); }
  S(at.tunnel - 30, "tsign", -1.75);
  // down by the lake: a little dock with a red canoe, a lakeside cabin
  S(at.lakeside + 120, "dock", -(seg(at.lakeside + 120).lake + 0.4));
  S(at.lakeside + 60, "cabin1", 3.6);
  S(at.lakeside + 200, "cabin0", 3.5);
  // the great peaks: towering mountains close by on the mountain side of the switchbacks (they loom up out of the haze
  // and swing past on every hairpin), more across the valley, and the biggest of all right over the tunnel
  for (let i = at.sw1 - 40, k = 0; i < at.ridge + 60; i += 34, k++) {
    const sd = seg(i + 30).hill || -1;
    S(i, "mpeak" + (k % 3), sd * (13 + (k % 4) * 2.5));
    if (k % 2) S(i + 17, "mpeak" + ((k + 1) % 3), -sd * (21 + (k % 3) * 3));
  }
  for (const [i, x] of [[at.meadow, 15], [at.creek + 40, -18], [at.home + 40, -17], [at.home + 150, 18]]) S(i, "mpeak" + (i % 3), x);
  // across the glacier lake: the glacier pouring down to the water, and peaks all along the far shore
  for (const [i, x] of [[at.vista + 70, -24], [at.lakeside + 150, -26], [at.lakeside + 260, -22]]) S(i, "glacier", x);
  for (const [i, x] of [[at.vista + 60, 15], [at.lakeside + 30, 14], [at.lakeside + 160, 16], [at.falls + 20, 15]]) S(i, "mpeak" + (i % 3), x);
  // the gondola lift up the mountain behind the village
  S(at.start + 80, "gondola", 6.0);
  S(at.home + 180, "gondola", -6.2);
  // the start arch
  S(START, "gantry", 0, { wide: true });

  // ---------- the train on the railway (it comes the other way, once a lap; never in your way) ----------
  const list = [];
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const CARS = 4, GAP = 1050, TRAIN_V = 5200;   // world units a second, coming towards you
  let train = null, passes = 0, lapArm = true;
  function reset() { list.length = 0; train = null; passes = 0; lapArm = true; }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    const mi = Math.floor((((me.z % LEN) + LEN) % LEN) / SEG);
    // once a lap, as you drive along the ridge, the train sets off down the line towards you, far away (deep in the
    // tunnel, out of sight), so you meet it under the lamps
    if (!train && lapArm && mi >= at.ridge + 40 && mi < at.tunnel) {
      lapArm = false;
      const z0 = Math.min(RAIL1 - 2, mi + 200) * SEG;
      train = { z: z0, tooted: false };
      for (let k = 0; k < CARS; k++) list.push({ obst: true, kind: "train", part: k, z: z0 + k * GAP, x: RAIL, near: 0 });
    }
    if (mi >= at.home && mi < at.home + 20) lapArm = true;
    if (!train) return;
    train.z -= TRAIN_V * dt;
    for (const o of list) {
      o.z = train.z + o.part * GAP;
      const ci = Math.floor((((o.z % LEN) + LEN) % LEN) / SEG);
      o.gone = ci < RAIL0;   // it goes off down the line behind you
      o.dz = wrapZ(o.z - me.z);
    }
    const lead = list[0];
    if (lead && !train.tooted && lead.dz < 9000 && lead.dz > 0) { train.tooted = true; if (window.SND && SND.horn) SND.horn(); }
    if (list.every((o) => o.gone || o.dz < -3000)) { list.length = 0; train = null; passes++; }
  }
  const dodge = (k, target) => target;

  // item parcels and sweets
  const parcels = [];
  for (const i of [at.start + 100, at.leg1 + 40, at.vista + 50]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 60, 5, 0.45, 0.45);
  line(at.creek + 30, 6, -0.4, 0.4);
  line(at.sw1 + 50, 5, -0.6, -0.6);    // the inside of the hairpin
  line(at.sw2 + 50, 5, 0.6, 0.6);
  line(at.ridge + 40, 5, 0, 0);
  line(at.tunnel + 60, 6, -0.4, -0.4);  // under the lamps
  line(at.tunnel + 140, 6, 0.4, 0.4);
  line(at.lakeside + 80, 5, 0.6, 0.6);
  line(at.falls + 60, 5, -0.4, 0.4);
  line(at.home + 50, 5, 0.45, 0.45);

  // ---------- the little map ----------
  let total = 0; for (const s of segs) total += s.curve;
  const k = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * k; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "mountain", theme: "mountain", song: "mountain", cup: 2, name: "Rocky Mountain Trek", blurb: "Through the railway tunnel",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect, stretch: at, LAMP, RAIL,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
