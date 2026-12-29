// Toot Toot Rally: Up the Beanstalk (cup 7, the Daydream Cup's finale), THE JOURNEY: no laps. One run from the veggie
// patch at the bottom to a giant bean blossom at the very top, in three legs, each its own stretch of road:
//   LEG 1  THE VEGGIE PATCH   (morning, on the ground) pumpkin S, the pea-pod tunnel, cabbage chicane, the carrot rows,
//                             round the giant watering can (under its spout, a rainbow in the spray), the snail's hill,
//                             the potting shed, the greenhouse sweep, the run to the roots with the stalk filling the sky
//   LEG 2  THE BEANSTALK      (midday) through the root arch and UP: THE GREAT SPIRAL round the stalk (the patch shrinks
//                             far below), out along a leaf and a hop off its curled tip to the twin stalk's leaf, the
//                             twin spiral the other way round, along a tendril and up through the cloud layer
//   LEG 3  BLOSSOM TOP        (sunset, above the clouds) the pod bridge, the bean blossoms opening as you pass, THE
//                             TENDRIL CURL (you drive inside a coiled tendril while the world rolls once round you,
//                             js/track-hamster.js's rollAt trick), the firefly bend, the petal slalom, the last climb and
//                             the finish line in the heart of the top blossom
// The race (js/game.js "how long a race is"): T.legs = [{ name, seg }] (the first at START), T.FINISH the finish line's
// piece. Past the finish a RUN-OUT (more than K.draw + 300 pieces) so the wrap back to the start is never in view before
// the results. The route does not close in height or on the map (the mini map is drawn open, start to finish).
// The world (js/scenery-beanstalk.js) is one bake holding three leg kits; every piece says which leg (s.leg), which sky
// (s.sky: 0 morning, 1 midday, 2 sunset, blended across the root arch and inside the cloud veil, so no sky ever pops)
// and how high up the stalk it is (s.alt: 0 the patch, 1 the top of the stalk).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  let leg = 0;
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "patch", leg, alt: 0, sky: 0,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  // a spiral that climbs in surges (as Beetle Jungle Climb's: a steeper ramp, an easier bit, another ramp), so you SEE
  // the road ahead climbing on round the stalk
  function spiral(n0, n1, n2, curve, rise, waves) {
    const tot = n0 + n1 + n2, y0 = lastY(), AMP = 0.6;
    const f = (p) => p - AMP * Math.sin(2 * Math.PI * waves * p) / (2 * Math.PI * waves);
    for (let n = 0; n < tot; n++) add(n < n0 ? ease.in(0, curve, n / n0) : n < n0 + n1 ? curve : ease.inOut(curve, 0, (n - n0 - n1) / n2), y0 + rise * f((n + 1) / tot));
  }
  const at = {};
  const mark = (name) => { at[name] = segs.length; };

  // ---------- LEG 1: THE VEGGIE PATCH ----------
  mark("start");    road(0, 90, 0, 0, 0);            // the start: the garden gate gantry, the beanstalk towering far ahead
  mark("pumpkins"); road(40, 70, 40, 2.6, 0);        // PUMPKIN S: right round a giant pumpkin...
  road(40, 70, 40, -2.8, 3);                         //   ...and left, up a little
  mark("peas");     road(0, 150, 0, 0, 0);           // THE PEA-POD TUNNEL: open pods arch right over the road, peas the size of karts
  mark("cabbage");  road(30, 40, 30, -3.4, 0);       // CABBAGE CHICANE
  road(30, 40, 30, 3.4, -3);
  mark("carrots");  road(0, 130, 0, 0, 0);           // THE CARROT ROWS: a fast straight between giant carrot tops
  mark("can");      road(40, 90, 40, 4.2, 0);        // round THE WATERING CAN, a rainbow in its spray as you go under the spout
  mark("snail");    road(40, 110, 40, 0, 7);         // up the snail's hill (a giant garden snail on the verge, a friendly face)
  road(40, 110, 40, 0, -7);
  mark("compost");  road(40, 70, 40, -3.8, 0);       // left past the potting shed and the flower pots
  mark("pots");     road(40, 140, 40, 2.4, 0);       // THE GREENHOUSE SWEEP: a long right drift through a glasshouse of seedlings
  road(30, 40, 30, -3.0, 0);
  mark("rootrun");  road(40, 80, 40, 2.2, 0);        // the run to the roots: the stalk fills the sky
  road(0, 120, 0, 0, 0);
  // ---------- LEG 2: THE BEANSTALK ----------
  leg = 1;
  mark("stalk");    road(0, 50, 0, 0, 0);            // LEG 2 gate: through the root arch
  mark("spiral1");  spiral(30, 480, 30, 4.0, 8400, 4);   // THE GREAT SPIRAL: up and round the stalk, the patch shrinking below
  mark("leaf1");    road(0, 84, 0, 0, 0);            // out along a giant leaf (a platform: s.deck)
  { const y0 = lastY(); for (let k = 1; k <= 6; k++) add(0, y0 + 240 * (k / 6) * (k / 6)); }   //   its tip curls up into a ramp (eased: steeper at the lip)...
  const LIP = segs.length - 1;                       //   ...and off it: the hop to the twin stalk's leaf
  mark("gap");      { const y0 = lastY(); for (let k = 1; k <= 10; k++) add(0, y0 - 150 * k / 10); }   // the gap between the leaves: you fly it and drop onto the twin leaf, a little lower
  mark("leaf2");    road(0, 74, 0, 0, 0);   // (74: keeps the stalk kit after it on its every-6th-piece rhythm)
  mark("spiral2");  spiral(30, 440, 30, -4.0, 7600, 4);  // THE TWIN SPIRAL: the other way round
  mark("tendril");  road(40, 120, 40, 2.6, 6);       // along a tendril, still climbing
  road(40, 100, 40, -3.0, 4);
  mark("clouds");   road(0, 170, 0, 0, 10);          // UP THROUGH THE CLOUDS: a soft white veil (never a white-out), then sky
  // ---------- LEG 3: BLOSSOM TOP ----------
  leg = 2;
  mark("top");      road(0, 60, 0, 0, 0);            // LEG 3 gate: burst out above the clouds into the sunset
  mark("pods");     road(40, 90, 40, -3.0, 0);       // round onto THE POD BRIDGE: a long open bean pod slung between leaves
  road(0, 150, 0, 0, -3);
  mark("blooms");   road(40, 100, 40, 3.6, 4);       // the bean blossoms: giant flowers open as you pass
  mark("curl");     road(0, 40, 0, 0, 0);            // THE TENDRIL CURL: the world rolls once right round you (dead straight and flat)
  mark("roll");     road(0, 200, 0, 0, 0);
  mark("rollEnd");  road(0, 40, 0, 0, 0);
  mark("flies");    road(40, 120, 40, 2.8, 0);       // the firefly bend (fireflies everywhere at dusk: Jaime loves them)
  mark("petals");   road(30, 50, 30, -3.2, -2); road(30, 50, 30, 3.2, 0);   // PETAL SLALOM: left and right between fallen petals
  mark("dash");     road(40, 100, 40, -2.4, 8);      // the last climb, the top blossom ahead
  road(0, 120, 0, 0, 0);
  mark("finish");   road(0, 40, 0, 0, 0);            // the finish line in the heart of the top blossom
  const FINISH = at.finish + 20;
  mark("runout");   road(0, 560, 0, 0, 0);           // RUN-OUT: on through the blossom's heart (only seen after the finish)
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  const Z = ["start", "pumpkins", "peas", "cabbage", "carrots", "can", "snail", "compost", "pots", "rootrun", "stalk", "spiral1", "leaf1", "gap", "leaf2",
    "spiral2", "tendril", "clouds", "top", "pods", "blooms", "curl", "roll", "rollEnd", "flies", "petals", "dash", "finish", "runout"];
  Z.forEach((z, n) => zone(at[z], n + 1 < Z.length ? at[Z[n + 1]] : N, z));
  range(at.gap, at.leaf2, (s) => { s.gap = true; });
  range(at.leaf1, at.gap, (s) => { s.deck = true; s.wall = 1.4; });
  range(at.leaf2, at.leaf2 + 70, (s) => { s.deck = true; s.wall = 1.4; });
  range(at.pods + 170, at.pods + 320, (s) => { s.deck = true; s.wall = 1.15; s.pod = true; });
  range(at.spiral1, at.leaf1, (s) => { s.wall = 1.3; s.side = 1; });     // the stalk on the inside (right), the vine rail outside
  range(at.spiral2, at.tendril, (s) => { s.wall = 1.3; s.side = -1; });   // the twin stalk on the left
  range(at.top, at.runout, (s) => { if (!s.pod) s.wall = s.zone === "curl" || s.zone === "roll" || s.zone === "rollEnd" ? 1.25 : 1.55; });
  range(at.finish + 20 - 26, N, (s) => { s.wall = 1.3; });   // inside the top blossom: its petals' feet either side   // the broad leaves up top (the coil: tighter)
  // how high up (0 on the patch, 1 at the top of the stalk) and which sky (blended across the gates)
  const Y0 = segs[at.stalk].p1.world.y, YT = segs[at.top].p1.world.y;
  const cl01 = (v) => Math.max(0, Math.min(1, v)), sm = (v) => { v = cl01(v); return v * v * (3 - 2 * v); };
  for (const s of segs) {
    s.alt = s.leg === 0 ? 0 : s.leg === 2 ? 1 : cl01((s.p1.world.y - Y0) / (YT - Y0));
    s.sky = s.i < at.stalk - 30 ? 0 : s.i < at.spiral1 + 40 ? sm((s.i - (at.stalk - 30)) / (at.spiral1 + 40 - (at.stalk - 30)))
      : s.i < at.clouds + 60 ? 1 : s.i < at.clouds + 130 ? 1 + sm((s.i - (at.clouds + 60)) / 70) : 2;
  }
  // (the run-out's far end wraps to the start: past the results nobody sees it, but keep it the sunset world)
  range(at.runout, N, (s) => { s.sky = 2; s.alt = 1; s.leg = 2; });

  // ---------- jumps, parcels, treasures ----------
  const jumps = [{ seg: LIP, power: 1500, big: true }];
  const parcels = [];
  const row = (i) => { for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 }); };
  [at.start + 70, at.carrots + 40, at.snail + 200, at.stalk + 20, at.leaf1 + 30, at.tendril + 80, at.top + 20, at.blooms + 120, at.dash + 220].forEach(row);
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.peas + 40, 6, 0.5, -0.5); line(at.can + 60, 6, 0.6, 0.6); line(at.compost + 40, 5, -0.5, -0.5);
  line(at.spiral1 + 120, 6, 0.6, 0.6); line(at.leaf2 + 20, 5, 0, 0); line(at.spiral2 + 200, 6, -0.6, -0.6);
  line(at.pods + 200, 6, -0.4, 0.4); line(at.roll + 60, 6, 0, 0); line(at.flies + 60, 5, 0.55, 0.55);

  // ---------- what's by the road (js/scenery-beanstalk.js draws them) ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let sd = 71; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const both = (i, f) => { f(-1, i); f(1, i + 3); };
  S(START, "gantry", 0, { wide: true });
  S(START + 4, "packet", -2.2); S(at.start + 60, "fork", 2.3); S(at.rootrun + 100, "fork", -2.5);   // the seed packet ("Magic Beans"), garden forks
  // LEG 1: each stretch its own crop, bean canes and squash leaves between, a soil bed by the kerb all the way
  for (let i = at.start; i < at.stalk; i += 3) {
    const s = seg(i), z = s.zone;
    for (const side of [-1, 1]) {
      const r = rnd();
      if (z === "pumpkins" && r < 0.42) S(i, rnd() < 0.3 ? "pumpkin0" : rnd() < 0.5 ? "pumpkin1" : "pumpkin2", side * (2.1 + rnd() * 3.6));
      else if (z === "cabbage" && r < 0.5) S(i, rnd() < 0.5 ? "cabbage0" : "cabbage1", side * (2.0 + rnd() * 3.2));
      else if (z === "carrots" && i % 6 === 0) { S(i, rnd() < 0.5 ? "carrot0" : "carrot1", side * (1.75 + rnd() * 0.2)); if (rnd() < 0.8) S(i + 3, rnd() < 0.5 ? "carrot0" : "carrot1", side * (2.6 + rnd() * 0.4)); if (rnd() < 0.6) S(i, "carrot1", side * (3.6 + rnd() * 0.6)); }
      else if (z === "peas" && i % 6 === 3) S(i, "peavine", side * (1.65 + rnd() * 0.3));
      else if ((z === "start" || z === "rootrun" || z === "snail" || z === "can") && r < 0.22) S(i, pick(["squash0", "squash1", "canes", "squash0", "tomato", "lettuce"]), side * (2.0 + rnd() * 3.2));
      else if (z === "compost" && r < 0.24) S(i, pick(["pots", "squash1", "canes", "tomato"]), side * (1.9 + rnd() * 1.8));
      else if (z === "pots" && i % 6 === 0) S(i, rnd() < 0.7 ? "trays" : "tomato", side * (1.5 + rnd() * 0.1));
      else if (r < 0.12) S(i, pick(["squash0", "squash1", "lettuce"]), side * (2.2 + rnd() * 3.4));
      if (z !== "pots" && z !== "peas" && rnd() < 0.18) S(i, pick(["radish", "lettuce", "radish"]), side * (1.45 + rnd() * 0.35));   // little things by the kerb
      if (z !== "pots" && i % 12 === 0 && rnd() < 0.35) S(i, pick(["cabbage0", "lettuce", "pumpkin2", "cabbage1"]), side * (5.6 + rnd() * 3.5));   // the far rows
    }
    if (i % 75 === 30 && s.zone !== "pots" && s.zone !== "peas") S(i, rnd() < 0.5 ? "sunflower0" : "sunflower1", (rnd() < 0.5 ? -1 : 1) * (3.6 + rnd() * 2.5));   // giant sunflowers towering over it all
  }
  // the showpieces
  S(at.pumpkins + 75, "bigpump", 3.0); S(at.pumpkins + 225, "bigpump", -3.2, { v: 1 });   // the giant pumpkins the S winds round
  for (let i = at.peas + 6, k = 0; i < at.cabbage - 6; i += 24, k++) S(i, "peaarch", 0, { wide: true, ph: k });   // THE PEA-POD TUNNEL
  S(at.can + 70, "can", 3.5);                                          // the giant watering can, its spout over the road (spray and rainbow live)
  S(at.snail + 150, "snail", -2.3);                                    // the snail on the hill top
  S(at.compost + 60, "shed", 3.4); S(at.compost + 20, "pots", -2.0); S(at.compost + 110, "pots", 2.1);
  for (let i = at.pots + 6, k = 0; i < at.pots + 250; i += 12, k++) S(i, "glass", 0, { wide: true, ph: k });   // THE GREENHOUSE: glass frames over the road
  for (let i = at.rootrun + 40; i < at.stalk; i += 30) { S(i, "canes", -2.0 - rnd() * 0.6); S(i + 12, "canes", 2.0 + rnd() * 0.6); }
  S(at.stalk + 25, "rootarch", 0, { wide: true });                     // LEG 2 gate: the root arch at the foot of the stalk
  S(at.stalk + 6, "sign0", -2.1);                              // "Up the Beanstalk" (the welcome sign)
  // bend signs on the outside of the patch's proper bends
  for (let i = at.start; i < at.stalk; i++) {
    const c = segs[i].curve, p = seg(i - 1).curve;
    if (Math.abs(c) >= 2.3 && Math.abs(p) < 2.3) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // LEG 2: the stalk wall on the inside, a vine rail on the outside, leaves you pass under, little things on the stalk
  const PANELS = [0, 1, 0, 2, 1, 0, 1, 3, 0, 1, 2, 0];   // 2 a caterpillar on its way up, 3 a snail
  const spiralKit = (a, b, side) => {
    for (let i = a; i < b; i += 3) {
      const s = seg(i), climb = (i - a) / (b - a);
      if (i % 6 === 0) { S(i, "stalk" + PANELS[(i / 6) % PANELS.length], side * 1.6, { ph: i, climb }); S(i, "vrail", -side * 1.05); }
      if (i % 36 === 21 && climb > 0.04 && climb < 0.96) S(i, "leafover", 0, { wide: true, side, ph: i });   // a leaf from the stalk over the road
      if (i % 27 === 12) S(i, rnd() < 0.5 ? "podhang" : "bud", side * 1.45, { ph: i });   // a bean pod hanging off the stalk, a leaf bud
      if (i % 18 === 9) { rnd(); rnd(); }   // (was a leaf just past the rail: it read as a bush on the ground, so outside the rail is all air now; the rnd() calls stay)
      if (i % 60 === 30 && climb > 0.5) S(i, "cloud" + (i % 120 ? 0 : 1), -side * (4 + rnd() * 4), { sunk: true, low: true });   // little clouds below you near the top
    }
    S(a + Math.round((b - a) * 0.45), "sign1", -side * 1.62);   // "Halfway up!" (on the rail side)
  };
  spiralKit(at.spiral1, at.leaf1, 1);
  spiralKit(at.spiral2, at.tendril, -1);
  // the leaves: a leaf's edge either side, the stalk's other leaves below, the twin stalk's leaf ahead across the gap
  for (let i = at.leaf1; i < at.spiral2; i += 3) {
    if (seg(i).gap) continue;
    if (i % 9 === 0) for (const sd2 of [-1, 1]) { const k0 = rnd() < 0.5 ? "leaf0" : "leaf1", x0 = sd2 * (3 + rnd() * 3); if (Math.abs(i - LIP) > 60) S(i, k0, x0, { sunk: true }); }   // (none either side of the hop: over the lip they showed cut off at its crest)
    if (i % 12 === 6) S(i, "curlie", (rnd() < 0.5 ? -1 : 1) * (1.75 + rnd() * 0.3), { ph: i });
  }
  S(LIP - 26, "sign2", 1.35); S(LIP - 26, "sign2", -1.35);   // "Hop!" (on the leaf's edge)
  for (let i = LIP - 24; i <= LIP; i++) S(i, "leafcurl", 0, { wide: true, seg: i });          // leaf 1's edges curling up to its tip at the lip...
  for (let k = 1; k <= 6; k++) S(LIP + k, "leafcurl", 0, { wide: true, seg: LIP + k, tip: 1 });
  for (let k = 1; k <= 3; k++) S(at.leaf2 - k, "leafcurl", 0, { wide: true, seg: at.leaf2 - k, tip: 2 });   // ...its point past the lip, the twin leaf's point back at you
  // the tendril and the cloud layer
  for (let i = at.tendril; i < at.top; i += 3) {
    const s = seg(i);
    if (i % 6 === 0) { S(i, "vrail", -1.05); S(i, "vrail", 1.05); }
    if (s.zone === "tendril" && i % 12 === 0) S(i, rnd() < 0.5 ? "leaf0" : "leaf1", (rnd() < 0.5 ? -1 : 1) * (2.4 + rnd() * 3), { sunk: true });
    if (s.zone === "tendril" && i % 30 === 15) S(i, "cloud" + (i % 60 ? 0 : 1), (rnd() < 0.5 ? -1 : 1) * (3.5 + rnd() * 4), { sunk: true, low: true });
    if (s.zone === "clouds" && i % 6 === 0) for (const sd2 of [-1, 1]) if (rnd() < 0.75) S(i, "cloud" + (rnd() < 0.5 ? 0 : 1), sd2 * (1.9 + rnd() * 2.6), { sunk: true });   // cloud banks close by
  }
  // LEG 3: above the clouds
  for (let i = at.top; i < N; i += 3) {
    const s = seg(i), z = s.zone, past = i > FINISH + 520;
    if (past) break;
    if (i >= FINISH - 30) {   // inside the top blossom: stamens standing on its floor either side, inside the petals (they're placed below)
      if (i >= FINISH - 18 && i <= FINISH + 240 && i % 24 === 0) for (const sd2 of [-1, 1]) S(i + (sd2 > 0 ? 12 : 0), (i / 24) % 2 ? "stamen0" : "stamen1", sd2 * (1.45 + ((i * 7) % 13) / 13 * 0.5));
      continue;
    }
    if (s.pod) { if (i % 6 === 0) { S(i, "podwall", -1.36); S(i, "podwall", 1.36); } continue; }
    if (z === "curl" || z === "roll" || z === "rollEnd") {   // inside the coiled tendril: its turns pass over you, the world rolls round
      S(i, "coil", 0, { wide: true, ph: i, seg: i });   // one bit of the coiled tendril every 3 pieces: it winds on round you as one twisting tube
      continue;
    }
    if (i % 9 === 0) for (const sd2 of [-1, 1]) if (rnd() < 0.75) S(i, rnd() < 0.5 ? "pcloud0" : "pcloud1", sd2 * (2.15 + rnd() * 4.2), { sunk: true });   // the cloud tops all round
    if (i % 15 === 3) S(i, rnd() < 0.5 ? "leaf0" : "leaf1", (rnd() < 0.5 ? -1 : 1) * (2.3 + rnd() * 2.2), { sunk: true });
    if (z === "blooms" && i % 12 === 0) both(i, (sd2, j) => S(j, "bloom", sd2 * (1.85 + rnd() * 0.9), { ph: j, v: rnd() < 0.6 ? 0 : 1 }));
    if ((z === "flies" || z === "dash" || z === "top") && i % 30 === 0) S(i, "bloom", (rnd() < 0.5 ? -1 : 1) * (2.0 + rnd() * 1.4), { ph: i, v: rnd() < 0.5 ? 0 : 1 });
    if ((z === "petals" && i % 6 === 0) || (z !== "petals" && i % 21 === 0)) S(i, rnd() < 0.5 ? "petal0" : "petal1", (i % 12 ? 1 : -1) * (1.33 + rnd() * 0.06));   // petals fallen on the leaf's edge
  }
  // the leaf decks into and out of the pod bridge, and the last climb: big leaves either side
  const ringAt = (i, o) => seg(i).sprites.unshift(Object.assign({ kind: "pring", x: 0, wide: true, seg: i }, o));   // (first in its piece: the stamens and karts there stand in front of it)
  ringAt(FINISH - 26, { portal: true, n: 0 });   // THE TOP BLOSSOM: you drive in through its mouth...
  for (let i = FINISH - 24, n = 1; i <= FINISH + 540; i += 2, n++) ringAt(i, { n, exit: i + 2 > FINISH + 540 });   // ...its petals wrapped round you, ring by ring...
  S(FINISH, "starch", 0, { wide: true });                                                    // ...to the finish banner on the stamens in its heart
  for (const i of [FINISH + 60, FINISH + 120]) S(i, "starch", 0, { wide: true, v: 1 });
  S(at.dash + 60, "sign3", 1.33);                         // "Nearly there!" on the leaf's edge

  // ---------- the little map: an open route, walked at a natural scale (no bending it shut) ----------
  // 0.006 rad per unit of bend per piece is about what the closed laps use (the garden: 2 pi over its bends)
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * 0.006; x += Math.sin(a); y -= Math.cos(a); }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (let i = START; i <= FINISH; i++) { const p = pts[i]; mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const cl = (v) => Math.max(0, Math.min(1, v));
  const map = pts.map((p) => [cl((p[0] - mnx) / (mxx - mnx)), cl((p[1] - mny) / (mxy - mny))]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // the curl: 0 to 360 degrees over its 200 pieces plus 40 either side, a smootherstep, by distance (as Hamster Hideaway)
  function rollAt(z) {
    const q = (((z / SEG) % N) + N) % N, a0 = at.roll - 40, a1 = at.rollEnd + 40;
    if (q < a0 || q >= a1) return 0;
    const u = (q - a0) / (a1 - a0);
    return Math.PI * 2 * u * u * u * (u * (u * 6 - 15) + 10);
  }

  const legs = [{ name: "The Veggie Patch", seg: START }, { name: "The Beanstalk", seg: at.stalk }, { name: "Blossom Top", seg: at.top }];
  // cup: 7, the Daydream Cup (js/cup.js, once it has 4 tracks); preview: shown in Single Race only with ?track=beanstalk
  // until the hub opens the cup
  const T = { id: "beanstalk", theme: "beanstalk", song: "beanstalk", cup: 7, name: "Up the Beanstalk", blurb: "One climb, three legs, all the way up",
    SEG, segs, N, LEN, START, FINISH, legs, parcels, sweets, pads: [], jumps, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), LIP, rollAt,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
