// Toot Toot Rally: the Fairground (the first track of Cup 2): the town's fair, all lights, games and music.
// Built the same way as the Windmill Garden Loop (js/track.js): a long list of short road pieces with a bend and a
// height each. The gimmick: CONVEYOR BELTS laid across the road that carry you sideways (left or right, the arrows
// show which way), and a spinning carousel turntable the road runs straight over (it sways you one way, then the other).
// T.push(z, x) says how fast the floor under a kart carries it sideways (road half-widths a second); game.js adds it.
// The lap: the midway (the fortune teller, game stalls, the Bonk-a-Clown booth), an easy left by the coconut shy, the
// first belt straight, a climbing right round the big wheel, down past the helter-skelter over the belt zig-zag, the
// turntable, the carousel hairpin, the long right sweeper (belts on the outside), the sweet-stall row, an S round the
// bandstand, and round home.
(() => {
  "use strict";
  const SEG = 200, ROADW = 1300;   // ROADW: one road half-width in world units (game.js K.roadW)
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], path: false,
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
  mark("start");  road(0, 100, 0, 0, 0);           // the midway: the fortune teller, tents and game stalls
  mark("bend1");  road(40, 60, 40, -2.4, 0);       // an easy left past the coconut shy
  mark("belt1");  road(0, 150, 0, 0, 0);           // the first conveyor straight
  mark("wheel");  road(40, 110, 40, 4.2, 12);      // a climbing right round the big wheel
  mark("helter"); road(30, 160, 30, 0, -12);       // down past the helter-skelter: the belt zig-zag
  mark("table");  road(0, 80, 0, 0, 0);            // the carousel turntable
  mark("car");    road(40, 70, 40, 5.8, 0);        // the carousel hairpin
  mark("sweep");  road(60, 280, 60, 2.6, 6);       // the long right sweeper, belts on the outside
  mark("stalls"); road(20, 110, 20, 0, -6);        // the sweet-stall row: candy floss and toffee apples
  mark("band");   road(30, 40, 30, -3.4, 0);       // an S round the bandstand: left,
  road(30, 40, 30, 3.4, 0);                        //   and right
  mark("home");   road(40, 90, 40, 2.8, 4);        // round home, up a touch
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  road(0, 40, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 14;
  const seg = (i) => segs[((i % N) + N) % N];
  const range = (a, b, f) => { for (let i = a; i < b; i++) f(seg(i), i); };
  // the sawdust walkway either side of the road where the stalls are
  range(at.start - 40, at.bend1 + 40, (s) => { s.path = true; });
  range(at.stalls - 10, at.band + 20, (s) => { s.path = true; });
  range(at.home + 100, N, (s) => { s.path = true; });

  // ---------- the belts: x0..x1 across the road (half-widths), dir -1 left / +1 right, v how fast ----------
  const belts = [];
  const belt = (i, len, x0, x1, dir, v) => belts.push({ seg: ((i % N) + N) % N, len, x0, x1, dir, v: v || 1.05 });
  belt(at.belt1 + 20, 36, -1.12, 1.12, 1);          // the whole road: steer against it (the first one, to learn on)
  belt(at.belt1 + 84, 36, -1.12, 0, -1);            // the left lane only, pushing towards the hedge: take the right
  belt(at.helter + 22, 30, -1.12, 1.12, -1);        // the zig-zag down the hill: left,
  belt(at.helter + 74, 30, -1.12, 1.12, 1);         //   right,
  belt(at.helter + 126, 30, -1.12, 1.12, -1);       //   and left again
  belt(at.sweep + 80, 50, -1.12, -0.06, -1, 1.15);  // the sweeper's outside lane, pushing you wide (risky)
  belt(at.sweep + 150, 30, 0.06, 1.12, 1, 0.9);     // the inside lane, carrying you to the apex (a helper)
  belt(at.sweep + 230, 50, -1.12, -0.06, -1, 1.15); // the outside again
  belt(at.stalls + 30, 40, -1.12, 1.12, 1, 0.9);    // across to the sweets on the right
  belt(at.home + 100, 30, 0, 1.12, 1);              // the right lane on the run home
  const beltAt = new Map();
  for (const b of belts) for (let k = 0; k < b.len; k++) { const i = (b.seg + k) % N; (beltAt.get(i) || beltAt.set(i, []).get(i)).push({ b, k }); }
  // the turntable: a round carousel platform the road runs straight over, spinning (dir +1: clockwise from above)
  const table = { seg: at.table + 40, R: 1.4, dir: 1, v: 2.6 };   // R in half-widths, v the rim's speed (half-widths a second)
  table.z = table.seg * SEG + SEG / 2;
  function push(z, x) {
    let v = 0;
    const bs = beltAt.get(Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N);
    if (bs) for (const { b } of bs) if (x >= b.x0 && x <= b.x1) v += b.dir * b.v;
    // on the turntable the floor moves across: the far half one way, the near half the other
    const dz = ((((z - table.z) % LEN) + LEN * 1.5) % LEN) - LEN / 2, zr = dz / ROADW;
    if (zr * zr + x * x < table.R * table.R) v += table.dir * table.v * zr / table.R;
    return v;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let rs = 41; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
  const busy = new Set();   // pieces near a landmark keep their roadside clear (beautiful, not cluttered)
  const keep = (i, n) => { for (let k = -n; k <= n; k++) busy.add(((i + k) % N + N) % N); };
  const L = (i, kind, x, n, o) => { S(i, kind, x, o); keep(i, n); };
  S(START, "gantry", 0, { wide: true });
  S(START + 30, "stall", 2.6);
  L(at.start + 40, "f_fortune", 2.2, 6);              // the fortune teller in her glass cabinet, right by the road
  L(at.start + 62, "f_ducks", -2.55, 7);              // the duck shooting gallery: ducks gliding along
  L(at.start + 86, "f_bonk", 2.6, 7);                 // the Bonk-a-Clown booth (the clowns from the arcade game)
  L(at.bend1 + 30, "f_coconut", 2.5, 7);              // the coconut shy
  L(at.bend1 + 70, "f_stilts", -2.1, 4, { ph: 1 });   // a clown on stilts, waving
  L(at.bend1 + 104, "f_rings", -2.45, 6);             // ring toss
  L(at.belt1 + 60, "f_striker", 2.25, 4);             // the high striker and its bell
  L(at.belt1 + 118, "f_prizes", -2.45, 6);            // a prize stall with plushies
  L(at.belt1 + 146, "f_gwheel", 0, 14);              // THE GIANT WHEEL over the road at the end of the belt straight: you drive under it
  L(at.wheel + 24, "f_bigtop", -8.6, 10);
  L(at.helter + 50, "f_helter", -3.4, 8);             // the helter-skelter
  L(at.helter + 104, "f_stilts", 2.1, 4, { ph: 2.5 });
  L(at.car + 4, "f_carousel", 4.3, 16);              // the carousel, where the hairpin starts (seen past the turntable)
  L(at.sweep + 120, "f_bigtop", -8.4, 10);
  L(at.sweep + 50, "f_swing", 4.4, 10, { ph: 0 });     // the swing ride, chairs flying round
  L(at.home + 112, "f_swing", -4.3, 10, { ph: 2 });
  L(at.sweep + 190, "f_striker", 2.2, 4);
  L(at.sweep + 300, "f_ducks", 2.6, 7);
  L(at.band + 60, "f_bandstand", 3.2, 10);            // the bandstand, inside the S
  L(at.home + 30, "f_bonk", -2.6, 7);
  L(at.home + 70, "f_prizes", 2.45, 6);
  L(at.home + 140, "f_fortune", -2.2, 6);
  for (let k = 0; k < 6; k++) L(at.stalls + 8 + k * 24, k % 2 ? "f_apples" : "f_floss", (k % 2 ? -1 : 1) * 2.45, 5);   // the sweet-stall row
  // ART ROUND 2, the midground: rows of game booths side by side (a busy midway, both sides), tall fair lamps, balloon
  // carts and a second carousel near the start; bigger tents in the back rows
  S(at.start + 20, "f_carousel", -4.6);
  for (let i = 0; i < N; i += 11) for (const side of [-1, 1]) {
    if (busy.has(i)) continue;
    const r = rnd();
    if (r < 0.62) S(i + (side > 0 ? 5 : 0), "f_row" + Math.floor(rnd() * 6), side * (3.5 + rnd() * 0.5));   // six different booth rows (audit: no stamped look)
    else if (r < 0.8) S(i + (side > 0 ? 5 : 0), "f_bcart", side * (2.5 + rnd() * 0.3));
  }
  for (let i = 3; i < N; i += 12) if (!busy.has(i)) for (const side of [-1, 1]) S(i, "f_lamp", side * 1.95);
  // fairy lights on little posts along both sides; striped tents, trees and balloon sellers round the fair
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (i % 6 === 0 && !busy.has(i)) { S(i, "f_lights" + ((i / 6) % 2), -1.62, { ph: i * 0.29 }); S(i, "f_lights" + ((i / 6 + 1) % 2), 1.62, { ph: i * 0.31 }); }
    for (const side of [-1, 1]) {
      const r = rnd(), far = busy.has(i);
      if (i % 12 === 6 && r < 0.4) S(i, "f_tent" + Math.floor(rnd() * 3), side * (5.2 + rnd() * 1.4), { ph: rnd() * 6, big: 1 });
      else if (r < 0.2) S(i, rnd() < 0.7 ? "tree" + Math.floor(rnd() * 3) : "bush", side * ((far ? 4.4 : 3.3) + rnd() * 2.2));
      else if (r < 0.235 && !far) S(i, "f_balloons", side * (2.25 + rnd() * 0.4), { ph: rnd() * 6 });
      else if (r < 0.27 && !far && !s.path) S(i, "flowers" + Math.floor(rnd() * 3), side * (2.2 + rnd() * 0.4));
    }
  }
  // bend signs on the outside of every proper bend
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5) for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  // bunting over the road
  [at.start + 54, at.belt1 + 4, at.helter + 4, at.table + 6, at.sweep + 30, at.stalls + 60, at.home + 74].forEach((i, k) => S(i, "bunting" + (k % 2), 0, { wide: true }));

  // item parcels (never on a belt) and sweets
  const parcels = [];
  for (const i of [at.belt1 + 136, at.table + 12, at.sweep + 196]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 40, 5, 0.45, 0.45);
  line(at.belt1 + 84, 6, 0.5, 0.5);          // the safe lane past the left-lane belt
  line(at.wheel + 50, 6, 0.6, 0.6);
  line(at.helter + 60, 5, 0, 0);
  line(at.car + 60, 5, 0.65, 0.65);
  line(at.sweep + 150, 6, 0.55, 0.7);
  line(at.stalls + 48, 5, 0.7, 0.7);         // where the belt carries you
  line(at.band + 70, 5, 0.3, -0.3);
  line(at.home + 40, 5, -0.45, -0.45);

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

  const T = { id: "fair", theme: "fair", song: "fair", name: "Fairground", blurb: "Conveyor belts at the fair", cup: 2,
    SEG, segs, N, LEN, START, parcels, sweets, pads: [], belts, beltAt, table, push, map, mapAspect, stretch: at,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
