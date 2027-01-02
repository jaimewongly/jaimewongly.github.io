/* Card fronts, set T (2027-01-01): Typhoon, the water dragon of the floating castles. winter-typhoon, summer-typhoon,
 * hol-newyear-typhoon, hol-earth-typhoon, hol-halloween-typhoon.
 * Same rules as the other sets: svg() gives the inner markup of a 680 x 480 scene; the friend (centre x 340, feet y
 * 456, about 270 tall) and the greeting ribbon (x 170-510, y 14-84) are laid over live, so those zones stay calm.
 * Flat fills, one outline colour #7a4e32, no gradients, never pure white, one flat sky colour, no glow or halos, no
 * stripe / gingham backgrounds, no round lollipop trees, no barns, no cast animals as scenery, no bugs, no religious
 * things, Halloween stays cute. Load after card-scenes-a.js and -b.js. */
(function () {
  "use strict";
  const S = window.CARD_SCENES = window.CARD_SCENES || {};
  const A = window.CARD_KIT.a, B = window.CARD_KIT.b;
  const O = "#7a4e32", n1 = A.n1, P = A.P, F = A.F, L = A.L, G = A.G, Ci = A.Ci, El = A.El;
  const R = B.R, rnd = B.rnd;
  const LIT = "#fbd66a", CREAM = "#fdf3e2", SNOW = "#eef2f6";
  const sky = (c) => `<rect width="680" height="480" fill="${c}"/>`;
  const inZone = (x, y) => B.inBanner(x, y, 10) || (x > 222 && x < 458 && y > 176);

  // a floating castle: an island of rock with a castle on it; (x, y) is the middle of its top edge, s the scale.
  // o: wall, wallD, roof, roofD, top (the grass or snow on the island), rock, rockD, snow (caps on the roofs), lit (windows), flag
  function castle(x, y, s, o = {}) {
    const c = Object.assign({ wall: "#e8dcc8", wallD: "#d4c6ae", roof: "#6f9fc0", roofD: "#5a88aa", top: "#8fc47a", rock: "#a89888", rockD: "#8e7e70", snow: false, lit: "#fff1c0", flag: "#e0604f", rain: false }, o);
    let t = "";
    // the rock underneath, hanging down in a point, with a few cracks and a waterfall option
    t += P(`M-66,0 Q-60,20 -40,30 Q-28,44 -18,62 Q-10,84 0,96 Q8,74 16,58 Q24,44 42,34 Q62,22 66,0Z`, c.rock, 2.6);
    t += F(`M10,30 Q26,30 42,34 Q24,44 16,58 Q10,74 0,96 Q12,62 10,30Z`, c.rockD);
    t += L(`M-30,14 Q-26,26 -30,36 M-8,24 Q-4,40 -10,58`, c.rockD, 2);
    // the island's top
    t += P(`M-70,2 Q-72,-8 -62,-8 H62 Q72,-8 70,2 Q40,12 0,10 Q-40,12 -70,2Z`, c.top, 2.6);
    // the curtain wall with a gate, then the towers and the keep
    t += R(-46, -46, 92, 40, c.wall, 2.6) + F(`M20,-46 H46 V-6 H20Z`, c.wallD);
    for (let i = 0; i < 6; i++) t += R(-46 + i * 16.4, -53, 10, 8, c.wall, 2, 1);
    t += P(`M-11,-6 V-22 Q-11,-32 0,-32 Q11,-32 11,-22 V-6Z`, "#8a5e40", 2.2) + L(`M0,-32 V-6`, O, 1.4);
    const tower = (tx, w, h, rh, rf, rfd, flag) => {
      let q = R(tx - w / 2, y * 0 - h, w, h - 2, c.wall, 2.6) + F(`M${n1(tx + w / 4)},${-h} h${n1(w / 4)} v${h - 4} h${-n1(w / 4)}Z`, c.wallD);
      q += P(`M${n1(tx - w / 2 - 5)},${-h + 2} L${tx},${-h - rh} L${n1(tx + w / 2 + 5)},${-h + 2}Z`, rf, 2.6) + F(`M${tx},${-h - rh} L${n1(tx + w / 2 + 5)},${-h + 2} H${tx}Z`, rfd);
      if (c.snow) q += P(`M${n1(tx - w / 2 - 6)},${-h + 3} Q${tx},${-h - rh * 0.55} ${n1(tx + w / 2 + 6)},${-h + 3} Q${n1(tx + w / 4)},${-h - 1} ${tx},${-h + 5} Q${n1(tx - w / 4)},${-h - 1} ${n1(tx - w / 2 - 6)},${-h + 3}Z`, SNOW, 2);
      if (flag) q += L(`M${tx},${-h - rh} V${-h - rh - 16}`, O, 2) + P(`M${tx},${-h - rh - 16} l14,4 l-14,5Z`, c.flag, 1.6);
      q += P(`M${n1(tx - 3.6)},${-h + 22} V${-h + 14} Q${tx},${-h + 9} ${n1(tx + 3.6)},${-h + 14} V${-h + 22}Z`, c.lit, 1.6);
      return q;
    };
    t += tower(-50, 24, 84, 30, c.roof, c.roofD, false) + tower(50, 24, 72, 26, c.roof, c.roofD, false) + tower(0, 30, 104, 38, c.roof, c.roofD, true);
    // little arched windows on the wall
    [-30, 30].forEach((wx) => { t += P(`M${wx - 4},-22 V-30 Q${wx},-36 ${wx + 4},-30 V-22Z`, c.lit, 1.6); });
    if (c.snow) t += P(`M-46,-47 Q-23,-52 0,-48 Q23,-52 46,-47 V-44 Q23,-47 0,-44 Q-23,-47 -46,-44Z`, SNOW, 1.8) + P(`M-68,-8 Q-50,-16 -34,-10 Q-16,-16 0,-10 Q18,-16 34,-10 Q52,-16 68,-8 Q40,4 0,2 Q-40,4 -68,-8Z`, SNOW, 2.2);
    return G(x, y, t, 0, s);
  }
  // a sea of cloud along the bottom: a back row and a front row of round bumps
  function cloudSea(y, back, front, edge = O) {
    const row = (yy, rad, fill, ph) => { const n = Math.ceil(700 / (rad * 2)); let p = `M-10,${yy}`; for (let i = 0; i < n; i++) p += ` a${rad},${rad} 0 0 1 ${rad * 2},0`; return `<path d="${p} V490 H-10Z" fill="${fill}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>`; };
    return row(y, 30, back) + row(y + 22, 26, front);
  }
  const wisp = (x, y, w, f) => P(`M${x},${y} q${w * 0.1},-12 ${w * 0.3},-8 q${w * 0.12},-16 ${w * 0.3},-4 q${w * 0.2},-8 ${w * 0.28},8 q${w * 0.1},4 ${w * 0.02},8 H${x}Z`, f, 2);
  const drops = (sd, n, top, bot, col, skip) => { const r = rnd(sd); let s = ""; for (let i = 0; i < n; i++) { const x = r() * 680, y = top + r() * (bot - top); if (B.inBanner(x, y, 8) || (skip && skip(x, y))) continue; s += `<path d="M${n1(x)},${n1(y)} l-3,9" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`; } return s; };
  function starry(sd, n, y1, col = "#fbefcf") { const r = rnd(sd), l = []; for (let i = 0; i < n; i++) { const x = r() * 680, y = 4 + r() * y1, z = r() < 0.22 ? 4 + r() * 3 : 1.2 + r() * 1.3; if (B.inBanner(x, y, 8)) continue; l.push([n1(x), n1(y), n1(z)]); } return B.stars(l, col); }
  // a firework: rays with a dot at each tip
  function firework(x, y, r, col, sd, tip) {
    const rr = rnd(sd), n = 12 + (sd % 3) * 2, off = rr() * 6; let s = "";
    for (let i = 0; i < n; i++) {
      const a = off + i / n * Math.PI * 2, r0 = r * 0.3, r1 = r * (i % 2 ? 0.74 : 1);
      s += `<path d="M${n1(x + Math.cos(a) * r0)},${n1(y + Math.sin(a) * r0)} L${n1(x + Math.cos(a) * r1)},${n1(y + Math.sin(a) * r1)}" stroke="${col}" stroke-width="${n1(r * 0.06 + 1.6)}" stroke-linecap="round"/>`;
      s += Ci(x + Math.cos(a) * (r1 + r * 0.14), y + Math.sin(a) * (r1 + r * 0.14), r * 0.045 + 1.3, tip || col, 0);
    }
    return s + Ci(x, y, r * 0.09 + 1.6, tip || col, 1.4);
  }
  // a carved pumpkin with a smile, foot x,y
  function jack(x, y, s, lit = true) {
    let o = P(`M0,-36 Q-5,-44 -2,-48 L4,-47 Q2,-41 5,-36Z`, "#8a9a52", 1.8) + El(-14, -17, 14, 17, "#ee9a52", 2.2) + El(14, -17, 14, 17, "#ee9a52", 2.2) + El(0, -18, 15, 19, "#f0a25c", 2.2);
    o += F(`M-24,-26 Q-27,-17 -24,-8 Q-21,-18 -24,-26Z`, "#f8c184");
    const fc = lit ? LIT : "#7a4e32";
    o += P(`M-9,-24 l5,-7 l5,7Z`, fc, 1.4) + P(`M3,-24 l5,-7 l5,7Z`, fc, 1.4) + P(`M-11,-13 Q0,-3 11,-13 Q5,-8 0,-8 Q-5,-8 -11,-13Z`, fc, 1.4);
    return G(x, y, o, 0, s);
  }
  // a friendly cloud-ghost: a sheet over a little lump of cloud, two dark eyes and a smile
  function ghost(x, y, s) {
    return G(x, y, P(`M-18,0 Q-22,-30 0,-34 Q22,-30 18,0 q-5,-5 -9,0 q-5,5 -9,0 q-5,-5 -9,0 q-5,5 -9,0Z`, "#f6efe2", 2.2) + Ci(-6, -20, 2.4, O, 0) + Ci(6, -20, 2.4, O, 0) + L(`M-5,-12 Q0,-8 5,-12`, O, 1.8), 0, s);
  }
  const hill = (x0, x1, y, f) => P(`M${x0},${y} Q${n1((x0 + x1) / 2)},${y - 40} ${x1},${y} Z`, f, 2.2);

  // ================================================================ winter-typhoon: snow over the sky castles
  S["winter-typhoon"] = { svg: () => {
    let o = sky("#cfdfec") + A.cloud(90, 70, 0.66, "#eef2f6", "#dae4ec", "#f6f8fa") + A.cloud(606, 60, 0.6, "#eef2f6", "#dae4ec", "#f6f8fa");
    // far castles, small and pale
    o += castle(268, 150, 0.36, { wall: "#dfe6ee", wallD: "#ccd6e0", roof: "#9fb6cc", roofD: "#8aa2ba", top: SNOW, rock: "#b8c0c8", rockD: "#a2acb6", snow: true, flag: "#c9826f" });
    o += castle(430, 126, 0.3, { wall: "#dfe6ee", wallD: "#ccd6e0", roof: "#9fb6cc", roofD: "#8aa2ba", top: SNOW, rock: "#b8c0c8", rockD: "#a2acb6", snow: true, flag: "#c9826f" });
    // the near castles: left big, right a little higher
    o += castle(108, 262, 1.0, { wall: "#efe2cc", wallD: "#dccdb2", roof: "#6f96b8", roofD: "#5a80a2", top: SNOW, rock: "#a8a0a0", rockD: "#8e8688", snow: true });
    o += B.pine(34, 252, 54, "#4f7a6a", SNOW, 2, false) + B.pine(188, 254, 42, "#4f7a6a", SNOW, 2, false);
    o += castle(580, 236, 0.94, { wall: "#efe2cc", wallD: "#dccdb2", roof: "#b9785a", roofD: "#a0664c", top: SNOW, rock: "#a8a0a0", rockD: "#8e8688", snow: true, flag: "#5f8fb8" });
    o += B.pine(520, 226, 50, "#4f7a6a", SNOW, 2, false) + B.pine(636, 228, 40, "#4f7a6a", SNOW, 2, false);
    // a rope bridge of lanterns between the near castles is left out: the middle stays calm for the friend
    o += cloudSea(396, "#dfe8f0", "#f0f4f8");
    o += wisp(-4, 374, 150, "#f0f4f8") + wisp(560, 366, 130, "#f0f4f8");
    o += B.flakes(91, 70, 0, 480, (x, y) => (x > 222 && x < 458 && y > 176) || y > 440);
    return o;
  } };

  // ================================================================ summer-typhoon: sunset over the cloud sea
  S["summer-typhoon"] = { svg: () => {
    let o = sky("#f6cba8");
    o += Ci(486, 338, 64, "#fbe4a0", 2.6);
    o += A.cloud(96, 110, 0.7, "#fbe0d2", "#f2c8b8", "#fdeee4") + A.cloud(592, 96, 0.76, "#fbe0d2", "#f2c8b8", "#fdeee4") + A.cloud(440, 176, 0.4, "#fbe0d2", "#f2c8b8", "#fdeee4");
    o += castle(112, 268, 0.96, { wall: "#f3dcc0", wallD: "#e2c6a4", roof: "#c8604a", roofD: "#a84c3c", top: "#9fbf6e", rock: "#b09080", rockD: "#947464", flag: "#f2c14e" });
    o += castle(574, 232, 0.9, { wall: "#f3dcc0", wallD: "#e2c6a4", roof: "#c8604a", roofD: "#a84c3c", top: "#9fbf6e", rock: "#b09080", rockD: "#947464", flag: "#f2c14e" });
    o += castle(268, 168, 0.32, { wall: "#f0d2b4", wallD: "#dfbd9c", roof: "#d88468", roofD: "#c26f56", top: "#b4c880", rock: "#c0a090", rockD: "#a88878" });
    // a few gulls-free sky: two little wisps of cloud across the sun
    o += wisp(250, 340, 160, "#f9d4c0") + wisp(420, 364, 150, "#f9d4c0");
    o += cloudSea(392, "#f2b9a4", "#fad2be");
    o += wisp(30, 380, 140, "#fde4d4") + wisp(536, 374, 130, "#fde4d4");
    return o;
  } };

  // ================================================================ New Year's: fireworks over the floating castles
  S["hol-newyear-typhoon"] = { svg: () => {
    let o = sky("#2b3670") + starry(71, 70, 250);
    o += firework(560, 120, 52, "#e8818a", 41, "#f6b8c4") + firework(108, 128, 46, "#f2c14e", 42, "#fbe08a") + firework(470, 200, 30, "#7fd0b0", 43) + firework(640, 232, 24, "#9bc4f0", 44) + firework(200, 215, 26, "#f6b8c4", 45);
    o += castle(118, 300, 0.92, { wall: "#8e9cc8", wallD: "#7a88b4", roof: "#4f5a8e", roofD: "#3f4a7a", top: "#4f7a70", rock: "#5e5a7a", rockD: "#4c4866", lit: LIT, flag: "#e8818a" });
    o += castle(572, 284, 0.86, { wall: "#8e9cc8", wallD: "#7a88b4", roof: "#5e4a7e", roofD: "#4c3a6a", top: "#4f7a70", rock: "#5e5a7a", rockD: "#4c4866", lit: LIT, flag: "#f2c14e" });
    o += cloudSea(410, "#5a6aa4", "#7482b8");
    o += wisp(-4, 388, 150, "#7482b8") + wisp(548, 384, 140, "#7482b8");
    // lanterns drifting up off the cloud sea
    [[60, 340, 0.8], [214, 318, 0.6], [470, 330, 0.7], [628, 392, 0.74]].forEach(([x, y, s]) => { o += B.paperLantern(x, y, 12 * s + 2, "#f2c14e", "#d8a43a"); });
    return o;
  } };

  // ================================================================ Earth Day: a soft rain, a tree planted in the castle garden
  S["hol-earth-typhoon"] = { svg: () => {
    let o = sky("#c4dce4") + A.cloud(90, 64, 0.7, "#dde7ec", "#c8d6de", "#eaf1f4") + A.cloud(590, 56, 0.72, "#dde7ec", "#c8d6de", "#eaf1f4") + A.cloud(330, 122, 0.4, "#dde7ec", "#c8d6de", "#eaf1f4");
    o += castle(120, 272, 1.04, { wall: "#ece0c8", wallD: "#d8caac", roof: "#5f9a9a", roofD: "#4c8484", top: "#7fb268", rock: "#a89888", rockD: "#8e7e70", flag: "#f2c14e" });
    // the new tree on the left island: a trunk with a bushy, uneven crown, and a stake
    o += R(150, 236, 7, 28, "#9a6a48", 2) + A.crown(154, 226, 24, 22, ["#5f8f56", "#7aa866", "#94bf7c", "#b4d69c"], 7) + L(`M138,262 V240`, "#a8754e", 2.4);
    o += castle(574, 244, 0.92, { wall: "#ece0c8", wallD: "#d8caac", roof: "#5f9a9a", roofD: "#4c8484", top: "#7fb268", rock: "#a89888", rockD: "#8e7e70", flag: "#e0604f" });
    // rows of sprouts on the right island and a watering can
    [514, 532, 550].forEach((x, i) => { o += L(`M${x},${242} v-${8 + i * 2}`, "#5f8f56", 2.4) + A.leaf(x, 234 - i * 2, -30, 9, 3.4, "#7aa866") + A.leaf(x, 234 - i * 2, 30, 9, 3.4, "#94bf7c"); });
    o += A.wateringCan(636, 246, 0.42);
    o += cloudSea(398, "#d8e6ea", "#e8f0f2");
    o += wisp(-4, 378, 140, "#e8f0f2");
    o += drops(73, 90, 100, 470, "#6fa4c0", (x, y) => (x > 222 && x < 458 && y > 176));
    return o;
  } };

  // ================================================================ Halloween: lit pumpkins along the castle wall, friendly cloud-ghosts
  S["hol-halloween-typhoon"] = { svg: () => {
    let o = sky("#4a3f72") + starry(82, 46, 190, "#f4e7c4");
    o += Ci(560, 96, 40, "#f8e6b4", 2.4) + Ci(548, 86, 8, "#ecd49c", 0) + Ci(574, 108, 5, "#ecd49c", 0) + Ci(571, 80, 4, "#ecd49c", 0);
    o += castle(118, 292, 1.0, { wall: "#8a7aa8", wallD: "#776893", roof: "#5e4a7e", roofD: "#4c3a6a", top: "#5f8a60", rock: "#6a5e7e", rockD: "#584c6c", lit: LIT, flag: "#ee9a52" });
    o += jack(52, 290, 0.5) + jack(88, 294, 0.42) + jack(160, 292, 0.46) + jack(190, 288, 0.36);
    o += castle(574, 262, 0.92, { wall: "#8a7aa8", wallD: "#776893", roof: "#5e4a7e", roofD: "#4c3a6a", top: "#5f8a60", rock: "#6a5e7e", rockD: "#584c6c", lit: LIT, flag: "#ee9a52" });
    o += jack(520, 262, 0.46) + jack(628, 262, 0.5) + jack(604, 266, 0.36);
    o += ghost(262, 158, 0.9) + ghost(434, 140, 0.7);
    o += cloudSea(410, "#6a5e98", "#8076ae");
    o += wisp(-4, 388, 150, "#8076ae") + wisp(544, 384, 140, "#8076ae");
    o += jack(60, 442, 0.7) + jack(616, 446, 0.62);
    return o;
  } };
})();
