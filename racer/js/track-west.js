// Toot Toot Rally: Tumbleweed Gulch (the third track of the Sunny Cup): a little frontier town in a golden desert canyon.
// Built the same way as the other tracks (js/track.js, js/track-harbour.js): a long list of short road pieces with a
// bend and a height each. Every piece also knows its zone (town, desert, canyon or the gulch bridge), and the track
// has OBSTACLES instead of boost pads: tumbleweeds that roll across the road (different spots and timing every lap, so
// you change your line), and a hay-bale chicane on the ranch straight. A tumbleweed hit is a short goofy spin and a
// "Boing!"; a hay bale is a soft bounce and a "Fwump!". The friends try to dodge them too (and sometimes don't).
// And a level crossing out on the flats: once a lap, as you come down the long straight, the signals flash and ding and
// Choo-Choo Circuit's toy train (the engine and two carriages) rolls in along the rails and right across the road. It's
// never quite as long as the road is wide, so there's always a way by: in front of the engine, or round behind the last
// carriage. Hitting it is the same goofy tumbleweed spin (and you wait behind it till it's by); friends brake for it.
// The lap: main street (saloon, general store, the boot shop), out past the water tower, the open flats, an S through
// the red canyon, up to the gulch and over the wooden bridge, down round the big mesa, the ranch straight with its hay
// bales, the windmill-pump hairpin, under the railway trestle, and round home into town. The same toy train runs over
// the trestle too, late in the lap (timed so it's up there as you drive under), and the level crossing is early in the
// lap, so you see each one in its own spot and never both at once.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "desert", deck: false,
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
  mark("start");   road(0, 120, 0, 0, 0);          // main street: the saloon, the general store, the boot shop
  mark("town2");   road(30, 60, 30, 2.2, 0);       // an easy right out of town, past the water tower
  mark("flats");   road(20, 140, 20, 0, 4);        // the open flats: tumbleweed country, and the level crossing
  mark("canyon");  road(30, 46, 30, -3.4, 0);      // an S through the red canyon: left,
  road(30, 46, 30, 3.4, 0);                        //   and right
  mark("climb");   road(30, 80, 30, 0, 14);        // up to the rim of the gulch
  mark("bridge");  road(10, 130, 10, 0, 0);        // the wooden bridge over the gulch (the road sound changes)
  mark("down");    road(30, 60, 30, -2.0, -14);    // down off the rim, bending left
  mark("mesa");    road(60, 260, 60, 2.8, 6);      // the long right sweeper round the big mesa (a lovely long drift)
  mark("bales");   road(20, 140, 20, 0, -6);       // the ranch straight: the hay-bale chicane
  mark("ranch");   road(40, 70, 40, -4.6, 0);      // the windmill-pump hairpin, left
  mark("trestle"); road(20, 90, 20, 0, 0);         // under the railway trestle
  mark("home");    road(40, 80, 40, 2.6, 0);       // round home into town
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 50, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  range(at.start - 40, at.town2 + 20, (s) => { s.zone = "town"; });
  range(at.home + 120, N + 40, (s) => { s.zone = "town"; });
  range(at.canyon, at.climb + 30, (s) => { s.zone = "canyon"; });
  range(at.bridge, at.down, (s) => { s.zone = "bridge"; s.deck = true; s.wall = 1.2; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const CACTI = ["saguaro0", "saguaro1", "saguaro2", "barrel", "prickly"];
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (s.deck) { if (i % 6 === 0) { S(i, "brail", -1.3); S(i, "brail", 1.3); } continue; }
    for (const side of [-1, 1]) {
      if (s.zone === "canyon") {   // the canyon: red rock walls close by on both sides
        if (i % 6 === (side < 0 ? 0 : 3)) S(i, "cliff" + Math.floor(rnd() * 3), side * (2.75 + rnd() * 0.35));
        else if (rnd() < 0.18) S(i, rnd() < 0.5 ? "rocks" : CACTI[Math.floor(rnd() * 5)], side * (2.15 + rnd() * 0.15));
        continue;
      }
      if (s.zone === "town") continue;   // main street is placed by hand below
      // the open desert: cacti (some in flower), sage bushes, rocks; fence rails now and then; mesas far off
      const r = rnd();
      if (r < 0.2) S(i, CACTI[Math.floor(rnd() * 5)], side * (2.5 + rnd() * 3.2));
      else if (r < 0.32) S(i, "sage", side * (2.3 + rnd() * 3));
      else if (r < 0.37) S(i, "rocks", side * (2.8 + rnd() * 3));
      else if (r < 0.42) S(i, "wgcacti" + (i % 2), side * (3.6 + rnd() * 2.6));   // (Mr. Picky) cactus gardens in bloom
      if (rnd() < 0.05) S(i, "dflowers", side * (1.6 + rnd() * 0.3));
      if (i % 90 === side * 15 + 45) S(i, "mesa" + Math.floor(rnd() * 2), side * (8 + rnd() * 5));
    }
  }
  // fence rails along the ranch, the flats and the run home
  for (const [a, b] of [[at.flats + 10, at.flats + 150], [at.bales - 20, at.ranch + 40], [at.home - 10, at.home + 110]]) for (let i = a; i < b; i += 6) { S(i, "rail", -2.2); S(i, "rail", 2.2); }
  // bend signs on the outside of every proper bend
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !seg(i + 6).deck) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // main street: the saloon (swinging doors, a pair of boots on the porch), the general store, the boot shop (the big
  // boot sign), the post office and the sweet shop; hitching posts, barrels, bunting over the street, the town sign
  const town = (i0) => {
    S(i0 + 8, "front2", 3.25); S(i0 + 10, "saloon", -3.3);
    S(i0 + 26, "bootshop", 3.3); S(i0 + 30, "store", -3.3);
    S(i0 + 46, "front0", 3.25); S(i0 + 50, "front1", -3.25);
    S(i0 + 64, "front3", -3.25); S(i0 + 68, "front2", 3.25);
    for (let k = 0; k < 6; k++) S(i0 + 4 + k * 12, k % 2 ? "barrels" : "hitch", (k % 2 ? 1 : -1) * 1.75);
    [i0 + 18, i0 + 56].forEach((i, k) => S(i, "wbunt" + (k % 2), 0, { wide: true, ph: i * 0.37 }));
  };
  town(at.start - 4);
  town(at.home + 128);
  S(at.town2 + 30, "tower", 3.6);
  // the showstoppers (art pass): the town hall's clock tower at the end of main street (straight ahead as the road
  // bends away right), and the great red rock arch over the canyon road
  S(at.start + 128, "townhall", -3.1, { seg: at.start + 128 });
  S(at.canyon + 52, "rockarch", 0, { wide: true, seg: at.canyon + 52 });
  S(at.town2 + 8, "townsign", -2.3);
  S(at.home + 100, "townsign", 2.3);
  // the flats: a covered wagon, wagon wheels, a dust devil or two
  S(at.flats + 60, "wagon", -3.4); S(at.flats + 66, "wheel", -2.35);
  S(at.mesa + 200, "wagon", 3.6);
  for (const [i, x] of [[at.flats + 40, 5.5], [at.flats + 120, -6], [at.mesa + 90, -5.5], [at.mesa + 300, 6.5], [at.home + 40, -6]]) S(i, "devil", x, { ph: i * 0.7 });
  // far-off tumbleweeds rolling along on their own
  for (const [i, x] of [[at.flats + 20, -5], [at.flats + 100, 5], [at.down + 40, 5.5], [at.mesa + 150, -4.5], [at.bales + 60, 5.5], [at.trestle + 50, -5]]) S(i, "weedfar", x, { ph: i * 0.37 });
  // the big mesa inside the sweeper, and one more far out
  S(at.mesa + 120, "mesa1", 9.5); S(at.mesa + 260, "mesa0", 11); S(at.down + 30, "mesa0", -10);
  // the ranch: hay bales stacked by the fence, wagon wheels, the windmill pump at the hairpin, a water trough
  for (let k = 0; k < 6; k++) S(at.bales + 10 + k * 24, k % 2 ? "stack" : "wheel", (k % 2 ? -1 : 1) * (2.6 + (k % 3) * 0.3));
  S(at.ranch + 40, "pump", -3.4); S(at.ranch + 34, "hitch", -2.4);
  S(at.ranch + 90, "stack", 2.7);
  // the railway trestle right across the valley over the road, with the toy train chugging across it as you come up
  const TRESTLE = { seg: at.trestle + 50, z: (at.trestle + 50) * SEG + SEG / 2, on: false, armed: true, c: 0, dir: 1, tooted: false };
  S(at.trestle + 50, "trestle", 0, { wide: true, ph: 0, tr: TRESTLE });
  for (let i = TRESTLE.seg - 100; i < TRESTLE.seg; i++) { const ss = seg(i).sprites; for (let k = ss.length - 1; k >= 0; k--) if (/^mesa/.test(ss[k].kind)) ss.splice(k, 1); }   // no far mesa in front of its tunnel mesa or the station bluff
  // (Mr. Picky pass) two more hero pieces you drive under, the Big Boot, and a fuller midground all the way round
  const P = (i, kind, x) => S(i, kind, x, { seg: ((i % N) + N) % N, ph: i * 0.61 });
  P(at.bales + 6, "wgrodeo", 0);                                         // the RODEO GATE onto the ranch straight
  P(at.home + 108, "wgwelcome", 0);                                      // the giant horseshoe arch into town
  P(at.flats + 50, "wgboot", 5.2);                                       // the Big Boot boot store
  P(at.bales + 60, "wgstand", -4.9); P(at.bales + 130, "wgstand", 4.9);  // the rodeo grandstands behind the arena fence
  P(at.ranch + 75, "wgbarn", 4.6); P(at.mesa + 330, "wgbarn", -4.7);   // brown log stables (no red barns)
  P(at.ranch + 15, "wgranch", -4.6); P(at.town2 + 70, "wgranch", -4.4);
  P(at.flats + 95, "wgchapel", -4.4); P(at.home + 55, "wgchapel", -4.4);
  P(at.climb + 50, "wgmine", -3.6); P(at.climb + 105, "wgmine", 3.6);
  P(at.mesa + 110, "wgranch", -4.8); P(at.mesa + 200, "wgmine", -4.4); P(at.mesa + 270, "wgchapel", -4.6);   // the long sweeper
  for (const [i, x] of [[at.flats + 80, 4.8], [at.mesa + 60, -4.6], [at.mesa + 345, 4.6], [at.down + 50, 4.2], [at.home + 30, -4.2]]) S(i, "pump", x);
  for (const i0 of [at.start - 4, at.home + 128]) for (let k = 0; k < 6; k++) P(i0 + 10 + k * 12, "wglamp", (k % 2 ? -1 : 1) * 2.1);   // oil lanterns along main street
  for (let i = at.canyon + 8; i < at.climb + 20; i += 26) P(i, "wglamp", ((i / 26) | 0) % 2 ? -2.15 : 2.15);
  for (const i of [at.bridge - 8, at.down + 10]) { P(i, "wglamp", -1.75); P(i, "wglamp", 1.75); }
  for (let i = at.home + 10; i < at.home + 100; i += 22) P(i, "wglamp", 2.0);
  // the gulch bridge's entrance posts
  S(at.bridge - 2, "bpost", -1.45); S(at.bridge - 2, "bpost", 1.45);
  S(at.down + 2, "bpost", -1.45); S(at.down + 2, "bpost", 1.45);
  // the start arch
  S(START, "gantry", 0, { wide: true });
  // the level crossing on the flats straight: rails across the road, a crossbuck and flashing signal each side
  const XSEG = at.flats + 125;
  for (let i = XSEG - 5; i <= XSEG + 5; i++) seg(i).sprites.length = 0;   // a clear run for the rails out into the desert
  seg(XSEG).xrail = true;
  const XING = { seg: XSEG, z: XSEG * SEG + SEG / 2, on: false, armed: true, u: 0, dir: 1, flash: false, ding: 0, tooted: false, hits: new Set(), wait: new Map() };
  S(XSEG - 2, "xsig", -1.5, { xing: XING }); S(XSEG - 2, "xsig", 1.5, { xing: XING });

  // ---------- obstacles: rolling tumbleweeds and the hay-bale chicane ----------
  const PADS = [];   // no boost pads on this track
  // two bales, well apart and staggered, so there's always a clear line past each (Jaime: four was a wall to bounce along)
  const BALES = [[at.bales + 36, -0.5], [at.bales + 96, 0.5]];
  // the places a tumbleweed can cross: each pass, every site rolls a fresh plan (on or off, where, which way, how fast)
  const SITES = [[at.start + 50, 60], [at.flats + 5, 60], [at.flats + 70, 40], [at.climb + 20, 80], [at.mesa + 40, 90],
    [at.mesa + 170, 90], [at.mesa + 290, 70], [at.trestle + 5, 90], [at.home + 20, 100]].map(([a, span]) => ({ a, span }));
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;   // nearest signed distance round the loop
  const X0 = 3.7;   // where a tumbleweed rolls in from (road half-widths from the middle)
  const WEED_R = 0.3, BALE_R = 0.4;   // how close (sideways) counts as a hit: the object's half-width plus a kart's
  const WORDS = ["Boing!", "Boing!", "Boing!", "Boink!", "Fwump!"];
  const list = [];
  let passes = 0;
  function plan(site) {
    site.pass = (site.pass || 0) + 1;
    const p = [0.4, 0.5, 0.62, 0.62][Math.min(3, site.pass - 1)];   // a little busier lap by lap
    site.on = Math.random() < p;
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.85 + Math.random() * 0.7;          // road half-widths a second
    site.aim = Math.random() < 0.45 ? null : (Math.random() - 0.5) * 1.5;   // null: right across your line
    site.pair = Math.random() < 0.22;
    site.friend = Math.random() < 0.35;          // sometimes timed for the friend just ahead of you, so you see them dodge (or not)             // sometimes two together
    site.state = site.on ? "armed" : "spent";
  }
  function reset() {
    list.length = 0; passes = 0;
    TRESTLE.on = false; TRESTLE.armed = true;
    XING.on = false; XING.armed = true; XING.flash = false; XING.hits.clear(); XING.wait.clear();
    for (const [i, x] of BALES) list.push({ obst: true, kind: "bale", seg: i, z: i * SEG + SEG / 2, x, wob: 0, hits: new Set(), cool: new Map(), dodge: new Map() });
    for (const s of SITES) { s.pass = 0; s.near = false; plan(s); }
  }
  function spawn(site, x, v, delay) {
    if (list.filter((o) => o.kind === "weed").length >= 7) return;
    list.push({ obst: true, kind: "weed", z: site.z + (delay || 0), x, v, rot: Math.random() * 6, ph: Math.random() * 6, hop: 0, life: 0, hits: new Set(), dodge: new Map(), poof: 0, size: 0.9 + Math.random() * 0.25 });
  }
  // one step (1/60 s): roll the tumbleweeds, spawn new ones ahead of you, and check every kart against everything
  function step(dt, ctx) {
    const karts = ctx.karts, me = ctx.player;
    if (!me) return;
    for (const k of karts) if (k.baleGrace > 0) k.baleGrace -= dt;   // a moment after a bale bump, the next bale lets you be
    crossing(dt, ctx);
    overhead(dt, me);
    for (const s of SITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed") {
        // roll in so it crosses your line (or a spot near it) just as you get there (or the friend just ahead of you)
        let who = me;
        if (s.friend) for (const k of karts) { const gap = k.d - me.d; if (!k.isPlayer && gap > 600 && gap < 9000 && (who === me || gap < who.d - me.d)) who = k; }
        const wz = ((s.z - who.z) % LEN + LEN) % LEN;
        const v = s.v, aim = s.aim == null ? who.x : s.aim, tArr = (who === me ? dz : wz) / Math.max(4500, who.speed);
        const lead = (X0 + s.dir * aim) / v;
        if (dz < LEN / 2 && tArr <= lead) {
          const x = aim - s.dir * v * tArr;
          spawn(s, Math.abs(x) > X0 ? -s.dir * X0 : x, s.dir * v);
          if (s.pair) spawn(s, Math.abs(x) > X0 ? -s.dir * (X0 + 0.9) : x - s.dir * 0.9, s.dir * v, 700);
          s.state = "spent";
        }
      }
      // gone past the end of the site's stretch: plan the next lap's (always behind you now, so nothing pops up)
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; plan(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "xtrain") continue;   // the crossing train runs itself (crossing(), below)
      if (o.kind === "weed") {
        o.life += dt; o.x += o.v * dt; o.rot += o.v * dt * 4.2; o.ph += dt * (3 + Math.abs(o.v) * 2);
        if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 1.6);
        if (o.poof > 0) o.poof -= dt;
        if ((Math.abs(o.x) > X0 + 1.2 && Math.sign(o.x) === Math.sign(o.v)) || o.life > 12) { list.splice(i, 1); continue; }
      } else {
        if (o.wob > 0) o.wob = Math.max(0, o.wob - dt * 2.2);
        for (const [k, t] of o.cool) if (t - dt <= 0) { o.cool.delete(k); o.hits.delete(k); } else o.cool.set(k, t - dt);
      }
      for (const k of karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued())) continue;
        const dz = wrapZ(o.z - k.z);
        if (Math.abs(dz) > (o.kind === "weed" ? 230 : 170)) continue;
        const dx = k.x - o.x;
        if (o.kind === "weed") {
          if (Math.abs(dx) > WEED_R * o.size || o.hop > 0.6) continue;
          o.hits.add(k); o.hop = 1; o.poof = 0.45; o.v *= 0.8;
          ctx.hit(k, "weed");
          if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
        } else {
          if (Math.abs(dx) > BALE_R || k.baleGrace > 0) continue;
          o.hits.add(k); o.cool.set(k, 1.2); o.wob = 1; k.baleGrace = 1;
          const sd = dx >= 0 ? 1 : -1;   // a soft bump: mostly a slow-down, only a gentle nudge to the open side
          k.x = o.x + sd * (BALE_R + 0.02); k.bx = sd * 0.6; k.speed *= 0.7; k.bumpT = 0.4;
          k.word = { text: "Fwump!", t: 0 };
          ctx.bump(k);
        }
      }
    }
  }
  // ---------- the level crossing: the train, its signals, and who stops for it ----------
  // Positions across the road are in road half-widths, measured along the way the train is going (u; x = dir * u). The
  // train's front is at u, its tail at u - TRAIN; it's a touch shorter than the road is wide (hedge to hedge, 3.9).
  const PIECES = [1.4, 1.108, 1.108], GAP = 0.05, TRAIN = PIECES.reduce((a, b) => a + b) + GAP * (PIECES.length - 1);
  const XV = 2.3;          // its speed across (half-widths a second)
  const X_TRIG = 56000;    // the signals start when you're this far off (about five seconds at full speed)
  const XHIT = 250;        // how near the rails (along the road) counts as at the train
  function crossing(dt, ctx) {
    const X = XING, me = ctx.player, karts = ctx.karts, dz = ((X.z - me.z) % LEN + LEN) % LEN;
    if (X.armed && !X.on && dz < X_TRIG && dz > 3000) {
      // where the train's front will be when you get there (at today's speed): still out in the desert, its tail just
      // leaving your side of the road, or most of the way over (a squeeze round its tail by the verge). Never on the road
      // before the lights have flashed a good two seconds.
      X.armed = false; X.on = true; X.dir = Math.random() < 0.5 ? 1 : -1; X.tooted = false; X.hits.clear(); X.wait.clear();
      const r = Math.random(), fa = r < 0.35 ? -1.8 : r < 0.8 ? TRAIN + 0.4 : TRAIN - 0.9;
      X.u = Math.min(fa - XV * dz / Math.max(7000, me.speed), -1.3 - XV * 2.2);
      list.push(...PIECES.map((len, part) => ({ obst: true, kind: "xtrain", part, len, z: X.z, x: 0, dir: X.dir, off: PIECES.slice(0, part).reduce((a, b) => a + b + GAP, 0) + len / 2 })));
    }
    if (!X.armed && !X.on && dz > LEN / 2) X.armed = true;   // you're past it: it'll come again next lap
    if (!X.on) { X.flash = false; return; }
    X.u += XV * dt;
    for (const o of list) if (o.kind === "xtrain") o.x = X.dir * (X.u - o.off);
    X.flash = X.u - TRAIN < 1.4;   // the lights flash until its tail is off the road
    // ding-ding while the lights flash (louder as you get near), and a toot as it reaches the road
    const near = dz < LEN / 2 ? dz : dz - LEN;
    if (X.flash && near < 32000 && near > -6000) {
      X.ding -= dt;
      if (X.ding <= 0) { X.ding = 0.46; if (window.SND && SND.ding) SND.ding(Math.max(0.2, 1 - Math.abs(near) / 32000)); }
    }
    if (!X.tooted && X.u > -3.2 && Math.abs(near) < 30000) { X.tooted = true; if (window.SND && SND.horn) SND.horn(); }
    if (X.u - TRAIN > 5.5) {   // all the way over and out into the desert
      X.on = false; X.flash = false;
      for (let i = list.length - 1; i >= 0; i--) if (list[i].kind === "xtrain") list.splice(i, 1);
      return;
    }
    for (const k of karts) {
      const dk = wrapZ(X.z - k.z), ku = k.x * X.dir;
      // friends see it coming and brake to wait (most of the time, the sharper drivers more often)
      if (!k.isPlayer && dk > 200 && dk < 6500) {
        const uA = X.u + XV * (dk - XHIT) / Math.max(2500, k.speed);
        if (ku < uA + 0.4 && ku > uA - TRAIN - 0.4) {
          let ok = X.wait.get(k);
          if (ok == null) { ok = Math.random() < 0.6 + 0.4 * k.ai.skill; X.wait.set(k, ok); }
          if (ok) k.speed = Math.min(k.speed, Math.max(0, (dk - XHIT - 60) * 2.6));
        }
      }
      // at the rails and the train's there: a goofy spin the first time, and you wait behind it either way
      if (Math.abs(dk) > XHIT || ku > X.u + 0.12 || ku < X.u - TRAIN - 0.12 || (k.isPlayer && ctx.rescued())) continue;
      if (!X.hits.has(k) && !k.hit) {
        X.hits.add(k); ctx.hit(k, "weed");
        if (k.word) k.word.text = "Choo choo!";
      }
      const to = dk >= 0 ? XHIT + 10 : -(XHIT + 10), move = dk - to;   // back off the rails (or on past them)
      k.d += move; k.z = ((k.z + move) % LEN + LEN) % LEN;
      if (dk >= 0) k.speed = Math.min(k.speed, 0);
    }
  }
  // ---------- the trestle train (scenery only: it's up on the deck, never in your way) ----------
  // c: the middle of the train, in world units across from the road's centre line, along the way it's going. The line
  // runs right across the valley: the station bluff 12000 one side, the mesa's tunnel mouth 16000 the other
  // (js/scenery-west.js STATION_END, TRESTLE_END). The train sets off from inside the tunnel (or far along the bluff) before the trestle is in sight,
  // and its pace is trimmed as you come so its middle is over the road just before you drive under; then it rolls on
  // at its own pace, off the far side.
  const TV = 3000;          // its speed along the deck once it's over the road (world units a second)
  const T_FROM = 21000;     // where it sets off: past the tunnel mouth (16000 + 2300, plus its own half length)
  function overhead(dt, me) {
    const R = TRESTLE, dz = ((R.z - me.z) % LEN + LEN) % LEN;
    if (R.armed && !R.on && dz < 60000 && dz > 20000) {
      R.armed = false; R.on = true; R.tooted = false; R.dir = Math.random() < 0.5 ? 1 : -1; R.c = -T_FROM;
    }
    if (!R.armed && !R.on && dz > LEN / 2) R.armed = true;   // you're under and past it: next lap
    if (!R.on) return;
    if (!R.tooted && dz < 36000) { R.tooted = true; if (window.SND && SND.horn) SND.horn(); }   // the toot, as before
    // on its way to the road: as fast as it needs to be there when you are (within reason)
    const v = R.c < 0 && dz < LEN / 2 && dz > 6000 ? Math.max(1800, Math.min(5600, -R.c * Math.max(5000, me.speed) / (dz - 6000))) : TV;
    R.c += v * dt;
    if (R.c > 45000 || (dz > LEN / 2 && R.c > 0)) R.on = false;   // into the tunnel, or off along the bluff, and you're past
  }
  // a friend sees what's coming and steers round it (most of the time): returns their new target line
  function dodge(k, target) {
    for (const o of list) {
      if (o.kind === "xtrain") continue;   // friends brake for the train instead (crossing(), below)
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);   // gone by: next lap they roll the dice again
      if (dz < 150 || dz > 5200) continue;
      const tA = dz / Math.max(3000, k.speed);
      const ox = o.kind === "weed" ? o.x + o.v * tA : o.x, r = o.kind === "weed" ? 0.42 : 0.6;
      if (o.kind === "weed" && Math.abs(ox) > 1.3) continue;
      if (Math.abs(ox - target) > r) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < (o.kind === "bale" ? 0.8 + 0.2 * k.ai.skill : 0.28 + 0.55 * k.ai.skill); o.dodge.set(k, ok); }
      if (!ok) continue;
      // go round on the side with more room
      const side = o.kind === "bale" ? -Math.sign(o.x) : (ox > 0.35 ? -1 : ox < -0.35 ? 1 : (k.x <= ox ? -1 : 1));
      target = Math.max(-0.88, Math.min(0.88, ox + side * (r + 0.1)));
    }
    return target;
  }

  // item parcels and sweets (kept clear of the bales)
  const parcels = [];
  for (const i of [at.start + 112, at.climb + 60, at.mesa + 150]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 70, 5, 0.45, 0.45);
  line(at.town2 + 40, 5, -0.5, 0.5);
  line(at.flats + 92, 6, -0.55, -0.55);
  line(at.canyon + 90, 5, 0, 0);
  line(at.bridge + 50, 6, 0.4, -0.4);
  line(at.mesa + 60, 5, 0.65, 0.65);
  line(at.mesa + 320, 5, -0.4, 0.4);
  line(at.bales + 36, 4, 0.45, 0.45);    // the reward for the chicane's open side
  line(at.bales + 66, 4, -0.45, -0.45);
  line(at.home + 50, 5, 0.45, 0.45);

  // ---------- the little map ----------
  let total = 0; for (const s of segs) total += s.curve;
  const k = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * k; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "west", theme: "west", song: "west", name: "Tumbleweed Gulch", blurb: "Dodge the tumbleweeds",
    SEG, segs, N, LEN, START, parcels, sweets, pads: PADS, map, mapAspect, stretch: at,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } }, crossing: XING, trestle: TRESTLE,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
