// Toot Toot Rally: Starry Moon Run (course 20, the last one, in Cup 5 "Magic Nights"), the space race. Every racer
// wears a round glass bubble space helmet on this track (js/scenery-moon.js MOON.kartExtra, called by game.js).
// Built like the other tracks (js/track.js, js/track-sea.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-moon.js knows what to draw there.
// The lap: off from MOON BASE TRANQUILITY (glass domes, the rocket on its launch tower, the moon base's great CLOCK GATE
// you drive through), over the crater field with two floaty LOW-GRAVITY hops, up the launch ramp where the road turns
// into a glowing RIBBON OF STARLIGHT, under the RAINBOW NEBULA ARCH, round THE RING ROAD on the rings of a great ringed
// planet (it stays beside you all the way round, as it would), up THE SPIRAL round the space station, out through its
// DOCKING RING, across THE STARLIGHT BRIDGE (a suspension bridge of light between two asteroids), and down the long
// swoop home to the moon under a beetle constellation that draws itself, star lanterns floating along the way.
// On the road: DRIFTING SPACE ROCKS that float slowly across the ribbon and the rings (a soft "Bonk!" sideways if you
// meet one; each lap they drift somewhere new), and two little moonlets beside the ring road whose GRAVITY WELLS pull you
// gently sideways (a swirl on the road shows where: steer against it).
// s.floor: what is under the road here: "moon" (the moon's dust), "ribbon" (nothing: stars all round), "ring" (the
// planet's rings), "deck" (the station's spiral ramp), "bridge" (the light bridge's deck), "ast" (an asteroid's rock).
// s.space: 1 out in space (the moon's horizon sinks away), 0 on the moon.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "base", floor: "moon", space: 0,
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
  mark("start");    road(0, 96, 0, 0, 0);            // Moon Base Tranquility: the start straight
  mark("gate");     road(30, 50, 30, 1.6, 0);        // an easy right through the moon base's CLOCK GATE
  mark("crater");   road(20, 110, 20, -1.0, 0);      // the crater field: two floaty low-gravity hops
  mark("lift");     road(30, 90, 30, 0.9, 36);       // up the launch ramp: the road turns into a ribbon of starlight
  mark("ribbon");   road(30, 60, 30, -2.2, 4);       // THE STARLIGHT RIBBON: under the rainbow nebula arch,
  road(30, 50, 30, 2.0, -2);                         //   and a swing the other way
  mark("rings");    road(30, 200, 30, -2.6, 0);      // THE RING ROAD, round the ringed planet on its rings
  mark("approach"); road(20, 40, 20, 1.2, 0);        // across to the space station
  mark("spiral");   road(24, 230, 24, 3.6, 22);      // THE SPIRAL: round and round the station's tower, climbing
  mark("dock");     road(0, 40, 0, 0, 0);            // out through the docking ring
  mark("bridge");   road(0, 150, 0, 0, 0);           // THE STARLIGHT BRIDGE between two asteroids
  mark("descent");  road(30, 150, 30, -1.6, -60);    // the long swoop home, under the beetle constellation
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("home");     road(0, 60, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;
  at.touch = at.descent + 190;   // back down on the moon

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z, floor, space) => range(a, b, (s) => { s.zone = z; s.floor = floor; s.space = space; });
  zone(at.gate, at.crater, "gate", "moon", 0); zone(at.crater, at.lift, "crater", "moon", 0);
  zone(at.lift, at.lift + 46, "lift", "moon", 0); zone(at.lift + 46, at.ribbon, "lift", "ribbon", 1);
  zone(at.ribbon, at.rings, "ribbon", "ribbon", 1); zone(at.rings, at.approach, "rings", "ring", 1);
  zone(at.approach, at.spiral, "approach", "ribbon", 1); zone(at.spiral, at.dock, "spiral", "deck", 1);
  zone(at.dock, at.bridge, "dock", "deck", 1);
  zone(at.bridge, at.bridge + 18, "ast1", "ast", 1); zone(at.bridge + 18, at.bridge + 132, "bridge", "bridge", 1); zone(at.bridge + 132, at.descent, "ast2", "ast", 1);
  zone(at.descent, at.touch, "descent", "ribbon", 1); zone(at.touch, at.home, "touch", "moon", 0);
  zone(at.home, N, "home", "moon", 0);
  // the soft edges: the ribbon's glowing kerb, the station's rail, the bridge's rails
  range(0, N, (s) => { s.wall = s.floor === "bridge" ? 1.3 : s.floor === "deck" ? 1.45 : s.floor === "ribbon" || s.floor === "ring" ? 1.6 : undefined; });
  const ALT = Math.max(...segs.map((s) => s.p1.world.y));
  for (const s of segs) s.alt = Math.max(0, s.p1.world.y / ALT);   // how high up (0 the moon, 1 the top of the spiral)

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x, seg: s.i }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r3 = () => (rnd() * 3) | 0;
  const side = () => (rnd() < 0.5 ? -1 : 1);
  const onMoon = (z) => z === "base" || z === "gate" || z === "crater" || z === "home" || z === "touch";

  // THE MOON: grey-lilac dust, craters, layered boulders, the moon base's domes and modules, lamps, flags, solar panels
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.floor !== "moon") continue;
    if (Math.abs(i - (at.gate + 50)) < 8 || Math.abs(i - START) < 5) continue;
    for (const sd of [-1, 1]) {
      const r = rnd();
      if (r < 0.16) S(i, "m_crater" + r3(), sd * (2.6 + rnd() * 3.5));
      else if (r < 0.3) S(i, "m_boulder" + r3(), sd * (2.4 + rnd() * 2.6));
      else if (r < 0.36) S(i, "m_rockl" + r3(), sd * (1.6 + rnd() * 0.3));
      if (rnd() < 0.12) S(i, "m_crater" + r3(), sd * (6 + rnd() * 5));
    }
  }
  // the moon base along the start straight and the run home: domes, modules, solar arrays, antenna masts, crates, pads
  const BASE = [[at.start + 4, 3.4, "m_dome0"], [at.start + 22, -3.6, "m_hab"], [at.start + 40, 3.8, "m_solar"], [at.start + 58, -3.4, "m_dome1"],
    [at.start + 76, 3.6, "m_dish"], [at.start + 90, -4.0, "m_dome2"], [at.gate + 20, 3.6, "m_mast"], [at.gate + 90, -3.6, "m_solar"],
    [at.home + 10, 3.5, "m_dome1"], [at.home + 30, -3.7, "m_dome0"], [at.home + 48, 3.6, "m_hab"], [at.touch, -3.6, "m_dish"],
    [at.descent + 214, 3.8, "m_solar"], [at.crater + 140, 3.6, "m_mast"]];
  for (const [i, x, k] of BASE) S(i, k, x, { ph: i * 0.37 });
  // the arcade town's own observatories (js/scenery-moon.js borrows them from ../arcade/js/town-art.js) as the base's halls
  for (const [i, x, v] of [[at.start + 30, 5.6, 0], [at.start + 68, -5.8, 1], [at.gate + 70, 5.4, 2], [at.home + 22, -5.6, 3], [at.crater + 70, 6.4, 4], [at.home + 56, 5.8, 1]]) S(i, "m_town" + v, x, { tie: 0 });
  // little moon buggies trundling to and fro, supply crates, landing pads with blinking lights
  for (const [i, x] of [[at.start + 50, 2.9], [at.crater + 30, -3.2], [at.home + 40, -2.9]]) S(i, "m_rover", x, { ph: i * 0.21 });
  for (const [i, x] of [[at.start + 14, -2.6], [at.start + 84, 2.7], [at.gate + 104, -2.7], [at.home + 6, 2.6]]) S(i, "m_crates", x);
  for (const [i, x] of [[at.start + 36, -2.9], [at.home + 34, 3.0]]) S(i, "m_pad", x, { ph: i });
  // moon lamps in pairs (a glowing orb on a slim post) and flags along the base
  for (let i = 2; i < at.crater; i += 14) { S(i, "m_lamp", -1.5, { ph: i }); S(i + 7, "m_lamp", 1.5, { ph: i + 7 }); }
  for (let i = at.home - 30; i < N + 10; i += 14) { S(i, "m_lamp", -1.5, { ph: i }); S(i + 7, "m_lamp", 1.5, { ph: i + 7 }); }
  for (const [i, x, v] of [[at.start + 8, -1.95, 0], [at.start + 8, 1.95, 1], [at.start + 60, 1.95, 2], [at.home + 20, -1.95, 1]]) S(i, "m_flag" + v, x, { ph: i });
  // the rocket on its launch tower (it launches now and then with a great whoosh of smoke); a golden beetle statue
  S(at.start + 46, "m_rocket", -4.6, { seg: at.start + 46 });
  S(at.gate + 30, "m_beetle", -2.4, { ph: 1 });
  S(at.home + 44, "m_beetle", 2.4, { ph: 2, v: 1 });
  // the moon base's CLOCK GATE over the road (the hero: a great domed gate with the real time on its clock)
  S(at.gate + 50, "m_gate", 0, { wide: true, seg: at.gate + 50 });
  // signs
  S(at.start + 28, "m_sign0", -2.3); S(at.lift - 10, "m_sign1", 1.9); S(at.lift - 10, "m_sign1", -1.9);
  S(at.rings - 12, "m_sign2", 1.85); S(at.spiral - 12, "m_sign3", -1.85); S(at.bridge + 6, "m_sign4", 1.8); S(at.descent - 4, "m_sign5", -1.8);
  // the crater field: craters right by the road (the rims you hop), dust, boulders
  for (const [k, x, v] of [[30, -2.4, 0], [36, 2.6, 1], [90, -2.5, 2], [96, 2.4, 0], [120, 3.0, 1]]) S(at.crater + k, "m_crater" + v, x);
  // a fuller midground on the moon (Mr. Picky pass): small craters close by the road, flags planted here and there,
  // little rovers out exploring, antenna masts, moon lamps along the crater field, star lanterns floating low, a landing
  // pad and crates out at the far camp
  let seed2 = 7; const rn2 = () => ((seed2 = (seed2 * 9301 + 49297) % 233280) / 233280);   // its own dice, so the rest of the course stays put
  for (let i = 0; i < N; i += 4) {
    const s = seg(i);
    if (s.floor !== "moon" || Math.abs(i - START) < 6 || Math.abs(i - (at.gate + 50)) < 10) continue;
    if (rn2() < 0.55) S(i, "m_cratS" + ((rn2() * 3) | 0), (rn2() < 0.5 ? -1 : 1) * (1.75 + rn2() * 1.4));
  }
  for (const [k, x, v] of [[12, 2.3, 0], [58, -2.2, 1], [100, 2.5, 2], [138, -2.4, 0]]) S(at.crater + k, "m_flag" + v, x, { ph: k });
  for (const [k, x] of [[48, 3.4], [112, -3.6], [72, 5.5]]) S(at.crater + k, "m_rover", x, { ph: k * 0.3 });
  for (const [k, x] of [[20, -4.4], [82, 4.6], [146, -5.2]]) S(at.crater + k, "m_mast", x, { ph: k });
  for (let k = 6; k < 150; k += 20) { S(at.crater + k, "m_lamp", -1.55, { ph: k }); S(at.crater + k + 10, "m_lamp", 1.55, { ph: k + 10 }); }
  for (const [k, x, v, l] of [[26, -2.6, 0, 700], [64, 2.8, 2, 900], [94, -3.2, 1, 600], [128, 2.6, 3, 800]]) S(at.crater + k, "m_lant" + v, x, { ph: k, lift: l });
  for (const [i, x, v, l] of [[at.start + 26, 2.4, 1, 900], [at.start + 70, -2.5, 3, 800], [at.gate + 10, -2.6, 0, 1000], [at.home + 14, 2.5, 2, 900], [at.touch + 20, -2.6, 1, 800]]) S(i, "m_lant" + v, x, { ph: i, lift: l });
  S(at.crater + 60, "m_pad", -6.2, { ph: 3 }); S(at.crater + 66, "m_crates", -4.6); S(at.crater + 124, "m_dome1", 6.8); S(at.crater + 40, "m_solar", 6.2);
  for (const [i, x] of [[at.touch + 10, 3.2], [at.home + 52, -3.0], [at.gate + 80, 3.0]]) S(i, "m_rover", x, { ph: i * 0.17 });
  for (const [i, x, v] of [[at.gate + 40, 2.2, 2], [at.touch + 34, 2.1, 0], [at.home + 4, -2.2, 2]]) S(i, "m_flag" + v, x, { ph: i });
  // the launch ramp: the moon's surface falling away, light pylons either side as the road turns to starlight
  for (let k = 20; k < 150; k += 10) { S(at.lift + k, "m_pylon", -1.75, { ph: k }); S(at.lift + k, "m_pylon", 1.75, { ph: k + 5 }); }

  // ---------- out in space ----------
  // STAR LANTERNS floating along the ribbon, the approach and the descent (one design everywhere, in four colours)
  for (let i = at.lift + 50; i < at.touch; i += 9) {
    const s = seg(i), z = s.zone;
    if (s.floor !== "ribbon") continue;
    if (rnd() < 0.62) S(i, "m_lant" + ((rnd() * 4) | 0), side() * (1.9 + rnd() * 1.6), { ph: rnd() * 6, lift: 300 + rnd() * 900 });
    if (rnd() < 0.3) S(i, "m_lant" + ((rnd() * 4) | 0), side() * (4 + rnd() * 5), { ph: rnd() * 6, lift: 600 + rnd() * 2400 });
    if (rnd() < 0.16) S(i, "m_sat", side() * (4 + rnd() * 4), { ph: rnd() * 6, lift: 1200 + rnd() * 2200 });
    if (rnd() < 0.12) S(i, "m_rrock" + r3(), side() * (5 + rnd() * 6), { ph: rnd() * 6, lift: rnd() * 2000 - 1600 });
    // the midground: big slow asteroids tumbling out beside the ribbon, above it and below it
    if (rnd() < 0.34) S(i + 4, "m_rrock" + r3(), side() * (9 + rnd() * 9), { ph: rnd() * 6, lift: rnd() * 4200 - 1800, big: 1 });
  }
  // THE RAINBOW NEBULA ARCH, over the ribbon (the hero you drive under), and a smaller one on the descent
  S(at.ribbon + 60, "m_neb", 0, { wide: true, seg: at.ribbon + 60 });
  S(at.descent + 120, "m_neb", 0, { wide: true, seg: at.descent + 120, v: 1 });
  // THE RINGS: the ring's own rocks and ice chunks floating and tumbling all round, at every distance
  for (let i = at.rings; i < at.approach; i += 2) {
    // (round 3: fewer rocks on the inside of the bend, the planet's side, so the planet can be seen; the same dice are
    // thrown either way, so everything else on the course stays where it was)
    const S2 = (keep, ...a) => (keep ? S(...a) : null);
    for (const sd of [-1, 1]) {
      if (rnd() < 0.34) S2(sd > 0 || i % 4 === 0, i, "m_rrock" + r3(), sd * (1.9 + rnd() * 1.8), { ph: rnd() * 6, lift: 80 + rnd() * 400 });
      if (rnd() < 0.24) S(i, "m_ice" + (rnd() < 0.5 ? 0 : 1), sd * (2.4 + rnd() * 4), { ph: rnd() * 6, lift: 120 + rnd() * 900 });
      if (rnd() < 0.12) S2(sd > 0, i, "m_rrock" + r3(), sd * (6 + rnd() * 7), { ph: rnd() * 6, lift: rnd() * 1400 });
    }
    if (i % 12 === 0) { S(i, "m_lant" + ((i / 12) % 4), -1.85, { ph: i, lift: 520 }); S(i + 6, "m_lant" + ((i / 12 + 2) % 4), 1.85, { ph: i + 6, lift: 520 }); }
  }
  // the station: its tower wall going by on your right all the way up the spiral (windows, panels, lights), rail lights
  // on the open side, solar wings and modules further out; the docking ring at the top (you drive through it)
  // (the tower wall itself is drawn with the road, js/scenery-moon.js hullWall)
  for (let i = at.spiral - 10; i < at.bridge + 4; i += 6) S(i, "m_post", -1.6, { ph: i });
  range(at.spiral + 10, at.dock, (s, i) => {
    if (i % 26 === 0) S(i, "m_wing", -(5 + rnd() * 3), { ph: rnd() * 6, lift: rnd() * 1800 - 600 });
    if (i % 31 === 7) S(i, "m_lant" + ((rnd() * 4) | 0), -(2.4 + rnd() * 2), { ph: rnd() * 6, lift: 600 + rnd() * 1200 });
    if (i % 40 === 15) S(i, "m_sat", -(5 + rnd() * 4), { ph: rnd() * 6, lift: rnd() * 2600 });
  });
  S(at.dock + 22, "m_dock", 0, { wide: true, seg: at.dock + 22 });
  // THE STARLIGHT BRIDGE: two towers of light, cables of light swooping between them (drawn live, far to near), the
  // deck's light rails; the asteroids at each end with crystals and boulders
  const BRIDGE = { a: at.bridge + 18, len: 114, H: 5200, low: 700, cx: 1.36, rail: 320, t1: 16, t2: 98 };
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 140 + (H - 140) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 140 + (H - 140) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }
  for (let k = 1; k < BRIDGE.len; k += 2) {
    const i = BRIDGE.a + k;
    if (k === 1 || k === BRIDGE.len - 1) S(i, "m_bhang", 0, { n: k, h: 160, anchor: true });
    else if (Math.abs(k - BRIDGE.t1) <= 1 || Math.abs(k - BRIDGE.t2) <= 1) { if (k === BRIDGE.t1 - 1 || k === BRIDGE.t2 - 1) S(i + 1, "m_bhang", 0, { n: k + 1, h: BRIDGE.H, tower: true }); }
    else S(i, "m_bhang", 0, { n: k, h: cableH(BRIDGE, k) });
  }
  for (const [a, b] of [[at.bridge - 30, at.bridge + 22], [at.bridge + 128, at.descent + 24]]) {
    for (let i = a; i < b; i += 3) for (const sd of [-1, 1]) {
      const r = rnd();
      if (r < 0.34) S(i, "m_aster" + r3(), sd * (2.1 + rnd() * 2.6));
      else if (r < 0.52) S(i, "m_crys" + (rnd() < 0.5 ? 0 : 1), sd * (1.7 + rnd() * 1.6), { ph: rnd() * 6 });
    }
  }
  // the asteroids themselves, big, far below the bridge either side (floating, slowly turning)
  for (const [k, x, l] of [[30, -7, -2600], [60, 8, -3200], [90, -9, -2200], [50, 12, 1600], [104, -13, 900]]) S(BRIDGE.a + k, "m_rrock" + (k % 3), x, { ph: k, lift: l, big: 1 });
  // bend chevrons on the moon's bends
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 1.5 && Math.abs(p) < 1.5 && onMoon(z)) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- low-gravity jumps (js/jumps.js; T.gravity is this track's lighter gravity) ----------
  const jumps = [{ seg: at.crater + 44, power: 2100 }, { seg: at.crater + 104, power: 2300 }, { seg: at.descent + 176, power: 2600, big: true }];
  // (each launch ramp is painted on the road itself, js/scenery-moon.js: a gold wedge with chevrons lighting up)

  // ---------- obstacles: drifting space rocks, and the gravity wells ----------
  // A rock site plans itself every lap: on or off, which road piece in its span, how fast it drifts across and from which
  // side. A live rock floats a little over the road, tumbling, and drifts slowly from one edge of the road to the other
  // and back (its soft glow on the road shows where it is). Meet one and you get a gentle "Bonk!" sideways, away from it,
  // and it lets you go (no chain: it won't bonk you again on this pass).
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const COL = 0.24;
  const RSITES = [[at.ribbon + 20, 30], [at.ribbon + 140, 30], [at.rings + 40, 30], [at.rings + 120, 20], [at.rings + 210, 20], [at.descent + 40, 40]].map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0, clock = 0;
  const WORDS = ["Bonk!", "Boop!", "Bonk!", "Whoa!"];
  function plan(o, site) {
    site.pass = (site.pass || 0) + 1;
    o.on = Math.random() < [0.7, 0.85, 0.95, 0.95][Math.min(3, site.pass - 1)];
    o.z = (site.a + Math.floor(Math.random() * site.span)) * SEG + SEG / 2;
    o.w = (0.55 + Math.random() * 0.35) * (Math.random() < 0.5 ? -1 : 1);   // drift speed (radians a second of its sway)
    o.ph = Math.random() * 6; o.hits = new Map(); o.v = (Math.random() * 3) | 0; o.spin = (Math.random() - 0.5) * 2;
  }
  const rockX = (o) => Math.sin(clock * o.w * 0.5 + o.ph) * 0.72;
  function reset() {
    list.length = 0; passes = 0; clock = 0;
    for (const s of RSITES) { s.pass = 0; s.near = false; const o = { obst: true, kind: "rock", site: s, z: 0, x: 0 }; plan(o, s); s.o = o; list.push(o); }
  }
  function step(dt, ctx) {
    clock += dt;
    const me = ctx.player; if (!me) return;
    for (const s of RSITES) {   // a rock moves to a fresh spot once you're well past it
      const o = s.o, dz = ((o.z - me.z) % LEN + LEN) % LEN;
      if (dz < LEN / 2 && dz < 9000) s.near = true;
      else if (s.near && dz > LEN / 2) { s.near = false; passes++; plan(o, s); }
    }
    for (const o of list) {
      o.x = rockX(o); o.t = clock;
      if (!o.on) continue;
      for (const k of ctx.karts) {
        if ((k.isPlayer && ctx.rescued()) || (k.air && window.JUMPS && JUMPS.h(k) > 300)) continue;
        const dz = wrapZ(k.z - o.z);
        if (Math.abs(dz) > 170) continue;
        if (Math.abs(k.x - o.x) > COL + 0.12) continue;
        const last = o.hits.get(k);
        if (last != null && Math.abs(wrapZ(k.z - last)) < 3000) continue;
        o.hits.set(k, k.z);
        const sd = k.x >= o.x ? 1 : -1;
        k.bx = sd * 1.8; k.speed *= 0.84; k.bumpT = Math.max(k.bumpT || 0, 0.32);
        k.word = { text: WORDS[Math.floor(Math.random() * WORDS.length)], t: 0 };
        if (k.isPlayer) { if (window.SND && SND.bump) SND.bump(); if (ctx.bump) ctx.bump(k); }
      }
    }
  }
  // the friends see a rock coming (most of the time) and steer round where it will be
  function dodge(k, target) {
    for (const o of list) {
      if (!o.on) continue;
      const dz = wrapZ(o.z - k.z);
      if (dz < -200 || dz > 5000) continue;
      const tt = dz / Math.max(3000, k.speed), fx = Math.sin((clock + tt) * o.w * 0.5 + o.ph) * 0.72;
      if (Math.abs(target - fx) > COL + 0.22) continue;
      if (((k.ai.phase * 97) % 1) > 0.35 + 0.55 * k.ai.skill) continue;
      target = fx > 0 ? Math.min(target, fx - COL - 0.32) : Math.max(target, fx + COL + 0.32);
    }
    return target;
  }
  // the gravity wells: a moonlet hovers beside the ring road; near it the road pulls you gently its way (strongest by
  // the moonlet, easing in and out over its stretch). The swirl on the road shows it; it's always easy to steer against.
  const WELLS = [{ a: at.rings + 70, len: 36, sd: -1 }, { a: at.rings + 170, len: 36, sd: 1 }];
  const wellAt = new Map();
  for (const w of WELLS) {
    for (let k = 0; k < w.len; k++) wellAt.set((w.a + k) % N, { w, u: k / w.len });
    S(w.a + (w.len >> 1), "m_moonlet", w.sd * 3.1, { seg: w.a + (w.len >> 1), lift: 700, ph: w.a });
    for (let k = 4; k < w.len - 2; k += 4) S(w.a + k, "m_well", w.sd * 0.45, { u: k / w.len, ph: k, sd: w.sd });
  }
  function push(z, x) {
    const s = segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N], e = wellAt.get(s.i); if (!e) return 0;
    const bell = Math.sin(e.u * Math.PI); return e.w.sd * 0.52 * bell * bell;
  }

  // item parcels, golden moons and boost pads (star pads on the ribbon and the bridge)
  const parcels = [];
  for (const i of [at.start + 80, at.lift + 70, at.rings + 100, at.dock + 6, at.descent + 90]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 54, 5, 0.45, 0.45);
  line(at.crater + 60, 5, -0.4, 0.4);
  line(at.ribbon + 80, 6, 0.5, -0.5);
  line(at.rings + 30, 6, -0.55, -0.55);    // the inside line round the planet
  line(at.rings + 140, 6, 0.4, 0.4);
  line(at.spiral + 60, 6, 0.55, 0.55);     // the inside line round the tower
  line(at.spiral + 190, 5, 0.55, 0.55);
  line(at.bridge + 60, 7, -0.4, 0.4);
  line(at.descent + 60, 6, 0, 0);
  const pads = [];
  for (const [k, x] of [[100, -0.3], [118, 0.3]]) pads.push({ seg: at.ribbon + k, x, len: 4 });
  for (const [k, x] of [[44, 0], [90, -0.35], [96, 0.35]]) pads.push({ seg: at.bridge + k, x, len: 4 });
  pads.push({ seg: at.descent + 140, x: 0, len: 4 });

  // ---------- the little map (the spiral shows as one full loop, the ring road as a long arc) ----------
  let spiralCurve = 0; range(at.spiral, at.dock, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup: 5, Magic Nights (js/cup.js), the last race of the last cup
  // (round 5, Jaime: the planet must be "nestled in the curve of the track", a thing you drive round, not a backdrop)
  // THE GIANT PLANET as a world object: every ring-road piece carries a slice of its surface on the inside of the bend
  // (drawn with the roadside things, far to near, so near road and karts go over it and it goes over the far road),
  // U road half-widths from the centre line. Coming onto the ring the planet swings in from far off (U eases in), and
  // eases away again as the road leaves it. Rocks and ice that would sit inside the planet are taken away (after the
  // dice, so nothing else moves)
  {
    const L = at.approach - at.rings, TP = 44;
    // (round 7, Jaime: the ring's edge should "curve around and then angle off screen", not run in as a flat line, and no
    // empty space between road and planet): the ribbon runs out ONTO the ring's disc well before the ring road. The disc's
    // outer edge is a great arc: it comes in from off the bottom left, crosses under the road (RX pieces before the
    // ring), and sweeps away round to the right ahead; inside it, everything between the road and the planet is ring
    {
      const RX = 120;
      for (let i = at.rings - RX * 2.2; i < at.rings; i++) {
        const q = (at.rings - i) / RX, sg = seg(i);
        if (q <= 1) { sg.ringIn = 1.15; sg.ringOut = 1.15 + 60 * (1 - q) * (1 - q); }
        else sg.ringIn = 1.15 + 14 * (q - 1) + 60 * Math.pow(q - 1, 3);   // gently at first, so the edge runs off the bottom left of the view
      }
    }
    for (let i = at.rings; i < at.approach; i++) {
      const j = i - at.rings, e = Math.min(j, L - 1 - j), q = Math.min(1, e / TP), U = 2.4 + 34 * Math.pow(1 - (q * q * (3 - 2 * q)), 2);
      const sg = seg(i); sg.pU = U;
      for (let k = sg.sprites.length - 1; k >= 0; k--) { const o = sg.sprites[k]; if (/^m_(rrock|ice)/.test(o.kind) && o.x < -(U - 0.3)) sg.sprites.splice(k, 1); }
      sg.sprites.unshift({ kind: "m_pw", x: 0, seg: sg.i, U, a: j < L / 2 ? 1 : Math.min(1, e / 10) });   // solid from the start (no see-through slices)
    }
    // (audit 2026-12-25: seen from the ribbon the planet began with a flat cut, a band ending in mid-air): it carries on
    // back towards you, its edge curving round and away off the left of the view, so it reads as one round body
    const U0 = 2.4 + 34, PRE = 150;
    for (let k = 1; k <= PRE; k++) {
      const sg = seg(at.rings - k), q = k / PRE, U = U0 + 260 * q * q * q + 18 * q;
      sg.sprites.unshift({ kind: "m_pw", x: 0, seg: sg.i, U, a: 1 });
    }
  }
  const T = { id: "moon", theme: "moon", song: "moon", cup: 5, name: "Starry Moon Run", blurb: "Race round the rings in space",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, jumps, gravity: 1900, push, BRIDGE, ALT,
    stretch: at, rock: { COL },
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
