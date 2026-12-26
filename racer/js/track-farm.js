// Toot Toot Rally: Autumn Harvest Farm (the third track of Cup 3, the Yummy Cup), a golden-hour farm in harvest colours.
// Built like the other tracks (js/track.js, js/track-pasta.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-farm.js knows what to draw there.
// The lap: out of the farmyard (the farmhouse with its clock and weathervane, the hot cider stand, hay wagons), round the
// pumpkin patch on the hillside (pumpkins roll down across the road: different spots every lap, a little busier each
// time), an S through the apple orchard, then in under the hay-bale gate into THE CORN MAZE: tall corn walls close in on
// both sides, sharp turns one after another, a scarecrow at every turn pointing the way, side alleys that go nowhere, the
// windmill and the hen house roof peeking over the corn. Out into the wheat fields (a tractor putters far off; two hay bales
// make a gentle chicane), down to the creek and through the COVERED BRIDGE, then the long straight to HENNY'S HEN HOUSE:
// it stands right across the road ahead, doors wide open, and you drive straight through it (lanterns, nest boxes of eggs), out
// the back doors, round the haystacks and home.
// Drive-throughs: the hen house and the covered bridge are rings (js/scenery-farm.js draws each cross-section, far to near,
// like the mountain tunnel), with a front sprite and an open back wall.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "yard", deck: false,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  const at = {}, turns = [];
  const mark = (name) => { at[name] = segs.length; };
  const turn = (enter, hold, leave, curve) => { turns.push({ a: segs.length, c: curve }); road(enter, hold, leave, curve, 0); };
  mark("start");   road(0, 110, 0, 0, 0);          // the farmyard
  mark("patch");   road(30, 60, 30, 2.4, 0); road(20, 40, 20, 0, 5);   // round the pumpkin patch, up the hillside
  mark("orchard"); road(30, 40, 30, -3.0, 0); road(30, 40, 30, 3.0, -5);   // an S through the apple orchard
  mark("gate");    road(0, 30, 0, 0, 0);           // the hay-bale gate into the maze
  mark("maze");                                     // THE CORN MAZE: turn after turn between the corn walls
  turn(14, 22, 14, 3.8); road(0, 30, 0, 0, 0);
  turn(14, 22, 14, -4.0); road(0, 24, 0, 0, 0);
  turn(14, 26, 14, 3.6); road(0, 30, 0, 0, 0);
  turn(14, 22, 14, -4.0); road(0, 20, 0, 0, 0);
  turn(14, 26, 14, -3.6); road(0, 30, 0, 0, 0);
  turn(14, 22, 14, 3.9); road(0, 34, 0, 0, 0);
  mark("fields");  road(30, 140, 30, -1.2, 0);     // out across the wheat fields: the tractor, the hay-bale chicane
  mark("creek");   road(20, 20, 20, 1.8, -4);      // down to the creek
  mark("bridge");  road(0, 60, 0, 0, 0);           // through the covered bridge
  mark("rise");    road(20, 30, 20, -2.0, 4);
  mark("approach"); road(0, 150, 0, 0, 0);         // the long straight: the hen house right across the road ahead
  mark("barn");    road(0, 40, 0, 0, 0);           // through the hen house
  mark("yard2");   road(30, 40, 30, 3.4, 0);       // out the back, round the haystacks
  mark("home");    road(40, 100, 40, -2.6, 0);     // home past the orchard's end
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.patch, at.orchard, "patch"); zone(at.orchard, at.gate, "orchard"); zone(at.gate, at.fields, "maze");
  zone(at.fields, at.creek, "fields"); zone(at.creek, at.bridge, "creek"); zone(at.rise, at.barn, "fields");
  zone(at.barn, at.yard2, "barn"); zone(at.home, at.court, "home");
  range(at.gate + 30, at.fields, (s) => { s.wall = 1.38; });   // the corn walls are close
  range(at.gate, at.gate + 30, (s) => { s.wall = 1.5; });
  // the creek: it runs right across under the covered bridge, and alongside a little either end of it
  const BRIDGE = { a: at.bridge, len: at.rise - at.bridge };
  range(at.bridge, at.rise, (s) => { s.deck = true; s.zone = "cbridge"; s.wall = 1.25; });
  // THE MILLPOND before the bridge: the road runs out along a grassy causeway with the wide pond either side, where the
  // pumpkin regatta is racing (it spills on under the causeway's culverts and away down the creek under the bridge)
  const POND = { a: at.creek - 50, b: at.bridge };
  range(POND.a, POND.a + 12, (s, i) => { s.creek = 1 - (i - POND.a + 1) / 12 * 0.88; });   // the bank, sloping down to the water
  range(POND.a + 12, POND.b, (s) => { s.creek = 0.12; s.pond = true; });
  range(at.rise, at.rise + 14, (s, i) => { s.creek = (i - at.rise + 1) / 14; });
  range(at.barn, at.yard2, (s) => { s.wall = 1.4; });
  const BARN = { a: at.barn, len: at.yard2 - at.barn };
  // (round 3) a packed-dirt farm lane: the last stretch of the straight, through the farm market up to the hen house door
  const LANE = { a: at.approach + 66, b: at.barn };
  range(LANE.a, LANE.b, (s) => { s.lane = true; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // the drive-throughs: a ring every road piece (a lantern frame every 5), the front, and the open back wall
  for (let k = 0; k <= BARN.len; k++) S(BARN.a + k, "bring", 0, { n: k, lamp: k % 5 === 2, exit: k === BARN.len, toExit: BARN.len - k, seg: BARN.a });
  S(BARN.a, "barn", 0, { wide: true, seg: BARN.a });
  for (const k of [6, 16, 26, 34]) { S(BARN.a + k, k % 20 === 6 ? "hay" : "bales", -1.34, { ph: k }); S(BARN.a + k + 4, k % 20 === 6 ? "bales" : "hay", 1.34, { ph: k + 1 }); }
  S(BARN.a + 20, "pumps", -1.3); S(BARN.a + 12, "pumps", 1.3);
  for (const [k, x] of [[10, 1.36], [22, -1.36], [30, 1.36]]) S(BARN.a + k, "f_nests", x);   // nest boxes of eggs along the walls
  for (let k = 0; k <= BRIDGE.len; k++) S(BRIDGE.a + k, "cring", 0, { n: k, lamp: k % 6 === 3, exit: k === BRIDGE.len, toExit: BRIDGE.len - k, seg: BRIDGE.a });
  S(BRIDGE.a, "cport", 0, { wide: true, seg: BRIDGE.a });
  // THE PUMPKIN REGATTA on the creek: giant hollowed-out pumpkin boats racing downstream, under the covered bridge
  // (they float right across the view and pass behind its portal), a finish line of bunting, the regatta sign
  for (const [k, n] of [[2, 3], [5, 2]]) for (let j = 0; j < n; j++) S(BRIDGE.a + k, "pboat", 0, { lo: -18, hi: 18, v: 0.9 + j * 0.17 + k * 0.03, ph: j * 12 / n + k, col: (j + k) % 3, flag: (j * 2 + k) % 4, num: j + 1 + k, s: 1.35 });
  // out on the millpond, boat after boat, big and bright, racing across towards the culverts and on out the far side;
  // lines of buoys mark the lanes, and the regatta's start dock with its bunting stands out on the water
  let num = 3;
  for (let i = POND.a + 16; i < POND.b - 2; i += 5) {
    const k = i - POND.a;
    S(i, "pboat", 0, { lo: -11, hi: -2.3, v: 0.55 + (k % 7) * 0.05, ph: (k * 2.3) % 8.7, col: k % 3, flag: k % 4, num: num++ % 9 + 1, s: 1.3 + (k % 3) * 0.12 });
    S(i + 2, "pboat", 0, { lo: 2.3, hi: 11, v: 0.6 + (k % 5) * 0.05, ph: (k * 1.7) % 8.7, col: (k + 1) % 3, flag: (k + 2) % 4, num: num++ % 9 + 1, s: 1.3 + ((k + 1) % 3) * 0.12 });
  }
  for (let i = POND.a + 20; i < POND.b - 4; i += 12) S(i, "f_buoys", 0, { from: 2.5, to: 12, ph: i });
  S(POND.a + 22, "f_dock", -5.2); S(POND.a + 58, "f_dock", 5.6);
  for (let i = POND.a + 12; i < POND.b - 1; i += 3) for (const sd of [-1, 1]) if (rnd() < 0.55) S(i, "reeds", sd * (1.95 + rnd() * 0.2), { ph: rnd() * 6 });
  S(BRIDGE.a + 1, "finish", 4.4);   // (round 3) nearer than the boats, so they sail in under the banner rather than over it
  S(POND.a + 4, "regatta", -3.2); S(BRIDGE.a - 30, "regatta", -2.9);

  // the corn maze: two rows of corn each side (the walls), the odd side alley that goes nowhere, a scarecrow at each turn
  const CORNK = ["corn0", "corn1", "corn2", "f_corn3", "f_corn4", "corn0", "corn1", "corn2"];
  const alleys = [];
  for (let k = 0; k < 6; k++) { const t = turns[k]; alleys.push([t.a - 22, t.c > 0 ? 1 : -1]); }   // an opening on the far side, just before the turn
  const inAlley = (i, sd) => alleys.some(([a, s]) => s === sd && i >= a && i < a + 9);
  // The walls are never even rows (Jaime: no vertical-stripe look): clumps of five different shapes at uneven spacing
  // and depth, and now and then a gap in the near wall where something peeks out: a lantern on its post glowing in the
  // corn's shade, or a scarecrow standing in it; tall sunflowers poke up over the corn here and there.
  const gaps = [];
  for (const sd of [-1, 1]) for (let i = at.gate + 40 + (sd > 0 ? 9 : 0); i < at.fields - 10; i += 26 + ((rnd() * 22) | 0)) if (!inAlley(i, sd) && !inAlley(i - 6, sd)) gaps.push([i, sd, rnd() < 0.6 ? "f_lantern" : "scarecrow"]);
  const inGap = (i, sd) => gaps.some(([a, s]) => s === sd && i > a - 10 && i <= a + 1);
  for (const sd of [-1, 1]) {
    let next0 = at.gate + 26 + (sd > 0 ? 1 : 0), next1 = at.gate + 28;
    for (let i = at.gate + 26; i < at.fields + 6; i++) {
      if (inAlley(i, sd)) {   // a side alley: the wall steps back, the alley's end wall of corn further out
        if (i % 2 === 0) S(i, CORNK[(i / 2 + (sd > 0 ? 1 : 0)) % 5 | 0], sd * (4.5 + rnd() * 0.3), { ph: rnd() * 6, row: 2 });
        continue;
      }
      if (i >= next0) { next0 = i + 2 + ((rnd() * 2.6) | 0); if (!inGap(i, sd)) S(i, CORNK[(rnd() * CORNK.length) | 0], sd * (1.86 + rnd() * 0.22), { ph: rnd() * 6, row: 0 }); }
      if (i >= next1) { next1 = i + 4 + ((rnd() * 4) | 0); S(i, CORNK[(rnd() * CORNK.length) | 0], sd * (2.65 + rnd() * 0.5), { ph: rnd() * 6, row: 1 }); }
    }
  }
  for (const [i, sd, kind] of gaps) S(i, kind, sd * (kind === "scarecrow" ? 1.8 : 1.5), { ph: i * 0.7 });
  for (let i = at.gate + 60; i < at.fields - 20; i += 30 + ((rnd() * 30) | 0)) { const sd = rnd() < 0.5 ? -1 : 1; if (!inAlley(i, sd)) S(i, "f_tallsun", sd * (2.25 + rnd() * 0.3), { ph: rnd() * 6 }); }
  for (const [a, sd] of alleys) { S(a - 1, "corn" + (a % 3), sd * 3.2, { ph: 1, row: 1, end: true }); S(a + 9, "f_corn" + (3 + (a % 2)), sd * 3.2, { ph: 2, row: 1, end: true }); S(a + 4, "nope", sd * 3.9); }
  turns.forEach((t, k) => { const sd = t.c > 0 ? 1 : -1; S(t.a - 8, sd > 0 ? "scareR" : "scareL", -sd * 1.62, { ph: k * 1.7 }); });
  S(at.gate + 2, "mgate", 0, { wide: true, seg: at.gate + 2 });
  // glimpses over the corn: the windmill and the silo standing up beyond the walls
  S(at.maze + 70, "wpump", -7.5, { ph: 0.5, big: true }); S(at.maze + 250, "silo", 8.5); S(at.maze + 360, "wpump", 7, { ph: 2, big: true });
  // the corn field round the maze, seen from outside: rows of corn standing off the road
  for (let i = at.orchard + 150; i < at.gate + 26; i += 2 + ((rnd() * 2) | 0)) for (const sd of [-1, 1]) S(i, CORNK[(rnd() * CORNK.length) | 0], sd * (i < at.gate ? 4.4 + rnd() * 2 : 2.3 + rnd() * 0.25), { ph: rnd() * 6, row: 1 });
  for (let i = at.fields + 6; i < at.fields + 60; i += 3) for (const sd of [-1, 1]) if (rnd() < 0.7) S(i, CORNK[(rnd() * CORNK.length) | 0], sd * (3 + (i - at.fields) * 0.06 + rnd()), { ph: rnd() * 6, row: 1 });

  // the scatter: the world's things by the road, a little random so it never looks tiled
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || z === "maze" || z === "barn" || s.creek || s.pond) continue;
    for (const sd of [-1, 1]) {
      const r = rnd(), far = 2.8 + rnd() * 2.6;
      if (s.lane) { if (r < 0.2) S(i, "leaves", sd * (1.5 + rnd() * 0.4)); }
      else if (z === "orchard") {   // (round 2) the orchard in tidy planted rows (a mass of random round crowns read as circles)
        const row = i % 12, big = (i / 12 | 0) % 5 === 3;
        if (row === 0) S(i, big ? "apple1" : "apple0", sd * 2.75, { ph: rnd() * 6 });
        else if (row === 6) S(i, "apple0", sd * 4.7, { ph: rnd() * 6 });
        else if (r < 0.12) S(i, "leaves", sd * (1.5 + rnd() * 0.6)); else if (r < 0.2) S(i, "crate", sd * (1.7 + rnd() * 0.4));
      }
      else if (z === "patch") { if (r < 0.4 && sd > 0) S(i, "patch" + ((rnd() * 2) | 0), sd * (1.8 + rnd() * 2.6), { ph: rnd() * 6 }); else if (r < 0.55) S(i, "sunf" + ((rnd() * 2) | 0), sd * (1.6 + rnd() * 0.4), { ph: rnd() * 6 }); else if (r < 0.66) S(i, "leaves", sd * (1.5 + rnd() * 0.5)); else if (r < 0.7) S(i, "apple0", sd * far * 1.3, { ph: rnd() * 6 }); }
      else if (z === "fields") { if (r < 0.2) S(i, "sunf" + ((rnd() * 2) | 0), sd * (1.6 + rnd() * 0.4), { ph: rnd() * 6 }); else if (r < 0.32) S(i, "shock", sd * far); else if (r < 0.37) S(i, "bales", sd * (far + 0.5)); else if (r < 0.46) S(i, "leaves", sd * (1.5 + rnd() * 0.5)); }
      else if (z === "creek") { if (r < 0.3) S(i, "reeds", sd * (1.6 + rnd() * 0.6), { ph: rnd() * 6 }); else if (r < 0.42) S(i, "apple1", sd * far, { ph: rnd() * 6 }); }
      else { if (r < 0.16) S(i, "sunf" + ((rnd() * 2) | 0), sd * (1.6 + rnd() * 0.3), { ph: rnd() * 6 }); else if (r < 0.23) S(i, rnd() < 0.7 ? "apple0" : "shock", sd * far * 1.2, { ph: rnd() * 6 }); else if (r < 0.4) S(i, "leaves", sd * (1.5 + rnd() * 0.5)); else if (r < 0.46) S(i, "pumpkin" + ((rnd() * 3) | 0), sd * (1.6 + rnd() * 0.5)); }
    }
    // split-rail fences along the farmyard, the patch and the fields
    if (i % 6 === 0 && !s.lane && !(i >= POND.a - 6 && i < POND.b) && (z === "yard" || z === "home" || z === "patch" || z === "fields")) for (const sd of [-1, 1]) S(i, "fence", sd * 2.25);
  }
  // the farmyard: the farmhouse (clock, weathervane, chimney smoke), the hot cider stand, hay wagons, the windmill
  S(at.start + 64, "house", -4.6, { seg: at.start + 64 });
  S(at.start + 40, "cider", 3.5, { ph: 0 }); S(at.home + 120, "cider", -3.6, { ph: 1.5 });
  S(at.start + 92, "wagon", 3.7); S(at.patch + 30, "wagon", -3.9); S(at.yard2 + 60, "wagon", 4.2);
  S(at.start + 20, "wpump", 5.6, { ph: 0 }); S(at.fields + 90, "wpump", -5.4, { ph: 1.2 }); S(at.home + 40, "wpump", 6.5, { ph: 2.4 });
  for (const [i, x] of [[at.start + 8, -2.6], [at.start + 30, -2.4], [at.start + 100, -2.7], [at.court + 10, 2.6], [at.yard2 + 20, -2.8], [at.yard2 + 50, 2.9], [at.yard2 + 80, -3]]) S(i, "bales", x);
  for (const [i, x] of [[at.start + 50, 2.4], [at.start + 76, -2.3], [at.home + 70, 2.5], [at.court + 30, -2.4]]) S(i, "pumpkin" + (i % 3), x);
  S(at.patch - 4, "fsign", -2.3); S(at.gate - 26, "msign", 2.3); S(at.approach + 20, "bsign", -2.2);
  for (const [i, x] of [[at.patch + 40, 2.8], [at.patch + 90, 3.4], [at.patch + 140, 2.9]]) S(i, "scarecrow", x, { ph: i });
  // the hen house straight: haystacks and pumpkins either side, the silo beside the hen house
  for (let k = 10; k < 62; k += 14) { S(at.approach + k, k % 28 ? "shock" : "bales", (k % 28 ? -1 : 1) * (2.6 + (k % 3) * 0.4)); S(at.approach + k + 7, "pumpkin" + (k % 3), (k % 28 ? 1 : -1) * 1.7); }
  S(at.barn - 4, "silo", 6.2);
  // the farm market along the lane: stalls of apples, pumpkins and pies, crates and pumpkin piles at the kerb, lamp posts
  for (const [k, kind, x] of [[78, "f_stall0", -3.1], [96, "f_stall1", 3.1], [116, "f_stall1", -3.2], [132, "f_stall0", 3.2]]) S(at.approach + k, kind, x);
  for (const [k, kind, x] of [[72, "pumps", 1.75], [86, "crate", -1.75], [104, "pumps", -1.8], [110, "crate", 1.75], [124, "bales", 2.4], [140, "pumps", -1.75]]) S(at.approach + k, kind, x);
  for (let k = 68; k < 150; k += 16) for (const sd of [-1, 1]) S(at.approach + k + (sd > 0 ? 8 : 0), "f_lantern", sd * 1.42, { ph: k + sd });
  // (round 3) THE OLD FARM MILL beyond the farmyard, and another off the long straight to the hen house (sails turning),
  // and a farm windpump close by the road in the yard
  S(at.start + 80, "f_mill", 5.4, { seg: at.start + 80, ph: 0.4 }); S(at.approach + 60, "f_mill", -5.4, { seg: at.approach + 60, ph: 1.9 });
  S(at.start + 86, "wpump", -3.1, { ph: 0.9 });
  // (round 2) big orange autumn trees back by the covered bridge and the millpond's banks
  for (const [i, x] of [[at.rise + 6, -3.3], [at.rise + 9, 3.6], [at.rise + 18, -3.9], [at.rise + 22, 3.3], [POND.a - 6, 3.2], [POND.a - 2, -3.4], [POND.a + 3, 4.6]]) S(i, "f_bigtree", x, { ph: i });
  // bend signs on every proper bend outside the maze (the maze has its scarecrows)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.3 && Math.abs(p) < 2.3 && z !== "maze" && !seg(i + 6).deck && z !== "barn") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- obstacles: rolling pumpkins and the hay-bale chicane ----------
  // Pumpkins roll down off the hillside patch (and off the farm carts) across the road: each site plans its pumpkin every
  // lap (on or off, where, which way, how fast), timed to cross your line, or near it, as you get there. A pumpkin hit is a
  // goofy spin and a "Bonk!". Two hay bales on the fields straight, well apart and staggered so there's always a clear line,
  // and a moment's grace after a bale bump so one bale never sends you into the next (Jaime).
  const BALES = [[at.fields + 60, -0.5], [at.fields + 120, 0.5]];
  const SITES = [[at.patch + 20, 60], [at.patch + 90, 50], [at.patch + 140, 30], [at.orchard + 40, 50], [at.orchard + 120, 50],
    [at.fields + 10, 30], [at.rise + 10, 40], [at.approach + 40, 70], [at.yard2 + 10, 70]].map(([a, span]) => ({ a, span }));
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const X0 = 3.7, PUMP_R = 0.3, BALE_R = 0.4;
  const WORDS = ["Bonk!", "Bonk!", "Thunk!", "Boing!", "Squash!"];
  const list = [];
  let passes = 0;
  function plan(site) {
    site.pass = (site.pass || 0) + 1;
    const p = [0.42, 0.52, 0.64, 0.64][Math.min(3, site.pass - 1)];   // a little busier lap by lap
    site.on = Math.random() < p;
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = site.a < at.orchard ? -1 : Math.random() < 0.5 ? -1 : 1;   // down the hill on the patch (it's on your right)
    site.v = 0.85 + Math.random() * 0.6;
    site.aim = Math.random() < 0.45 ? null : (Math.random() - 0.5) * 1.5;   // null: right across your line
    site.pair = Math.random() < 0.2;
    site.state = site.on ? "armed" : "spent";
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const [i, x] of BALES) list.push({ obst: true, kind: "bale", seg: i, z: i * SEG + SEG / 2, x, wob: 0, hits: new Set(), cool: new Map(), dodge: new Map() });
    for (const s of SITES) { s.pass = 0; s.near = false; plan(s); }
  }
  function spawn(site, x, v, delay) {
    if (list.filter((o) => o.kind === "pumpkin").length >= 6) return;
    list.push({ obst: true, kind: "pumpkin", z: site.z + (delay || 0), x, v, rot: Math.random() * 6, hop: 0, life: 0, hits: new Set(), dodge: new Map(), poof: 0,
      size: 0.9 + Math.random() * 0.25, col: (Math.random() * 3) | 0 });
  }
  function step(dt, ctx) {
    const karts = ctx.karts, me = ctx.player;
    if (!me) return;
    for (const k of karts) if (k.baleGrace > 0) k.baleGrace -= dt;
    for (const s of SITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed") {
        const aim = s.aim == null ? me.x : s.aim, tArr = dz / Math.max(4500, me.speed), lead = (X0 + s.dir * aim) / s.v;
        if (dz < LEN / 2 && tArr <= lead) {
          const x = aim - s.dir * s.v * tArr;
          spawn(s, Math.abs(x) > X0 ? -s.dir * X0 : x, s.dir * s.v);
          if (s.pair) spawn(s, Math.abs(x) > X0 ? -s.dir * (X0 + 0.9) : x - s.dir * 0.9, s.dir * s.v, 700);
          s.state = "spent";
        }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; plan(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "pumpkin") {
        o.life += dt; o.x += o.v * dt; o.rot += o.v * dt * 3.2;
        if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 1.6);
        if (o.poof > 0) o.poof -= dt;
        if ((Math.abs(o.x) > X0 + 1.2 && Math.sign(o.x) === Math.sign(o.v)) || o.life > 12) { list.splice(i, 1); continue; }
      } else {
        if (o.wob > 0) o.wob = Math.max(0, o.wob - dt * 2.2);
        for (const [k, t] of o.cool) if (t - dt <= 0) { o.cool.delete(k); o.hits.delete(k); } else o.cool.set(k, t - dt);
      }
      for (const k of karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued())) continue;
        const dz = wrapZ(o.z - k.z);
        if (Math.abs(dz) > (o.kind === "pumpkin" ? 230 : 170)) continue;
        const dx = k.x - o.x;
        if (o.kind === "pumpkin") {
          if (Math.abs(dx) > PUMP_R * o.size || o.hop > 0.6) continue;
          o.hits.add(k); o.hop = 1; o.poof = 0.45; o.v *= 0.8;
          ctx.hit(k, "weed");
          if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
        } else {
          if (Math.abs(dx) > BALE_R || k.baleGrace > 0) continue;
          o.hits.add(k); o.cool.set(k, 1.2); o.wob = 1; k.baleGrace = 1.5;
          const sd = dx >= 0 ? 1 : -1;   // a soft bump: mostly a slow-down, a gentle nudge to the open side
          k.x = o.x + sd * (BALE_R + 0.02); k.bx = sd * 0.6; k.speed *= 0.7; k.bumpT = 0.4;
          k.word = { text: "Fwump!", t: 0 };
          ctx.bump(k);
        }
      }
    }
  }
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 5200) continue;
      const tA = dz / Math.max(3000, k.speed);
      const ox = o.kind === "pumpkin" ? o.x + o.v * tA : o.x, r = o.kind === "pumpkin" ? 0.42 : 0.6;
      if (o.kind === "pumpkin" && Math.abs(ox) > 1.3) continue;
      if (Math.abs(ox - target) > r) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < (o.kind === "bale" ? 0.8 + 0.2 * k.ai.skill : 0.3 + 0.55 * k.ai.skill); o.dodge.set(k, ok); }
      if (!ok) continue;
      const side = o.kind === "bale" ? -Math.sign(o.x) : (ox > 0.35 ? -1 : ox < -0.35 ? 1 : (k.x <= ox ? -1 : 1));
      target = Math.max(-0.88, Math.min(0.88, ox + side * (r + 0.1)));
    }
    return target;
  }

  // item parcels, treasures and boost pads (a line of them on the way out of the maze, and on the hen house floor)
  const parcels = [];
  for (const i of [at.start + 104, at.orchard + 60, at.fields + 30, at.approach + 70]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, -0.45, -0.45);
  line(at.patch + 60, 5, 0.4, -0.2);
  line(at.orchard + 20, 5, -0.5, -0.5);
  line(at.maze + 36, 4, -0.3, -0.3);
  line(at.maze + 200, 4, 0.35, 0.35);
  line(at.fields + 80, 5, -0.5, 0.5);       // through the chicane's open sides
  line(at.bridge + 15, 6, 0, 0);            // through the covered bridge
  line(at.approach + 100, 5, 0.45, 0.45);
  line(at.barn + 8, 5, -0.3, -0.3);         // across the hen house floor
  line(at.home + 50, 5, 0.45, 0.45);
  const pads = [];
  for (const [k, x] of [[at.fields + 4, 0], [at.barn + 30, 0.4]]) pads.push({ seg: k, x, len: 4 });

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

  const T = { id: "farm", theme: "farm", song: "farm", cup: 3, name: "Autumn Harvest Farm", blurb: "Find your way through the corn maze",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, barn: BARN, cbridge: BRIDGE, turns,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
