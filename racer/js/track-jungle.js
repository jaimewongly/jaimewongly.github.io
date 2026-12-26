// Toot Toot Rally: Beetle Jungle Climb (the Sunny Cup's fourth race), Jaime's jungle idea.
// Built the same way as the other tracks (js/track.js, js/track-mountain.js): a long list of short road pieces with a
// bend and a height each, and every piece knows its zone:
//   floor  the jungle forest floor: giant leaves, ferns, roots, mushrooms, glowing flowers, a waterfall
//   gate   the great tree's root arch, where the climb starts
//   trunk  the SPIRAL: a wooden road wrapping round the huge trunk (a constant left bend, climbing all the way), the
//          bark a wall on the inside, the canopy far below on the outside
//   branch out along the great branches, up in the canopy (s.gap: the gap between two branches, hopped over)
//   bridge a rope bridge between two branches
//   drop   off the end of the last branch: the BIG JUMP down towards the forest floor (the road falls away under you)
//   slope  a giant mossy root running down to the floor, where you land
// AIRBORNE JUMPS (js/jumps.js): T.jumps lists where you take off: a little root ramp on the floor, the hop over the
// branch gap, and the big one off the branch. OBSTACLES: our beetles (the real Beetle Match drawings) walk across the
// road on the forest floor, at a different spot every lap; bump one and it's a goofy spin and a "Bonk!" (no banner).
// Jump over them and they're safe. Now and then one flies up as you come close, and flutters across in front of you.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "floor", deck: false, alt: 0,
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
  mark("start");   road(0, 110, 0, 0, 0);           // the forest floor: giant leaves and ferns, the start arch
  mark("ferns");   road(30, 60, 30, 2.4, 0);        // an easy right through the ferns
  mark("falls");   road(30, 60, 30, -2.6, 1);       // left, past the waterfall
  mark("roots");   road(0, 30, 0, 0, 0);
  mark("hop1");    lin(8, 150);                     // a mossy root across the road: a little ramp...
  const HOP1 = segs.length - 1;
  lin(4, -150);                                     // ...and back down behind it (you fly right over)
  road(0, 30, 0, 0, 0);
  mark("bugs");    road(30, 80, 30, -3.0, 0);       // an S through the beetle glade: left,
  road(30, 70, 30, 3.0, 0);                         //   and right
  mark("glade");   road(20, 60, 20, 0, 0);          // the glade straight: beetles crossing
  mark("gate");    road(0, 50, 0, 0, 0);            // to the root arch at the foot of the great tree
  // THE SPIRAL: round and round the trunk, climbing all the way. Art round 2 (Jaime never noticed the climb): it rises
  // far higher now, and in surges: a steep ramp up the bark, an easier bit, another ramp... so you SEE the road ahead
  // climbing up round the trunk, and the forest sinks away below you (js/scenery-jungle.js). The same length and bend.
  mark("spiral");
  { const n0 = 30, n1 = 370, n2 = 30, tot = n0 + n1 + n2, y0 = lastY(), RISE = 7400, WAVES = 5, AMP = 0.72;
    const f = (p) => p - AMP * Math.sin(2 * Math.PI * WAVES * p) / (2 * Math.PI * WAVES);
    for (let n = 0; n < tot; n++) add(n < n0 ? ease.in(0, -3.6, n / n0) : n < n0 + n1 ? -3.6 : ease.inOut(-3.6, 0, (n - n0 - n1) / n2), y0 + RISE * f((n + 1) / tot)); }
  mark("top");     road(0, 36, 0, 0, 0);            // THE TOP: a round wooden lookout in the crown, lanterns all round
  mark("branch");  road(20, 34, 20, 1.6, 1);        // out along a great branch, high in the canopy
  lin(6, 90);                                       // the branch tip curls up a little...
  const HOP2 = segs.length - 1;
  mark("gap");     road(0, 7, 0, 0, 0);             // ...the gap to the next branch (hopped)
  const GAP0 = at.gap, GAP1 = segs.length;
  road(0, 30, 0, 0, 0);
  mark("bridge");  road(10, 90, 10, 0, 0);          // a rope bridge to the last branch
  mark("last");    road(20, 40, 20, -1.6, 0);       // along the last branch, a gentle left...
  road(0, 20, 0, 0, 0);
  lin(10, 160);                                     // ...and up its tip: THE BIG JUMP
  const LIP = segs.length - 1;
  // THE BIG JUMP's landing: the ground falls away under you, then a giant mossy root runs steeply down to the floor,
  // shaped to the flight (at a normal speed you fly well clear of it, so your shadow races along the root below you),
  // then levels out. Faster or slower, you always come down on it: the road is always under you.
  const FLY = 1.8, V = 58, Y0 = lastY(), JG = 4200, JV = 1900;   // seconds in the air, road pieces a second, gravity, launch
  const flight = (t) => JV * t - JG / 2 * t * t, clear = (t) => Math.max(820 * Math.sqrt(Math.sin(Math.PI * Math.min(1, t / FLY))), 1100 * (1 - t / 1.2));   // a sheer edge first
  mark("drop");    for (let n = 1; n <= 3; n++) add(0, Y0 + flight(n / V) - clear(n / V));   // the edge (a sheer bit, never seen)
  mark("slope");   for (let n = 4; n <= FLY * V; n++) add(0, Y0 + flight(n / V) - clear(n / V));
  { const g0 = (flight(FLY) - flight(FLY - 1 / V)); let y = lastY(), gr = g0; for (let n = 0; n < 40; n++) { gr *= 0.9; y += gr; add(0, y); } }   // levelling out                 // a giant mossy root running down to the floor: you land on it
  mark("floor2");  road(30, 100, 30, 2.8, -9);      // the forest floor again, more beetles (rolling downhill: the jungle slopes away from the tree)
  mark("home");    road(30, 70, 30, -2.4, -8);      // round home to the start
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  // how high up (0 the forest floor, 1 the crown): up the spiral by height, all of the top in the canopy, then down the root
  const Y0S = segs[at.spiral].p1.world.y, TOP = segs[at.top].p1.world.y, YL = segs[at.floor2].p1.world.y;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  for (const s of segs) s.alt = 0;
  range(at.spiral, at.top, (s) => { s.alt = clamp01((s.p1.world.y - Y0S) / (TOP - Y0S)); s.climb = (s.i - at.spiral) / (at.top - at.spiral); });
  range(at.top, at.drop, (s) => { s.alt = 1; });
  range(at.drop, at.floor2, (s) => { s.alt = clamp01((s.p1.world.y - YL) / (TOP - YL)); });
  range(at.gate, at.spiral, (s) => { s.zone = "gate"; });
  range(at.spiral, at.top, (s) => { s.zone = "trunk"; s.wood = true; s.wall = 1.3; });
  range(at.top, at.branch, (s) => { s.zone = "top"; s.wood = true; s.wall = 1.3; });
  range(at.branch, at.bridge, (s) => { s.zone = "branch"; s.wall = 1.25; });
  // (Jaime: the gap between the two branches read as a hole in the road, a bug, so the branch now runs on across it;
  // the little curl at the branch tip still gives you a hop, and the GAP0..GAP1 pieces are plain branch)
  range(at.bridge, at.last, (s) => { s.zone = "bridge"; s.deck = true; s.wall = 1.2; });
  range(at.last, at.drop, (s) => { s.zone = "branch"; s.wall = 1.25; });
  range(at.drop, at.slope, (s) => { s.zone = "drop"; });
  range(at.slope, at.floor2, (s) => { s.zone = "slope"; s.wall = 1.6; });

  // ---------- the jumps (js/jumps.js) ----------
  const jumps = [{ seg: HOP1, power: 1250 }, { seg: HOP2, power: 1500 }, { seg: LIP, power: 1860, big: true }];

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const PANELS = [0, 3, 1, 0, 4, 2, 0, 3, 1, 4, 0, 2];   // bark panels up the spiral: 3 a beetle's front door, 4 a lantern and a window
  const BIG = ["jtree0", "jtree1", "jtree2"], LEAVES = ["leaf0", "leaf1", "leaf2"], SMALL = ["fern", "fern", "mush0", "mush1", "glowmush", "gflower", "gflower"];
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (z === "trunk" || z === "top") {   // the bark wall on the inside (doors, lanterns, knot holes), a low rail outside
      // up: the next turn of the spiral passes overhead, along the bark above you (not on the last turn)
      if (i % 6 === 0) S(i, "bark" + PANELS[(i / 6) % PANELS.length], -2.05, { ph: i, up: z === "trunk" && s.climb < 0.84, climb: s.climb || 0 });
      if (i % 6 === 0) S(i, "jrail", 1.05);   // (fence sweep: on the deck's edge, not out in the air)
      if (z === "top") { if (i % 12 === 6) { S(i, "lpost", 1.62, { ph: i }); S(i, "lpost", -1.55, { ph: i + 3 }); } if (i % 12 === 0) S(i, "canopy" + (i % 24 ? 0 : 1), -3.6 - rnd()); continue; }
      if (i % 24 === 9) S(i, rnd() < 0.5 ? "shelf" : "glowmush", -1.5);   // bracket fungi and glowing mushrooms on the trunk
      if (i % 45 === 24 && s.climb > 0.05 && s.climb < 0.95) S(i, "tbranch" + (Math.floor(i / 45) % 2), 0, { wide: true, ph: i });   // a great branch you pass under
      continue;
    }
    if (z === "branch" || z === "gap") {   // up in the canopy: leaf clouds either side, a twig or two
      if (z === "gap") continue;
      if (i % 9 === 0) for (const side of [-1, 1]) S(i, "canopy" + (rnd() < 0.5 ? 0 : 1), side * (2.6 + rnd() * 3), { sunk: true });   // neighbours' treetops peeking up
      if (rnd() < 0.25) S(i, "twig", (rnd() < 0.5 ? -1 : 1) * 1.55);
      continue;
    }
    if (z === "bridge") { if (i % 6 === 0) { S(i, "rope", -1.03); S(i, "rope", 1.03); } if (i % 12 === 0) S(i, "canopy" + (i % 2), (i % 24 ? -1 : 1) * (3 + rnd() * 2), { sunk: true }); continue; }
    if (z === "drop") continue;
    if (z === "slope") {   // the mossy root: moss and mushrooms down its sides
      for (const side of [-1, 1]) if (rnd() < 0.3) S(i, pick(["mush0", "glowmush", "fern"]), side * (1.75 + rnd() * 0.5));
      if (i % 9 === 0) S(i, pick(LEAVES), (rnd() < 0.5 ? -1 : 1) * (3.2 + rnd() * 2));
      if (i % 12 === 0) for (const side of [-1, 1]) {   // tall trees: you fly past their crowns
        // (audit 2026-12-25: no stamped double row) each side keeps its own loose rhythm: some gaps, staggered pieces, a wider spread
        const kk = pick(BIG), xx = 2.9 + rnd() * 1.6, hv = Math.sin((i + side * 37) * 12.9898) * 43758.5453, q = hv - Math.floor(hv);
        if (q < 0.22) continue;
        S(i + (side > 0 ? 6 : 0) + Math.floor(q * 4), kk, side * (xx + q * q * 3.2));
      }
      continue;
    }
    // the forest floor: big jungle trees, giant leaves, ferns, mushrooms, glowing flowers by the kerb
    for (const side of [-1, 1]) {
      const r = rnd();
      if (r < 0.15) { const kk = pick(BIG), xx = side * (3.4 + rnd() * 4); if (!(i >= at.glade - 70 && i < at.gate + 20)) S(i, kk, xx); }   // (a clearing before the great tree, so it towers up ahead)
      else if (r < 0.38) S(i, pick(LEAVES), side * (2.1 + rnd() * 2.2));
      else if (r < 0.52) S(i, pick(SMALL), side * (1.55 + rnd() * 0.5));
      if (rnd() < 0.05) S(i, "root", side * (2.3 + rnd() * 1.4));
    }
  }
  // (Mr. Picky round 2) a fuller midground on the floor: bamboo lantern posts light the path through the clearing to the
  // great tree, and mossy logs and stumps (low, so the tree still towers up ahead) fill the open stretches
  { const h = (n) => { const v = Math.sin(n * 91.7 + 5.1) * 43758.5453; return v - Math.floor(v); };
    for (let i = at.glade - 80, k = 0; i < at.gate + 30; i += 11, k++) S(i, "jlant", (k % 2 ? 1 : -1) * 1.85, { c: k % 4, ph: k * 1.3 });
    for (let i = at.glade - 76, k = 0; i < at.gate - 6; i += 17, k++) S(i, k % 3 === 1 ? "jstump" : "jlog", (k % 2 ? -1 : 1) * (2.7 + h(i) * 1.8));
    range(0, N, (s, i) => {
      if (s.zone !== "floor" || (i >= at.glade - 80 && i < at.gate + 30) || i % 23 !== 7) return;
      S(i, h(i * 1.3) < 0.6 ? "jlog" : "jstump", (h(i) < 0.5 ? -1 : 1) * (2.9 + h(i * 2.1) * 2.6));
    });
    for (const i of [at.start + 30, at.ferns + 70, at.bugs + 90, at.floor2 + 40, at.home + 80]) for (const sd of [-1, 1]) S(i, "jlant", sd * 1.85, { c: (i + sd) & 3, ph: i * 0.7 });
    // up in the canopy: more neighbours' treetops further out, so the view over the crowns is full, not open air
    range(at.branch, at.drop, (s, i) => { if (s.zone !== "gap" && i % 9 === 4) S(i, "canopy" + (i % 2), (h(i) < 0.5 ? -1 : 1) * (5.5 + h(i * 3.7) * 5), { sunk: true }); }); }
  // vines hanging across the road from the trees overhead (they sway), on the floor
  [at.start + 60, at.ferns + 50, at.falls + 90, at.bugs + 40, at.bugs + 150, at.floor2 + 70, at.home + 40].forEach((i, k) => S(i, "vines" + (k % 2), 0, { wide: true, ph: k * 1.7 }));
  // bend signs on the outside of the floor's proper bends
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.3 && Math.abs(p) < 2.3 && (z === "floor")) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // the waterfall pouring off a mossy rock beside the road, a second one on the way home
  S(at.falls + 40, "jfalls", 4.2, { ph: 0 }); S(at.floor2 + 120, "jfalls", -4.6, { ph: 2 });
  // the hop's root across the road, the root arch at the great tree, its welcome sign, the tip of the last branch
  S(HOP1, "rootramp", 0, { wide: true });
  S(at.gate + 36, "rootgate", 0, { wide: true });
  S(at.gate + 6, "jsign", -2.3);
  S(at.top + 3, "crowngate", 0, { wide: true });   // THE TOP: a leafy arch with lanterns, "Top of the Great Tree"
  S(at.spiral + 216, "hsign0", 1.62); S(at.spiral + 366, "hsign1", 1.62);   // how far up you are, on the railing
  S(LIP - 24, "jumpsign", 1.75); S(LIP - 24, "jumpsign", -1.75);
  S(HOP2 - 10, "jumpsign", 1.5);
  // the start arch
  S(START, "gantry", 0, { wide: true });

  // ---------- the beetles: walking across the forest floor road (a different spot every lap) ----------
  const list = [];
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const BR = 0.3, EDGE = 1.45, WORDS = ["Bonk!", "Boop!", "Oopsie!"];
  // each site is a stretch of floor; every lap its beetle starts somewhere new along it, at a new place across the road
  const SITES = [[at.start + 70, 40], [at.ferns + 20, 80], [at.falls + 30, 70], [at.roots - 30, 30], [at.bugs + 10, 90], [at.bugs + 120, 90], [at.glade + 10, 70],
    [at.floor2 + 30, 70], [at.floor2 + 110, 60], [at.home + 20, 80]].map(([a, span], k) => ({ a, span, k, near: false }));
  let passes = 0, art = 0;
  function plan(site) {
    const n = rnd() < 0.35 ? 2 : 1;
    for (const o of list.filter((q) => q.site === site)) list.splice(list.indexOf(o), 1);
    for (let m = 0; m < n; m++) {
      const dir = rnd() < 0.5 ? 1 : -1;
      list.push({ obst: true, kind: "beetle", site, z: (site.a + Math.floor(rnd() * site.span) + m * 9) * SEG, x: (rnd() * 2 - 1) * EDGE,
        dir, v: 0.32 + rnd() * 0.16, wait: 0, art: art++, ph: rnd() * 6, size: 0.9 + rnd() * 0.25, hits: new Set(), dodge: new Map(),
        bonk: 0, flier: rnd() < 0.3, fly: 0, flew: false });
    }
  }
  function reset() { list.length = 0; seed = 41 + passes; art = Math.floor(rnd() * 40); SITES.forEach((s) => { s.near = false; plan(s); }); }
  function step(dt, ctx) {
    const karts = ctx.karts, me = ctx.player, J = window.JUMPS;
    if (!me) return;
    for (const s of SITES) {   // gone past a site: plan its next lap (always behind you now, so nothing pops up)
      const dzEnd = (((s.a + s.span + 10) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true; else if (s.near) { s.near = false; passes++; plan(s); }
    }
    for (const o of list) {
      if (o.bonk > 0) o.bonk = Math.max(0, o.bonk - dt * 1.8);
      if (o.flew) continue;
      if (o.fly > 0) {   // flown up off the road: it rises past the camera, then flutters across your view (js/scenery-jungle.js)
        o.fly += dt; o.x += o.dir * dt * 0.3;
        if (o.fly > 1.1) { o.flew = true; if (window.JUNGLE && JUNGLE.flutter) JUNGLE.flutter(o.art, o.dir); }
        continue;
      }
      // walking: across the road, a little pause at the edge, then back the other way
      if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) o.dir = -o.dir; }
      else { o.x += o.dir * o.v * dt * (o.bonk > 0 ? 2.2 : 1); if (Math.abs(o.x) > EDGE && Math.sign(o.x) === o.dir) { o.x = o.dir * EDGE; o.wait = 0.5 + Math.random() * 0.9; } }
      o.ph += dt * (o.wait > 0 ? 2 : 9);
      const pdz = wrapZ(o.z - me.z);
      if (o.flier && pdz > 1400 && pdz < 2600) { o.fly = 0.001; continue; }   // up it goes as you come close
      for (const k of karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued())) continue;
        const dz = wrapZ(o.z - k.z);
        if (Math.abs(dz) > 220) { if (dz < -2000) o.hits.delete(k); continue; }
        if (Math.abs(k.x - o.x) > BR * o.size + 0.08) continue;
        if (J && J.h(k) > 110) continue;   // jumped right over it
        o.hits.add(k); o.bonk = 1;
        ctx.hit(k, "weed");   // the same goofy spin as a tumbleweed
        if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
      }
    }
  }
  // a friend sees a beetle coming and steers round it (the sharper drivers more often)
  function dodge(k, target) {
    for (const o of list) {
      if (o.fly > 0 || o.flew) continue;
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 5000) continue;
      const tA = dz / Math.max(3000, k.speed), ox = o.wait > 0 ? o.x : Math.max(-EDGE, Math.min(EDGE, o.x + o.dir * o.v * tA));
      if (Math.abs(ox - target) > 0.42) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.3 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      const side = ox > 0.35 ? -1 : ox < -0.35 ? 1 : (k.x <= ox ? -1 : 1);
      target = Math.max(-0.88, Math.min(0.88, ox + side * 0.52));
    }
    return target;
  }

  // item parcels and sweets (never in the air or on the jumps)
  const parcels = [];
  for (const i of [at.start + 100, at.spiral + 160, at.slope + 125]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.ferns + 40, 5, 0.5, 0.5);
  line(at.bugs + 60, 6, -0.5, 0.5);
  line(at.spiral + 60, 6, -0.6, -0.6);    // the inside line round the trunk
  line(at.spiral + 250, 6, -0.6, -0.6);
  line(at.branch + 40, 5, 0, 0);
  line(at.bridge + 30, 6, 0, 0);          // straight down the middle of the rope bridge
  line(at.floor2 + 20, 5, -0.5, 0.5);
  line(at.home + 50, 5, -0.45, -0.45);

  // ---------- the little map (the spiral shows as a loop) ----------
  let spiralCurve = 0; range(at.spiral, at.branch, (s) => { spiralCurve += s.curve; });
  const k = (Math.PI * 2 * 1.25) / Math.abs(spiralCurve); let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * k; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "jungle", theme: "jungle", song: "jungle", cup: 1, name: "Beetle Jungle Climb", blurb: "Round the great tree, then fly",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect, stretch: Object.assign({ hop1: HOP1, hop2: HOP2, lip: LIP }, at), jumps, gaps: true,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
