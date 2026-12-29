// Toot Toot Rally: Splash Slide Park (cup 7, the Daydream Cup's third race), three laps of a giant summer water park.
// Built like the other tracks (js/track-dessert.js): a long list of short road pieces with a bend and a height each,
// and a zone, so js/scenery-splash.js knows what to draw there.
// The lap: in through the park gates past the splash pad, then THE SLIDE TOWER: a spiral ramp right round the tower of
// tangled slides, climbing all the way (boost pads up it), slide tubes looping out over the road, the park sinking away
// on your left until the pools are little blue dots far below. At the top, the launch deck, and THE BIG DROP: a long
// steep open slide straight down, water running down it with you. At its foot THE WHIRLPOOL: round and down a giant
// funnel (the swirling water on your left, floats circling the plughole), and out of the bottom through THE SPLASH
// TUNNEL (a tube slide) and off its lip, flying over the splash pool. Then the LAZY RIVER S past water cannons and bucket trees,
// through THE SPLASH FORT under the giant tipping bucket (it fills, tips and pours a huge splash down either side of
// the road), round the WAVE POOL on the boardwalk (the waves rolling in under the deck, the slide tower coming round
// into view across the water), and home past the giant floats on the floaties lagoon.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "plaza", deck: false, alt: 0,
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
  mark("start");  road(0, 84, 0, 0, 0);            // the entrance plaza: the start, the park gates, ticket booths and palms
  mark("pad");    road(30, 40, 30, -2.2, 0);       // a left past the splash pad, the slide tower filling the sky ahead
                  road(0, 26, 0, 0, 0);
  mark("tower");  road(20, 262, 20, 4.4, 28);      // THE SLIDE TOWER: round and round the tower (on your right), climbing all the way
  mark("top");    road(10, 22, 10, 1.0, 0);        // the launch deck at the top
  mark("drop");   road(0, 80, 0, 0, -24);          // THE BIG DROP: straight down the giant open slide
  mark("bowl");   road(20, 150, 20, -5.2, -4);     // THE WHIRLPOOL: round and down the funnel (the plughole on your left)
  mark("tube");   road(0, 70, 0, 0, 0);            // THE SPLASH TUNNEL: a tube slide...
  mark("kick");   lin(12, 240);                    // ...that kicks up at its mouth...
  const LIP = segs.length - 1;
  mark("pool");   road(0, 34, 0, 0, -1.2);         // ...and you fly out over the splash pool
  mark("lazy");   road(30, 50, 30, 3.0, 0); road(30, 50, 30, -3.0, 0); road(30, 50, 30, 3.4, 0); road(30, 40, 30, -2.6, 0);   // the lazy river S
  mark("fort");   road(0, 76, 0, 0, 0);            // THE SPLASH FORT: under the tipping bucket
  mark("wave");   road(40, 140, 40, 3.4, 0);       // the wave pool boardwalk: round the pool on the deck, the tower coming round
  mark("beach");  road(0, 60, 0, 0, 0);            // off the deck onto the sand
  mark("home");   road(40, 70, 40, 3.2, 0); road(40, 40, 40, 2.0, 0);   // the floaties lagoon, round to the gates
  const fixY = lastY();
  if (Math.abs(fixY) > 1) road(0, 30, 0, 0, -fixY / SEG);
  mark("court");  road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const Z = ["start", "pad", "tower", "top", "drop", "bowl", "tube", "kick", "pool", "lazy", "fort", "wave", "beach", "home", "court"];
  const ZN = { start: "plaza", court: "plaza", kick: "tube" };
  Z.forEach((z, n) => range(at[z], n + 1 < Z.length ? at[Z[n + 1]] : N, (s) => { s.zone = ZN[z] || z; }));
  const TOP = segs[at.top].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));   // how high up (0 the park, 1 the top)
  // walls and rails close by
  range(at.tower, at.top, (s) => { s.wall = 1.3; });
  range(at.top, at.drop, (s) => { s.wall = 1.4; });
  range(at.drop, at.bowl, (s) => { s.wall = 1.22; s.flume = true; });
  range(at.bowl, at.tube, (s) => { s.wall = 1.3; s.flume = true; });
  range(at.tube, at.pool, (s) => { s.wall = 1.18; s.flume = true; });
  range(at.wave, at.beach, (s) => { s.deck = true; s.wall = 1.22; });
  // the splash pool under the flight off the tube's lip: water from the lip to the far bank (a kart that somehow rolls
  // onto it hops over, js/jumps.js); the landing is well past it
  range(LIP + 1, LIP + 9, (s) => { s.gap = true; });
  // the lazy river: on your left round the first bend, on your right round the second and third (s.rivL / s.rivR =
  // [inner, outer] edges in road half-widths), easing in and out so the bank never jumps
  const sm = (p) => p * p * (3 - 2 * p);
  const riv = (a, b, key, inner) => range(a, b, (s, i) => { const p = Math.min(sm(Math.min(1, (i - a) / 24)), sm(Math.min(1, (b - i) / 24))); s[key] = [inner + (1 - p) * 10, inner + 7 + (1 - p) * 6]; });
  riv(at.lazy - 6, at.lazy + 118, "rivL", 1.75);
  riv(at.lazy + 104, at.lazy + 330, "rivR", 1.75);
  riv(at.lazy + 316, at.fort + 4, "rivL", 1.75);
  // the floaties lagoon: on your left all the way home
  riv(at.home - 10, at.home + 250, "rivL", 2.2);

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r2 = () => (rnd() < 0.5 ? 0 : 1), r3 = () => (rnd() * 3) | 0;
  const nearWater = (s, sd) => { const r = sd > 0 ? s.rivR : s.rivL; return r && r[0] < 12 ? r : null; };

  // the busy park (glow-up): pools with swimmers on the lawn, lifeguard chairs and towel racks by them, snack shacks;
  // the scatter below leaves room round them (it still draws its numbers, so nothing else moves)
  const busy = new Set(), keep = (i, sd, n) => { for (let k = -n; k <= n; k++) busy.add(((i + k + N) % N) * 2 + (sd > 0 ? 1 : 0)); };
  const POOLS = [[at.pad + 22, -4.3, 0], [at.pad + 72, 4.5, 1], [at.start + 64, -4.6, 1], [at.lazy + 172, -4.4, 0], [at.beach + 22, 4.2, 1], [at.home + 120, 4.4, 0]];
  POOLS.forEach(([i, x, v], n) => {
    const sd = x < 0 ? -1 : 1;
    S(i, "wppool" + v, x, { ph: n * 1.7, n: n * 3 }); keep(i, sd, 12);
    S(i + 9, "wpchair", sd * (Math.abs(x) - 1.55), { seg: i + 9, dry: true });
    S(i - 10, "wptowel" + (n % 2), sd * (Math.abs(x) - 1.75));
  });
  for (const [i, x] of [[at.pad + 46, 3.3], [at.lazy + 66, -3.5], [at.beach + 44, -3.2]]) { S(i, "wpsnack", x); keep(i, x < 0 ? -1 : 1, 6); }
  // friends floating down the lazy river and round the lagoon in rubber rings
  [[at.lazy + 34, "rivL"], [at.lazy + 150, "rivR"], [at.lazy + 214, "rivR"], [at.lazy + 286, "rivR"], [at.home + 50, "rivL"], [at.home + 170, "rivL"]].forEach(([i, key], n) => {
    const rv = seg(i)[key]; if (rv) S(i, "wpswim", (key === "rivL" ? -1 : 1) * (rv[0] + 1.3 + (n % 3) * 0.5), { ph: n * 2.3, n: 20 + n, f: true });
  });
  // spray arches over the road: you drive through the shower (and get splashed, js/scenery-splash.js fx)
  const sprays = [at.pad + 36, at.lazy + 250, at.beach + 34, at.home + 150];
  sprays.forEach((i, n) => S(i, "wpspray" + (n % 2), 0, { wide: true, seg: i }));
  // more slide tubes looping over the road on the ground, and bunting across it
  for (const [i, v] of [[at.pad + 60, 1], [at.lazy + 20, 2], [at.home + 30, 0]]) S(i, "wparc" + v, 0, { wide: true, seg: i, ph: v });
  for (const i of [at.start + 40, at.pad + 96, at.beach + 10, at.home + 210]) S(i, "bunting" + (i % 2), 0, { wide: true });
  // a scatter of the park's things, a little random so it never looks tiled (sizes and kinds vary, some face the other way)
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || s.flume || s.gap || z === "tower" || z === "top" || z === "fort" || (i > START - 8 && i < START + 8)) continue;
    for (const sd of [-1, 1]) {
      const rv = nearWater(s, sd), r = rnd();
      if (busy.has(i * 2 + (sd > 0 ? 1 : 0))) { rnd(); rnd(); continue; }
      if (rv) {   // the riverbank: rocks and flowers on the bank, floats drifting on the water
        if (r < 0.16) S(i, "wpfloat" + ((rnd() * 4) | 0), sd * (rv[0] + 1.4 + rnd() * 3.2), { ph: rnd() * 6, f: true });
        else if (r < 0.26 && rv[0] > 1.6) S(i, "wprock" + r2(), sd * (rv[0] - 0.05 - rnd() * 0.12), { ph: rnd() * 6 });
        continue;
      }
      const far = 2.6 + rnd() * 2.8;
      if (z === "plaza") { if (r < 0.32) S(i, "wppalm" + r2(), sd * far, { ph: rnd() * 6 }); else if (r < 0.5) S(i, "wpflower" + r2(), sd * (1.7 + rnd() * 0.8)); }
      else if (z === "pad" || z === "beach") { if (r < 0.26) S(i, "wppalm" + r2(), sd * far, { ph: rnd() * 6 }); else if (r < 0.48) S(i, "wpumb" + r3(), sd * (1.9 + rnd() * 1.6), { ph: rnd() * 6 }); else if (r < 0.58) S(i, "wplounge", sd * (1.9 + rnd() * 1.2)); else if (r < 0.66) S(i, "wpflower" + r2(), sd * (1.6 + rnd() * 0.5)); }
      else if (z === "lazy" || z === "home") { if (r < 0.28) S(i, "wppalm" + r2(), sd * far, { ph: rnd() * 6 }); else if (r < 0.4) S(i, "wpumb" + r3(), sd * (1.9 + rnd() * 1.4), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "wpflower" + r2(), sd * (1.6 + rnd() * 0.6)); else if (r < 0.56) S(i, "wprock" + r2(), sd * (1.8 + rnd() * 1.2)); }
      else if (z === "bowl") { /* the funnel and the plughole: placed below */ }
    }
  }
  // the entrance plaza: the park gates, ticket booths, a shaved-ice kiosk, flags; and the welcome sign
  S(at.start + 50, "wpgate", 0, { wide: true, seg: at.start + 50 });
  for (const [k, x] of [[30, -2.4], [36, 2.4]]) S(at.start + k, "wpbooth", x);
  S(at.start + 72, "wpkiosk", 2.6, { ph: 1 });
  S(at.court + 12, "wpkiosk", -2.7, { ph: 2 });
  for (let k = 0; k < 4; k++) { S(at.start + 6 + k * 18, "wpflag", -1.7, { ph: k * 1.3 }); S(at.start + 15 + k * 18, "wpflag", 1.7, { ph: k * 1.3 + 0.6 }); }
  S(at.court + 30, "wpsign0", -2.0);
  // the splash pad: little fountain jets popping up out of the ground, the water toys (bucket trees, water cannons), the tower sign
  for (const [k, x] of [[16, -2.4], [32, 2.6], [50, -2.8], [66, 2.3], [84, -2.5]]) S(at.pad + k, "wpjet", x, { ph: k * 0.7 });
  for (const [k, x] of [[24, 3.4], [58, -3.6], [92, 3.2]]) S(at.pad + k, "wpshroom", x, { ph: k * 0.3, v: k % 2 ? (x < 0 ? 2 : 1) : 0 });
  S(at.tower - 14, "wpsign1", -1.75);
  // THE SLIDE TOWER: the tower's wall on your right all the way up (one wall laid along the road, js/scenery.js
  // kit.wall), the white railing on your left (kit.fence), the steel legs under the ramp's edge going down to the park,
  // and the tangled slide tubes looping out of the tower, over the road and away down to the pools
  range(at.tower, at.top + 6, (s, i) => { if ((i - at.tower) % 2 === 0) S(i, "wpcore", 1.42, { tw: i }); });
  // the tower's entrance: a big arched doorway over the foot of the ramp (it hides where the tower wall starts)
  S(at.tower - 1, "wpentry", 0, { wide: true, seg: at.tower - 1 });
  range(at.tower, at.drop + 2, (s, i) => { if ((i - at.tower) % 3 === 0) S(i, "wprail", -1.3, { tw: i }); });
  range(at.tower + 6, at.top, (s, i) => { if ((i - at.tower) % 14 === 6) S(i, "wpleg", -1.34, { seg: i, tw: i }); });
  for (let k = 0, i = at.tower + 30; i < at.top - 12; k++, i += 38) S(i, "wparc" + (k % 3), 0, { wide: true, seg: i, ph: k, tw: i });
  let lastLevel = 0;
  range(at.tower, at.top, (s, i) => { const lv = Math.floor(s.alt * 4); if (lv > lastLevel && lv < 4) { lastLevel = lv; S(i, "wplevel" + (lv - 1), -1.55, { tw: i }); } });
  // the launch deck: flags, the slide's start gate ("Big Drop!") over the road where the drop begins
  for (const [k, x] of [[4, -1.62], [14, -1.62], [24, -1.62]]) S(at.top + k, "wpflag", x, { ph: k * 0.4 });
  range(at.top, at.drop, (s, i) => { if ((i - at.top) % 3 === 1) S(i, "wprail", 1.42); });
  S(at.drop + 2, "wpstart", 0, { wide: true, seg: at.drop + 2 });
  // THE BIG DROP: the slide's own low side walls either side (kit.wall), its legs going down to the ground
  range(at.drop, at.tube, (s, i) => { if ((i - at.drop) % 2 === 0) { S(i, "wplip", -1.22); if (s.zone === "drop") S(i, "wplip", 1.22); } });
  range(at.drop + 8, at.bowl, (s, i) => { if ((i - at.drop) % 12 === 8) { S(i, "wpleg", -1.24, { seg: i }); S(i, "wpleg", 1.24, { seg: i }); } });
  // THE WHIRLPOOL: the funnel's great curved wall on your right, the swirling water on your left, floats circling round
  // the plughole and the spray fountain in the middle
  range(at.bowl, at.tube + 2, (s, i) => { if ((i - at.bowl) % 2 === 0) S(i, "wpfunnel", 1.32); });
  for (let k = 0, i = at.bowl + 10; i < at.tube - 6; k++, i += 9) S(i, "wpfloat" + (k % 4), -(2.4 + (k * 7 % 5) * 0.7), { ph: k * 1.7, f: true, swirl: true });
  for (const k of [40, 100, 160]) S(at.bowl + k, "wpvortex", -6.5, { seg: at.bowl + k, ph: k });
  // THE SPLASH TUNNEL: its mouth, then a ring of tube every 2 road pieces (scenery-splash.js draws the tube between them),
  // the exit open to the daylight
  S(at.tube, "wpmouth", 0, { wide: true, seg: at.tube });
  range(at.tube + 1, at.kick + 8, (s, i) => { if ((i - at.tube) % 2 === 1) S(i, "wptube", 0, { wide: true, n: i - at.tube, last: i + 2 >= at.kick + 8, toExit: at.kick + 8 - i }); });
  S(at.tube - 12, "wpsign2", 1.75);
  // the splash pool under the flight: fountain jets either side and the landing bank
  for (const [k, x] of [[2, -2.4], [8, 2.5], [14, -2.6], [20, 2.4]]) S(LIP + k, "wpjet", x, { ph: k * 0.6, big: true });
  // the lazy river: water toys at the water's edge (kind wpshroom: v0 a bucket tree, v1/v2 a cannon aimed right/left), palms and loungers, and a looping slide on stilts
  for (const [k, sd] of [[40, -1], [96, -1], [150, 1], [210, 1], [270, 1]]) { const s = seg(at.lazy + k), rv = sd > 0 ? s.rivR : s.rivL; S(at.lazy + k, "wpshroom", sd * ((rv ? rv[0] : 2) + 0.9), { ph: k * 0.3, v: k % 2 ? (sd < 0 ? 2 : 1) : 0, wet: true }); }
  S(at.lazy + 60, "wploop", 6.4, { seg: at.lazy + 60, ph: 0 });
  S(at.lazy + 230, "wploop", -6.8, { seg: at.lazy + 230, ph: 2 });
  S(at.lazy + 180, "wpkiosk", -2.7, { ph: 3 });
  // THE SPLASH FORT: the fort you drive through, the tipping bucket on top (it fills, tips and pours down either side)
  S(at.fort + 40, "wpfort", 0, { wide: true, seg: at.fort + 40 });
  for (const [k, x] of [[14, -2.0], [22, 2.0], [58, -2.0], [66, 2.0]]) S(at.fort + k, "wpjet", x, { ph: k * 0.5 });
  S(at.fort + 6, "wpsign3", -1.8);
  // THE WAVE POOL: the boardwalk's railing (white rails, life rings on the posts), lifeguard chairs out on platforms,
  // floats and beach balls riding the waves, the wave machine house far across the pool
  range(at.wave - 2, at.beach + 2, (s, i) => { if ((i - at.wave) % 3 === 0) { S(i, "wpdrail", -1.24); S(i, "wpdrail", 1.24); } });
  for (let k = 0, i = at.wave + 12; i < at.beach - 6; k++, i += 11) S(i, "wpfloat" + ((k * 3) % 5), (k % 2 ? 1 : -1) * (2.3 + (k * 5 % 7) * 0.55), { ph: k * 1.3, f: true, wave: true });
  S(at.wave + 100, "wpwavehouse", 9.5, { seg: at.wave + 100 });
  for (const [k, x] of [[40, -3.6], [150, 3.4]]) S(at.wave + k, "wpchair", x, { seg: at.wave + k });
  // the floaties lagoon: the giant floats on the water (a donut, a watermelon slice, a star, a beach ball)
  for (const [k, x, v] of [[30, -5.2, 0], [90, -6.4, 1], [150, -4.8, 2], [200, -6.0, 4], [232, -5.4, 0]]) S(at.home + k, "wpgiant" + v, x, { ph: k * 0.11, seg: at.home + k });
  // bend signs on every proper bend on the ground (not on the tower, the flume or the deck: their rails say it all)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, t = seg(i + 6);
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !t.deck && !t.flume && t.zone !== "tower" && t.zone !== "top") for (let k = 0; k < 4; k++) {
      const q = seg(i + 6 + k * 8), x = c > 0 ? -1.5 : 1.5, rv = x < 0 ? q.rivL : q.rivR;
      if (!(rv && rv[0] < 2.2)) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", x);
    }
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the jump (js/jumps.js): out of the splash tunnel's mouth, over the splash pool ----------
  const jumps = [{ seg: LIP, power: 1500, big: true }];

  // item parcels, treasures and boost pads (up the tower, the launch deck)
  const parcels = [];
  for (const i of [at.pad + 90, at.lazy + 200, at.wave + 196]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 60, 5, 0.45, 0.45);
  line(at.pad + 40, 5, 0.5, 0.5);         // the inside of the splash-pad bend
  line(at.tower + 60, 6, 0.6, 0.6);       // the inside line up the tower
  line(at.tower + 190, 6, 0.6, 0.6);
  line(at.drop + 20, 7, -0.5, 0.5);       // a slalom down the big drop
  line(at.bowl + 60, 6, -0.6, -0.6);      // the inside of the whirlpool
  line(at.lazy + 90, 5, -0.5, -0.5);
  line(at.wave + 60, 6, 0.55, 0.55);      // the inside round the wave pool
  line(at.home + 60, 5, 0.5, 0.5);
  const pads = [];
  for (const [k, x] of [[44, 0.35], [104, -0.35], [164, 0.35], [224, -0.35]]) pads.push({ seg: at.tower + k, x, len: 4 });
  for (const [k, x] of [[8, -0.3], [16, 0.3]]) pads.push({ seg: at.top + k, x, len: 4 });

  // ---------- the little map: the tower spiral and the whirlpool each show as a loop ----------
  let cT = 0, cB = 0, cR = 0;
  segs.forEach((s, i) => { if (i >= at.tower && i < at.top) cT += s.curve; else if (i >= at.bowl && i < at.tube) cB += s.curve; else cR += s.curve; });
  const kT = (Math.PI * 2 * 1.05) / Math.abs(cT), kB = (Math.PI * 2 * 0.95) / Math.abs(cB), kR = (Math.PI * 2 - kT * cT - kB * cB) / cR;
  let a = 0, x = 0, y = 0; const pts = [];
  segs.forEach((s, i) => { pts.push([x, y]); a += s.curve * (i >= at.tower && i < at.top ? kT : i >= at.bowl && i < at.tube ? kB : kR); x += Math.sin(a); y -= Math.cos(a); });
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup: 7, the Daydream Cup (js/cup.js): Pancake Peaks, Tick Tock Speedway, Splash Slide Park, Up the Beanstalk (the finale)
  const T = { id: "splash", theme: "splash", song: "splash", cup: 7, name: "Splash Slide Park", blurb: "Up the slide tower, down the big drop",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), jumps, TOP, sprays,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
