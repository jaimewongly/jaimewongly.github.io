// Toot Toot Rally: Tiny in My Room. Shrunk to ladybug size, racing round YOUR OWN room from the arcade (My Room in the
// Cottage, arcade/js/room-cottage2.js): js/scenery-room.js reads your saved picks (cozy.rooms.v1, cottage2) and dresses
// the whole track in them, the quilt, the wallpaper, the rug, the floor, the curtains, the hat on the bedpost, the stuffy
// on the pillow and the thing in the corner. The lap and everything that matters for racing are the same for everyone.
// Built like the other tracks (js/track.js): a list of short road pieces with a bend and a height each.
// Scale: one road piece (200 units) is 4.5 mm of the room, so a kart (380 units) is about 9 mm.
// The lap: RUG START across the rug at the foot of the bed, the BOOT GATE (the corner pick stands either side), right
// along the bed's side on the floor and in through CRUMBS' FRONT DOOR, up CRUMBS' TUBE (a clear hamster tube, gently
// swaying) to the nightstand top, right round the GLASS OF MILK, the NIGHTSTAND LEAP onto the quilt, a long QUILT S,
// the POPCORN HAIRPIN round the snack bowl, up the middle at the stuffy and round LION'S LOOKOUT in front of the pillow,
// down the far side over the quilt rolls and the QUILT SLIDE (it has slipped off the foot of the bed onto the rug), home.
// Not in a cup yet: reach it with racer/index.html?track=room (test: true, cup: -1).
// s.surf: what the road is on ("floor", "house", "tube", "night", "quilt", "slide"); s.edL / s.edR: how far (road
// half-widths) to the edge of the surface you're on, where it drops away; s.px, s.py, s.hx, s.hy: the piece's place in
// the room plan (road pieces, the head wall at the top) and its heading, so the room's prints lie still in the room.
(() => {
  "use strict";
  const SEG = 200, segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "floor", surf: "floor", edL: 99, edR: 99, px: 0, py: 0, hx: 0, hy: -1,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  }
  function road(enter, hold, leave, curve, hill) {
    const y0 = lastY(), y1 = y0 + (hill || 0) * SEG, tot = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(ease.in(0, curve, n / enter), ease.inOut(y0, y1, n / tot));
    for (let n = 0; n < hold; n++) add(curve, ease.inOut(y0, y1, (enter + n) / tot));
    for (let n = 0; n < leave; n++) add(ease.inOut(curve, 0, n / leave), ease.inOut(y0, y1, (enter + hold + n) / tot));
  }
  // a bend in degrees (right +): 1 curve-piece is 0.42 degrees, the same scale as the other tracks
  const DPC = 0.42;
  function bend(enter, hold, leave, deg, hill) {
    let eff = 0; for (let n = 0; n < enter; n++) eff += (n / enter) ** 2; eff += hold; for (let n = 0; n < leave; n++) eff += 1 - (-Math.cos(n / leave * Math.PI) / 2 + 0.5);
    road(enter, hold, leave, deg / DPC / eff, hill);
  }
  // a steady grade: eases in over `ein` pieces, holds, eases out over `eout`, rising `rise` pieces in all
  function slope(n, ein, eout, rise) {
    const w = []; for (let k = 0; k < n; k++) w.push(k < ein ? (k + 0.5) / ein : k >= n - eout ? (n - k - 0.5) / eout : 1);
    const tot = w.reduce((a, b) => a + b, 0); let y = lastY();
    for (let k = 0; k < n; k++) { y += rise * SEG * w[k] / tot; add(0, y); }
  }
  // an S of two gentle sweeps laid over the last n pieces: +deg then -deg (net 0)
  const sweep = (n, deg) => { const m = segs.length; let eff = 0; const w = (k) => Math.sin(k / n * Math.PI * 2); for (let k = 0; k < n; k++) eff += Math.abs(w(k)); for (let k = 0; k < n; k++) segs[m - n + k].curve += w(k) * (2 * deg / DPC) / eff; };
  const at = {}; const mark = (m) => { at[m] = segs.length; };
  // heights as the game draws them: the mattress top (40 cm) and the nightstand top (45 cm), in road pieces
  const VF = 0.44, BED = 40 / 0.45 * VF, NIGHT = 45 / 0.45 * VF;
  mark("start");   road(0, 103, 0, 0, 0);                 // 1 RUG START: across the rug at the foot of the bed
  mark("boots");   road(0, 44, 0, 0, 0);                  // 2 BOOT GATE: between the two big boots (or the corner pick)...
  bend(20, 40, 20, 90, 0);                                //   ...and right, along the bed's side on the floor
  mark("house");   road(0, 16, 0, 0, 0);                  // 3 CRUMBS' HOUSE: in through the front door...
  mark("tube");    slope(440, 30, 30, NIGHT); sweep(410, 18);   // 4 CRUMBS' TUBE: ...and up the tube, swaying, to the nightstand top
  mark("night");   road(0, 8, 0, 0, 0); bend(14, 28, 14, 90, 0);   // 5 MILK AND COOKIES: right round the glass of milk
  road(0, 18, 0, 0, 0);
  const LIP = segs.length - 1;
  mark("leap");    slope(8, 2, 3, BED - NIGHT);           // 6 NIGHTSTAND LEAP: off its edge, 5 cm down onto the quilt
  road(0, 6, 0, 0, 0);
  mark("quilt");   bend(20, 36, 20, 90, 0);               // 7 THE QUILT S: right, down the quilt...
  road(0, 120, 0, 0, 0); sweep(120, 22);
  mark("hair");    bend(26, 130, 26, -180, 0);            // 8 POPCORN HAIRPIN: left, round the snack bowl in the middle of the bed
  mark("north");   road(0, 120, 0, 0, 0); sweep(120, -22);  //   up the middle, straight at the stuffy on the pillow
  mark("lion");    bend(26, 130, 26, 180, 0);             // 9 LION'S LOOKOUT: right round, just in front of him
  mark("south2");  road(0, 300, 0, 0, 0); sweep(300, 24); //   down the far side over the quilt rolls
  mark("slide");   slope(150, 20, 25, -BED);              // 10 QUILT SLIDE: the quilt has slipped off the foot onto the rug
  mark("home");    bend(20, 40, 20, 90, 0);               //   right, onto the rug, home
  road(0, 20, 0, 0, 0);
  { const fy = lastY(); if (Math.abs(fy) > 1) road(0, 10, 0, 0, -fy / SEG); }
  mark("end");
  const N = segs.length, LEN = N * SEG, START = 12;
  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.start, at.boots, "rug"); zone(at.boots, at.house, "floor"); zone(at.house, at.tube + 8, "house"); zone(at.tube + 8, at.night, "tube");
  zone(at.night, at.leap, "night"); zone(at.leap, at.quilt, "leap"); zone(at.quilt, at.hair, "quilt"); zone(at.hair, at.north, "hair");
  zone(at.north, at.lion, "north"); zone(at.lion, at.south2, "lion"); zone(at.south2, at.slide, "south"); zone(at.slide, at.home, "slide"); zone(at.home, N, "rug");

  // ---------- the room plan (road pieces; the start at (0, 0) heading left, the head wall at the top) ----------
  // the walk of the bends (as the little map is made), turned so the head wall is at the top
  let total = 0; for (const s of segs) total += s.curve;
  const kk = (Math.PI * 2) / total; { let a = 0, x = 0, y = 0; const raw = [];
    for (const s of segs) { raw.push([x, y, a]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
    const ex = x, ey = y;
    raw.forEach((p, i) => { const qx = p[0] - ex * i / N, qy = p[1] - ey * i / N, s = segs[i]; s.px = qy; s.py = -qx; s.hx = -Math.cos(p[2]); s.hy = -Math.sin(p[2]); });
  }
  const HW = 1300 / SEG;   // a road half-width in pieces (6.5)
  // the room's things, in plan pieces: [x0, y0, x1, y1]
  const ROOM = { wallL: -300, wallR: 230, wallT: -655, wallB: 100, bed: [-83, -650, 160, -200], night: [-192, -600, -83, -490],
    rug: [-140, -150, 172, 62], pil: [[-73, -640, 36, -585], [46, -640, 150, -585]], stuffy: [92, -606], hatPost: [-87, -646], bowl: [4, -356] };
  // how far from (x, y) along (dx, dy) to the edge of a rect you're inside (in pieces); 999 if you're not inside it
  function toEdge(r, x, y, dx, dy) {
    if (x < r[0] || x > r[2] || y < r[1] || y > r[3]) return -1;
    let t = 999;
    if (dx > 1e-6) t = Math.min(t, (r[2] - x) / dx); else if (dx < -1e-6) t = Math.min(t, (r[0] - x) / dx);
    if (dy > 1e-6) t = Math.min(t, (r[3] - y) / dy); else if (dy < -1e-6) t = Math.min(t, (r[1] - y) / dy);
    return t;
  }
  // what each piece is on, and how far to its edges (right: (-hy, hx) with y down)
  for (const s of segs) {
    const z = s.zone, nx = -s.hy, ny = s.hx;
    let surf = "floor";
    if (z === "house") surf = "house"; else if (z === "tube") surf = "tube"; else if (z === "slide") surf = "slide";
    else if (z === "night" || z === "leap" || z === "quilt" || z === "hair" || z === "north" || z === "lion" || z === "south") surf = toEdge(ROOM.night, s.px, s.py, 0, 0) >= 0 && z !== "quilt" ? "night" : "quilt";
    s.surf = surf;
    if (surf === "quilt" || surf === "night") {
      const r = surf === "night" ? ROOM.night : ROOM.bed;
      const eR = toEdge(r, s.px, s.py, nx, ny), eL = toEdge(r, s.px, s.py, -nx, -ny);
      s.edR = eR < 0 ? 1.3 : Math.max(1.3, eR / HW); s.edL = eL < 0 ? 1.3 : Math.max(1.3, eL / HW);
    }
    if (surf === "slide") { s.edL = 3.4; s.edR = 3.4; }
  }
  // the leap: the nightstand's edge and the quilt run on together (they stand flush), so the drop sides follow both
  range(at.leap - 2, at.quilt + 4, (s) => { if (s.surf === "night") { s.edL = Math.max(s.edL, 1.6); s.edR = Math.max(s.edR, 1.6); } });
  // how far a kart can drive out: inside the tube's walls; on the nightstand and the quilt, short of its edges
  range(at.tube + 8, at.night, (s) => { s.wall = 1.18; });
  range(at.house, at.tube + 8, (s) => { s.wall = 1.25; });
  for (const s of segs) if (s.surf === "night" || s.surf === "quilt" || s.surf === "slide") s.wall = Math.max(1.15, Math.min(2.4, Math.min(s.edL, s.edR) - 0.25));

  // where a plan point is from the road: the piece it's beside (within a stretch) and how far across (half-widths)
  function nearest(x, y, a, b) {
    let best = 1e9, bi = a, bu = 0;
    for (let i = a; i < b; i++) { const s = seg(i), dx = x - s.px, dy = y - s.py, along = dx * s.hx + dy * s.hy, d = dx * dx + dy * dy;
      if (Math.abs(along) <= 0.6 && d < best) { best = d; bi = i; bu = (dx * -s.hy + dy * s.hx) / HW; } }
    return { i: ((bi % N) + N) % N, u: bu, d: Math.sqrt(best) / HW };
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x, seg: ((i % N) + N) % N }, o || {})); return s; };
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  // the room's walls and the bed's side, seen from the floor: wall pieces laid along the road where one runs near
  // (s.wallL / s.wallR: [kind, half-widths]); scenery-room.js draws each stretch to the next piece, from the floor up
  const nearWall = (s, side) => {
    const nx = -s.hy * side, ny = s.hx * side; let best = null;
    const tryRect = (r, kind, inside) => {   // the ray from the road to a rect's side (from outside), or to the room's wall (from inside)
      let t = 999;
      if (inside) { t = toEdge(r, s.px, s.py, nx, ny); if (t < 0) return; }
      else for (const [x0, y0, x1, y1] of [[r[0], r[1], r[0], r[3]], [r[2], r[1], r[2], r[3]], [r[0], r[1], r[2], r[1]], [r[0], r[3], r[2], r[3]]]) {
        if (x0 === x1 && Math.abs(nx) > 0.5) { const q = (x0 - s.px) / nx, yy = s.py + ny * q; if (q > 0 && yy >= y0 && yy <= y1) t = Math.min(t, q); }
        if (y0 === y1 && Math.abs(ny) > 0.5) { const q = (y0 - s.py) / ny, xx = s.px + nx * q; if (q > 0 && xx >= x0 && xx <= x1) t = Math.min(t, q); }
      }
      if (t / HW < 46 && (!best || t / HW < best[1])) {   // and where along that wall (its own plan coordinate: the print runs along the wall, not the road)
        const hx = s.px + nx * t, hy = s.py + ny * t, vert = Math.min(Math.abs(hx - r[0]), Math.abs(hx - r[2])) < Math.min(Math.abs(hy - r[1]), Math.abs(hy - r[3]));
        best = [kind, t / HW, vert ? hy : hx];
      }
    };
    tryRect([ROOM.wallL, ROOM.wallT, ROOM.wallR, ROOM.wallB], "rmwall", true);
    tryRect(ROOM.bed, "rmbedside", false);
    tryRect(ROOM.night, "rmnightside", false);
    return best;
  };
  for (let i = 0; i < N; i++) {
    const s = segs[i]; if (s.surf !== "floor" && s.surf !== "tube" && s.surf !== "house") continue;
    for (const side of [-1, 1]) { const w = nearWall(s, side); if (w && w[1] > 1.6) { if (side < 0) s.wallL = w; else s.wallR = w; } }
  }
  for (let i = 0; i < N; i += 3) { const s = segs[i];
    if (s.wallL) S(i, s.wallL[0], -s.wallL[1], { wk: s.wallL[0], al: s.wallL[2] });
    if (s.wallR) S(i, s.wallR[0], s.wallR[1], { wk: s.wallR[0], al: s.wallR[2] });
  }
  // 1 RUG START: the start arch (two cotton reels, a tape-measure banner), the rug's own fringe and weave on the ground
  S(START, "rmstart", 0, { wide: true });
  // the floor's clutter: cotton reels, marbles, a wooden letter block, crayons, a thimble, a ball of wool, a little
  // book, a sock, now one side, now the other, at different sizes and spacing (never a stamped row)
  const FLOORBITS = ["rmreel0", "rmreel1", "rmreel2", "rmmarble0", "rmmarble1", "rmblock0", "rmblock1", "rmcrayon0", "rmcrayon1", "rmthimble", "rmwool", "rmminibook", "rmsock"];
  const floorish = (s) => s.surf === "floor";
  for (let i = 30; i < N; i += 7 + Math.floor(rnd() * 7)) {
    const s = seg(i); if (!floorish(s) || Math.abs(i - START) < 30 || (i > at.boots - 14 && i < at.boots + 40)) { rnd(); rnd(); rnd(); continue; }
    const sd = rnd() < 0.5 ? -1 : 1, k = FLOORBITS[Math.floor(rnd() * FLOORBITS.length)], wl = sd < 0 ? s.wallL : s.wallR, lim = wl ? wl[1] - 1.2 : 9;
    const x = 1.5 + rnd() * 2.6; if (x > lim) continue;
    S(i, k, sd * x, { ph: rnd() * 6 });
  }
  // 2 THE BOOT GATE: the corner pick, standing either side (scenery-room.js scales each item to work as a pair)
  S(at.boots + 18, "rmgate", -3.9, { sd: -1 }); S(at.boots + 18, "rmgate", 3.9, { sd: 1 });
  S(at.boots + 4, "rmsign", -1.5, { v: 0 });
  // 3 CRUMBS' HOUSE: the hamster's own house, its front door over the road; the hamster sits out on the step
  S(at.house + 2, "rmhouse", 0, { wide: true });
  S(at.house - 4, "rmhamster", 1.55, {});
  // the slipped quilt hangs from the slide's edges right down to the rug, so from across the room it isn't a ribbon in the air
  for (let i = at.slide; i <= at.home; i += 3) if (seg(i).p1.world.y > 300) for (const sd of [-1, 1]) S(i, "rmdrape", sd * 3.4, {});
  for (let i = at.house + 2; i <= at.tube + 2; i += 2) for (const sd of [-1, 1]) S(i, "rmhousewall", sd * 1.5, {});   // inside: its wooden walls
  // 4 CRUMBS' TUBE: the clear tube's ring joints, every so often (rmring: wide, drawn round you)
  for (let i = at.tube + 10, k = 0; i < at.night - 2; i += 12, k++) S(i, "rmring", 0, { wide: true, n: k });
  S(at.tube + 4, "rmtubemouth", 0, { wide: true });
  S(at.night - 1, "rmtubeend", 0, { wide: true });
  // 5 MILK AND COOKIES: the snack pick on the nightstand (inside the bend), the lamp and the little clock
  { const p = nearest(ROOM.night[0] + 70, ROOM.night[1] + 60, at.night, at.leap); S(p.i, "rmsnack", Math.max(1.7, p.u), {}); }
  S(at.night + 6, "rmlamp", -2.7, {});
  S(at.night + 46, "rmclock", 1.85, {});
  S(LIP - 22, "rmcoaster", -1.7, {});   // the little jade, on the far side from the snack
  S(LIP - 10, "rmsign", 1.5, { v: 1 });
  // 6-9 THE BED: the snack bowl in the middle of the hairpin, the pillows and the stuffy on them, the bedposts (the hat
  // pick on the head-left one), the quilt's soft rolls and the odd thing left on the bed
  { const p = nearest(ROOM.bowl[0], ROOM.bowl[1], at.hair, at.north); S(p.i, "rmbowl", Math.max(1.9, Math.min(2.4, p.u)) * Math.sign(p.u || -1), {}); }
  for (let k = 0; k < 2; k++) { const r = ROOM.pil[k], p = nearest((r[0] + r[2]) / 2, r[3] - 4, at.north, at.south2 + 40); S(p.i, "rmpillow", Math.sign(p.u || 1) * Math.max(2.2, Math.abs(p.u)), { v: k }); }
  { const p = nearest(ROOM.stuffy[0], ROOM.stuffy[1] + 14, at.lion, at.south2); S(p.i, "rmstuffy", Math.sign(p.u || -1) * Math.max(2.1, Math.abs(p.u)), {}); }
  { const p = nearest(ROOM.hatPost[0], ROOM.hatPost[1], at.north, at.south2 + 60); S(p.i, "rmhatpost", Math.sign(p.u || -1) * Math.max(2.0, Math.min(2.3, Math.abs(p.u))), {}); }
  for (let i = at.quilt + 30; i < at.slide - 10; i += 9 + Math.floor(rnd() * 8)) {
    const s = seg(i), sd = rnd() < 0.5 ? -1 : 1, ed = sd < 0 ? s.edL : s.edR, r = rnd();
    if (ed < 2.6 || (i > at.lion - 30 && i < at.south2 + 10)) continue;
    if (r < 0.5) S(i, "rmroll", sd * (1.5 + rnd() * Math.min(1.4, ed - 2.3)), { v: Math.floor(rnd() * 2), ph: rnd() * 6 });
    else if (r < 0.62) S(i, "rmpop", sd * (1.35 + rnd() * 0.6), { v: Math.floor(rnd() * 3) });
    else if (r < 0.7) S(i, "rmthimble", sd * (1.5 + rnd() * 0.8), {});
    else if (r < 0.76) S(i, "rmreel" + Math.floor(rnd() * 3), sd * (1.6 + rnd() * 0.9), {});
  }
  S(at.hair + 40, "rmopenbook", 2.6, {}); S(at.south2 + 140, "rmminibook", -2.0, {});
  // popcorn spilled round the bowl
  for (let k = 0; k < 9; k++) S(at.hair + 20 + k * 17, "rmpop", (k % 2 ? 1 : -1) * (1.3 + (k % 3) * 0.25), { v: k % 3 });
  // 10 THE QUILT SLIDE: the quilt slipped off the bed's foot down onto the rug (its sides face away from you on it,
  // so nothing is drawn there: the floor shows below its bound edges)
  // signs: bend chevrons on every proper bend (off the tube)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, s6 = seg(i + 6);
    if (Math.abs(c) >= 1.5 && Math.abs(p) < 1.5 && s6.surf !== "tube") for (let k = 0; k < 4; k++) {
      const sd = c > 0 ? -1 : 1, s = seg(i + 6 + k * 8), ed = sd < 0 ? s.edL : s.edR;
      S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", sd * Math.min(1.45, ed - 0.2));
    }
  }

  // ---------- the jump (js/jumps.js): off the nightstand's edge, down onto the quilt ----------
  const jumps = [{ seg: LIP, power: 1100, big: false }];

  // item parcels (4 rows), golden buttons, and no pads
  const parcels = [];
  for (const i of [at.start + 70, at.tube + 150, at.quilt + 90, at.south2 + 120]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1, step) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * (step || 5), x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.boots + 10, 5, 0.45, 0.45);          // through the boots
  line(at.tube + 260, 6, -0.4, -0.4, 6);       // up the tube
  line(at.quilt + 120, 6, 0.55, -0.5);         // down the quilt's S
  line(at.north + 50, 5, -0.5, -0.5);          // up to the stuffy
  line(at.lion + 70, 6, 0.55, 0.55, 6);        // round the lookout, on the inside
  line(at.slide + 40, 6, 0, 0, 6);             // down the slide
  const pads = [];

  // ---------- the little map ----------
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const s of segs) { mnx = Math.min(mnx, s.px); mny = Math.min(mny, s.py); mxx = Math.max(mxx, s.px); mxy = Math.max(mxy, s.py); }
  // the map is the plan turned back to the way the other maps run (they walk with y up the screen)
  const map = segs.map((s) => [(s.px - mnx) / (mxx - mnx), (s.py - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // test: true and cup -1: not in any cup or the Single Race list yet; ?track=room opens it (game.js, marked ROOM)
  const T = { id: "room", theme: "room", song: "room", cup: -1, test: true, name: "Tiny in My Room", blurb: "Your room, your track",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ lip: LIP }, at), jumps, ROOM, HW, BED: BED * SEG, NIGHT: NIGHT * SEG,
    nearest, at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
