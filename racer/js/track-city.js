// Toot Toot Rally: Twinkle City Rooftops (a track of Cup 5, "Magic Nights", placeholder name), a sparkling city at night,
// raced across its rooftops while a huge fireworks show goes off over the river and the skyline (Jaime's EXTREME
// fireworks idea).
// Built like the other tracks (js/track.js, js/track-pirate.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-city.js knows what to draw there.
// The lap: off the Grand Hotel's roof (the start), across the rooftops (rain barrels rolling off the water towers), two
// HOPS over the alleys between buildings, through the TWINKLE GATE into the rooftop gardens (fairy-lit pergolas over the
// road, the bakery, tea house and bookshop signs), along THE GLASS SKYBRIDGE between two towers, round and round THE
// CLOCK TOWER (lit from inside, the real time on its faces) on its terrace ring, down THE SPIRAL RAMP to the river,
// along the waterfront (THE FERRIS WHEEL, paper lanterns strung over the road, the fireworks barges on the river),
// over THE SUSPENSION BRIDGE (lights strung along its cables, the fireworks reflected in the river below), up the far
// bank beside the elevated railway (the train rattling along, and once right over the road), up the ramp and a BIG
// JUMP back onto the hotel roof, home.
// The river: s.seaL / s.seaR = where the water starts, in road half-widths (99: no water that side).
// s.roof: a rooftop (a parapet at the road's edge, the city far below past it). s.glass: the skybridge's glass floor.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "roof", roof: 0, glass: false, alt: 1, seaL: 99, seaR: 99,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the Grand Hotel's roof: the start straight
  mark("roofs");   road(30, 60, 30, 1.6, 0);       // across the rooftops to the right: rain barrels rolling
  lin(6, 70);                                      // a little ramp up the roof's edge...
  const HOP1 = segs.length - 1;
  mark("gap1");    road(0, 6, 0, 0, 0);            // ...the alley (hopped)
  const G1 = [at.gap1, segs.length];
  mark("roofs2");  road(0, 36, 0, 0, -0.5);        // the next roof, a step down
  lin(6, 70);
  const HOP2 = segs.length - 1;
  mark("gap2");    road(0, 7, 0, 0, 0);            // the next alley
  const G2 = [at.gap2, segs.length];
  mark("gate");    road(0, 24, 0, 0, 0);           // THE TWINKLE GATE
  mark("garden");  road(30, 100, 30, -1.4, 3);     // the rooftop gardens, under the fairy-lit pergolas
  mark("sky");     road(0, 110, 0, 0, 0);          // THE GLASS SKYBRIDGE between two towers
  mark("clock");   road(30, 230, 30, -3.0, 4);     // round THE CLOCK TOWER on its terrace ring
  mark("spiral");  road(30, 270, 30, 3.5, -21);    // THE SPIRAL RAMP, round and round down to the river
  mark("quay");    road(30, 110, 30, -1.3, 0);     // the waterfront: the Ferris wheel, the lanterns, the barges
  mark("bridge");  road(0, 80, 0, 0, 1.0); road(0, 80, 0, 0, -1.0);   // THE SUSPENSION BRIDGE over the river
  mark("elev");    road(30, 100, 30, 1.6, 8);      // up the far bank beside the elevated railway
  mark("ramp");    lin(16, 160);                   // up the ramp...
  const LIP = segs.length - 1;
  mark("land");    road(0, 46, 0, 0, -3.0);        // ...and the big jump back onto the hotel roof
  mark("home");    road(30, 70, 30, -1.8, 0);      // round the hotel roof, home
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.gate, at.garden, "gate"); zone(at.garden, at.sky, "garden"); zone(at.sky, at.clock, "sky"); zone(at.clock, at.spiral, "clock");
  zone(at.spiral, at.quay, "spiral"); zone(at.quay, at.bridge, "quay"); zone(at.bridge, at.elev, "bridge"); zone(at.elev, at.ramp, "elev");
  zone(at.ramp, at.land, "ramp"); zone(at.land, at.home, "land"); zone(at.home, N, "home");
  range(G1[0], G1[1], (s) => { s.zone = "gap"; s.gap = true; }); range(G2[0], G2[1], (s) => { s.zone = "gap"; s.gap = true; });
  // how high up (1 on the rooftops, 0 down by the river): the skyline sinks as you climb
  const yR = segs[at.quay].p1.world.y, yT = segs[at.spiral].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, (s.p1.world.y - yR) / (yT - yR)));
  const sm = (p) => p * p * (3 - 2 * p);
  // the rooftops: a parapet at the road's edge (s.roof = its distance in road half-widths), the city far below past it
  range(0, at.gap1, (s) => { s.roof = 1.62; }); range(G1[1], at.gap2, (s) => { s.roof = 1.62; });
  range(at.gate, at.sky, (s) => { s.roof = 1.62; }); range(at.land, N, (s) => { s.roof = 1.62; });
  range(at.clock, at.spiral, (s) => { s.roof = 1.5; });
  range(at.sky, at.clock, (s) => { s.glass = true; });
  // the river: on your right along the waterfront, both sides under the bridge, on your right up the far bank a while
  range(at.quay, at.quay + 20, (s, i) => { s.seaR = 2.8 + 20 * (1 - sm((i - at.quay) / 20)); });
  range(at.quay + 20, at.bridge, (s) => { s.seaR = 2.8; });
  range(at.bridge, at.elev, (s) => { s.seaL = 1.25; s.seaR = 1.25; });
  range(at.elev, at.elev + 60, (s, i) => { s.seaR = 2.8 + 22 * sm((i - at.elev) / 60); });
  range(at.spiral + 250, at.quay, (s, i) => { s.seaR = 2.8 + 20 * (1 - sm((i - at.spiral - 250) / 80)); });
  // (round 2) THE OLD-TOWN WATERFRONT: the road along the quay is laid in old mossy cobbles (js/scenery-city.js)
  range(at.quay + 4, at.bridge - 8, (s) => { s.cobble = true; });
  // the side walls: the parapets, the skybridge's glass, the spiral's rails, the bridge's railings
  range(0, N, (s) => { if (s.roof) s.wall = s.roof - 0.12; });
  range(at.sky, at.clock, (s) => { s.wall = 1.3; });
  range(at.spiral, at.quay, (s) => { s.wall = 1.36; });
  range(at.bridge, at.elev, (s) => { s.wall = 1.18; });
  range(at.ramp, at.land, (s) => { s.wall = 1.3; });

  // ---------- the suspension bridge (cables with lights strung along them) ----------
  const BR = [];
  const BRIDGE = { a: at.bridge, len: at.elev - at.bridge, H: 6200, low: 700, cx: 1.32, rail: 320, t1: 22, t2: 138 };
  BR.push(BRIDGE);
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 160 + (H - 160) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 160 + (H - 160) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 19; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "cyanchor", 0, { b, n: k, h: 160, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, "cytower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true, seg: i + 1 }); }
      else S(i, "cyhang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // the rooftops: a parapet with fairy lights along each edge, water towers, chimneys, skylights, vents and the next
  // buildings' tops past the parapet (brick, stone, domes, mansards), all at different heights
  const PV = [0, 1, 0, 2, 1, 0, 2];
  const roofs = (a, b, opt) => {
    for (let i = a; i < b; i++) {
      const s = seg(i), k = i - a; if (!s.roof || s.gap) continue;
      // the parapet takes turns: fairy lights on posts, a fairy-lit railing, a flower box with ivy
      if (k % 3 === 0) { const q = Math.floor(i / 3); S(i, "cypar", -(s.roof + 0.04), { v: PV[q % 7] }); S(i, "cypar", s.roof + 0.04, { v: PV[(q + 3) % 7] }); }
      // just inside the parapet: pots of plants, old pipes with a valve wheel, a fan unit, now one side, now the other
      if (k % 13 === 5 && seg(i + 2).roof && !seg(i + 2).gap) S(i, ["cypots", "cypipe", "cyfan", "cypots", "cyfan", "cypipe"][(k / 13 | 0) % 6], (Math.floor(k / 13) % 2 ? 1 : -1) * (s.roof - 0.06), { ph: rnd() * 6 });
      if (opt && opt.bare) continue;
      if (k % 28 === 6) S(i, "cybldg" + ((k / 28 + (opt ? opt.v : 0)) % 6 | 0), -(5.0 + rnd() * 2.6), { seg: i, ph: rnd() * 6 });
      if (k % 28 === 20) S(i, "cybldg" + ((k / 28 + 3 + (opt ? opt.v : 0)) % 6 | 0), 5.0 + rnd() * 2.6, { seg: i, ph: rnd() * 6 });
      if (k % 44 === 14) S(i, "cywtower", (k % 88 === 14 ? -1 : 1) * (2.5 + rnd() * 0.6), { seg: i });
      if (k % 18 === 9) { const r = rnd(); S(i, r < 0.3 ? "cychim" : r < 0.55 ? "cyvent" : r < 0.8 ? "cyskylight" : "cyplanter", (k % 36 === 9 ? 1 : -1) * (1.95 + rnd() * 0.35), { ph: rnd() * 6 }); }
    }
  };
  roofs(at.start - 16, at.gap1, { v: 0 }); roofs(G1[1], at.gap2, { v: 2 }); roofs(at.land, N + at.start - 16, { v: 4 });
  for (let i = at.start - 10; i < at.start + 60; i += 30) S(i, "cylamp", 1.85, { ph: i });
  S(at.start + 40, "cyhotel", -3.6, { seg: at.start + 40 });   // the Grand Hotel's sign on its roof frame
  S(at.home + 20, "cyhotel", 3.6, { seg: at.home + 20 });
  // the alleys: a sign before each hop, the bunting strung across
  S(HOP1 - 14, "cyhopsign", -1.9); S(HOP1 - 14, "cyhopsign", 1.9); S(HOP2 - 14, "cyhopsign", 1.9);
  S(at.roofs + 10, "cybsign", -1.9);
  for (const i of [G1[0] - 1, G2[0] - 1]) S(i, "cybunting", 0, { wide: true, seg: i, ph: i });
  // THE TWINKLE GATE: a great fairy-lit arch over the road with its sign; THE GARDENS: pergolas over the road, planters,
  // little trees in fairy lights, benches, the shop signs on their frames, lanterns
  S(at.gate + 12, "cygate", 0, { wide: true, seg: at.gate + 12 });
  roofs(at.gate, at.sky, { v: 1, bare: true });
  for (let k = 0, i = at.garden + 10; i < at.sky - 8; k++, i += 22) S(i, "cypergola", 0, { wide: true, seg: i, ph: k });
  for (let i = at.gate; i < at.sky - 4; i += 7) {
    const r = rnd(), sd = (i % 14 < 7) ? -1 : 1;
    if (r < 0.34) S(i, "cytree" + (rnd() < 0.5 ? 0 : 1), sd * (2.1 + rnd() * 0.8), { ph: rnd() * 6 });
    else if (r < 0.62) S(i, "cyplanter", sd * (1.95 + rnd() * 0.4));
    else if (r < 0.78) S(i, "cybench", sd * 2.05);
    else S(i, "cylampg", sd * 1.9, { ph: rnd() * 6 });
  }
  [["cyshop0", -4.2, 30], ["cyshop1", 4.4, 62], ["cyshop2", -4.4, 104]].forEach(([k, x, d]) => S(at.garden + d, k, x, { seg: at.garden + d, ph: d }));
  for (const [d, x, v] of [[18, 6.4, 1], [50, -6.6, 3], [84, 6.8, 5], [128, -6.4, 0], [150, 6.6, 2]]) S(at.garden + d, "cybldg" + v, x, { seg: at.garden + d });
  S(at.garden + 4, "cytsign", 1.9);
  // THE SKYBRIDGE: the tower's portal you drive into, the glass tube's ribs, its far portal
  S(at.sky, "cyportal", 0, { wide: true, seg: at.sky });
  for (let i = at.sky + 3; i < at.clock - 2; i += 3) S(i, "cyrib", 0, { wide: true, seg: i, v: ((i - at.sky) / 3) % 4 === 1 ? 1 : 0 });
  S(at.clock - 1, "cyportal", 0, { wide: true, seg: at.clock - 1, v: 1 });
  // THE CLOCK TOWER: it stands in the middle of the ring (js/scenery-city.js draws it beside you all the way round);
  // the ring's inner rail with lanterns, the outer parapet, the shops and buildings round it
  range(at.clock, at.spiral, (s, i) => {
    const k = i - at.clock;
    if (k % 3 === 0) { S(i, "cyring", -(s.roof + 0.05)); S(i, "cypar", s.roof + 0.04); }
    if (k % 24 === 12) S(i, "cylampg", -(s.roof - 0.15), { ph: k });
    if (k % 46 === 40) S(i, "cywtower", 2.2, { seg: i });   // (no tall buildings out here: round the ring they'd swing across the tower)
  });
  S(at.clock + 6, "cycsign", 1.8);
  // THE SPIRAL RAMP: the core's brick wall on your right (a panel every 3 pieces, level numbers going down), the rail
  // with its string lights on your left
  range(at.spiral, at.quay, (s, i) => {
    const k = i - at.spiral;
    if (k % 3 === 0) S(i, "cycore" + ((k / 3) % 4 === 2 ? 1 : 0), 1.7, { lvl: 5 - Math.floor(k / 66) });
    if (k % 3 === 0) S(i, "cyrail", -1.5);
    if (k % 30 === 15) S(i, "cylamp", -1.6, { ph: k });
  });
  S(at.spiral - 6, "cyssign", -1.8); S(at.spiral - 6, "cyssign", 1.8);
  // THE WATERFRONT: the river on your right past the promenade railing, THE FERRIS WHEEL, paper lanterns strung over
  // the road, lamp posts, a carousel kiosk, the fireworks barges out on the water, the old warehouses on your left
  for (let i = at.spiral + 250; i < at.bridge; i += 4) { const s = seg(i); if (s.seaR < 9) S(i, "cyprom", s.seaR - 0.2); }
  for (let i = at.quay - 10; i < at.bridge; i += 12) S(i, "cylamp", -1.7, { ph: i });
  for (let i = at.quay + 6; i < at.bridge - 6; i += 12) S(i, "cylamp", 1.7, { ph: i * 0.7 });
  for (let k = 0, i = at.quay + 14; i < at.bridge - 8; k++, i += 16) S(i, "cystring", 0, { wide: true, seg: i, ph: k });
  S(at.quay + 70, "cywheel", 7.5, { seg: at.quay + 70 });
  for (const [d, x] of [[30, -3.8], [76, -3.6], [120, -3.9]]) S(at.quay + d, "cyware" + (d % 2), x, { seg: at.quay + d });
  S(at.quay + 50, "cykiosk", -2.4, { ph: 0 });
  S(at.quay + 100, "cykiosk", -2.4, { ph: 2, v: 1 });
  for (const [d, x] of [[-30, 7], [40, 10], [110, 8.6], [150, 12]]) S(at.quay + d, "cybarge", x, { seg: at.quay + d, ph: d });
  S(at.quay + 4, "cyfsign", -1.85);
  // the far bank: THE ELEVATED RAILWAY on your left (its viaduct, a panel every 4 pieces), crossing over the road once;
  // the far bank's buildings, lamps
  range(at.elev, at.land, (s, i) => { const k = i - at.elev; if (k % 4 === 0) S(i, "cyviad", -3.0); if (k % 14 === 7) S(i, "cylamp", 1.7, { ph: k }); });
  for (let i = at.elev + 40; i < at.land; i += 6) S(i, "cypar", 1.5);
  for (let i = at.ramp; i < at.land; i += 3) S(i, "cypar", -1.42);
  S(at.elev + 96, "cyrailx", 0, { wide: true, seg: at.elev + 96 });
  for (const [d, x, v] of [[60, 6.2, 2], [110, 6.6, 4], [150, 5.8, 0]]) S(at.elev + d, "cybldg" + v, x, { seg: at.elev + d });
  S(at.ramp - 22, "cyjsign", -1.7); S(at.ramp - 22, "cyjsign", 1.7);
  // signs: bend chevrons on every proper bend (not on the spiral or the clock ring, whose rails say it all)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 1.5 && Math.abs(p) < 1.5 && z !== "spiral" && z !== "clock" && z !== "sky") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.45 : 1.45);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- the jumps (js/jumps.js): two hops over the alleys, the big one off the ramp ----------
  const jumps = [{ seg: HOP1, power: 1300 }, { seg: HOP2, power: 1300 }, { seg: LIP, power: 1600, big: true }];

  // ---------- the elevated train (no one to bump: it runs on its own viaduct beside the road) ----------
  // An engine and three carriages, rattling along the viaduct on your left up the far bank, a little slower than you,
  // so you overtake it; js/scenery-city.js draws them (o.kind "train"). A second little train crosses the bridge over
  // the road (drawn by the bridge itself).
  const TRAIN_V = 6200, TRAIN = [];
  for (let c = 0; c < 4; c++) TRAIN.push({ obst: true, kind: "train", car: c, x: -3.0, z: 0, off: -c * 760 });

  // ---------- obstacles: rain barrels rolling off the roofs, the searchlights sweeping the skybridge and the bridge ----------
  // Barrels: each site plans its roll every lap (on or off, where, which way, how fast). It starts off the road at the
  // side, timed so it's crossing as you arrive: always seen coming, and it rolls on off the far side. A bonk is a goofy
  // spin and a "Bonk!".
  // Searchlights: a soft warm pool of light sweeping slowly from side to side across the road (you see it coming the
  // whole way); drive into it and you're dazzled for a moment: a little slow-down and a "Dazzled!" (no spin). Once
  // dazzled, you can't be dazzled again for a couple of seconds, so it never chains.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const BRR = 0.3;
  const BW = ["Bonk!", "Bonk!", "Thud!", "Oof!"], DW = ["Dazzled!", "So bright!", "Dazzled!", "Ooh, shiny!"];
  const BSITES = [[at.roofs + 20, 40], [at.roofs2 + 6, 22], [at.home + 20, 50], [at.start + 60, 24]].map(([a, span]) => ({ a, span }));
  const LIGHTS = [[at.sky + 30, 0], [at.sky + 80, 2.2], [at.bridge + 50, 1.1], [at.bridge + 110, 3.3]].map(([s, ph]) => ({ seg: s, ph, z: s * SEG + SEG / 2 }));
  const list = [];
  let passes = 0, clockT = 0;
  function planB(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  // where a searchlight's pool is (road half-widths), now: a slow sweep side to side with a pause at each end
  const lightX = (L, t) => { const q = Math.sin(t * 0.55 + L.ph); return Math.max(-1, Math.min(1, q * 1.25)) * 1.05; };
  function reset() {
    list.length = 0; passes = 0; clockT = 0;
    for (const s of BSITES) { s.pass = 0; s.near = false; planB(s); }
    for (const L of LIGHTS) list.push(Object.assign(L, { obst: true, kind: "spot", x: 0, cool: new Map() }));
    for (const c of TRAIN) list.push(c);
  }
  function spawnB(site) {
    if (list.filter((o) => o.kind === "barrel").length >= 4) return;
    const side = site.dir > 0 ? -1 : 1;
    list.push({ obst: true, kind: "barrel", z: site.z, x: side * 2.0, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, bounce: 0, c: (Math.random() * 3) | 0, hits: new Set(), dodge: new Map() });
  }
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    clockT += dt;
    for (const s of BSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.0 - 0.6) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnB(s); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planB(s); }
    }
    // the train: along the viaduct, a little behind you as you come up the far bank, rattling on as you pass it
    const zE = at.elev * SEG, zEnd = at.land * SEG, span = zEnd - zE + 3000;
    const head = zE - 600 + ((clockT * TRAIN_V) % span);
    for (const c of TRAIN) { c.z = ((head + c.off) % LEN + LEN) % LEN; c.vis = c.z > zE - 200 && c.z < zEnd; }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "spot") {
        o.x = lightX(o, clockT);
        for (const k of ctx.karts) {
          const cool = o.cool.get(k) || 0; if (cool > clockT) continue;
          if ((k.isPlayer && ctx.rescued()) || k.hit || (k.air && k.air.wy)) continue;
          if (Math.abs(wrapZ(o.z - k.z)) > 300 || Math.abs(k.x - o.x) > 0.36) continue;
          o.cool.set(k, clockT + 2.4);
          k.speed *= 0.72; k.boostT = 0;
          if (k.drift && k.drift.on) ctx.bump(k);
          k.word = { text: DW[Math.floor(Math.random() * DW.length)], t: 0, kind: "whistle" };
          if (k.isPlayer && window.SND && SND.plink) try { SND.plink(3, 1.3); } catch (e) { /* no matter */ }
        }
        continue;
      }
      if (o.kind !== "barrel") continue;
      o.life += dt;
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 3.6;
      o.bounce = Math.abs(Math.sin(o.life * 4.5)) * Math.max(0, 1 - o.life * 0.2) * 0.6;
      if ((Math.abs(o.x) > 2.2 && o.life > 1) || o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (k.hit || o.hits.has(k) || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 260) continue;
        if (Math.abs(k.x - o.x) > BRR + 0.08) continue;
        o.hits.add(k);
        ctx.hit(k, "weed");
        if (k.word) k.word.text = BW[Math.floor(Math.random() * BW.length)];
      }
    }
  }
  // the friends see them coming too (most of the time): steer round a rolling barrel or a searchlight's pool
  function dodge(k, target) {
    for (const o of list) {
      if (o.kind === "train") continue;
      const dz = wrapZ(o.z - k.z);
      if (o.dodge && dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      const tA = dz / Math.max(3000, k.speed);
      if (o.kind === "spot") {
        if (Math.random() > 0.35 + 0.55 * k.ai.skill) continue;
        const ox = lightX(o, clockT + tA);
        if (Math.abs(ox - target) > 0.55) continue;
        target = Math.max(-0.88, Math.min(0.88, ox + (ox > 0 ? -0.62 : 0.62)));
        continue;
      }
      const ox = o.x + o.dir * o.v * tA;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.62));   // go behind it
    }
    return target;
  }

  // item parcels, golden sparklers and boost pads (across the skybridge, and down the bridge's far side)
  const parcels = [];
  for (const i of [at.start + 80, at.garden + 70, at.clock + 150, at.quay + 60, at.elev + 50]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.roofs + 40, 5, -0.4, 0.4);
  line(at.garden + 30, 6, 0.4, -0.4);
  line(at.sky + 52, 5, 0, 0);              // down the middle of the skybridge
  line(at.clock + 60, 6, -0.6, -0.6);      // the inside line round the clock tower
  line(at.spiral + 120, 6, 0.6, 0.6);      // the inside line down the spiral
  line(at.quay + 30, 5, 0.45, 0.45);
  line(at.bridge + 70, 6, 0, 0);           // over the top of the bridge
  line(at.elev + 70, 5, 0.4, -0.4);
  line(at.home + 40, 5, -0.45, -0.45);
  const pads = [];
  for (const [k, x] of [[16, 0], [40, -0.42], [96, 0.42]]) pads.push({ seg: at.sky + k, x, len: 4 });
  for (const [k, x] of [[100, 0], [118, 0.42], [136, -0.42]]) pads.push({ seg: at.bridge + k, x, len: 4 });

  // ---------- the little map (the clock ring and the spiral show as loops) ----------
  let a = 0, x = 0, y = 0; const pts = [];
  let ringC = 0; range(at.clock, at.spiral, (s) => { ringC += s.curve; });
  let spC = 0; range(at.spiral, at.quay, (s) => { spC += s.curve; });
  const kR = (Math.PI * 2) / Math.abs(ringC), kS = (Math.PI * 2 * 1.25) / Math.abs(spC);
  for (const s of segs) { pts.push([x, y]); a += s.curve * (s.zone === "clock" ? kR : s.zone === "spiral" ? kS : 0.011); x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup 5 ("Magic Nights", js/cup.js id "magic"): Snowy Holiday Village, Giant Library, Twinkle City Rooftops, Starry Moon Run
  const T = { id: "city", theme: "city", song: "city", cup: 5, name: "Twinkle City Rooftops", blurb: "Fireworks over the rooftops",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ hop1: HOP1, hop2: HOP2, lip: LIP }, at), bridges: BR, jumps, gaps: true,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } }, lights: LIGHTS,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
