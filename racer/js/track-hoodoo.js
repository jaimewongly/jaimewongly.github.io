// Toot Toot Rally: Hoodoo Badlands, a fossil playground in Drumheller-style badlands (cream, putty-grey and ochre bands,
// thin coal seams, grey clay, sage, a river and cottonwoods; no mesas, cacti or saloons: it is not Tumbleweed Gulch).
// Built like the other tracks (js/track.js, js/track-city.js): a long list of short road pieces with a bend and a height
// each, and a zone, so js/scenery-hoodoo.js knows what to draw there.
// The lap: out of the DIG CAMP (a gantry of two giant leg bones, canvas tents, sieve tables, string-grid dig squares),
// an easy right down HOODOO ROW, along the RIVER FLATS (the river on your left, cottonwoods and sage), an S through
// AMMONITE COULEE between banded cliffs (a giant ammonite and bones set in the cliff face), round BRACHIO BEND, then
// THE JAWS (Jaime 2026-12-27: "enter through the skull"): the Brachiosaurus has lowered his head to the ground, jaws
// wide open, and you drive in head-on through his mouth, then up his long neck (the road IS his bones; the climb is
// faked in the sky as well: the hills sink below you and the clouds come down round you), along his back, the highest
// road in the game, and down his tail to the ground. Then right round the SAGE HAIRPIN, through the FOSSIL FIELD (a
// Triceratops skull poking out of the ground, half-dug bones), THE T. REX RIBCAGE TUNNEL (he lies belly-down in the
// clay, his ribs arching over the road, his skull half-buried by the exit), left round the QUARRY HAIRPIN and the
// Quarry S (the Stegosaurus plate slalom: runs of his back and plates hard by the road on the inside of each turn), round
// under the RAPTOR CLAW, and home along the DINOSAUR TRAIL (a big three-toed dinosaur's footprints pressed into the road,
// Hoodoo Digs' own skeletons as statues).
// Not in a cup yet (the hub puts it in the new cup): reach it with racer/index.html?track=hoodoo.
// s.seaL: where the river starts on the left, in road half-widths (99: none). s.bone: the road is the Brachio's bones
// ("neck", "back", "tail"); s.up: how high over the valley floor (world units), for the far valley.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "camp", seaL: 99, seaR: 99, bone: null, up: 0,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  // a straight climb that eases in over `ein` pieces, then holds a steady grade (rise per unit run)
  function climb(n, ein, grade) { let y = lastY(); for (let k = 0; k < n; k++) { const q = Math.min(1, (k + 0.5) / ein), g = grade * q * q * (3 - 2 * q); y += g * SEG; add(0, y); } }
  const at = {};
  const mark = (name) => { at[name] = segs.length; };
  mark("start");   road(0, 100, 0, 0, 0);          // 1 the Dig Camp: the start straight
  mark("hoodoos"); road(30, 80, 30, 1.73, 0);      // 2 Hoodoo Row: an easy right through the hoodoos
  mark("river");   road(30, 110, 30, -0.44, 3);    // 3 the River Flats: the river on your left
  mark("coulee");  road(30, 44, 30, -2.63, 0);     // 4 Ammonite Coulee: an S between banded cliffs
  road(30, 44, 30, 2.63, 0);
  mark("bend");    road(40, 70, 40, 4.1, -3);      // 5 Brachio Bend: round the meadow, the Brachio standing ahead
  mark("meadow");  road(0, 44, 0, 0, 0);           //   straight at him: he has lowered his head to the ground, jaws wide open
  mark("head");    road(0, 8, 0, 0, 0);            // 6 THE JAWS: in through his open mouth (the gateway), out the back of his skull
  mark("neck");    climb(66, 16, 0.42);            // 7 up his long neck from his head on the ground to his shoulders, high over the badlands
  { const g0 = 0.42; for (let k = 0; k < 16; k++) { const q = (k + 1) / 16; add(0, lastY() + g0 * SEG * (1 - q * q * (3 - 2 * q))); } }
  mark("back");    road(0, 34, 0, 0, 0);           // 8 along his back, over his shoulders and hips, the highest road in the game
  mark("tail");    road(0, 96, 0, 0, -lastY() / SEG);   // 9 and down his tail to its tip on the ground
  mark("tailend"); road(0, 12, 0, 0, 0);
  mark("hairpin"); road(40, 60, 40, 4.6, 0);   // 10 the Sage Hairpin: right round
  road(0, 16, 0, 0, 0);
  mark("field");   road(10, 30, 10, 0, 0);         // 12 the Fossil Field
  mark("ribs");    road(0, 96, 0, 0, 0);           // 13 THE T. REX RIBCAGE TUNNEL (the Brachio towering on your left)
  mark("exit");    road(0, 14, 0, 0, 0);           //   out past his half-buried skull
  mark("qpin");    road(40, 60, 40, -4.6, 0);      // 14 the Quarry Hairpin: left round the dig quarry
  mark("quarry");  road(30, 40, 30, 1.86, 0);      //    the Quarry S: plaster jackets, the little crane
  road(30, 40, 30, -1.86, 0);
  road(0, 20, 0, 0, 0);
  mark("corner");  road(30, 40, 30, 4.2, 0);       // 15 the Dinosaur Trail: skeleton statues, two right corners home
  mark("trail");   road(0, 50, 0, 0, 0);
  mark("corner2"); road(30, 40, 30, 4.2, 0);
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("home");    road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.hoodoos, at.river, "hoodoos"); zone(at.river, at.coulee, "river"); zone(at.coulee, at.bend, "coulee");
  zone(at.bend, at.neck, "meadow"); zone(at.neck, at.tailend, "brachio"); zone(at.tailend, at.hairpin, "sage");
  zone(at.hairpin, at.field, "sage"); zone(at.field, at.ribs, "field"); zone(at.ribs, at.exit, "ribs"); zone(at.exit, at.qpin, "field");
  zone(at.qpin, at.corner, "quarry"); zone(at.corner, N - 80, "trail");
  range(at.neck, at.back, (s) => { s.bone = "neck"; }); range(at.back, at.tail, (s) => { s.bone = "back"; }); range(at.tail, at.tailend, (s) => { s.bone = "tail"; });
  const yG = segs[at.neck].p1.world.y;   // the valley floor round the Brachio
  for (const s of segs) if (s.bone) s.up = Math.max(0, s.p1.world.y - yG);
  // the river: on your left along the flats, easing in and out
  const sm = (p) => p * p * (3 - 2 * p);
  range(at.river - 30, at.coulee + 10, (s, i) => { const a = sm(Math.min(1, (i - at.river + 30) / 40)), b = sm(Math.min(1, (at.coulee + 10 - i) / 40)); s.seaL = 2.3 + 30 * (1 - Math.min(a, b)); });
  // how far a kart can drive out: on the bones, just inside the knobbly joint kerbs; through the coulee and the ribs, inside the walls
  range(at.neck, at.tailend, (s) => { s.wall = s.bone === "neck" ? 0.9 : 1.2; });
  range(at.head - 2, at.neck, (s) => { s.wall = 1.15; });   // between his jaws
  range(at.coulee + 20, at.bend - 10, (s) => { s.wall = 1.62; });
  range(at.ribs, at.exit, (s) => { s.wall = 1.5; });

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 23; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // the ground cover everywhere off the bones: sage bushes, clumps of grass, cobbles of ironstone, little cottonwoods,
  // now one side, now the other, at different sizes and spacing (never a stamped row)
  for (let i = 0; i < N; i += 4 + Math.floor(rnd() * 4)) {
    const s = seg(i), z = s.zone; if (s.bone || z === "ribs" || z === "brachio") continue;
    if (i > at.head - 6 && i < at.neck + 2) continue;
    const sd = rnd() < 0.5 ? -1 : 1, r = rnd();
    if (sd < 0 && s.seaL < 6) continue;
    if (sd > 0 && Math.abs(i - at.field - 8) < 8) continue;   // keep clear of the Triceratops skull
    if (z === "coulee" && i > at.coulee + 20 && i < at.bend - 10) { if (r < 0.5) S(i, "hbsage" + (i % 3), sd * (1.35 + rnd() * 0.12)); continue; }
    if (r < 0.42) S(i, "hbsage" + Math.floor(rnd() * 3), sd * (1.45 + rnd() * 1.6));
    else if (r < 0.62) S(i, "hbgrass" + Math.floor(rnd() * 2), sd * (1.35 + rnd() * 0.9));
    else if (r < 0.74) S(i, "hbrock" + Math.floor(rnd() * 2), sd * (1.5 + rnd() * 1.4));
    else if (r < 0.8 && z !== "camp") S(i, "hbcot" + Math.floor(rnd() * 3), sd * (3.2 + rnd() * 2.2));
  }
  // 1 THE DIG CAMP: the gantry of two giant leg bones over the start, canvas tents, sieve tables, string-grid dig squares
  S(START, "hbgantry", 0, { wide: true, seg: START });
  for (const [d, k, x] of [[-8, "hbtent0", -3.1], [8, "hbsieve", 1.9], [22, "hbtent1", 3.3], [30, "hbgrid", -2.0], [44, "hbsieve", -1.95], [52, "hbtent0", 3.6],
    [66, "hbgrid", 2.3], [74, "hbtent1", -3.4], [86, "hbbarrow", 1.8], [N - 70, "hbtent1", 3.2], [N - 52, "hbgrid", -2.2], [N - 40, "hbsieve", 1.85], [N - 24, "hbtent0", -3.4]])
    S(START + d, k, x, { ph: d });
  S(START + 36, "hbsign", -1.75, { v: 0 });
  // 2 HOODOO ROW: real Drumheller hoodoos (Hoodoo Digs' own), singles and little groups, both sides, all sizes
  for (let k = 0, i = at.hoodoos + 4; i < at.river + 10; k++, i += 9 + Math.floor(rnd() * 8)) {
    const sd = k % 3 === 1 ? -1 : 1, big = rnd() < 0.3;
    S(i, big ? "hbhooc" + (k % 2) : "hbhoo" + (k % 4), sd * (big ? 3.4 + rnd() * 1.6 : 1.75 + rnd() * 1.4), { seg: i });
  }
  for (let i = at.start + 70; i < N; i += 140 + Math.floor(rnd() * 80)) { const s = seg(i); if (s.bone || s.zone === "ribs" || s.zone === "brachio") continue; S(i, "hbhooc" + (i % 2), (rnd() < 0.5 ? -1 : 1) * (7 + rnd() * 4), { seg: i }); }
  // the badlands all round: rounded banded hills (coal seams and all) near and far, hoodoo clusters of every size, and
  // fossils half-buried by the road everywhere off the bones
  for (let i = 0, k = 0; i < N; k++, i += 8 + Math.floor(rnd() * 7)) {
    const s = seg(i), z = s.zone; if (s.bone || z === "brachio" || z === "coulee") continue;
    const sd = k % 2 ? -1 : 1;
    S(i, "hbhill" + (k % 3), sd * (5.6 + rnd() * 5), { seg: i });
    if (rnd() < 0.45) S(i + 3, "hbhill" + ((k + 1) % 3), -sd * (8 + rnd() * 6), { seg: i + 3 });
  }
  for (let i = 30, k = 0; i < N; k++, i += 11 + Math.floor(rnd() * 10)) {
    const s = seg(i), z = s.zone; if (s.bone || z === "brachio" || z === "coulee" || z === "ribs" || z === "camp") continue;
    const sd = rnd() < 0.5 ? -1 : 1; if (sd < 0 && s.seaL < 9) continue;
    S(i, "hbhooc" + (k % 2), sd * (2.3 + rnd() * 2.2), { seg: i });
    if (rnd() < 0.6) S(i + 2, "hbhoo" + (k % 4), sd * (2.0 + rnd() * 0.6), { seg: i + 2 });
  }
  for (let i = 20, k = 0; i < N; k++, i += 18 + Math.floor(rnd() * 16)) {
    const s = seg(i), z = s.zone; if (s.bone || z === "brachio" || z === "coulee" || z === "ribs") continue;
    const sd = rnd() < 0.5 ? -1 : 1; if (sd < 0 && s.seaL < 6) continue;
    S(i, "hbbone" + (k % 3), sd * (1.5 + rnd() * 0.5), { seg: i });
  }
  // 3 THE RIVER FLATS: the river on your left past a strip of grey clay, cottonwoods along its bank, sage on your right
  for (let i = at.river; i < at.coulee; i += 11 + Math.floor(rnd() * 6)) {
    const s = seg(i); if (s.seaL > 8) continue;
    S(i, "hbcot" + Math.floor(rnd() * 3), -(s.seaL + 1.3 + rnd() * 1.6), { seg: i });
    if (rnd() < 0.5) S(i + 4, "hbcot" + Math.floor(rnd() * 3), 2.6 + rnd() * 2.4, { seg: i + 4 });
  }
  S(at.river + 60, "hbsign", 1.8, { v: 1 });
  // 4 AMMONITE COULEE: banded cliffs either side (one wall laid along the road), the giant ammonite and bones in the face
  range(at.coulee + 20, at.bend - 10, (s, i) => { if ((i - at.coulee) % 4 === 0) { S(i, "hbcliff0", -1.75); S(i, "hbcliff0", 1.75); } });
  S(at.coulee + 70, "hbammo", 1.72, { seg: at.coulee + 70 });
  S(at.coulee + 132, "hbinset", -1.72, { v: 0 }); S(at.coulee + 196, "hbinset", 1.72, { v: 1 }); S(at.coulee + 160, "hbinset", -1.72, { v: 2 });   // v2: a log of petrified wood
  // 5 BRACHIO BEND: the meadow, the Brachio himself standing ahead (the road you'll drive is his bones)
  S(at.meadow + 10, "hbjsign", -1.7); S(at.meadow + 10, "hbjsign", 1.7);
  // 6 THE JAWS: his skull head-on, lying on the ground, jaws wide open: the gateway (Jaime 2026-12-27)
  S(at.head + 2, "hbjaws", 0, { wide: true, seg: at.head + 2 });
  // 7-9 THE BRACHIOSAURUS: his neck's thin ribs and forked neural spines, his shoulder blades then hip blades standing up
  // at the sides, the rib tops curving out and down past the edge, his legs down to the valley floor, the tail's side processes
  const B = { tail: at.tail, back: at.back, neck: at.neck, skull: 1e9, lip: -1e9, end: at.tailend, yG };
  for (const sd of [-1, 1]) {
    S(at.back + 4, "hbleg", sd * 1.85, { seg: at.back + 4, sd, front: true, floor: yG });   // his legs, standing on the valley floor
    S(at.back + 28, "hbleg", sd * 1.95, { seg: at.back + 28, sd, front: false, floor: yG });
  }
  for (let i = at.back + 2; i < at.back + 34; i += 5) for (const sd of [-1, 1]) S(i, "hbspine", sd * 1.1, { seg: i, sd });   // the spines along his back
  for (let i = at.tail + 4; i < at.tailend - 4; i += 6) for (const sd of [-1, 1]) S(i, "hbchev", sd * 0.98, { seg: i, sd, n: (i - at.tail) / 6 });   // the tail's little side processes
  for (let i = at.neck + 6; i < at.back - 2; i += 4) for (const sd of [-1, 1]) S(i, "hbcerv", sd * 0.98, { seg: i, sd });   // the neck's thin ribs
  for (let i = at.neck + 2; i < at.back - 2; i += 4) for (const sd of [-1, 1]) S(i, "hbspine", sd * 1.08, { seg: i, sd });   // neural spines
  // far below, the valley floor round him: banded hills, hoodoo clusters, cottonwoods, sage, a dig camp, so you feel how high you are
  for (let i = at.neck + 34, k = 0; i < at.tail + 60; i += 8, k++) S(i, "hbhill" + (k % 3), (k % 2 ? -1 : 1) * (9 + (k % 3) * 3), { seg: i, floor: yG });
  for (const [d, kk, x] of [[50, "hbtent0", -5], [54, "hbsieve", -3.8], [110, "hbtent1", 5.5], [114, "hbgrid", 4.2]]) S(at.neck + d, kk, x, { seg: at.neck + d, floor: yG });
  for (let i = at.neck + 34, k = 0; i < at.tail + 60; i += 2 + Math.floor(rnd() * 3), k++) {   // (only once you are well up: tall ones by his foot would stand over you)
    const sd = k % 2 ? -1 : 1, r = rnd(), kind = r < 0.4 ? "hbhooc" + (k % 2) : r < 0.62 ? "hbhoo" + (k % 4) : r < 0.85 ? "hbcot" + (k % 3) : "hbsage" + (k % 3);
    S(i, kind, sd * (2.6 + rnd() * 8), { seg: i, floor: yG });
  }
  // 10 down off his tail: hoodoos and sage either side as you come back to the ground
  for (let i = at.tailend; i < at.hairpin; i += 5 + Math.floor(rnd() * 4)) { const sd = rnd() < 0.5 ? -1 : 1; S(i, rnd() < 0.45 ? "hbrock" + Math.floor(rnd() * 2) : "hbsage" + Math.floor(rnd() * 3), sd * (1.4 + rnd() * 1.8)); }
  for (const [d, x, v] of [[6, -2.4, 2], [14, 2.6, 0]]) S(at.tailend + d, "hbhooc" + (v % 2), x, { seg: at.tailend + d });
  // 11 THE SAGE HAIRPIN: chevrons, sage, a cottonwood or two
  // 12 THE FOSSIL FIELD: the Triceratops skull poking out, a row of Stegosaurus plates, half-dug bones, little flags
  for (const [d, k, x] of [[-30, "hbtent1", -3.6], [-24, "hbsieve", -2.1], [-18, "hbgrid", 2.2], [24, "hbtent0", -3.5], [28, "hbbarrow", -1.9], [36, "hbsieve", 2.05]]) S(at.field + d, k, x, { seg: at.field + d, ph: d });   // the field's dig site
  S(at.field + 8, "hbtrike", 2.6, { seg: at.field + 8 }); S(at.field + 30, "hbplates", -2.5, { seg: at.field + 30 });
  for (const [d, x, k] of [[-12, -1.9, "hbdug0"], [2, -2.2, "hbflag"], [18, 1.85, "hbdug1"], [40, 1.9, "hbflag"], [44, -1.9, "hbdug0"], [N, 0, null]]) if (k) S(at.field + d, k, x, { ph: d });
  // 13 THE T. REX RIBCAGE TUNNEL: in at his hips (the pelvis arch), 10 pairs of ribs arching over the road with his spine
  // along the top, his folded legs and little arms beside you, out past his neck to the skull, half-buried by the exit.
  // The Brachio towers far off on your left all the way through.
  const R0 = at.ribs + 4;
  S(R0, "hbrpelvis", 0, { wide: true, seg: R0 });
  for (const sd of [-1, 1]) S(R0 + 6, "hbrleg", sd * 2.15, { seg: R0 + 6, sd });
  for (let k = 0; k < 10; k++) { const i = R0 + 14 + k * 7; S(i, "hbrrib", 0, { wide: true, seg: i, n: k }); }
  for (let i = R0 + 10; i < R0 + 88; i += 7) S(i + 3, "hbrspine", 0, { wide: true, seg: i + 3, n: (i - R0) / 7 });
  for (const sd of [-1, 1]) S(R0 + 80, "hbrarm", sd * 1.56, { seg: R0 + 80, sd });   // his tiny arms, at the front of his ribcage
  S(at.exit + 4, "hbrneck", 2.4, { seg: at.exit + 4 }); S(at.exit + 12, "hbrskull", 3.3, { seg: at.exit + 12 });
  // 14 THE QUARRY: plaster jackets on pallets, the little yellow crane lifting one, tool racks, string grids
  for (const [d, x, k] of [[60, 2.1, "hbjacket"], [80, -2.4, "hbgrid"], [100, 2.2, "hbbarrow"], [130, -2.2, "hbjacket"], [150, 3.4, "hbcrane"], [176, -2.0, "hbjacket"], [196, 2.0, "hbsieve"], [220, -3.4, "hbtent1"]])
    S(at.qpin + d, k, x, { seg: at.qpin + d, ph: d });
  // 15 THE DINOSAUR TRAIL: Hoodoo Digs' own skeletons on plinths, both sides, each its own
  for (const [d, x, v] of [[10, 2.6, "trex"], [34, -2.7, "stego"], [56, 2.8, "trike"], [74, -2.6, "para"], [92, 2.7, "ankylo"]])
    S(at.trail + d - 20, "hbstatue", x, { seg: at.trail + d - 20, v });
  S(at.trail + 4, "hbsign", 1.75, { v: 2 });
  // the playground pieces: the raptor claws arching over the trail's start, a big dinosaur's footprints down the trail,
  // and the Stegosaurus plate slalom round the Quarry S (plates hard by the road on the inside of each turn)
  S(at.corner + 104, "hbclaws", 0, { wide: true, seg: at.corner + 104 });
  for (let i = at.trail + 8, k = 0; i < at.trail + 48; i += 5, k++) for (let p = 0; p < 3; p++) seg(i + p).print = { sd: k % 2 ? 1 : -1, part: p };
  for (let i = at.quarry + 6, k = 0; i < at.quarry + 196; i += 14, k++) { const c = seg(i + 4).curve; if (Math.abs(c) < 0.4) continue; S(i, "hbplate" + (k % 2), (c > 0 ? 1 : -1) * 2.2, { seg: i }); }
  // signs: bend chevrons on every proper bend (not on the bones)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 1.5 && Math.abs(p) < 1.5 && !seg(i + 6).bone && seg(i + 6).zone !== "coulee") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.45 : 1.45);
  }

  // ---------- the jump (js/jumps.js): off the Brachio's domed crest ----------
  const jumps = [];   // (no jump now: in through his jaws, up his neck, along his back and down his tail)

  // item parcels, golden ammonites and boost pads (on the meadow)
  const parcels = [];
  for (const i of [at.start + 84, at.river + 70, at.meadow + 20, at.field + 20, at.quarry + 60]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1, step) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * (step || 5), x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.hoodoos + 50, 5, 0.5, 0.5);          // the inside of Hoodoo Row
  line(at.coulee + 60, 6, 0.55, -0.55);        // across the coulee's S
  line(at.neck + 18, 6, 0, 0, 5);              // up the middle of his neck
  line(at.ribs + 30, 6, -0.45, 0.45, 8);       // through the ribcage
  line(at.quarry + 24, 5, -0.5, -0.5);         // the quarry
  line(at.trail + 22, 5, 0.45, 0.45);          // the trail
  const pads = [];
  for (const [k, x] of [[10, -0.3], [40, 0.3]]) pads.push({ seg: at.bend + k, x, len: 4 });   // round Brachio Bend (not on the jaws approach: the speed lines would hide his skull)   // on the meadow, a run-up for his tail (not on the climb: the speed lines would hide his head)

  // ---------- the little map: walk the bends, then bend the walk shut (as track.js does) ----------
  let total = 0; for (const s of segs) total += s.curve;
  const kk = (Math.PI * 2) / total; let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // test: true and cup -1: not in any cup or the Single Race list yet; ?track=hoodoo opens it (game.js, marked HOODOO)
  const T = { id: "hoodoo", theme: "hoodoo", song: "hoodoo", cup: -1, test: true, name: "Hoodoo Badlands", blurb: "In through the Brachiosaurus's jaws, up his neck and down his tail",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({}, at), brachio: B, jumps,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
