// Toot Toot Rally: the Windmill Garden Loop (the first track of the Sunny Cup).
// The track is a long list of short road pieces, each with a bend and a height. Roadside things, parcels and sweets
// sit on pieces at an offset (-1 is the left road edge, +1 the right).
window.TRACK = (() => {
  "use strict";
  const SEG = 200;            // length of one road piece, in world units
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, out: (a, b, p) => a + (b - a) * (1 - (1 - p) * (1 - p)), inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [],
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  // the loop: a gentle start, the windmill straight, an S, a hill, the long left sweeper, the greenhouse hairpin, a chicane, home
  road(0, 70, 0, 0, 0);                 // the start straight
  road(40, 60, 40, 2, 0);               // an easy right
  road(30, 90, 30, 0, 14);              // the windmill straight, up a little
  road(30, 40, 30, -3, 0);              // S: left
  road(30, 40, 30, 3, -14);             //    and right, down again
  road(40, 50, 40, 0, 26);              // over the hill
  road(40, 50, 40, 0, -26);
  road(50, 120, 50, -3.4, 0);           // the long left sweeper (a lovely drift)
  road(30, 50, 30, 0, 0);               // sweets straight
  road(30, 40, 30, 2.6, 0);             // the flower-bed wiggle: right,
  road(30, 40, 30, -2.6, 10);           //   left and up,
  road(30, 40, 30, 2.2, -10);           //   right and down
  road(40, 80, 40, 5.6, 0);             // the greenhouse hairpin
  road(40, 60, 40, 3, 12);              // a right sweeper, up
  road(20, 24, 20, -4, 0);              // chicane
  road(20, 24, 20, 4, 0);
  road(40, 60, 40, 3.6, -12);           // round to home, down
  const fixY = lastY();                 // close the loop: settle the last stretch back to height 0
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 30, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;                     // the start and finish line

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = segs[((i % N) + N) % N]; s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // hedges and trees all round, a little random so it never looks tiled
  // stretches with their own look, so the lap has a rhythm: [from, to, what lines the road]
  const FENCE = [[30, 210], [380, 560], [1050, 1180], [1740, 1900]];   // cream picket fences instead of hedges
  const inR = (i, R) => R.some(([a, b]) => i >= a && i < b);
  // (picky-g) the garden's own scalloped trees: apple, blossom, round oak, a tall cypress (same dice as before, same places)
  const treeKind = () => { const r = rnd(); return r < 0.18 ? "gt1" : r < 0.3 ? "gt0" : ["gt2", "gt0", "gt3"][Math.floor(rnd() * 3)]; };
  const GATE = 356;                     // the grand windmill, right over the road
  for (let i = 0; i < N; i += 3) {
    if (i % 6 === 0 && Math.abs(i - GATE) > 3) { const k = inR(i, FENCE) ? "gwall" : (i / 6) % 4 < 2 ? "ghedge0" : "ghedge1"; S(i, k, -2.25); S(i, k, 2.25); }
    if (rnd() < 0.55) S(i, rnd() < 0.7 ? treeKind() : "gbush", -(2.9 + rnd() * 2.4));
    if (rnd() < 0.55) S(i, rnd() < 0.7 ? treeKind() : "gbush", 2.9 + rnd() * 2.4);
    if (rnd() < 0.07) S(i, "mushrooms", (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 0.3));
    if (rnd() < 0.18) { rnd(); rnd(); rnd(); }   // (round 2 tail, Jaime: no more flat green flower-bed ovals; the hedges carry flowers now. The dice still roll, so nothing else moves)
    if (rnd() < 0.10) S(i, "tulips", (rnd() < 0.5 ? -1 : 1) * (1.55 + rnd() * 0.2));
  }
  // bend signs on the outside of every proper bend
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // lanterns in pairs along the start straight, the sweeper and the run home; bunting over the road now and then
  for (let i = 0; i < N; i += 12) if (i < 120 || (i >= 820 && i < 1040) || i > 1960) { S(i, "lantern" + ((i / 12) % 2), -1.5); S(i + 6, "lantern" + ((i / 12 + 1) % 2), 1.5); }
  [40, 170, 480, 790, 1110, 1250, 1640, 2000].forEach((i, k) => S(i, "bunting" + (k % 2), 0, { wide: true }));
  // cottages, sunflowers and hay out in the fields
  for (const [i, x, k] of [[60, -3.6, "cottage0"], [230, 3.7, "cottage1"], [470, -3.8, "cottage1"], [640, 3.6, "cottage0"], [1000, 3.9, "cottage0"],
    [1160, -3.7, "cottage1"], [1460, -3.6, "cottage0"], [1820, 3.8, "cottage1"], [2030, -3.9, "cottage1"]]) S(i, k, x);
  for (let k = 0; k < 7; k++) S(225 + k * 18, "sunflowers", 2.65 + (k % 2) * 0.25);
  for (let k = 0; k < 5; k++) S(640 + k * 22, "sunflowers", -(2.65 + (k % 2) * 0.25));
  for (const [i, x] of [[300, -2.9], [320, -3.3], [1080, 2.9], [1100, 3.4], [1880, -3.0]]) S(i, "hay", x);
  // landmarks
  S(START, "gantry", 0, { wide: true });
  S(START + 30, "stall", 2.6);
  S(260, "windmill", -2.7);
  // the showstoppers (art pass): the grand windmill you drive through, the village clock tower, spiral topiaries,
  // and more little windmills turning out in the fields
  S(GATE, "grandmill", 0, { wide: true, seg: GATE });
  for (const d of [-14, 8]) { S(GATE + d, "topi" + (d < 0 ? 0 : 1), -1.75); S(GATE + d, "topi" + (d < 0 ? 1 : 0), 1.75); }
  S(578, "clocktower", -3.3, { seg: 578 });
  S(1146, "palmhouse", 4.4, { seg: 1146 });   // the palm house, at the end of the sweets straight
  for (const [i, x] of [[39, -1.8], [39, 1.8], [1440, 1.8], [1452, 1.8], [2056, -1.75], [2056, 1.75]]) S(i, "topi" + (i % 2), x);
  for (const [i, x] of [[720, 4.6], [1150, -4.4], [1790, 4.2], [1990, -5]]) S(i, "windmill", x);
  S(290, "beetle0", 1.55); S(330, "beetle1", -1.55); S(370, "beetle2", 1.55);
  S(1525, "greenhouse", 2.9);
  S(1570, "beetle1", 1.6); S(1200, "beetle0", -1.6); S(1300, "beetle2", 1.6);
  // ---------- the Mr. Picky pass (picky-g): a fuller garden ----------
  // gravel paths beside the road on the start straight, the windmill straight and the run home
  for (const [a, b] of [[0, 130], [212, 350], [1880, N]]) for (let i = a; i < b; i++) segs[i].path = true;
  // THE ROSE PERGOLA over the long left sweeper: rose arches you drive under, paper lanterns swaying
  for (let i = 832; i <= 1024; i += 12) S(i, "garch", 0, { wide: true, seg: i });
  // the stream under the stone bridge, the old water mill turning beside it
  const STREAM = [1054, 1074];
  for (let i = STREAM[0]; i < STREAM[1]; i++) { segs[i].stream = i === STREAM[0] ? 1 : i === STREAM[1] - 1 ? 3 : 2; segs[i].sprites = segs[i].sprites.filter((sp) => sp.wide || /^chev/.test(sp.kind)); }
  for (const i of [STREAM[0], STREAM[0] + 6, STREAM[1] - 7, STREAM[1] - 1]) { S(i, "gpar", -1.32); S(i, "gpar", 1.32); }
  // (r3-d3: Jaime: where the bridge met the wall it looked offset and you couldn't tell the bridge was ending) the
  // parapet's wing walls now splay out from each end of the bridge to the line of the garden wall, a lamp pier where
  // they meet it, so the run reads: hedge / wall, a pier, the wing, the bridge's end pier, over the stream, and back
  for (const i of [STREAM[0] - 4, STREAM[1]]) segs[i].sprites = segs[i].sprites.filter((sp) => sp.kind !== "gwall");
  for (const sd of [-1, 1]) for (const [i, x, kink] of [[STREAM[0] - 8, 2.25], [STREAM[0] - 4, 1.9, 1], [STREAM[1] + 2, 1.8, 1], [STREAM[1] + 5, 2.25]]) S(i, "gpar", sd * x, kink ? { kink: 1 } : null);
  S(1064, "gmill", -4.6, { seg: 1064 });
  // THE GOLDEN FOUNTAINS by the greenhouse hairpin and the wiggle
  S(1490, "gfount", 3.7, { seg: 1490 }); S(1300, "gfount", -3.6, { seg: 1300 }); S(1780, "gfount", -3.5, { seg: 1780 });
  // THE FLOWER CLOCK on the hillside
  S(640, "fclock", 4.2, { seg: 640 });
  // raised flower beds in the meadow, and a back row of trees for depth
  [[100, -3.1], [200, 3.2], [420, -3.3], [520, 3.1], [760, -3.2], [1120, -3.1], [1230, 3.3], [1400, -3.2], [1700, 3.1], [1960, 3.2], [300, 3.4], [1560, -3.3]]
    .forEach(([i, x], k) => S(i, "gbed" + (k % 2), x));
  seed = 101;
  for (let i = 4; i < N; i += 7) for (const sd of [-1, 1]) if (rnd() < 0.6 && !segs[i].stream) S(i, ["gt2", "gt0", "gt1", "gt3", "gbush"][Math.floor(rnd() * 5)], sd * (5.6 + rnd() * 3.2));
  // item parcels: a row across the road, three times a lap
  const parcels = [];
  for (const i of [150, 700, 1330]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  // sweets: little lines on the racing line and on tricky bits
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(95, 5, 0.5, 0.5);
  line(420, 6, -0.6, 0.6);
  line(560, 5, 0, 0);
  line(980, 6, -0.4, -0.4);
  line(1110, 5, 0.75, 0.75);
  line(1420, 5, -0.55, 0.55);
  line(1500, 5, 0.7, 0.7);
  line(1700, 5, 0.3, -0.3);
  line(1940, 5, 0.5, 0.5);

  // ---------- the little map: walk the bends, then bend the walk shut ----------
  let total = 0; for (const s of segs) total += s.curve;
  const k = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * k; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "garden", theme: "garden", song: "race", name: "Windmill Garden Loop", blurb: "Windmills and flower beds",
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], map, mapAspect,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).unshift(T);   // the first track; more tracks add themselves (js/track-harbour.js)
  return T;
})();
