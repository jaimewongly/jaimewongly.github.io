// Toot Toot Rally: Tick Tock Speedway (cup 7, the Daydream Cup's second race), THE OVAL: a short O raced 7 times,
// flat out. The road is the gold rim of a giant open pocket watch lying on a watchmaker's bench at golden hour; two
// straights and two long drift bends, so the pack is always in sight and you keep catching the friends at the back (and
// lapping them: a friend a lap down moves over, js/game.js aiInput "lapped traffic"). T.laps = 7: the HUD reads
// "Lap 3/7", the final-lap lift comes on lap 7.
// The lap (about 12.5 s): through the watch's BOW (the ring you hang it by, the start arch) by the knurled crown, its
// gold chain lying out across the bench; the TWELVE BEND past the giant desk lamp and the tool caddy; the BACK STRAIGHT;
// over the BALANCE BRIDGE (a gentle hump where the dial is cut away: the movement's wheels turn and the balance wheel
// swings below you); the SIX BEND; and home past the OPEN LID, a great engraved gold disc standing up like a wall.
// The dial (the infield, on your right all lap) has a Roman numeral at every hour, and the watch tells the REAL time:
// the hour hand lies over the dial, the long minute hand reaches right out over the rim like a bridge you race under
// (wherever the minute is), and the red second hand sweeps round once a minute, so you overtake it every lap.
// The dial's twelve is the start line (T.dial: a road piece's place round the dial, 0..1, clockwise like the hands).
// The world: js/scenery-clock.js (TICKTOCK). The tune: js/music-clock.js.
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
  const T_LID = {};
  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const Z = ["crown", "twelve", "back", "hump", "six", "lid"];
  Z.forEach((z, n) => range(at[z], n + 1 < Z.length ? at[Z[n + 1]] : N, (s) => { s.zone = z; }));

  range(at.lid, N, (s) => { s.wall = 1.9; });   // the open lid stands just past the case edge on your left

  // ---------- the dial: a road piece's place round the watch face (0 = twelve, at the start line; clockwise) ----------
  const dial = (i) => (((i - START) % N) + N) % N / N;
  const hourSeg = (h) => Math.round(START + h * N / 12) % N;

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = segs[((i % N) + N) % N]; s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 29; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // the hands: a marker on every piece (the world draws whichever hand is over that piece, where the real time puts it)
  for (let i = 0; i < N; i++) S(i, "tt_hands", 0, { wide: true });
  // the open lid: a strip of it on every piece of the home straight, its hinge halfway along
  T_LID.a = at.lid; T_LID.b = N; T_LID.hinge = at.lid + 45; T_LID.x = -2.3;
  for (let i = at.lid; i < N; i++) S(i, "tt_lid", T_LID.x, { wide: true });
  for (const k of [-36, 0, 36]) S(T_LID.hinge + k, "tt_hinge", -2.2);   // the hinge knuckles along its foot
  // the numerals round the dial, standing on it (the movement window takes the six's place, as a watch's sub-dial would)
  for (let h = 0; h < 12; h++) { if (h === 6) continue; S(hourSeg(h), "tt_num" + h, h === 0 ? 4.6 : h % 2 ? 2.6 : 3.5, { seg: hourSeg(h) }); }
  // the bow (the start arch) and the crown beside it; the chain lying out across the bench to its fob
  S(START, "tt_bow", 0, { wide: true });
  S(START - 2, "tt_crown", -3.4);
  for (let k = 0; k < 30; k++) { const p = k / 29; S(START + 3 + k * 2, k % 2 ? "tt_linkB" : "tt_linkA", -(2.7 + p * p * 4.6 + p * 0.8)); }
  S(START + 63, "tt_fob", -8.9);
  for (const [k, sd] of [[-10, -1], [-10, 1], [8, -1], [24, 1], [40, -1], [40, 1]]) S(START + k, "tt_pen" + (sd < 0 ? 0 : 1), sd * 2.15, { ph: k * 0.37 + sd });
  // the bench round the outside of the bends: the giant desk lamp (seen from the start straight, growing as you come),
  // the tool caddy, the loupe, an oil cup, a tin of parts, a mainspring, a stack of spare crystals
  S(at.twelve + 70, "tt_lamp", -9.4, { seg: at.twelve + 70 });
  for (const [i, k, x] of [[at.twelve + 18, "tt_caddy", -6.6], [at.twelve + 46, "tt_oiler", -3.0], [at.twelve + 112, "tt_loupe", -4.6], [at.twelve + 150, "tt_tin", -3.6],
    [at.back + 26, "tt_spring", -4.2], [at.six + 22, "tt_crystals", -3.4], [at.six + 64, "tt_caddy2", -7.2], [at.six + 104, "tt_tin2", -3.8], [at.six + 140, "tt_oiler", -3.1], [at.six + 160, "tt_loupe", -5.6]])
    S(i, k, x, { seg: i });
  // little parts dropped on the bench: screws, jewels, a tiny wheel (never on the lid straight: the lid stands there)
  for (let i = 2; i < at.lid - 4; i += 3) {
    const z = segs[i].zone; if (z === "hump" || (i > START - 4 && i < START + 70)) continue;
    if (rnd() < 0.45) continue;
    const r = rnd(), kind = r < 0.45 ? "tt_screw" : r < 0.75 ? "tt_jewel" : "tt_cog";
    S(i + ((rnd() * 2) | 0), kind, -(2.3 + rnd() * 3.4), { ph: rnd() * 6 });
  }
  // the balance bridge: the dial cut away either side, the movement's wheels turning on their pillars, the balance
  // wheel swinging, the escape wheel ticking
  for (const [k, kind, x, ph] of [[6, "tt_wheel0", -3.5, 0], [14, "tt_wheel1", 4.6, 1], [26, "tt_escape", -4.4, 2], [38, "tt_balance", 3.4, 0], [52, "tt_wheel2", -3.2, 3],
    [62, "tt_wheel0", 5.4, 4], [74, "tt_wheel1", -5.6, 5], [86, "tt_wheel2", 3.6, 6], [98, "tt_escape", 4.8, 7]]) S(at.hump + k, kind, x, { seg: at.hump + k, ph });
  // bend chevrons on the outside, little gold plaques
  for (const z of ["twelve", "six"]) for (let k = 0; k < 4; k++) S(at[z] + 4 + k * 9, "tt_chev", -2.1);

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

  // cup: 7, the Daydream Cup (js/cup.js): Pancake Peaks, Tick Tock Speedway, Splash Slide Park, Up the Beanstalk (the finale)
  // botSpread: the friends' pace fans out down the grid (js/game.js setupRace), so on 7 laps the back markers get lapped
  const T = { id: "clock", theme: "clock", song: "clock", cup: 7, laps: 7, botSpread: 0.22, name: "Tick Tock Speedway", blurb: "Seven flat-out laps round a giant pocket watch",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect, stretch: at, dial, lid: T_LID,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
