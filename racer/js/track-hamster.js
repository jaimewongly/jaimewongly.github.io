// Toot Toot Rally: Hamster Hideaway (a test track: reachable only with ?track=hamster, not in any cup yet), the whole lap
// inside the play tubes of a giant hamster playset in a bedroom, and you are seed-sized. The tubes are a real playset's
// mix of colours joined with coupler rings: honey, mint, pink, clear, sky, lilac and lemon.
// Built like the other tracks (js/track.js, js/track-library.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-hamster.js knows what to draw there.
// The lap: SNACK BOWL START (the giant snack bowl by the line), past HAMSTER HOMES (a hamster peeking from every door),
// SIDE BY SIDE (a long straight; in the clear tube beside yours a hamster scampers along ahead of you, seen from behind),
// up THE CORKSCREW to the top deck, THE CROSSOVER (a tube crosses right over yours, a hamster trotting through it), the
// Cross Junction, THE SEED STORE DROP (your tube ends in an open mouth: hop out and splash into the seed pile in the
// pantry box, seeds fly over your screen), round into THE WHEEL LOOP (the loop tube wrapped round the giant wheel's rim:
// the room rolls once right round you while your tube, the road and the karts stay put), the DRIP BRIDGE under the water
// bottle, THE CHUTE back down to the bedding, the NEST ROOM inside the big home (a hamster napping), the BURROW S through
// the bedding pile, and home.
// Every s.tube says which tube a piece is in (null: the open air of the seed store); s.sec numbers the tube pieces, so
// the scenery knows where one coloured tube ends and the next is coupled on.
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "room", tube: "honey", sec: 0, floorY: -1040,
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
  mark("start");   road(0, 90, 0, 0, 0);            // SNACK BOWL START: the start straight, the giant snack bowl beside you
  mark("homes");   road(30, 70, 30, -1.7, 0);       // HAMSTER HOMES: an easy left past the homes, a hamster in every door
  mark("side");    road(0, 150, 0, 0, 0);           // SIDE BY SIDE: a long straight, a hamster running in the tube beside yours
  mark("sideEnd"); road(30, 30, 30, 2.6, 0);
  mark("cork");    road(20, 170, 20, 4.0, 25);      // THE CORKSCREW: round and round, up to the top deck (5,000 up)
  mark("deck");    road(0, 70, 0, 0, 0);            // THE CROSSOVER: along the top deck; a tube crosses over yours
  mark("junc");    road(25, 40, 25, 3.9, 0);        // Cross Junction: right through a big four-way hub
  road(0, 26, 0, 0, 0);
  const LIP = segs.length - 1;                      // SEED STORE DROP: the tube ends in an open mouth over the seed bin
  // the hop: a JUMPS lip; gap pieces over the bin's wall, then the big seed pile rises to catch you (a soft landing slope),
  // and the packed track runs on across the pile into the next tube's mouth
  { const y0 = lastY(); mark("gap");
    for (let k = 0; k < 14; k++) add(0, y0 - 900 * Math.sin(Math.min(1, (k + 1) / 7) * Math.PI / 2));
    mark("pile"); const yp = lastY();
    for (let k = 0; k < 84; k++) { const u = (k + 1) / 84; add(0, yp + 700 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 - u) - 1900 * u * u * (3 - 2 * u)); }
    road(0, 10, 0, 0, 0); }
  mark("store");   road(30, 30, 30, -3.1, 0);       //   out of the pantry box, left, in a new tube
  mark("wheel");   road(0, 30, 0, 0, 0);            // THE WHEEL LOOP: into the loop tube wrapped round the wheel's rim
  mark("loop");    road(0, 200, 0, 0, 0);           //   the room rolls once round you (eased in and out); dead straight and flat
  mark("loopEnd"); road(0, 24, 0, 0, 0);
  mark("drip");    road(30, 30, 30, -2.9, 0);       // DRIP BRIDGE: a tube slung across under the water bottle
  mark("bridge");  road(0, 110, 0, 0, 0);
  mark("chute");   road(0, 140, 0, 0, -lastY() / SEG);   // THE CHUTE: a long dip back down to the bedding
  mark("nest");    road(30, 60, 30, -3, 0);         // NEST ROOM: round through the big home's bedding chamber
  mark("burrow");  road(25, 25, 25, 2.3, 0);        // BURROW S: an S through the bedding pile
  road(25, 25, 25, -3.2, 0);
  mark("burrow2"); road(30, 40, 30, 3.3, 0);
  mark("home");    road(0, 70, 0, 0, 0);            //   home to the snack bowl
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.start, at.homes, "start"); zone(at.homes, at.side, "homes"); zone(at.side, at.cork, "side"); zone(at.cork, at.deck, "cork");
  zone(at.deck, at.junc, "deck"); zone(at.junc, at.gap, "junc"); zone(at.gap, at.pile, "gap"); zone(at.pile, at.store, "pile");
  zone(at.store, at.wheel, "store"); zone(at.wheel, at.loop, "wheel"); zone(at.loop, at.loopEnd, "loop"); zone(at.loopEnd, at.drip, "wheel");
  zone(at.drip, at.bridge, "drip"); zone(at.bridge, at.chute, "bridge"); zone(at.chute, at.nest, "chute"); zone(at.nest, at.burrow, "nest");
  zone(at.burrow, at.home, "burrow"); zone(at.home, N, "start");
  // the hop: no road under the open mouth (gap), then the seed pile (open air, no tube)
  range(at.gap, at.pile, (s) => { s.gap = true; s.tube = null; });
  range(at.pile, at.store, (s) => { s.tube = null; s.pile = true; });
  // where the room's floor (the bedding) is under each piece: the seed pile is the floor in the pantry box
  range(at.gap, at.store, (s) => { s.floorY = Math.min(s.p1.world.y, s.p2.world.y) - 60; });
  // the walls: the tube's curved plastic past the painted lane (a little off-road), its wall just inside the plastic
  for (const s of segs) s.wall = s.tube ? 1.42 : 1.5;

  // ---------- the tubes: a playset of different coloured tubes coupled together ----------
  // one tube piece per stretch (long stretches are two pieces), its colour the next in the playset's mix; the loop tube
  // is clear (so the room can be seen rolling round you)
  const MIX = ["honey", "mint", "pink", "sky", "lilac", "lemon", "clear"];
  const cuts = [at.start, at.homes, at.homes + 64, at.side, at.side + 80, at.sideEnd, at.cork, at.cork + 104, at.deck, at.junc, at.junc + 48,
    at.store, at.wheel, at.loopEnd, at.drip, at.bridge, at.bridge + 56, at.chute, at.chute + 72, at.nest, at.burrow, at.burrow + 72, at.burrow2, at.home];
  let sec = 0, mi = 0;
  const secCol = [];
  for (let c = 0; c < cuts.length; c++) {
    const a = cuts[c], b = c + 1 < cuts.length ? cuts[c + 1] : N;
    let col = MIX[mi % MIX.length]; mi++;
    if (a === at.wheel) col = "clear";
    if (a === at.side) col = "honey";
    if (col === secCol[secCol.length - 1]) { col = MIX[mi % MIX.length]; mi++; }
    secCol.push(col);
    range(a, b, (s) => { if (s.tube !== null) { s.tube = col; s.sec = sec; } else s.sec = -1; });
    sec++;
  }
  // the home straight and the start are one honey tube (the lap closes on a coupler at the line)
  const homeCol = seg(at.home).tube; range(0, at.homes, (s) => { s.tube = homeCol; s.sec = seg(at.home).sec; });

  // ---------- jumps, parcels, sunflower seeds ----------
  const jumps = [{ seg: LIP, power: 1100, big: true }];
  const parcels = [];
  for (const i of [at.start + 64, at.side + 112, at.deck + 40, at.bridge + 60]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.side + 30, 6, -0.6, -0.6);        // Side by Side: the left line, away from the friends
  line(at.cork + 70, 6, 0.62, 0.62);        // round the corkscrew's inside
  line(at.pile + 40, 5, 0, 0);              // across the seed pile, down its middle
  line(at.loop + 80, 6, 0, 0);              // through the wheel loop
  line(at.burrow + 40, 6, 0.45, -0.45);     // the Burrow S
  const pads = [];
  for (const [k, x] of [[40, 0], [76, 0.4], [104, -0.4]]) pads.push({ seg: at.chute + k, x, len: 4 });

  // ---------- the little map (the corkscrew shows as a loop and a third) ----------
  let total = 0; for (const s of segs) total += s.curve;
  const kk = (Math.PI * 2) / total;
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kk; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  // the roll: 0 to 360 degrees over the loop's 200 pieces, a smootherstep (it eases in and out), by distance
  function rollAt(z) {
    const q = (((z / SEG) % N) + N) % N, a0 = at.loop - 40, a1 = at.loopEnd + 40;   // 280 pieces (about 5 s): gentle on a phone
    if (q < a0 || q >= a1) return 0;
    const u = (q - a0) / (a1 - a0);
    return Math.PI * 2 * u * u * u * (u * (u * 6 - 15) + 10);
  }

  // not in a cup yet (cup 99 is no cup): a test track, raced by ?track=hamster
  const T = { id: "hamster", theme: "hamster", song: "hamster", cup: 99, test: true, name: "Hamster Hideaway", blurb: "Race through the hamster tubes",
    SEG, segs, N, LEN, START, parcels, sweets, pads, jumps, map, mapAspect, stretch: at, LIP, secCol, rollAt,
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
