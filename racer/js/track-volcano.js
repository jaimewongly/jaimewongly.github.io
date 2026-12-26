// Toot Toot Rally: Aloha Volcano Island (Cup 4, "Treasure and Tides"), a tropical island with a big volcano you climb
// round and then drive right THROUGH. Built like the other tracks (js/track.js, js/track-dessert.js): a long list of
// short road pieces with a bend and a height each, and a zone, so js/scenery-volcano.js knows what to draw there.
// The lap: out of the grass-hut village on the beach (the tiki clock tower, the surf shack, outrigger canoes), along the
// black-sand beach where the sea turtles are (on the sand and paddling in the turquoise shallows, surf breaking on the
// reef), round the lava point with its lighthouse, an S through the jungle past the waterfall into its pool, under the
// great TIKI GATE at the volcano's foot... and THE SPIRAL: round the volcano's flank, climbing all the way (the black
// lava rock with its glowing seams on your left, tiki torches and the bamboo rail on your right, the sea sinking away
// below). At the top, THE VOLCANO TUNNEL: in through the cone wall, lava falls glowing down the cave walls, embers
// drifting up... out into the CALDERA, and over the LAVA LAKE on the swinging suspension bridge (carved tiki towers,
// rope cables, lava bubbling below). Then the far tunnel, and pop out into the daylight high on the other side: down
// across the lava fields (steam vents; glowing lava bubbles swell and pop at the road's edge, a different spot every
// lap), into the palm grove (coconuts come rolling across the road) and home along the tiki-torch road at dusk.
// Sea: s.seaL = [where the sea starts, far edge] in road half-widths, on the left. Bridge: as js/track-dessert.js.
// CUP: track.cup = 4 (Cup 4, "Treasure and Tides", placeholder). Under the Sea Tunnel (racer-t13) adds Cup 4's entry
// to js/cup.js; until then this track races in Single Race only (the hub reconciles the cup at merge).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "village", deck: false, alt: 0,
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
  mark("start");   road(0, 100, 0, 0, 0);           // the village on the beach: the start straight, the tiki clock tower
  mark("village"); road(30, 50, 30, 2.2, 0);        // an easy right past the surf shack
  mark("beach");   road(30, 120, 30, -1.3, 0);      // the black-sand beach: the sea turtles, the reef, the surf (Mr. Picky round 1: 20 shorter,
                                                    // and 30 off the spiral, for a ~100 s race)
  mark("point");   road(30, 50, 30, 3.0, 4);        // round the lava point, the lighthouse out on the rocks
  mark("jungle");  road(25, 40, 25, -2.8, 6); road(25, 40, 25, 2.8, 6);   // an S through the jungle, the waterfall pool
  mark("foot");    road(20, 40, 20, 0, 4);          // the volcano's foot: under the great tiki gate
  mark("spiral");  road(30, 250, 30, -3.8, 40);     // THE SPIRAL: round the volcano's flank, climbing all the way
  mark("tunnel");  road(10, 90, 10, 1.0, 0);        // the volcano tunnel: in through the cone wall
  mark("ledge");   road(0, 40, 0, 0, 0);            // out into the caldera, on a rock ledge
  mark("bridge");  road(0, 70, 0, 0, -1.6); road(0, 70, 0, 0, 1.6);   // the suspension bridge over the lava lake
  mark("ledge2");  road(0, 30, 0, 0, 0);
  mark("tunnel2"); road(10, 60, 10, -1.0, 0);       // the far tunnel, out through the other side of the cone
  mark("descent"); road(30, 90, 30, 2.8, -24); road(30, 60, 30, -2.4, -18);   // down across the lava fields
  mark("grove");   road(30, 70, 30, -1.6, -10);     // the palm grove: rolling coconuts
  mark("home");    road(40, 60, 40, 3.4, -2);       // home along the tiki-torch road
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.beach, at.point, "beach"); zone(at.point, at.jungle, "point"); zone(at.jungle, at.foot, "jungle");
  zone(at.foot, at.spiral, "foot"); zone(at.spiral, at.tunnel, "spiral"); zone(at.tunnel, at.ledge, "tunnel");
  zone(at.ledge, at.bridge, "ledge"); zone(at.ledge2, at.tunnel2, "ledge"); zone(at.tunnel2, at.descent, "tunnel");
  zone(at.descent, at.grove, "descent"); zone(at.grove, at.home, "grove");
  range(at.tunnel, at.ledge, (s) => { s.tun = 1; s.wall = 1.5; });
  range(at.tunnel2, at.descent, (s) => { s.tun = 2; s.wall = 1.5; });
  range(at.bridge, at.ledge2, (s) => { s.deck = true; s.zone = "bridge"; s.wall = 1.22; });
  range(at.ledge, at.bridge, (s) => { s.wall = 1.5; }); range(at.ledge2, at.tunnel2, (s) => { s.wall = 1.5; });
  range(at.spiral, at.tunnel, (s) => { s.wall = 1.32; });
  const TOP = segs[at.tunnel].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));   // how high up (0 the beach, 1 the caldera)
  // the sea, on your left: off past the village sand, close in along the black-sand beach and round the point, then
  // away inland (the jungle, the volcano); back in along the home stretch
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.court, N, (s) => { s.seaL = [3.4, 60]; });
  range(0, at.beach - 20, (s) => { s.seaL = [3.4, 60]; });
  range(at.beach - 20, at.beach + 20, (s, i) => { const p = sm((i - at.beach + 20) / 40); s.seaL = [3.4 - 1.0 * p, 60]; });
  range(at.beach + 20, at.point + 10, (s) => { s.seaL = [2.4, 60]; });
  range(at.point + 10, at.point + 60, (s, i) => { const p = sm((i - at.point - 10) / 50); s.seaL = [2.4 - 0.6 * p, 60]; });   // the point: the rocks come close
  range(at.point + 60, at.jungle + 10, (s, i) => { const p = sm((i - at.point - 60) / (at.jungle + 10 - at.point - 60)); s.seaL = [1.8 + 14 * p, 60]; });
  range(at.home + 20, at.home + 100, (s, i) => { const p = sm((i - at.home - 20) / 80); s.seaL = [18 - 14.6 * p, 60]; });
  range(at.home + 100, at.court, (s) => { s.seaL = [3.4, 60]; });
  // the tiki torches' firelight on the road at dusk: s.torch marks a piece with torches beside it
  // ---------- the suspension bridge over the lava lake ----------
  const BR = [];
  const BRIDGE = { a: at.bridge, len: at.ledge2 - at.bridge, H: 6200, low: 760, cx: 1.38, rail: 360, t1: 22, t2: 118 };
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
      if (k === 1 || k === B.len - 1) S(i, "vanchor", 0, { b, n: k, h: 140, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, "vtower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true, seg: i + 1 }); }
      else S(i, "vhang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  const PALMS = ["palm0", "palm1", "palm2"];
  const palm = (i, x) => S(i, PALMS[r3()], x, { ph: rnd() * 6 });
  // a scatter of the island's things, a little random so it never looks tiled
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || s.tun || z === "spiral" || z === "ledge") continue;
    for (const sd of [-1, 1]) {
      const sea = sd < 0 ? s.seaL : null, r = rnd(), far = 2.9 + rnd() * 2.6;
      if (sea && sea[0] < 3.6) {   // the beach side: palms leaning out on the sand, lava rocks, now and then a canoe
        if (r < 0.2) palm(i, sd * (1.7 + rnd() * (sea[0] - 1.9)));
        else if (r < 0.3 && z !== "village") S(i, "rock" + (rnd() < 0.5 ? 0 : 1), sd * (sea[0] - 0.25 + rnd() * 0.4));
        else if (r < 0.34) S(i, "vboat", sd * (sea[0] + 1.6 + rnd() * 3), { ph: rnd() * 6 });
        continue;
      }
      if (z === "jungle") { if (r < 0.34) S(i, "vjtree" + (rnd() < 0.5 ? 0 : 1), sd * far, { ph: rnd() * 6 }); else if (r < 0.58) S(i, rnd() < 0.5 ? "vfern" : "monst", sd * (1.65 + rnd() * 1.2), { ph: rnd() * 6 }); else if (r < 0.7) S(i, "hibis", sd * (1.6 + rnd() * 0.4), { ph: rnd() * 6 }); else if (r < 0.8) palm(i, sd * far); }
      else if (z === "descent") { if (r < 0.26) S(i, "lrock" + (rnd() < 0.5 ? 0 : 1), sd * (1.8 + rnd() * 3), { ph: rnd() * 6 }); else if (r < 0.34) S(i, "vent", sd * (2.4 + rnd() * 2.5), { ph: rnd() * 6 }); else if (r < 0.44) S(i, "vfern", sd * (1.65 + rnd() * 0.5), { ph: rnd() * 6 }); }
      else if (z === "grove") { if (r < 0.5) palm(i, sd * (1.8 + rnd() * 3.4)); else if (r < 0.62) S(i, "hibis", sd * (1.6 + rnd() * 0.4), { ph: rnd() * 6 }); else if (r < 0.72) S(i, "plum", sd * far, { ph: rnd() * 6 }); }
      else if (z === "foot") { if (r < 0.3) S(i, "lrock" + (rnd() < 0.5 ? 0 : 1), sd * (2.0 + rnd() * 2), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "vfern", sd * (1.65 + rnd() * 0.6), { ph: rnd() * 6 }); else if (r < 0.6) palm(i, sd * far); }
      else if (z === "point") { if (r < 0.36) S(i, "lrock" + (rnd() < 0.5 ? 0 : 1), sd * (1.8 + rnd() * 3), { ph: rnd() * 6 }); else if (r < 0.5) palm(i, sd * far); }
      else { if (r < 0.32) palm(i, sd * far); else if (r < 0.46) S(i, "hibis", sd * (1.6 + rnd() * 0.5), { ph: rnd() * 6 }); else if (r < 0.54) S(i, "plum", sd * far, { ph: rnd() * 6 }); }
    }
  }
  // ---- the village on the beach: grass huts, the tiki clock tower, the surf shack, canoes on the sand, tiki statues ----
  const hut = (i, x) => S(i, "vhut" + (rnd() < 0.5 ? 0 : 1), x, { ph: rnd() * 6 });
  for (const [k, x] of [[6, 3.4], [28, 3.6], [52, 3.3], [76, 3.5], [96, 3.6]]) hut(at.start + k, x);
  for (const [k, x] of [[40, -2.5], [70, -2.6]]) hut(at.start + k, x);   // two huts on the sand, by the sea
  S(at.start + 60, "tclock", 3.8, { seg: at.start + 60 });   // THE TIKI CLOCK TOWER
  S(at.village + 40, "shack", 3.3, { seg: at.village + 40, ph: 0 });   // the surf shack (its clock tells the time too)
  for (const [k, x] of [[30, -2.9], [84, -3.0]]) S(at.start + k, "canoe", x);
  for (const [k, x] of [[20, -2.0], [30, 2.0], [64, -2.0], [90, 2.0]]) S(at.start + k, "tiki" + (k % 2), x);
  for (let k = 0; k < 7; k++) { S(at.start + 8 + k * 14, "torch", -1.55, { ph: k * 1.3 }); S(at.start + 15 + k * 14, "torch", 1.55, { ph: k * 1.7 }); }
  for (const [i, ph] of [[at.start + 44, 0], [at.start + 88, 2], [at.village + 70, 1], [at.home + 110, 4], [at.court + 20, 5]]) S(i, "lei", 0, { wide: true, ph, seg: i });
  S(at.village - 6, "alsign", -2.3);
  // the home stretch at dusk: tiki torches both sides all the way in, huts, tiki statues
  for (let k = 0; k < 11; k++) { S(at.home + 4 + k * 12, "torch", -1.55, { ph: k * 0.9 }); S(at.home + 10 + k * 12, "torch", 1.55, { ph: k * 1.1 }); }
  for (const [k, x] of [[30, 3.5], [70, 3.4], [120, 3.6]]) hut(at.home + k, x);
  for (const [k, x] of [[16, 3.4], [34, -2.6]]) hut(at.court + k, x);
  S(at.home + 90, "tiki0", 2.0); S(at.home + 50, "tiki1", -2.0);
  S(at.home + 130, "canoe", -3.0);
  // ---- the black-sand beach: sea turtles on the sand and in the shallows, the reef's surf, canoes, crabs (tieins) ----
  for (const [k, sd] of [[18, 0], [44, 1], [70, 0], [100, 1], [126, 0], [150, 1], [172, 0]]) {
    const i = at.beach + k, sea = seg(i).seaL[0];
    if (sd === 0) S(i, "vturtle", -(1.7 + (k % 3) * 0.2), { mode: "sand", ph: k * 0.37, dir: k % 2 ? 1 : -1 });
    else S(i, "vturtle", -(sea + 0.9 + (k % 3) * 0.6), { mode: "swim", ph: k * 0.53, dir: k % 4 ? -1 : 1 });
  }
  for (const k of [10, 60, 110, 150]) S(at.beach + k, "vturtle", -(seg(at.beach + k).seaL[0] + 2.2), { mode: "swim", ph: k * 0.21, dir: 1 });
  S(at.beach + 8, "tusign", -1.85);
  for (let k = 0; k < 220; k += 26) S(at.beach - 10 + k, "wave", -(seg(at.beach - 10 + k).seaL[0] + 4.6 + (k % 3) * 0.6), { ph: k * 0.17 });   // surf breaking on the reef
  for (const k of [30, 116, 168]) S(at.beach + k, "outrig", -(seg(at.beach + k).seaL[0] + 3.2), { ph: k * 0.1 });   // an outrigger canoe out on the water
  S(at.start + 50, "outrig", -7, { ph: 1 });
  // ---- the lava point: the lighthouse out on the rocks, the surf crashing round them ----
  S(at.point + 46, "lhouse", -(seg(at.point + 46).seaL[0] + 2.6), { seg: at.point + 46 });
  for (const [k, x] of [[30, 1.5], [40, 3.4], [56, 2.1], [66, 3.6]]) S(at.point + k, "rock" + (k % 2), -(seg(at.point + k).seaL[0] + x));
  for (const k of [20, 52, 80]) S(at.point + k, "wave", -(seg(at.point + k).seaL[0] + 1.2), { ph: k * 0.3 });
  // ---- the jungle: the waterfall into its pool ----
  S(at.jungle + 120, "wfall", 6.2, { seg: at.jungle + 120 });
  S(at.jungle + 40, "wfsign", 1.85);
  // ---- the volcano's foot: the great tiki gate over the road ----
  S(at.foot + 40, "tgate", 0, { wide: true, seg: at.foot + 40 });
  for (let k = 0; k < 4; k++) { S(at.foot + 6 + k * 18, "torch", -1.55, { ph: k }); S(at.foot + 12 + k * 18, "torch", 1.55, { ph: k + 2 }); }
  S(at.foot + 10, "vssign", 1.8);
  // ---- THE SPIRAL: the volcano's flank on your left (a rock panel every 3 pieces), the bamboo rail on your right ----
  range(at.spiral, at.tunnel, (s, i) => {
    const k = i - at.spiral;
    if (k % 3 === 0) S(i, "vwall" + ((k / 3) % 2), -1.95 - ((k / 3) % 3) * 0.25);
    if (k % 4 === 0) S(i, "vbrail", 1.42);
    if (k % 24 === 12) S(i, "torch", 1.58, { ph: k * 0.3 });
    if (k % 36 === 30) S(i, "vent", -1.75, { ph: k * 0.1, small: true });
    if (k % 60 === 40 && s.alt > 0.25) S(i, "puffc", 5 + (k % 5), { ph: k * 0.1 });   // a cloud drifting by at your height
  });
  S(at.spiral + 150, "hsign", 1.75);
  // ---- THE VOLCANO TUNNEL: the mouth, then a ring of rock every 2 pieces (lava falls every 6), out into the caldera ----
  const LAMP = 24;   // (bgfix: lamp ribs every 6 pieces strobed at speed; every 24 is under 3 a second even boosting)
  range(at.tunnel, at.ledge, (s, i) => { s.lamp = (i - at.tunnel) % LAMP; });
  range(at.tunnel2, at.descent, (s, i) => { s.lamp = (i - at.tunnel2) % LAMP; });
  S(at.tunnel - 30, "vtsign", -1.75);
  S(at.tunnel, "vportal", 0, { wide: true, ph: 0, toExit: 99, which: 1 });
  let last = at.ledge - 2;
  for (let i = at.tunnel + 2; i <= last; i += 2) { const ph = (i - at.tunnel) % LAMP; S(i, "vtun", 0, { wide: true, ph, lamp: ph === 0, toExit: (last - i) / 2, exit: i === last, which: 1 }); }
  S(at.tunnel2, "vportal", 0, { wide: true, ph: 0, toExit: 99, which: 2 });
  last = at.descent - 2;
  for (let i = at.tunnel2 + 2; i <= last; i += 2) { const ph = (i - at.tunnel2) % LAMP; S(i, "vtun", 0, { wide: true, ph, lamp: ph === 0, toExit: (last - i) / 2, exit: i === last, which: 2 }); }
  // ---- the caldera: lava falls off the rock walls, bubbles in the lava lake, torches on the ledges ----
  for (const [i, x] of [[at.ledge + 20, -7.5], [at.ledge + 70, 8.5], [at.ledge + 130, -9], [at.ledge2 + 10, 7.5]]) S(i, "lfall", x, { seg: i, ph: i * 0.1 });
  range(at.ledge - 10, at.tunnel2 + 10, (s, i) => { if (i % 7 === 0) S(i, "lbub", (i % 2 ? 1 : -1) * (3.2 + ((i * 13) % 7) * 0.9), { ph: i * 0.37 }); });
  for (const k of [6, 26]) { S(at.ledge + k, "torch", -1.5, { ph: k }); S(at.ledge + k + 8, "torch", 1.5, { ph: k + 1 }); }
  for (const k of [6, 20]) { S(at.ledge2 + k, "torch", -1.5, { ph: k }); S(at.ledge2 + k + 4, "torch", 1.5, { ph: k + 1 }); }
  S(at.ledge + 30, "vbsign", 1.7);
  // ---- the lava fields: glowing rocks, steam vents, a sign for the bubbles ----
  S(at.descent + 6, "vlsign", 1.8);
  for (const [k, x] of [[30, 5.2], [120, -5.6], [200, 5.0]]) S(at.descent + k, "lflow", x, { seg: at.descent + k, ph: k * 0.2 });
  // ---- the palm grove: palm arches over the road ----
  for (const k of [20, 60, 100]) S(at.grove + k, "parch", 0, { wide: true, seg: at.grove + k, ph: k * 0.1 });
  S(at.grove + 4, "vcsign", 1.8);
  // Mr. Picky round 1: the grass is never bare: tropical tufts and flower patches all through the village, the grove
  // and the jungle, and a sandy footpath in front of the huts (js/scenery-volcano.js draws s.path)
  range(at.start, at.village + 30, (s) => { s.path = 2.35; }); range(at.home + 10, N, (s) => { s.path = 2.35; });
  for (let i = 0; i < N; i += 2) {
    const s = seg(i), z = s.zone;
    if (s.deck || s.tun || !(z === "village" || z === "grove" || z === "jungle" || z === "foot")) continue;
    for (const sd of [-1, 1]) {
      const r = rnd(), sea = sd < 0 && s.seaL && s.seaL[0] < 4 ? s.seaL[0] : 9;
      const x = 1.42 + rnd() * Math.min(2.4, sea - 1.9);
      if (x > sea - 0.4) continue;
      if (r < 0.42) S(i, "vo_tuft" + (rnd() < 0.5 ? 0 : 1), sd * x, { ph: rnd() * 6 });
      else if (r < 0.52 && sea > 4) S(i, "vo_fpatch", sd * (x + 0.3), { ph: rnd() * 6 });
    }
  }
  // ...and the black-sand beach, the lava point and the lava fields get a fuller inland side (it read as empty dark sand)
  for (let i = at.beach; i < at.jungle; i += 2) {
    const r = rnd(), x = 1.5 + rnd() * 1.6;
    if (r < 0.2) S(i, "rock" + (rnd() < 0.5 ? 0 : 1), x + 0.3);
    else if (r < 0.36) S(i, "vfern", x, { ph: rnd() * 6 });
    else if (r < 0.52) S(i, "vo_tuft" + (rnd() < 0.5 ? 0 : 1), x, { ph: rnd() * 6 });
    else if (r < 0.62) palm(i, 2.2 + rnd() * 2.2);
    else if (r < 0.68) S(i, "hibis", x + 0.2, { ph: rnd() * 6 });
  }
  for (let i = at.descent; i < at.grove; i += 3) for (const sd of [-1, 1]) {
    const r = rnd();
    if (r < 0.16) S(i, "lrock" + (rnd() < 0.5 ? 0 : 1), sd * (3.2 + rnd() * 3.5), { ph: rnd() * 6 });
    else if (r < 0.22) S(i, "vent", sd * (2.6 + rnd() * 3), { ph: rnd() * 6 });
    else if (r < 0.3) S(i, "vfern", sd * (1.6 + rnd() * 0.8), { ph: rnd() * 6 });
  }
  // signs: bend chevrons on every proper bend (not in the tunnels, on the bridge or round the spiral)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, s6 = seg(i + 6);
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !s6.deck && !s6.tun && s6.zone !== "spiral") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- obstacles: coconuts rolling across the grove road, lava bubbles at the edge of the lava-field road ----------
  // Coconuts: each site plans its roll every lap (on or off, where, which way, how fast); it starts off the road at the
  // side and is timed so it's crossing as you arrive, always seen coming; a bonk is a goofy spin and a "Bonk!".
  // Lava bubbles: a glowing mound on ONE half of the road at its edge (the other half always clear), swelling and
  // popping; a different spot and side every lap. Touch one and it's a hot little hop and a slow-down ("Hot hot!").
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const GR = 0.28, WORDS = ["Bonk!", "Bonk!", "Coconut!", "Boing!"];
  const GSITES = [[at.grove + 10, 30], [at.grove + 60, 30], [at.grove + 110, 30], [at.home + 30, 30]].map(([a, span]) => ({ a, span }));
  const PSITES = [[at.descent + 30, 30], [at.descent + 100, 30], [at.descent + 170, 30], [at.descent + 230, 20]].map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0;
  function planG(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.35;
    site.state = site.on ? "armed" : "spent";
  }
  function placeP(o, site) {
    site.pass = (site.pass || 0) + 1;
    const sd = Math.random() < 0.5 ? -1 : 1;
    o.z = (site.a + Math.floor(Math.random() * site.span)) * SEG + SEG / 2;
    o.x = sd * 0.6; o.w = 0.7; o.len = 760; o.ph = Math.random() * 6; o.on = site.pass === 1 ? Math.random() < 0.75 : Math.random() < 0.9;
    o.hits = new Map();
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of GSITES) { s.pass = 0; s.near = false; planG(s); }
    for (const s of PSITES) { s.pass = 0; s.near = false; const o = { obst: true, kind: "lava", site: s, z: 0, x: 0, splash: 0 }; placeP(o, s); s.o = o; list.push(o); }
  }
  function spawnG(site) {
    if (list.filter((o) => o.kind === "coconut").length >= 4) return;
    const side = site.dir > 0 ? -1 : 1;
    list.push({ obst: true, kind: "coconut", z: site.z, x: side * 2.6, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, bounce: 0, hits: new Set(), dodge: new Map() });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of GSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.6 - 1) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnG(s); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planG(s); }
    }
    for (const s of PSITES) {
      const o = s.o, dz = ((o.z + o.len / 2 - me.z) % LEN + LEN) % LEN;
      if (dz < LEN / 2 && dz < 8000) s.near = true;
      else if (s.near && dz > LEN / 2) { s.near = false; placeP(o, s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "lava") {
        if (o.splash > 0) o.splash = Math.max(0, o.splash - dt * 1.6);
        if (!o.on) continue;
        for (const k of ctx.karts) {
          if ((k.isPlayer && ctx.rescued()) || k.air) continue;
          const dz = wrapZ(k.z - o.z);
          if (Math.abs(dz) > o.len / 2) continue;
          if (Math.abs(k.x - o.x) > o.w * 0.5 + 0.04) continue;
          const lastZ = o.hits.get(k);
          if (lastZ != null && Math.abs(wrapZ(k.z - lastZ)) < o.len + 400) continue;
          o.hits.set(k, k.z);
          k.speed *= 0.72; k.bumpT = Math.max(k.bumpT || 0, 0.3); o.splash = 1; o.sx = k.x;
          k.word = { text: Math.random() < 0.5 ? "Hot hot!" : "Ooh, hot!", t: 0 };
          if (ctx.bump) ctx.bump(k);
        }
        continue;
      }
      o.life += dt;
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 4.6;
      o.bounce = Math.abs(Math.sin(o.life * 6)) * Math.max(0, 1 - o.life * 0.15);
      if ((Math.abs(o.x) > 2.8 && o.life > 1) || o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 240) continue;
        if (Math.abs(k.x - o.x) > GR + 0.08) continue;
        o.hits.add(k);
        ctx.hit(k, "weed");
        if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
      }
    }
  }
  // the friends see them coming too (most of the time): steer round a rolling coconut or a lava bubble
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (o.kind === "lava") {
        if (!o.on || dz < -o.len / 2 || dz > 5000) continue;
        if (Math.abs(target - o.x) < o.w * 0.5 + 0.12) target = o.x > 0 ? Math.min(target, o.x - o.w * 0.5 - 0.2) : Math.max(target, o.x + o.w * 0.5 + 0.2);
        continue;
      }
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      const tA = dz / Math.max(3000, k.speed), ox = o.x + o.dir * o.v * tA;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.62));
    }
    return target;
  }

  // item parcels, treasures and boost pads (down the bridge's far side, and out of the far tunnel)
  const parcels = [];
  for (const i of [at.start + 106, at.beach + 120, at.spiral + 170, at.descent + 140]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 60, 5, 0.45, 0.45);
  line(at.beach + 60, 6, -0.5, 0.3);
  line(at.point + 40, 5, 0.5, 0.5);          // the inside of the point's bend
  line(at.jungle + 60, 5, 0, 0);
  line(at.spiral + 80, 6, -0.6, -0.6);       // the inside line round the volcano
  line(at.spiral + 250, 6, -0.6, -0.6);
  line(at.tunnel + 40, 5, 0, 0);
  line(at.bridge + 50, 6, 0, 0);             // down to mid-span
  line(at.descent + 60, 5, 0, 0);
  line(at.grove + 40, 5, 0.4, -0.4);
  const pads = [];
  for (const [k, x] of [[86, 0], [104, 0.42], [122, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });
  for (const [k, x] of [[6, -0.3], [14, 0.3]]) pads.push({ seg: at.descent + k, x, len: 4 });

  // ---------- the little map (the spiral shows as a loop) ----------
  let spiralCurve = 0; range(at.spiral, at.tunnel, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2 * 1.1) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "volcano", theme: "volcano", song: "volcano", cup: 4, name: "Aloha Volcano Island", blurb: "Drive right through the volcano",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, bridges: BR, TOP, LAMP,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
