// Toot Toot Rally: Treetop City (Cup 2), a cosy little town built high up in giant trees (oak, beech, redwood), lit by
// paper lanterns in every colour at golden hour, with fireflies drifting through the canopy.
// Built like the other tracks (js/track.js, js/track-sky.js): a long list of short road pieces with a bend and a height
// each. Every piece also knows its zone and, on a platform, how far the planks reach on each side (edgeL / edgeR, road
// half-widths). Past the edge there's nothing but the misty forest floor, far, far below (js/scenery-tree.js).
// The lap: out of the Town Hall platform, along a plank boulevard to the great redwood and UP the spiral ramp round its
// trunk, onto the canopy pool platform (its waterfall spills off the edge into the mist), through the lantern market
// square, down the lane of SWINGING BASKETS (the market's goods on ropes, swinging across the road: time your gap), a
// long bend round an old oak... and THE GREAT CANOPY BRIDGE: a long rope-and-plank suspension bridge slung between two
// giant trunks with brass crowns, sagging down to mid-span and back up, strings of paper lanterns along its ropes.
// Then the nest platform, the lift station (a lift basket rides up and down the trunk), a plank ramp down, a hop across
// the gap between two platforms (a jump, when js/jumps.js is there; a little plank bridge when it isn't), a wobbly rope
// bridge, through a hollow trunk, and home.
// The bridges: as js/track-sky.js: towers, anchors and a hanger every 2 road pieces; a hanger's height is where the main
// rope is above the deck there (js/scenery-tree.js joins the hanger tops into the swooping ropes).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "plat", deck: false, edgeL: 4, edgeR: 4,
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
  mark("start");   road(0, 110, 0, 0, 0);          // the Town Hall platform
  mark("walk1");   road(30, 60, 30, 2.2, 2);       // a plank boulevard on beams, an easy right
  mark("plat2");   road(0, 40, 0, 0, 0);           // a little platform at the foot of the great redwood
  mark("spiral");  road(30, 170, 30, -4.4, 16);    // UP the spiral ramp round the redwood's trunk (it's on your left)
  mark("pool");    road(30, 60, 30, 2.6, 0);       // the canopy pool platform: its waterfall spills off the right edge
  mark("walk2");   road(0, 40, 0, 0, -1);
  mark("market");  road(20, 90, 20, 1.2, 0);       // the lantern market square
  mark("swing");   road(20, 110, 20, -1.6, -3);    // the lane of swinging baskets
  mark("reveal");  road(40, 70, 40, 3.6, 0);       // a long bend round an old oak...
  mark("app");     road(0, 24, 0, 0, 0);           // ...and there it is
  mark("grand");   road(0, 140, 0, 0, -4); road(0, 140, 0, 0, 4);   // THE GREAT CANOPY BRIDGE: it sags to mid-span and back up
  mark("nest");    road(30, 50, 30, -3.0, 0);      // the nest platform
  mark("lift");    road(0, 70, 0, 0, 0);           // the lift station
  mark("down");    road(40, 80, 40, 3.2, -10);     // a plank ramp, sweeping down a level
  mark("ramp");    road(0, 16, 0, 0, 0.8);         // a little kicker ramp...
  mark("gap");     road(0, 9, 0, 0, -0.4);         // ...the gap...
  mark("land");    road(0, 50, 0, 0, 0);           // ...and the landing platform
  mark("rope");    road(0, 45, 0, 0, -1.2); road(0, 45, 0, 0, 1.2);   // a wobbly rope bridge
  mark("hollow0"); road(0, 20, 0, 0, 0);
  mark("hollow");  road(0, 44, 0, 0, 0);           // through a hollow trunk
  mark("home");    road(40, 60, 40, -2.6, 0);      // round towards Town Hall
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  // platforms are round-ish: their edges swell and narrow gently
  for (const s of segs) {
    s.edgeL = 2.9 + 0.6 * Math.sin(s.i * 0.023 + 1) + 0.25 * Math.sin(s.i * 0.061);
    s.edgeR = 2.9 + 0.6 * Math.sin(s.i * 0.02 + 4) + 0.25 * Math.sin(s.i * 0.053 + 2);
  }
  const N0 = () => segs.length;
  // a wider bit of platform on one side (side -1 left, 1 right, 0 both), easing in and out, for a big building
  function widen(a, b, side, e) {
    for (let i = a - 12; i < b + 12; i++) {
      const s = segs[((i % N0()) + N0()) % N0()], p = i < a ? (i - a + 12) / 12 : i >= b ? (b + 12 - i) / 12 : 1, v = 2.9 + (e - 2.9) * (p * p * (3 - 2 * p));
      if (side <= 0) s.edgeL = Math.max(s.edgeL, v); if (side >= 0) s.edgeR = Math.max(s.edgeR, v);
    }
  }
  widen(at.start + 50, at.start + 90, 1, 4.6);      // the Town Hall
  widen(at.pool + 30, at.pool + 60, 1, 4.0);        // the canopy pool
  widen(at.nest + 20, at.nest + 40, -1, 3.8);       // the big nest
  widen(at.market, at.swing, 0, 3.7);               // the market square
  const deckZone = (a, b, zone, wall) => range(a, b, (s) => { s.zone = zone; s.deck = true; s.wall = wall || 1.22; s.edgeL = s.edgeR = 0; });
  // where a walkway meets a platform, the planks narrow in to it
  function taper(a, len) {
    for (const [b0, dir] of [[a - 1, -1], [a + len, 1]]) for (let k = 0; k < 20; k++) {
      const s = seg(b0 + dir * k); if (s.deck) break;
      const e = 1.5 + (1 - Math.pow(1 - k / 20, 2)) * 2.6; s.edgeL = Math.min(s.edgeL, e); s.edgeR = Math.min(s.edgeR, e);
    }
  }
  const BR = [];   // the bridges (js/scenery-tree.js reads their style)
  function bridge(a, len, style) {
    BR.push(Object.assign({ a, len }, style));
    deckZone(a, a + len, style.rope ? "rope" : "grand", style.rope ? 1.2 : 1.25);
    taper(a, len);
  }
  deckZone(at.walk1, at.plat2, "walk"); taper(at.walk1, at.plat2 - at.walk1);
  deckZone(at.spiral, at.pool, "spiral", 1.3); taper(at.spiral, at.pool - at.spiral);
  deckZone(at.walk2, at.market, "walk"); taper(at.walk2, at.market - at.walk2);
  deckZone(at.swing, at.reveal, "walk", 1.3); taper(at.swing, at.reveal - at.swing);
  deckZone(at.down, at.ramp, "walk"); taper(at.down, at.ramp - at.down);
  deckZone(at.ramp, at.gap, "ramp");
  range(at.gap, at.land, (s) => { s.zone = "gap"; s.gap = true; s.deck = true; s.wall = 1.22; s.edgeL = s.edgeR = 0; });
  range(at.hollow, at.home, (s) => { s.zone = "hollow"; s.wall = 1.25; s.edgeL = s.edgeR = 1.25; });
  range(at.market, at.swing, (s) => { s.zone = "market"; });
  for (let k = 0; k < 16; k++) { const s = seg(at.land + k); s.edgeL = Math.min(s.edgeL, 1.5 + k * 0.17); s.edgeR = Math.min(s.edgeR, 1.5 + k * 0.17); }
  for (let k = 0; k < 16; k++) { const s = seg(at.ramp - 1 - k); s.edgeL = Math.min(s.edgeL, 1.5 + k * 0.17); s.edgeR = Math.min(s.edgeR, 1.5 + k * 0.17); }
  // towers T1 and T2 (the rope at its highest), anchors at the ends, the main rope dipping low at mid-span
  const GRAND = { H: 7800, low: 900, cx: 1.42, rail: 340, t1: 34, t2: 246, rope: false };
  bridge(at.grand, 280, GRAND);
  bridge(at.rope, 90, { H: 3000, low: 650, cx: 1.3, rail: 380, t1: 8, t2: 82, rope: true });
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 120 + (H - 120) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 120 + (H - 120) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "anchor", 0, { b, n: k, h: 140, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, B.rope ? "rtower" : "tower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true }); }
      else S(i, "hang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // the walkways' rope rails: a post every 4 pieces each side, a rope joining their tops, a lantern on every third
  let rails = 0;
  const railRun = (a, b) => { const id = rails++; for (let i = a + 1; i < b; i += 4) S(i, "rail", 0, { r: id, n: (i - a) >> 2 }); };
  railRun(at.walk1, at.plat2); railRun(at.walk2, at.market); railRun(at.swing, at.reveal); railRun(at.down, at.ramp); railRun(at.ramp, at.land);
  // the spiral ramp: the great redwood's trunk on the inside (left), its bark rushing past; rope rail on the outside
  for (let i = at.spiral; i < at.pool; i += 3) S(i, "bark" + ((i / 3) % 2 | 0), -1.9);
  { const id = rails++; for (let i = at.spiral + 1; i < at.pool; i += 4) S(i, "rail", 0, { r: id, n: (i - at.spiral) >> 2, side: 1 }); }
  for (let k = 0; k < 5; k++) S(at.spiral + 20 + k * 40, "slamp", -1.22, { lift: 700 });
  // the platforms: treehouses, shops, lantern posts, flower tubs, railings at the edge
  const HOUSES = ["thouse0", "thouse1", "thouse2"];
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (s.deck || s.zone === "hollow" || s.zone === "market") continue;
    for (const side of [-1, 1]) {
      const e = side < 0 ? s.edgeL : s.edgeR;
      if (e < 2.2) continue;
      if (i % 6 === 0) S(i, "fence", side * (e - 0.12));
      const r = rnd();
      if (r < 0.1) S(i, "tub" + (rnd() < 0.5 ? 0 : 1), side * (1.5 + rnd() * 0.3));
      else if (r < 0.16) S(i, "lpost", side * 1.6, { ph: rnd() * 6 });
      else if (r < 0.24 && e > 2.6) S(i, "ttprops" + (i % 3), side * (1.75 + rnd() * (e - 2.4)));   // (Mr. Picky) crates, benches, birdhouses
      else if (r < 0.28) S(i, "ttpin", side * 1.55, { ph: rnd() * 6 });                              // pinwheels, spinning
    }
  }
  const house = (i, x, v) => S(i, HOUSES[v % 3], Math.sign(x) * 2.55);
  for (const [k, x, v] of [[30, -3.4, 0], [52, 3.3, 1], [80, -3.5, 2], [100, 3.4, 0]]) house(at.start + k, x, v);
  for (const [k, x, v] of [[14, 3.3, 2], [24, -3.3, 1]]) house(at.court + k, x, v);
  for (const [k, x, v] of [[20, -3.3, 1], [70, -3.6, 0]]) house(at.pool + k, x, v);
  for (const [k, x, v] of [[20, 3.4, 2], [60, -3.4, 0], [90, 3.4, 1]]) house(at.nest + k, x, v);
  for (const [k, x, v] of [[20, -3.3, 2], [40, 3.3, 0]]) house(at.land + k, x, v);
  for (const [k, x, v] of [[30, 3.4, 1], [90, -3.5, 2], [120, 3.6, 0]]) house(at.reveal + k, x, v);
  // the great trunks the platforms wrap round (they rise right up out of the view)
  S(at.start + 60, "trunk", -6.4); S(at.start + 20, "trunk", 7.2);
  S(at.plat2 + 20, "trunk", 5.6); S(at.pool + 50, "trunk", 6.8); S(at.nest + 40, "trunk", -6.2);
  S(at.reveal + 70, "trunk", 6.0); S(at.land + 30, "trunk", 6.4); S(at.home + 70, "trunk", 6.6);
  // (Mr. Picky) the Lantern Gate over the way into the market, and far-off trees with treehouses out over the drop
  S(at.market + 18, "ttgate", 0, { wide: true, seg: at.market + 18 });
  for (let i = 8, k = 0; i < N; i += 46, k++) {
    const s = seg(i); if (s.zone === "hollow" || (i > at.grand && i < at.grand + 280) || (i > at.spiral && i < at.pool && k % 2 === 0)) continue;
    S(i, "ttfar" + (k % 2), (k % 2 ? 1 : -1) * (7 + (k % 3) * 0.8));
  }
  // the Town Hall (a grand treehouse with a clock), the welcome sign
  S(at.start + 70, "hall", 4.9);
  S(at.walk1 - 14, "tsign", -2.3);
  // the canopy pool: a wooden-rimmed pool on the platform's edge, its waterfall spilling off into the mist
  S(at.pool + 46, "falls", 2.9, { ph: 0 });
  S(at.pool + 46, "tpool", 2.9);
  // the market square: stalls both sides, strings of paper lanterns across the road
  for (const [k, x, v] of [[10, -3.0, 0], [26, 3.0, 1], [44, -3.0, 2], [60, 3.0, 0], [78, -3.0, 1], [96, 3.0, 2], [112, -3.0, 0]]) S(at.market + k, "stall" + v, Math.sign(x) * 2.55);
  for (const k of [4, 34, 64, 94, 124]) S(at.market + k, "lstring", 0, { wide: true, ph: k * 0.3 });
  for (const k of [40, 90]) S(at.start + k, "lstring", 0, { wide: true, ph: k * 0.4 });
  S(at.nest + 60, "lstring", 0, { wide: true, ph: 2 }); S(at.land + 30, "lstring", 0, { wide: true, ph: 4 });
  S(at.court + 10, "lstring", 0, { wide: true, ph: 5 });
  // birds' nests on branch stubs, and the big nest on the nest platform
  for (const [i, x] of [[at.start + 60, -5.75], [at.nest + 40, -5.55], [at.home + 30, -5.6]]) S(i, "nest", x, { lift: 1300 });
  S(at.home + 30, "trunk", -6.2);
  S(at.nest + 30, "bignest", -2.75);
  // the lift station: the lift basket rides up and down the trunk beside the road
  S(at.lift + 30, "lift", 2.4, { ph: 0 });
  S(at.lift + 10, "lsign", 2.3);
  // the hollow trunk: the doorway in, rings of bark with lanterns, the doorway out
  S(at.hollow, "door", 0, { wide: true });
  for (let i = at.hollow + 4; i < at.home - 2; i += 4) S(i, "ring", 0, { wide: true, ph: i });
  S(at.home - 1, "door", 0, { wide: true, out: true });
  // signs: the swinging baskets, the jump, bend signs
  S(at.swing - 16, "bsign", -1.75);
  S(at.ramp - 24, "jsign", 1.75); S(at.ramp - 24, "jsign", -1.75);
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    const z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && z !== "spiral" && !seg(i + 6).deck) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the swinging baskets: the market's goods on long ropes, swinging right across the lane ----------
  // three branches over the lane, two baskets on each (out of step); a basket is a soft "Bonk!" and a little slow-down
  const list = [];
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const BRANCHES = [at.swing + 30, at.swing + 70, at.swing + 112];
  const AMP = 0.95, BASK_R = 0.26, PER = [2.8, 3.1, 2.6];
  BRANCHES.forEach((i, b) => {
    S(i, "branch", 0, { wide: true });
    for (let j = 0; j < 2; j++) list.push({ obst: true, kind: "basket", b, z: i * SEG + 30 + j * 110, x: 0, v: j ? 1 : 0, w: Math.PI * 2 / PER[b], ph: b * 1.7 + j * Math.PI, ang: 0, wob: 0, hits: new Set(), cool: new Map(), dodge: new Map() });
  });
  let T0 = 0, passes = 0, armed = true;
  function reset() { T0 = 0; passes = 0; armed = true; for (const o of list) { o.hits.clear(); o.cool.clear(); o.dodge.clear(); o.wob = 0; } place(0); }
  function place(t) { for (const o of list) { o.ang = Math.sin(o.w * t + o.ph); o.x = AMP * o.ang; } }
  function step(dt, ctx) {
    T0 += dt; place(T0);
    const me = ctx.player; if (!me) return;
    const mi = Math.floor((((me.z % LEN) + LEN) % LEN) / SEG);
    if (mi >= at.reveal && mi < at.reveal + 10 && armed) { armed = false; passes++; }
    if (mi < at.swing) armed = true;
    for (const o of list) {
      if (o.wob > 0) o.wob = Math.max(0, o.wob - dt * 2);
      for (const [k, t] of o.cool) if (t - dt <= 0) { o.cool.delete(k); o.hits.delete(k); } else o.cool.set(k, t - dt);
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 160) continue;
        if (Math.abs(o.ang) > 0.85) continue;   // out at the end of its swing it rides up over your head
        const dx = k.x - o.x; if (Math.abs(dx) > BASK_R) continue;
        o.hits.add(k); o.cool.set(k, 1.2); o.wob = 1;
        const sd = dx >= 0 ? 1 : -1;
        k.x = o.x + sd * (BASK_R + 0.02); k.bx = sd * 1.8; k.speed *= 0.68; k.bumpT = 0.4;
        k.word = { text: "Bonk!", t: 0 };
        ctx.bump(k);
      }
    }
  }
  // the friends watch the swing and pick a moment (most of the time): aim where the basket won't be when they get there
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 100 || dz > 4200) continue;
      const tA = dz / Math.max(3000, k.speed), ox = AMP * Math.sin(o.w * (T0 + tA) + o.ph);
      if (Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.45 + 0.5 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      target = Math.max(-0.9, Math.min(0.9, ox > 0 ? ox - 0.62 : ox + 0.62));
    }
    return target;
  }

  // ---------- the jump across the gap (js/jumps.js, if it's there) ----------
  const jumps = [{ seg: at.gap - 1, power: 1500 }];

  // item parcels, treasures and boost pads (a run down the bridge's far side)
  const parcels = [];
  for (const i of [at.start + 104, at.market + 50, at.nest + 70]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.walk1 + 40, 5, -0.3, 0.3);
  line(at.spiral + 60, 6, 0.55, 0.55);     // the outside of the spiral
  line(at.spiral + 150, 5, -0.5, -0.5);    // hug the trunk
  line(at.market + 10, 5, 0, 0);
  line(at.grand + 110, 6, -0.4, 0.4);      // down to mid-span
  line(at.nest + 20, 5, 0.5, 0.5);
  line(at.down + 60, 5, -0.5, 0.5);
  line(at.land + 20, 4, 0, 0);
  line(at.home + 50, 5, -0.45, -0.45);
  const pads = [];
  for (const [k, x] of [[160, 0], [190, 0.42], [220, -0.42]]) pads.push({ seg: at.grand + k, x, len: 4 });

  // ---------- the little map ----------
  let total = 0; for (const s of segs) total += s.curve;
  const kk = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "treetop", theme: "treetop", song: "treetop", cup: 2, name: "Treetop City", blurb: "Lanterns in the canopy",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, bridges: BR, jumps,
    get gaps() { return !!window.JUMPS; },
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
