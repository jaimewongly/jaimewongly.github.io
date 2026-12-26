// Toot Toot Rally: Giant Library (a track of Cup 5, "Magic Nights"), a cozy library at night, lit by
// lamplight, and you are tiny: the shelves tower like cliffs, the desk is a canyon and the books are bridges.
// Built like the other tracks (js/track.js, js/track-pirate.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-library.js knows what to draw there.
// The lap: down the reading room on a long carpet runner (the reading tables and their green lamps on your right), round
// THE READING NOOK (the wingback chair, the tea table, the banker's lamp glowing), down the aisle between towering
// shelves (under the book arches, past the rolling ladder and the bookworm, through the toppling dominoes), up THE
// SPIRAL STAIRCASE round and round its column of books, out across the writing desk (THE INKWELL AND QUILL, the
// spinning globe, the candle, pencils rolling and the eraser sliding), through THE TUNNEL in a great stack of books,
// across THE GIANT OPEN BOOK, a bridge from the desk to the window sill, its pages fluttering and its pop-ups springing
// up as you pass (the pop-up castle you drive through, pop-up trees; the book dragon perched on it), along the window sill
// (the great window, the starry night and the moon), down THE RULER to the floor and through THE GRANDFATHER CLOCK's
// base, its pendulum swinging over your head, and home.
// Drops: s.edgeL / s.edgeR = where the floor under you stops, in road half-widths (99: none that side); past it is the
// library floor far below.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "room", deck: false, alt: 0, edgeL: 99, edgeR: 99,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the reading room: the start straight on the carpet runner
  mark("nook");    road(30, 60, 30, 1.8, 0);       // round the reading nook to the right
  mark("aisle");   road(20, 150, 20, -1.1, 0);     // down the aisle between the towering shelves
  mark("spiral");  road(30, 280, 30, -3.5, 18);    // THE SPIRAL STAIRCASE: round and round, up to the desk top
  mark("desk");    road(30, 100, 30, 1.5, 0); road(20, 80, 20, -1.8, 0);   // the desk-top canyon
  mark("tunnel");  road(10, 90, 10, 0.8, 0);       // the tunnel through the stack of books
  mark("book");    road(0, 60, 0, 0, -0.5); road(0, 60, 0, 0, 0.5);       // THE GIANT OPEN BOOK: down into its gutter and up again
  mark("sill");    road(30, 90, 30, -1.6, 0);      // along the window sill
  mark("ruler");   road(0, 120, 0, 0, -18);        // down the ruler to the floor
  mark("clock");   road(0, 60, 0, 0, 0);           // through the grandfather clock
  mark("home");    road(30, 90, 30, 2.0, 0);       // round the reading room, home
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");   road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.nook, at.aisle, "nook"); zone(at.aisle, at.spiral, "aisle"); zone(at.spiral, at.desk, "spiral"); zone(at.desk, at.tunnel, "desk");
  zone(at.tunnel, at.book, "tunnel"); zone(at.book, at.sill, "book"); zone(at.sill, at.ruler, "sill"); zone(at.ruler, at.clock, "ruler");
  zone(at.clock, at.home, "clock"); zone(at.home, N, "room");
  const TOP = segs[at.desk].p1.world.y;
  for (const s of segs) s.alt = Math.max(0, Math.min(1, s.p1.world.y / TOP));   // how high up (0 the floor, 1 the desk top)
  const sm = (p) => p * p * (3 - 2 * p);
  // the drops: off the stair's banister, off the book's head and tail, off the sill, off the ruler's edges
  range(at.spiral + 30, at.desk, (s) => { s.edgeR = 1.5; });
  range(at.book, at.sill, (s, i) => { const k = i - at.book; s.edgeL = s.edgeR = 3.3 + (k < 8 ? 10 * (1 - sm(k / 8)) : 0); });
  range(at.sill, at.ruler, (s, i) => { s.edgeR = 2.5 + (i - at.sill < 10 ? 10 * (1 - sm((i - at.sill) / 10)) : 0); });
  range(at.ruler, at.clock, (s, i) => { s.edgeL = s.edgeR = 1.3; });
  range(at.spiral, at.desk, (s) => { s.deck = true; s.wall = 1.34; });
  range(at.ruler, at.clock, (s) => { s.deck = true; s.wall = 1.2; });
  range(at.aisle, at.spiral, (s) => { s.wall = 1.7; });
  range(at.desk, at.tunnel, (s) => { s.wall = 1.6; });
  range(at.tunnel, at.book, (s) => { s.wall = 1.42; });
  range(at.book, at.sill, (s) => { s.wall = 1.62; });
  range(at.sill, at.ruler, (s) => { s.wall = 1.55; });
  range(at.clock, at.clock + 30, (s) => { s.wall = 1.45; });
  for (const s of segs) if (!s.wall) s.wall = 1.62;   // the room and the nook: the shelves and tables stand just past it

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // the towering bookshelves: a panel of shelves every 3 pieces (four designs, so no two neighbours match)
  let pv = 0;
  const shelves = (a, b, x, step) => { for (let i = a; i < b; i += step || 3) S(i, "libshelf" + (pv++ % 4), x, { seg: i }); };
  // THE READING ROOM (start, home): shelves on your left, the long reading tables with their green lamps on your right,
  // floor lamps, firefly jars on little stools, a footstool and a basket of scrolls
  const room = (a, b) => {
    shelves(a, b, -2.75);
    for (let i = a + 4, k = 0; i < b - 6; i += 22, k++) {
      S(i, "libtable", 3.3, { ph: i * 0.31, seg: i });
      if (k % 2 === 0) S(i + 11, "libflamp", 1.85, { ph: i * 0.2 });
      else S(i + 11, "libjar", 1.75, { ph: i * 0.7, v: k % 3 });
    }
  };
  room(0, at.nook);
  room(at.home + 10, N);
  // the reading room's floor (Mr. Picky pass): piles of books left about, a big floor cushion with a book and cocoa,
  // pencils, teacups: something every few pieces either side, at every distance
  let fv = 0;
  const floorBits = (a, b, both) => {
    for (let i = a + 7; i < b - 4; i += 11, fv++) {
      if (Math.abs(i - START) < 6) continue;
      const k = fv % 6;
      if (k === 0 || k === 3) S(i, "libpile" + (fv % 3), 2.05);
      else if (k === 1) S(i, "libcush" + (fv % 2), 2.35);
      else if (k === 2) S(i, "libpens", 2.2);
      else if (k === 4) S(i, "libcup", 1.95, { ph: i });
      else S(i, "libpile" + ((fv + 1) % 3), 2.6);
      if (both && fv % 2 === 0) S(i + 5, fv % 4 === 0 ? "libpile" + ((fv >> 1) % 3) : "libcup", -1.95, { ph: i });
    }
  };
  floorBits(0, at.nook, true); floorBits(at.home + 10, N, true); floorBits(at.clock + 34, at.home + 10, true);
  S(at.start + 60, "libbglobe", 3.0, { ph: 0 });
  S(at.home + 126, "libbglobe", -2.95, { ph: 2 });
  // THE READING NOOK: the wingback chair, the tea table set with china, cookies and a teapot, the banker's lamp on its
  // side table, a basket of wool, a footstool, a stack of books; the shelves go on on your left
  shelves(at.nook, at.aisle, -2.75);
  S(at.nook + 20, "libbanker", 2.7, { seg: at.nook + 20, ph: 0 });
  S(at.nook + 38, "libchair", 3.2, { seg: at.nook + 38 });
  S(at.nook + 56, "libtea", 2.7, { seg: at.nook + 56, ph: 1 });
  S(at.nook + 74, "libfoot", 2.2);
  S(at.nook + 84, "libstack1", 2.6);
  S(at.nook + 96, "libjar", 1.75, { ph: 3, v: 1 });
  S(at.nook + 106, "libflamp", 1.9, { ph: 2 });
  S(at.nook - 6, "libnsign", 2.0);
  S(at.nook + 30, "libcush1", 2.1); S(at.nook + 66, "libpile0", 2.0); S(at.nook + 92, "libpens", 2.2); S(at.nook + 47, "libpile2", -1.95); S(at.nook + 79, "libcup", -1.9, { ph: 4 });
  // THE AISLE: towering shelves both sides, two book arches spanning it over your head, the rolling ladder gliding to and
  // fro on the right, the bookworm peeking out of a gap, brass beetle bookends, firefly jars, the dominoes
  shelves(at.aisle, at.spiral + 6, -2.75); shelves(at.aisle + 1, at.spiral + 6, 2.75);
  for (const k of [34, 120]) S(at.aisle + k, "libarch", 0, { wide: true, seg: at.aisle + k, ph: k });
  S(at.aisle + 70, "libladder", 2.3, { ph: 0 });
  S(at.aisle + 150, "libladder", -2.3, { ph: 2 });
  S(at.aisle + 96, "libworm", -1.98, { ph: 0 });
  S(at.aisle + 176, "libworm", 1.98, { ph: 2 });
  for (let i = at.aisle + 14; i < at.spiral - 6; i += 30) S(i, "libjar", (i % 60 < 30 ? 1 : -1) * 1.9, { ph: i * 0.3, v: (i / 30 | 0) % 3 });
  S(at.aisle - 4, "libdsign", -2.0);
  for (const [k, x, v] of [[22, 1.95, 1], [84, -1.95, 2], [110, 1.95, 0], [164, -1.95, 1]]) S(at.aisle + k, "libpile" + v, x);
  // THE SPIRAL STAIRCASE: the column of books on your left (a panel every 3 pieces), the banister on your right (a
  // turned baluster every 3), a candle sconce now and then; the staircase itself rising ahead as you reach it
  S(at.spiral + 4, "libstair", -2.2, { seg: at.spiral + 4 });
  range(at.spiral, at.desk, (s, i) => {
    const k = i - at.spiral;
    if (k % 3 === 0 && k > 8) S(i, "libcol" + ((k / 3) % 3), -2.3);
    if (k % 3 === 1 && k > 26) S(i, "librail", 1.42);
    if (k % 27 === 14 && k > 26) S(i, "libsconce", -1.5, { ph: i * 0.4 });
  });
  S(at.spiral - 8, "libssign", 2.0);
  // THE DESK: the desk's green leather and walnut, walls of stacked books either side (the canyon), THE INKWELL with its
  // quill, the candle flickering, the spinning globe, a pencil pot, the hourglass, spectacles, a teacup, paper planes
  const canyon = (a, b, side, x0) => {
    for (let i = a, k = 0; i < b; i += 5, k++) S(i, "libstack" + ((k + (side > 0 ? 1 : 0)) % 3), side * (x0 + ((k * 7) % 5) * 0.12), { seg: i });
  };
  canyon(at.desk + 2, at.desk + 96, -1, 2.55); canyon(at.desk + 150, at.tunnel, -1, 2.55);
  canyon(at.desk + 50, at.desk + 140, 1, 2.6); canyon(at.desk + 200, at.tunnel, 1, 2.6);
  S(at.desk + 172, "libink", 3.1, { seg: at.desk + 172, ph: 0 });
  S(at.desk + 24, "libcandle", 2.0, { ph: 1 });
  S(at.desk + 132, "libcandle", -2.0, { ph: 2 });
  S(at.desk + 186, "libglobe", -2.9, { ph: 1 });
  S(at.desk + 40, "libpot", 2.0);
  S(at.desk + 76, "libhour", 1.95, { ph: 0 });
  S(at.desk + 120, "libmag", -2.1);
  S(at.desk + 226, "libcup", 1.9, { ph: 0 });
  S(at.desk + 12, "libpsign", -2.0);
  S(at.desk + 138, "libesign", 2.0);
  // THE TUNNEL: the great stack of books with the tunnel through it, then a frame of books every 2 pieces inside,
  // fireflies in little jars hanging from the lintels
  S(at.tunnel, "libmouth", 0, { wide: true, seg: at.tunnel });
  for (let i = at.tunnel + 2; i < at.book; i += 2) S(i, "librib", 0, { wide: true, v: ((i - at.tunnel) / 2) % 2, seg: i, ph: i });
  // THE OPEN BOOK: pages fluttering up along its edges, pop-ups springing up as you come (trees, the castle you drive
  // through, the little dragon), the ribbon bookmark trailing over the edge, the gilt edges of the pages
  for (let i = at.book + 8; i < at.sill - 6; i += 18) { S(i, "libflut", -(2.6 + (i % 3) * 0.12), { ph: i * 0.7 }); S(i + 4, "libflut", 2.6 + (i % 2) * 0.15, { ph: i * 0.9 + 1 }); }
  for (const [k, x, v] of [[14, -2.3, 0], [22, 2.3, 1], [34, -2.4, 2], [76, 2.35, 0], [90, -2.3, 1], [104, 2.4, 2]]) S(at.book + k, "libptree" + v, x, { pop: 1, seg: at.book + k, ph: k });
  S(at.book + 58, "libpcastle", 0, { wide: true, pop: 1, seg: at.book + 58 });
  S(at.book + 46, "libpdragon", 2.6, { seg: at.book + 46, ph: 0 });   // the book dragon, perched on the page
  S(at.book + 96, "libphouse", -2.45, { pop: 1, seg: at.book + 96 });
  S(at.book + 2, "libribbon", 2.9);
  S(at.tunnel - 10, "libbsign", 2.0);
  for (const k of [18, 100]) S(at.book + k, "libparch", 0, { wide: true, seg: at.book + k, ph: k });
  // THE WINDOW SILL: the great arched window on your left (the starry night and the moon in it), its curtains, potted
  // plants, firefly jars, the telescope looking out; the drop to the floor on your right
  for (let i = at.sill, n = 0; i < at.ruler; i += 3, n++) { S(i, "libpane" + (n === 24 ? 1 : n % 4 === 2 ? 2 : 0), -2.6); if (n % 12 === 0) S(i + 1, "libcurtain", -2.15); }
  for (const [k, x, kind] of [[16, -2.15, "libplant0"], [38, -1.8, "libjar"], [58, 1.8, "libjar"], [92, -2.15, "libplant1"], [112, -2.3, "libscope"], [130, -1.8, "libjar"], [142, -2.15, "libplant0"]]) S(at.sill + k, kind, x, { ph: k * 0.4, v: k % 3 });
  S(at.sill - 4, "libwsign", -2.0);
  // THE RULER: its edge markings slide by; paper planes glide down beside you
  for (let i = at.ruler + 10; i < at.clock - 10; i += 26) S(i, "libplane", (i % 52 < 26 ? -1 : 1) * 2.4, { ph: i * 0.5, fly: 1 });
  S(at.ruler - 2, "librsign", 1.7);
  // THE GRANDFATHER CLOCK: you drive through its base, the pendulum swinging in its case over your head
  S(at.clock + 26, "libclock", 0, { wide: true, seg: at.clock + 26, ph: 0 });
  S(at.clock + 4, "libcsign", -2.0);
  shelves(at.clock - 4, at.home + 10, -2.75);
  for (let i = at.clock + 34; i < at.home + 10; i += 14) S(i, "libjar", 1.8, { ph: i, v: i % 3 });
  // paper planes gliding over the room and the nook
  for (const k of [40, 130, 210, 300]) S(k, "libplane", (k % 2 ? 1 : -1) * 1.2, { ph: k * 0.3, fly: 1, high: 1 });
  // signs: bend chevrons on every proper bend (not round the stair, whose banister says it all)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 1.6 && Math.abs(p) < 1.6 && z !== "spiral" && z !== "tunnel" && z !== "book") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- obstacles: toppling dominoes in the aisle and the room, pencils rolling across the desk, the eraser ----------
  // Dominoes: a row of seven standing across the road, always with a gap two wide somewhere (seen from far off). As you
  // come, the chain topples on from the gap, two more falling flat away from you: the gap opens wider. A standing one
  // bonks you ("Clack!", a spin) and falls over; fallen ones are flat and safe. They stand back up for the next lap.
  // Pencils: each site plans its roll every lap (on or off, where, which way, how fast), timed so it's crossing as you
  // arrive: always seen coming, and it rolls on off the far side. The eraser slides to and fro across the desk all race.
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const PR = 0.22, DOM = 7, DX = 0.29, DW = 0.11, ER = 0.24;
  const PW = ["Bonk!", "Bonk!", "Thud!", "Oof!"], DWD = ["Clack!", "Clack!", "Clonk!"], EW = ["Boing!", "Squish!", "Boing!"];
  const PSITES = [[at.desk + 30, 26], [at.desk + 86, 24], [at.desk + 200, 26]].map(([a, span]) => ({ a, span }));
  const DSITES = [at.aisle + 52, at.aisle + 142, at.home + 60].map((a) => ({ a }));
  const ESITES = [{ seg: at.desk + 150, ph: 0, v: 0.52 }, { seg: at.desk + 236, ph: 1.6, v: 0.6 }];
  const list = [];
  let passes = 0;
  function planP(site) {
    site.pass = (site.pass || 0) + 1;
    site.on = Math.random() < [0.55, 0.7, 0.8, 0.8][Math.min(3, site.pass - 1)];
    site.seg = site.a + Math.floor(Math.random() * site.span);
    site.z = site.seg * SEG + SEG / 2;
    site.dir = Math.random() < 0.5 ? -1 : 1;
    site.v = 0.75 + Math.random() * 0.4;
    site.state = site.on ? "armed" : "spent";
  }
  function planD(site) {   // stand the row back up, with its gap somewhere new
    site.gap = 1 + Math.floor(Math.random() * (DOM - 3));   // the gap: slots gap and gap + 1
    site.dir = site.gap < 2 ? 1 : site.gap > DOM - 4 ? -1 : (Math.random() < 0.5 ? -1 : 1);   // which way the chain topples on
    site.state = "armed";
    for (let n = 0; n < DOM; n++) {
      let o = site.doms[n];
      if (!o) { o = { obst: true, kind: "domino", n, site, z: site.a * SEG + SEG / 2 + (n % 2) * 18, x: (n - (DOM - 1) / 2) * DX, hits: new Set(), dodge: new Map(), c: n % 3 }; site.doms[n] = o; }
      o.fall = n === site.gap || n === site.gap + 1 ? 1 : 0; o.fallT = -1; o.wob = 0; o.hits.clear(); o.dodge.clear();
      o.pips = [1 + ((n * 5 + site.gap * 3) % 6), 1 + ((n * 3 + 2) % 6)];
    }
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of PSITES) { s.pass = 0; s.near = false; planP(s); }
    for (const s of DSITES) { s.doms = s.doms || []; s.near = false; planD(s); for (const o of s.doms) list.push(o); }
    for (const s of ESITES) list.push(s.o = { obst: true, kind: "eraser", z: s.seg * SEG + SEG / 2, x: Math.sin(s.ph) * 0.95, ph: s.ph, v: s.v, t: s.ph * 3, hits: new Set(), dodge: new Map(), squash: 0 });
  }
  function spawnP(site) {
    if (list.filter((o) => o.kind === "pencil").length >= 4) return;
    const side = site.dir > 0 ? -1 : 1;
    list.push({ obst: true, kind: "pencil", z: site.z, x: side * 2.4, dir: site.dir, v: site.v * 1.6, rot: Math.random() * 6, life: 0, bounce: 0, c: (Math.random() * 4) | 0, hits: new Set(), dodge: new Map() });
  }
  const free = (k, ctx) => k.hit || (k.isPlayer && ctx.rescued()) || (k.air && k.air.wy);
  function step(dt, ctx) {
    const me = ctx.player; if (!me) return;
    for (const s of PSITES) {
      const dz = ((s.z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2) {
        const tArr = dz / Math.max(5000, me.speed), tRoll = (2.4 - 1) / (s.v * 1.6);
        if (tArr <= tRoll + 0.3) { spawnP(s); s.state = "spent"; }
      }
      const dzEnd = (((s.a + s.span) * SEG - me.z) % LEN + LEN) % LEN;
      if (dzEnd < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planP(s); }
    }
    for (const s of DSITES) {
      const z = s.a * SEG + SEG / 2, dz = ((z - me.z) % LEN + LEN) % LEN;
      if (s.state === "armed" && dz < LEN / 2 && dz / Math.max(5000, me.speed) < 1.5) {   // the chain topples on from the gap
        s.state = "spent";
        for (let k = 1; k <= 2; k++) { const n = s.dir > 0 ? s.gap + 1 + k : s.gap - k, o = s.doms[n]; if (o && o.fall === 0 && o.fallT < 0) o.fallT = -0.16 * k; }
      }
      if (((z + 2400 - me.z) % LEN + LEN) % LEN < LEN / 2) s.near = true;
      else if (s.near) { s.near = false; passes++; planD(s); }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (o.kind === "domino") {
        if (o.fallT < 0 && o.fallT > -1) { o.fallT += dt; if (o.fallT >= 0) o.fallT = 0; }
        else if (o.fallT >= 0 && o.fall < 1) { o.fall = Math.min(1, o.fall + dt * (0.6 + o.fall * 5)); }
        if (o.wob > 0) o.wob = Math.max(0, o.wob - dt * 2);
        if (o.fall > 0.25) continue;
        for (const k of ctx.karts) {
          if (free(k, ctx) || o.hits.has(k)) continue;
          if (Math.abs(wrapZ(o.z - k.z)) > 200) continue;
          if (Math.abs(k.x - o.x) > DW + 0.1) continue;
          o.hits.add(k); if (o.fallT < 0) o.fallT = 0;   // it topples over
          ctx.hit(k, "weed"); if (k.word) k.word.text = DWD[Math.floor(Math.random() * DWD.length)];
        }
        continue;
      }
      if (o.kind === "eraser") {   // to and fro across the desk, a little squash at each end
        o.t += dt; const prev = o.x; o.x = Math.sin(o.t * o.v + o.ph) * 0.95;
        o.dir = Math.sign(o.x - prev) || 1; o.squash = Math.max(0, 1 - Math.abs(Math.cos(o.t * o.v + o.ph)) * 4);
        for (const k of ctx.karts) {
          if (free(k, ctx)) { o.hits.delete(k); continue; }
          if (Math.abs(wrapZ(o.z - k.z)) > 230 || Math.abs(k.x - o.x) > ER + 0.1) { if (Math.abs(wrapZ(o.z - k.z)) > 1200) o.hits.delete(k); continue; }
          if (o.hits.has(k)) continue;
          o.hits.add(k); ctx.hit(k, "weed"); if (k.word) k.word.text = EW[Math.floor(Math.random() * EW.length)];
        }
        continue;
      }
      o.life += dt;
      o.x += o.dir * o.v * dt; o.rot += o.dir * o.v * dt * 5;
      o.bounce = Math.abs(Math.sin(o.life * 5)) * Math.max(0, 1 - o.life * 0.25) * 0.4;
      if ((Math.abs(o.x) > 2.6 && o.life > 1) || o.life > 9) { list.splice(i, 1); continue; }
      for (const k of ctx.karts) {
        if (free(k, ctx) || o.hits.has(k)) continue;
        if (Math.abs(wrapZ(o.z - k.z)) > 260) continue;
        if (Math.abs(k.x - o.x) > PR + 0.08) continue;
        o.hits.add(k);
        ctx.hit(k, "weed");
        if (k.word) k.word.text = PW[Math.floor(Math.random() * PW.length)];
      }
    }
  }
  // the friends see them coming too (most of the time): behind a pencil, through the dominoes' gap, round the eraser
  function dodge(k, target) {
    for (const o of list) {
      const dz = wrapZ(o.z - k.z);
      if (dz < -1000 && dz > -4000) o.dodge.delete(k);
      if (dz < 150 || dz > 6000) continue;
      if (o.kind === "domino") {
        if (o.n !== 0) continue;   // the row as one: aim for the middle of the gap
        let ok = o.dodge.get(k); if (ok == null) { ok = Math.random() < 0.45 + 0.5 * k.ai.skill; o.dodge.set(k, ok); } if (!ok) continue;
        const s = o.site, gx = (s.gap + 0.5 - (DOM - 1) / 2) * DX;
        if (Math.abs(target - gx) > 0.12) target = Math.max(-0.88, Math.min(0.88, gx));
        continue;
      }
      const tA = dz / Math.max(3000, k.speed);
      const ox = o.kind === "eraser" ? Math.sin((o.t + tA) * o.v + o.ph) * 0.95 : o.x + o.dir * o.v * tA;
      if (Math.abs(ox) > 1.3 || Math.abs(ox - target) > 0.5) continue;
      let ok = o.dodge.get(k);
      if (ok == null) { ok = Math.random() < 0.35 + 0.55 * k.ai.skill; o.dodge.set(k, ok); }
      if (!ok) continue;
      if (o.kind === "pencil") target = Math.max(-0.88, Math.min(0.88, ox - o.dir * 0.6));   // go behind it
      else { const sd = ox > 0.2 ? -1 : ox < -0.2 ? 1 : (k.x <= ox ? -1 : 1); target = Math.max(-0.88, Math.min(0.88, ox + sd * 0.62)); }
    }
    return target;
  }

  // item parcels, golden quills and boost pads (down the ruler, across the book)
  const parcels = [];
  for (const i of [at.start + 104, at.aisle + 100, at.desk + 130, at.sill + 40]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, -0.45, -0.45);
  line(at.aisle + 70, 6, 0.4, -0.4);
  line(at.spiral + 90, 6, -0.6, -0.6);      // the inside line round the stair
  line(at.spiral + 230, 6, -0.6, -0.6);
  line(at.desk + 100, 5, 0.45, 0.45);
  line(at.tunnel + 40, 6, 0, 0);            // through the book tunnel
  line(at.book + 66, 5, 0, 0);              // through the pop-up castle
  line(at.sill + 90, 5, 0.4, -0.2);
  line(at.ruler + 40, 6, 0, 0);
  line(at.home + 40, 5, 0.45, 0.45);
  const pads = [];
  for (const [k, x] of [[20, 0], [50, 0.4], [80, -0.4]]) pads.push({ seg: at.ruler + k, x, len: 4 });
  for (const [k, x] of [[28, -0.35], [86, 0.35]]) pads.push({ seg: at.book + k, x, len: 4 });

  // ---------- the little map (the stair shows as a loop and a quarter) ----------
  let spiralCurve = 0; range(at.spiral, at.desk, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2 * 1.25) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // cup 5, "Magic Nights" (js/cup.js), after Snowy Holiday Village
  const T = { id: "library", theme: "library", song: "library", cup: 5, name: "Giant Library", blurb: "Race across a giant open book",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, TOP,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
