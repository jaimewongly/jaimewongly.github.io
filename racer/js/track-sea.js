// Toot Toot Rally: Under the Sea Tunnel (the first track of Cup 4, Treasure and Tides), a drive through a glass tunnel
// on the sea floor, like the great glass tunnel at a Hawaii aquarium (Jaime's favourite place in the universe).
// Built like the other tracks (js/track.js, js/track-dessert.js): a long list of short road pieces with a bend and a
// height each, and a zone, so js/scenery-sea.js knows what to draw there.
// The lap: along the sunny seaside promenade (palms, beach huts, the turtle fountain), in through the SEASIDE AQUARIUM's
// grand doors under its great clock, and down THE SPIRAL RAMP: a glass tube winding round and round a coral pinnacle,
// down into the deep, the water turning bluer as you go. Then THE GLASS TUNNEL along the sea floor: the coral garden,
// the kelp forest (a great humpback whale and her calf gliding right over the glass), the giant clam with its pearl,
// sea turtles gliding over the glass all the way. Midway THE GLASS DOME HALL, a great bubble of glass on the sea floor
// with a ship's-wheel chandelier, turtles circling it and a spiral of fish swirling over it. Past the old shipwreck
// (an octopus on her deck) and the sunken ruins, a whale shark cruising by, dolphins playing, up the long ramp towards
// the shimmering surface, through the sunshine door and back out onto the promenade. Far off in the blue all lap long:
// a pod of whales, manta rays, schools of fish.
// On the road: BUBBLE VENTS in the tunnel floor that puff up a tall column of bubbles now and then (they glow and
// fizz just before): drive through a column and it nudges you sideways with a "Bloop!". Each lap they move about.
// s.tube: the glass tube is over this piece. s.domeR: how much wider the glass is here (the dome hall). s.alt: how deep
// (0 the surface, 1 the sea floor). s.sub: under the sea (1) or up in the sunshine (0).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "prom", tube: false, domeR: 1, alt: 0, sub: 0, tier: 0,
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
  mark("start");  road(0, 100, 0, 0, 0);            // the seaside promenade: the start straight
  mark("prom");   road(30, 40, 30, 1.8, 0);         // an easy right towards the aquarium
  mark("gate");   road(0, 44, 0, 0, 0);             // in through the grand doors, under the clock
  mark("spiral"); road(24, 300, 24, -3.6, -30);     // THE SPIRAL RAMP: round and round the coral pinnacle, down to the deep
  mark("tunnel"); road(30, 60, 30, 1.6, 2);         // THE GLASS TUNNEL: the coral garden,
  road(30, 50, 30, -2.2, -2);
  mark("kelp");   road(30, 110, 30, 0, 0);          //   the kelp forest (the whales pass over),
  mark("clam");   road(30, 50, 30, 2.4, 0);         //   round past the giant clam
  mark("dome");   road(20, 120, 20, -1.0, 0);       // THE GLASS DOME HALL
  mark("wreck");  road(30, 60, 30, 1.8, 0);         // past the old shipwreck
  mark("ruins");  road(30, 60, 30, -2.6, 0); road(20, 24, 20, 0, 0);   // and the sunken ruins
  mark("rise");   road(20, 150, 20, 1.4, 30);       // up the long ramp towards the shimmering surface
  mark("beach");  road(40, 76, 40, -2.8, 0);        // out through the sunshine door, along the beach
  const fixY = lastY();
  road(0, 40, 0, 0, -fixY / SEG);
  mark("court");  road(0, 44, 0, 0, 0);
  const N = segs.length, LEN = N * SEG;
  const START = 16;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  const zone = (a, b, z) => range(a, b, (s) => { s.zone = z; });
  zone(at.gate, at.spiral, "gate"); zone(at.spiral, at.tunnel, "spiral"); zone(at.tunnel, at.kelp, "tunnel"); zone(at.kelp, at.clam, "kelp");
  zone(at.clam, at.dome, "clam"); zone(at.dome, at.wreck, "dome"); zone(at.wreck, at.ruins, "wreck"); zone(at.ruins, at.rise, "ruins");
  zone(at.rise, at.beach, "rise"); zone(at.beach, N, "beach"); zone(at.court, N, "court");
  const DEEP = -segs[at.tunnel].p1.world.y;   // the sea floor's depth (the foot of the spiral)
  for (const s of segs) s.alt = Math.max(0, Math.min(1, -s.p1.world.y / DEEP));
  range(at.spiral, at.beach, (s) => { s.tube = true; s.sub = 1; s.wall = 1.62; });
  range(at.spiral, at.tunnel, (s) => { s.tier = s.alt < 0.36 ? 0 : s.alt < 0.7 ? 1 : 2; s.wall = 1.5; });
  // the dome hall: the glass swells out into a great round bubble and back (a sphere sat on the tube)
  const DOME = { a: at.dome, len: at.wreck - at.dome, R: 2.6 };
  range(at.dome, at.wreck, (s, i) => { const u = (i - at.dome + 0.5) / DOME.len * 2 - 1; s.domeR = Math.max(1, DOME.R * Math.sqrt(Math.max(0, 1 - u * u))); s.du = u; });
  const domeMid = at.dome + (DOME.len >> 1);

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x, seg: s.i, deep: s.sub }, o || {})); return s; };
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r3 = () => (rnd() * 3) | 0;
  const tubeZ = (z) => z === "spiral" || z === "tunnel" || z === "kelp" || z === "clam" || z === "dome" || z === "wreck" || z === "ruins" || z === "rise";

  // the promenade: lamps, palms, beach huts, flower planters; the beach and the sea on the left
  for (let i = 0; i < N; i += 3) {
    const s = seg(i), z = s.zone;
    if (z !== "prom" && z !== "beach" && z !== "court" && !(i < at.prom)) continue;
    if (i >= at.gate - 6 && i < at.spiral) continue;
    if (rnd() < 0.2) S(i, "palm" + (rnd() < 0.5 ? 0 : 1), -(1.75 + rnd() * 0.4), { ph: rnd() * 6 });
    if (rnd() < 0.34) S(i, "palm" + (rnd() < 0.5 ? 0 : 1), 2.9 + rnd() * 2.6, { ph: rnd() * 6 });
    else if (rnd() < 0.24) S(i, "planter" + r3(), 1.75 + rnd() * 0.3);
    if (rnd() < 0.12) S(i, "parasol" + r3(), -(2.5 + rnd() * 0.7));
  }
  for (const [i, x, v] of [[at.start + 8, 3.6, 0], [at.start + 40, 3.8, 1], [at.start + 74, 3.5, 2], [at.prom + 30, 4.0, 0], [at.prom + 70, 3.7, 1],
    [at.beach + 20, 3.7, 2], [at.beach + 64, 3.9, 0], [at.beach + 110, 3.6, 1], [at.beach + 150, 3.8, 2], [at.court + 30, 3.6, 0]]) S(i, "hut" + v, x, { ph: i });
  for (let i = 4; i < at.gate - 4; i += 14) { S(i, "lamp", -1.55, { ph: i }); S(i + 7, "lamp", 1.55, { ph: i + 7 }); }
  for (let i = at.beach + 6; i < N + 4; i += 14) { S(i, "lamp", -1.55, { ph: i }); S(i + 7, "lamp", 1.55, { ph: i + 7 }); }
  for (const [i, ph] of [[at.start + 46, 0], [at.start + 92, 2], [at.prom + 40, 1], [at.beach + 80, 3], [at.court + 30, 5]]) S(i, "sbunt", 0, { wide: true, ph, seg: i });
  S(at.start + 58, "fountain", 3.7, { seg: at.start + 58 });
  S(at.beach + 128, "fountain", 4.0, { seg: at.beach + 128 });
  S(at.start + 30, "welcome", -2.25);
  for (const [i, x] of [[at.start + 22, -2.2], [at.start + 66, -2.3], [at.beach + 40, -2.2], [at.beach + 100, -2.25]]) S(i, "lifering", x);
  // the seaside aquarium: its grand doors over the road, the clock in the shell above, flags flying
  S(at.gate + 20, "aquarium", 0, { wide: true, seg: at.gate + 20 });
  for (const sd of [-1, 1]) S(at.gate + 6, "flagp", sd * 1.9, { ph: sd + 1 });

  // ---------- under the sea: the reef all round the glass ----------
  // things outside the tube stand past the glass (|x| > 2.75); some on the sea floor, some up at the glass's height
  const out = (sd, a, b) => sd * (a + rnd() * (b - a));
  for (let i = at.spiral; i < at.beach; i += 3) {
    const s = seg(i), z = s.zone;
    if (z === "dome") continue;
    for (const sd of [-1, 1]) {
      if (z === "spiral" && sd < 0) continue;   // the pinnacle's wall is on the left (below)
      const r = rnd();
      if (z === "kelp") {
        if (r < 0.55) S(i, "kelp" + r3(), out(sd, 3.0, 4.4), { ph: rnd() * 6 });
        else if (r < 0.75) S(i, "kelp" + r3(), out(sd, 4.6, 7.5), { ph: rnd() * 6 });
        else if (r < 0.88) S(i, "rock" + r3(), out(sd, 3.4, 5.5));
        continue;
      }
      if (z === "rise") {
        if (r < 0.22) S(i, "coral" + ((rnd() * 6) | 0), out(sd, 3.0, 4.6));
        else if (r < 0.32) S(i, "rock" + r3(), out(sd, 3.4, 5.5));
        else if (r < 0.4) S(i, "kelp" + r3(), out(sd, 3.2, 5.2), { ph: rnd() * 6 });
        continue;
      }
      if (z === "spiral") {   // the open side: a few corals on the ledges
        if (r < 0.14) S(i, "coral" + ((rnd() * 6) | 0), out(sd, 3.0, 3.8));
        continue;
      }
      if (r < 0.42) S(i, "coral" + ((rnd() * 6) | 0), out(sd, 2.95, 4.3));
      else if (r < 0.6) S(i, "rock" + r3(), out(sd, 3.4, 5.6));
      else if (r < 0.7) S(i, "kelp" + r3(), out(sd, 4.2, 6.5), { ph: rnd() * 6 });
      else if (r < 0.78) S(i, "fan" + (rnd() < 0.5 ? 0 : 1), out(sd, 3.0, 4.0), { ph: rnd() * 6 });
      else if (r < 0.84) S(i, "shell" + (rnd() < 0.5 ? 0 : 1), out(sd, 2.9, 3.4));
      if (rnd() < 0.18) S(i, "coral" + ((rnd() * 6) | 0), out(sd, 5.5, 9));   // the reef going on, further out
    }
  }
  // THE SPIRAL: the coral pinnacle's wall going by on your left (a panel every 2 pieces, its corals for the depth)
  range(at.spiral, at.tunnel, (s, i) => { if ((i - at.spiral) % 3 === 0) S(i, "pin" + s.tier, -3.45); });
  S(at.spiral - 14, "dsign", 1.8); S(at.spiral - 14, "dsign", -1.8);
  // and on the outside of the spiral, a reef garden going round with you (near corals, rocks and kelp further out)
  range(at.spiral + 6, at.tunnel - 6, (s, i) => {
    if (i % 4 === 0) S(i, "coral" + ((rnd() * 6) | 0), 2.95 + rnd() * 0.9);
    if (i % 6 === 2) S(i, rnd() < 0.5 ? "rock" + r3() : "kelp" + r3(), 4.4 + rnd() * 1.6, { ph: rnd() * 6 });
    if (i % 9 === 5) S(i, "fan" + (rnd() < 0.5 ? 0 : 1), 3.5 + rnd() * 1.2, { ph: rnd() * 6 });
  });
  // anemones with clownfish darting in and out, sea fans swaying, giant shells
  for (const [i, x] of [[at.tunnel + 24, 3.1], [at.tunnel + 96, -3.15], [at.tunnel + 170, 3.2], [at.clam + 40, 3.1], [at.wreck + 30, -3.1], [at.ruins + 60, 3.15], [at.rise + 60, -3.1]]) S(i, "anem", x, { ph: i * 0.37 });
  for (const [i, x] of [[at.tunnel + 50, -3.3], [at.tunnel + 130, 3.4], [at.kelp + 70, -3.0], [at.wreck + 100, 3.2], [at.rise + 120, 3.1]]) S(i, "fan" + (i % 2), x, { ph: i });
  // the giant clam with its pearl, opening and closing (on your left, round the clam bend)
  S(at.clam + 70, "clam", -4.3, { seg: at.clam + 70 });
  for (const [k, x] of [[56, -3.1], [84, -3.2]]) S(at.clam + k, "shell" + (k % 2), x);
  // treasure chests glinting on the sand
  for (const [i, x] of [[at.clam + 30, 3.3], [at.wreck + 74, 4.2], [at.ruins + 110, -3.4]]) S(i, "chest", x, { ph: i });
  // THE SHIPWRECK on your right, bubbles rising out of her portholes, an octopus waving from her deck; her anchor
  S(at.wreck + 60, "wreck", 6.4, { seg: at.wreck + 60 });
  S(at.wreck + 90, "anchor", -3.4);
  // octopuses on the rocks, waving
  for (const [i, x] of [[at.tunnel + 140, -3.6], [at.ruins + 30, 3.6], [at.rise + 40, 3.4]]) S(i, "octo", x, { ph: i * 0.3 });
  // the sunken ruins: broken columns grown over with coral, an arch
  for (const [k, x, v] of [[20, 3.6, 0], [44, -3.8, 1], [70, 4.2, 1], [96, -3.6, 0], [130, 3.5, 0]]) S(at.ruins + k, "column" + v, x);
  S(at.ruins + 150, "rarch", -5.2, { seg: at.ruins + 150 });
  // seahorses bobbing in the kelp, little crabs and sea stars on the sand (Little Lagoons' own: js/tieins.js)
  for (const [i, x] of [[at.kelp + 30, 3.0], [at.kelp + 90, -3.05], [at.kelp + 150, 3.1], [at.rise + 90, -3.0]]) S(i, "seahorse", x, { ph: i * 0.7, lift: 900 + (i % 3) * 300 });
  for (const [i, x] of [[at.tunnel + 40, 3.05], [at.tunnel + 150, -3.0], [at.clam + 20, -3.0], [at.wreck + 40, 3.0], [at.ruins + 80, -3.0], [at.rise + 30, 3.0],
    [at.start + 28, -2.4], [at.beach + 30, -2.5], [at.beach + 90, -2.6]]) S(i, "ti_crab", x, { tie: 1, ph: i * 0.618 % 6 });
  for (const [i, x, v] of [[at.tunnel + 66, -3.0, 0], [at.tunnel + 110, 3.05, 1], [at.kelp + 120, 3.0, 2], [at.wreck + 120, -3.05, 3], [at.start + 50, -2.6, 1], [at.beach + 56, -2.7, 2]])
    S(i, "ti_star", x, { tie: 1, v, rot: (i % 3 - 1) * 0.35, ph: i * 0.618 % 6 });
  // fish: little schools swirling outside the glass at every height
  for (let i = at.spiral + 20; i < at.beach - 20; i += 24) {
    if (seg(i).zone === "dome") continue;
    const sd = (i / 24 | 0) % 2 ? 1 : -1;
    S(i, "school", sd * (3.6 + rnd() * 2.6), { ph: rnd() * 6, lift: 1100 + rnd() * 2900, c: (rnd() * 5) | 0, n: 8 + ((rnd() * 7) | 0) });
  }
  // round 2 (Jaime: "more fish than just whales"): long ribbons of fish streaming past the glass, rays gliding over the
  // sand, more seahorses, octopuses, crabs and sea stars, sea grass all along
  for (let i = at.spiral + 50; i < at.beach - 30; i += 70) {
    if (seg(i).zone === "dome") continue;
    const sd = (i / 70 | 0) % 2 ? -1 : 1;
    S(i, "s_stream", sd * (3.4 + rnd() * 1.6), { ph: rnd(), lift: 1500 + rnd() * 1800, c: (rnd() * 5) | 0, n: 15 + ((rnd() * 6) | 0), dir: rnd() < 0.5 ? -1 : 1 });
  }
  for (const [i, x, v] of [[at.tunnel + 34, 4.0, 0], [at.tunnel + 160, -4.4, 1], [at.kelp + 50, 4.6, 0], [at.clam + 44, 3.9, 1], [at.wreck + 50, -4.2, 0], [at.wreck + 104, 4.4, 1],
    [at.ruins + 50, -4.0, 1], [at.ruins + 140, 4.2, 0], [at.rise + 50, -4.3, 0], [at.rise + 110, 4.1, 1], [at.spiral + 150, 4.2, 1]]) S(i, "s_ray", x, { v, ph: i * 0.37, lift: 160 + (i % 4) * 90 });
  for (const [i, x] of [[at.tunnel + 60, 3.0], [at.tunnel + 116, -3.0], [at.clam + 90, 3.05], [at.wreck + 10, -3.0], [at.ruins + 100, 3.0], [at.rise + 140, 3.05]]) S(i, "seahorse", x, { ph: i * 0.7, lift: 700 + (i % 3) * 350 });
  for (const [i, x] of [[at.kelp + 20, 3.6], [at.clam + 76, 3.7], [at.wreck + 126, -3.5], [at.rise + 100, -3.6]]) S(i, "octo", x, { ph: i * 0.3 });
  for (const [i, x] of [[at.tunnel + 10, -3.0], [at.tunnel + 90, 3.0], [at.kelp + 60, -3.0], [at.kelp + 140, 3.05], [at.clam + 60, 3.0], [at.wreck + 84, -3.0], [at.ruins + 12, 3.05], [at.ruins + 160, -3.0], [at.rise + 76, 3.0], [at.rise + 130, -3.05]])
    S(i, "ti_crab", x, { tie: 1, ph: i * 0.618 % 6 });
  for (const [i, x, v] of [[at.tunnel + 136, -3.0, 2], [at.clam + 36, 3.0, 0], [at.ruins + 66, 3.05, 1], [at.rise + 16, -3.0, 3]]) S(i, "ti_star", x, { tie: 1, v, rot: (i % 3 - 1) * 0.35, ph: i * 0.618 % 6 });
  for (let i = at.spiral + 8; i < at.beach - 4; i += 5) {
    const z = seg(i).zone; if (z === "dome" || (z === "spiral" && i % 10)) continue;
    for (const sd of [-1, 1]) { if (z === "spiral" && sd < 0) continue; if (rnd() < 0.4) S(i, "s_grass" + (rnd() < 0.5 ? 0 : 1), sd * (2.85 + rnd() * 1.8), { ph: rnd() * 6 }); }
  }
  // SEA TURTLES gliding over the glass (Jaime's favourites), all the way along
  for (let i = at.spiral + 30; i < at.beach - 20; i += 24 + ((rnd() * 14) | 0)) {
    if (seg(i).zone === "dome") continue;
    S(i, "turtle", (rnd() - 0.5) * 2.6, { ph: rnd() * 6, lift: 3700 + rnd() * 1000, dir: rnd() < 0.5 ? -1 : 1 });
  }
  // THE BIG SEA FRIENDS up close: manta rays sweeping past, a whale shark cruising alongside, dolphins playing. (The whale
  // pods' big moments, over the kelp forest and across the long ramp, are drawn in the far blue: js/scenery-sea.js.)
  for (const [i, x, l] of [[at.tunnel + 120, 5.2, 4200], [at.clam + 10, -5.8, 5200], [at.wreck + 140, 6.0, 4600], [at.spiral + 200, 5.0, 3000], [at.rise + 70, -5.4, 4400]]) S(i, "manta", x, { seg: i, lift: l, ph: i * 0.13 });
  S(at.ruins + 120, "wshark", 7.5, { seg: at.ruins + 120, lift: 2600, ph: 1 });
  S(at.tunnel + 80, "wshark", -8.0, { seg: at.tunnel + 80, lift: 3000, ph: 3 });
  for (const [i, x, l] of [[at.spiral + 110, 5.6, 2600], [at.clam + 60, 6.0, 4800], [at.rise + 150, 5.0, 4200]]) S(i, "dolphins", x, { seg: i, lift: l, ph: i * 0.21 });
  // THE DOME HALL: the ship's-wheel chandelier, turtles circling the dome, a spiral of fish over it; coral planters
  // and the pearl fountains on its floor; the plaque at the door
  S(domeMid, "chand", 0, { seg: domeMid, lift: 6400 });
  S(domeMid + 30, "swirl", 0, { seg: domeMid + 30, lift: 10400 });
  for (let k = 0; k < 3; k++) S(domeMid, "orbit", 0, { seg: domeMid, ph: k * Math.PI * 2 / 3, lift: 9600 + k * 800, k });
  S(at.dome - 16, "domesign", 1.75); S(at.dome - 16, "domesign", -1.75);
  for (const [k, x, v] of [[24, -3.0, 0], [24, 3.0, 1], [136, -3.0, 1], [136, 3.0, 2]]) S(at.dome + k, "pot" + v, x);
  // (round 2: no fountains underwater: the pearl fountains are now two giant bubbler clams, puffing streams of bubbles up
  // the glass, the old sunken Seahorse King on his plinth, coral towers and glowing anemones round the hall)
  S(domeMid + 4, "clam", 3.3, { seg: domeMid + 4, puff: true, ph: 0.1 });
  S(domeMid - 40, "clam", -3.3, { seg: domeMid - 40, puff: true, ph: 0.6 });
  S(domeMid - 8, "s_statue", -3.5, { seg: domeMid - 8, ph: 1 });
  for (const [k, x, v] of [[30, 4.7, 0], [70, -5.2, 1], [110, 5.0, 1], [136, -4.6, 0]]) S(at.dome + k, "s_tower", x, { seg: at.dome + k, v });
  for (const [k, x, v] of [[16, -2.2, 1], [44, 2.3, 2], [64, -2.3, 2], [96, 2.2, 1], [124, -2.25, 1], [148, 2.2, 2]]) S(at.dome + k, "s_glow", x, { v, ph: k * 0.4 });
  // FLOODLIGHTS set into the hall's floor along the road, beams up the glass (Jaime loves how grand the hall feels)
  for (let k = 6; k < DOME.len - 2; k += 16) for (const sd of [-1, 1]) S(at.dome + k, "s_flood", sd * 1.42, { ph: k * 0.7 + sd, tall: 0.8 });
  for (let k = 14; k < DOME.len - 10; k += 20) for (const sd of [-1, 1]) { const r = seg(at.dome + k).domeR; if (r > 1.3) S(at.dome + k, "s_flood", sd * (2.55 * r - 0.9), { ph: k * 0.3, tall: 0.7 + r * 0.45 }); }
  // and a few along the glass tunnel's walkway, lighting up its ribs
  for (let i = at.tunnel + 8; i < at.rise; i += 18) { if (seg(i).zone === "dome") continue; S(i, "s_flood", ((i / 18 | 0) % 2 ? 1 : -1) * 1.9, { ph: i * 0.2, tall: 0.55 }); }
  S(at.rise - 10, "usign", 1.8); S(at.rise - 10, "usign", -1.8);
  // the dome's pearl lamps standing round its rim, and more coral urns along it
  for (let k = 10; k < DOME.len - 6; k += 14) for (const sd of [-1, 1]) { const r = seg(at.dome + k).domeR; if (r > 1.25) S(at.dome + k + (sd > 0 ? 7 : 0), "s_plamp", sd * (2.55 * r - 0.45), { ph: k * 0.3 + sd }); }
  for (const [k, x, v] of [[40, 3.5, 1], [88, 3.6, 2], [118, -3.5, 2]]) S(at.dome + k, "pot" + v, x);
  // blooms of jellyfish drifting up past the glass (the wreck, the ruins, the long ramp)
  for (const [i, x, l, n] of [[at.wreck + 20, -3.8, 1500, 5], [at.ruins + 16, 4.0, 1800, 6], [at.ruins + 70, -4.3, 1300, 4], [at.ruins + 120, 3.8, 2200, 5],
    [at.rise + 24, -3.9, 1700, 6], [at.rise + 76, 4.2, 2000, 5], [at.rise + 126, -4.0, 2400, 6]]) S(i, "s_jellies", x, { lift: l, n, ph: i * 0.37 % 1, v: i % 3 });
  // THE GLASS: a ring every 2 road pieces, a frame rib every 6 (the dome's first and last ribs gold); the sunshine door
  // at the top of the ramp. (Placed last on each piece, so the glass is drawn over what's outside it.)
  for (let i = at.spiral; i < at.beach; i += 2) {
    const s = seg(i), k = i - at.spiral;
    const dEdge = Math.min(Math.abs(i - at.dome), Math.abs(i - (at.wreck - 1)));
    S(i, "ring", 0, { wide: true, seg: i, n: k, rib: k % 6 === 0, gold: s.zone === "dome" && dEdge <= 1, r: s.domeR, mouth: i === at.spiral, last: i >= at.beach - 2 });
  }
  S(at.beach - 2, "sundoor", 0, { wide: true, seg: at.beach - 2 });
  // signs: bend chevrons on the promenade's bends (the glass says it all inside)
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve, z = seg(i + 6).zone;
    if (Math.abs(c) >= 1.7 && Math.abs(p) < 1.7 && !tubeZ(z) && z !== "gate") for (let k = 0; k < 4; k++) S(i + 6 + k * 8, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5);
  }
  S(START, "gantry", 0, { wide: true });

  // ---------- obstacles: bubble vents in the tunnel floor ----------
  // Each vent site plans itself every lap: on or off, which half of the road, its timing. A live vent fizzes a little
  // all the time; it glows and fizzes harder for a moment, then a tall column of bubbles roars up to the glass for about
  // a second. Only one half of the road: the other half is always clear. Drive into a column and it bumps you gently
  // sideways (out of it) with a "Bloop!", and lets you go (no chain: it won't push you again on this pass).
  const wrapZ = (dz) => ((dz % LEN) + LEN * 1.5) % LEN - LEN / 2;
  const CYCLE = 2.8, WARN = 0.7, BURST = 1.05, COL = 0.26;
  const VSITES = [[at.tunnel + 70, 20], [at.tunnel + 150, 20], [at.kelp + 40, 30], [at.kelp + 130, 30], [at.clam + 100, 16], [at.wreck + 30, 30], [at.wreck + 110, 20], [at.ruins + 40, 30], [at.ruins + 170, 20]]
    .map(([a, span]) => ({ a, span }));
  const list = [];
  let passes = 0, clock = 0;
  const WORDS = ["Bloop!", "Blub!", "Whoosh!", "Bloop!"];
  function plan(o, site) {
    site.pass = (site.pass || 0) + 1;
    o.on = Math.random() < [0.6, 0.8, 0.9, 0.9][Math.min(3, site.pass - 1)];
    o.z = (site.a + Math.floor(Math.random() * site.span)) * SEG + SEG / 2;
    o.x = (Math.random() < 0.5 ? -1 : 1) * (0.42 + Math.random() * 0.12);
    o.ph = Math.random() * CYCLE; o.hits = new Map(); o.sp = Math.random() * 6;
  }
  // where a vent is in its cycle: 0 idle, 1 warning (glow), 2 bursting; and how far through that part (0..1)
  function phase(o) {
    const q = ((clock + o.ph) % CYCLE + CYCLE) % CYCLE, idle = CYCLE - WARN - BURST;
    if (q < idle) return [0, q / idle];
    if (q < CYCLE - BURST) return [1, (q - idle) / WARN];
    return [2, (q - (CYCLE - BURST)) / BURST];
  }
  function reset() {
    list.length = 0; passes = 0;
    for (const s of VSITES) { s.pass = 0; s.near = false; const o = { obst: true, kind: "vent", site: s, z: 0, x: 0, st: [0, 0] }; plan(o, s); s.o = o; list.push(o); }
  }
  function step(dt, ctx) {
    clock += dt;
    const me = ctx.player; if (!me) return;
    for (const s of VSITES) {   // a vent moves to a fresh spot once you're well past it
      const o = s.o, dz = ((o.z - me.z) % LEN + LEN) % LEN;
      if (dz < LEN / 2 && dz < 9000) s.near = true;
      else if (s.near && dz > LEN / 2) { s.near = false; passes++; plan(o, s); }
    }
    for (const o of list) {
      o.st = phase(o);
      if (!o.on || o.st[0] !== 2) continue;
      for (const k of ctx.karts) {
        if ((k.isPlayer && ctx.rescued()) || k.air) continue;
        const dz = wrapZ(k.z - o.z);
        if (Math.abs(dz) > 170) continue;
        if (Math.abs(k.x - o.x) > COL + 0.1) continue;
        const last = o.hits.get(k);
        if (last != null && Math.abs(wrapZ(k.z - last)) < 3000) continue;
        o.hits.set(k, k.z);
        const sd = k.x >= o.x ? 1 : -1;
        k.bx = sd * 1.7; k.speed *= 0.86; k.bumpT = Math.max(k.bumpT || 0, 0.3);
        k.word = { text: WORDS[Math.floor(Math.random() * WORDS.length)], t: 0 };
        if (k.isPlayer) { if (window.SND && SND.pop) SND.pop(); if (ctx.bump) ctx.bump(k); }
      }
    }
  }
  // the friends see a fizzing vent too (most of the time) and take the other half of the road
  function dodge(k, target) {
    for (const o of list) {
      if (!o.on) continue;
      const dz = wrapZ(o.z - k.z);
      if (dz < -200 || dz > 5000) continue;
      if (Math.abs(target - o.x) > COL + 0.2) continue;
      if (((k.ai.phase * 97) % 1) > 0.35 + 0.55 * k.ai.skill) continue;
      target = o.x > 0 ? Math.min(target, o.x - COL - 0.3) : Math.max(target, o.x + COL + 0.3);
    }
    return target;
  }

  // item parcels, golden seashells and boost pads
  const parcels = [];
  for (const i of [at.start + 104, at.spiral + 160, at.kelp + 90, at.wreck + 150, at.rise + 120]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.spiral + 60, 6, -0.55, -0.55);   // the inside line round the pinnacle
  line(at.spiral + 230, 6, -0.55, -0.55);
  line(at.tunnel + 20, 5, 0, 0);
  line(at.kelp + 70, 6, 0.4, -0.4);
  line(at.dome + 50, 7, -0.5, 0.5);        // across the dome hall's floor
  line(at.wreck + 70, 5, -0.4, -0.4);
  line(at.rise + 60, 6, 0.3, 0.3);
  line(at.beach + 60, 5, -0.45, -0.45);
  const pads = [];
  for (const [k, x] of [[36, -0.35], [44, 0.35], [104, 0]]) pads.push({ seg: at.dome + k, x, len: 4 });
  for (const [k, x] of [[150, 0], [170, -0.4]]) pads.push({ seg: at.rise + k, x, len: 4 });

  // ---------- the little map (the spiral shows as one full loop) ----------
  let spiralCurve = 0; range(at.spiral, at.tunnel, (s) => { spiralCurve += s.curve; });
  const kSp = (Math.PI * 2) / Math.abs(spiralCurve);
  let a = 0, x = 0, y = 0; const pts = [];
  for (const s of segs) { pts.push([x, y]); a += s.curve * kSp; x += Math.sin(a); y -= Math.cos(a); }
  const ex = x, ey = y;
  for (let i = 0; i < pts.length; i++) { pts[i][0] -= ex * i / pts.length; pts[i][1] -= ey * i / pts.length; }
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  const map = pts.map((p) => [(p[0] - mnx) / (mxx - mnx), (p[1] - mny) / (mxy - mny)]);
  const mapAspect = (mxx - mnx) / (mxy - mny);

  const T = { id: "sea", theme: "sea", song: "sea", cup: 4, name: "Under the Sea Tunnel", blurb: "Through the glass tunnel",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: Object.assign({ domeMid }, at), DOME, DEEP,
    vent: { COL },
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  reset();
  (window.TRACKS = window.TRACKS || []).push(T);
})();
