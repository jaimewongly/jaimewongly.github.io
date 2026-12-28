// Toot Toot Rally: Up the Beanstalk (cup 7, the Daydream Cup's finale), THE JOURNEY: no laps. One run from the veggie
// patch at the bottom to a giant bean blossom at the very top, in three legs, each its own stretch of road:
//   LEG 1  THE VEGGIE PATCH   (morning, on the ground) pumpkin S, the pea-pod tunnel, cabbage chicane, the carrot rows,
//                             round the giant watering can (under its spout), the snail's hill, to the beanstalk's roots
//   LEG 2  THE BEANSTALK      (midday) through the root arch and UP: a spiral round the stalk, a leaf-platform bridge and
//                             a hop to the twin stalk, the second spiral the other way, up through the cloud layer
//   LEG 3  BLOSSOM TOP        (sunset, above the clouds) the pod bridge, the bean blossoms, THE TENDRIL CURL (the world
//                             rolls once round you, js/track-hamster.js's rollAt trick), the firefly bend, the last climb
//                             and the finish in the heart of the top blossom
// The race (js/game.js "how long a race is"): T.legs = [{ name, seg }] (the first at START), T.FINISH the finish line's
// piece. Past the finish a RUN-OUT (more than K.draw + 300 pieces) so the wrap back to the start is never in view before
// the results. The route does not close in height or on the map (the mini map is drawn open, start to finish).
// THIS FILE IS THE ROAD-ONLY LAYOUT (recipe step 1): stand-in garden scenery, no world yet. The builder adds
// js/scenery-beanstalk.js (one world, three leg kits under one bake: see the cup 7 plan's memory budget), the music and
// the setpieces, and switches theme/song to "beanstalk".
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  let leg = 0;
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "patch", leg,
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

  // ---------- LEG 1: THE VEGGIE PATCH ----------
  mark("start");    road(0, 90, 0, 0, 0);            // the start: garden gate gantry, the beanstalk towering far ahead
  mark("pumpkins"); road(40, 70, 40, 2.6, 0);        // PUMPKIN S: right round a giant pumpkin...
  road(40, 70, 40, -2.8, 3);                         //   ...and left, up a little
  mark("peas");     road(0, 150, 0, 0, 0);           // THE PEA-POD TUNNEL: open pods arch right over the road, peas the size of karts
  mark("cabbage");  road(30, 40, 30, -3.4, 0);       // CABBAGE CHICANE
  road(30, 40, 30, 3.4, -3);
  mark("carrots");  road(0, 130, 0, 0, 0);           // THE CARROT ROWS: a fast straight between giant carrot tops
  mark("can");      road(40, 90, 40, 4.2, 0);        // round THE WATERING CAN, a rainbow in its spray as you go under the spout
  mark("snail");    road(40, 110, 40, 0, 7);         // up the snail's hill (a giant garden snail on the verge, a friendly face)
  road(40, 110, 40, 0, -7);
  mark("compost");  road(40, 70, 40, -3.8, 0);       // left past the flower pots
  mark("pots");     road(40, 140, 40, 2.4, 0);       // THE GREENHOUSE SWEEP: a long right drift through a glasshouse of seedlings
  road(30, 40, 30, -3.0, 0);
  mark("rootrun");  road(40, 80, 40, 2.2, 0);        // the run to the roots: the stalk fills the sky
  road(0, 120, 0, 0, 0);
  // ---------- LEG 2: THE BEANSTALK ----------
  leg = 1;
  mark("stalk");    road(0, 50, 0, 0, 0);            // LEG 2 gate: through the root arch
  mark("spiral1");  road(30, 480, 30, 4.0, 42);      // THE GREAT SPIRAL: up and round the stalk (7,200 up), the patch shrinking below
  mark("leaf1");    road(0, 90, 0, 0, 0);            // out along a giant leaf (a platform: s.deck)
  const LIP = segs.length - 1;                       //   ...and off its tip: the hop to the twin stalk's leaf
  mark("gap");      for (let k = 0; k < 8; k++) add(0, lastY());   // the gap between the leaves (flat: the twin leaf is level)
  mark("leaf2");    road(0, 70, 0, 0, 0);
  mark("spiral2");  road(30, 440, 30, -4.0, 38);     // THE TWIN SPIRAL: the other way round
  mark("tendril");  road(40, 120, 40, 2.6, 6);       // along a tendril, still climbing
  road(40, 100, 40, -3.0, 4);
  mark("clouds");   road(0, 170, 0, 0, 10);          // UP THROUGH THE CLOUDS: a soft white veil (never a white-out), then sky
  // ---------- LEG 3: BLOSSOM TOP ----------
  leg = 2;
  mark("top");      road(0, 60, 0, 0, 0);            // LEG 3 gate: burst out above the clouds into the sunset
  mark("pods");     road(40, 90, 40, -3.0, 0);       // round onto THE POD BRIDGE: a long open bean pod slung between leaves
  road(0, 150, 0, 0, -3);
  mark("blooms");   road(40, 100, 40, 3.6, 4);       // the bean blossoms: giant flowers open as you pass
  mark("curl");     road(0, 40, 0, 0, 0);            // THE TENDRIL CURL: the world rolls once right round you (dead straight and flat)
  mark("roll");     road(0, 200, 0, 0, 0);
  mark("rollEnd");  road(0, 40, 0, 0, 0);
  mark("flies");    road(40, 120, 40, 2.8, 0);       // the firefly bend (fireflies everywhere at dusk: Jaime loves them)
  mark("petals");   road(30, 50, 30, -3.2, -2); road(30, 50, 30, 3.2, 0);   // PETAL SLALOM: left and right between fallen petals
  mark("dash");     road(40, 100, 40, -2.4, 8);      // the last climb, the top blossom ahead
  road(0, 120, 0, 0, 0);
  mark("finish");   road(0, 40, 0, 0, 0);            // the finish line in the heart of the top blossom
  const FINISH = at.finish + 20;
  mark("runout");   road(0, 560, 0, 0, 0);           // RUN-OUT: the blossom's petals and the sky (only seen after the finish)
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  const Z = ["start", "pumpkins", "peas", "cabbage", "carrots", "can", "snail", "compost", "pots", "rootrun", "stalk", "spiral1", "leaf1", "gap", "leaf2",
    "spiral2", "tendril", "clouds", "top", "pods", "blooms", "curl", "roll", "rollEnd", "flies", "petals", "dash", "finish", "runout"];
  Z.forEach((z, n) => zone(at[z], n + 1 < Z.length ? at[Z[n + 1]] : N, z));
  range(at.gap, at.leaf2, (s) => { s.gap = true; });
  range(at.leaf1, at.gap, (s) => { s.deck = true; s.wall = 1.5; });
  range(at.leaf2, at.leaf2 + 70, (s) => { s.deck = true; s.wall = 1.5; });
  range(at.pods + 170, at.pods + 320, (s) => { s.deck = true; s.wall = 1.45; });

  // ---------- jumps, parcels, treasures ----------
  const jumps = [{ seg: LIP, power: 1300, big: true }];
  const parcels = [];
  const row = (i) => { for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 }); };
  [at.start + 70, at.carrots + 40, at.snail + 200, at.stalk + 20, at.leaf1 + 30, at.tendril + 80, at.top + 20, at.blooms + 120, at.dash + 220].forEach(row);
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.peas + 40, 6, 0.5, -0.5); line(at.can + 60, 6, 0.6, 0.6); line(at.compost + 40, 5, -0.5, -0.5);
  line(at.spiral1 + 120, 6, 0.6, 0.6); line(at.leaf2 + 20, 5, 0, 0); line(at.spiral2 + 200, 6, -0.6, -0.6);
  line(at.pods + 200, 6, -0.4, 0.4); line(at.roll + 60, 6, 0, 0); line(at.flies + 60, 5, 0.55, 0.55);

  // ---------- the little map: an open route, walked at a natural scale (no bending it shut) ----------
  // 0.006 rad per unit of bend per piece is about what the closed laps use (the garden: 2 pi over its bends)
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * 0.006; x += Math.sin(a); y -= Math.cos(a); }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (let i = START; i <= FINISH; i++) { const p = pts[i]; mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const cl = (v) => Math.max(0, Math.min(1, v));
  const map = pts.map((p) => [cl((p[0] - mnx) / (mxx - mnx)), cl((p[1] - mny) / (mxy - mny))]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // the curl: 0 to 360 degrees over its 200 pieces plus 40 either side, a smootherstep, by distance (as Hamster Hideaway)
  function rollAt(z) {
    const q = (((z / SEG) % N) + N) % N, a0 = at.roll - 40, a1 = at.rollEnd + 40;
    if (q < a0 || q >= a1) return 0;
    const u = (q - a0) / (a1 - a0);
    return Math.PI * 2 * u * u * u * (u * (u * 6 - 15) + 10);
  }

  const legs = [{ name: "The Veggie Patch", seg: START }, { name: "The Beanstalk", seg: at.stalk }, { name: "Blossom Top", seg: at.top }];
  // cup: 7, the Daydream Cup (js/cup.js, once it has 4 tracks); preview: shown in Single Race only with ?track=beanstalk
  const T = { id: "beanstalk", theme: "garden", song: "race", cup: 7, preview: true, name: "Up the Beanstalk", blurb: "One climb, three legs, all the way up",
    SEG, segs, N, LEN, START, FINISH, legs, parcels, sweets, pads: [], jumps, map, mapAspect, stretch: at, LIP, rollAt,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
