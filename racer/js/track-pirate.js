// Toot Toot Rally: Pirate Treasure Cove (a track of Cup 4, "Treasure and Tides"), a cheerful, cozy pirate cove: a hidden
// turquoise lagoon ringed by sandstone sea cliffs, friendly and bright (no skulls anywhere: the jolly flag is a heart
// over crossed gold keys).
// Built like the other tracks (js/track.js, js/track-dessert.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-pirate.js knows what to draw there.
// The lap: along the harbour docks (lanterns swinging, boats bobbing, barrels rolling across the quay), up through the
// cliffside pirate town (stilted wooden houses, ROPE BRIDGES strung right over the road), along the cliff top (the
// lagoon far below, the waterfall pouring off the cliffs across the water), past THE CLOCK LIGHTHOUSE, over the rope
// suspension bridge to the sea stack, then THE SPIRAL: round and round the sea stack, down its stair-road to the beach
// (the shipwreck out on the reef, splash cannons lobbing wobbly water balls), into THE TREASURE CAVE (gold coins
// glittering in heaps), out into the hidden cove where THE GREAT PIRATE SHIP lies at its dock: up the gangplank, in
// through the stern, across the deck under its billowing sails (barrels rolling as the ship rocks), and off the bow
// in a big jump down onto the docks, home.
// Sea: s.seaL / s.seaR = where the water starts, in road half-widths (99: no water that side).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "docks", deck: false, alt: 0, seaL: 99, seaR: 99,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  const lin = (n, dy) => { const y0 = lastY(); for (let k = 1; k <= n; k++) add(0, y0 + dy * k / n); };   // a straight ramp
  const at = {};
  const mark = (name) => { at[name] = segs.length; };
  mark("start");   road(0, 100, 0, 0, 0);          // the harbour docks: the start straight
  mark("docks");   road(30, 60, 30, 2.0, 0);       // round the quay to the right: barrels rolling across
  mark("town");    road(30, 130, 30, -1.5, 16);    // up through the cliffside pirate town, under the rope bridges
  mark("cliff");   road(30, 110, 30, 1.3, 2);      // along the cliff top: the lagoon below, the waterfall across
  mark("bridge");  road(0, 70, 0, 0, -1.4); road(0, 70, 0, 0, 1.4);   // the rope suspension bridge to the sea stack
  mark("stack");   road(30, 280, 30, 3.5, -17.4);  // THE SPIRAL: round and round the sea stack, down to the beach
  mark("beach");   road(30, 70, 30, -2.3, -0.6); road(30, 60, 30, 2.0, 0);   // the beach: the wreck, the splash cannons
  mark("cave");    road(20, 100, 20, -1.0, 0);     // the treasure cave
  mark("cove");    road(20, 36, 20, 1.4, 0);       // out into the hidden cove: the great ship ahead
  mark("ramp");    lin(16, 520);                   // up the gangplank...
  mark("ship");    road(0, 150, 0, 0, 0);          // ...in through the stern and across the deck, under the sails
  mark("bow");     lin(10, 150);                   // the bow's ramp...
  const LIP = segs.length - 1;
  mark("land");    road(0, 46, 0, 0, -3.3);        // ...and the big jump down onto the docks
  mark("home");    road(30, 80, 30, -2.2, 0);      // round the quay, home
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.town, at.cliff, "town"); zone(at.cliff, at.bridge, "cliff"); zone(at.stack, at.beach, "stack"); zone(at.beach, at.cave, "beach");
  zone(at.cave, at.cove, "cave"); zone(at.cove, at.ramp, "cove"); zone(at.ramp, at.ship, "ramp"); zone(at.ship, at.bow, "ship"); zone(at.bow, at.land, "bow");
  const TOP = segs[at.bridge].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));   // how high up (0 the docks, 1 the cliff top)
  const sm = (p) => p * p * (3 - 2 * p);
  // the sea: the harbour on your right along the docks (a plank dock between), back again for the home straight
  range(0, at.town + 20, (s, i) => { s.seaR = i < at.town ? 2.7 : 2.7 + 20 * sm((i - at.town) / 20); });
  range(at.home - 10, N, (s) => { s.seaR = 2.7; });
  range(at.land, at.home - 10, (s, i) => { s.seaR = 2.7; s.seaL = 2.9; });
  // the cliff top: the lagoon far below on the right (the scenery draws the drop)
  range(at.cliff, at.bridge, (s) => { s.drop = 1; });
  // the beach: the sea on your left, lapping at the sand
  range(at.stack + 310, at.beach + 10, (s, i) => { s.seaL = 2.4 + 12 * (1 - sm((i - at.stack - 310) / 40)); });
  range(at.beach + 10, at.cave - 16, (s) => { s.seaL = 2.4; });
  range(at.cave - 16, at.cave, (s, i) => { s.seaL = 2.4 + 12 * sm((i - at.cave + 16) / 16); });
  // the hidden cove: water both sides of the dock, then the gangplank and the deck over the water
  range(at.cove, at.land, (s) => { s.seaL = 2.6; s.seaR = 2.6; });
  range(at.ramp, at.land, (s) => { s.deck = true; s.wall = 1.22; });
  range(at.bridge, at.stack, (s) => { s.deck = true; s.zone = "bridge"; s.wall = 1.22; });
  range(at.stack, at.beach, (s) => { s.wall = 1.34; });
  range(at.cave, at.cove, (s) => { s.wall = 1.5; });
  // the mossy cobbled street (Jaime's round 2 wish): up through the pirate town, from the quay's end to the cliff top
  range(at.docks + 60, at.cliff - 4, (s) => { s.cobble = true; });
  range(at.start, at.town, (s) => { s.wall = 1.7; }); range(at.home, N, (s) => { s.wall = 1.7; }); range(at.land, at.home, (s) => { s.wall = 1.5; });

  // ---------- the rope suspension bridge ----------
  const BR = [];
  const BRIDGE = { a: at.bridge, len: at.stack - at.bridge, H: 5400, low: 760, cx: 1.38, rail: 380, t1: 20, t2: 120 };
  BR.push(BRIDGE);
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 120 + (H - 120) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 120 + (H - 120) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r3 = () => (rnd() * 3) | 0;
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "pxanchor", 0, { b, n: k, h: 140, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, "pxtower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true, seg: i + 1 }); }
      else S(i, "pxhang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // the docks (start, home): lantern posts swinging, barrels, crates and rope coils on the quay, boats bobbing in the
  // harbour, the plank dock and its posts along the water
  const docks = (a, b) => {
    for (let i = a; i < b; i += 2) {
      const s = seg(i), k = i - a;
      if (k % 12 === 0) { S(i, "pxlamp", -1.5, { ph: i * 0.37 }); if (s.seaR < 9) S(i + 6, "pxlamp", 1.5, { ph: i * 0.29 }); }
      if (s.seaR < 9 && k % 6 === 2) S(i, "pxpost", s.seaR - 0.15);
      if (s.seaL < 9 && k % 6 === 4) S(i, "pxpost", -(s.seaL - 0.15));
      if (s.seaR < 9 && k % 26 === 10) S(i, "pxboat" + r3(), s.seaR + 1.6 + rnd() * 2.4, { bob: rnd() * 6 });
      if (s.seaL < 9 && k % 26 === 20) S(i, "pxboat" + r3(), -(s.seaL + 1.6 + rnd() * 2.4), { bob: rnd() * 6 });
      if (k % 10 === 6) { const r = rnd(); S(i, r < 0.4 ? "pxbarrels" : r < 0.7 ? "pxcrates" : "pxcoil", -(1.75 + rnd() * 0.5)); }
    }
  };
  docks(at.start - 16, at.town); docks(at.land + 4, at.land + 46); docks(at.home, N + at.start - 16);
  // the cliffside town on your left along the docks: stilted houses climbing the cliff, with the cliff behind them
  for (const [k, x, v] of [[30, -3.4, 0], [56, -3.7, 1], [84, -3.3, 2], [0, -3.5, 1]]) S(at.start + k, "pxhouse" + v, x, { ph: k, seg: at.start + k });
  for (const [k, x, v] of [[20, -3.5, 2], [60, -3.4, 0], [100, -3.6, 1]]) S(at.home + k, "pxhouse" + v, x, { ph: k, seg: at.home + k });
  for (let i = at.start - 10; i < at.town + 10; i += 6) S(i, "pxcliffw", -5.6 - (i % 12 ? 0 : 0.4));
  for (let i = at.home; i < N + at.start - 10; i += 6) S(i, "pxcliffw", -5.6);
  // THE TOWN: stilted houses both sides, climbing; rope bridges strung between them right over the road (lanterns
  // hanging off them), flags flapping, laundry lines, ladders
  for (let k = 0, i = at.town + 8; i < at.cliff - 6; k++, i += 13) {
    const sd = k % 2 ? 1 : -1;
    S(i, "pxhouse" + (k % 3), sd * (2.9 + (k % 3) * 0.3), { ph: k, seg: i });
    if (k % 2 === 0) S(i + 6, "pxhouse" + ((k + 1) % 3), -sd * (3.6 + (k % 2) * 0.4), { ph: k + 3, seg: i + 6 });
    if (k % 4 === 1) S(i + 3, "pxflag", sd * 1.7, { ph: k });
  }
  for (const k of [22, 58, 94, 128, 162]) S(at.town + k, "pxrbridge", 0, { wide: true, ph: k * 0.1, seg: at.town + k });
  // the town's midground at the house feet: nets drying, barrels, crates and rope coils, more flags
  for (let k = 0, i = at.town + 4; i < at.cliff - 4; k++, i += 9) {
    const sd = k % 2 ? -1 : 1, r = k % 5;
    S(i, r === 0 || r === 3 ? "pxnet" : r === 1 ? "pxbarrels" : r === 2 ? "pxcrates" : "pxcoil", sd * (r === 0 || r === 3 ? 2.25 : 1.95 + (k % 3) * 0.12));
    if (k % 3 === 2) S(i + 4, "pxflag", -sd * 1.75, { ph: k * 0.7 });
  }
  for (let i = at.town + 4; i < at.cliff; i += 12) { S(i, "pxlamp", -1.5, { ph: i * 0.37 }); S(i + 6, "pxlamp", 1.5, { ph: i * 0.21 }); }
  S(at.town - 8, "pxtsign", -1.8);
  S(at.start + 70, "pxmap", 1.85);   // the treasure map signboard
  S(at.docks + 20, "pxbsign", -1.8);
  // THE CLIFF TOP: the lagoon below on your right (the waterfall across it), a rope fence on the edge, palms and
  // flowers on the left, THE CLOCK LIGHTHOUSE on its headland at the end
  for (let i = at.cliff; i < at.bridge; i += 4) S(i, "pxfence", 1.45);
  for (let i = at.cliff + 2; i < at.bridge - 4; i += 7) { const r = rnd(); if (r < 0.45) S(i, "pxpalm" + (rnd() < 0.5 ? 0 : 1), -(2.0 + rnd() * 2.4), { ph: rnd() * 6 }); else if (r < 0.75) S(i, "pxflowers", -(1.6 + rnd() * 0.6)); else S(i, "pxrock" + (rnd() < 0.5 ? 0 : 1), -(2.2 + rnd() * 1.5)); }
  // the cliff top's midground on the left: a lookout hut, a cannon fort, nets and barrels, a farther row of palms,
  // flowering bushes and boulders, so the headland is never an empty lawn
  for (let i = at.cliff + 5; i < at.bridge - 20; i += 6) {
    const r = rnd(), x = -(4.6 + rnd() * 4.5);
    if (r < 0.45) S(i, "pxpalm" + (rnd() < 0.5 ? 0 : 1), x, { ph: rnd() * 6 }); else if (r < 0.7) S(i, "pxflowers", x * 0.8); else if (r < 0.85) S(i, "pxrock" + (rnd() < 0.5 ? 0 : 1), x);
  }
  for (const [k, kind, x] of [[18, "pxhouse1", -4.4], [46, "pxnet", -2.5], [52, "pxbarrels", -2.0], [70, "pxfort", -4.2], [104, "pxhouse2", -4.6], [122, "pxcrates", -2.0], [140, "pxflag", -1.75]]) S(at.cliff + k, kind, x, { seg: at.cliff + k, ph: k * 0.1 });
  S(at.cliff + 95, "pxfalls", 15, { seg: at.cliff + 95 });
  S(at.cliff + 20, "pxfsign", 1.8);
  S(at.bridge - 12, "pxlight", -3.4, { seg: at.bridge - 12 });
  // THE SPIRAL: the sea stack's rock on your right (a panel every 3 pieces), a rope rail on your left with a lantern
  // post now and then; the stack itself towering ahead as you cross the bridge
  S(at.stack + 26, "pxstack", 3.9, { seg: at.stack + 26 });
  range(at.stack, at.beach, (s, i) => {
    const k = i - at.stack;
    if (k % 3 === 0) S(i, "pxrockp" + ((k / 3) % 3 === 2 ? 1 : 0), 1.95);
    if (k % 4 === 0) S(i, "pxrail", -1.4);
    if (k % 24 === 12) S(i, "pxlamp", -1.55, { ph: i * 0.3 });
    if (k % 40 === 30 && k < 280) S(i, "pxstair", 1.58);
  });
  S(at.stack - 6, "pxssign", -1.8); S(at.stack - 6, "pxssign", 1.8);
  // THE BEACH: sand and palms on the right, the sea on your left (the shipwreck on the reef), the splash-cannon fort,
  // shells, sand and a beached rowing boat
  for (let i = at.stack + 330; i < at.cave - 12; i += 5) {
    const r = rnd();
    if (r < 0.32) S(i, "pxpalm" + (rnd() < 0.5 ? 0 : 1), 2.2 + rnd() * 2.6, { ph: rnd() * 6 });
    else if (r < 0.5) S(i, "pxrock" + (rnd() < 0.5 ? 0 : 1), 2.4 + rnd() * 2);
    else if (r < 0.6) S(i, "pxshells", 1.6 + rnd() * 0.5);
  }
  // the beach's midground on the right: a farther row of palms, fishing huts on stilts, nets drying, barrels and crates
  for (let i = at.stack + 330; i < at.cave - 14; i += 6) { const r = rnd(), x = 5.4 + rnd() * 4; if (r < 0.5) S(i, "pxpalm" + (rnd() < 0.5 ? 0 : 1), x, { ph: rnd() * 6 }); else if (r < 0.7) S(i, "pxflowers", x * 0.7); else if (r < 0.8) S(i, "pxrock" + (rnd() < 0.5 ? 0 : 1), x); }
  for (const [k, kind, x] of [[24, "pxhouse0", 5.2], [40, "pxnet", 2.6], [100, "pxbarrels", 2.1], [140, "pxhouse2", 5.0], [158, "pxnet", 2.6], [176, "pxcrates", 2.1], [214, "pxhouse1", 5.4], [226, "pxflag", 1.8]]) S(at.beach + k, kind, x, { seg: at.beach + k, ph: k * 0.1 });
  S(at.beach + 60, "pxwreck", -7.5, { seg: at.beach + 60 });
  S(at.beach + 70, "pxfort", 4.2, { seg: at.beach + 70, ph: 0 });
  S(at.beach + 190, "pxfort", 4.4, { seg: at.beach + 190, ph: 1.7 });
  S(at.beach - 6, "pxwsign", 1.8);
  S(at.beach + 120, "pxrowboat", 2.2);
  for (let i = at.beach + 8; i < at.cave - 14; i += 20) S(i, "pxboat" + r3(), -(2.4 + 3 + rnd() * 3), { bob: rnd() * 6 });
  // THE TREASURE CAVE: its mouth in the cliff face, a ring of rock every 2 pieces, the treasure heaped up either side
  S(at.cave, "pxmouth", 0, { wide: true, seg: at.cave });
  // (a craggy natural cave, Jaime round 2: the rings come at uneven spacing, each a different ragged shape, a little
  // off-centre, so they never line up into the stripes of a built tunnel)
  for (let i = at.cave + 2, n = 0; i < at.cove; n++) {
    const v = n % 5 === 2 ? 1 : [0, 2, 0, 2, 2, 0, 0, 2][n % 8];
    S(i, "pxrib", ((n * 7) % 5 - 2) * 0.05, { wide: true, v, seg: i, last: i >= at.cove - 3 });
    i += [2, 3, 2, 2, 3, 2, 3][n % 7];
  }
  // the treasure heaps: four shapes and sizes, a chest between them, more heaped up behind
  for (let k = 0, i = at.cave + 9; i < at.cove - 6; k++, i += 5) {
    const sd = k % 2 ? 1 : -1, v = [0, 1, 2, 3, 1, 0, 3, 2][k % 8];
    S(i, "pxhoard" + v, sd * (1.85 + (k % 3) * 0.2), { ph: k });
    if (k % 2 === 1) S(i + 2, "pxchest", -sd * 1.7, { ph: k });
    if (k % 3 === 2) S(i + 3, "pxhoard" + ((v + 2) % 4), sd * (2.9 + (k % 3) * 0.3), { ph: k + 2 });
  }
  for (let i = at.cave + 6; i < at.cove; i += 12) { S(i, "pxwlamp", -1.62, { ph: i }); S(i + 6, "pxwlamp", 1.62, { ph: i + 1 }); }
  S(at.cave - 10, "pxcsign", 1.85);
  // THE COVE: the dock out to the great ship, lanterns, barrels
  docks(at.cove, at.ramp);
  // THE GREAT PIRATE SHIP: the stern you drive in through, the bulwarks (gunports and cannons) either side of the deck,
  // its three masts with their billowing sails over the road, the helm, the bell, treasure on the deck, and the bow
  S(at.ship, "pxstern", 0, { wide: true, seg: at.ship });
  range(at.ramp, at.ship, (s, i) => { if ((i - at.ramp) % 3 === 0) { S(i, "pxgang", -1.3); S(i, "pxgang", 1.3); } });
  range(at.ship, at.land, (s, i) => {
    const k = i - at.ship;
    if (k % 3 === 1) S(i, "pxbulk" + (k % 9 === 4 ? 1 : 0), -1.4, { side: -1 });
    if (k % 3 === 1) S(i, "pxbulk" + (k % 9 === 7 ? 1 : 0), 1.4, { side: 1 });
  });
  for (const [k, v] of [[34, 0], [78, 1], [122, 2]]) S(at.ship + k, "pxmast", 0, { wide: true, v, seg: at.ship + k, ph: k * 0.07 });
  S(at.ship + 12, "pxhelm", -1.0, { ph: 0 });
  S(at.ship + 56, "pxbell", 1.05, { ph: 0 });
  S(at.ship + 100, "pxchest", -1.08, { ph: 2 }); S(at.ship + 104, "pxbarrels", 1.08);
  S(at.ship + 140, "pxjsign", -1.05); S(at.ship + 140, "pxjsign", 1.05);
  S(at.bow + 4, "pxfig", 0, { wide: true, seg: at.bow + 4 });
  // signs: bend chevrons on every proper bend (not on the bridge or the spiral, whose rail says it all)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2 && Math.abs(p) < 2 && !seg(i + 6).deck && z !== "stack" && z !== "cave") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the jump (js/jumps.js): off the bow ----------
  const jumps = [{ seg: LIP, power: 1500, big: true }];

  // ---------- obstacles: barrels rolling across the quay and the deck, splash cannons' water balls on the beach ----------
  // Barrels: each site plans its roll every lap (on or off, where, which way, how fast). It starts off the road at the
  // side, timed so it's crossing as you arrive: always seen coming, and it rolls on off the far side. On the deck the
  // ship's rocking sets them going. A bonk is a goofy spin and a "Bonk!" (no banner).
  // Water balls: the splash cannons lob a big wobbly water ball high over the beach; its shadow grows on the road as it
  // comes down, so you always see where it will land. Once down it bounces and rolls off sideways; hit one and it pops,
  // a "Splash!" and a spin.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const BRR = 0.3, G = 7000, FALL = 1.25, H0 = 0.5 * G * FALL * FALL, WR = 0.32;
  const BW = ["Bonk!", "Bonk!", "Thud!", "Oof!"], WW = ["Splash!", "Splash!", "Sploosh!", "Splosh!"];
  const BSITES = [[at.docks + 10, 34], [at.docks + 70, 30], [at.ship + 16, 14], [at.ship + 46, 22], [at.ship + 86, 26], [at.home + 30, 40]].map(([a, span]) => ({ a, span }));
  const WSITES = [[at.beach + 20, 24], [at.beach + 56, 24], [at.beach + 92, 24], [at.beach + 150, 26], [at.beach + 190, 24]].map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0;
  function planB(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  function planW(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.65, 0.78, 0.78][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.aim = Math.random() < 0.5 ? null : (Math.random() - 0.5) * 1.5;   // null: right on your line
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.6 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of BSITES) { s.pass = 0; s.near = false; planB(s); }
    for (const s of WSITES) { s.pass = 0; s.near = false; planW(s); }
  }
  function spawnB(site) {
    if (list.filter((o) => o.kind === "barrel").length >= 5) return;
    const side = site.dir > 0 ? -1 : 1;
    list.push({ obst: true, kind: "barrel", z: site.z, x: side * 2.4, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, bounce: 0, c: (Math.random() * 3) | 0, hits: new Set(), dodge: new Map(), deck: seg(site.seg).zone === "ship" });
  }
  function spawnW(z, x, dir, v) {
    if (list.filter((o) => o.kind === "wball").length >= 6) return;
    list.push({ obst: true, kind: "wball", z, x, h: H0, vy: 0, dir, v, rot: Math.random() * 6, life: 0, down: false, bounces: 0, squash: 0, pop: 0, hits: new Set(), dodge: new Map(), ph: Math.random() * 6 });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of BSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.4 - 1) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnB(s); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planB(s); }
    }
    for (const s of WSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        const tArr = dz / Math.max(5000, me.speed);
        if (tArr <= FALL + 0.45) { spawnW(s.z, s.aim == null ? Math.max(-0.75, Math.min(0.75, me.x)) : s.aim, s.dir, s.v); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planW(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      o.life += dt;
      if (o.kind === "wball") {
        if (o.pop > 0) { o.pop -= dt; if (o.pop <= 0) list.splice(i, 1); continue; }
        if (o.squash > 0) o.squash = Math.max(0, o.squash - dt * 3.5);
        o.vy -= G * dt; o.h += o.vy * dt;
        if (o.h <= 0) {   // touch down: a big wobbly squash, a bounce (lower each time), and it rolls on sideways
          o.h = 0; if (!o.down) { o.down = true; o.splash = 1; }
          o.bounces++; o.squash = 1; o.vy = o.bounces < 4 ? 2000 * Math.pow(0.5, o.bounces - 1) : 0;
        }
        if (o.splash > 0) o.splash = Math.max(0, o.splash - dt * 1.6);
        if (o.down) { o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 3; }
        if ((o.down && Math.abs(o.x) > 3.6) || o.life > 9) { list.splice(i, 1); continue; }
        for (const k of ctx.karts) {
          if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
          if (o.h > 420) continue;   // still up in the air
          if (Math.abs(wrapZ(o.z - k.z)) > 240) continue;
          if (Math.abs(k.x - o.x) > WR) continue;
          o.hits.add(k); o.pop = 0.45; o.px = o.x;   // it pops in a burst of spray
          ctx.hit(k, "weed");
          if (k.word) k.word.text = WW[Math.floor(Math.random() * WW.length)];
          break;
        }
        continue;
      }
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 3.6;
      o.bounce = Math.abs(Math.sin(o.life * 4.5)) * Math.max(0, 1 - o.life * 0.2) * 0.6;
      if ((Math.abs(o.x) > 2.6 && o.life > 1) || o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 260) continue;
        if (Math.abs(k.x - o.x) > BRR + 0.08) continue;
        o.hits.add(k);
        ctx.hit(k, "weed");
        if (k.word) k.word.text = BW[Math.floor(Math.random() * BW.length)];
      }
    }
  }
  // the friends see them coming too (most of the time): steer round a rolling barrel or a water ball
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      const tA = dz / Math.max(3000, k.speed);
      let ox;
      if (o.kind === "wball") { if (o.pop > 0) continue; const tDown = o.down ? 0 : Math.max(0, FALL - o.life); ox = o.x + o.dir * o.v * Math.max(0, tA - tDown); }
      else ox = o.x + o.dir * o.v * tA;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      if (o.kind === "barrel") target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.62));   // go behind it
      else { const sd = ox > 0.3 ? -1 : ox < -0.3 ? 1 : (k.x <= ox ? -1 : 1); target = Math.max(-0.88, Math.min(0.88, ox + sd * 0.58)); }
    }
    return target;
  }

  // item parcels, doubloons and boost pads (down the bridge's far side, and across the deck)
  const parcels = [];
  for (const i of [at.start + 104, at.cliff + 90, at.stack + 200, at.cove + 30]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.town + 60, 6, -0.4, 0.4);
  line(at.cliff + 40, 5, -0.45, -0.45);
  line(at.bridge + 50, 6, 0, 0);           // down to mid-span
  line(at.stack + 90, 6, 0.6, 0.6);        // the inside line round the stack
  line(at.stack + 230, 6, 0.6, 0.6);
  line(at.beach + 110, 5, 0.4, -0.4);
  line(at.cave + 40, 6, 0, 0);             // through the treasure cave
  line(at.ship + 60, 5, -0.5, -0.5);
  line(at.home + 50, 5, 0.45, 0.45);
  const pads = [];
  for (const [k, x] of [[86, 0], [104, 0.42], [122, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });
  for (const [k, x] of [[128, -0.3], [134, 0.3]]) pads.push({ seg: at.ship + k, x, len: 4 });

  // ---------- the little map (the spiral shows as a loop and a quarter) ----------
  let spiralCurve = 0; range(at.stack, at.beach, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2 * 1.25) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup 4 ("Treasure and Tides", placeholder): js/cup.js gets its Cup 4 entry from the Under the Sea Tunnel branch
  const T = { id: "pirate", theme: "pirate", song: "pirate", cup: 4, name: "Pirate Treasure Cove", blurb: "Sail through the pirate ship",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), bridges: BR, jumps, TOP,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
