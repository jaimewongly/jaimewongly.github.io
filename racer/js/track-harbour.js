// Toot Toot Rally: Seaside Harbour (the second track of the Sunny Cup): the town's sunny seafront.
// Built the same way as the Windmill Garden Loop (js/track.js): a long list of short road pieces with a bend and a
// height each. On top, every piece knows how far the sea is on each side (seaL / seaR, in road half-widths: big means
// no sea in sight), whether it is the wooden boardwalk (deck), and the track has boost pads painted on the road.
// The lap: the promenade start, a left along the beach, up to the lighthouse, the lighthouse hairpin, down onto the
// boardwalk over the harbour, an S through the fishing quay, the long left sweeper along the sea, sandcastle straight,
// a right and a kink, and round home.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], seaL: 60, seaR: 60, deck: false,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  const at = {};   // where each named stretch starts
  const mark = (name) => { at[name] = segs.length; };
  mark("start");  road(0, 90, 0, 0, 0);            // the promenade: sea on the left, beach huts on the right
  mark("beach");  road(40, 70, 40, -2.4, 0);       // an easy left along the beach
  mark("climb");  road(30, 100, 30, 0, 16);         // up the headland to the lighthouse
  mark("hair");   road(40, 70, 40, 6.2, 0);        // the lighthouse hairpin (the sea all round the outside)
  mark("down");   road(30, 60, 30, 0, -16);        // down to the harbour
  mark("deck");   road(10, 140, 10, 0, 0);         // the boardwalk, over the water (the road sound changes)
  mark("quay");   road(30, 44, 30, -3.2, 0);       // an S through the fishing quay: left,
  road(30, 44, 30, 3.2, 0);                        //   and right
  mark("sweep");  road(60, 300, 60, -2.7, 8);      // the long left sweeper along the sea (a lovely long drift)
  mark("sand");   road(30, 100, 30, 0, -8);         // sandcastle straight
  mark("right");  road(40, 70, 40, 4.2, 0);        // a right by the ice-cream huts
  road(20, 20, 20, -3.4, 0);                       // a little kink
  mark("home");   road(40, 90, 40, 2.6, 6);        // round home, up a touch
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  // ---------- the sea: where it is on each stretch, then eased so the coast curves in and out ----------
  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  range(at.start - 30, at.beach, (s) => { s.seaL = 2.75; });
  range(at.beach, at.climb, (s) => { s.seaL = 4.6; });   // a wide beach with parasols
  range(at.climb, at.hair, (s) => { s.seaL = 6; });
  range(at.hair, at.down, (s) => { s.seaL = 2.9; });
  range(at.down, at.deck, (s) => { s.seaL = 5; s.seaR = 7; });
  range(at.deck, at.quay, (s) => { s.seaL = 1.32; s.seaR = 1.32; s.deck = true; s.wall = 1.18; });
  range(at.quay + 120, at.sweep + 220, (s) => { s.seaR = 2.7; });   // the sea right by the sweeper
  range(at.sweep + 220, at.sand + 70, (s) => { s.seaR = 4.6; });
  range(at.home + 60, N + 40, (s) => { s.seaL = 3.6; });
  for (const side of ["seaL", "seaR"]) {   // ease the coastline (the boardwalk stays sharp: the water starts at its edge)
    const raw = segs.map((s) => s[side]), out = raw.slice();
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
      if (segs[i].deck) continue;
      let sum = 0, n = 0; for (let k = -14; k <= 14; k++) { sum += Math.min(30, raw[((i + k) % N + N) % N]); n++; }
      out[i] = sum / n;
    }
    segs.forEach((s, i) => { s[side] = s.deck ? raw[i] : out[i] >= 29 ? 60 : out[i]; });
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = segs[((i % N) + N) % N]; s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  const seg = (i) => segs[((i % N) + N) % N];
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (s.deck) { if (i % 6 === 0) { S(i, "rail", -1.3); S(i, "rail", 1.3); } continue; }
    // (picky-g) no more rope fence hiding the sea: low white bollards and chain on the sea side; iron lamp posts with
    // brass lanterns and flower tubs on the town side
    for (const side of [-1, 1]) {
      const sea = side < 0 ? s.seaL : s.seaR;
      if (sea < 30) { if (i % 6 === 0) S(i, "hchain", side * 2.25); }
      else if (i % 18 === 0) S(i, "hlamp", side * 2.3); else if (i % 18 === 9) S(i, "htub" + ((i / 9) % 2), side * 2.35);
    }
    for (const side of [-1, 1]) {
      const sea = side < 0 ? s.seaL : s.seaR;
      if (sea < 30) {   // the beach side: marram grass, the odd sandcastle, and boats and buoys out on the water
        if (rnd() < 0.1) S(i, "grass", side * (2.6 + rnd() * Math.max(0, sea - 3)));
        if (sea > 3.6) {   // room for a proper beach
          const r = rnd(), bx = side * (2.65 + rnd() * (sea - 3.3));
          if (r < 0.07) S(i, "parasol" + Math.floor(rnd() * 3), bx); else if (r < 0.1) S(i, "castle" + Math.floor(rnd() * 2), bx); else if (r < 0.13) S(i, "bucket", bx);
        }
        if (rnd() < 0.05) S(i, "boat" + Math.floor(rnd() * 3), side * (sea + 1.6 + rnd() * rnd() * 7), { bob: rnd() * 6 });
        if (rnd() < 0.03) S(i, "buoy", side * (sea + 1 + rnd() * 2.5), { bob: rnd() * 6 });
      } else {   // the town side: seaside houses, trees, bushes and flowers
        if (i % 6 === 3 && rnd() < 0.14) S(i, rnd() < 0.7 ? "house" + Math.floor(rnd() * 3) : "hut" + Math.floor(rnd() * 4), side * (3.6 + rnd() * 1.2));
        else if (rnd() < 0.42) S(i, rnd() < 0.62 ? ["htree0", "hpalm0", "hpalm1"][Math.floor(rnd() * 3)] : "htree1", side * (2.9 + rnd() * 2.6));
        if (rnd() < 0.14) S(i, "flowers" + Math.floor(rnd() * 3), side * (1.6 + rnd() * 0.25));
        if (rnd() < 0.05) S(i, "grass", side * (2.6 + rnd() * 0.6));
      }
    }
  }
  // bend signs on the outside of every proper bend
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !segs[(i + 6) % N].deck) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // the promenade: beach huts on the town side, lamp posts with flags, and the piers out into the sea
  for (let k = 0; k < 9; k++) S(at.start + 20 + k * 14, "hut" + (k % 4), 2.75 + (k % 2) * 0.15);
  for (let k = 0; k < 6; k++) S(at.home + 60 + k * 16, "hut" + ((k + 2) % 4), -(2.75 + (k % 2) * 0.15));
  for (let i = at.start - 20; i < at.beach + 110; i += 24) S(i, "flagpole", -1.55, { ph: i * 0.37 });
  for (let i = at.sweep + 140; i < at.sand + 80; i += 26) S(i, "flagpole", 1.55, { ph: i * 0.37 });
  for (const [i, side] of [[at.start + 40, -1], [at.beach + 80, -1], [at.sweep + 200, 1], [at.sweep + 300, 1], [at.home + 100, -1]]) {
    const sea = side < 0 ? seg(i).seaL : seg(i).seaR;
    for (let k = 0; k < 7; k++) S(i - k * 3, "pier", side * (sea + 0.2 + k * 0.9));   // a pier walking out into the water
    S(i - 21, "gullpost", side * (sea + 6.4));
  }
  // the lighthouse on the headland, inside the hairpin's approach, and a second little one far out on the rocks
  // the showstoppers (art pass): the grand lighthouse on its headland, the harbour clock arch over the road where the
  // boardwalk meets the quay, a tall ship out on the water by the sweeper, and sea turtles paddling about
  S(at.climb + 96, "glh", -3.2, { seg: at.climb + 96 });
  S(at.quay + 2, "carch", 0, { wide: true, seg: at.quay + 2 });
  S(at.sweep + 170, "tallship", seg(at.sweep + 170).seaR + 4.2, { seg: at.sweep + 170 });
  for (const [i, side, d] of [[at.start + 62, -1, 2.6], [at.beach + 46, -1, 3], [at.deck + 60, 1, 2.2], [at.deck + 120, -1, 2.2], [at.sweep + 90, 1, 2.8], [at.home + 80, -1, 2.8]]) {
    const sea = side < 0 ? seg(i).seaL : seg(i).seaR; S(i, "turtle", side * (sea + d), { ph: i * 0.77 });
  }
  S(at.hair + 80, "rocks", -(seg(at.hair + 80).seaL + 3));
  S(at.hair + 76, "lightlet", -(seg(at.hair + 80).seaL + 3.4));
  // the fishing quay: lobster pots, crates and barrels, rope coils, seaside houses
  for (let k = 0; k < 6; k++) S(at.quay + 6 + k * 22, k % 2 ? "pots" : "crates", (k % 2 ? 1 : -1) * (2.7 + (k % 3) * 0.3));
  for (let k = 0; k < 7; k++) S(at.quay + 10 + k * 26, "house" + (k % 3), (k % 2 ? -1 : 1) * 3.8);
  for (let k = 0; k < 5; k++) S(at.down + 10 + k * 26, "house" + ((k + 1) % 3), 3.6 + (k % 2) * 0.3);
  // moored boats either side of the boardwalk, bobbing
  for (let k = 0; k < 8; k++) S(at.deck + 8 + k * 16, "boat" + (k % 3), (k % 2 ? 1 : -1) * (2.6 + (k % 3) * 0.8), { bob: k * 1.3 });
  for (let k = 0; k < 4; k++) S(at.deck + 16 + k * 32, "buoy", (k % 2 ? -1 : 1) * 1.9, { bob: k });
  [at.deck + 4, at.deck + 70].forEach((i, k) => S(i, "bunting" + (k % 2), 0, { wide: true }));
  // sandcastle straight: a row of sandcastles, a lifebuoy stand
  for (let k = 0; k < 6; k++) S(at.sand + 4 + k * 18, "castle" + (k % 2), (k % 2 ? 1 : -1) * (2.7 + (k % 3) * 0.25));
  S(at.sand + 50, "lifebuoy", 1.6); S(at.beach + 30, "lifebuoy", -1.6); S(at.home + 30, "lifebuoy", -1.6);
  // the bakery's cupcake stall by the finish, and the arch
  S(START, "gantry", 0, { wide: true });
  S(START + 30, "stall", 2.6);
  [300, 640, 1500, 1980].forEach((i, k) => { if (!seg(i).deck) S(i, "bunting" + (k % 2), 0, { wide: true }); });

  // ---------- the Mr. Picky pass (picky-g): market stalls, nets, an anchor, the tower bridge, the helter-skelter ----------
  for (const [i, x, v] of [[at.quay + 60, -3.3, 0], [at.quay + 150, 3.3, 2], [at.right + 30, -3.2, 1], [at.home + 20, 3.2, 1], [at.climb + 30, 3.3, 2], [at.sand + 90, -3.3, 0], [at.start + 75, 3.5, 1]])
    S(i, "hstall" + v, x);
  for (const [i, x] of [[at.quay + 30, 3.0], [at.down + 40, -2.9], [at.sweep + 60, -3.0], [at.home + 110, 3.1]]) S(i, "hnets", x);
  seed = 77;   // a fuller town side: stalls, nets, crates, pots and tubs out past the houses
  for (let i = 6; i < N; i += 15) for (const side of [-1, 1]) { const sg = seg(i); if (sg.deck || (side < 0 ? sg.seaL : sg.seaR) < 30 || rnd() > 0.55) continue; S(i, ["hstall0", "hstall1", "hstall2", "hnets", "crates", "pots", "htub0", "htub1"][Math.floor(rnd() * 8)], side * (4.6 + rnd() * 1.6)); }
  S(at.home + 70, "hanchor", 2.8); S(at.quay + 20, "hanchor", -2.9);
  S(at.deck + 40, "hbridge", 0, { wide: true, seg: at.deck + 40 });
  { const i = at.sweep + 250, sea = seg(i).seaR; S(i, "helter", sea + 3.6, { seg: i }); for (let k = 0; k < 4; k++) S(i - 2 - k * 3, "pier", sea + 0.2 + k * 0.9); }

  // ---------- boost pads: bright arrow pads on the road ----------
  // on the good lines (the inside of a bend, the exit of the hairpin) and a few on the risky outside lines
  const pads = [];
  const pad = (i, x) => pads.push({ seg: ((i % N) + N) % N, x, len: 4 });
  pad(at.start + 60, 0.55);                          // the promenade, a free one to learn on
  pad(at.beach + 70, -0.62);                         // the inside of the beach left
  pad(at.hair + 40, 0.72);                           // the hairpin's inside apex (a tight line)
  pad(at.hair + 120, -0.8);                          // the hairpin's outside exit (risky: the wall's right there)
  pad(at.deck + 60, 0);                              // the middle of the boardwalk
  pad(at.quay + 40, -0.6); pad(at.quay + 130, 0.6);  // the quay S: one each way, on the line
  pad(at.sweep + 120, -0.7);                         // the sweeper's inside
  pad(at.sweep + 260, 0.82);                         // the sweeper's outside, near the sea wall (risky)
  pad(at.right + 60, 0.68);                          // the ice-cream right, inside
  pad(at.home + 90, -0.82);                          // the run home, outside line (risky)

  // item parcels and sweets
  const parcels = [];
  for (const i of [at.start + 120, at.deck + 30, at.sweep + 200]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.beach + 20, 5, 0.4, 0.4);
  line(at.climb + 40, 6, -0.5, 0.5);
  line(at.hair + 70, 5, 0.6, 0.6);
  line(at.deck + 85, 6, 0.5, -0.5);
  line(at.quay + 90, 5, 0, 0);
  line(at.sweep + 40, 5, -0.6, -0.6);
  line(at.sweep + 330, 5, 0.7, 0.7);
  line(at.sand + 30, 6, -0.4, 0.4);
  line(at.home + 40, 5, 0.45, 0.45);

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

  const T = { id: "harbour", theme: "harbour", song: "harbour", name: "Seaside Harbour", blurb: "Boost pads by the sea",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
