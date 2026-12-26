// Toot Toot Rally: Snowy Holiday Village (the first track of Cup 5, "Magic Nights", a placeholder name), a cozy snowy
// village at twilight. Built like the other tracks (js/track.js, js/track-farm.js): a long list of short road pieces with
// a bend and a height each, and a zone, so js/scenery-snow.js knows what to draw there.
// The lap: down the High Street (gingerbread houses with glowing windows, string lights and paper lanterns across the
// road, the hot cocoa stall steaming), in under THE TOY WORKSHOP CLOCK TOWER (its gears turning, the clock telling the real
// time), along the candy-cane lane, then ROUND THE GIANT HOLIDAY TREE in the village square (a whole loop, the tree
// towering on your right, the holiday market on your left). Down to the frozen lake, in under THE ICE-CRYSTAL ARCH and
// out across THE ICE (a gentle slide: the karts drift a little wide, skaters out on the lake), under THE RAILWAY VIADUCT
// (the steam train puffs across it), then THE SPIRAL up Yeti Hill (round and round the snowy hill, the village sinking
// below you), the hilltop lookout where the grumpy YETI rolls giant snowballs down the sled run (they roll across the
// road: a fair line is always open), down past the sleds and home past the toy workshop.
// The ice: T.push (game.js's existing per-track sideways hook, as the Fairground's belts use) adds a gentle slide on the
// lake's pieces (s.ice, 0 to 1): you drift a little to the outside of the bend and sway, so you steer a touch early.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "street", deck: false, ice: 0, alt: 0,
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
  mark("start");   road(0, 96, 0, 0, 0);               // the High Street
  mark("gate");    road(0, 30, 0, 0, 0);               // under the toy workshop's clock tower
  mark("lane");    road(20, 34, 20, -2.4, 1); road(20, 34, 20, 2.4, 1);   // the candy-cane lane: an S, rising a little
  mark("square");  road(26, 214, 26, 3.3, 0);          // ROUND THE GIANT HOLIDAY TREE: one whole loop to the right
  mark("down");    road(20, 36, 20, -1.6, -4);         // down to the frozen lake
  mark("arch");    road(0, 26, 0, 0, 0);               // under the ice-crystal arch
  mark("lake");    road(24, 80, 24, 1.9, 0);           // THE ICE: across the frozen lake
  mark("shore");   road(0, 24, 0, 0, 0);
  mark("viaduct"); road(0, 50, 0, 0, 0);               // under the railway viaduct
  mark("climb");   road(18, 26, 18, 1.4, 2);
  mark("spiral");                                       // THE SPIRAL up Yeti Hill: round and round, climbing in surges
  { const n0 = 26, n1 = 296, n2 = 26, tot = n0 + n1 + n2, y0 = lastY(), RISE = 5600, WAVES = 4, AMP = 0.6;
    const f = (p) => p - AMP * Math.sin(2 * Math.PI * WAVES * p) / (2 * Math.PI * WAVES);
    for (let n = 0; n < tot; n++) add(n < n0 ? ease.in(0, -3.5, n / n0) : n < n0 + n1 ? -3.5 : ease.inOut(-3.5, 0, (n - n0 - n1) / n2), y0 + RISE * f((n + 1) / tot)); }
  mark("top");     road(0, 36, 0, 0, 0);               // the hilltop lookout: the Yeti and his giant snowballs
  mark("sled");    road(24, 84, 24, 2.0, -16);         // down the sled run: snowballs roll across
  mark("descent"); road(20, 50, 20, -2.4, -10);
  mark("home");    road(24, 70, 24, 1.7, 0);           // home past the toy workshop
  const fixY = lastY();
  road(0, 36, 0, 0, -fixY / SEG);
  mark("court");   road(0, 34, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.gate, at.lane, "gate"); zone(at.lane, at.square, "lane"); zone(at.square, at.down, "square");
  zone(at.down, at.arch, "down"); zone(at.arch, at.lake, "arch"); zone(at.lake, at.shore, "lake"); zone(at.shore, at.viaduct, "shore");
  zone(at.viaduct, at.climb, "viaduct"); zone(at.climb, at.spiral, "climb"); zone(at.spiral, at.top, "spiral"); zone(at.top, at.sled, "top");
  zone(at.sled, at.descent, "sled"); zone(at.descent, at.home, "descent"); zone(at.home, N, "home");
  // THE MARKET SQUARE is paved in frosty cobbles, snow packed in the joints (r3-d: no moss; a road-surface variant
  // for these segments only: js/scenery-snow.js draws it)
  range(at.square + 6, at.down - 24, (s) => { s.cobble = true; });
  // the ice: full on the lake, easing in and out at the shores
  range(at.lake - 10, at.shore + 6, (s, i) => { s.ice = Math.max(0, Math.min(1, (i - at.lake + 10) / 12, (at.shore + 6 - i) / 10)); });
  // how high up (0 the village, 1 the hilltop): up the spiral by height, the top, then down the sled run
  const Y0S = segs[at.spiral].p1.world.y, TOP = segs[at.top].p1.world.y;
  const c01 = (v) => Math.max(0, Math.min(1, v));
  range(at.climb, at.home, (s) => { s.alt = c01((s.p1.world.y - Y0S) / (TOP - Y0S)); });
  range(at.spiral, at.top, (s, i) => { s.climb = (i - at.spiral) / (at.top - at.spiral); s.wall = 1.4; });
  range(at.gate, at.gate + 30, (s) => { s.wall = 1.5; });
  const SQ = { a: at.square, b: at.down, side: 1 };   // the tree is on the inside of the loop: the right

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 29; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const HOUSES = ["gh0", "gh1", "gh2", "gh3", "cot0", "cot1"];
  // THE HIGH STREET: gingerbread houses and timber cottages shoulder to shoulder, lamps, snowmen, the cocoa stall
  for (let i = 4, k = 0; i < at.gate - 4; i += 11, k++) for (const sd of [-1, 1]) S(i + (sd > 0 ? 5 : 0), HOUSES[(k * 2 + (sd > 0 ? 3 : 0)) % 6], sd * (3.15 + (k % 2) * 0.35), { ph: i + sd, seg: i });
  for (let i = 2; i < at.gate; i += 8) for (const sd of [-1, 1]) S(i + (sd > 0 ? 4 : 0), "lamp", sd * 1.62, { ph: i });
  for (let i = 10; i < at.gate - 6; i += 22) S(i, "lights", 0, { wide: true, ph: i, seg: i });
  S(at.start + 40, "cocoa", 2.35, { ph: 0 }); S(at.start + 70, "snowman0", -2.1, { ph: 1 }); S(at.start + 82, "presents", 2.0);
  S(at.start + 28, "snowman1", 2.1, { ph: 2 }); S(at.start + 58, "sled", -2.0); S(at.start + 90, "tree1", -2.3, { ph: 3 });
  S(at.start + 6, "vsign", -2.2);
  // carolers (tiny generic specks singing), more snowmen and presents round the village, lamps down to the lake
  for (const [i, x] of [[at.start + 34, -2.35], [at.start + 76, 2.4], [at.square + 60, 2.5], [at.square + 170, 2.6], [at.home + 30, 2.4], [at.home + 64, -2.5], [at.down + 14, -2.4]]) S(i, "carolers", x, { ph: i });
  // THE TOY WORKSHOP CLOCK TOWER over the road (the hero at the end of the High Street)
  S(at.gate + 8, "clockgate", 0, { wide: true, seg: at.gate + 8 });
  for (const k of [2, 14]) { S(at.gate + k, "lamp", -1.4, { ph: k }); S(at.gate + k + 3, "lamp", 1.4, { ph: k + 1 }); }
  // THE CANDY-CANE LANE: lit candy canes either side, garlands, pines, snowmen and sleds behind
  for (let i = at.lane; i < at.square; i += 5) for (const sd of [-1, 1]) S(i + (sd > 0 ? 2 : 0), "cane", sd * 1.58, { ph: i * 0.7 + sd });
  for (let i = at.lane + 3; i < at.square; i += 6) for (const sd of [-1, 1]) { const r = rnd(); S(i, r < 0.55 ? "tree" + ((rnd() * 2) | 0) : r < 0.75 ? "snowman" + ((rnd() * 2) | 0) : r < 0.88 ? "sled" : "presents", sd * (2.6 + rnd() * 2.4), { ph: rnd() * 6 }); }
  for (let i = at.lane + 20; i < at.square - 10; i += 30) S(i, "lights", 0, { wide: true, ph: i, seg: i });
  // ROUND THE GIANT TREE: on the inside (right), the square: presents piled round its foot, a ring of lantern posts,
  // snowmen; on the outside (left), the holiday market: stalls, the cocoa stall, houses behind
  for (let i = at.square; i < at.down; i += 4) {
    const k = (i - at.square) / 4;
    S(i, k % 2 ? "ring" : "post", 1.55, { ph: i });
    if (k % 3 === 1) S(i + 2, k % 6 === 1 ? "presents" : "snowman" + (k % 2), 2.6 + (k % 4) * 0.25, { ph: i });
    // (r3-d2: Jaime asked if these wooden stall counters were "meant to be kind of like a fence": at 2200 wide every
    // 1600 they overlapped into one long row of boxes. Now each stall stands on its own, a clear gap of snow between,
    // a little fir between each pair)
    if (k % 4 === 0) S(i, "stall" + ((k / 4) % 3), -2.85 - (k % 8 ? 0.35 : 0), { ph: i });
    else if (k % 4 === 2) S(i, "tree" + ((k / 2) % 2), -3.3, { ph: i });
    else if (k % 4 === 1) S(i, HOUSES[(k >> 2) % 6], -4.6, { ph: i, seg: i });
    if (k % 3 === 0) S(i + 1, "lamp", -1.6, { ph: i });
  }
  // down to the lake: snowy pines, a sign
  for (let i = at.down + 4; i < at.arch; i += 12) for (const sd of [-1, 1]) S(i + (sd > 0 ? 6 : 0), "lamp", sd * 1.62, { ph: i + sd });
  for (const [k, x, v] of [[20, 2.3, "snowman0"], [40, -2.2, "sled"], [56, 2.4, "presents"], [66, -2.3, "snowman1"]]) S(at.down + k, v, x, { ph: k });
  for (let i = at.down; i < at.arch + 4; i += 3) for (const sd of [-1, 1]) if (rnd() < 0.6) S(i, "tree" + ((rnd() * 2) | 0), sd * (2.2 + rnd() * 3), { ph: rnd() * 6 });
  S(at.down + 30, "lsign", 2.2);
  // THE ICE-CRYSTAL ARCH at the edge of the lake
  S(at.arch + 10, "iarch", 0, { wide: true, seg: at.arch + 10 });
  // THE FROZEN LAKE: lantern poles marking the ice road, ice-fishing huts, skaters (js/scenery-snow.js)
  for (let i = at.lake - 6; i < at.shore + 10; i += 7) for (const sd of [-1, 1]) S(i + (sd > 0 ? 3 : 0), "pole", sd * 1.55, { ph: i + sd, ice: seg(i + (sd > 0 ? 3 : 0)).ice > 0.5 });
  for (const [k, x] of [[14, -4.2], [46, 5.6], [78, -6.4], [104, 4.4], [120, -3.8]]) S(at.lake + k, "hut" + (k % 2), x, { ph: k });
  for (const [k, x] of [[8, 3.2], [30, -3.6], [52, 4.6], [70, -3.2], [92, 3.4], [112, -5.0]]) S(at.lake + k, "skaters", x, { ph: k });
  S(at.lake - 8, "isign", -2.2);
  // THE VIADUCT: a tall stone viaduct right across the road, the steam train puffing over it now and then
  S(at.viaduct + 30, "viaduct", 0, { wide: true, seg: at.viaduct + 30 });
  for (let i = at.shore; i < at.spiral; i += 3) for (const sd of [-1, 1]) if (rnd() < 0.5 && Math.abs(i - at.viaduct - 30) > 6) S(i, "tree" + ((rnd() * 2) | 0), sd * (2.4 + rnd() * 3), { ph: rnd() * 6 });
  // THE SPIRAL up Yeti Hill: the snowy hillside on the inside (left: rocks, pines, icicles, a little cave with a lantern),
  // a low snowy log rail on the outside with lanterns, so the view down over the village stays open
  const PANELS = [0, 1, 2, 0, 3, 1, 0, 2, 3, 1];
  for (let i = at.spiral; i < at.top; i += 6) {
    S(i, "hill" + PANELS[((i - at.spiral) / 6) % PANELS.length], -2.0, { ph: i });
    S(i + 3, "rail", 1.45, { ph: i });
    if ((i - at.spiral) % 24 === 12) S(i + 3, "pole", 1.66, { ph: i });
  }
  S(at.spiral + 110, "hsign0", 1.72); S(at.spiral + 230, "hsign1", 1.72);
  // THE HILLTOP: the lookout, the Yeti with his snowball pile, the sled run sign
  // (the Yeti himself stands up on the hill over you: js/scenery-snow.js draws him in the view as you reach the top)
  S(at.top + 20, "balls", 2.2); S(at.top + 12, "balls", -2.6);
  S(at.top + 6, "snowman1", 2.0, { ph: 4 }); S(at.top + 24, "presents", -2.1);
  S(at.top + 4, "ysign", -2.1); for (const k of [8, 28]) { S(at.top + k, "pole", -1.6, { ph: k }); S(at.top + k, "pole", 1.6, { ph: k + 1 }); }
  // THE SLED RUN and the way down: sleds, snowmen, pines, a rail
  for (let i = at.sled; i < at.home; i += 3) {
    const z = seg(i).zone;
    for (const sd of [-1, 1]) { const r = rnd(); if (r < 0.42) S(i, "tree" + ((rnd() * 2) | 0), sd * (2.3 + rnd() * 3.2), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "sled", sd * (2 + rnd() * 0.6)); else if (r < 0.56 && z === "descent") S(i, "snowman" + ((rnd() * 2) | 0), sd * (2.1 + rnd()), { ph: rnd() * 6 }); }
    if (i % 9 === 0) S(i, "rail", (seg(i).curve > 0 ? -1 : 1) * 1.6, { ph: i });
  }
  // HOME: the toy workshop (gears and chimneys), houses, lamps and lights again
  S(at.home + 40, "workshop", -4.4, { seg: at.home + 40, ph: 0 });
  for (let i = at.home + 6, k = 0; i < N - 6; i += 12, k++) { if (i > at.home + 26 && i < at.home + 56) continue; for (const sd of [-1, 1]) S(i + (sd > 0 ? 6 : 0), HOUSES[(k + (sd > 0 ? 2 : 5)) % 6], sd * (3.3 + (k % 2) * 0.4), { ph: i, seg: i }); }
  for (let i = at.home; i < N; i += 8) for (const sd of [-1, 1]) S(i + (sd > 0 ? 4 : 0), "lamp", sd * 1.62, { ph: i });
  for (let i = at.court - 30; i < N - 4; i += 22) S(i, "lights", 0, { wide: true, ph: i, seg: i });
  S(at.home + 90, "cocoa", 2.4, { ph: 1 });
  // bend signs on the proper bends (not round the tree or up the spiral: they have their own walls)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.2 && Math.abs(p) < 2.2 && z !== "square" && z !== "spiral" && z !== "lake") for (let k = 0; k < 3; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the ice: a gentle slide (game.js T.push: sideways, in road half-widths a second) ----------
  // a little wide in the bend (on top of the usual pull) and a slow sway, more on the full ice than at its edges
  const at_ = (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N];
  function push(z, x) {
    const s = at_(z); if (!s.ice) return 0;
    return s.ice * (-s.curve * 0.24 + Math.sin(z * 0.0011) * 0.16 + Math.sign(x || 0) * 0.04);
  }

  // ---------- obstacles: the Yeti's giant snowballs rolling across the sled run ----------
  // Each site plans its snowball every lap (on or off, where, how fast), timed to cross your line, or near it, as you
  // get there: the same fair way as the farm's pumpkins. One snowball per site (now and then a little one follows well
  // behind) and a moment's grace after a bonk, so one snowball never sends you into the next. A hit is a goofy spin and
  // a "Poof!" of snow.
  const SITES = [[at.top + 28, 8], [at.sled + 10, 30], [at.sled + 64, 30], [at.sled + 108, 16], [at.descent + 20, 40]].map(([a, span]) => ({ a, span }));
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const X0 = 3.6, BALL_R = 0.34;
  const WORDS = ["Poof!", "Flump!", "Poof!", "Whumph!", "Splosh!"];
  const list = [];
  let passes = 0;
  function plan(site) {
    site.pass = (site.pass || 0) + 1;
    const p = [0.5, 0.6, 0.7, 0.7][Math.min(3, site.pass - 1)];   // a little busier lap by lap
    site.on = Math.random() < p;
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = -1;   // they come down from the Yeti's side of the hill (your right)
    site.v = 0.8 + Math.random() * 0.5;
    site.aim = Math.random() < 0.45 ? null : (Math.random() - 0.5) * 1.4;   // null: right across your line
    site.pair = Math.random() < 0.18;
    site.state = site.on ? "armed" : "spent";
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of SITES) { s.pass = 0; s.near = false; plan(s); }
  }
  function spawn(site, x, v, delay, small) {
    if (list.length >= 5) return;
    list.push({ obst: true, kind: "snowball", z: site.z + (delay || 0), x, v, rot: Math.random() * 6, hop: 0, life: 0, hits: new Set(), dodge: new Map(), poof: 0,
      size: small ? 0.72 : 1 + Math.random() * 0.2 });
  }
  function step(dt, ctx) {
    const karts = ctx.karts, me = ctx.player;
    if (!me) return;
    for (const k of karts) if (k.ballGrace > 0) k.ballGrace -= dt;
    for (const s of SITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed") {
        const aim = s.aim == null ? me.x : s.aim, tArr = dz / Math.max(4500, me.speed), lead = (X0 + s.dir * aim) / s.v;
        if (dz < LEN / 2 && tArr <= lead) {
          const x = aim - s.dir * s.v * tArr;
          spawn(s, Math.abs(x) > X0 ? -s.dir * X0 : x, s.dir * s.v);
          if (s.pair) spawn(s, Math.abs(x) > X0 ? -s.dir * (X0 + 1.2) : x - s.dir * 1.2, s.dir * s.v, 900, true);
          s.state = "spent";
        }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; plan(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      o.life += dt; o.x += o.v * dt; o.rot += o.v * dt * 2.6 / o.size;
      if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 1.6);
      if (o.poof > 0) o.poof -= dt;
      if ((Math.abs(o.x) > X0 + 1.4 && Math.sign(o.x) === Math.sign(o.v)) || o.life > 12) { list.splice(i, 1); continue; }
      for (const k of karts) {
        if (k.hit || o.hits.has(k) || k.ballGrace > 0 || (k.isPlayer && ctx.rescued())) continue;
        const dz = wrapZ(o.z - k.z);
        if (Math.abs(dz) > 240) continue;
        if (Math.abs(k.x - o.x) > BALL_R * o.size || o.hop > 0.6) continue;
        o.hits.add(k); o.hop = 1; o.poof = 0.5; o.v *= 0.8; k.ballGrace = 1.6;
        ctx.hit(k, "weed");
        if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
      }
    }
  }
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 5200) continue;
      const tA = dz / Math.max(3000, k.speed), ox = o.x + o.v * tA, r = 0.46 * o.size;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > r) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.3 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      const side = ox > 0.35 ? -1 : ox < -0.35 ? 1 : (k.x <= ox ? -1 : 1);
      target = Math.max(-0.88, Math.min(0.88, ox + side * (r + 0.1)));
    }
    return target;
  }

  // item parcels, treasures (golden sleigh bells) and boost pads
  const parcels = [];
  for (const i of [at.start + 76, at.square + 120, at.shore + 4, at.top + 6, at.home + 60]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 44, 5, -0.45, -0.45);
  line(at.gate + 2, 5, 0, 0);               // under the clock tower
  line(at.lane + 30, 5, 0.4, -0.3);
  line(at.square + 50, 6, 0.55, 0.55);      // the inside line round the tree
  line(at.square + 180, 6, 0.55, 0.55);
  line(at.arch + 2, 5, 0, 0);               // under the ice arch
  line(at.lake + 60, 5, -0.5, 0.2);         // out on the ice
  line(at.spiral + 80, 6, -0.6, -0.6);      // the inside line up the spiral
  line(at.spiral + 240, 5, -0.6, -0.6);
  line(at.descent + 50, 5, 0.45, 0.45);
  line(at.home + 100, 5, -0.4, -0.4);
  const pads = [];
  for (const [k, x] of [[at.viaduct + 40, 0], [at.top + 32, -0.4], [at.home + 30, 0.4]]) pads.push({ seg: k, x, len: 4 });

  // ---------- the little map (the spiral as one whole loop) ----------
  let spiralCurve = 0; range(at.spiral, at.top, (s) => { spiralCurve += s.curve; });
  const kk = (Math.PI * 2) / Math.abs(spiralCurve); let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "snow", theme: "snow", song: "snow", cup: 5, name: "Snowy Holiday Village", blurb: "Round the giant holiday tree",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, square: SQ, push,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: at_ };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
