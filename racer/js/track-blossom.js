// Toot Toot Rally: Cherry Blossom Valley (the fourth track of Cup 3, the Yummy Cup), a Japanese-inspired spring valley.
// Built like the other tracks (js/track.js, js/track-dessert.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-blossom.js knows what to draw there.
// The lap: down the tea-house street (the tea house and its clock, the mochi and dango stall, paper lanterns strung over
// the road), along Lantern Lane between the wooden town houses, and into THE BLOSSOM TUNNEL: a long gentle S under
// cherry trees arching over the road from both sides, petals swirling, light dappling through. Out over the koi pond on
// the vermilion arched bridge (koi below, lily pads, the moon bridge across the water), then up the shrine approach
// under a long row of vermilion torii gates (a second tunnel), past the five-storey pagoda and the temple bell, round by
// the waterfall and its misty pool and the turning water wheel, up the terraced hills to the ridge (the snowy peak
// across the valley, a tea bench under a red parasol), down the terraces where painted temari balls come rolling across
// the road, past the steaming hot springs, and back into the village.
// Water: s.watR / s.watL = [inner, outer] edges in road half-widths (the pond, the stream). The arched bridge: s.deck.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "village", deck: false,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the tea-house street: the tea house and its clock, the dango stall
  mark("lane");    road(30, 55, 30, 2.0, 0);       // Lantern Lane: town houses, paper lanterns strung over the road
  mark("tunnel");  road(30, 85, 30, -1.7, 3); road(30, 85, 30, 1.9, -3);   // THE BLOSSOM TUNNEL: a long gentle S
  mark("pond");    road(20, 50, 20, -1.2, 0);      // out over the koi pond
  mark("bridge");  road(0, 28, 0, 0, 2.4); road(0, 28, 0, 0, -2.4);   // the vermilion arched bridge
  mark("isle");    road(20, 40, 20, 1.4, 0);       // the pond's far side: the island, the moon bridge
  mark("torii");   road(0, 120, 0, 0, 0);          // the shrine approach under the torii gates
  mark("temple");  road(30, 40, 30, 2.6, 0);       // round past the pagoda and the temple bell
  mark("falls");   road(30, 70, 30, -1.4, 0);      // the waterfall, the misty pool, the water wheel
  mark("terrace"); road(30, 80, 30, -2.4, 13);    // up the terraced hills
  mark("ridge");   road(20, 45, 20, 1.0, 0);       // the ridge: the snowy peak, the tea bench
  mark("descent"); road(30, 85, 30, 2.6, -11); road(30, 50, 30, -2.0, -2);   // down the terraces: temari rolling
  mark("onsen");   road(30, 70, 30, -1.6, 0);      // the hot springs, steaming
  mark("home");    road(40, 50, 40, 3.0, 0);       // round into the village
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.lane, at.tunnel, "lane"); zone(at.tunnel, at.pond, "tunnel"); zone(at.pond, at.torii, "pond");
  zone(at.torii, at.temple, "torii"); zone(at.temple, at.falls, "temple"); zone(at.falls, at.terrace, "falls");
  zone(at.terrace, at.ridge, "terrace"); zone(at.ridge, at.descent, "ridge"); zone(at.descent, at.onsen, "descent");
  zone(at.onsen, at.home, "onsen");
  // the stone temple path (Jaime's round 2 wish): granite flagstones with moss, up the shrine approach and round the temple
  range(at.torii - 6, at.falls, (s) => { s.stone = true; });
  range(at.tunnel, at.pond, (s) => { s.wall = 1.42; });   // the trunks stand close by the road
  range(at.torii, at.temple, (s) => { s.wall = 1.36; });   // so do the torii posts
  // how far into the tunnel (0 at the mouths, 1 deep inside): the scenery dims the light and thickens the petals with it
  // (bgfix: eased like the pirate cave: in over 40 pieces, out over the last 72, smoothstepped)
  range(at.tunnel, at.pond, (s, i) => { const q = Math.max(0, Math.min(1, (i - at.tunnel) / 40, (at.pond - i) / 72)); s.deep = q * q * (3 - 2 * q); });
  // the koi pond: water both sides, easing in and out; under the bridge it runs right across
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.pond - 12, at.pond + 20, (s, i) => { const p = sm((i - at.pond + 12) / 32); s.watR = [12 - 10.3 * p, 14]; s.watL = [12 - 10.3 * p, 14]; });
  range(at.pond + 20, at.bridge, (s) => { s.watR = [1.7, 14]; s.watL = [1.7, 14]; s.wall = 1.45; });
  range(at.bridge, at.isle, (s) => { s.deck = true; s.zone = "bridge"; s.wall = 1.2; });
  range(at.isle, at.isle + 60, (s) => { s.watR = [1.7, 14]; s.watL = [1.7, 14]; s.wall = 1.45; });
  range(at.isle + 60, at.torii + 8, (s, i) => { const p = sm((i - at.isle - 60) / 28); s.watR = [1.7 + 10.3 * p, 14]; s.watL = [1.7 + 10.3 * p, 14]; });
  // the stream past the water wheel, on your right (it comes down from the waterfall)
  range(at.falls - 10, at.falls + 20, (s, i) => { const p = sm((i - at.falls + 10) / 30); s.watR = [12 - 10 * p, 14]; });
  range(at.falls + 20, at.terrace - 20, (s) => { s.watR = [2.0, 7]; });
  range(at.terrace - 20, at.terrace + 10, (s, i) => { const p = sm((i - at.terrace + 20) / 30); s.watR = [2.0 + 10 * p, 14]; });
  // the hot springs: steaming pools on your left
  range(at.onsen + 10, at.onsen + 130, (s) => { s.onsen = true; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r3 = () => (rnd() * 3) | 0;
  const wet = (s, sd) => { const w = sd > 0 ? s.watR : s.watL; return w && w[0] < 9 ? w : null; };
  // a scatter of the world's things, a little random so it never looks tiled
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (s.deck || z === "tunnel" || z === "torii") continue;
    for (const sd of [-1, 1]) {
      const w = wet(s, sd);
      if (w) {   // on the water: lily pads with lotus flowers, koi swimming; the far bank's trees
        const r = rnd();
        if (r < 0.22) S(i, "lily" + (rnd() < 0.5 ? 0 : 1), sd * (w[0] + 0.5 + rnd() * 3.5), { ph: rnd() * 6 });
        else if (r < 0.36) S(i, "koi", sd * (w[0] + 0.6 + rnd() * 3.2), { ph: rnd() * 6, c: (rnd() * 4) | 0, seg: i });
        if (w[1] < 9 && rnd() < 0.3) S(i, "btree" + r3(), sd * (w[1] + 0.6 + rnd() * 2), { ph: rnd() * 6 });
        continue;
      }
      if (s.onsen && sd < 0) continue;   // the springs are placed below
      const r = rnd(), far = 3.0 + rnd() * 3.2;
      if (z === "village" || z === "lane") { if (r < 0.2) S(i, "btree" + r3(), sd * (4.8 + rnd() * 2.5), { ph: rnd() * 6 }); else if (r < 0.32) S(i, "azalea" + (rnd() < 0.5 ? 0 : 1), sd * (2.0 + rnd() * 0.3)); }
      else if (z === "terrace" || z === "descent" || z === "ridge") { if (r < 0.32) S(i, "btree" + r3(), sd * far, { ph: rnd() * 6 }); else if (r < 0.46) S(i, "azalea" + (rnd() < 0.5 ? 0 : 1), sd * (1.8 + rnd() * 1.2)); else if (r < 0.52) S(i, "bamboo", sd * (2.4 + rnd() * 1.5), { ph: rnd() * 6 }); }
      else if (z === "falls") { if (sd < 0) { if (r < 0.3) S(i, "bamboo", -(1.9 + rnd() * 2.2), { ph: rnd() * 6 }); else if (r < 0.52) S(i, "btree" + r3(), -(3.4 + rnd() * 2.5), { ph: rnd() * 6 }); else if (r < 0.62) S(i, "rocks", -(1.8 + rnd() * 0.6)); } }
      else { if (r < 0.34) S(i, "btree" + r3(), sd * far, { ph: rnd() * 6 }); else if (r < 0.5) S(i, "azalea" + (rnd() < 0.5 ? 0 : 1), sd * (1.9 + rnd() * 1.0)); else if (r < 0.56) S(i, "bamboo", sd * (2.6 + rnd() * 1.6), { ph: rnd() * 6 }); }
      // a farther row out in the fields (so the valley never opens into an empty lawn): blossom trees, tea rows, bamboo
      if (z !== "village" && z !== "lane" && z !== "court" && !(z === "falls" && sd < 0) && i % 6 === 0) {
        const w2 = sd > 0 ? s.watR : s.watL, r2 = rnd(), x2 = 6.8 + rnd() * 5.5;
        if (!(w2 && w2[1] > x2 - 2)) { if (r2 < 0.5) S(i, "btree" + r3(), sd * x2, { ph: rnd() * 6 }); else if (r2 < 0.68) S(i, "tea" + (rnd() < 0.5 ? 0 : 1), sd * x2); else if (r2 < 0.8) S(i, "bamboo", sd * x2, { ph: rnd() * 6 }); }
      }
    }
  }
  // the fields filled in (round 2 note: they could be denser): a middle row of blossom trees, tea rows, azaleas and
  // bamboo between the roadside and the far row, out over the hills
  for (let i = 1; i < N; i += 4) {
    const s = seg(i), z = s.zone;
    if (!(z === "terrace" || z === "ridge" || z === "descent" || z === "onsen" || z === "temple" || z === "falls")) continue;
    for (const sd of [-1, 1]) {
      if (s.onsen && sd < 0) continue;
      if (z === "falls" && sd < 0) continue;
      const w = sd > 0 ? s.watR : s.watL, x = 4.2 + rnd() * 4.4, r = rnd();
      if (w && w[0] < x + 1.5) continue;
      if (r < 0.4) S(i, "btree" + r3(), sd * x, { ph: rnd() * 6 });
      else if (r < 0.62) S(i, "tea" + (rnd() < 0.5 ? 0 : 1), sd * x);
      else if (r < 0.82) S(i, "azalea" + (rnd() < 0.5 ? 0 : 1), sd * (x * 0.8));
      else S(i, "bamboo", sd * x, { ph: rnd() * 6 });
    }
  }
  // ---------- THE BLOSSOM TUNNEL: an arch of cherry trees every 4 road pieces, both sides meeting overhead ----------
  for (let i = at.tunnel - 6, n = 0; i < at.pond + 4; i += 4, n++) S(i, "arch" + (n % 2), 0, { wide: true, seg: i, ph: n * 1.7, n });
  // stone lanterns between the trunks, more blossom trees behind them, a little shrine now and then
  for (let i = at.tunnel + 7; i < at.pond - 4; i += 12) { S(i, "tlant", -1.58, { ph: i * 0.37 }); S(i + 6, "tlant", 1.58, { ph: i * 0.29 }); }
  for (let i = at.tunnel; i < at.pond; i += 8) { S(i + 1, "btree" + (i % 3), -(2.4 + rnd() * 2.2), { ph: rnd() * 6 }); S(i + 5, "btree" + ((i + 1) % 3), 2.4 + rnd() * 2.2, { ph: rnd() * 6 }); }
  S(at.tunnel - 24, "tsign", -2.0); S(at.tunnel - 24, "tsign", 2.0);
  // ---------- the koi pond and the vermilion arched bridge ----------
  for (let i = at.bridge; i < at.isle; i += 2) { S(i, "vrail", -1.28); S(i, "vrail", 1.28); }
  for (const i of [at.bridge - 1, at.isle]) { S(i, "vpost", -1.32); S(i, "vpost", 1.32); }
  S(at.pond + 50, "moon", -4.4, { seg: at.pond + 50 });
  S(at.isle + 30, "isle", 4.2, { seg: at.isle + 30 });
  for (const [k, x] of [[16, -2.3], [34, 2.6], [70, -2.8], [94, 2.4]]) S(at.pond + k, "stones", x);
  S(at.pond - 30, "psign", 2.0);
  // ---------- the shrine approach: a long row of vermilion torii, the great torii first ----------
  S(at.torii, "toriiG", 0, { wide: true, seg: at.torii, n: 0 });
  for (let i = at.torii + 6, n = 1; i < at.temple - 6; i += 5, n++) S(i, "torii", 0, { wide: true, seg: i, n });
  for (let i = at.torii + 3; i < at.temple; i += 10) { S(i, "tlant", -1.9, { ph: i * 0.31 }); S(i, "tlant", 1.9, { ph: i * 0.23 }); }
  for (let i = at.torii; i < at.temple; i += 6) { S(i + 2, "btree" + (i % 3), -(3.0 + rnd() * 2.2), { ph: rnd() * 6 }); S(i + 4, "btree" + ((i + 2) % 3), 3.0 + rnd() * 2.2, { ph: rnd() * 6 }); }
  S(at.torii + 118, "pagoda", -5.2, { seg: at.torii + 118 });
  S(at.torii + 104, "belfry", 3.6, { seg: at.torii + 104 });
  S(at.torii - 16, "ssign", -2.0);
  // ---------- the waterfall, its misty pool, the water wheel ----------
  // keep the view to the waterfall open: no trees or bamboo between the road and it
  for (let i = at.falls + 24; i < at.falls + 84; i++) seg(i).sprites = seg(i).sprites.filter((p) => !(p.x < -1.5 && /^(tree|bamboo)/.test(p.kind)));
  S(at.falls + 80, "falls", -6.6, { seg: at.falls + 80 });
  S(at.falls + 46, "mill", 5.6, { seg: at.falls + 46 });
  for (let i = at.falls + 24; i < at.terrace - 24; i += 5) S(i, "rocks", 1.75 + (i % 3) * 0.08);
  // ---------- the terraced hills, the ridge with its tea bench ----------
  for (let i = at.terrace + 6, n = 0; i < at.onsen - 20; i += 24, n++) S(i, "terr" + (n % 2), (n % 2 ? 1 : -1) * (5.6 + (n % 3) * 0.7), { seg: i });
  S(at.ridge + 40, "nodate", 2.6, { seg: at.ridge + 40, ph: 0 });
  S(at.ridge + 10, "rsign", -2.0);
  S(at.descent - 14, "msign", 2.0);
  for (const k of [20, 70, 120, 170, 220, 280]) { S(at.descent + k, "tlant", -1.75, { ph: k }); S(at.descent + k + 25, "tlant", 1.75, { ph: k * 0.7 }); }
  // ---------- the hot springs ----------
  for (const [k, v] of [[16, 0], [52, 1], [92, 0], [118, 1]]) S(at.onsen + k, "spring" + v, -3.0, { seg: at.onsen + k, ph: k * 0.13 });
  S(at.onsen + 72, "bath", -5.2, { seg: at.onsen + 72, ph: 0 });
  for (let i = at.onsen + 10; i < at.onsen + 130; i += 9) S(i, "tlant", -1.7, { ph: i * 0.4 });
  S(at.onsen - 10, "osign", 2.0);
  // ---------- the village: the tea house and its clock, the dango stall, town houses, lantern strings ----------
  S(at.start + 52, "teahouse", -3.9, { seg: at.start + 52, ph: 0 });
  S(at.start + 30, "dango", 3.3, { seg: at.start + 30, ph: 0 });
  S(at.home + 96, "dango", -3.3, { seg: at.home + 96, ph: 2 });
  for (const [k, x, v] of [[10, 3.4, 0], [74, 3.5, 1], [92, -3.5, 0], [4, -3.4, 1]]) S(at.start + k, "machi" + v, x);
  for (let k = 8, n = 0; k < 126; k += 18, n++) { S(at.lane + k, "machi" + (n % 2), -3.3); S(at.lane + k + 9, "machi" + ((n + 1) % 2), 3.3); }
  for (const [k, x, v] of [[20, 3.4, 1], [50, -3.5, 0], [80, 3.5, 0], [110, -3.4, 1]]) S(at.home + k, "machi" + v, x);
  for (const [k, x, v] of [[14, -3.4, 0], [30, 3.5, 1]]) S(at.court + k, "machi" + v, x);
  for (let k = 0; k < 8; k++) { S(at.start + 8 + k * 12, "tlant", -1.6, { ph: k }); S(at.start + 14 + k * 12, "tlant", 1.6, { ph: k + 3 }); }
  for (let k = 0; k < 10; k++) { S(at.lane + 4 + k * 13, "tlant", k % 2 ? 1.6 : -1.6, { ph: k * 2 }); }
  for (let k = 0; k < 5; k++) { S(at.home + 20 + k * 26, "tlant", -1.6, { ph: k }); S(at.home + 33 + k * 26, "tlant", 1.6, { ph: k + 2 }); }
  const strings = [at.start + 38, at.start + 70, at.start + 92, at.court + 30, at.home + 120];
  for (let k = 0; k < 9; k++) strings.push(at.lane + 6 + k * 14);
  strings.forEach((i, n) => S(i, "lstring", 0, { wide: true, ph: n * 1.3, seg: i }));
  for (const [k, x] of [[22, -2.05], [44, 2.05], [64, -2.05], [84, 2.05]]) S(at.start + k, "bflag" + (k % 3), x, { ph: k });
  S(at.lane - 8, "vsign", -2.2);
  // signs: bend chevrons on every proper bend
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 2.4 && Math.abs(p) < 2.4 && !seg(i + 6).deck && z !== "tunnel" && z !== "torii") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // ---------- the midground: the Golden Pavilion on the pond, walls, farmhouses, roadside shrines, gardens, tea ----------
  S(at.isle + 48, "kinkaku", -7.0, { seg: at.isle + 48 });
  S(at.pond + 2, "tglow", 0, { wide: true, seg: at.pond + 2 });   // daylight glowing at the tunnel's far end
  const P = (k, kind, x, o) => S(k, kind, x, Object.assign({ seg: k, ph: k * 0.37 }, o || {}));
  P(at.temple + 18, "zen", 3.7); P(at.temple + 46, "bwall1", -3.5); P(at.temple + 74, "hokora", 2.3);
  P(at.falls + 10, "hokora", -2.4);
  P(at.terrace + 18, "tea0", 3.1); P(at.terrace + 42, "minka", -6.0); P(at.terrace + 64, "tea1", -3.1); P(at.terrace + 84, "hokora", 2.4); P(at.terrace + 108, "tea0", 3.3); P(at.terrace + 130, "tea1", -3.2);
  P(at.ridge + 14, "tea1", -3.1); P(at.ridge + 66, "minka", -5.8);
  P(at.descent + 34, "tea0", -3.1); P(at.descent + 62, "minka", 5.9); P(at.descent + 92, "hokora", -2.4); P(at.descent + 122, "tea1", 3.1);
  P(at.descent + 152, "hokora", 2.4); P(at.descent + 186, "minka", -5.9); P(at.descent + 214, "tea0", -3.2); P(at.descent + 246, "bwall0", 3.5);
  P(at.onsen + 22, "bwall0", 3.4); P(at.onsen + 58, "bwall1", 3.4); P(at.onsen + 100, "zen", 3.8);
  P(at.home + 140, "bwall0", 3.5);
  S(START, "gantry", 0, { wide: true });

  // ---------- obstacles: temari balls rolling across the terraces, drifts of fallen petals ----------
  // Temari: each site plans its roll every lap (on or off, where, which way, how fast). It starts off the road at the
  // side and is timed so it's crossing as you arrive: always seen coming, a big bright embroidered ball with its shadow,
  // and it rolls on off the far side. A bonk is a goofy spin and a "Boing!" (no banner).
  // Petal drifts: a soft heap of fallen petals over half the road at a few spots, a different spot (and side) every lap.
  // Drive through one and it's a fluffy "Poof!" slow-down (no spin) in a burst of petals: steer round it.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const GR = 0.3, WORDS = ["Boing!", "Boing!", "Bonk!", "Boop!"];
  const GSITES = [[at.descent + 16, 34], [at.descent + 70, 34], [at.descent + 124, 32], [at.descent + 176, 32], [at.descent + 222, 30], [at.temple + 64, 30]].map(([a, span]) => ({ a, span }));
  const PSITES = [[at.lane + 50, 40], [at.descent + 100, 30], [at.onsen + 60, 40], [at.home + 50, 30]].map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0;
  function planG(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  // a drift: [from, to] across the road (half of it), lying a few road pieces long
  function placeP(o, site) {
    site.pass = (site.pass || 0) + 1;
    const sd = Math.random() < 0.5 ? -1 : 1;
    o.z = (site.a + Math.floor(Math.random() * site.span)) * SEG + SEG / 2;
    o.x = sd * (0.4 + Math.random() * 0.12); o.w = 0.58; o.len = 900; o.ph = Math.random() * 6; o.on = site.pass === 1 ? Math.random() < 0.75 : Math.random() < 0.9;
    o.hits = new Map();
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of GSITES) { s.pass = 0; s.near = false; planG(s); }
    for (const s of PSITES) { s.pass = 0; s.near = false; const o = { obst: true, kind: "drift", site: s, z: 0, x: 0, splash: 0 }; placeP(o, s); s.o = o; list.push(o); }
  }
  function spawnG(site) {
    if (list.filter((o) => o.kind === "temari").length >= 5) return;
    const side = site.dir > 0 ? -1 : 1;   // it rolls from this side over to the other
    list.push({ obst: true, kind: "temari", z: site.z, x: side * 2.6, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, c: (Math.random() * 5) | 0, bounce: 0, hits: new Set(), dodge: new Map() });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of GSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        // start it rolling so it reaches the road's near edge just before you get there
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.6 - 1) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnG(s); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planG(s); }
    }
    for (const s of PSITES) {   // a drift moves to a fresh spot once you're well past it
      const o = s.o, dz = ((o.z + o.len / 2 - me.z) % LEN + LEN) % LEN;
      if (dz < LEN / 2 && dz < 8000) s.near = true;
      else if (s.near && dz > LEN / 2) { s.near = false; placeP(o, s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "drift") {
        if (o.splash > 0) o.splash = Math.max(0, o.splash - dt * 1.4);
        if (!o.on) continue;
        for (const k of ctx.karts) {
          if ((k.isPlayer && ctx.rescued()) || k.air) continue;
          const dz = wrapZ(k.z - o.z);
          if (Math.abs(dz) > o.len / 2) continue;
          if (Math.abs(k.x - o.x) > o.w * 0.5 + 0.06) continue;
          const last = o.hits.get(k);
          if (last != null && Math.abs(wrapZ(k.z - last)) < o.len + 400) continue;
          o.hits.set(k, k.z);
          k.speed *= 0.7; k.bumpT = Math.max(k.bumpT || 0, 0.25); o.splash = 1; o.sx = k.x;
          k.word = { text: Math.random() < 0.5 ? "Poof!" : "Fluff!", t: 0 };
          if (k.isPlayer && ctx.bump) ctx.bump(k);
        }
        continue;
      }
      o.life += dt;
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 4.2;
      o.bounce = Math.abs(Math.sin(o.life * 5.5)) * Math.max(0, 1 - o.life * 0.15);
      if (Math.abs(o.x) > 2.8 && o.life > 1) { list.splice(i, 1); continue; }
      if (o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 240) continue;
        if (Math.abs(k.x - o.x) > GR + 0.08) continue;
        o.hits.add(k);
        ctx.hit(k, "weed");
        if (k.word) k.word.text = WORDS[Math.floor(Math.random() * WORDS.length)];
      }
    }
  }
  // the friends see them coming too (most of the time): steer round a rolling temari or a drift
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (o.kind === "drift") {
        if (!o.on || dz < -o.len / 2 || dz > 5000) continue;
        if (Math.abs(target - o.x) < o.w * 0.5 + 0.12) target = o.x > 0 ? Math.min(target, o.x - o.w * 0.5 - 0.2) : Math.max(target, o.x + o.w * 0.5 + 0.2);
        continue;
      }
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      const tA = dz / Math.max(3000, k.speed), ox = o.x + o.dir * o.v * tA;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.62));   // go behind it (the side it's rolling away from)
    }
    return target;
  }

  // item parcels, treasures and boost pads (down the bridge's far side, and up the torii row)
  const parcels = [];
  for (const i of [at.start + 104, at.tunnel + 200, at.torii + 64, at.descent + 160]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.lane + 20, 5, 0, 0);
  line(at.tunnel + 60, 6, 0.5, -0.5);      // swinging through the S under the blossoms
  line(at.tunnel + 280, 6, -0.5, 0.5);
  line(at.bridge + 20, 5, 0, 0);           // over the top of the arched bridge
  line(at.torii + 30, 6, -0.45, -0.45);
  line(at.falls + 40, 5, 0.4, -0.4);
  line(at.terrace + 60, 5, -0.5, -0.5);
  line(at.ridge + 30, 5, 0.45, 0.45);
  line(at.onsen + 30, 5, 0.4, 0.4);
  const pads = [];
  for (const [k, x] of [[36, 0], [44, 0.42], [50, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });
  for (const [k, x] of [[88, -0.3], [96, 0.3]]) pads.push({ seg: at.torii + k, x, len: 4 });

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

  const T = { id: "blossom", theme: "blossom", song: "blossom", cup: 3, name: "Cherry Blossom Valley", blurb: "Through the blossom tunnel",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
