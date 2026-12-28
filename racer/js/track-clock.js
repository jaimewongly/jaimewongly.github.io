// Toot Toot Rally: Tick Tock Speedway (cup 7, the Daydream Cup's second race), THE OVAL: a short O raced 7 times,
// flat out. The road is the gold rim of a giant open pocket watch; two straights and two long drift bends, so the pack
// is always in sight and you keep catching the friends at the back (and lapping them: a friend a lap down moves over,
// js/game.js aiInput "lapped traffic"). T.laps = 7: the HUD reads "Lap 3/7", the final-lap lift comes on lap 7.
// The lap (about 13 s): the CROWN STRAIGHT (the winding crown is the start gantry), the TWELVE BEND round past the giant
// numerals, the BACK STRAIGHT under the sweeping minute hand (high over the road, a bridge you race under, never a
// gate that shuts), a little crest over the balance-wheel hump, the SIX BEND, and home past the open lid.
// THIS FILE IS THE ROAD-ONLY LAYOUT (recipe step 1): stand-in garden scenery. The builder adds js/scenery-clock.js, the
// tune and the setpieces, and switches theme/song to "clock".
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "rim",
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
  mark("crown");  road(0, 110, 0, 0, 0);        // THE CROWN STRAIGHT: the start (12 behind the line and 40 after, straight and flat)
  mark("twelve"); road(30, 120, 30, 3.5, 0);    // THE TWELVE BEND: a long right you can hold a drift all the way round
  mark("back");   road(0, 60, 0, 0, 0);         // THE BACK STRAIGHT, under the minute hand...
  mark("hump");   road(0, 40, 0, 0, 2); road(0, 40, 0, 0, -2);   // ...over the balance-wheel hump (a gentle crest)...
  road(0, 30, 0, 0, 0);
  mark("six");    road(30, 120, 30, 3.5, 0);    // THE SIX BEND
  mark("lid");    road(0, 90, 0, 0, 0);         // home past the open lid, standing up like a great gold wall
  const N = segs.length, LEN = N * SEG;
  const START = 14;
  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const Z = ["crown", "twelve", "back", "hump", "six", "lid"];
  Z.forEach((z, n) => range(at[z], n + 1 < Z.length ? at[Z[n + 1]] : N, (s) => { s.zone = z; }));

  // one parcel row a lap (7 a race, about the rate of 3 a lap on a 35 s lap), on the back straight; treasures in the bends
  const parcels = [];
  for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: at.back + 30, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.twelve + 50, 5, 0.6, 0.6); line(at.six + 50, 5, -0.55, -0.55);

  // ---------- the little map: walk the bends, then bend the walk shut (an O) ----------
  let total = 0; for (const s of segs) total += s.curve;
  const kk = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup: 7, the Daydream Cup (js/cup.js, once it has 4 tracks); preview: shown in Single Race only with ?track=clock
  const T = { id: "clock", theme: "garden", song: "race", cup: 7, preview: true, laps: 7, name: "Tick Tock Speedway", blurb: "Seven flat-out laps round a giant pocket watch",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect, stretch: at,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
