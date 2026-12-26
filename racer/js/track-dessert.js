// Toot Toot Rally: Dessert Mountain (the second track of Cup 3, the Yummy Cup), a sweet mountain climb in a world made
// of puddings and sweets: frosting-snow, gumdrop hills, a chocolate river and no green grass anywhere.
// Built like the other tracks (js/track.js, js/track-pasta.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-dessert.js knows what to draw there.
// The lap: out of the Cupcake Village (cupcake houses, the clock tower), over the gumdrop hills past the lollipop
// windmill, along the chocolate river (marshmallows bobbing) towards THE CHOCOLATE WATERFALL pouring off the wafer
// cliffs, an S through the Cake Canyon (the Cake Stacks cakes), over the caramel gorge on the biscuit suspension bridge, round to the
// foot of the giant layer cake... and THE SPIRAL: round and round the cake mountain, climbing all the way, the cake's
// layers going by on your left (chocolate, then strawberry, then vanilla), the world sinking away on your right. At the
// top, THE GIANT CHERRY on its cream swirl and the birthday candles. Then off the meringue ramp (an airborne jump, js/
// jumps.js), a long flight down the frosting slope, and down the snowy slopes home, where gumballs come rolling across
// the road and chocolate puddles (a different spot every lap) slow you down.
// River: s.rivR / s.rivL = [inner, outer] edges in road half-widths. The bridge: as js/track-pasta.js.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "village", deck: false, alt: 0, tier: 0,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the Cupcake Village: the start straight, the clock tower
  mark("village"); road(30, 50, 30, 2.4, 0);       // an easy right between the cupcake houses
  mark("gumdrop"); road(30, 40, 30, 0, 14); road(30, 40, 30, 0, -14);   // over the gumdrop hills, past the lollipop windmill
  road(30, 40, 30, 2.2, 10); road(30, 40, 30, 0, -10);
  mark("river");   road(30, 150, 30, -1.4, 0);     // along the chocolate river, the waterfall ahead
  mark("wafer");   road(30, 40, 30, -3.2, 4); road(30, 40, 30, 3.0, -4);   // an S through the wafer-cookie canyon
  mark("bridge");  road(0, 70, 0, 0, -1.6); road(0, 70, 0, 0, 1.6);       // the biscuit bridge over the caramel gorge
  mark("foot");    road(30, 60, 30, 2.6, 0);       // round to the foot of the cake mountain
  mark("spiral");  road(30, 420, 30, -3.8, 42);    // THE SPIRAL: round and round the layer cake, climbing all the way
  mark("summit");  road(20, 70, 20, 1.2, 0);       // the top: the giant cherry, the candles
  mark("ramp");    lin(18, 420);                   // the meringue ramp...
  const LIP = segs.length - 1;
  mark("ski");     road(0, 40, 0, 0, -14);         // ...and the long flight down the frosting slope
  mark("slopes");  road(30, 110, 30, 3.0, -12); road(30, 90, 30, -2.6, -10);   // down the snowy slopes: gumballs rolling
  mark("home");    road(40, 60, 40, 3.6, -2);      // round into the village
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.gumdrop, at.river, "gumdrop"); zone(at.river, at.wafer, "river"); zone(at.wafer, at.bridge, "wafer");
  zone(at.foot, at.spiral, "foot"); zone(at.spiral, at.summit, "spiral"); zone(at.summit, at.ramp, "summit");
  zone(at.ramp, at.ski, "ramp"); zone(at.ski, at.slopes, "ski"); zone(at.slopes, at.home, "slopes");
  range(at.wafer, at.bridge, (s) => { s.wall = 1.5; });   // the wafer walls are close
  const TOP = segs[at.summit].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));   // how high up (0 the village, 1 the top)
  // the spiral's cake layers: chocolate at the bottom, strawberry, then vanilla near the top
  range(at.spiral, at.summit, (s) => { s.tier = s.alt < 0.36 ? 0 : s.alt < 0.7 ? 1 : 2; s.wall = 1.32; });
  // the chocolate river: on your right all along the river stretch, then it swings in under the bridge (the gorge's
  // caramel is the same river, melted gold by the waterfall's foot)
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.river - 30, at.river + 10, (s, i) => { const p = sm((i - at.river + 30) / 40); s.rivR = [12 - 10.2 * p, 14]; });
  range(at.river + 10, at.wafer - 20, (s) => { s.rivR = [1.8, 9]; s.wall = 1.5; });
  range(at.wafer - 20, at.wafer + 10, (s, i) => { const p = sm((i - at.wafer + 20) / 30); s.rivR = [1.8 + 10 * p, 14]; });
  range(at.bridge, at.foot, (s) => { s.deck = true; s.zone = "bridge"; s.wall = 1.22; });

  // ---------- the biscuit suspension bridge ----------
  const BR = [];
  const BRIDGE = { a: at.bridge, len: at.foot - at.bridge, H: 6200, low: 760, cx: 1.38, rail: 360, t1: 22, t2: 118 };
  BR.push(BRIDGE);
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 120 + (H - 120) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 120 + (H - 120) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r3 = () => (rnd() * 3) | 0;
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "danchor", 0, { b, n: k, h: 140, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, "dtower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true, seg: i + 1 }); }
      else S(i, "dhang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // a scatter of the world's things, a little random so it never looks tiled
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || z === "wafer" || z === "spiral" || z === "ramp") continue;
    const near = (sd) => (sd > 0 ? s.rivR : s.rivL);
    for (const sd of [-1, 1]) {
      const rv = near(sd);
      if (rv && rv[0] < 6) {   // the riverbank: marshmallows bobbing in the chocolate, wafer rolls on the bank
        if (rnd() < 0.3) S(i, "mallow", sd * (rv[0] + 0.7 + rnd() * 3), { ph: rnd() * 6, c: r3() });
        if (rnd() < 0.12 && rv[0] > 1.6) S(i, "lolly" + r3(), sd * (rv[0] - 0.15), { ph: rnd() * 6 });
        continue;
      }
      const r = rnd(), far = 2.9 + rnd() * 2.6;
      if (z === "gumdrop") { if (r < 0.3) S(i, "gum" + r3(), sd * (1.7 + rnd() * 2.6)); else if (r < 0.55) S(i, "lolly" + r3(), sd * far, { ph: rnd() * 6 }); else if (r < 0.62) S(i, "cane", sd * (1.6 + rnd() * 0.3), { ph: rnd() * 6 }); }
      else if (z === "slopes" || z === "ski") { if (r < 0.34) S(i, "cone" + r3(), sd * far); else if (r < 0.46) S(i, "gum" + r3(), sd * (1.7 + rnd() * 1.4)); else if (r < 0.52) S(i, "macs" + (rnd() < 0.5 ? 0 : 1), sd * (1.8 + rnd() * 1.5)); else if (r < 0.58) S(i, "cane", sd * (1.6 + rnd() * 0.3), { ph: rnd() * 6 }); }
      else if (z === "summit") { if (r < 0.3) S(i, "gum" + r3(), sd * (2.6 + rnd() * 1.6)); else if (r < 0.5) S(i, "macs" + (rnd() < 0.5 ? 0 : 1), sd * (2.2 + rnd() * 2)); }
      else if (z === "foot") { if (r < 0.36) S(i, "cone" + r3(), sd * far); else if (r < 0.6) S(i, "gum" + r3(), sd * (1.8 + rnd() * 1.6)); }
      else { if (r < 0.24) S(i, "lolly" + r3(), sd * far, { ph: rnd() * 6 }); else if (r < 0.44) S(i, "gum" + r3(), sd * (1.7 + rnd() * 1.5)); else if (r < 0.56) S(i, "cone" + r3(), sd * far); }
    }
    // marshmallow fences along the village and the hills
    if (i % 6 === 0 && (z === "village" || z === "gumdrop")) for (const sd of [-1, 1]) if (!near(sd)) S(i, "mfence", sd * 2.25);
  }
  // Mr. Picky round 1 (picky-f): a fuller sweet midground: cake-pop bouquets, cookie stacks, donut stacks, chocolate
  // blocks and piped frosting rosettes growing out of the ground; sweet bits (sprinkles, crumbs, a dropped macaron,
  // jelly beans) thick on the verge; and two giant donut arches over the road (the gumdrop hills, the snowy slopes)
  let seed2 = 91; const rn = () => ((seed2 = (seed2 * 9301 + 49297) % 233280) / 233280);
  const PROPS = { village: ["dp_pops", "dp_rose0", "dp_donuts", "dp_rose2"], gumdrop: ["dp_pops", "dp_donuts", "dp_rose0", "dp_rose3", "dp_cookies"], river: ["dp_chocs", "dp_cookies", "dp_chocs"],
    foot: ["dp_pops", "dp_cookies", "dp_rose1", "dp_donuts"], summit: ["dp_rose1", "dp_rose2"], ski: ["dp_rose1", "dp_rose3"], slopes: ["dp_rose1", "dp_rose2", "dp_rose3", "dp_cookies", "dp_donuts", "dp_pops"] };
  for (let i = 4; i < N; i += 7) {
    const s = seg(i), L = PROPS[s.zone]; if (!L || s.deck) continue;
    for (const sd of [-1, 1]) {
      const rv = sd > 0 ? s.rivR : s.rivL; if ((rv && rv[0] < 9) || rn() < 0.42) continue;
      S(i + ((rn() * 5) | 0), L[(rn() * L.length) | 0], sd * (2.55 + rn() * 2.2));
    }
  }
  for (let i = 1; i < N; i += 2) {
    const s = seg(i), z = s.zone; if (s.deck || z === "spiral" || z === "ramp" || (i < START + 4 && i > START - 4)) continue;
    for (const sd of [-1, 1]) { const rv = sd > 0 ? s.rivR : s.rivL; if ((rv && rv[0] < 3.2) || rn() < 0.55) continue; S(i, "dp_bits" + ((rn() * 3) | 0), sd * (1.34 + rn() * 1.1)); }
  }
  for (const [i, v, ph] of [[at.gumdrop + 64, 0, 0], [at.slopes + 236, 1, 2]]) S(i, "dp_arch", 0, { wide: true, seg: i, v, ph });
  // THE CAKE CANYON (was the wafer-cookie canyon): Cake Stacks' five win cakes, big, on their stands, taking turns either
  // side of the S, with wafer stacks between and further back, and sky between them all (scenery-dessert.js draws them)
  S(at.wafer - 8, "ksign", -1.8);
  for (let k = 0, i = at.wafer + 6; i < at.bridge - 6; k++, i += 10) {
    const sd = k % 2 ? 1 : -1, v = [0, 2, 3, 4, 1][k % 5], sc = [1.5, 1.3, 1.7, 1.4, 1.6][(k * 3) % 5];
    S(i, "dcake", sd * (2.6 + sc * 0.55 + (k % 3) * 0.25), { v, sc, seg: i, ph: k });
    if (k % 2 === 0) S(i + 5, "wafer" + ((k / 2) % 2), -sd * (4.2 + (k % 3) * 0.4));   // a wafer stack further back, across the road
  }
  // THE SPIRAL: the cake's layers on your left (a panel every 2 pieces, the right tier for the height), the frosting
  // railing on your right with a candy-cane post now and then, the candles and signs at each new layer
  range(at.spiral, at.summit, (s, i) => {
    if ((i - at.spiral) % 3 === 0) S(i, "cake" + s.tier, -1.95);
    if ((i - at.spiral) % 4 === 0) S(i, "frail", 1.4);
    if ((i - at.spiral) % 24 === 12) S(i, "cane", 1.62, { ph: i * 0.3 });
    if ((i - at.spiral) % 40 === 20 && s.alt > 0.2) S(i, "cloudp", 5 + ((i * 7) % 5), { ph: i * 0.1 });   // cotton-candy clouds drifting at your height
  });
  let lastTier = 0;
  range(at.spiral, at.summit, (s, i) => { if (s.tier !== lastTier) { lastTier = s.tier; S(i - 30, "tsign" + s.tier, 1.6); } });
  S(at.spiral - 20, "csign", 1.8); S(at.spiral - 20, "csign", -1.8);
  // the top: the giant cherry on its cream swirl (on your left), birthday candles round the edge, a flag
  S(at.summit + 62, "cherry", -3.7, { seg: at.summit + 62 });   // drawn only if the Black Forest cake couldn't be read
  // the summit's showpieces: Cake Stacks' Black Forest cake (the big cherry on top), huge, on your left at the end of the top
  // (you see it all the way along), the Strawberry and the Honey Cake on your right
  S(at.summit + 98, "dcake", -4.3, { v: 1, sc: 2.3, seg: at.summit + 98, ph: 0 });
  S(at.summit + 24, "dcake", 4.8, { v: 0, sc: 1.5, seg: at.summit + 24, ph: 1 });
  S(at.summit + 62, "dcake", 4.7, { v: 4, sc: 1.6, seg: at.summit + 62, ph: 2 });
  for (const [k, x] of [[6, 2.1], [18, -2.2], [30, 2.3], [56, 2.2], [70, -2.3], [84, 2.2], [96, -2.1]]) S(at.summit + k, "candle", x, { ph: k * 0.37 });
  S(at.summit + 10, "topflag", 2.4);
  // the meringue ramp and the frosting slope
  S(LIP - 40, "jsign", 1.75); S(LIP - 40, "jsign", -1.75);
  for (let k = -6; k < 18; k += 3) { S(at.ramp + k, "mering", -1.5); S(at.ramp + k, "mering", 1.5); }
  // the snowy slopes: hot cocoa mugs steaming, ice-cream cone trees, candy canes
  for (const [k, x] of [[30, -3.4], [110, 3.6], [200, -3.6], [290, 3.4]]) S(at.slopes + k, "cocoa", x, { ph: k * 0.1 });
  S(at.slopes - 10, "gsign", 1.8);
  // the gumdrop hills: the lollipop windmill turning, gumdrops by the road
  S(at.gumdrop + 120, "lwmill", 4.2, { seg: at.gumdrop + 120, ph: 0 });
  S(at.gumdrop + 290, "lwmill", -4.6, { seg: at.gumdrop + 290, ph: 1.7 });
  // the chocolate river: the waterfall pouring off the wafer cliffs at the end of it, cocoa mugs on the bank
  S(at.wafer - 26, "falls", 6.4, { seg: at.wafer - 26 });
  S(at.river + 40, "rsign", -1.9);
  for (const k of [60, 120]) S(at.river + k, "cocoa", -3.2, { ph: k * 0.2 });
  // the Cupcake Village: cupcake houses both sides, candy-cane lamps, the clock tower, sweet flags over the road
  for (const [k, x, v] of [[24, -3.4, 0], [44, 3.5, 1], [70, -3.6, 2], [92, 3.4, 0], [8, 3.6, 2]]) S(at.start + k, "chouse" + v, x, { ph: k });
  for (const [k, x, v] of [[30, 3.5, 1], [60, -3.4, 0], [100, 3.6, 2], [130, -3.6, 1]]) S(at.home + k, "chouse" + v, x, { ph: k });
  for (const [k, x, v] of [[10, -3.5, 1], [30, 3.6, 2]]) S(at.court + k, "chouse" + v, x, { ph: k });
  S(at.village + 46, "ctower", 3.6, { seg: at.village + 46 });
  for (let k = 0; k < 6; k++) { S(at.start + 10 + k * 16, "clamp", -1.55); S(at.start + 18 + k * 16, "clamp", 1.55); }
  for (let k = 0; k < 4; k++) { S(at.home + 20 + k * 30, "clamp", -1.55); S(at.home + 35 + k * 30, "clamp", 1.55); }
  for (const [i, ph] of [[at.start + 40, 0], [at.start + 86, 2], [at.village + 60, 1], [at.home + 70, 4], [at.court + 20, 5]]) S(i, "dbunt", 0, { wide: true, ph, seg: i });
  for (const [k, x] of [[14, -2.0], [34, 2.0], [64, -2.0], [80, 2.0]]) S(at.start + k, "flag" + (k % 3), x, { ph: k });
  S(at.village - 6, "dsign", -2.3);
  // signs: bend chevrons on every proper bend (not on the bridge or the spiral, whose railing says it all)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !seg(i + 6).deck && z !== "wafer" && z !== "spiral") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the jump (js/jumps.js): off the meringue ramp at the top ----------
  const jumps = [{ seg: LIP, power: 1700, big: true }];

  // ---------- obstacles: gumballs rolling across the slopes, chocolate puddles ----------
  // Gumballs: each site plans its roll every lap (on or off, where, which way, how fast). It starts off the road at the
  // side and is timed so it's crossing as you arrive: always seen coming, a big bright ball with its shadow, and it
  // rolls on off the far side. A bonk is a goofy spin and a "Boing!" (no banner).
  // Puddles: shiny chocolate on half the road at a few spots, a different spot (and side) every lap. Drive through one
  // and it's a sticky "Gloop!" slow-down (no spin): steer round it.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const GR = 0.3, WORDS = ["Boing!", "Boing!", "Bonk!", "Pop!"];
  const GSITES = [[at.slopes + 20, 40], [at.slopes + 80, 40], [at.slopes + 140, 30], [at.slopes + 200, 40], [at.slopes + 260, 40], [at.gumdrop + 200, 30]].map(([a, span]) => ({ a, span }));
  const PSITES = [[at.slopes + 50, 30], [at.slopes + 170, 30], [at.river + 80, 40], [at.home + 40, 30]].map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0;
  function planG(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  // a puddle: [from, to] across the road (half of it), lying a few road pieces long
  function placeP(o, site) {
    site.pass = (site.pass || 0) + 1;
    const sd = Math.random() < 0.5 ? -1 : 1;
    o.z = (site.a + Math.floor(Math.random() * site.span)) * SEG + SEG / 2;
    o.x = sd * (0.4 + Math.random() * 0.12); o.w = 0.58; o.len = 900; o.ph = Math.random() * 6; o.on = site.pass === 1 ? Math.random() < 0.75 : Math.random() < 0.9;
    o.hits = new Map();
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of GSITES) { s.pass = 0; s.near = false; planG(s); }
    for (const s of PSITES) { s.pass = 0; s.near = false; const o = { obst: true, kind: "puddle", site: s, z: 0, x: 0, splash: 0 }; placeP(o, s); s.o = o; list.push(o); }
  }
  function spawnG(site, me) {
    if (list.filter((o) => o.kind === "gumball").length >= 5) return;
    const side = site.dir > 0 ? -1 : 1;   // it rolls from this side over to the other
    // timed so it's on the road, rolling towards the middle, as you arrive
    list.push({ obst: true, kind: "gumball", z: site.z, x: side * 2.6, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, c: (Math.random() * 5) | 0, bounce: 0, hits: new Set(), dodge: new Map() });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of GSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        // start it rolling so it reaches the road's near edge just before you get there
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.6 - 1) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnG(s, me); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planG(s); }
    }
    for (const s of PSITES) {   // a puddle moves to a fresh spot once you're well past it
      const o = s.o, dz = ((o.z + o.len / 2 - me.z) % LEN + LEN) % LEN;
      if (dz < LEN / 2 && dz < 8000) s.near = true;
      else if (s.near && dz > LEN / 2) { s.near = false; placeP(o, s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "puddle") {
        if (o.splash > 0) o.splash = Math.max(0, o.splash - dt * 1.8);
        if (!o.on) continue;
        for (const k of ctx.karts) {
          if ((k.isPlayer && ctx.rescued()) || k.air) continue;
          const dz = wrapZ(k.z - o.z);
          if (Math.abs(dz) > o.len / 2) continue;
          if (Math.abs(k.x - o.x) > o.w * 0.5 + 0.06) continue;
          const last = o.hits.get(k);
          if (last != null && Math.abs(wrapZ(k.z - last)) < o.len + 400) continue;
          o.hits.set(k, k.z);
          k.speed *= 0.7; k.bumpT = Math.max(k.bumpT || 0, 0.25); o.splash = 1; o.sx = k.x;
          k.word = { text: Math.random() < 0.5 ? "Gloop!" : "Sticky!", t: 0 };
          if (k.isPlayer && ctx.bump) ctx.bump(k);
        }
        continue;
      }
      o.life += dt;
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 4.2;
      o.bounce = Math.abs(Math.sin(o.life * 5.5)) * Math.max(0, 1 - o.life * 0.15);
      if (Math.abs(o.x) > 2.8 && o.life > 1) { list.splice(i, 1); continue; }
      if (o.life > 9) { list.splice(i, 1); continue; }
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
  // the friends see them coming too (most of the time): steer round a rolling gumball or a puddle
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (o.kind === "puddle") {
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
      // go behind it (the side it's rolling away from)
      target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.62));
    }
    return target;
  }

  // item parcels, treasures and boost pads (down the bridge's far side, and on the summit)
  const parcels = [];
  for (const i of [at.start + 104, at.river + 110, at.spiral + 210, at.slopes + 120]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, -0.45, -0.45);
  line(at.gumdrop + 30, 5, 0, 0);          // over the top of the first gumdrop hill
  line(at.river + 50, 6, 0.4, -0.4);
  line(at.wafer + 40, 5, -0.5, -0.5);
  line(at.bridge + 50, 6, 0, 0);           // down to mid-span
  line(at.spiral + 80, 6, -0.6, -0.6);     // the inside line round the cake
  line(at.spiral + 300, 6, -0.6, -0.6);
  line(at.summit + 30, 5, 0.4, 0.4);
  line(at.slopes + 90, 5, -0.4, 0.4);
  line(at.home + 50, 5, 0.45, 0.45);
  const pads = [];
  for (const [k, x] of [[86, 0], [104, 0.42], [122, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });
  for (const [k, x] of [[44, -0.3], [52, 0.3]]) pads.push({ seg: at.summit + k, x, len: 4 });

  // ---------- the little map (the spiral shows as a loop and a quarter) ----------
  let spiralCurve = 0; range(at.spiral, at.summit, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2 * 1.25) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "dessert", theme: "dessert", song: "dessert", cup: 3, name: "Dessert Mountain", blurb: "Spiral up the layer cake",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), bridges: BR, jumps, TOP,
    falls: at.wafer - 26, cake: at.spiral,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
