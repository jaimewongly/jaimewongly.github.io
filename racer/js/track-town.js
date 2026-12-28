// Toot Toot Rally: Around the Town (update 2), a lap of the arcade's own town, every building the town's own drawing
// at one shared scale (js/scenery-town.js draws it, following the town's season and time of day).
// Same build as js/track.js: road(enter, hold, leave, curve, hill), the zones in `at`.
// The lap (clockwise, as on the town map): the Speedway's grandstand straight (start and finish), the lighthouse bend
// on the shore, the level crossing (the toy train crosses on cue, lights and bell first: Tumbleweed Gulch's crossing),
// cottage lane, the Book Nook corner, the fairground S, a lap of the Town Square round the clock tower, up Castle Avenue
// to the round moat, over the plank drawbridge, through the castle gate, across the courtyard, out the back gate and
// over the back bridge, right along the windmill ridge, down the east hill, the bakery S, under the railway bridge by
// the station (the train rumbles over the top as you come), right onto the seafront, and the promenade home.
// Not in a cup yet (update 2's new cup is assembled later): reachable with racer/index.html?track=town only.
(() => {
  "use strict";
  const SEG = 200, segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) { const n = segs.length; segs.push({ i: n, curve, sprites: [], cars: [], p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } }); }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  const at = {}, mark = (n) => { at[n] = segs.length; };
  mark("start");   road(0, 100, 0, 0, 0);          // the Speedway's grandstand straight, west along the shore
  mark("light");   road(40, 50, 40, 3.4, 0);       // the lighthouse bend: right, round the town's west end
  mark("cross");   road(0, 80, 0, 0, 0);           // north to the level crossing
  mark("cottage"); road(30, 60, 30, -1.6, 3);      // cottage lane, a gentle rise
  mark("book");    road(35, 40, 35, 4.2, 0);       // the Book Nook corner: right, east into town
  mark("fair");    road(25, 30, 25, -2.2, 0); road(25, 30, 25, 2.2, 0);   // the fairground S
  mark("square");  road(30, 20, 30, -3.0, 0); road(40, 50, 40, 5.0, 0); road(25, 0, 25, -3.0, 0);   // round the clock tower
  mark("avenue");  road(0, 100, 0, 0, 8);          // Castle Avenue, up the hill
  mark("castle");  road(0, 100, 0, 0, 0);          // the moat, the drawbridge, the gate and the courtyard (flat: water lies flat)
  mark("ridge");   road(40, 70, 40, 4.4, 0);       // right along the ridge, round the windmill
  mark("down");    road(40, 40, 40, 3.6, -11);     // right again and down the east hill
  mark("bakery");  road(20, 30, 20, -2.2, 0); road(20, 30, 20, 2.2, 0);   // the bakery S
  mark("rail");    road(0, 100, 0, 0, 0);          // past the station, under the railway bridge
  mark("beach");   road(40, 40, 40, 3.6, 0);       // right, down onto the seafront
  mark("prom");    road(20, 220, 20, -0.5, 0);     // the promenade: the museum, the pier, boats in the harbour
  const fixY = lastY(); mark("home"); road(0, 40, 0, 0, -fixY / SEG);
  const N = segs.length, LEN = N * SEG, START = 14;
  const seg = (i) => segs[((i % N) + N) % N];
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x, seg: ((i % N) + N) % N }, o || {})); return s; };
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const inR = (i, a, b) => i >= a && i < b;

  // ---------- the zones the ground follows (js/scenery-town.js segment) ----------
  // sea: on the left from the seafront, along the promenade and the start straight, round the lighthouse bend (s.sea =
  // where the water starts, in road half-widths, eased in and out so the shore never jumps)
  const lerp = (a, b, p) => a + (b - a) * p, ss = (v) => v * v * (3 - 2 * v), clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const SEA = [at.beach + 50, at.cross + 10], seaAt = (i) => {
    const a = SEA[0], b = SEA[1] + N, j = i < a ? i + N : i; if (j > b) return 0;
    const want = j < at.prom ? 3.4 : j < N ? 3.2 : j - N < at.light ? 3.6 : 3.0;   // the beach, the promenade, the start straight, the bend
    if (j - a < 40) return lerp(26, want, ss(clamp01((j - a) / 40)));
    if (b - j < 40) return lerp(26, want, ss(clamp01((b - j) / 40)));
    return want;
  };
  for (let i = 0; i < N; i++) { const w = seaAt(i); if (w) segs[i].sea = w; }
  for (let i = at.square; i < at.avenue; i++) segs[i].zone = "square";        // the Town Square's paving
  for (let i = at.avenue; i < at.castle + 30; i++) segs[i].zone = "avenue";   // the avenue's cream paths
  for (let i = at.prom; i < N; i++) segs[i].zone = "prom";                    // the promenade's pavement
  for (let i = 0; i < at.light; i++) segs[i].zone = "prom";

  // ---------- the castle: a round moat (an oval on the ground), two plank bridges, the gate, the courtyard ----------
  // Sizes in world units round the castle's middle (CC): the moat's inner and outer edges across (A1, A2) and along
  // the road (B1, B2). The gate stands 8 pieces before the middle, the back gate 9 after.
  const CC = at.castle + 50, MOAT = { cc: CC, A1: 4900, A2: 7800, B1: 2200, B2: 4400 };
  const GATE = CC - 8, BACK = CC + 9;
  for (let i = CC - 25; i <= CC + 25; i++) segs[i].moat = (i - CC) * SEG;     // where the near end of the piece is, from the middle
  const deckF = [CC - 23, CC - 10], deckB = [CC + 10, CC + 23];
  for (const [a, b] of [deckF, deckB]) for (let i = a; i < b; i++) { segs[i].deck = true; segs[i].bridge = i < CC ? 1 : 2; segs[i].wall = 1.06; }
  for (let i = GATE - 1; i <= GATE + 1; i++) segs[i].wall = 1.12;              // through the arch
  for (let i = BACK - 1; i <= BACK + 1; i++) segs[i].wall = 1.12;
  segs[GATE].gate = 1; segs[BACK].gate = 2;

  // ---------- the town's trees and bushes all round (varied: kind, size, spacing) ----------
  const TREES = ["twoak0", "twoak1", "twapple", "twpine", "twbirch", "twpine1", "twpoplar"];
  for (let i = 0; i < N; i += 3) for (const sd of [-1, 1]) {
    const s = segs[i];
    if (sd < 0 && s.sea) continue;                        // the shore side: sand and sea
    if (rnd() < 0.22) S(i + Math.floor(rnd() * 3), TREES[Math.floor(rnd() * TREES.length)], sd * (2.3 + rnd() * 2.4), { sc: 0.85 + rnd() * 0.35 });
    if (rnd() < 0.24) S(i + 1, rnd() < 0.5 ? "twshrub" : TREES[Math.floor(rnd() * TREES.length)], sd * (5.2 + rnd() * 4), { sc: 0.9 + rnd() * 0.3 });
    if (rnd() < 0.16) S(i + 2, "twfl", sd * (1.55 + rnd() * 0.5), { v: Math.floor(rnd() * 8) });
  }
  const isTree = (k) => /^tw(oak|apple|pine|birch|poplar|shrub|fl)/.test(k);   // (what gives way to the town)
  const clear = (a, b, side, far) => { for (let i = a; i < b; i++) seg(i).sprites = seg(i).sprites.filter((sp) => !(isTree(sp.kind) && (side === 0 || Math.sign(sp.x) === side) && (far == null || Math.abs(sp.x) < far))); };
  // the landmarks (one of each, all at the town's one scale); a little room cleared round each
  const LM = [];
  const L = (i, kind, x, o) => { LM.push([i, Math.sign(x)]); clear(i - 60, i + 10, Math.sign(x), Math.abs(x) + 6); return S(i, kind, x, o); };   // a clear view of it on the way up
  L(at.start + 52, "twspeed", 5.3);
  L(at.light + 62, "twlight", -3.8);
  L(at.cottage + 62, "twcottage", 5.8);
  L(at.book + 46, "twbook", -5.0);
  L(at.fair + 70, "twfair", 7.0);
  L(at.square + 128, "twclock", 3.6);
  L(at.bakery + 44, "twbakery", 5.2);
  L(at.rail + 24, "twstation", 5.6);
  L(at.prom + 70, "twmuseum", 5.8);
  L(GATE + 10, "twobs", -7.4);
  L(at.ridge + 52, "twmill", 6.8);
  // the castle: nothing grows in the moat or the courtyard
  for (let i = CC - 30; i <= CC + 30; i++) seg(i).sprites = seg(i).sprites.filter((sp) => !isTree(sp.kind) || Math.abs(sp.x) > (MOAT.A2 + 2600) / 1300);
  S(GATE, "twgate", 0, { wide: true });
  S(BACK, "twback", 0, { wide: true });
  // the courtyard walls, one stone run each side from the gate's towers to the back gate's turrets
  for (let i = GATE + 1; i < BACK; i += 2) { const f = (i - GATE) / (BACK - GATE), x = lerp(2.69, 2.48, f); S(i, "twcwall", -x); S(i, "twcwall", x); }
  // the drawbridge's chain posts at its outer end (the chains run up to the gate), the back bridge's posts
  S(deckF[0], "twchain", -1.1); S(deckF[0], "twchain", 1.1);
  S(deckB[1] - 1, "twbpost", -1.1); S(deckB[1] - 1, "twbpost", 1.1);
  // Castle Avenue's lamp posts (staggered), and lamps round the square
  for (let i = at.avenue + 10; i < CC - 26; i += 12) { S(i, "twlamp", -1.45, i + 12 < CC - 26 ? { bun: i + 12 } : null); S(i + 6, "twlamp", 1.45, i + 18 < CC - 26 ? { bun: i + 18 } : null); }
  for (let i = at.square + 20; i < at.avenue - 10; i += 13) { S(i, "twlamp", -1.45, i + 13 < at.avenue - 10 ? { bun: i + 13 } : null); S(i + 6, "twlamp", 1.45, i + 19 < at.avenue - 10 ? { bun: i + 19 } : null); }
  // the promenade: a railing by the sand (fence kit, along the road), lamps and benches, the pier, boats on the water
  for (let i = at.prom + 4; i < at.home + 30; i += 2) S(i, "twrailing", -1.62);
  for (let i = at.prom + 16; i < at.home; i += 15) S(i, "twlamp", -1.4, i + 15 < at.home ? { bun: i + 15 } : null);
  for (const i of [at.prom + 40, at.prom + 110, at.prom + 190]) S(i, "twbench", 1.7);
  const PIER = [at.prom + 140, at.prom + 148];
  for (let i = PIER[0]; i < PIER[1]; i++) segs[i].pier = 1;
  for (const [i, x] of [[at.prom + 30, -7.2], [at.prom + 96, -10.5], [at.prom + 176, -6.6], [at.prom + 226, -12], [at.start + 40, -8.4], [at.light + 20, -9.5]]) S(i, "twboat", x, { ph: i * 0.37 });

  // ---------- the town's streets: rows of its cottages and shops, picket fences and gardens, mailboxes ----------
  // (the town's own drawings, every version it has: js/scenery-town.js twh0...; the trees give way to them here)
  const HOUSES = 12, near = (i, sd) => LM.some(([j, d]) => d === sd && i > j - 34 && i < j + 14);
  const STREETS = [[at.light + 10, at.cross - 8, 1], [at.cross + 54, at.book - 6, 1], [at.cross + 54, at.fair - 10, -1], [at.book + 4, at.fair, 1],
    [at.square - 6, at.avenue - 6, 1, 1], [at.square - 6, at.avenue - 6, -1, 1], [at.down + 10, at.rail - 20, -1], [at.down + 20, at.rail - 10, 1],
    [at.prom + 4, at.home + 20, 1], [at.fair - 4, at.square - 10, -1], [at.ridge + 70, at.ridge + 146, -1], [at.rail + 34, at.beach - 4, -1], [at.rail + 44, at.beach + 30, 1], [at.avenue + 4, CC - 32, 1], [at.avenue + 4, CC - 32, -1], [at.start + 66, at.light + 8, 1], [at.home + 18, at.home + 40, 1]];
  let hv = 0;
  LM.push([at.rail + 56, 1], [at.rail + 56, -1], [at.cross + 44, 1], [at.cross + 44, -1]);   // (the railway bridge and the crossing stay clear too)
  for (const [a0, b0, sd, square] of STREETS) {
    clear(a0, b0, sd, 7.5);
    for (let i = a0 + 4; i < b0 - 4; i += 13 + Math.floor(rnd() * 3)) {
      if (near(i, sd)) continue;
      const x = sd * (3.35 + rnd() * 0.3);
      S(i, "twh" + (hv++ % HOUSES), x);
      if (!square) S(i - 3, "twmail", sd * 1.72);
      if (rnd() < 0.7) S(i - 5, "twfl", sd * 2.25, { v: Math.floor(rnd() * 8), sc: 0.9 });
      if (!square) for (let k = i - 7; k <= i + 5; k += 2) if (k !== i - 3) S(k, "twpicket", sd * 2.02);   // the garden fence, a gap at the gate
    }
  }
  // the square's market: stalls under awnings, crates of fruit (the town's colours)
  for (let i = at.square + 26, n = 0; i < at.square + 100; i += 9, n++) S(i, "twstall" + (n % 3), (n % 2 ? 1 : -1) * 2.0);
  // the beach: picnic blankets on the sand, a basket on each
  for (let i = at.beach + 8, n = 0; i < at.prom - 4; i += 9, n++) S(i, "twblanket" + (n % 3), -(1.9 + (n % 2) * 0.8));
  for (let i = at.beach + 20; i < at.prom; i += 40) S(i, "twstall" + (i % 3), -2.3);   // a snack stall on the sand
  // the ridge: hedges along the lane up past the windmill (hedge kit, along the road)
  for (const sd of [-1, 1]) { clear(at.ridge + 4, at.ridge + 140, sd, 3.2); for (let i = at.ridge + 4; i < at.ridge + 140; i += 2) S(i, "twhedge", sd * 2.15); }
  // the courtyard's well
  S(CC - 1, "twwell", -1.75);

  // ---------- the level crossing: the town railway's rails across the road, a signal each side ----------
  const XSEG = at.cross + 44;
  for (let i = XSEG - 6; i <= XSEG + 6; i++) seg(i).sprites = seg(i).sprites.filter((sp) => Math.abs(sp.x) > 7);
  seg(XSEG).xrail = true;
  const XING = { seg: XSEG, z: XSEG * SEG + SEG / 2, on: false, armed: true, u: 0, dir: 1, flash: false, ding: 0, tooted: false, hits: new Set(), wait: new Map() };
  S(XSEG - 2, "twxsig", -1.5, { xing: XING }); S(XSEG - 2, "twxsig", 1.5, { xing: XING });
  // the railway bridge by the station (wide: you drive under it); the train runs over it (overhead(), below)
  const RSEG = at.rail + 56;
  for (let i = RSEG - 4; i <= RSEG + 4; i++) { seg(i).sprites = seg(i).sprites.filter((sp) => Math.abs(sp.x) > 8); }
  for (let i = RSEG - 1; i <= RSEG + 1; i++) segs[i].wall = 1.35;
  const RB = { seg: RSEG, z: RSEG * SEG + SEG / 2, on: false, armed: true, c: -30000, dir: 1, tooted: false };
  S(RSEG, "twrail", 0, { wide: true, rb: RB });
  S(START, "gantry", 0, { wide: true });

  // ---------- the crossing train and the bridge train (Tumbleweed Gulch's way: the same timing, the same fairness) ----------
  const list = [], passes = 0;
  const wrapZ = (dz) => { dz = ((dz % LEN) + LEN) % LEN; return dz > LEN / 2 ? dz - LEN : dz; };
  function reset() { list.length = 0; XING.on = false; XING.armed = true; XING.flash = false; RB.on = false; RB.armed = true; }
  function step(dt, ctx) { if (!ctx.player) return; crossing(dt, ctx); overhead(dt, ctx.player); }
  // Positions across the road are in road half-widths, measured along the way the train is going (u; x = dir * u). The
  // train's front is at u, its tail at u - TRAIN; it's a touch shorter than the road is wide (hedge to hedge, 3.9).
  const PIECES = [1.4, 1.108, 1.108], GAP = 0.05, TRAIN = PIECES.reduce((a, b) => a + b) + GAP * (PIECES.length - 1);
  const XV = 2.3, X_TRIG = 56000, XHIT = 250;
  function crossing(dt, ctx) {
    const X = XING, me = ctx.player, karts = ctx.karts, dz = ((X.z - me.z) % LEN + LEN) % LEN;
    if (X.armed && !X.on && dz < X_TRIG && dz > 3000) {
      // never on the road before the lights have flashed a good two seconds (west's crossing)
      X.armed = false; X.on = true; X.dir = Math.random() < 0.5 ? 1 : -1; X.tooted = false; X.hits.clear(); X.wait.clear();
      const fa = Math.random() < 0.5 ? -2.4 : TRAIN + 0.9;   // timed to be just gone, or just coming (on a town road, never timed to meet you head on)
      X.u = Math.min(fa - XV * dz / Math.max(7000, me.speed), -1.3 - XV * 2.2);
      list.push(...PIECES.map((len, part) => ({ obst: true, kind: "xtrain", part, len, z: X.z, x: 0, dir: X.dir, off: PIECES.slice(0, part).reduce((a, b) => a + b + GAP, 0) + len / 2 })));
    }
    if (!X.armed && !X.on && dz > LEN / 2) X.armed = true;
    if (!X.on) { X.flash = false; return; }
    X.u += XV * dt;
    for (const o of list) if (o.kind === "xtrain") o.x = X.dir * (X.u - o.off);
    X.flash = X.u - TRAIN < 1.4;
    const near = dz < LEN / 2 ? dz : dz - LEN;
    if (X.flash && near < 32000 && near > -6000) {
      X.ding -= dt;
      if (X.ding <= 0) { X.ding = 0.46; if (window.SND && SND.ding) SND.ding(Math.max(0.2, 1 - Math.abs(near) / 32000)); }
    }
    if (!X.tooted && X.u > -3.2 && Math.abs(near) < 30000) { X.tooted = true; if (window.SND && SND.horn) SND.horn(); }
    if (X.u - TRAIN > 5.5) {
      X.on = false; X.flash = false;
      for (let i = list.length - 1; i >= 0; i--) if (list[i].kind === "xtrain") list.splice(i, 1);
      return;
    }
    for (const k of karts) {
      const dk = wrapZ(X.z - k.z), ku = k.x * X.dir;
      if (!k.isPlayer && dk > 200 && dk < 6500) {
        const uA = X.u + XV * (dk - XHIT) / Math.max(2500, k.speed);
        if (ku < uA + 0.4 && ku > uA - TRAIN - 0.4) {
          let ok = X.wait.get(k);
          if (ok == null) { ok = Math.random() < 0.6 + 0.4 * k.ai.skill; X.wait.set(k, ok); }
          if (ok) k.speed = Math.min(k.speed, Math.max(0, (dk - XHIT - 60) * 2.6));
        }
      }
      if (Math.abs(dk) > XHIT || ku > X.u + 0.12 || ku < X.u - TRAIN - 0.12 || (k.isPlayer && ctx.rescued())) continue;
      if (!X.hits.has(k) && !k.hit) { X.hits.add(k); ctx.hit(k, "weed"); if (k.word) k.word.text = "Choo choo!"; }
      const to = dk >= 0 ? XHIT + 10 : -(XHIT + 10), move = dk - to;
      k.d += move; k.z = ((k.z + move) % LEN + LEN) % LEN;
      if (dk >= 0) k.speed = Math.min(k.speed, 0);
    }
  }
  // the bridge train (scenery only: up on the bridge, never in your way). c: the train's middle, world units across from
  // the road's middle, along the way it's going; it sets off far along the embankment and is timed to be over the road
  // just before you drive under, then rolls on at its own pace. Always forwards.
  const TV = 3000, T_FROM = 26000;
  function overhead(dt, me) {
    const R = RB, dz = ((R.z - me.z) % LEN + LEN) % LEN;
    if (R.armed && !R.on && dz < 60000 && dz > 20000) { R.armed = false; R.on = true; R.tooted = false; R.dir = Math.random() < 0.5 ? 1 : -1; R.c = -T_FROM; }
    if (!R.armed && !R.on && dz > LEN / 2) R.armed = true;
    if (!R.on) return;
    if (!R.tooted && dz < 36000) { R.tooted = true; if (window.SND && SND.horn) SND.horn(); }
    const v = R.c < 0 && dz < LEN / 2 && dz > 6000 ? Math.max(1800, Math.min(5600, -R.c * Math.max(5000, me.speed) / (dz - 6000))) : TV;
    R.c += v * dt;
    if (R.c > 45000 || (dz > LEN / 2 && R.c > 0)) R.on = false;
  }
  function dodge(k, target) { return target; }   // friends brake for the train instead (crossing())

  // ---------- item parcels (4 rows) and treasures ----------
  const parcels = [];
  for (const i of [at.start + 62, at.cottage + 30, at.castle + 14, at.prom + 120]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.fair + 14, 5, 0.6, -0.6); line(at.square + 80, 5, 0.5, 0.5); line(at.avenue + 40, 6, -0.5, 0.4);
  line(at.bakery + 22, 5, 0.5, -0.5); line(at.prom + 30, 5, -0.45, -0.45); line(at.book + 30, 5, -0.5, -0.5);

  // ---------- the little map ----------
  let total = 0; for (const s of segs) total += s.curve;
  const k = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * k; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y; for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);

  // cup: -1 = in no cup yet (cup.js puts a track with no cup in the Sunny Cup); preview: left out of the Single Race
  // list unless the page was opened with ?track=town (js/game.js openTracks)
  const T = { id: "town", theme: "town", song: "town", cup: -1, preview: true, name: "Around the Town", blurb: "Through the castle gate",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect: (mxx - mnx) / (mxy - mny), stretch: at, moat: MOAT, gate: GATE, back: BACK,
    deckF, deckB, pier: PIER, crossing: XING, railBridge: RB,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
