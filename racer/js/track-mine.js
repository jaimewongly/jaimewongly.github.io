// Toot Toot Rally: Crystal Gem Mine (the fourth track of Cup 4, "Treasure and Tides", a placeholder name), a sparkling
// underground gem mine: cozy, never spooky. Built like the other tracks (js/track.js, js/track-farm.js): a long list of
// short road pieces with a bend and a height each, and a zone, so js/scenery-mine.js knows what to draw there.
// The lap: out of the mine camp in the afternoon sun (the mine office with its clock and bell, gem crates, parked carts,
// pines), up the valley to the mountain face and in through THE TIMBERED MINE ENTRANCE. Down the adit (timber sets and
// lanterns, the mine-cart rail beside you), out into the GLOWING GROTTO: a lit cavern world, deep violet-blue, crystal
// clusters, glowing mushrooms, fireflies, stalagmites, gem veins in the rock, little carts of gems rolling along the rail.
// A mine-cart crossing (carts roll across the road: steer through the gap), then the long straight to THE GIANT GEODE,
// standing right across the road, split open: you drive through it (an amethyst cavern lined with huge glowing
// crystals). Out of it and down THE CRYSTAL SHAFT: a spiral road round a giant glowing crystal column, down and down.
// At the bottom THE UNDERGROUND LAKE, mirror-still and full of crystal reflections, crossed on a wooden TRESTLE BRIDGE
// (a timber gate at each end). Then the mine works: the big CRYSTAL WATERWHEEL turning under an underground waterfall,
// the ORE ELEVATOR going up and down, CRYSTAL JUNCTION (the miners' station, right over the road, a big clock and
// lanterns), a second crossing, the sparkle cave (crystals drop from the ceiling: watch for the shadows), up the exit
// tunnel and back out into the daylight, down past the gem flume and home.
// Drive-throughs: the adit, the geode and the exit tunnel are rings (js/scenery-mine.js draws each cross-section, far to
// near, like the mountain tunnel and the farm's barn), each with a front sprite with a hole in it.
// Cup: 4 ("Treasure and Tides"). If js/cup.js has no Cup 4 entry yet, the track still races in Single Race; the hub
// adds the cup's entry when Cup 4's tracks merge.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "camp", deck: false,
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
  mark("start");    road(0, 90, 0, 0, 0);            // the mine camp: the office, crates, carts
  mark("valley");   road(30, 40, 30, 1.6, 3);        // up the valley to the mountain face
  mark("adit");     road(12, 106, 12, -1.3, -8);     // THE ADIT: in through the timbered entrance, down into the mountain
  mark("grotto");   road(25, 40, 25, 2.6, 0); road(25, 40, 25, -2.6, -4);   // the glowing grotto: an S between the crystals
  mark("xing1");    road(0, 30, 0, 0, 0);            // the first mine-cart crossing
  mark("approach"); road(0, 100, 0, 0, 0);           // the long straight: the giant geode right across the road ahead
  mark("geode");    road(10, 50, 10, 0.9, 0);        // THROUGH THE GEODE
  mark("rim");      road(0, 16, 0, 0, 0);
  mark("shaft");                                     // THE CRYSTAL SHAFT: round and round the crystal column, down and down
  { const n0 = 30, n1 = 270, n2 = 30, tot = n0 + n1 + n2, y0 = lastY(), DROP = 6600;
    for (let n = 0; n < tot; n++) add(n < n0 ? ease.in(0, -3.6, n / n0) : n < n0 + n1 ? -3.6 : ease.inOut(-3.6, 0, (n - n0 - n1) / n2), y0 - DROP * ease.inOut(0, 1, (n + 1) / tot)); }
  mark("shore");    road(0, 40, 0, 0, 0);            // the lake shore
  mark("trestle");  road(20, 90, 20, 1.4, 0);        // THE TRESTLE BRIDGE over the underground lake
  mark("far");      road(0, 20, 0, 0, 0);
  mark("works");    road(25, 60, 25, -2.4, 0);       // the mine works: the waterwheel, the ore elevator
  mark("junction"); road(0, 30, 0, 0, 0);            // Crystal Junction, the miners' station over the road
  mark("xing2");    road(0, 30, 0, 0, 0);            // the second crossing
  mark("sparkle");  road(20, 70, 20, 1.2, 8);        // the sparkle cave: crystals dropping from the ceiling
  mark("exit");     road(14, 92, 14, -1.1, 22);      // THE EXIT TUNNEL, up and up, back out into the daylight
  mark("out");      road(30, 60, 30, 2.2, 0);        // out in the sun: down past the gem flume
  const fixY = lastY();
  mark("fix");      road(0, 70, 0, 0, -fixY / SEG);
  mark("court");    road(0, 30, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.valley, at.adit, "valley"); zone(at.adit, at.grotto, "adit"); zone(at.grotto, at.geode, "grotto");
  zone(at.approach, at.geode, "approach"); zone(at.geode, at.rim, "geode"); zone(at.rim, at.shaft, "approach");
  zone(at.shaft, at.shore, "shaft"); zone(at.shore, at.works, "lake"); zone(at.works, at.sparkle, "works");
  zone(at.sparkle, at.exit, "sparkle"); zone(at.exit, at.out, "exit"); zone(at.out, at.court, "out");
  // how far down the shaft (0 the top, 1 the bottom): the cavern backdrop rises past you as you go down
  const Y0S = segs[at.shaft].p1.world.y, Y1S = segs[at.shore].p1.world.y;
  for (const s of segs) s.depth = 0;
  range(at.shaft, at.shore, (s) => { s.depth = Math.max(0, Math.min(1, (Y0S - s.p1.world.y) / (Y0S - Y1S))); s.wall = 1.32; });
  range(at.shore, at.out, (s) => { s.depth = 1; });
  range(at.adit, at.grotto, (s) => { s.wall = 1.42; });
  range(at.exit, at.out, (s) => { s.wall = 1.42; });
  range(at.geode, at.rim, (s) => { s.wall = 1.5; });
  // the mine-cart rail beside the road (right side, in road half-widths): in the adit, the grotto, the works, the exit
  const RAIL = 1.78;
  const railRuns = [[at.valley + 60, at.xing1], [at.xing1 + 30, at.geode - 4], [at.works, at.exit + 120]];
  for (const [a, b] of railRuns) range(a, b, (s) => { s.rail = RAIL; s.wall = Math.min(s.wall || 9, 1.45); });
  // the lake: water off both sides along the shore, right across under the trestle
  const TRESTLE = { a: at.trestle, len: at.far - at.trestle };
  range(at.shore - 6, at.works + 12, (s, i) => { s.lake = 1; });
  range(at.trestle, at.far, (s) => { s.deck = true; s.wall = 1.25; });
  // the crossings: rails right across the road
  const XINGS = [at.xing1 + 14, at.xing2 + 14];
  for (const x of XINGS) for (let k = -1; k <= 1; k++) seg(x + k).xrail = k + 2;

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 37; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  // the drive-throughs: a ring every road piece (a timber set every 5 / a crystal rib every 3), the front sprite
  const ringRun = (a, len, kind, every) => { for (let k = 0; k <= len; k++) S(a + k, kind, 0, { n: k, lamp: k % every === 2, exit: k === len, toExit: len - k, seg: a + k, grp: a, ph: k * 0.7 }); };
  const ADIT = { a: at.adit, len: at.grotto - at.adit }, GEODE = { a: at.geode, len: at.rim - at.geode }, EXIT = { a: at.exit, len: at.out - at.exit };
  ringRun(ADIT.a, ADIT.len, "tring", 5); S(ADIT.a, "mportal", 0, { wide: true, seg: ADIT.a });
  ringRun(GEODE.a, GEODE.len, "gring", 3); S(GEODE.a, "geode", 0, { wide: true, seg: GEODE.a });
  ringRun(EXIT.a, EXIT.len, "tring", 5); S(EXIT.a, "xportal", 0, { wide: true, seg: EXIT.a });

  // the scatter: each zone's own things, a little random so it never looks tiled
  const CAVE = ["xtal0", "xtal1", "xtal2", "xtal3"], ROCKS = ["rock0", "rock1"];
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || z === "adit" || z === "exit" || z === "geode" || z === "shaft") continue;
    for (const sd of [-1, 1]) {
      if (s.rail && sd > 0) { if (rnd() < 0.18) S(i, pick(CAVE.concat(ROCKS)), sd * (2.7 + rnd() * 1.6), { ph: rnd() * 6 }); continue; }
      const r = rnd(), far = 2.6 + rnd() * 2.8;
      if (z === "camp" || z === "valley" || z === "out" || z === "fix") {
        if (r < 0.3) S(i, "pine" + ((rnd() * 2) | 0), sd * (2.4 + rnd() * 3.2), { ph: rnd() * 6 });
        else if (r < 0.4) S(i, pick(ROCKS), sd * far);
        else if (r < 0.48) S(i, "tuft", sd * (1.5 + rnd() * 0.6), { ph: rnd() * 6 });
        else if (r < 0.52) S(i, "boulder", sd * (1.7 + rnd() * 0.6));
      } else if (z === "lake") {
        if (s.lake && rnd() < 0.12) S(i, "isle" + ((rnd() * 2) | 0), sd * (3.2 + rnd() * 3), { ph: rnd() * 6 });
      } else {   // the cavern: crystals, mushrooms, stalagmites, gem-veined rock
        if (r < 0.26) S(i, pick(CAVE), sd * (1.65 + rnd() * 1.4), { ph: rnd() * 6 });
        else if (r < 0.42) S(i, "mush" + ((rnd() * 2) | 0), sd * (1.5 + rnd() * 0.5), { ph: rnd() * 6 });
        else if (r < 0.56) S(i, "stalag" + ((rnd() * 2) | 0), sd * far, { ph: rnd() * 6 });
        else if (r < 0.66) S(i, pick(ROCKS), sd * (far + 0.4));
        else if (r < 0.72) S(i, "bigx" + ((rnd() * 2) | 0), sd * (far + 1.6), { ph: rnd() * 6 });
      }
    }
  }
  // Mr. Picky round 1, a fuller cavern midground: timber prop sets with lanterns, the miners' tools, groves of tall
  // glowing mushrooms, parked carts of gems, and great crystal formations further out, so every distance has something
  const caveOK = (i) => { const s = seg(i), z = s.zone; return !s.deck && !s.lake && (z === "grotto" || z === "approach" || z === "works" || z === "sparkle"); };
  for (let i = at.grotto + 8, n = 0; i < at.exit - 6; i += 26, n++) {
    if (!caveOK(i)) continue;
    const sd = n % 2 ? 1 : -1, s = seg(i);
    S(i, "mn_tprop", sd > 0 && s.rail ? 2.45 : sd * 1.78, { ph: i * 0.7 });
    if (n % 3 === 1) S(i + 11, "mn_tools", sd > 0 ? -2.3 : (seg(i + 11).rail ? 2.7 : 2.3));
    if (n % 2 === 0) S(i + 5, "mn_mushg" + (n % 4 ? 1 : 0), -sd * (3.4 + rnd() * 2), { ph: rnd() * 6 });
    if (n % 4 === 2) S(i + 17, "pcart", -2.5, { col: n % 3 });
    S(i + 13, "bigx" + (n % 2), (n % 3 ? -1 : 1) * (6 + rnd() * 3.5), { ph: rnd() * 6 });
    if (n % 2) S(i + 20, CAVE[n % 4], (n % 4 < 2 ? 1 : -1) * (4.2 + rnd() * 2.5), { ph: rnd() * 6 });
  }
  // lantern posts along the cavern road (they sway a little), and pines + lamps outside
  for (let i = at.grotto; i < at.exit; i += 18) { const z = seg(i).zone; if (z === "geode" || z === "shaft" || seg(i).deck) continue; S(i, "lamp", seg(i).rail ? -1.55 : (i % 36 ? -1.55 : 1.55), { ph: i }); }
  // the mine camp: the office (its clock and bell), crates of gems, parked carts, the gem flume, the welcome sign
  S(at.start + 58, "office", -4.2, { seg: at.start + 58 });
  S(at.start + 36, "crates", 2.5); S(at.start + 70, "crates", -2.4); S(at.court + 12, "crates", 2.6);
  S(at.start + 24, "pcart", 2.4, { col: 0 }); S(at.start + 80, "pcart", 2.3, { col: 1 }); S(at.fix + 20, "pcart", -2.3, { col: 2 });
  S(at.out + 50, "flume", 4.2, { ph: 0 }); S(at.fix + 40, "flume", -4.4, { ph: 2 });
  S(at.start + 6, "wsign", -2.3); S(at.valley + 70, "msign", 2.2); S(at.approach + 10, "gsign", -2.1); S(at.shore + 6, "lsign", -2.0);
  S(at.junction - 30, "csign", -2.1); S(at.sparkle + 4, "ssign", -2.0); S(at.exit - 20, "esign", -2.1);
  for (const [i, x] of [[at.start + 46, 1.62], [at.start + 86, -1.62], [at.court + 20, 1.62], [at.fix + 60, -1.62]]) S(i, "lamp", x, { ph: i });
  // THE CRYSTAL SHAFT: the giant crystal column on the inside of the spiral, a low timber rail on the outside
  for (let i = at.shaft; i <= at.shore; i += 2) S(i, "rail", 1.3, { side: "s", n: i, seg: i, post: (i - at.shaft) % 6 === 0 });   // the timber rail on the outside
  for (let i = at.shaft; i < at.shore; i += 6) {
    const k = (i - at.shaft) / 6;
    S(i, "pillar" + (k % 3), -2.02, { ph: i });
    if (k % 4 === 2) S(i, "lamp", 1.5, { ph: i });
    if (k % 5 === 3) S(i, "mush" + (k % 2), -1.45, { ph: i });
  }
  for (let i = at.shaft + 4, n = 0; i < at.shore - 10; i += 14, n++) S(i, "mn_spire" + (n % 2), 3.6 + ((n * 7) % 5) * 1.1, { ph: n * 1.3 });   // crystal spires rising out of the depths
  S(at.shaft + 120, "dsign0", -1.55); S(at.shaft + 240, "dsign1", -1.55);   // how far down you are, by the column
  // THE UNDERGROUND LAKE: the trestle's legs and lanterns, the gates at each end, crystal islands on the water
  for (let k = 0; k <= TRESTLE.len; k += 4) { S(TRESTLE.a + k, "tleg", -1.14, { n: k }); S(TRESTLE.a + k, "tleg", 1.14, { n: k }); }
  for (let k = 0; k <= TRESTLE.len; k += 2) for (const sd of [-1, 1]) S(TRESTLE.a + k, "rail", sd * 1.14, { side: sd < 0 ? "L" : "R", n: k, seg: TRESTLE.a + k, post: false });   // its railings
  for (let k = 6; k < TRESTLE.len; k += 16) { S(TRESTLE.a + k, "tlamp", -1.3, { ph: k }); S(TRESTLE.a + k + 8, "tlamp", 1.3, { ph: k + 3 }); }
  S(TRESTLE.a, "tgate", 0, { wide: true, seg: TRESTLE.a }); S(TRESTLE.a + TRESTLE.len - 2, "tgate", 0, { wide: true, seg: TRESTLE.a + TRESTLE.len - 2, back: true });
  for (const [k, x, v] of [[10, -3.4, 0], [30, 4.2, 1], [52, -5.0, 1], [70, 3.4, 0], [96, -3.8, 0], [116, 5.2, 1], [-20, 4.0, 1], [140, -3.6, 1]]) S(TRESTLE.a + k, "isle" + v, x, { ph: k });
  for (const [k, x] of [[24, 8], [60, -9], [104, 9]]) S(TRESTLE.a + k, "bigx" + (k % 2), x, { ph: k, refl: true });
  S(TRESTLE.a + 60, "rtrestle", 24, { seg: TRESTLE.a + 44 });   // the far rail trestle across the lake, a cart rolling over it
  // THE MINE WORKS: the crystal waterwheel, the ore elevator, the junction over the road
  S(at.works + 30, "wheel", -5.2, { ph: 0 }); S(at.works + 80, "elev", 5.6, { ph: 0.4 });
  S(at.junction + 12, "jstation", 0, { wide: true, seg: at.junction + 12 });
  // the crossings: a signal each side (it flashes and dings when carts come)
  XINGS.forEach((x, n) => { S(x - 3, "xsig", -1.55, { xing: n }); S(x - 3, "xsig", 1.55, { xing: n }); S(x - 40, "xwarn", -2.0); });
  // bend signs on every proper bend outside the shaft
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.3 && Math.abs(p) < 2.3 && z !== "shaft" && !seg(i + 6).deck) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- moving things: carts of gems rolling along the rail, the crossings, falling crystals ----------
  // Rail carts: little carts of gems rolling along beside the road (they never touch the road). Each runs its own stretch
  // of rail and fades in and out at its ends (the rail runs into a little side tunnel in the rock there).
  // The crossings: a pair of carts rolls right across the road, a clear gap between them; each crossing plans its pair
  // every lap (on or off, which way, how fast), timed so it crosses as you get there, or near it. A cart bump is a goofy
  // spin and a "Clunk!". The signal each side flashes and dings while carts are near the road.
  // The sparkle cave: crystals drop from the ceiling, their shadow growing where they'll land (you see them coming);
  // once down a crystal stands a moment, twinkling, then pops into sparkles. Only a crystal near the ground bonks you.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const list = [];
  let passes = 0;
  const CART_R = 0.3, XV0 = 1.0, GAP = 1.45, X0 = 3.6;
  const XSITES = XINGS.map((s, n) => ({ n, a: s - 60, seg: s, z: s * SEG + SEG / 2 }));
  const G = 7600, FALL = 1.2, H0 = 0.5 * G * FALL * FALL, R0 = 0.3;
  const DSITES = [[at.sparkle + 8, 22], [at.sparkle + 34, 22], [at.sparkle + 60, 22], [at.sparkle + 86, 20], [at.grotto + 60, 40], [at.works + 50, 30]].map(([a, span]) => ({ a, span }));
  const WORDS = ["Clunk!", "Bonk!", "Clank!", "Boing!"], DWORDS = ["Tink!", "Sparkle!", "Bonk!", "Ting!"];
  const xing = XSITES.map(() => ({ flash: 0 }));
  function planX(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.6, 0.72, 0.85, 0.85][Math.min(3, site.pass - 1)];
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = XV0 + Math.random() * 0.45;
    site.aim = Math.random() < 0.5 ? null : (Math.random() - 0.5) * 1.4;   // null: the gap (or a cart) right on your line
    site.gapOn = Math.random() < 0.55;                                    // the gap on your line, or the first cart
    site.state = site.on ? "armed" : "spent";
  }
  function planD(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.5, 0.62, 0.75, 0.75][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span); site.z = site.seg * SEG + SEG / 2;
    site.aim = Math.random() < 0.5 ? null : (Math.random() - 0.5) * 1.6;
    site.pair = Math.random() < 0.25;
    site.state = site.on ? "armed" : "spent";
  }
  function railCarts() {   // a few carts on every stretch of rail, rolling slower and faster than you
    let k = 0;
    for (const [a, b] of railRuns) {
      const z0 = a * SEG, z1 = b * SEG, n = Math.max(1, Math.round((b - a) / 70));
      for (let j = 0; j < n; j++) {
        const v = [2600, 4200, 6400, 3400][(k + j) % 4];
        list.push({ obst: true, kind: "rcart", rail: true, z: z0 + (z1 - z0) * (j + 0.3) / n, z0, z1, v, x: RAIL, col: (k + j) % 3, ph: (k + j) * 1.3, a: 1 });
      }
      k += n;
    }
  }
  function reset() {
    list.length = 0; passes = 0;
    railCarts();
    for (const s of XSITES) { s.pass = 0; s.near = false; planX(s); }
    for (const s of DSITES) { s.pass = 0; s.near = false; planD(s); }
  }
  function spawnX(site, u0) {   // the pair: two carts a gap apart, rolling across along dir; u0 = the first cart's place
    for (let j = 0; j < 2; j++) list.push({ obst: true, kind: "xcart", z: site.z, x: (u0 - j * GAP) * site.dir, v: site.dir * site.v, site: site.n, hits: new Set(), dodge: new Map(), col: j, bump: 0, life: 0 });
  }
  function spawnD(z, x) {
    if (list.filter((o) => o.kind === "drop").length >= 6) return;
    list.push({ obst: true, kind: "drop", z, x, h: H0, vy: 0, life: 0, down: false, stand: 0, hits: new Set(), dodge: new Map(), pop: 0, col: (Math.random() * 4) | 0, spin: Math.random() * 6 });
  }
  function siteStep(s, me, plan, fire) {
    const dz = ((s.z - me.z) % LEN + LEN) % LEN;
    if (s.state === "armed" && dz < LEN / 2) fire(s, dz);
    const dzEnd = (((s.a + (s.span || 70)) * SEG - me.z) % LEN + LEN) % LEN;
    if (dzEnd < LEN / 2) s.near = true;
    else if (s.near) { s.near = false; passes++; plan(s); }
  }
  function step(dt, ctx) {
    const karts = ctx.karts, me = ctx.player;
    if (!me) return;
    for (const s of XSITES) siteStep(s, me, planX, (site, dz) => {
      // roll in so the gap (or the first cart) crosses your line just as you get there
      const tArr = dz / Math.max(4500, me.speed), aim = site.aim == null ? me.x : site.aim, u = aim * site.dir + (site.gapOn ? GAP / 2 : 0);
      if (tArr <= (X0 + u) / site.v) { spawnX(site, u - site.v * tArr); site.state = "spent"; }
    });
    for (const s of DSITES) siteStep(s, me, planD, (site, dz) => {
      const tArr = dz / Math.max(5000, me.speed);
      if (tArr <= FALL + 0.4) {
        const x = site.aim == null ? Math.max(-0.75, Math.min(0.75, me.x)) : site.aim;
        spawnD(site.z, x); if (site.pair) spawnD(site.z + 1100, Math.max(-0.8, Math.min(0.8, x + (x > 0 ? -0.9 : 0.9))));
        site.state = "spent";
      }
    });
    for (const x of xing) x.flash = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "rcart") {   // along the rail, round its own stretch; it fades out at the end and back in at the start
        o.z += o.v * dt; if (o.z > o.z1) o.z = o.z0 + (o.z - o.z1);
        const e = Math.min(o.z - o.z0, o.z1 - o.z); o.a = Math.max(0, Math.min(1, e / 2400));
        continue;
      }
      if (o.kind === "xcart") {
        o.life += dt; o.x += o.v * dt; if (o.bump > 0) o.bump = Math.max(0, o.bump - dt * 2.5);
        if (Math.abs(o.x) < 3.2) xing[o.site].flash = 1;
        if ((Math.abs(o.x) > X0 + 0.4 && Math.sign(o.x) === Math.sign(o.v)) || o.life > 14) { list.splice(i, 1); continue; }
      } else {   // a falling crystal
        o.life += dt;
        if (!o.down) { o.vy -= G * dt; o.h += o.vy * dt; if (o.h <= 0) { o.h = 0; o.down = true; o.stand = 1.1; if (ctx.landed) ctx.landed(o); } }
        else if (o.stand > 0) { o.stand -= dt; if (o.stand <= 0) o.pop = 0.5; }
        else { o.pop -= dt; if (o.pop <= 0) { list.splice(i, 1); continue; } }
        if (o.life > 8) { list.splice(i, 1); continue; }
      }
      for (const k of karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued())) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > (o.kind === "xcart" ? 230 : 240)) continue;
        if (o.kind === "xcart") {
          if (Math.abs(k.x - o.x) > CART_R) continue;
          o.hits.add(k); o.bump = 1;
          ctx.hit(k, "weed"); if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
        } else {
          if (o.h > 420 || (o.down && o.stand <= 0)) continue;
          if (Math.abs(k.x - o.x) > R0) continue;
          o.hits.add(k); o.stand = Math.min(o.stand, 0.05);
          ctx.hit(k, "weed"); if (k.word) k.word.text = DWORDS[Math.floor(Math.random() * DWORDS.length)];
        }
      }
    }
  }
  function dodge(k, target) {
    for (const o of list) {
      if (o.rail) continue;
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 5600) continue;
      const tA = dz / Math.max(3000, k.speed);
      let ox = o.x, r = 0.45;
      if (o.kind === "xcart") ox = o.x + o.v * tA;
      else { const tDown = o.down ? 0 : Math.max(0, FALL - o.life); if (o.down && o.stand <= 0) continue; if (tA > tDown + 1.2) continue; }
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > r) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      const sd = ox > 0.3 ? -1 : ox < -0.3 ? 1 : (k.x <= ox ? -1 : 1);
      target = Math.max(-0.88, Math.min(0.88, ox + sd * (r + 0.12)));
    }
    return target;
  }

  // item parcels, treasures and boost pads (a line through the geode, one at the foot of the shaft)
  const parcels = [];
  for (const i of [at.start + 78, at.grotto + 100, at.approach + 60, at.shore + 20, at.junction + 2]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 40, 5, 0.45, 0.45);
  line(at.adit + 40, 5, -0.4, -0.4);        // under the lanterns
  line(at.grotto + 30, 5, 0.5, -0.3);
  line(at.approach + 30, 5, -0.45, -0.45);
  line(at.geode + 18, 6, 0, 0);             // right through the geode
  line(at.shaft + 80, 6, -0.6, -0.6);       // the inside line round the crystal column
  line(at.shaft + 220, 6, -0.6, -0.6);
  line(at.trestle + 40, 6, 0, 0);           // across the trestle
  line(at.works + 30, 5, 0.45, 0.45);
  line(at.exit + 50, 5, 0.35, 0.35);
  const pads = [];
  for (const [k, x] of [[at.geode + 46, 0], [at.shore + 26, -0.35], [at.out + 4, 0.3]]) pads.push({ seg: k, x, len: 4 });

  // ---------- the little map (the shaft shows as a loop) ----------
  let spiralCurve = 0; range(at.shaft, at.shore, (s) => { spiralCurve += s.curve; });
  const kk = (Math.PI * 2 * 1.15) / Math.abs(spiralCurve); let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "mine", theme: "mine", song: "mine", cup: 4, name: "Crystal Gem Mine", blurb: "Drive right through the giant geode",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, adit: ADIT, geode: GEODE, exitTun: EXIT, trestle: TRESTLE, RAIL, xings: xing,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
