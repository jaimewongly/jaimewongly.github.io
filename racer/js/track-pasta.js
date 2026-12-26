// Toot Toot Rally: Pasta Picnic (the first track of Cup 3, "Yummy and Cozy"), a sunny food world where it rains meatballs.
// Built like the other tracks (js/track.js, js/track-tree.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-pasta.js knows what to draw there.
// The lap: out of the picnic meadow (blankets, a giant pasta pot steaming away), over the rolling cheese hills, an S
// through the fusilli grove, then the MEATBALL SHOWER under Meatball Mountain: big meatballs drop out of the sky onto the
// road (their shadow grows where they'll land, so you see them coming), bounce and roll off sideways. Different spots
// every lap, a little busier each time. Then through the lasagna cliffs, a long bend round... and the valley: the
// tomato-sauce river on your right, and at the end of it THE CHEESE-WHEEL WATERMILL, a giant wheel of cheese turning in
// the sauce, with a clock tower on the mill. Over the river on the spaghetti suspension bridge (breadstick towers,
// spaghetti cables), along the far bank through the bow-tie flower meadow, and home.
// River: a road piece can have the sauce on its right (s.rivR) or left (s.rivL): [inner, outer] edges in road half-widths.
// The bridge: as js/track-tree.js: towers, anchors and a hanger every 2 road pieces (js/scenery-pasta.js joins them).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "meadow", deck: false,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the picnic meadow
  mark("picnic");  road(30, 50, 30, 2.2, 0);       // an easy right past the blankets
  mark("hills");   road(30, 40, 30, 0, 16); road(30, 40, 30, 0, -16);   // over the rolling cheese hills
  road(30, 40, 30, -2.4, 12); road(30, 40, 30, 0, -12);
  mark("grove");   road(30, 40, 30, -3.0, 0); road(30, 40, 30, 3.2, 4);   // an S through the fusilli grove
  mark("rain");    road(20, 170, 20, 1.1, -4);     // the meatball shower, under Meatball Mountain
  mark("cliffs");  road(30, 50, 30, -3.4, 6); road(30, 40, 30, 3.0, -6);   // between the lasagna cliffs
  mark("reveal");  road(40, 50, 40, 3.4, 0);       // a long bend round... and there it is
  mark("valley");  road(20, 180, 20, -0.5, 0);     // along the tomato-sauce river, the watermill ahead
  mark("bridge");  road(0, 70, 0, 0, -1.6); road(0, 70, 0, 0, 1.6);   // the spaghetti suspension bridge
  mark("far");     road(30, 60, 30, -2.8, 0);      // along the far bank, the bow-tie flower meadow
  mark("home");    road(40, 70, 40, 3.8, 0);       // round towards the picnic
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.hills, at.grove, "cheese"); zone(at.grove, at.rain, "grove"); zone(at.rain, at.cliffs, "rain");
  zone(at.cliffs, at.reveal, "cliff"); zone(at.valley, at.bridge, "valley"); zone(at.far, at.home, "flowers");
  range(at.cliffs, at.reveal, (s) => { s.wall = 1.5; });   // the lasagna walls are close
  // the river: it arrives from the right round the reveal bend, runs beside the valley road, swings in under the bridge,
  // runs along the left of the far bank a while, then wanders off
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.reveal + 40, at.valley, (s, i) => { const p = sm((i - at.reveal - 40) / (at.valley - at.reveal - 40)); s.rivR = [12 - 10.3 * p, 14]; });
  range(at.valley, at.bridge - 24, (s) => { s.rivR = [1.7, 9]; s.wall = 1.45; });
  range(at.bridge - 24, at.bridge, (s, i) => { const p = sm((i - at.bridge + 24) / 24); s.rivR = [1.7 - 0.5 * p, 9]; s.wall = 1.25; });
  range(at.bridge, at.far, (s) => { s.deck = true; s.zone = "bridge"; s.wall = 1.22; });
  range(at.far, at.far + 24, (s, i) => { const p = sm((i - at.far) / 24); s.rivL = [1.2 + 0.5 * p, 9]; s.wall = 1.3; });
  range(at.far + 24, at.far + 70, (s) => { s.rivL = [1.7, 9]; s.wall = 1.45; });
  range(at.far + 70, at.far + 110, (s, i) => { const p = sm((i - at.far - 70) / 40); s.rivL = [1.7 + 11 * p, 14]; });

  // ---------- the spaghetti suspension bridge ----------
  const BR = [];
  const BRIDGE = { a: at.bridge, len: at.far - at.bridge, H: 6200, low: 760, cx: 1.38, rail: 360, t1: 22, t2: 118 };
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
  const side = () => (rnd() < 0.5 ? -1 : 1);
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "panchor", 0, { b, n: k, h: 140, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, "ptower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true }); }
      else S(i, "phang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // the meadow, the hills, the grove...: a scatter of the world's things, a little random so it never looks tiled
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || z === "cliff") continue;
    const near = (sd) => (sd > 0 ? s.rivR : s.rivL);
    for (const sd of [-1, 1]) {
      const rv = near(sd);
      if (rv && rv[0] < 6) {   // the riverbank: reeds of basil, bubbles in the sauce
        if (rnd() < 0.3) S(i, "bubble", sd * (rv[0] + 0.6 + rnd() * 2.6), { ph: rnd() * 6 });
        if (rnd() < 0.25 && rv[0] > 1.6) S(i, "basil", sd * (rv[0] - 0.12), { ph: rnd() * 6 });
        continue;
      }
      const r = rnd(), far = 2.9 + rnd() * 2.6;
      if (z === "grove") { if (r < 0.7) S(i, "fusilli" + ((rnd() * 3) | 0), sd * far, { ph: rnd() * 6 }); else if (r < 0.85) S(i, "basil", sd * (1.6 + rnd() * 0.3), { ph: rnd() * 6 }); }
      else if (z === "cheese") { if (r < 0.22) S(i, "wedge" + ((rnd() * 2) | 0), sd * far); else if (r < 0.42) S(i, "basil", sd * (2.5 + rnd() * 1.5), { ph: rnd() * 6 }); else if (r < 0.52) S(i, "fusilli" + ((rnd() * 3) | 0), sd * (far + 1), { ph: rnd() * 6 }); }
      else if (z === "rain") { if (r < 0.2) S(i, "mpile", sd * far); else if (r < 0.4) S(i, "basil", sd * (1.6 + rnd() * 0.4), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "fusilli" + ((rnd() * 3) | 0), sd * (far + 0.5), { ph: rnd() * 6 }); }
      else if (z === "flowers") { if (r < 0.45) S(i, "bows" + ((rnd() * 3) | 0), sd * (1.6 + rnd() * 1.4), { ph: rnd() * 6 }); else if (r < 0.6) S(i, "fusilli" + ((rnd() * 3) | 0), sd * far, { ph: rnd() * 6 }); }
      else { if (r < 0.2) S(i, "basil", sd * (1.6 + rnd() * 0.5), { ph: rnd() * 6 }); else if (r < 0.34) S(i, "bows" + ((rnd() * 3) | 0), sd * (1.6 + rnd() * 0.3), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "fusilli" + ((rnd() * 3) | 0), sd * far, { ph: rnd() * 6 }); else if (r < 0.56) S(i, "tomato", sd * (2.4 + rnd() * 0.6), { ph: rnd() * 6 }); }
    }
    // penne fences along the meadow and the hills
    if (i % 6 === 0 && (z === "meadow" || z === "cheese" || z === "flowers")) for (const sd of [-1, 1]) if (!near(sd)) S(i, "penne", sd * 2.25);
  }
  // Mr. Picky round 1 (picky-f): a fuller picnic midground: spaghetti bales lying in the cheese fields like hay bales,
  // crates of tomatoes, box graters by heaps of parmesan, garlic and olive oil by the blankets; giant forks twirled with
  // spaghetti standing out in the fields; and two pasta drying racks over the road (the cheese hills and the grove)
  let seed2 = 77; const rn = () => ((seed2 = (seed2 * 9301 + 49297) % 233280) / 233280);
  const PROPS = { meadow: ["pp_oil", "pp_garlic", "pp_crate", "pp_grater"], cheese: ["pp_bale", "pp_bale", "pp_crate", "pp_grater"], grove: ["pp_garlic", "pp_crate", "pp_bale"],
    rain: ["pp_crate", "pp_bale", "pp_grater"], flowers: ["pp_bale", "pp_crate", "pp_garlic", "pp_oil"], valley: ["pp_garlic", "pp_crate", "pp_oil"] };
  for (let i = 4; i < N; i += 7) {
    const s = seg(i), L = PROPS[s.zone]; if (!L || s.deck) continue;
    for (const sd of [-1, 1]) {
      const rv = sd > 0 ? s.rivR : s.rivL; if (rv && rv[0] < 9) continue;
      if (rn() < 0.4) continue;
      const kind = L[(rn() * L.length) | 0], x = sd * (kind === "pp_bale" ? 3.0 + rn() * 3.6 : 2.55 + rn() * 1.5);
      S(i + ((rn() * 5) | 0), kind, x);
    }
  }
  for (let i = 1; i < N; i += 2) {   // bits of picnic on the verge: penne, bow ties, basil, parmesan curls, sauce splashes
    const s = seg(i); if (s.deck || i < START + 4 && i > START - 4) continue;
    for (const sd of [-1, 1]) { const rv = sd > 0 ? s.rivR : s.rivL; if ((rv && rv[0] < 3.2) || rn() < 0.55) continue; S(i, "pp_bits" + ((rn() * 3) | 0), sd * (1.34 + rn() * 1.1)); }
  }
  for (const [i, x] of [[at.hills + 100, -6.6], [at.hills + 330, 7.2], [at.grove + 40, 6.4], [at.grove + 170, -6.8], [at.rain + 60, -6.2], [at.far + 96, 5.8], [at.picnic + 40, -6.4]]) S(i, "pp_fork", x, { seg: i, ph: i * 0.1 });
  for (const [i, ph] of [[at.hills + 64, 0], [at.grove + 104, 2]]) S(i, "pp_rack", 0, { wide: true, seg: i, ph });
  // the lasagna cliffs: great cut slabs of lasagna standing either side, tall and low by turns, a second row further
  // back, sky between them (Mr. Picky round 1: the old wall of panels every 2 pieces read as vertical stripes)
  for (let k = 0, i = at.cliffs - 4; i < at.reveal - 4; k++, i += 7) {
    const sd = k % 2 ? 1 : -1, v = (k >> 1) % 2;
    S(i, "lasagna" + v + (sd > 0 ? "f" : ""), sd * (2.45 + (k % 3) * 0.2));
    if (k % 2 === 0) S(i + 3, "lasagna" + (1 - v) + (sd > 0 ? "" : "f"), -sd * (4.4 + (k % 4) * 0.5));
  }
  // the picnic: blankets with baskets, a giant pasta pot steaming away, breadstick lamps, bunting over the road
  for (const [k, x, v] of [[30, -3.2, 0], [62, 3.4, 1], [88, -3.6, 2], [20, 3.3, 2]]) S(at.start + k, "blanket" + v, x);
  for (const [k, x, v] of [[30, 3.6, 0], [60, -3.4, 1], [100, 3.8, 2]]) S(at.home + k, "blanket" + v, x);
  S(at.start + 70, "pot", 3.4, { ph: 0 }); S(at.home + 130, "pot", -3.6, { ph: 2 });
  for (let k = 0; k < 6; k++) { S(at.start + 10 + k * 16, "lamp", -1.55); S(at.start + 18 + k * 16, "lamp", 1.55); }
  for (const [i, ph] of [[at.start + 40, 0], [at.start + 90, 2], [at.picnic + 60, 1], [at.far + 80, 3], [at.home + 60, 4], [at.court + 20, 5]]) S(i, "pbunt", 0, { wide: true, ph });
  S(at.picnic - 6, "psign", -2.3);
  // the cheese hills: giant cheese wheels lying in the grass, umbrellas over the blankets
  for (const [k, x] of [[20, -4.2], [60, 4.6], [110, -5.0], [170, 4.4], [230, -4.4], [290, 5.2]]) S(at.hills + k, "cwheel", x);
  // the meatball shower: Meatball Mountain on the left, sign, picnic umbrellas, meatballs bouncing by the road
  S(at.rain - 30, "msign", 1.8); S(at.rain - 30, "msign", -1.8);
  S(at.rain + 110, "mmount", 7.2);
  for (const [k, x] of [[20, 3.2], [70, -3.0], [140, 3.4]]) S(at.rain + k, "umbrella", x);
  for (const [k, x] of [[10, -2.4], [40, 2.6], [60, -2.8], [95, 2.5], [125, -2.5], [155, 2.7], [185, -2.6]]) S(at.rain + k, "mbounce", x, { ph: k * 0.7 });
  // the valley: the cheese-wheel watermill on the river; fusilli trees and basil on the left bank
  for (let i = at.valley; i < at.bridge; i += 3) { const r = rnd(); if (r < 0.45) S(i, "fusilli" + ((rnd() * 3) | 0), -(2.6 + rnd() * 2.8), { ph: rnd() * 6 }); else if (r < 0.7) S(i, "basil", -(1.6 + rnd() * 0.4), { ph: rnd() * 6 }); }
  S(at.bridge - 20, "mill", 5.2, { ph: 0 });
  S(at.valley + 30, "vsign", -1.9);
  // signs: bend chevrons on every proper bend (not on the bridge)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !seg(i + 6).deck && seg(i + 6).zone !== "cliff") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the meatball shower: meatballs drop onto the road, bounce and roll off ----------
  // Each site plans its drop every lap (on or off, where, which way it rolls, how fast). A meatball falls for FALL s:
  // its shadow on the road grows as it comes down, so you always see where it will land. Once down it bounces and rolls
  // off the road sideways. A meatball only bonks a kart near the ground: a soft "Boing!" and a goofy spin.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const G = 8000, FALL = 1.15, H0 = 0.5 * G * FALL * FALL, R0 = 0.33;
  const WORDS = ["Boing!", "Boing!", "Splat!", "Bonk!", "Mmm!"];
  const SITES = [[at.hills + 140, 40], [at.rain + 6, 26], [at.rain + 38, 26], [at.rain + 70, 26], [at.rain + 102, 26], [at.rain + 134, 26], [at.rain + 166, 24], [at.far + 30, 40]]
    .map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0;
  function plan(site) {
    site.pass = (site.pass || 0) + 1;
    const p = [0.55, 0.65, 0.78, 0.78][Math.min(3, site.pass - 1)];   // a little busier lap by lap
    site.on = Math.random() < p;
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.aim = Math.random() < 0.5 ? null : (Math.random() - 0.5) * 1.6;   // null: right on your line
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.7 + Math.random() * 0.5;
    site.pair = Math.random() < 0.25;
    site.state = site.on ? "armed" : "spent";
  }
  function reset() { list.length = 0; passes = 0; for (const s of SITES) { s.pass = 0; s.near = false; plan(s); } }
  function spawn(z, x, dir, v, size) {
    if (list.length >= 8) return;
    list.push({ obst: true, kind: "meatball", z, x, h: H0, vy: 0, dir, v, size: size || 1, rot: Math.random() * 6, life: 0, down: false, bounces: 0, squash: 0, hits: new Set(), dodge: new Map(), splat: 0 });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of SITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        // drop it so it lands a moment before you get there: it's already down and rolling when you arrive
        const tArr = dz / Math.max(5000, me.speed);
        if (tArr <= FALL + 0.45) {
          const x = s.aim == null ? Math.max(-0.75, Math.min(0.75, me.x)) : s.aim;
          spawn(s.z, x, s.dir, s.v, 0.95 + Math.random() * 0.2);
          if (s.pair) spawn(s.z + 900, Math.max(-0.8, Math.min(0.8, x - s.dir * 0.9)), -s.dir, s.v * 0.9, 0.85);
          s.state = "spent";
        }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; plan(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      o.life += dt;
      if (o.squash > 0) o.squash = Math.max(0, o.squash - dt * 4);
      if (o.splat > 0) o.splat = Math.max(0, o.splat - dt * 1.6);
      o.vy -= G * dt; o.h += o.vy * dt;
      if (o.h <= 0) {   // touch down: a squash, a bounce (lower each time), and it rolls on sideways
        o.h = 0;
        if (!o.down) { o.down = true; o.splat = 1; if (ctx.landed) ctx.landed(o); }
        o.bounces++; o.squash = 1;
        o.vy = o.bounces < 4 ? 2300 * Math.pow(0.5, o.bounces - 1) : 0;
      }
      if (o.down) { o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 5; }
      if ((o.down && Math.abs(o.x) > 4) || o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (o.h > 420) continue;   // still up in the air: it can't bonk anyone yet
        if (Math.abs(wrapZ(o.z - k.z)) > 240) continue;
        if (Math.abs(k.x - o.x) > R0 * o.size) continue;
        o.hits.add(k); o.vy = Math.max(o.vy, 1400); o.splat = 1;
        ctx.hit(k, "weed");
        if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
      }
    }
  }
  // the friends watch the sky too (most of the time): steer round where a meatball will be
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      const tA = dz / Math.max(3000, k.speed), tDown = o.down ? 0 : Math.max(0, FALL - o.life);
      const ox = o.x + (o.down ? o.dir * o.v * tA : o.dir * o.v * Math.max(0, tA - tDown));
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.45) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      const sd = ox > 0.3 ? -1 : ox < -0.3 ? 1 : (k.x <= ox ? -1 : 1);
      target = Math.max(-0.88, Math.min(0.88, ox + sd * 0.58));
    }
    return target;
  }

  // item parcels, treasures and boost pads (down the bridge's far side)
  const parcels = [];
  for (const i of [at.start + 104, at.grove + 60, at.valley + 100]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.picnic + 40, 5, -0.3, 0.3);
  line(at.hills + 30, 5, 0, 0);            // over the top of the first cheese hill
  line(at.grove + 20, 5, -0.5, -0.5);
  line(at.rain + 80, 5, 0.5, -0.5);        // through the shower
  line(at.cliffs + 60, 5, 0.4, 0.4);
  line(at.valley + 40, 6, -0.4, 0.4);
  line(at.bridge + 50, 6, 0, 0);           // down to mid-span
  line(at.far + 40, 5, 0.5, 0.5);
  line(at.home + 50, 5, -0.45, -0.45);
  const pads = [];
  for (const [k, x] of [[86, 0], [104, 0.42], [122, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });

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

  const T = { id: "pasta", theme: "pasta", song: "pasta", cup: 3, name: "Pasta Picnic", blurb: "Watch out for meatballs",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, bridges: BR, mill: at.bridge - 20,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
