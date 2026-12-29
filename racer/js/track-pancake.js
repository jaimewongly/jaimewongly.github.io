// Toot Toot Rally: Pancake Peaks (cup 7, the Daydream Cup's first race), a whole breakfast land. 3 laps.
// Built like the other tracks (js/track.js, js/track-pasta.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-pancake.js knows what to draw there.
// The lap: out of the Berry Meadow (muffin cottages, giant strawberries, the fried-egg sun up in the sky, Pancake Peak
// far off with its butter glacier), round an easy right, and up THE PANCAKE SWITCHBACKS: a hairpin left round a giant
// pancake stack, a short ledge, a hairpin right round the next, the stacks' layers going by on the inside, butter pats
// along the ledge edge and the meadow dropping away on the outside. Over the top onto BUTTER PLATEAU... and THERE IT
// IS (the reveal): the syrup lake far below, a waffle floating in it, the syrup falls pouring off the far cliff.
// Up the butter-pat ramp and THE BUTTER JUMP: a long flight down off the plateau's edge (s.gap: nothing under you but
// the syrup), landing on THE WAFFLE floating in the lake. Round the lakeshore and BEHIND THE SYRUP FALLS (a curtain of
// maple syrup on your right, a pancake overhang above, the light coming through it amber). Then THE CEREAL BOWL RIM, a
// long drift sweeper round a giant bowl of ring cereal (the milk on your left, the loops bobbing, a giant spoon), down
// THE TOASTER STRAIGHT (the live setpiece: a row of giant toasters on the verge each pop their toast up high as you
// come), over the OJ river on the hump bridge, the strawberry wiggle, and down the egg-sun descent home.
// Lake and rivers: s.rivR / s.rivL = [inner, outer] edges in road half-widths, s.liq names the liquid (syrup, oj).
// s.alt (0 the meadow, 1 the plateau) lets the far view sink as you climb; s.drop = which side falls away (-1, 1, 2 both).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "meadow", deck: false, alt: 0, drop: 0,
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
  mark("start");   road(0, 96, 0, 0, 0);           // the Berry Meadow: the start straight (12 behind the line, 40+ after it, flat)
  mark("meadow");  road(36, 50, 36, 2.2, 0);       // an easy right past the muffin cottages
  mark("climb1");  road(36, 56, 36, -4.6, 9);      // THE PANCAKE SWITCHBACKS: a hairpin left, climbing round the first stack...
  mark("ledge");   road(0, 26, 0, 0, 1.4);         // ...a short ledge...
  mark("climb2");  road(36, 56, 36, 4.6, 8.6);     // ...a hairpin right round the second
  mark("plat");    road(0, 92, 0, 0, 0);           // BUTTER PLATEAU: the reveal, the lake far below
  mark("ramp");    lin(16, 340);                   // up the butter-pat ramp...
  const LIP = segs.length - 1;
  mark("drop");    road(0, 46, 0, 0, -15.6);       // ...THE BUTTER JUMP: off the edge (no road under you, only syrup)
  mark("waffle");  road(0, 104, 0, 0, 0);          // THE WAFFLE floating in the syrup lake: the landing
  mark("shore");   road(36, 46, 36, -2.6, 0);      // round the lakeshore...
  mark("falls");   road(0, 64, 0, 0, 0);           // ...BEHIND THE SYRUP FALLS
  mark("bowl");    road(46, 150, 46, -3.3, 0);     // THE CEREAL BOWL RIM: a long drift sweeper
  mark("toast");   road(0, 132, 0, 0, 0);          // THE TOASTER STRAIGHT: toast popping up on the verge
  mark("oj");      road(0, 28, 0, 0, 1.1); road(0, 28, 0, 0, -1.1);   // over the OJ river on the hump bridge
  mark("wiggle");  road(28, 34, 28, 2.8, 0); road(28, 34, 28, -2.8, 0);   // the strawberry wiggle
  mark("home");    { const fy = lastY(); road(36, 70, 36, 3.6, -fy / SEG); }   // the egg-sun descent home (down to the meadow)
  road(36, 40, 36, 2.2, 0);
  mark("court");   road(0, 56, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.climb1, at.plat, "climb"); zone(at.plat, at.ramp, "plat"); zone(at.ramp, at.drop, "ramp"); zone(at.drop, at.waffle, "gap");
  zone(at.waffle, at.shore, "waffle"); zone(at.shore, at.falls, "shore"); zone(at.falls, at.bowl, "falls"); zone(at.bowl, at.toast, "bowl");
  zone(at.toast, at.oj, "toast"); zone(at.oj, at.wiggle, "oj"); zone(at.wiggle, at.home, "wiggle"); zone(at.home, at.court, "home");
  const TOP = segs[at.plat].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));
  // the climb: the stack on the inside of each hairpin, the drop on the outside; the ledge between has both
  range(at.climb1, at.ledge, (s) => { s.drop = 1; s.stack = -1; s.wall = 1.4; });
  range(at.ledge, at.climb2, (s) => { s.drop = -1; s.stack = 1; s.wall = 1.4; });
  range(at.climb2, at.plat, (s) => { s.drop = -1; s.stack = 1; s.wall = 1.4; });
  range(at.plat, at.drop, (s) => { s.drop = 2; });   // the plateau top: pancake both sides, then the edge
  // the jump: no road under you, the syrup lake right across; the waffle floats in it (syrup both sides)
  // (the first half of the drop is the stack's steep buttered side: a slow kart that comes down short lands on it and
  // slides on, js/jumps.js; past it, only syrup)
  range(at.drop, at.drop + 24, (s) => { s.zone = "slope"; s.drop = 2; });
  range(at.drop + 24, at.waffle, (s) => { s.gap = true; s.liq = "syrup"; });
  range(at.waffle, at.shore, (s) => { s.waffle = true; s.liq = "syrup"; s.rivL = [1.2, 30]; s.rivR = [1.2, 30]; s.wall = 1.18; });
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.shore, at.shore + 30, (s, i) => { const p = sm((i - at.shore) / 30); s.liq = "syrup"; s.rivR = [1.2 + 0.5 * p, 30]; s.rivL = [1.2 + 14 * p, 30]; });
  range(at.shore + 30, at.bowl, (s) => { s.liq = "syrup"; s.rivR = [1.7, 30]; s.wall = 1.45; });
  range(at.falls - 3, at.bowl + 2, (s) => { s.wall = 1.25; });   // the cliff and the curtain are close
  range(at.bowl - 24, at.bowl, (s, i) => { const p = sm((i - at.bowl + 24) / 24); s.rivR = [1.7 + 12 * p, 30]; });
  // the bowl: the milk on your left (the inside), the bowl's glazed side on your right
  range(at.bowl, at.toast, (s, i) => { const p = Math.min(1, (i - at.bowl) / 20, (at.toast - i) / 20); s.liq = "milk"; s.rivL = [1.55 + 10 * (1 - sm(Math.max(0, p))), 40]; s.rim = 1; s.drop = 1; s.wall = 1.4; });
  // the OJ river: right across under the hump bridge
  const OJ = [at.oj + 14, at.wiggle - 14];
  range(OJ[0], OJ[1], (s) => { s.deck = true; s.zone = "bridge"; s.liq = "oj"; s.wall = 1.2; });
  range(at.oj, OJ[0], (s, i) => { const p = sm((i - at.oj) / 14); s.liq = "oj"; s.rivL = [1.2 + 10 * (1 - p), 30]; s.rivR = [1.2 + 10 * (1 - p), 30]; });
  range(OJ[1], at.wiggle, (s, i) => { const p = sm((i - OJ[1]) / 14); s.liq = "oj"; s.rivL = [1.2 + 10 * p, 30]; s.rivR = [1.2 + 10 * p, 30]; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r2 = () => (rnd() < 0.5 ? 0 : 1), r3 = () => (rnd() * 3) | 0;
  const wet = (s, sd, lim) => { const rv = sd > 0 ? s.rivR : s.rivL; return rv && rv[0] < lim; };
  // the meadow, the wiggle, home: a scatter of the world's things, a little random so it never looks tiled
  const FIELD = { meadow: 1, wiggle: 1, home: 1, toast: 1, oj: 1 };
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (!FIELD[z] || s.deck || (i > START - 6 && i < START + 6)) continue;
    for (const sd of [-1, 1]) {
      if (wet(s, sd, 7)) { if (s.liq === "oj" && rnd() < 0.3) S(i, "pkOrangeF", sd * (s[sd > 0 ? "rivR" : "rivL"][0] + 0.8 + rnd() * 2.4), { ph: rnd() * 6 }); continue; }
      const r = rnd(), far = 2.8 + rnd() * 2.8;
      if (z === "wiggle") { if (r < 0.42) S(i, "pkStraw" + r2(), sd * (1.75 + rnd() * 2.6), { ph: rnd() * 6 }); else if (r < 0.6) S(i, "pkBlue", sd * (1.7 + rnd() * 1.6), { ph: rnd() * 6 }); else if (r < 0.7) S(i, "pkBanana", sd * far, { ph: rnd() * 6 }); }
      else if (z === "toast") { if (r < 0.22) S(i, "pkCrumb" + r3(), sd * (1.5 + rnd() * 1.0)); else if (r < 0.3) S(i, "pkJam" + r2(), sd * (3.6 + rnd() * 1.6)); }
      else { if (r < 0.2) S(i, "pkStraw" + r2(), sd * (1.8 + rnd() * 2.8), { ph: rnd() * 6 }); else if (r < 0.38) S(i, "pkBlue", sd * (1.7 + rnd() * 2.2), { ph: rnd() * 6 }); else if (r < 0.5) S(i, "pkBanana", sd * far, { ph: rnd() * 6 }); else if (r < 0.56) S(i, "pkCroiss", sd * (far + 0.4)); }
    }
  }
  // bits of breakfast on the verge: blueberries, crumbs, a strawberry slice, a cereal loop (far off they're skipped)
  let seed2 = 77; const rn = () => ((seed2 = (seed2 * 9301 + 49297) % 233280) / 233280);
  for (let i = 1; i < N; i += 2) {
    const s = seg(i), z = s.zone; if (s.deck || s.gap || s.waffle || s.rim || z === "falls" || z === "ramp" || (i < START + 4 && i > START - 4)) continue;
    for (const sd of [-1, 1]) { if (wet(s, sd, 3.2) || s.stack === sd || rn() < 0.6) continue; S(i, "pkBits" + ((rn() * 3) | 0), sd * (1.34 + rn() * 1.0)); }
  }
  // THE GIANT BREAKFAST (glow-up 12-28): building-sized strawberries, blueberries, banana slices, orange halves, jam jars
  // and a fork standing out in the fields on both sides (its own random numbers, so nothing else moves)
  let seed3 = 23; const rg = () => ((seed3 = (seed3 * 9301 + 49297) % 233280) / 233280);
  const GK = { meadow: ["pkGStraw0", "pkGBlue", "pkGBanana", "pkGOrange", "pkGStraw1", "pkGFork"], home: ["pkGOrange", "pkGStraw1", "pkGBlue", "pkGBanana", "pkGStraw0", "pkGJam0"],
    court: ["pkGStraw0", "pkGBlue", "pkGBanana"], wiggle: ["pkGStraw1", "pkGBlue", "pkGStraw0", "pkGBlue"], toast: ["pkGJam0", "pkGBanana", "pkGJam1", "pkGOrange"] };
  for (let i = 0, sd = 1, n = 0; i < N; i += 20 + Math.floor(rg() * 12), sd = -sd) {
    const s = seg(i), L = GK[s.zone]; if (!L || s.deck || wet(s, sd, 10) || wet(s, -sd, 10)) continue;
    if (sd < 0 && i > at.climb1 - 34 && i < at.climb1) continue;   // (the first stack sweeps in here)
    const k = L[(n++ + Math.floor(rg() * 2)) % L.length];
    S(i, k, sd * (k === "pkGFork" ? 4.6 : 5.4 + rg() * 2.4), { seg: i });
  }
  // the meadow: muffin cottages, the welcome sign, strawberry bunting over the road, syrup-bottle lamps
  for (const [k, x, v] of [[30, -3.3, 0], [58, 3.5, 1], [84, -3.6, 1], [12, 3.4, 0]]) S(at.start + k, "pkMuffin" + v, x);
  for (const [k, x, v] of [[50, 3.6, 0], [90, -3.4, 1]]) S(at.meadow + k, "pkMuffin" + v, x);
  for (const [k, x, v] of [[30, -3.5, 1], [80, 3.6, 0], [130, -3.4, 0]]) S(at.home + k, "pkMuffin" + v, x);
  for (let k = 0; k < 5; k++) { S(at.start + 22 + k * 16, "pkLamp", -1.55); S(at.start + 30 + k * 16, "pkLamp", 1.55); }
  for (const [i, ph] of [[at.start + 44, 0], [at.start + 84, 2], [at.meadow + 70, 1], [at.home + 90, 4], [at.court + 24, 5]]) S(i, "pkBunt", 0, { wide: true, ph, seg: i });
  S(at.meadow - 4, "pkSign3", -2.3);
  for (const [k, x] of [[20, -4.4], [70, 4.6], [110, -4.8]]) S(at.meadow + k, "pkMug", x, { ph: k * 0.3 });
  S(at.home + 60, "pkMug", 4.2, { ph: 1.3 }); S(at.court + 40, "pkEgg", -3.2); S(at.meadow + 30, "pkEgg", 3.0); S(at.wiggle + 40, "pkEgg", -3.4);
  // THE PANCAKE SWITCHBACKS: the stack's layers on the inside (one wall laid along the road), butter pats along the
  // ledge's edge on the outside (a fence of them), syrup dribbling over the edge now and then
  // (glow-up: each stack's wall sweeps in to the road from out in the field, so where it starts you see the stack's
  // round side come round to meet you and its rounded end far out, never a cut edge by the road; Jaime 12-28)
  const SWEEP = 24, sweepX = (k) => 1.5 + 4.2 * sm(k / SWEEP);   // k pieces before the wall reaches the road
  for (let k = SWEEP; k > 0; k -= 2) S(at.climb1 - k, "pkStack0", -sweepX(k));
  const FIELDK = new Set(["pkStraw0", "pkStraw1", "pkBlue", "pkBanana", "pkCroiss", "pkMug", "pkBits0", "pkBits1", "pkBits2"]);   // (nothing left standing inside the stack)
  for (let k = SWEEP + 1; k > 0; k--) { const s = seg(at.climb1 - k), wx = sweepX(Math.min(SWEEP, k)); s.sprites = s.sprites.filter((sp) => !(FIELDK.has(sp.kind) && sp.x < 0 && -sp.x > wx - 0.5)); }
  range(at.climb1 - 4, at.plat + 2, (s, i) => {
    if (s.stack && (i - at.climb1) % 2 === 0) S(i, "pkStack" + (((i - at.climb1) >> 4) % 2), s.stack * (i - at.ledge >= 0 && i - at.ledge < 10 ? 1.5 + 1.8 * sm(1 - (i - at.ledge) / 10) : 1.5));
    if (s.drop && (i - at.climb1) % 3 === 0) S(i, "pkLedge", -s.stack * 1.32);
    if (s.drop && (i - at.climb1) % 26 === 13) S(i, "pkButter", -s.stack * 1.62, { ph: i });
  });
  S(at.climb1 - 26, "pkSign4", 1.9);
  // butter plateau: butter pats and a syrup jug and a fork, the pancake's edge beyond; the jump sign; big butter blocks
  // either side of the ramp
  for (const [k, x] of [[8, -2.6], [22, 3.0], [40, -3.4], [58, 2.7], [76, -2.8]]) S(at.plat + k, "pkButter", x, { ph: k });
  S(at.plat + 30, "pkJug", 4.4, { seg: at.plat + 30 }); S(at.plat + 50, "pkFork", -3.9, { seg: at.plat + 50 }); S(at.plat + 66, "pkJug", -5.2, { seg: at.plat + 66, ph: 1 });
  S(at.plat + 14, "pkSign0", 1.8); S(at.plat + 14, "pkSign0", -1.8);
  for (let k = -4; k < 16; k += 4) { S(at.ramp + k, "pkButter", -1.55, { ph: k }); S(at.ramp + k + 2, "pkButter", 1.55, { ph: k + 2 }); }
  // the lake: little waffle islands, blueberries and strawberry slices bobbing, butter melting on the waffle's corners
  for (let i = at.drop - 10; i < at.falls + 40; i += 4) for (const sd of [-1, 1]) {
    const s = seg(i), rv = sd > 0 ? s.rivR : s.rivL;
    if (s.zone === "falls" && sd > 0) continue;
    const x0 = s.gap ? 1.3 : rv ? rv[0] + 0.6 : null; if (x0 == null || rnd() < 0.45) continue;
    const r = rnd(), x = sd * (x0 + rnd() * 5.5);
    S(i, r < 0.4 ? "pkBerryF" : r < 0.7 ? "pkStrawF" : "pkIsle", x, { ph: rnd() * 6 });
  }
  for (const [k, x] of [[16, -1.05], [48, 1.05], [80, -1.05]]) S(at.waffle + k, "pkMelt", x, { ph: k });
  // THE SYRUP FALLS: the falls face pouring off the cliff (seen from the shore), then the overhang arches you drive
  // under, the curtain on your right; the cliff on your left
  // (glow-up: the tunnel drawn as rings, js/scenery-mountain.js's way: the mouth's face at the first ring, then a ring
  // every 2 road pieces, each filling the band to the next, so it reads as one surface wrapped along the road)
  S(at.falls - 3, "pkRing", 0, { wide: true, seg: at.falls - 3, portal: true, n: 0 });
  for (let i = at.falls - 1, n = 1; i <= at.bowl + 1; i += 2, n++) S(i, "pkRing", 0, { wide: true, seg: i, n, exit: i + 2 > at.bowl + 1 });
  S(at.shore + 20, "pkSign1", -1.9);
  // THE CEREAL BOWL: the loops bobbing in the milk, the giant spoon, a strawberry slice; the bowl's glazed side on the
  // right with a daisy now and then
  for (let i = at.bowl + 10; i < at.toast - 10; i += 3) { if (rnd() < 0.3) continue; const r = rnd(); S(i, r < 0.8 ? "pkLoop" + r3() : "pkBanF", -(1.9 + rnd() * 6.8), { ph: rnd() * 6 }); }
  for (let i = at.bowl + 24; i < at.toast - 24; i += 2) S(i, "pkBowlFar", -9.6);   // the bowl's far side, across the milk
  S(at.bowl + 90, "pkSpoon", -4.2, { seg: at.bowl + 90 });
  for (const k of [40, 150, 200]) S(at.bowl + k, "pkStrawF", -(2.6 + (k % 7) * 0.4), { ph: k });
  for (let i = at.bowl + 4; i < at.toast - 4; i += 2) S(i, "pkRim", 1.32);
  // THE TOASTER STRAIGHT: giant toasters on the verge, either side, each popping its toast as you come
  for (const [k, x] of [[14, 2.75], [36, -2.85], [58, 2.9], [80, -2.75], [102, 2.8], [122, -2.9]]) S(at.toast + k, "pkToaster", x, { seg: at.toast + k, ph: k * 0.13 });
  S(at.toast - 8, "pkSign2", -1.9);
  // the OJ hump bridge: railings along the deck, an orange tree at each end
  range(OJ[0], OJ[1], (s, i) => { if ((i - OJ[0]) % 3 === 0) { S(i, "pkRail", -1.18); S(i, "pkRail", 1.18); } });
  for (const [i, x] of [[at.oj - 6, -3.2], [at.oj - 14, 3.4], [at.wiggle + 6, 3.2], [at.wiggle + 16, -3.6]]) S(i, "pkOrange", x, { ph: i });
  // signs: bend chevrons on every proper bend (not on the ledges, whose butter pats say it all, nor the bowl's rim)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, s6 = seg(i + 6);
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !s6.deck && !s6.drop && !s6.rim && !s6.waffle && s6.zone !== "shore") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the jump (js/jumps.js): off the butter-pat ramp at the plateau's edge ----------
  const jumps = [{ seg: LIP, power: 1500, big: true }];

  // item parcels, treasures and boost pads (on the waffle, and down the toaster straight)
  const parcels = [];
  for (const i of [at.start + 100, at.plat + 40, at.bowl + 130]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 56, 5, 0.45, 0.45);
  line(at.meadow + 30, 5, -0.3, 0.3);
  line(at.climb1 + 50, 5, -0.6, -0.6);      // the inside line round the first stack
  line(at.climb2 + 50, 5, 0.6, 0.6);
  line(at.waffle + 50, 5, 0.4, -0.4);       // across the waffle
  line(at.falls + 20, 5, -0.4, -0.4);       // behind the falls, on the cliff side
  line(at.bowl + 60, 6, -0.6, -0.6);        // the inside of the rim
  line(at.toast + 60, 5, 0, 0);
  line(at.wiggle + 30, 5, 0.5, -0.5);
  line(at.home + 60, 5, 0.45, 0.45);
  const pads = [];
  for (const [k, x] of [[70, 0], [86, 0.42]]) pads.push({ seg: at.waffle + k, x, len: 4 });
  for (const [k, x] of [[40, -0.42], [90, 0.42]]) pads.push({ seg: at.toast + k, x, len: 4 });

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

  // cup: 7, the Daydream Cup (js/cup.js): Pancake Peaks (its first race), Tick Tock Speedway, Splash Slide Park, Up the Beanstalk
  const T = { id: "pancake", theme: "pancake", song: "pancake", cup: 7, name: "Pancake Peaks", blurb: "Jump the butter, drive behind the syrup falls",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), jumps, gaps: true, TOP,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
