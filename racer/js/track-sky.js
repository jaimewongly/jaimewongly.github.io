// Toot Toot Rally: Castle in the Clouds (Cup 2), floating sky islands joined by suspension bridges (Jaime loves them).
// Built like the other tracks (js/track.js, js/track-mountain.js): a long list of short road pieces with a bend and a
// height each. Every piece also knows its zone (castle, isle, puff, grand, rope, hump, draw), how wide its island is on
// each side (edgeL / edgeR, road half-widths; 0 on a bridge, where there's only the cloud sea far below) and its wall.
// The lap: out of the castle courtyard through the back gate, across a meadow isle with cloud houses and balloons, over
// the first little rope bridge, round the waterfall isle and through a cloud (a soft white-out), then a long left bend
// round tall rock spires... and THE GRAND BRIDGE spans the view: two tall coral towers with gold caps, big swooping main
// cables, hangers flicking past, string lights, a long gentle rise to mid-span and a fall (rainbow boost pads on the way
// down). Then the rainbow isle and its little stone hump bridge over a stream, another cloud, the second rope bridge,
// a sweeping descent, and home over the castle DRAWBRIDGE (it lifts and lowers on a timer, warning lamps flashing: when
// it's up you zoom up one leaf and down the other) and in through the gatehouse.
// The bridges: each has towers, anchors and a hanger every 2 road pieces; a hanger's height is where the main cable is
// above the deck there (js/scenery-sky.js draws the cables by joining the hanger tops, far to near).
(() => {
  "use strict";
  const SEG = 200;
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const ease = { in: (a, b, p) => a + (b - a) * p * p, inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5) };
  function add(curve, y) {
    const n = segs.length;
    segs.push({ i: n, curve, sprites: [], cars: [], zone: "isle", deck: false, edgeL: 4, edgeR: 4,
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
  mark("start");   road(0, 100, 0, 0, 0);          // the castle courtyard, out through the back gate
  mark("meadow");  road(30, 70, 30, 2.4, 3);       // the meadow isle: cloud houses, balloons, an easy right
  mark("rope1");   road(0, 45, 0, 0, -1.2); road(0, 45, 0, 0, 1.2);   // the first rope bridge (it sags a little)
  mark("isle2");   road(40, 60, 40, -3.6, 6);      // climbing left round the waterfall isle
  road(30, 40, 30, 3.0, 2);
  mark("puff1");   road(0, 50, 0, 0, 0);           // straight through a cloud
  mark("reveal");  road(50, 90, 50, -4.2, -2);     // the long left bend round the rock spires...
  mark("app");     road(0, 30, 0, 0, 0);           // ...and there it is
  mark("grand");   road(0, 150, 0, 0, 6); road(0, 150, 0, 0, -6);   // THE GRAND BRIDGE: up to mid-span and down
  mark("isle4");   road(30, 50, 30, 3.4, 0);       // the rainbow isle
  mark("hump");    road(0, 10, 0, 0, 1.4); road(0, 10, 0, 0, -1.4);  // a little stone hump bridge over a stream
  road(40, 60, 40, -3.0, 3);
  mark("puff2");   road(0, 40, 0, 0, 0);           // another cloud
  mark("rope2");   road(0, 50, 0, 0, -1.4); road(0, 50, 0, 0, 1.4);  // the second rope bridge
  mark("isle5");   road(40, 80, 40, 3.8, -6);      // a sweeping descent
  road(30, 40, 30, -2.6, 0);
  mark("home");    road(40, 60, 40, 3.0, 0);       // round towards the castle
  const fixY = lastY();
  road(0, 30, 0, 0, -fixY / SEG);
  mark("draw");    road(0, 36, 0, 0, 0);           // the drawbridge over the cloud moat
  mark("court");   road(0, 50, 0, 0, 0);           // in through the gatehouse, into the courtyard
  const N = segs.length, LEN = N * SEG;
  const START = 14;

  const range = (a, b, f) => { for (let i = a; i < b; i++) f(segs[((i % N) + N) % N], i); };
  const seg = (i) => segs[((i % N) + N) % N];
  // the islands' shape: a wavy edge either side, narrowing to a tip where a bridge leaves
  for (const s of segs) {
    s.edgeL = 3.6 + 1.6 * Math.sin(s.i * 0.021 + 1) + 0.8 * Math.sin(s.i * 0.057);
    s.edgeR = 3.6 + 1.6 * Math.sin(s.i * 0.019 + 4) + 0.8 * Math.sin(s.i * 0.049 + 2);
  }
  const BR = [];   // the bridges (js/scenery-sky.js reads their style)
  // the island tips either side narrow right in to the road's edge where a bridge or a sky strip leaves
  function tips(a, len) {
    for (const [b0, dir] of [[a - 1, -1], [a + len, 1]]) for (let k = 0; k < 26; k++) {
      const s = seg(b0 + dir * k); if (s.edgeL === 0 && s.edgeR === 0) continue;
      const p = k / 26, e = 1.2 + (1 - Math.pow(1 - p, 2)) * 2.6;
      s.edgeL = Math.min(s.edgeL, e); s.edgeR = Math.min(s.edgeR, e);
    }
  }
  // the bridges are narrow: a thin walkway, then a sheer drop to the cloud sea far below
  function bridge(a, len, style) {
    BR.push(Object.assign({ a, len }, style));
    range(a, a + len, (s) => { s.zone = style.rope ? "rope" : "grand"; s.deck = true; s.wall = style.rope ? 1.1 : 1.15; s.edgeL = s.edgeR = 0; });
    tips(a, len);
  }
  // the sky strips: island-to-island causeways of stone, just the road, a thin edge and a low rail, sky either side
  const STRIPS = [];
  function strip(a, len) {
    STRIPS.push({ a, len });
    range(a, a + len, (s) => { s.zone = "strip"; s.wall = 1.22; s.edgeL = s.edgeR = 0; });
    tips(a, len);
  }
  range(at.court - 6, N + at.meadow - 20, (s) => { s.zone = "castle"; });
  range(at.puff1, at.puff1 + 50, (s) => { s.zone = "puff"; });
  range(at.puff2, at.puff2 + 40, (s) => { s.zone = "puff"; });
  range(at.hump, at.hump + 20, (s) => { s.zone = "hump"; s.wall = 1.25; });
  range(at.draw, at.draw + 36, (s) => { s.zone = "draw"; s.deck = true; s.wall = 1.2; s.edgeL = s.edgeR = 0; });
  for (const b0 of [at.draw - 1, at.draw + 36]) for (let k = 0; k < 10; k++) { const s = seg(b0 + (b0 < at.draw ? -k : k)); s.edgeL = Math.min(s.edgeL, 1.6 + k * 0.3); s.edgeR = Math.min(s.edgeR, 1.6 + k * 0.3); }
  // the bridges: towers T1 and T2 (cable at its highest), anchors at the ends, the main cable dipping low at mid-span
  const GRAND = { H: 7800, low: 950, cx: 1.2, rail: 330, t1: 40, t2: 260, rope: false };
  const ROPE = { H: 3000, low: 650, cx: 1.15, rail: 380, t1: 8, rope: true };
  bridge(at.grand, 300, GRAND);
  bridge(at.rope1, 90, Object.assign({}, ROPE, { t2: 82 }));
  bridge(at.rope2, 100, Object.assign({}, ROPE, { t2: 92 }));
  strip(at.isle2 + 40, 70);    // a twisting causeway climbing round the waterfall isle
  strip(at.isle5 + 48, 54);    // and one on the sweeping descent
  // where the main cable is above the deck at road piece k of a bridge
  function cableH(B, k) {
    const { H, low, t1, t2, len } = B;
    if (k <= t1) return 120 + (H - 120) * Math.pow(k / t1, 1.5);
    if (k >= t2) return 120 + (H - 120) * Math.pow((len - k) / (len - t2), 1.5);
    const u = (k - t1) / (t2 - t1) * 2 - 1; return low + (H - low) * u * u;
  }

  // ---------- what's by the road ----------
  const S = (i, kind, x, o) => { const s = seg(i); s.sprites.push(Object.assign({ kind, x }, o || {})); return s; };
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const TREES = ["stree0", "stree1", "stree2"];
  // the bridges' towers, anchors and hangers
  BR.forEach((B, b) => {
    for (let k = 1; k < B.len; k += 2) {
      const i = B.a + k;
      if (k === 1 || k === B.len - 1) S(i, "anchor", 0, { b, n: k, h: B.rope ? 300 : 560, anchor: true });
      else if (Math.abs(k - B.t1) <= 1 || Math.abs(k - B.t2) <= 1) { if (k === B.t1 - 1 || k === B.t2 - 1) S(i + 1, B.rope ? "rtower" : "tower", 0, { b, n: k + 1, h: B.H, tower: true, wide: true }); }
      else S(i, "hang", 0, { b, n: k, h: cableH(B, k) });
    }
  });
  // the strips' low rails: stone posts every 2 road pieces (scenery-sky.js joins them with a rail)
  STRIPS.forEach((St, b) => { for (let k = 0; k <= St.len; k += 2) S(St.a + k, "spost", 0, { st: b, n: k }); });
  // the roadside, island by island
  for (let i = 0; i < N; i += 3) {
    const s = seg(i);
    if (s.deck || s.zone === "castle" || s.zone === "hump") continue;
    for (const side of [-1, 1]) {
      const e = side < 0 ? s.edgeL : s.edgeR, r = rnd();
      if (e < 1.6) continue;
      if (s.zone === "puff") { if (i % 6 === 0) S(i, "cpuff", side * (1.7 + rnd() * 1.6)); continue; }
      if (r < 0.2) S(i, TREES[Math.floor(rnd() * 3)], side * (1.9 + rnd() * Math.max(0.2, e - 2.3)));
      else if (r < 0.3) S(i, "sflowers", side * (1.5 + rnd() * 0.3));
      else if (r < 0.36 && e > 3) S(i, "cpuff", side * (e - 0.3));
    }
  }
  // the island edges have little cloud puffs hugging them, and floating isles drift far out over the cloud sea
  for (let i = 0; i < N; i += 29) {
    const s = seg(i); if (s.deck) continue;
    const side = (i / 29) % 2 ? 1 : -1;
    S(i, "fisle" + ((i / 29) % 2 | 0), side * (12 + rnd() * 10), { lift: 1500 + rnd() * 2600, ph: rnd() * 6 });
  }
  // hot-air balloons, floating high beside the bridges and the meadow
  const balloon = (i, x, lift, v) => S(i, "balloon" + v, x, { lift, ph: i * 0.37 });
  balloon(at.meadow + 40, 6, 2600, 0); balloon(at.meadow + 100, -7.5, 3800, 1);
  balloon(at.grand + 70, -4.5, 3200, 2); balloon(at.grand + 120, 5.2, 4800, 0); balloon(at.grand + 190, -6.5, 5400, 1); balloon(at.grand + 230, 4.2, 2400, 2);
  balloon(at.rope2 + 50, 5.5, 3000, 1); balloon(at.isle5 + 60, -6, 4200, 2);
  // (Mr. Picky round 2) garden lamps with flower baskets along the islands' roads, a fuller midground between the trees
  for (let i = 9, k = 0; i < N; i += 16) {
    const s = seg(i); if (s.deck || s.zone !== "isle") continue;
    const side = k++ % 2 ? 1 : -1; if ((side < 0 ? s.edgeL : s.edgeR) < 1.95) continue;
    S(i, "slamp", side * 1.72, { ph: i * 0.7 });
  }
  // the meadow isle's cloud houses
  for (const [k, x, v] of [[10, 3.2, 0], [26, -3.4, 1], [52, 3.6, 1], [78, -3.2, 0], [104, 3.3, 0]]) S(at.meadow + k, "chouse" + v, x);
  for (const [k, x, v] of [[30, -3.4, 1], [66, 3.5, 0]]) S(at.isle4 + k, "chouse" + v, x);
  for (const [k, x, v] of [[18, 3.4, 0], [134, -3.6, 1]]) S(at.isle5 + k, "chouse" + v, x);
  // the rock spires on the inside of the big reveal bend (the bridge hides behind them, then swings into view)
  for (let k = 0; k < 7; k++) S(at.reveal + 20 + k * 18, "spire", -(2.4 + (k % 2) * 0.5));
  // the banks of cloud you dive into
  S(at.puff1, "pwall", 0, { wide: true }); S(at.puff2, "pwall", 0, { wide: true });
  // a rainbow arching over the road on the rainbow isle, and a stream under the hump bridge
  S(at.isle4 + 12, "rainbow", 0, { wide: true });
  for (const k of [0, 6, 12, 18]) { S(at.hump + k + 1, "hpar", -1.34); S(at.hump + k + 1, "hpar", 1.34); }
  // pennant poles along the castle approach and on the meadow
  for (let k = 0; k < 6; k++) S(at.home + 20 + k * 20, "pennant", (k % 2 ? 1 : -1) * 1.75, { ph: k * 1.3 });
  for (let k = 0; k < 4; k++) S(at.meadow + 6 + k * 30, "pennant", (k % 2 ? -1 : 1) * 1.75, { ph: k * 0.9 });
  // the castle: walls and round towers round the courtyard, the great keep beyond, the gatehouses you drive through
  const castle = (i0, i1) => {
    for (let i = i0; i < i1; i += 8) { S(i, "cwall", -2.5); S(i + 4, "cwall", 2.5); }
    for (let i = i0 + 2; i < i1; i += 24) { S(i, "ctower", -2.7, { ph: i * 0.3 }); S(i + 12, "ctower", 2.7, { ph: i * 0.5 }); }
  };
  castle(at.court + 4, N);
  castle(0, at.start + 80);
  S(at.start + 40, "keep", -6.2);
  S(at.court + 30, "keep", 6.4);
  S(at.court + 3, "gate", 0, { wide: true, ph: 0 });   // the gatehouse at the drawbridge
  S(at.start + 84, "gate", 0, { wide: true, ph: 2 });  // the back gate out of the courtyard
  // the drawbridge: lamp posts at both ends, chains from the posts to the leaves' tips
  S(at.draw + 35, "dpost", 0, { wide: true, end: 1 });
  S(at.draw + 18, "dtip", 0, { wide: true });
  S(at.draw, "dpost", 0, { wide: true, end: 0 });
  S(at.draw - 30, "dsign", -1.75);
  // the welcome sign and bend signs
  S(at.meadow + 4, "ssign", -2.4);
  for (let i = 0; i < N; i++) {
    const c = segs[i].curve, p = segs[(i + N - 1) % N].curve;
    if (Math.abs(c) >= 2.5 && Math.abs(p) < 2.5 && !seg(i + 6).deck) for (let k = 0; k < 4; k++) { const j = i + 6 + k * 8; if (seg(j).edgeL > 1.7 && seg(j).edgeR > 1.7) S(j, c > 0 ? "chevR" : "chevL", c > 0 ? -1.5 : 1.5); }
  }
  // the start arch
  S(START, "gantry", 0, { wide: true });

  // ---------- the drawbridge: two leaves that lift on a timer (when up, the road makes a hump over the middle) ----------
  const DLEN = 36, HALF = DLEN / 2, RISE = 1150;   // world units at the tips, fully up
  const CYCLE = [["down", 5.5], ["rise", 1.6], ["up", 4.2], ["fall", 1.6]];
  const base = [];
  for (let k = 0; k <= DLEN; k++) base.push(k < DLEN ? seg(at.draw + k).p1.world.y : seg(at.draw + DLEN - 1).p2.world.y);
  const DB = { phase: 0, t: 0, lift: 0, warn: false, a: at.draw, len: DLEN };
  function setLift(v) {
    DB.lift = v;
    for (let k = 0; k < DLEN; k++) {
      const s = seg(at.draw + k), o1 = (k <= HALF ? k / HALF : (DLEN - k) / HALF) * v * RISE, k2 = k + 1, o2 = (k2 <= HALF ? k2 / HALF : (DLEN - k2) / HALF) * v * RISE;
      s.p1.world.y = base[k] + o1; s.p2.world.y = base[k2] + o2;
    }
  }
  const smooth = (p) => p * p * (3 - 2 * p);

  // the drawbridge runs on the obstacles hooks (game.js calls step every frame, reset at the start of each race)
  const list = [];
  let passes = 0;
  function reset() { DB.phase = 0; DB.t = 0; DB.warn = false; setLift(0); passes = 0; }
  function step(dt) {
    DB.t += dt;
    while (DB.t >= CYCLE[DB.phase][1]) { DB.t -= CYCLE[DB.phase][1]; DB.phase = (DB.phase + 1) % CYCLE.length; if (DB.phase === 0) passes++; }
    const name = CYCLE[DB.phase][0], p = DB.t / CYCLE[DB.phase][1];
    const v = name === "down" ? 0 : name === "up" ? 1 : name === "rise" ? smooth(p) : 1 - smooth(p);
    DB.warn = name !== "down" || p > 0.75;   // the lamps start flashing a moment before it moves
    if (Math.abs(v - DB.lift) > 1e-4) setLift(v);
  }
  const dodge = (k, target) => target;
  // AIRBORNE JUMPS (js/jumps.js): fly off the top of the drawbridge while it's up (the higher it is, the bigger the
  // jump), and a little hop off the crest of the stone hump bridge on the rainbow isle
  const jumps = [{ seg: at.draw + HALF - 1, power: () => 250 + 650 * DB.lift, when: () => DB.lift > 0.35 }, { seg: at.hump + 9, power: 1000 }];

  // item parcels, sweets and rainbow boost pads (down the grand bridge's far side)
  const parcels = [];
  for (const i of [at.start + 108, at.isle2 + 70, at.isle4 + 40]) for (const x of [-0.6, -0.2, 0.2, 0.6]) parcels.push({ seg: i, x, gone: 0 });
  const sweets = [];
  const line = (i0, n, x0, x1) => { for (let k = 0; k < n; k++) sweets.push({ seg: i0 + k * 5, x: x0 + (x1 - x0) * (k / Math.max(1, n - 1)), col: k % 4, taken: false }); };
  line(at.start + 50, 5, 0.45, 0.45);
  line(at.rope1 + 25, 6, 0, 0);          // down the middle of the rope bridge
  line(at.isle2 + 30, 5, -0.6, -0.6);
  line(at.puff1 + 10, 5, -0.4, 0.4);
  line(at.grand + 100, 6, -0.5, 0.5);    // up to mid-span
  line(at.grand + 150, 5, 0, 0);
  line(at.hump + 2, 4, 0, 0);
  line(at.rope2 + 30, 6, 0.4, -0.4);
  line(at.isle5 + 70, 5, 0.6, 0.6);
  line(at.home + 50, 5, -0.45, -0.45);
  const pads = [];
  for (const [k, x] of [[176, 0], [206, -0.42], [236, 0.42]]) pads.push({ seg: at.grand + k, x, len: 4 });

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

  const T = { id: "sky", theme: "sky", song: "sky", cup: 2, name: "Castle in the Clouds", blurb: "Over the sky bridges",
    SEG, segs, N, LEN, START, parcels, sweets, pads, map, mapAspect, stretch: at, bridges: BR, strips: STRIPS, drawbridge: DB, jumps,
    obstacles: { list, reset, step, dodge, get passes() { return passes; } },
    at: (z) => segs[Math.floor((((z % LEN) + LEN) % LEN) / SEG) % N] };
  (window.TRACKS = window.TRACKS || []).push(T);
})();
