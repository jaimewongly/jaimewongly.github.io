// Toot Toot Rally: the beauty layer for Seaside Harbour (the town's harbour, js/track-harbour.js).
// A bright summer sky over the open sea, far headlands with white cottages, boats sailing on the horizon; by the road a
// sandy beach, the sea rolling in, beach huts, rope fences, piers, a lighthouse, lobster pots and sandcastles.
// Moving all the time: the sea rolls and sparkles, foam laps the sand, boats and buoys bob, pennants flap, the
// lighthouse lamp glows and sweeps, gulls glide over, and a little sea spray drifts in off the water.
// The gimmick: bright arrow boost pads painted on the road. Same house look as the garden: flat fills, the brown outline.
// Everything is baked once; per frame it is drawImage calls and road polygons, like js/scenery.js.
window.SEASIDE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const SOFT = "#9a6e50", CREAM = "#fffdf8", WALL = "#fff1dc", CORAL = "#f08a7a", TEAL = "#7cc9c0",
    YEL = "#ffe08a", WOOD = "#c99560", WOODL = "#f9dfb0", PINK = "#ffb8c8", BLUE = "#9cc7ea", MINT = "#bfe7e4", SEAL = "#a8dcf0";
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 5; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const tw = (g, x, y, r) => { const k = r * 0.38; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + k * 0.5, y - k * 0.5, x + r, y); g.quadraticCurveTo(x + k * 0.5, y + k * 0.5, x, y + r); g.quadraticCurveTo(x - k * 0.5, y + k * 0.5, x - r, y); g.quadraticCurveTo(x - k * 0.5, y - k * 0.5, x, y - r); g.closePath(); };
  const ripple = (g, x, y, w, col) => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = x - w / 2 + i * w / 3; g.moveTo(a, y); g.quadraticCurveTo(a + w / 12, y - 7, a + w / 6, y); g.quadraticCurveTo(a + w / 4, y + 7, a + w / 3, y); } g.strokeStyle = col || CREAM; g.lineWidth = 5; g.stroke(); };
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,60,40,.13)"; g.fill(); };

  // ---------- roadside art ----------
  function hut(v) {   // a beach hut: a pitched roof with a scalloped trim, a round-window door, a little step
    const wall = [CORAL, MINT, YEL, BLUE][v], roof = [TEAL, CORAL, "#9cc7ea", "#ffb8c8"][v], door = [CREAM, "#ffd2a0", CREAM, "#fff3c2"][v];
    return bake(200, 260, (g) => {
      shadow(g, 100, 252, 92, 7);
      rr(g, 30, 236, 140, 18, 5); fs(g, WOOD, 5);
      rr(g, 38, 112, 124, 128, 6); fs(g, wall, 7);
      g.save(); rr(g, 38, 112, 124, 128, 6); g.clip(); g.strokeStyle = A.shade(wall, -0.14); g.lineWidth = 3; for (let x = 52; x < 162; x += 16) { g.beginPath(); g.moveTo(x, 112); g.lineTo(x, 240); g.stroke(); } g.restore();   // (picky-g) planks
      g.beginPath(); g.moveTo(20, 118); g.lineTo(100, 34); g.lineTo(180, 118); g.closePath(); fs(g, roof, 7);
      g.save(); g.clip(); for (let r = 0; r < 4; r++) for (let x = 20 + (r % 2) * 10; x < 182; x += 20) { g.beginPath(); g.arc(x, 62 + r * 16, 10, 0, Math.PI); g.strokeStyle = A.shade(roof, -0.22); g.lineWidth = 3; g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(20, 118); g.lineTo(100, 34); g.lineTo(180, 118); g.closePath(); fs(g, null, 7);
      g.beginPath(); g.moveTo(34, 118); for (let i = 0; i < 6; i++) g.arc(45.5 + i * 22, 118, 11, Math.PI, 0, true); g.lineTo(166, 118); fs(g, CREAM, 4.5);
      circ(g, 100, 84, 13); fs(g, door, 5);
      g.beginPath(); g.moveTo(72, 238); g.lineTo(72, 172); g.arc(100, 172, 28, Math.PI, 0); g.lineTo(128, 238); g.closePath(); fs(g, door, 6);
      circ(g, 100, 168, 11); fs(g, SEAL, 4); circ(g, 120, 206, 3.5); g.fillStyle = O; g.fill();
      rr(g, 46, 220, 18, 18, 4); fs(g, "#8fcf8a", 3.5); rr(g, 136, 220, 18, 18, 4); fs(g, "#8fcf8a", 3.5);
      A.star(g, 100, 34, 12, 5.5); fs(g, YEL, 3.5);
    });
  }
  function house(v) {   // a tall seaside town house with a pointy roof, flower boxes and a round attic window
    const wall = [PINK, "#cfe6f5", "#fff0b8"][v], roof = [TEAL, CORAL, "#8fc6f0"][v], door = [CORAL, TEAL, CORAL][v];
    return bake(300, 440, (g) => {
      shadow(g, 150, 432, 136, 8);
      rr(g, 196, 40, 30, 70, 5); fs(g, WALL, 6); rr(g, 192, 34, 38, 14, 5); fs(g, CORAL, 5);
      rr(g, 40, 170, 220, 262, 8); fs(g, wall, 8);
      g.save(); rr(g, 40, 170, 220, 262, 8); g.clip(); g.strokeStyle = A.shade(wall, -0.12); g.lineWidth = 3; for (let y = 186; y < 432; y += 18) { g.beginPath(); g.moveTo(40, y); g.lineTo(260, y); g.stroke(); } g.restore();   // (picky-g) clapboard
      g.beginPath(); g.moveTo(22, 180); g.lineTo(150, 40); g.lineTo(278, 180); g.closePath(); fs(g, roof, 8);
      g.save(); g.beginPath(); g.moveTo(22, 180); g.lineTo(150, 40); g.lineTo(278, 180); g.closePath(); g.clip();   // (picky-g) scalloped roof tiles
      for (let r = 0; r < 7; r++) for (let x = 14 + (r % 2) * 12; x < 290; x += 24) { g.beginPath(); g.arc(x, 66 + r * 19, 12, 0, Math.PI); g.strokeStyle = A.shade(roof, -0.22); g.lineWidth = 3; g.stroke(); }
      g.restore(); g.beginPath(); g.moveTo(22, 180); g.lineTo(150, 40); g.lineTo(278, 180); g.closePath(); fs(g, null, 8);
      circ(g, 150, 130, 24); fs(g, SEAL, 6); g.beginPath(); g.moveTo(126, 130); g.lineTo(174, 130); g.moveTo(150, 106); g.lineTo(150, 154); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      for (const [x, y] of [[66, 200], [184, 200], [66, 300], [184, 300]]) {
        if (y === 300 && x === 184) continue;
        rr(g, x, y, 52, 58, 8); fs(g, SEAL, 6); g.beginPath(); g.moveTo(x + 26, y); g.lineTo(x + 26, y + 58); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, x - 6, y + 56, 64, 14, 5); fs(g, WOOD, 5);
        for (let i = 0; i < 4; i++) { circ(g, x + 4 + i * 15, y + 52, 7); fs(g, [CORAL, YEL, PINK, CREAM][(i + v) % 4], 3); }
      }
      g.beginPath(); g.moveTo(178, 432); g.lineTo(178, 340); g.arc(208, 340, 30, Math.PI, 0); g.lineTo(238, 432); g.closePath(); fs(g, door, 7);
      circ(g, 226, 390, 4.5); g.fillStyle = O; g.fill();
      // a lifebuoy by the door, and a pot of flowers
      circ(g, 110, 380, 19); g.strokeStyle = CREAM; g.lineWidth = 14; g.stroke();
      g.strokeStyle = CORAL; g.lineWidth = 12; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(110, 380, 19, q * Math.PI / 2 + 0.3, q * Math.PI / 2 + 1.0); g.stroke(); }
      circ(g, 110, 380, 26); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 110, 380, 12); g.lineWidth = 5; g.stroke();
    });
  }
  function boat(v) {   // 0: a sailing boat, 1: a fishing boat with a cabin, 2: a little rowing boat
    if (v === 0) return bake(300, 330, (g) => {
      g.beginPath(); g.moveTo(150, 250); g.lineTo(150, 28); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(160, 40); g.quadraticCurveTo(230, 120, 262, 236); g.lineTo(160, 236); g.closePath(); fs(g, CREAM, 6);
      g.beginPath(); g.moveTo(140, 70); g.quadraticCurveTo(90, 150, 64, 236); g.lineTo(140, 236); g.closePath(); fs(g, YEL, 6);
      g.beginPath(); g.moveTo(150, 28); g.lineTo(194, 16); g.lineTo(150, 6); g.closePath(); fs(g, CORAL, 4);
      g.beginPath(); g.moveTo(18, 240); g.lineTo(282, 240); g.quadraticCurveTo(262, 296, 232, 300); g.lineTo(70, 300); g.quadraticCurveTo(38, 296, 18, 240); g.closePath(); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(34, 262); g.lineTo(270, 262); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke();
      circ(g, 214, 276, 8); fs(g, SEAL, 3.5);
      ripple(g, 150, 312, 300);
    });
    if (v === 1) return bake(340, 260, (g) => {
      rr(g, 150, 70, 110, 110, 10); fs(g, CREAM, 7); rr(g, 140, 58, 130, 22, 8); fs(g, TEAL, 6);
      rr(g, 170, 98, 30, 30, 6); fs(g, SEAL, 5); rr(g, 214, 98, 30, 30, 6); fs(g, SEAL, 5);
      g.beginPath(); g.moveTo(110, 170); g.lineTo(110, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.moveTo(110, 30); g.lineTo(150, 42); g.lineTo(110, 54); g.closePath(); fs(g, YEL, 4);
      g.beginPath(); g.moveTo(14, 168); g.lineTo(326, 168); g.quadraticCurveTo(306, 226, 270, 232); g.lineTo(60, 232); g.quadraticCurveTo(26, 222, 14, 168); g.closePath(); fs(g, TEAL, 7);
      g.beginPath(); g.moveTo(28, 190); g.lineTo(316, 190); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke();
      circ(g, 80, 160, 16); fs(g, CORAL, 5); circ(g, 80, 160, 6); fs(g, TEAL, 3);
      ripple(g, 170, 244, 340);
    });
    return bake(220, 130, (g) => {
      g.beginPath(); g.moveTo(12, 56); g.lineTo(208, 56); g.quadraticCurveTo(196, 104, 166, 108); g.lineTo(52, 108); g.quadraticCurveTo(22, 102, 12, 56); g.closePath(); fs(g, YEL, 6);
      g.beginPath(); g.moveTo(24, 72); g.lineTo(196, 72); g.strokeStyle = CORAL; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(60, 48); g.lineTo(10, 30); g.moveTo(160, 48); g.lineTo(210, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 3.5; g.stroke();
      ripple(g, 110, 118, 220);
    });
  }
  function buoy() {
    return bake(120, 170, (g) => {
      g.beginPath(); g.moveTo(60, 20); g.lineTo(60, 60); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, 60, 18, 10); fs(g, YEL, 4);
      g.beginPath(); g.moveTo(34, 64); g.lineTo(86, 64); g.lineTo(96, 136); g.lineTo(24, 136); g.closePath(); fs(g, CORAL, 6);
      rr(g, 26, 92, 68, 16, 4); fs(g, CREAM, 4);
      ell(g, 60, 138, 50, 12); fs(g, CORAL, 6);
      ripple(g, 60, 154, 120);
    });
  }
  function lighthouse() {   // the big one, on its rocks
    return bake(520, 1160, (g) => {
      // rocks
      g.beginPath(); g.moveTo(20, 1150); g.quadraticCurveTo(10, 1060, 90, 1046); g.quadraticCurveTo(150, 990, 250, 1010); g.quadraticCurveTo(360, 980, 420, 1040); g.quadraticCurveTo(510, 1050, 500, 1150); g.closePath(); fs(g, "#cfd8dc", 8);
      for (const [x, y] of [[110, 1080], [300, 1060], [420, 1100]]) { ell(g, x, y, 36, 14, -0.2); g.fillStyle = "#e6ecee"; g.fill(); }
      for (const x of [70, 200, 380]) { g.beginPath(); g.moveTo(x, 1150); g.quadraticCurveTo(x + 6, 1110, x - 6, 1090); g.strokeStyle = "#6fb86a"; g.lineWidth = 7; g.stroke(); }
      // tower
      g.beginPath(); g.moveTo(150, 1040); g.lineTo(186, 330); g.lineTo(334, 330); g.lineTo(370, 1040); g.closePath(); fs(g, CREAM, 9);
      g.beginPath(); g.moveTo(168, 690); g.lineTo(178, 520); g.lineTo(342, 520); g.lineTo(352, 690); g.closePath(); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(157, 900); g.lineTo(162, 830); g.lineTo(358, 830); g.lineTo(363, 900); g.closePath(); fs(g, CORAL, 7);
      for (const y of [420, 760]) { rr(g, 238, y, 44, 60, [22, 22, 4, 4]); fs(g, SEAL, 6); }
      g.beginPath(); g.moveTo(222, 1040); g.lineTo(222, 966); g.arc(260, 966, 38, Math.PI, 0); g.lineTo(298, 1040); g.closePath(); fs(g, TEAL, 7);
      circ(g, 284, 1004, 5); g.fillStyle = O; g.fill();
      // gallery, lamp room and dome
      rr(g, 150, 300, 220, 36, 10); fs(g, TEAL, 7);
      for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(172 + i * 29, 300); g.lineTo(172 + i * 29, 270); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      rr(g, 160, 262, 200, 14, 6); fs(g, TEAL, 5);
      rr(g, 196, 150, 128, 114, 10); fs(g, YEL, 8);
      g.beginPath(); g.moveTo(238, 150); g.lineTo(238, 264); g.moveTo(282, 150); g.lineTo(282, 264); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      ell(g, 218, 180, 8, 18, 0.2); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
      g.beginPath(); g.moveTo(180, 154); g.quadraticCurveTo(260, 40, 340, 154); g.closePath(); fs(g, CORAL, 8);
      circ(g, 260, 72, 14); fs(g, YEL, 5);
      g.beginPath(); g.moveTo(260, 60); g.lineTo(260, 12); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(262, 12); g.lineTo(310, 24); g.lineTo(262, 38); g.closePath(); fs(g, BLUE, 4);
    }, 1.7);   // baked at 1.7x (1972 px tall, under the 2000 px canvas limit; it stands 2300 wide-units, so still sharp)
  }
  function lightlet() {   // a small lighthouse far out on the rocks
    return bake(160, 340, (g) => {
      g.beginPath(); g.moveTo(54, 330); g.lineTo(64, 110); g.lineTo(96, 110); g.lineTo(106, 330); g.closePath(); fs(g, CREAM, 6);
      g.beginPath(); g.moveTo(58, 250); g.lineTo(61, 190); g.lineTo(99, 190); g.lineTo(102, 250); g.closePath(); fs(g, CORAL, 5);
      rr(g, 60, 70, 40, 40, 6); fs(g, YEL, 6);
      g.beginPath(); g.moveTo(54, 74); g.quadraticCurveTo(80, 30, 106, 74); g.closePath(); fs(g, CORAL, 6);
    });
  }
  function rocks() {
    return bake(420, 180, (g) => {
      g.beginPath(); g.moveTo(10, 160); g.quadraticCurveTo(20, 90, 90, 84); g.quadraticCurveTo(140, 40, 210, 60); g.quadraticCurveTo(300, 44, 350, 96); g.quadraticCurveTo(410, 104, 410, 160); g.closePath(); fs(g, "#cfd8dc", 7);
      for (const [x, y] of [[90, 108], [220, 84], [330, 116]]) { ell(g, x, y, 30, 10, -0.2); g.fillStyle = "#e6ecee"; g.fill(); }
      ripple(g, 110, 168, 200); ripple(g, 320, 170, 160);
    });
  }
  function pier() {   // one bay of a wooden pier: planks on posts standing in the water
    return bake(320, 220, (g) => {
      for (const x of [40, 160, 280]) { rr(g, x - 11, 64, 22, 136, 6); fs(g, "#b9865a", 5); ell(g, x, 200, 26, 7); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); }
      rr(g, 6, 50, 308, 30, 6); fs(g, WOOD, 6);
      g.strokeStyle = "#a9784e"; g.lineWidth = 3; for (let x = 40; x < 300; x += 38) { g.beginPath(); g.moveTo(x, 54); g.lineTo(x, 76); g.stroke(); }
      for (const x of [20, 300]) { rr(g, x - 7, 10, 14, 46, 5); fs(g, CREAM, 4.5); }
      g.beginPath(); g.moveTo(20, 22); g.quadraticCurveTo(160, 44, 300, 22); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 4; g.stroke();
    });
  }
  function gull(g, x, y, s, flap) {   // a round little gull
    g.save(); g.translate(x, y); g.scale(s, s);
    if (flap === 2) {   // sitting
      ell(g, 0, 0, 34, 24); fs(g, CREAM, 5);
      g.beginPath(); g.moveTo(-28, -4); g.quadraticCurveTo(-4, -18, 16, -2); g.quadraticCurveTo(-6, 14, -28, -4); fs(g, "#cfd8dc", 4);
      circ(g, 24, -22, 16); fs(g, CREAM, 5); circ(g, 28, -25, 3.2); g.fillStyle = O; g.fill();
      g.beginPath(); g.moveTo(38, -20); g.lineTo(54, -16); g.lineTo(38, -12); g.closePath(); fs(g, "#ffc145", 3.5);
    } else {   // flying: wings up or out
      const wy = flap ? -34 : -6;
      g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(-30, wy - 8, -60, wy + 6); g.quadraticCurveTo(-34, wy + 12, -6, 6); g.closePath(); fs(g, CREAM, 5);
      g.beginPath(); g.moveTo(6, -4); g.quadraticCurveTo(30, wy - 8, 60, wy + 6); g.quadraticCurveTo(34, wy + 12, 6, 6); g.closePath(); fs(g, CREAM, 5);
      ell(g, 0, 2, 22, 14); fs(g, CREAM, 5);
      circ(g, 16, -6, 3); g.fillStyle = O; g.fill();
      g.beginPath(); g.moveTo(22, -2); g.lineTo(34, 2); g.lineTo(22, 6); g.closePath(); fs(g, "#ffc145", 3);
    }
    g.restore();
  }
  function gullPost() {
    return bake(140, 260, (g) => {
      rr(g, 54, 90, 32, 160, 8); fs(g, "#b9865a", 5); ell(g, 70, 250, 36, 8); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke();
      ell(g, 70, 92, 16, 6); fs(g, "#d9a46a", 4);
      gull(g, 66, 62, 1, 2);
      g.beginPath(); g.moveTo(58, 86); g.lineTo(58, 92); g.moveTo(72, 86); g.lineTo(72, 92); g.strokeStyle = "#ffc145"; g.lineWidth = 4; g.stroke();
    });
  }
  function rope(white) {   // posts with a thick sagging rope (white posts and a blue rope for the boardwalk rail)
    const post = white ? CREAM : WOOD, line = white ? "#8fc6f0" : "#e7c48a";
    return bake(300, 130, (g) => {
      shadow(g, 150, 122, 146, 6);
      const xs = [24, 150, 276];
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(xs[k], 52); g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, 92, xs[k + 1], 52); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = line; g.lineWidth = 7; g.stroke(); }
      for (const x of xs) { rr(g, x - 12, 30, 24, 94, 8); fs(g, post, 5); circ(g, x, 30, 13); fs(g, post, 5); }
    });
  }
  function pots() {   // lobster pots: round-topped wooden cages with net, stacked, and a coral float
    return bake(280, 220, (g) => {
      shadow(g, 140, 212, 130, 7);
      const pot = (x, y, w, h) => {
        g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h * 0.4); g.quadraticCurveTo(x + w / 2, y - h * 0.3, x + w, y + h * 0.4); g.lineTo(x + w, y + h); g.closePath(); fs(g, "#f3e2c0", 6);
        g.save(); g.clip(); g.strokeStyle = "#c9a477"; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + w * i / 6, y - h); g.lineTo(x + w * i / 6, y + h); g.stroke(); } g.beginPath(); g.moveTo(x, y + h * 0.65); g.lineTo(x + w, y + h * 0.65); g.stroke(); g.restore();
        rr(g, x - 4, y + h - 12, w + 8, 14, 5); fs(g, WOOD, 4.5);
      };
      pot(14, 120, 120, 88); pot(146, 120, 120, 88); pot(80, 42, 120, 84);
      circ(g, 236, 104, 18); fs(g, CORAL, 5); g.beginPath(); g.moveTo(236, 86); g.lineTo(236, 64); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    });
  }
  function crates() {
    return bake(300, 210, (g) => {
      shadow(g, 150, 202, 140, 7);
      const crate = (x, y, s) => { rr(g, x, y, s, s, 6); fs(g, WOOD, 6); g.beginPath(); g.moveTo(x + 8, y + 8); g.lineTo(x + s - 8, y + s - 8); g.moveTo(x + s - 8, y + 8); g.lineTo(x + 8, y + s - 8); g.strokeStyle = "#a9784e"; g.lineWidth = 5; g.stroke(); rr(g, x, y, s, s, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); };
      crate(20, 104, 96); crate(46, 16, 86);
      rr(g, 150, 70, 110, 132, 30); fs(g, "#d9a46a", 6);
      for (const y of [96, 176]) { g.beginPath(); g.moveTo(152, y); g.lineTo(258, y); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      // a coil of rope on top
      ell(g, 205, 66, 40, 12); fs(g, "#e7c48a", 5); ell(g, 205, 62, 20, 6); fs(g, "#c9a477", 3.5);
    });
  }
  function castle(v) {   // a sandcastle with a pennant and shells
    return bake(260, 240, (g) => {
      const S1 = "#f7d98f", S2 = "#efc977";
      shadow(g, 130, 232, 122, 7);
      ell(g, 130, 222, 120, 16); fs(g, S2, 5);
      const tower = (x, w, h) => {
        rr(g, x - w / 2, 222 - h, w, h, 6); fs(g, S1, 6);
        for (let i = 0; i < 3; i++) { rr(g, x - w / 2 + i * w / 3 + 2, 222 - h - 16, w / 3 - 4, 18, 4); fs(g, S1, 5); }
        rr(g, x - 9, 222 - h * 0.55, 18, 24, [9, 9, 2, 2]); fs(g, "#b88a52", 4);
      };
      if (v) { tower(130, 90, 120); tower(62, 54, 70); tower(198, 54, 70); }
      else { tower(130, 110, 90); tower(130, 52, 140); }
      const fy = v ? 222 - 136 : 222 - 156;
      g.beginPath(); g.moveTo(130, fy); g.lineTo(130, fy - 50); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(132, fy - 50); g.lineTo(170, fy - 40); g.lineTo(132, fy - 30); g.closePath(); fs(g, v ? CORAL : "#8fc6f0", 4);
      // shells
      for (const [x, y, c] of [[40, 214, PINK], [214, 216, CREAM], [100, 212, "#ffd2a0"]]) { g.beginPath(); g.arc(x, y, 9, Math.PI, 0); g.closePath(); fs(g, c, 3); }
    });
  }
  function marram() {
    return bake(160, 130, (g) => {
      ell(g, 80, 120, 66, 8); g.fillStyle = "rgba(200,160,90,.25)"; g.fill();
      seed = 71;
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 12 + rnd() * 6, h = 60 + rnd() * 50, lean = (rnd() - 0.5) * 50;
        g.beginPath(); g.moveTo(x, 122); g.quadraticCurveTo(x + lean * 0.3, 122 - h * 0.6, x + lean, 122 - h); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = i % 2 ? "#a9d37a" : "#c4dc84"; g.lineWidth = 4; g.stroke();
      }
    });
  }
  function parasol(v) {   // a beach parasol with a scalloped edge (one colour, a cream knob), and a towel under it
    const col = [CORAL, TEAL, YEL][v], towel = [BLUE, PINK, MINT][v];
    return bake(260, 280, (g) => {
      ell(g, 130, 262, 110, 14); fs(g, towel, 5);
      g.beginPath(); g.moveTo(130, 268); g.lineTo(130, 60); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(14, 120); g.quadraticCurveTo(20, 30, 130, 26); g.quadraticCurveTo(240, 30, 246, 120);
      for (let i = 0; i < 6; i++) g.arc(226.67 - i * 38.67, 120, 19.33, 0, Math.PI);
      g.closePath(); fs(g, col, 7);
      g.beginPath(); g.moveTo(130, 28); g.quadraticCurveTo(100, 70, 92, 122); g.moveTo(130, 28); g.quadraticCurveTo(160, 70, 168, 122); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      circ(g, 130, 22, 11); fs(g, CREAM, 4.5);
    });
  }
  function bucket() {   // a bucket and spade, and a beach ball
    return bake(240, 150, (g) => {
      shadow(g, 120, 142, 110, 6);
      g.beginPath(); g.moveTo(24, 70); g.lineTo(104, 70); g.lineTo(94, 140); g.lineTo(34, 140); g.closePath(); fs(g, BLUE, 6);
      g.beginPath(); g.moveTo(28, 72); g.quadraticCurveTo(64, 20, 100, 72); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 20, 64, 88, 14, 5); fs(g, "#6fb0e6", 5);
      g.beginPath(); g.moveTo(112, 30); g.lineTo(84, 104); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(104, 20); g.quadraticCurveTo(112, 4, 126, 14); g.lineTo(120, 40); g.quadraticCurveTo(108, 40, 104, 20); fs(g, YEL, 4);
      circ(g, 180, 104, 38); fs(g, CREAM, 6);
      for (const [a, c] of [[0, CORAL], [2.1, TEAL], [4.2, YEL]]) { g.beginPath(); g.moveTo(180, 104); g.arc(180, 104, 38, a, a + 1.05); g.closePath(); fs(g, c, 0); }
      circ(g, 180, 104, 38); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 180, 104, 8); fs(g, CREAM, 4);
    });
  }
  // a pennant on a pole; three frames so it flaps
  function flagpole(col, f) {
    return bake(140, 300, (g) => {
      ell(g, 30, 292, 22, 5); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 23, 30, 14, 266, 6); fs(g, CREAM, 5); circ(g, 30, 26, 10); fs(g, YEL, 4);
      const a = [0, 1, 2][f], w1 = [-10, 6, 14][a], w2 = [12, -8, 4][a];
      g.beginPath(); g.moveTo(36, 40); g.quadraticCurveTo(70, 40 + w1, 128, 64 + w2 * 0.6); g.quadraticCurveTo(76, 80 + w2, 36, 98); g.closePath(); fs(g, col, 5);
      A.star(g, 66, 68 + (w1 + w2) * 0.15, 11, 5); fs(g, CREAM, 3);
    });
  }
  function lifebuoy() {   // a lifebuoy on a little stand
    return bake(140, 220, (g) => {
      ell(g, 70, 212, 40, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 60, 40, 20, 174, 6); fs(g, WOOD, 5); rr(g, 30, 24, 80, 20, 6); fs(g, WOOD, 5);
      circ(g, 70, 100, 34); g.strokeStyle = CREAM; g.lineWidth = 24; g.stroke();
      g.strokeStyle = CORAL; g.lineWidth = 24; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(70, 100, 34, q * Math.PI / 2 + 0.3, q * Math.PI / 2 + 1.05); g.stroke(); }
      circ(g, 70, 100, 46); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); circ(g, 70, 100, 22); g.stroke();
      rr(g, 64, 40, 12, 18, 3); fs(g, WOOD, 3);
    });
  }

  // ---------- the far view: sky, sun, clouds, the far headlands and the open sea with boats sailing ----------
  // ---------- art pass (2026-12-25): the showstoppers ----------
  const GOLD = "#f2c14e", GOLDL = "#ffd86a";
  const blos = (g, x, y, r, col) => { for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4 - Math.PI / 2; circ(g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75); fs(g, col, Math.max(1.5, r * 0.32)); } circ(g, x, y, r * 0.5); fs(g, YEL, Math.max(1.2, r * 0.25)); };
  // THE GRAND LIGHTHOUSE on its headland: a tall tower with a red spiral band, a gold-railed gallery, a glass lamp room
  // (its lamp glows and its beam sweeps live), a coral dome and gold vane; the keeper's cottage beside it, with smoke.
  // 1000 x 2000 (1 px = 4 world units); the lamp at LH.lamp.
  const LH = { w: 1000, h: 2000, lamp: [440, 520], chim: [802, 1500], vane: 196 };
  function grandLighthouse() {
    return bake(LH.w, LH.h, (g) => {
      // the rocks, with grass on top and foam round the foot
      g.beginPath(); g.moveTo(10, 2000); g.quadraticCurveTo(0, 1840, 120, 1800); g.quadraticCurveTo(220, 1700, 420, 1716); g.quadraticCurveTo(640, 1660, 820, 1730); g.quadraticCurveTo(990, 1760, 990, 2000); g.closePath(); fs(g, "#cfd8dc", 10);
      { // (audit 2026-12-25: a flat grey blob) the headland is a heap of boulders: each its own grey, lit on top, shaded
        // underneath, with cracks, moss in the gaps and sand drifted round the foot
        const rock = () => { g.beginPath(); g.moveTo(10, 2000); g.quadraticCurveTo(0, 1840, 120, 1800); g.quadraticCurveTo(220, 1700, 420, 1716); g.quadraticCurveTo(640, 1660, 820, 1730); g.quadraticCurveTo(990, 1760, 990, 2000); g.closePath(); };
        g.save(); rock(); g.clip();
        const B = [[130, 1850, 130, 80, "#c3ccd1"], [380, 1790, 170, 90, "#d3dbdf"], [690, 1780, 170, 80, "#c9d2d6"], [900, 1860, 120, 90, "#bfc8cd"], [240, 1950, 150, 80, "#b9c3c8"], [540, 1920, 170, 90, "#c6cfd3"], [820, 1980, 150, 70, "#b5bfc4"], [40, 1980, 90, 60, "#bcc6cb"]];
        for (const [x, y, rx, ry, c] of B) {
          ell(g, x, y, rx, ry); fs(g, c, 6);
          g.save(); ell(g, x, y, rx, ry); g.clip(); ell(g, x + rx * 0.2, y + ry * 0.55, rx, ry * 0.6); g.fillStyle = "rgba(70,90,110,.16)"; g.fill();
          ell(g, x - rx * 0.3, y - ry * 0.5, rx * 0.42, ry * 0.2, -0.15); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); g.restore();
          g.beginPath(); g.moveTo(x - rx * 0.1, y - ry * 0.3); g.lineTo(x + rx * 0.05, y); g.lineTo(x - rx * 0.06, y + ry * 0.28); g.strokeStyle = "rgba(80,90,100,.45)"; g.lineWidth = 4; g.stroke();
        }
        for (const [x, y] of [[250, 1880], [560, 1840], [800, 1880], [420, 1990]]) { ell(g, x, y, 34, 12); g.fillStyle = "#86c46c"; g.fill(); }
        g.restore();
        for (const [x, rx] of [[150, 60], [470, 80], [820, 70]]) { ell(g, x, 1994, rx, 14); g.fillStyle = "#e8cf98"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 4; g.stroke(); }   // drifts of sand round its foot
      }
      g.beginPath(); g.moveTo(90, 1810); g.quadraticCurveTo(300, 1700, 450, 1716); g.quadraticCurveTo(700, 1670, 860, 1740); g.lineTo(860, 1770); g.quadraticCurveTo(600, 1720, 450, 1752); g.quadraticCurveTo(250, 1760, 90, 1840); g.closePath(); fs(g, "#8fd06e", 7);
      for (const x of [140, 260, 700, 830]) { g.beginPath(); g.moveTo(x, 1790); g.quadraticCurveTo(x + 8, 1740, x - 8, 1716); g.strokeStyle = "#6fb86a"; g.lineWidth = 8; g.stroke(); }
      for (const [x, c] of [[200, PINK], [640, YEL], [760, CREAM]]) blos(g, x, 1740, 13, c);
      // the keeper's cottage
      rr(g, 640, 1560, 240, 190, 10); fs(g, WALL, 8);
      rr(g, 780, 1460, 46, 90, 6); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(616, 1580); g.lineTo(760, 1460); g.lineTo(904, 1580); g.closePath(); fs(g, TEAL, 8);
      rr(g, 690, 1620, 60, 60, 8); fs(g, SEAL, 6); g.beginPath(); g.moveTo(720, 1620); g.lineTo(720, 1680); g.moveTo(690, 1650); g.lineTo(750, 1650); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(790, 1750); g.lineTo(790, 1660); g.arc(820, 1660, 30, Math.PI, 0); g.lineTo(850, 1750); g.closePath(); fs(g, CORAL, 7);
      // the tower: cream, with a red band spiralling up it
      const tower = () => { g.beginPath(); g.moveTo(260, 1740); g.lineTo(340, 640); g.lineTo(540, 640); g.lineTo(620, 1740); g.closePath(); };
      tower(); g.save(); g.clip(); g.fillStyle = CREAM; g.fillRect(0, 600, 1000, 1200);
      g.fillStyle = "#e9574a";
      for (let k = -2; k < 9; k++) { const y = 700 + k * 230; g.beginPath(); g.moveTo(200, y); g.lineTo(700, y - 190); g.lineTo(700, y - 100); g.lineTo(200, y + 90); g.closePath(); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(350, 600, 34, 1200);
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(540, 600, 100, 1200);
      g.restore(); tower(); fs(g, null, 11);
      // little round windows up the tower, and the door
      for (const y of [820, 1080, 1340]) { circ(g, 440, y, 26); fs(g, SEAL, 6); circ(g, 440, y, 34); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); }
      g.beginPath(); g.moveTo(396, 1740); g.lineTo(396, 1640); g.arc(440, 1640, 44, Math.PI, 0); g.lineTo(484, 1740); g.closePath(); fs(g, TEAL, 8);
      circ(g, 470, 1694, 6); g.fillStyle = O; g.fill();
      rr(g, 380, 1734, 120, 22, 6); fs(g, "#d9b48c", 5);
      // a gold anchor over the door
      g.strokeStyle = O; g.lineWidth = 16; g.beginPath(); g.moveTo(440, 1520); g.lineTo(440, 1596); g.moveTo(410, 1540); g.lineTo(470, 1540); g.moveTo(404, 1576); g.quadraticCurveTo(440, 1620, 476, 1576); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke(); circ(g, 440, 1512, 12); fs(g, GOLD, 5);
      // the gallery: a teal deck, gold rails
      rr(g, 270, 620, 340, 40, 12); fs(g, TEAL, 9);
      for (let x = 288; x <= 592; x += 38) { g.beginPath(); g.moveTo(x, 622); g.lineTo(x, 566); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      rr(g, 276, 552, 328, 20, 8); fs(g, GOLD, 6);
      // the lamp room (the lamp's glow is drawn live) and the dome
      rr(g, 340, 420, 200, 140, 14); fs(g, "#fff3b0", 9);
      g.beginPath(); g.moveTo(406, 420); g.lineTo(406, 560); g.moveTo(474, 420); g.lineTo(474, 560); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 440, 500, 34); fs(g, GOLDL, 6);
      rr(g, 326, 404, 228, 26, 10); fs(g, GOLD, 7);
      g.beginPath(); g.moveTo(330, 410); g.quadraticCurveTo(440, 230, 550, 410); g.closePath(); fs(g, CORAL, 10);
      ell(g, 400, 340, 26, 12, -0.6); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
      circ(g, 440, 262, 22); fs(g, GOLD, 7);
      g.beginPath(); g.moveTo(440, 244); g.lineTo(440, 150); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      A.star(g, 440, LH.vane, 30, 13); fs(g, GOLDL, 6);
    }, 1);
  }
  // THE HARBOUR CLOCK ARCH: a big stone gateway over the road where the boardwalk meets the quay, a clock tower on top
  // (the clock runs live, the bell swings), gold anchors, rope swags, lanterns and flower tubs. 1700 x 1500, 1 px = 3 units.
  const HA = { w: 1700, h: 1500, clock: [850, 430, 110], bell: [850, 205] };
  function clockArch() {
    return bake(HA.w, HA.h, (g) => {
      const C = 850, AR = 560, AY = 1160, STONE = "#eee3d3", STONED = "#d9c8b2";
      const body = () => { g.beginPath(); g.moveTo(40, 1500); g.lineTo(40, 640); g.lineTo(1660, 640); g.lineTo(1660, 1500); g.lineTo(C + AR, 1500); g.lineTo(C + AR, AY); g.arc(C, AY, AR, 0, Math.PI, true); g.lineTo(C - AR, 1500); g.closePath(); };
      body(); g.save(); g.clip(); g.fillStyle = STONE; g.fillRect(0, 600, 1700, 900);
      g.strokeStyle = STONED; g.lineWidth = 5;
      for (let r = 0; r < 15; r++) { const y = 660 + r * 58; g.beginPath(); g.moveTo(0, y); g.lineTo(1700, y); g.stroke(); for (let x = (r % 2) * 60; x < 1700; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 58); g.stroke(); } }
      g.restore(); body(); fs(g, null, 12);
      g.beginPath(); g.arc(C, AY, AR, Math.PI, 0); g.lineTo(C + AR, 1500); g.lineTo(C + AR - 40, 1500); g.lineTo(C + AR - 40, AY); g.arc(C, AY, AR - 40, 0, Math.PI, true); g.lineTo(C - AR + 40, 1500); g.lineTo(C - AR, 1500); g.closePath(); fs(g, STONED, 7);
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k * Math.PI / 12; g.beginPath(); g.moveTo(C + Math.cos(a) * AR, AY + Math.sin(a) * AR); g.lineTo(C + Math.cos(a) * (AR + 70), AY + Math.sin(a) * (AR + 70)); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      g.beginPath(); g.arc(C, AY, AR + 70, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // a teal cornice with a scalloped gold trim, and a name board
      rr(g, 20, 610, 1660, 60, 16); fs(g, TEAL, 10);
      g.beginPath(); g.moveTo(20, 670); for (let k = 0; k < 24; k++) g.arc(54.6 + k * 69.2, 670, 34.6, 0, Math.PI); g.lineTo(1680, 670); fs(g, GOLDL, 7);
      rr(g, 600, 700, 500, 76, 26); fs(g, CORAL, 8);
      g.fillStyle = CREAM; g.font = "600 52px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Seaside Harbour", C, 740);
      // gold anchors on the piers, lanterns, rope swags across the arch
      for (const x of [160, 1540]) {
        g.strokeStyle = O; g.lineWidth = 20; g.beginPath(); g.moveTo(x, 860); g.lineTo(x, 990); g.moveTo(x - 46, 890); g.lineTo(x + 46, 890); g.moveTo(x - 60, 950); g.quadraticCurveTo(x, 1030, x + 60, 950); g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); circ(g, x, 846, 16); fs(g, GOLD, 6);
        rr(g, x - 12, 1120, 24, 80, 6); fs(g, "#6b4a32", 5); ell(g, x, 1240, 40, 52); g.fillStyle = "rgba(255,236,180,.6)"; g.fill(); ell(g, x, 1240, 30, 40); fs(g, YEL, 7);
        g.beginPath(); g.moveTo(x - 70, 1500); g.lineTo(x - 56, 1420); g.lineTo(x + 56, 1420); g.lineTo(x + 70, 1500); g.closePath(); fs(g, "#e8885a", 7);
        circ(g, x, 1400, 50); fs(g, "#7cc874", 7); for (let k = 0; k < 4; k++) blos(g, x - 30 + k * 20, 1386 + (k % 2) * 14, 11, [PINK, YEL, CORAL, CREAM][k]);
      }
      g.beginPath(); g.moveTo(C - AR - 40, 830); g.quadraticCurveTo(C - AR / 2, 930, C, 840); g.quadraticCurveTo(C + AR / 2, 930, C + AR + 40, 830); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 8; g.stroke();
      // the clock tower on top: a square tower, a gold clock (live), an open belfry (bell live) and a coral spire
      rr(g, 690, 280, 320, 340, 12); fs(g, STONE, 10);
      for (const x of [690, 986]) { rr(g, x, 280, 24, 340, 8); fs(g, GOLD, 6); }
      circ(g, HA.clock[0], HA.clock[1], HA.clock[2] + 24); fs(g, GOLDL, 8);
      rr(g, 680, 250, 340, 34, 10); fs(g, TEAL, 7);
      for (const x of [706, 976]) { rr(g, x, 110, 20, 150, 6); fs(g, STONE, 6); }
      rr(g, 680, 96, 340, 26, 10); fs(g, TEAL, 7);
      g.beginPath(); g.moveTo(670, 104); g.lineTo(850, 4); g.lineTo(1030, 104); g.closePath(); fs(g, CORAL, 9);
      circ(g, 850, 12, 14); fs(g, GOLD, 5);
    }, 1);
  }
  // A TALL SHIP out on the water: three masts of cream sails, coral pennants (flapping live), a gold figurehead star
  const TS = { w: 1400, h: 1200, pens: [[420, 120], [700, 40], [980, 150]] };
  function tallShip() {
    return bake(TS.w, TS.h, (g) => {
      // the hull
      g.beginPath(); g.moveTo(80, 900); g.lineTo(1320, 880); g.quadraticCurveTo(1290, 1040, 1150, 1080); g.lineTo(260, 1080); g.quadraticCurveTo(120, 1040, 80, 900); g.closePath(); fs(g, TEAL, 10);
      g.beginPath(); g.moveTo(96, 950); g.lineTo(1310, 934); g.lineTo(1300, 970); g.lineTo(110, 990); g.closePath(); fs(g, GOLD, 6);
      for (let x = 300; x < 1150; x += 110) { circ(g, x, 1020, 18); fs(g, CREAM, 5); }
      rr(g, 1040, 820, 260, 80, 12); fs(g, WOOD, 7);
      g.beginPath(); g.moveTo(80, 900); g.lineTo(0, 850); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      A.star(g, 70, 900, 30, 13); fs(g, GOLDL, 6);
      // masts and sails
      for (const [x, top, sw] of [[420, 140, 220], [700, 60, 260], [980, 170, 210]]) {
        rr(g, x - 10, top, 20, 900 - top, 6); fs(g, "#b9814f", 6);
        for (let r = 0; r < 3; r++) {
          const y0 = top + 60 + r * (840 - top) / 3.4, hgt = (840 - top) / 3.8, w = sw * (1 - r * 0.08) + r * 30;
          g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x + w, y0); g.quadraticCurveTo(x + w + 26, y0 + hgt * 0.5, x + w, y0 + hgt); g.lineTo(x - w, y0 + hgt); g.quadraticCurveTo(x - w + 26, y0 + hgt * 0.5, x - w, y0); g.closePath(); fs(g, CREAM, 8);
          g.beginPath(); g.moveTo(x - w * 0.8, y0 + hgt * 0.5); g.quadraticCurveTo(x, y0 + hgt * 0.62, x + w * 0.8, y0 + hgt * 0.5); g.strokeStyle = "#efe2cf"; g.lineWidth = 6; g.stroke();
          rr(g, x - w - 10, y0 - 8, w * 2 + 20, 16, 6); fs(g, "#b9814f", 5);
        }
        circ(g, x, top - 6, 14); fs(g, GOLD, 5);
      }
      g.beginPath(); g.moveTo(420, 140); g.lineTo(0, 850); g.moveTo(980, 170); g.lineTo(1300, 860); g.strokeStyle = SOFT; g.lineWidth = 4; g.stroke();
      // the water at its waterline
      ell(g, 700, 1080, 690, 26); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
    }, 1);
  }
  // A SEA TURTLE paddling (cute, house style): two frames of flippers
  function turtle(f) {
    return bake(260, 160, (g) => {
      const up = f ? -1 : 1;
      for (const [x, y, a] of [[70, 92, -0.6 * up], [190, 92, 0.6 * up], [84, 128, 0.4], [176, 128, -0.4]]) { ell(g, x, y, 34, 14, a); fs(g, "#8fd0a0", 5); }
      ell(g, 130, 98, 74, 50); fs(g, "#7cc28c", 7);
      for (const [x, y] of [[130, 92], [100, 104], [160, 104], [116, 76], [146, 76]]) { ell(g, x, y, 16, 11); g.fillStyle = "#a6dcae"; g.fill(); }
      circ(g, 130, 34, 26); fs(g, "#8fd0a0", 6);
      circ(g, 120, 30, 4.5); circ(g, 140, 30, 4.5); g.fillStyle = O; g.fill();
      g.beginPath(); g.arc(130, 40, 8, 0.2, Math.PI - 0.2); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      ell(g, 112, 40, 6, 3.5); ell(g, 148, 40, 6, 3.5); g.fillStyle = "rgba(255,140,150,.55)"; g.fill();
      ell(g, 130, 140, 100, 12); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 5; g.stroke();
    });
  }
  const pennantFrames = (col) => [0, 1, 2].map((f) => A.mips(window.SCENE.kit.pennant(col, f)));

  // ---------- Mr. Picky pass (picky-g, 2026-12-25): the harbour brought up to the bar ----------
  // New harbour art (keys start with h): palms and scalloped trees, iron lamp posts with brass lanterns swinging live,
  // flower tubs, low white bollards with chains on the sea side (the water stays in view), market stalls with
  // scalloped awnings, a fishing-net frame, a gold anchor monument, THE HARBOUR TOWER BRIDGE over the boardwalk
  // (lanterns glowing) and THE HELTER-SKELTER on its pier out in the sea (a spiral slide, its flag flapping).
  const P = () => window.SCENE.parts, sh = (h, k) => A.shade(h, k);
  const stones = (g, x0, y0, w, h, rows, cols, sd) => {   // colour-blocked stone courses inside the current clip
    seed = sd; const rh = h / rows;
    for (let r = 0; r < rows; r++) { let x = x0 - (r % 2) * rh * 0.8; while (x < x0 + w) { const sw = rh * (1.5 + rnd() * 1.1); rr(g, x + 2, y0 + r * rh + 2, sw - 4, rh - 4, Math.min(8, rh * 0.25)); g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(x + 8, y0 + r * rh + 6); g.lineTo(x + sw - 10, y0 + r * rh + 6); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2.5; g.stroke(); x += sw; } }
  };
  const STONEC = ["#efe3cf", "#e2d2b8", "#f5ead8", "#dccab0"];
  function hPalm(v) {   // a palm: a ringed, curving trunk and a fan of scalloped-edged fronds, coconuts
    return bake(380, 420, (g) => {
      g.translate(30, 0); ell(g, 160, 410, 80, 9); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      const lean = v ? -40 : 46;
      g.beginPath(); g.moveTo(140, 410); g.quadraticCurveTo(150 + lean * 0.2, 260, 160 + lean, 130); g.lineTo(180 + lean, 134); g.quadraticCurveTo(178 + lean * 0.2, 260, 176, 410); g.closePath(); fs(g, "#c99560", 6);
      for (let k = 0; k < 11; k++) { const q = k / 11, y = 400 - q * 262, x = 158 + lean * q * q; g.beginPath(); g.moveTo(x - 16 + q * 4, y); g.quadraticCurveTo(x, y + 8, x + 18 - q * 4, y); g.strokeStyle = "#a9784e"; g.lineWidth = 4; g.stroke(); }
      const cx = 170 + lean, cy = 124;
      for (const [a, L] of [[-2.7, 130], [-2.2, 140], [-1.6, 120], [-1.0, 140], [-0.45, 130], [0.2, 110], [3.4, 108]]) {
        const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.7 + 40, mx = cx + Math.cos(a) * L * 0.5, my = cy + Math.sin(a) * L * 0.5 - 22;
        g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx - 14, my - 18, ex, ey); g.quadraticCurveTo(mx + 14, my + 18, cx, cy); g.closePath(); fs(g, v ? "#6fbf6a" : "#7cc874", 5);
        g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, ex, ey); g.strokeStyle = "#4f9a4c"; g.lineWidth = 3; g.stroke();
        for (let n = 1; n < 6; n++) { const q = n / 6, px2 = lerp(cx, ex, q), py2 = lerp(cy, ey, q) - Math.sin(q * Math.PI) * 18; g.beginPath(); g.moveTo(px2, py2); g.lineTo(px2 + 6, py2 + 14); g.strokeStyle = "#4f9a4c"; g.lineWidth = 2.5; g.stroke(); }
      }
      for (const [dx, dy] of [[-10, 10], [10, 12], [0, 20]]) { circ(g, cx + dx, cy + dy, 11); fs(g, "#a9784e", 4); }
    }, 1.6);
  }
  function hTree(v) {   // a scalloped seaside tree (tamarisk green / a pink-blossomed one) on a barked trunk
    return bake(300, 380, (g) => {
      ell(g, 150, 368, 90, 10); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      const trunk = () => { g.beginPath(); g.moveTo(118, 372); g.quadraticCurveTo(134, 340, 136, 200); g.lineTo(164, 200); g.quadraticCurveTo(166, 340, 182, 372); g.closePath(); };
      P().barked(g, trunk, 118, 182, 196, 374, "#b87a48", 6);
      P().crown(g, [[150, 122, 78], [92, 162, 58], [208, 162, 58], [150, 190, 60], [110, 100, 46], [194, 102, 46]], v ? "#ffb3c7" : "#7fc98a", 6);
      seed = 7 + v; for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, r = 20 + rnd() * 64; const x = 150 + Math.cos(a) * r, y = 146 + Math.sin(a) * r * 0.6; if (v) { circ(g, x, y, 5); fs(g, CREAM, 2.5); } else { circ(g, x, y, 4); g.fillStyle = "#b4e486"; g.fill(); } }
    }, 1.6);
  }
  function hLampPost() {   // a black-iron lamp post with a gold-tipped scroll arm (the lantern itself swings live)
    return bake(140, 340, (g) => {
      ell(g, 50, 332, 32, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 30, 300, 40, 34, 8); fs(g, "#3f5560", 5);
      g.beginPath(); g.moveTo(42, 300); g.lineTo(44, 60); g.lineTo(56, 60); g.lineTo(58, 300); g.closePath(); fs(g, "#4b6470", 5);
      for (const y of [120, 220]) { rr(g, 38, y, 24, 12, 4); fs(g, "#f2c14e", 3.5); }
      g.beginPath(); g.moveTo(50, 64); g.quadraticCurveTo(100, 30, 112, 60); g.arc(100, 64, 12, 0, Math.PI * 1.2); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#4b6470"; g.lineWidth = 5; g.stroke();
      circ(g, 50, 52, 12); fs(g, "#f2c14e", 4);
      blos(g, 50, 286, 9, PINK); blos(g, 36, 296, 7, YEL); blos(g, 64, 296, 7, CORAL);
    });
  }
  function hLantern() {   // a brass ship's lantern, glass glowing
    return bake(80, 120, (g) => {
      ell(g, 40, 66, 36, 40); g.fillStyle = "rgba(255,236,170,.55)"; g.fill();
      g.beginPath(); g.moveTo(40, 4); g.lineTo(40, 18); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(18, 34); g.lineTo(40, 14); g.lineTo(62, 34); g.closePath(); fs(g, "#f2c14e", 4);
      rr(g, 20, 34, 40, 58, 6); fs(g, "#fff1b0", 4.5);
      g.beginPath(); g.moveTo(30, 34); g.lineTo(30, 92); g.moveTo(50, 34); g.lineTo(50, 92); g.strokeStyle = "#c98a2e"; g.lineWidth = 3; g.stroke();
      rr(g, 16, 90, 48, 12, 4); fs(g, "#f2c14e", 4); ell(g, 33, 52, 4, 9); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
    });
  }
  function hTub(v) {   // a teal or coral flower tub, overflowing
    return bake(200, 170, (g) => {
      ell(g, 100, 162, 80, 7); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      P().crown(g, [[66, 86, 34], [134, 86, 34], [100, 70, 40]], "#7cc874", 5);
      seed = 13 + v; for (let k = 0; k < 9; k++) blos(g, 46 + rnd() * 108, 52 + rnd() * 50, 9, [PINK, YEL, CORAL, CREAM, "#c7a6f0"][k % 5]);
      g.beginPath(); g.moveTo(40, 100); g.lineTo(54, 162); g.lineTo(146, 162); g.lineTo(160, 100); g.closePath(); fs(g, v ? CORAL : TEAL, 6);
      rr(g, 34, 96, 132, 18, 6); fs(g, v ? "#f6a99a" : "#9cdad2", 5); for (const x of [72, 100, 128]) { circ(g, x, 136, 6); fs(g, "#f2c14e", 3); }
    });
  }
  function hChain() {   // two low white bollards with a sagging chain (low, so the sea stays in view)
    return bake(300, 110, (g) => {
      ell(g, 150, 102, 146, 6); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      g.beginPath(); g.moveTo(30, 52); g.quadraticCurveTo(150, 92, 270, 52); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#8fc6f0"; g.lineWidth = 4; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
      for (const x of [30, 270]) { rr(g, x - 16, 40, 32, 62, 10); fs(g, CREAM, 5); ell(g, x, 40, 18, 8); fs(g, TEAL, 4); rr(g, x - 16, 66, 32, 8, 3); fs(g, TEAL, 3); }
    });
  }
  function hStall(v) {   // 0 fish stall, 1 ice-cream cart, 2 flower stall: a wooden counter, a scalloped awning, goods
    const aw = [TEAL, PINK, CORAL][v];
    return bake(360, 340, (g) => {
      ell(g, 180, 330, 160, 9); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const x of [56, 304]) { rr(g, x - 8, 100, 16, 226, 5); fs(g, WOOD, 5); }
      rr(g, 40, 220, 280, 106, 10); fs(g, WOODL, 7);
      g.save(); rr(g, 40, 220, 280, 106, 10); g.clip(); g.strokeStyle = "rgba(169,120,78,.6)"; g.lineWidth = 3; for (let y = 246; y < 326; y += 26) { g.beginPath(); g.moveTo(40, y); g.lineTo(320, y); g.stroke(); } for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(60 + k * 31, 226 + (k % 3) * 26); g.lineTo(60 + k * 31, 244 + (k % 3) * 26); g.stroke(); } g.restore();
      // the awning: a solid colour with a scalloped gold-edged hem and a name board
      g.beginPath(); g.moveTo(20, 116); g.lineTo(60, 52); g.lineTo(300, 52); g.lineTo(340, 116); g.closePath(); fs(g, aw, 7);
      g.beginPath(); g.moveTo(20, 116); for (let k = 0; k < 8; k++) g.arc(40 + k * 40, 116, 20, Math.PI, 0, true); g.lineTo(340, 116); g.closePath(); fs(g, sh(aw, 0.3), 5);
      g.beginPath(); g.moveTo(24, 118); g.lineTo(336, 118); g.strokeStyle = "#f2c14e"; g.lineWidth = 6; g.stroke();
      rr(g, 120, 20, 120, 40, 12); fs(g, CREAM, 5); A.star(g, 180, 40, 13, 6); fs(g, "#f2c14e", 3);
      if (v === 0) { for (let k = 0; k < 5; k++) { const x = 76 + k * 52; g.beginPath(); g.ellipse(x, 208, 22, 10, 0, 0, Math.PI * 2); fs(g, ["#9cc7ea", "#ffb8c8", "#bfe7e4"][k % 3], 3.5); g.beginPath(); g.moveTo(x + 20, 208); g.lineTo(x + 32, 200); g.lineTo(x + 32, 216); g.closePath(); fs(g, ["#9cc7ea", "#ffb8c8", "#bfe7e4"][k % 3], 3); circ(g, x - 12, 206, 2.5); g.fillStyle = O; g.fill(); } rr(g, 50, 214, 260, 10, 4); fs(g, "#dff3fa", 3); }
      if (v === 1) { for (let k = 0; k < 4; k++) { const x = 90 + k * 60; g.beginPath(); g.moveTo(x - 16, 196); g.lineTo(x, 226); g.lineTo(x + 16, 196); g.closePath(); fs(g, "#e7b77c", 3.5); circ(g, x, 186, 18); fs(g, [PINK, CREAM, MINT, YEL][k], 4); circ(g, x + 4, 168, 5); fs(g, CORAL, 2.5); } for (const x of [110, 250]) { circ(g, x, 326, 18); fs(g, "#4b6470", 4); circ(g, x, 326, 6); fs(g, "#f2c14e", 2.5); } }
      if (v === 2) for (let k = 0; k < 6; k++) { const x = 70 + k * 44; rr(g, x - 16, 194, 32, 30, 6); fs(g, [TEAL, YEL, CORAL][k % 3], 3.5); P().crown(g, [[x, 184, 18]], "#7cc874", 3); blos(g, x - 6, 178, 7, [PINK, YEL, CREAM, "#c7a6f0"][k % 4]); blos(g, x + 7, 186, 6, [CORAL, CREAM, PINK][k % 3]); }
    }, 1.5);
  }
  function hNets() {   // fishing nets drying on a pole frame, cork floats and a coral buoy
    return bake(360, 300, (g) => {
      ell(g, 180, 292, 160, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const x of [40, 320]) { rr(g, x - 9, 40, 18, 254, 5); fs(g, "#b9865a", 5); }
      rr(g, 24, 34, 312, 16, 5); fs(g, "#b9865a", 5);
      g.beginPath(); g.moveTo(52, 50); g.quadraticCurveTo(80, 200, 70, 250); g.quadraticCurveTo(180, 290, 290, 250); g.quadraticCurveTo(280, 200, 308, 50); g.closePath(); g.fillStyle = "rgba(143,198,240,.35)"; g.fill();
      g.save(); g.clip(); g.strokeStyle = "#5f8fb0"; g.lineWidth = 3; for (let k = -10; k < 22; k++) { g.beginPath(); g.moveTo(k * 22, 40); g.lineTo(k * 22 + 260, 300); g.stroke(); g.beginPath(); g.moveTo(k * 22 + 260, 40); g.lineTo(k * 22, 300); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(52, 50); g.quadraticCurveTo(80, 200, 70, 250); g.quadraticCurveTo(180, 290, 290, 250); g.quadraticCurveTo(280, 200, 308, 50); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (let k = 0; k < 8; k++) { const x = 64 + k * 33; ell(g, x, 56, 10, 7); fs(g, "#e7c48a", 3.5); }
      circ(g, 180, 250, 20); fs(g, CORAL, 5); rr(g, 162, 246, 36, 8, 3); fs(g, CREAM, 2.5);
    }, 1.5);
  }
  function hAnchor() {   // a great gold anchor on a stone plinth with a coil of rope and a name plate
    return bake(300, 420, (g) => {
      ell(g, 150, 410, 120, 9); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 60, 320, 180, 92, 10); fs(g, "#e9dcc6", 7); g.save(); rr(g, 60, 320, 180, 92, 10); g.clip(); stones(g, 60, 320, 180, 92, 3, STONEC, 5); g.restore(); rr(g, 60, 320, 180, 92, 10); fs(g, null, 7);
      rr(g, 48, 306, 204, 22, 8); fs(g, "#f7eedf", 6);
      g.strokeStyle = O; g.lineWidth = 34; g.beginPath(); g.moveTo(150, 80); g.lineTo(150, 282); g.moveTo(96, 122); g.lineTo(204, 122); g.moveTo(66, 222); g.quadraticCurveTo(150, 330, 234, 222); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = 22; g.stroke(); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 6; g.beginPath(); g.moveTo(144, 90); g.lineTo(144, 270); g.stroke();
      for (const x of [66, 234]) { g.beginPath(); g.moveTo(x, 222); g.lineTo(x + (x < 150 ? -12 : 12), 196); g.lineTo(x + (x < 150 ? 22 : -22), 210); g.closePath(); fs(g, GOLDL, 5); }
      circ(g, 150, 62, 24); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 12; g.stroke();
      ell(g, 150, 298, 70, 14); fs(g, "#e7c48a", 5); ell(g, 150, 294, 40, 7); fs(g, "#c9a477", 3);
      rr(g, 100, 350, 100, 34, 8); fs(g, TEAL, 4); A.star(g, 150, 367, 11, 5); fs(g, GOLDL, 2.5);
    }, 1.5);
  }
  // THE HARBOUR TOWER BRIDGE: two stone towers either side of the boardwalk, teal spires with gold finials, an upper
  // walkway of gold lattice between them, swagged chains, lanterns glowing live. 1700 x 1500, 1 px = 4 units.
  const TB = { w: 1700, h: 1500, lamps: [[850, 470], [380, 760], [1320, 760], [600, 470], [1100, 470]] };
  function towerBridge() {
    return bake(TB.w, TB.h, (g) => {
      const C = 850;
      // the walkway: deep teal girder with a gold lattice, a scalloped gold hem
      rr(g, 300, 360, 1100, 110, 14); fs(g, TEAL, 10);
      g.save(); rr(g, 300, 360, 1100, 110, 14); g.clip(); g.strokeStyle = GOLD; g.lineWidth = 9;
      for (let x = 300; x < 1420; x += 60) { g.beginPath(); g.moveTo(x, 372); g.lineTo(x + 60, 458); g.moveTo(x + 60, 372); g.lineTo(x, 458); g.stroke(); } g.restore(); rr(g, 300, 360, 1100, 110, 14); fs(g, null, 10);
      rr(g, 290, 340, 1120, 30, 10); fs(g, GOLDL, 7);
      g.beginPath(); g.moveTo(330, 470); for (let k = 0; k < 16; k++) g.arc(363 + k * 65, 470, 32.5, 0, Math.PI); g.lineTo(1370, 470); fs(g, GOLDL, 6);
      rr(g, C - 200, 300, 400, 70, 22); fs(g, CORAL, 7); g.fillStyle = CREAM; g.font = "600 42px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Harbour Bridge", C, 336);
      for (const s of [-1, 1]) {
        const x0 = C + s * 470, x1 = C + s * 700, l = Math.min(x0, x1), w = Math.abs(x1 - x0);
        // the swagged chain from the tower top down to the shore
        g.beginPath(); g.moveTo(C + s * 585, 250); g.quadraticCurveTo(C + s * 740, 620, C + s * 800, 900); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke();
        const body = () => { g.beginPath(); g.rect(l, 230, w, 1270); };
        body(); g.save(); g.clip(); g.fillStyle = "#eee3d3"; g.fillRect(l, 230, w, 1270); stones(g, l, 230, w, 1270, 30, STONEC, 11 + s); g.restore(); body(); fs(g, null, 10);
        // corner turrets in gold-trimmed stone, arched windows, a gold star roundel
        for (const tx of [l, l + w - 40]) { rr(g, tx, 230, 40, 1270, 8); fs(g, "#e2d2b8", 6); }
        for (const y of [560, 820, 1080]) { const wx = l + w / 2; g.beginPath(); g.moveTo(wx - 40, y + 120); g.lineTo(wx - 40, y + 40); g.arc(wx, y + 40, 40, Math.PI, 0); g.lineTo(wx + 40, y + 120); g.closePath(); fs(g, SEAL, 7); g.beginPath(); g.moveTo(wx, y); g.lineTo(wx, y + 120); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); rr(g, wx - 52, y + 118, 104, 16, 5); fs(g, WOOD, 5); }
        circ(g, l + w / 2, 300, 46); fs(g, GOLDL, 7); A.star(g, l + w / 2, 300, 30, 13); fs(g, GOLD, 4);
        rr(g, l - 16, 212, w + 32, 34, 10); fs(g, TEAL, 7);
        g.beginPath(); g.moveTo(l - 20, 216); g.lineTo(l + w / 2, 30); g.lineTo(l + w + 20, 216); g.closePath(); fs(g, TEAL, 9);
        g.save(); g.beginPath(); g.moveTo(l - 20, 216); g.lineTo(l + w / 2, 30); g.lineTo(l + w + 20, 216); g.closePath(); g.clip(); for (let r = 0; r < 7; r++) for (let x = l - 20 + (r % 2) * 16; x < l + w + 20; x += 32) { g.beginPath(); g.arc(x, 70 + r * 24, 16, 0, Math.PI); g.strokeStyle = "#5fb0a6"; g.lineWidth = 4; g.stroke(); } g.restore();
        circ(g, l + w / 2, 30, 16); fs(g, GOLD, 5);
        // the foot: a stone pier with foam
        rr(g, l - 30, 1440, w + 60, 60, 10); fs(g, "#d9c8b2", 7);
      }
    }, 0.8);
  }
  // THE HELTER-SKELTER on its pier: a cream tower, a teal slide spiralling round it, a coral cap and a flag (live)
  const HS2 = { w: 640, h: 1400, flag: [320, 92] };
  function helter() {
    return bake(HS2.w, HS2.h, (g) => {
      for (const x of [90, 230, 410, 550]) { rr(g, x - 12, 1240, 24, 160, 6); fs(g, "#b9865a", 5); ell(g, x, 1396, 26, 6); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); }
      rr(g, 40, 1210, 560, 40, 8); fs(g, WOOD, 7); g.strokeStyle = "#a9784e"; g.lineWidth = 3; for (let x = 70; x < 600; x += 40) { g.beginPath(); g.moveTo(x, 1214); g.lineTo(x, 1246); g.stroke(); }
      const tw = (y) => 150 - (1210 - y) * 0.05;   // the tower narrows as it climbs
      // the slide: four turns round the tower; each half-turn a band along the ellipse, dropping as it goes round
      // (the back halves first, then the tower, then the front halves in teal with a gold rim)
      const TURN = 230, band = (k, front) => {
        const pts = [];
        for (let n = 0; n <= 24; n++) { const q = n / 24, a = front ? Math.PI - q * Math.PI : q * Math.PI, yc = 300 + (k + (front ? 0.5 : 0) + q * 0.5) * TURN * 0.999, r = tw(yc) + 64; pts.push([320 - Math.cos(a) * r, yc + Math.sin(a) * 30 * (front ? 1 : -1)]); }
        g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); for (let n = pts.length - 1; n >= 0; n--) g.lineTo(pts[n][0], pts[n][1] + 46); g.closePath();
        fs(g, front ? TEAL : "#5fa69d", 6);
        if (front) { g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke(); }
      };
      for (let k = 0; k < 4; k++) band(k, false);
      g.beginPath(); g.moveTo(320 - tw(1210), 1210); g.lineTo(320 - tw(240), 240); g.lineTo(320 + tw(240), 240); g.lineTo(320 + tw(1210), 1210); g.closePath(); fs(g, CREAM, 8);
      for (let k = 0; k < 4; k++) band(k, true);
      for (const y of [420, 660, 900]) { circ(g, 320, y, 22); fs(g, SEAL, 5); }
      g.beginPath(); g.moveTo(320 - tw(240) - 40, 250); g.quadraticCurveTo(320, 60, 320 + tw(240) + 40, 250); g.closePath(); fs(g, CORAL, 8);
      g.beginPath(); g.moveTo(320 - tw(240) - 40, 250); for (let k = 0; k < 7; k++) g.arc(320 - tw(240) - 40 + (k + 0.5) * (2 * tw(240) + 80) / 7, 250, (2 * tw(240) + 80) / 14, Math.PI, 0, true); g.closePath(); fs(g, GOLDL, 5);
      circ(g, 320, 110, 16); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(320 - tw(1210) - 60, 1214); g.lineTo(320 + tw(1210) + 90, 1214); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1);
  }

  let sky = null, now = 0;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.22);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#52b8f0"); gr.addColorStop(0.5, "#8fd2f5"); gr.addColorStop(0.84, "#d2f0fa"); gr.addColorStop(1, "#effaf6");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // far headlands, with white cottages and a far lighthouse; then the open sea in front, to the horizon
    const top = (x) => { const u = x / w * Math.PI * 2; return h * 0.78 - Math.max(0, Math.sin(u * 2 + 0.7) * 0.6 + Math.sin(u * 5 + 1.3) * 0.25) * h * 0.55; };
    const far = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x)); c.lineTo(w, h); c.closePath(); c.fillStyle = "#bbe0d0"; c.fill();
      c.beginPath(); for (let x = -6; x <= w + 6; x += 6) c.lineTo(x, top(x)); c.strokeStyle = "rgba(122,78,50,.45)"; c.lineWidth = 1.6; c.stroke();
      seed = 3;
      for (let x = 30; x < w - 30; x += 22 + rnd() * 40) {
        const y = top(x); if (y > h * 0.7) continue;
        const r = h * 0.045, yy = y + h * 0.08 + rnd() * h * 0.08;
        c.fillStyle = [CREAM, "#ffd9e0", "#fff0b8"][Math.floor(rnd() * 3)]; c.fillRect(x - r, yy - r * 1.3, r * 2, r * 1.3); c.strokeStyle = "rgba(122,78,50,.6)"; c.lineWidth = 1; c.strokeRect(x - r, yy - r * 1.3, r * 2, r * 1.3);
        c.beginPath(); c.moveTo(x - r * 1.2, yy - r * 1.3); c.lineTo(x, yy - r * 2.3); c.lineTo(x + r * 1.2, yy - r * 1.3); c.closePath(); c.fillStyle = rnd() < 0.5 ? CORAL : TEAL; c.fill(); c.stroke();
      }
      // a far lighthouse on the first headland
      const lx = w * 0.12, ly = top(lx) + 2, lw = h * 0.06;
      c.beginPath(); c.moveTo(lx - lw, ly); c.lineTo(lx - lw * 0.6, ly - h * 0.3); c.lineTo(lx + lw * 0.6, ly - h * 0.3); c.lineTo(lx + lw, ly); c.closePath(); c.fillStyle = CREAM; c.fill(); c.strokeStyle = O; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = CORAL; c.fillRect(lx - lw * 0.8, ly - h * 0.17, lw * 1.6, h * 0.05);
      c.beginPath(); c.arc(lx, ly - h * 0.33, lw * 0.7, Math.PI, 0); c.closePath(); c.fillStyle = CORAL; c.fill(); c.stroke();
      // the sea
      const sy = h * 0.8;
      c.fillStyle = SEA[0]; c.fillRect(0, sy, w, h - sy);
      c.beginPath(); c.moveTo(0, sy); c.lineTo(w, sy); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4;
      for (let i = 0; i < 40; i++) { const x = rnd() * w, y = sy + 3 + rnd() * (h - sy - 4), l = 6 + rnd() * 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); }
    }, 1);
    const hh = Math.round(H * 0.1), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(235,250,255,0)"); gr.addColorStop(0.35, "rgba(235,250,255,.5)"); gr.addColorStop(1, "rgba(235,250,255,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const sail = A.bake(40, 40, (c) => {
      c.beginPath(); c.moveTo(20, 4); c.lineTo(34, 30); c.lineTo(20, 30); c.closePath(); c.fillStyle = CREAM; c.fill(); c.strokeStyle = O; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(18, 10); c.lineTo(8, 30); c.lineTo(18, 30); c.closePath(); c.fillStyle = YEL; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(4, 31); c.lineTo(36, 31); c.lineTo(31, 37); c.lineTo(9, 37); c.closePath(); c.fillStyle = CORAL; c.fill(); c.stroke();
    }, DPR * h * 0.16 / 40);
    let mn = h; for (let x = 0; x <= w; x += 3) mn = Math.min(mn, top(x));
    const y0 = Math.max(0, Math.floor(mn - 4) - Math.ceil(h * 0.34)), crop = A.mk(far.width, (h - y0) * DPR); crop.getContext("2d").drawImage(far, 0, -y0 * DPR);
    sky = { key: W + "x" + H + "x" + DPR, grad, far: crop, fy: y0, fh: h - y0, w, h, haze, hh, sail, sailW: h * 0.16, seaY: h * 0.8, skyRows: horizon - h + 2 + Math.ceil(h * 0.8) + 4,
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.23][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const sr = H * 0.2, sunX = mod(W * 0.3 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.2 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 6; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.47 + 40 - skyX * sp + t * (farC ? 4 : 9), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.14 + (i % 3) * 0.12 : 0.04 + (i % 2) * 0.2);
      g.globalAlpha = farC ? 0.9 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    window.SCENE.kit.birds(g, W, H, horizon, t, skyX, 3);   // far-off gulls as specks
    const hy = horizon - sky.h + 2, off = px(mod(-skyX * 0.16, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.far, ox, hy + sky.fy, sky.w, sky.fh); }
    // little boats sailing along the horizon (they move on their own, and with the view)
    for (let i = 0; i < 4; i++) {
      const sw = sky.sailW * (i % 2 ? 0.75 : 1), x = mod(i * W * 0.37 - skyX * 0.16 + now * (6 + i * 2) * (i % 2 ? -1 : 1), W + sw * 4) - sw * 2;
      const y = hy + sky.seaY + (sky.h - sky.seaY) * (0.15 + (i % 3) * 0.22) - sw * 0.9 + Math.sin(now * 1.6 + i) * 1.2;
      g.drawImage(sky.sail, px(x, DPR), px(y, DPR), sw, sw);
    }
    g.fillStyle = SEA[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road: sand, the sea, the boardwalk, the boost pads ----------
  const PAVE = ["#e6d8c0", "#e0d1b8"], GRASS = ["#9ed870", "#93cf65"], SAND = ["#f8dd9c", "#f3d48c"], SEA = ["#5cc6ec", "#6bcff2"], ROAD = ["#d3d2cc", "#cbcac3"],
    KERB = ["#f0574a", "#fffaf3"], VERGE = "#8ccb63", PAINT = "#fffaf3", PLANK = ["#dcaa70", "#d19e64"], BEAM = "#a9784e", CHECK = "#4b3b3a";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  // one side's band from offset a to b (in half-widths; side -1 left, +1 right)
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  let padAt = new Map(), TW = null;
  function setTrack(T) {
    padAt = new Map();
    for (const p of T.pads) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, t = now;
    const wave = Math.floor(i / 4 + t * 2.2) % 2;   // the sea's stripes roll in towards you
    if (s.deck) {   // the boardwalk: water right under the edges
      g.fillStyle = SEA[wave]; g.fillRect(0, y2, W, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.06, 1.2, "rgba(255,255,255,.35)");
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.07, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.07, 1.07 + Math.max(0.6 / Math.max(1, w1), 0.014), O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      // (picky-g) the grain: long thin lines down the planks, a knot now and then, nail heads at each joint
      for (const u of [0.18, 0.47, 0.82]) pair(g, x1, y1, w1, x2, y2, w2, u - 0.006, u + 0.006, "rgba(122,70,36,.28)");
      if (w1 > 30 && y1 - y2 > 1) { g.beginPath(); const sd = i % 2 ? 1 : -1; flatH(g, x1, y1, w1, x2, y2, w2, sd * (0.3 + hsh(i, 3) * 0.4), 0.5, 0.04); g.fillStyle = "rgba(122,70,36,.35)"; g.fill();
        if (i % 2 === 0) { g.beginPath(); for (const u of [-0.9, -0.62, -0.32, 0.32, 0.62, 0.9]) flatH(g, x1, y1, w1, x2, y2, w2, u, 0.06, 0.012); g.fillStyle = "rgba(90,50,26,.55)"; g.fill(); } }
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      sparkle(g, s, x1, y1, w1, -1, 1.5, W); sparkle(g, s, x1, y1, w1, 1, 1.5, W);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    g.fillStyle = PAVE[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);   // (picky-g) the town side is a cobbled promenade
    if (i % 2 === 0 && y1 - y2 > 1) pair(g, x1, y1, w1, x2, y2, w2, 1.2, 12, "rgba(170,110,60,.07)");   // paving joints
    cobbles(g, s, x1, y1, w1, x2, y2, w2);
    for (const side of [-1, 1]) {
      const sea = side < 0 ? s.seaL : s.seaR;
      if (sea >= 50) continue;
      const sandEnd = Math.max(1.2, sea), far = side < 0 ? (x1 + 20) / Math.max(1, w1) + 2 : (W - x1 + 20) / Math.max(1, w1) + 2;
      band(g, x1, y1, w1, x2, y2, w2, side, 1.1, sandEnd + 0.05, SAND[Math.floor(i / 6) % 2]);
      sandBits(g, s, x1, y1, w1, x2, y2, w2, side, sandEnd);
      if (sea < far) {
        band(g, x1, y1, w1, x2, y2, w2, side, sea, Math.max(sea + 0.1, far + 4), SEA[wave]);
        const lap = 0.1 + 0.08 * Math.sin(i * 0.35 + t * 2.6);   // foam lapping at the sand
        band(g, x1, y1, w1, x2, y2, w2, side, sea - lap * 0.6, sea + lap, CREAM);
        band(g, x1, y1, w1, x2, y2, w2, side, sea + lap + 0.25, sea + lap + 0.33, "rgba(255,255,255,.5)");
        sparkle(g, s, x1, y1, w1, side, sea + 0.8, W);
      }
    }
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, "#d9b47e");
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // (picky-g) ground texture: cobbles (two stones, a light top) and puddles on the promenade; ripples, shells and
  // seaweed on the sand
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  function flatH(g, x1, y1, w1, x2, y2, w2, u, pc, r, sq) {
    const w = lerp(w1, w2, pc), rx = r * w, ry = Math.min(rx * (sq || 0.6), r * (y1 - y2) / 0.154), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc);
    g.moveTo(x + rx, y); g.ellipse(x, y, rx, Math.max(0.4, ry), 0, 0, Math.PI * 2);
  }
  function cobbles(g, s, x1, y1, w1, x2, y2, w2) {
    const dy = y1 - y2, i = s.i; if (dy < 0.35 || w1 < 6) return;
    if (w1 < 12) return;
    let L = s._cob;   // (the stones' places never change: worked out once per road piece, not every frame. The heat pass, 2026-12-27)
    if (!L || s._cobL !== s.seaL || s._cobR !== s.seaR) { L = s._cob = []; s._cobL = s.seaL; s._cobR = s.seaR; for (let k = 0; k < 16; k++) { if (hsh(i, k) > 0.85) continue; const sd = hsh(i, k + 40) < 0.5 ? -1 : 1, u = sd * (1.25 + Math.pow(hsh(i, k + 80), 1.2) * 4); if ((sd < 0 ? s.seaL : s.seaR) < 30) continue; L.push([u, hsh(i, k + 120), 0.035 + hsh(i, k + 160) * 0.035]); } }
    if (!L.length) return;
    g.beginPath(); for (let n = 0; n < L.length; n++) { const c = L[n]; flatH(g, x1, y1, w1, x2, y2, w2, c[0], c[1] - 0.08, c[2] * 1.1); } g.fillStyle = "rgba(150,100,60,.24)"; g.fill();
    g.beginPath(); for (let n = 0; n < L.length; n++) { const c = L[n]; flatH(g, x1, y1, w1, x2, y2, w2, c[0], c[1], c[2]); } g.fillStyle = "#f1e6d2"; g.fill(); if (w1 > 50) { g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = Math.max(0.6, w1 * 0.004); g.stroke(); }
    g.beginPath(); for (let n = 0; n < L.length; n++) { const c = L[n]; flatH(g, x1, y1, w1, x2, y2, w2, c[0] - c[2] * 0.2, c[1] + 0.12, c[2] * 0.55); }   // (tune-up: plain loops, no unpacking: cobbles were the harbour's garbage) g.fillStyle = "#fbf5ea"; g.fill();
    if (i % 23 === 0 && w1 > 20) { const sd = i % 2 ? 1 : -1; if ((sd < 0 ? s.seaL : s.seaR) >= 30) { g.beginPath(); flatH(g, x1, y1, w1, x2, y2, w2, sd * 2.2, 0.5, 0.42, 0.4); g.fillStyle = "#b7dff0"; g.fill(); g.beginPath(); flatH(g, x1, y1, w1, x2, y2, w2, sd * 2.1, 0.6, 0.14, 0.3); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); } }
  }
  function sandBits(g, s, x1, y1, w1, x2, y2, w2, side, end) {
    const dy = y1 - y2, i = s.i; if (dy < 0.35 || w1 < 10 || end < 1.5) return;
    if (w1 > 14) { g.beginPath(); for (let k = 0; k < 3; k++) { const u = side * (1.25 + hsh(i, k + 30) * (end - 1.4)), pc = hsh(i, k + 31), w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), Lr = w * 0.14; g.moveTo(x - Lr, y); g.quadraticCurveTo(x, y - Math.max(0.6, dy * 0.5), x + Lr, y); } g.strokeStyle = "rgba(196,140,80,.38)"; g.lineWidth = Math.max(0.8, w1 * 0.008); g.stroke(); }
    if (w1 > 40) { const L = []; for (let k = 0; k < 3; k++) if (hsh(i, k + 60) < 0.5) L.push([side * (1.25 + hsh(i, k + 61) * (end - 1.4)), hsh(i, k + 62)]);
      g.beginPath(); for (const [u, pc] of L) flatH(g, x1, y1, w1, x2, y2, w2, u, pc, 0.035); g.fillStyle = CREAM; g.fill();
      g.beginPath(); for (const [u, pc] of L) flatH(g, x1, y1, w1, x2, y2, w2, u + 0.012, pc + 0.1, 0.018); g.fillStyle = CORAL; g.fill(); }
  }
  // a twinkle that blinks on the water now and then
  function sparkle(g, s, x1, y1, w1, side, d, W) {
    const i = s.i; if (i % 5) return;
    const q = Math.sin(now * 3.1 + i * 1.7); if (q < 0.55 || w1 < 4) return;
    const x = x1 + side * w1 * (d + ((i * 37) % 23) / 6), r = w1 * 0.07 * (q - 0.55) / 0.45 + 1;
    if (x < -r || x > W + r) return;
    g.drawImage(TW, x - r, y1 - r * 1.2, r * 2, r * 2);
  }
  // the boost pads: a bright pad with arrows that light up one after another, running forwards
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#ffb627");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fff6c9" : "#ff7d3b"; g.beginPath();
      const pts = [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]];
      pts.forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
      if (k === p.len - 1 && w1 > 10) {   // a twinkle hops over the far end
        const qq = (Math.sin(now * 5 + p.seg) + 1) / 2, c = P(0.5, Math.sin(now * 2 + p.seg) * 0.15), r = w1 * 0.05 * (0.5 + qq);
        g.drawImage(TW, c[0] - r, c[1] - r * 3 - w1 * 0.04, r * 2, r * 2);
      }
    }
  }

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || sp.seg == null) return 999;
    const T = R.T, d = mod(sp.seg - T.at(me.z).i, T.N); return d > T.N / 2 ? d - T.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // ---------- moving things by the road: bobbing boats and buoys, flapping pennants, the lighthouse lamp ----------
  // returns true if it drew the sprite itself
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { rail: { kinds: ["rail"], W: 1150, h: 360, pw: 92, post: CREAM, cap: "round", every: 3, rails: [[275, 30, "#8fc6f0", 100]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    if (sp.bob != null) {
      const b = Math.sin(t * 1.7 + sp.bob) * ww * 0.025, r = Math.sin(t * 1.3 + sp.bob * 1.7) * 0.05;
      if (sy - ww * 1.2 > clip) return true;
      if (ww < 30) { draw(SP[k], sx, sy + b, ww, clip); return true; }
      g.save(); g.translate(sx, sy + b); g.rotate(r); draw(SP[k], 0, 0, ww, clip == null ? null : clip - sy - b); g.restore();
      return true;
    }
    const KIT = window.SCENE.kit;
    // (picky-g) the new harbour pieces
    if (k === "hpalm0" || k === "hpalm1" || k === "htree0" || k === "htree1") { if (sp.ph == null) sp.ph = (sp.x * 7.3) % 6.28; KIT.sway(g, SP[k], sx, sy, ww, clip, t, sp.ph, k[1] === "p" ? 0.035 : 0.014, draw); return true; }
    if (k === "hlamp") {   // the lamp post, its brass lantern swinging gently on the arm
      draw(SP.hlamp, sx, sy, ww, clip);
      const h = ww * 340 / 140, u = ww / 140, top = sy - h; if (ww < 8 || top + 120 * u > clip) return true;
      const lw = 52 * u; g.save(); g.translate(sx + 50 * u, top + 76 * u); g.rotate(Math.sin(t * 1.8 + sp.x * 3 + (sp.ph || 0)) * 0.14); g.drawImage(A.pick(SP.hlant, lw * 2), -lw / 2, -4 * u, lw, lw * 1.5); g.restore();
      return true;
    }
    if (k === "hbridge") {   // the tower bridge: eases in, eases out overhead, its lanterns glow
      const a = Math.min(KIT.fade(sp), nearFade(sp, 1, 6)); if (a <= 0) return true;
      const h = ww * TB.h / TB.w, top = sy - h, u = ww / TB.w;
      g.globalAlpha = a; draw(SP.hbridge, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      if (ww > 40) TB.lamps.forEach(([x, y], n) => { const lw = 70 * u, q = 0.5 + 0.5 * Math.sin(t * 2.2 + n); g.globalAlpha = a * (0.35 + 0.3 * q); g.fillStyle = "#fff1b0"; g.beginPath(); g.arc(sx + (x - TB.w / 2) * u, top + (y + 40) * u, lw * (0.9 + 0.2 * q), 0, Math.PI * 2); g.fill(); g.globalAlpha = a; g.drawImage(A.pick(SP.hlant, lw * 2), sx + (x - TB.w / 2) * u - lw / 2, top + y * u, lw, lw * 1.5); });
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    if (k === "helter") {   // the helter-skelter: its flag flaps, a light runs down the slide
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * HS2.h / HS2.w, top = sy - h, u = ww / HS2.w, b = Math.sin(t * 0.9) * ww * 0.004;
      g.globalAlpha = a; draw(SP.helter, sx, sy + b, ww, clip);
      const cl = KIT.clipTo(g, clip);
      KIT.penAt(g, SP.hpen, Math.floor(t * 6), sx, top + HS2.flag[1] * u, u * 1.1);
      if (ww > 24) { const q = mod(t * 0.25, 1), yc = 300 + q * 4 * 230 + 115, ang = q * 8 * Math.PI, r = (150 - (1210 - yc) * 0.05 + 64) * u; if (Math.sin(ang) > -0.2) { const r2 = 30 * u; g.drawImage(TW, sx - Math.cos(ang) * r - r2, top + yc * u + Math.sin(ang) * 30 * u - r2, r2 * 2, r2 * 2); } }
      if (cl) g.restore(); g.globalAlpha = 1; return true;
    }
    if (k === "glh") {   // the grand lighthouse: the lamp pulses, its beam sweeps round, the keeper's chimney smokes
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * LH.h / LH.w, top = sy - h, u = ww / LH.w;
      g.globalAlpha = a; draw(SP.glh, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      if (ww > 20) KIT.smoke(g, sx + (LH.chim[0] - LH.w / 2) * u, top + LH.chim[1] * u, 30 * u, t, 1.3);
      const lx = sx + (LH.lamp[0] - LH.w / 2) * u, ly = top + LH.lamp[1] * u, pu = 0.5 + 0.5 * Math.sin(t * 2.2);
      const ang = t * 0.9, len = ww * 3.2, c = Math.cos(ang), sp2 = ww * (0.08 + 0.1 * Math.abs(Math.sin(ang)));
      g.fillStyle = "#fff6c9";
      g.globalAlpha = a * (0.2 + 0.25 * Math.abs(c)); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + c * len, ly - sp2 * 1.6); g.lineTo(lx + c * len, ly + sp2 * 1.6); g.closePath(); g.fill();
      g.globalAlpha = a * (0.35 + 0.3 * pu); g.beginPath(); g.arc(lx, ly, ww * (0.11 + 0.03 * pu), 0, Math.PI * 2); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(lx, ly, ww * 0.045, 0, Math.PI * 2); g.fill();
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "carch") {   // the harbour clock arch: the clock runs, the bell swings, pennants flap on the corners
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * HA.h / HA.w, top = sy - h, u = ww / HA.w;
      g.globalAlpha = a; draw(SP.carch, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      KIT.clock(g, SP.hclk, sx + (HA.clock[0] - HA.w / 2) * u, top + HA.clock[1] * u, HA.clock[2] * u);
      const bw = 130 * u; g.save(); g.translate(sx, top + 118 * u); g.rotate(Math.sin(t * 2.6) * 0.35); g.drawImage(A.pick(SP.hbell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      for (const [x, f] of [[70, 0], [1630, 1]]) KIT.penAt(g, SP.hpen, Math.floor(t * 6 + f), sx + (x - HA.w / 2) * u, top + 612 * u, u * 1.7);
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "tallship") {   // rocking gently, its pennants flapping
      const a = KIT.fade(sp); if (a <= 0) return true;
      const b = Math.sin(t * 1.1 + 2) * ww * 0.012, r = Math.sin(t * 0.8) * 0.025, h = ww * TS.h / TS.w, u = ww / TS.w;
      g.globalAlpha = a; g.save(); g.translate(sx, sy + b); g.rotate(r);
      draw(SP.tallship, 0, 0, ww, clip == null ? null : clip - sy - b);
      if (clip == null || sy - h < clip) TS.pens.forEach(([x, y], n) => KIT.penAt(g, SP.hpen, Math.floor(t * 5 + n), (x - TS.w / 2) * u, -h + (y + 4) * u, u * 1.3));
      g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "turtle") {   // a sea turtle paddling about, now this way, now that
      if (sy - ww > clip) return true;
      const dx = Math.sin(t * 0.25 + sp.ph) * ww * 1.2, flip = Math.cos(t * 0.25 + sp.ph) < 0, b = Math.sin(t * 1.9 + sp.ph) * ww * 0.03;
      const m = SP["turtle" + (Math.floor(t * 2.4 + sp.ph) % 2)];
      g.save(); g.translate(sx + dx, sy + b); if (flip) g.scale(-1, 1); draw(m, 0, 0, ww, clip == null ? null : clip - sy - b); g.restore();
      return true;
    }
    if (k === "rocks" && ww > 16) {   // waves breaking on the rocks: a burst of spray now and then
      draw(SP.rocks, sx, sy, ww, clip);
      const h = ww * 180 / 420;
      for (let n = 0; n < 2; n++) { const q = mod(t * 0.55 + n * 0.5, 1); if (q > 0.6) continue; const r = ww * (0.05 + q * 0.14); g.globalAlpha = (0.6 - q) * 1.4; g.drawImage(FOAM, sx + (n ? 0.28 : -0.3) * ww - r, sy - h * (0.4 + q * 0.9) - r, r * 2, r * 2); g.drawImage(FOAM, sx + (n ? 0.2 : -0.2) * ww - r * 0.7, sy - h * (0.3 + q * 0.6) - r * 0.7, r * 1.4, r * 1.4); }
      g.globalAlpha = 1; return true;
    }
    if (k === "flagpole") { draw(SP["flag" + mod(Math.floor(t * 7 + sp.ph), 3) + mod(Math.floor(sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "lighthouse") {
      draw(SP.lighthouse, sx, sy, ww, clip);
      const h = ww * SP.lighthouse[0].height / SP.lighthouse[0].width, lx = sx + ww * (260 - 260) / 520, ly = sy - h * (1160 - 206) / 1160;
      if (ly > clip) return true;
      const pu = 0.5 + 0.5 * Math.sin(t * 2.2), a = t * 1.1, len = ww * 2.4, c = Math.cos(a);
      g.save(); g.globalAlpha = 0.22 + 0.12 * pu; g.fillStyle = "#fff6c9";
      g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + c * len, ly - ww * 0.16); g.lineTo(lx + c * len, ly + ww * 0.16); g.closePath(); g.fill();
      g.globalAlpha = 0.35 + 0.3 * pu; g.beginPath(); g.arc(lx, ly, ww * 0.16, 0, Math.PI * 2); g.fill(); g.restore();
      return true;
    }
    return false;
  }

  // ---------- atmosphere over the view: gulls gliding over, a little sea spray drifting in ----------
  let fxSeed = 3; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const gulls = [], spray = [];
  let last = 0, sprayAcc = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon;
    if (o.live) {
      while (gulls.length < 3) gulls.push({ x: rand() * W, y: hz * (0.25 + rand() * 0.5), v: (rand() < 0.5 ? -1 : 1) * (18 + rand() * 20), ph: rand() * 6, s: 0.6 + rand() * 0.5 });
      for (const b of gulls) {
        b.ph += dt; b.x += (b.v - o.curve * o.speed * 60) * dt; b.y += Math.sin(b.ph * 0.9) * 4 * dt;
        if (b.x < -60 || b.x > W + 60) { b.x = b.v > 0 ? -50 : W + 50; b.y = hz * (0.2 + rand() * 0.5); }
      }
      // spray off the water when the sea is close by on a side
      const side = o.seaL < 3 ? -1 : o.seaR < 3 ? 1 : 0;
      if (side && o.speed > 0.3) {
        sprayAcc += dt * 9;
        while (sprayAcc > 1 && spray.length < 18) {
          sprayAcc -= 1; const x0 = side < 0 ? -10 : W + 10;
          spray.push({ x: x0, y: H * (0.55 + rand() * 0.4), vx: -side * (60 + rand() * 120), vy: -(20 + rand() * 50), t: 0, life: 0.9 + rand() * 0.8, r: H * (0.006 + rand() * 0.01) });
        }
      } else sprayAcc = 0;
      for (let i = spray.length - 1; i >= 0; i--) { const p = spray[i]; p.t += dt; if (p.t > p.life) { spray.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; }
    }
    const gw = H * 0.1;
    for (const b of gulls) {
      const flap = Math.sin(b.ph * 7) > 0 && Math.sin(b.ph * 0.7) > -0.3 ? 1 : 0, im = GULL[flap], s = gw * b.s;
      if (b.v < 0) { g.save(); g.translate(b.x, b.y); g.scale(-1, 1); g.drawImage(im, -s / 2, -s * 0.35, s, s * 0.7); g.restore(); }
      else g.drawImage(im, b.x - s / 2, b.y - s * 0.35, s, s * 0.7);
    }
    for (const p of spray) { const q = p.t / p.life; g.globalAlpha = (1 - q) * 0.8; const r = p.r * (1 + q); g.drawImage(FOAM, p.x - r, p.y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#52b8f0"); gr.addColorStop(1, "#d2f0fa"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#a6dcc2"; g.beginPath(); g.moveTo(w * 0.45, h * 0.5); g.quadraticCurveTo(w * 0.7, h * 0.3, w, h * 0.38); g.lineTo(w, h * 0.5); g.fill();
      g.fillStyle = SEA[0]; g.fillRect(0, h * 0.48, w, h * 0.52);
      g.fillStyle = SAND[0]; g.beginPath(); g.moveTo(w * 0.36, h * 0.48); g.lineTo(w * 0.62, h * 0.48); g.lineTo(w * 1.1, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = CREAM; g.beginPath(); g.moveTo(w * 0.36, h * 0.48); g.lineTo(w * 0.05, h); g.lineTo(-w * 0.02, h); g.lineTo(w * 0.355, h * 0.48); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.48); g.lineTo(w * 0.53, h * 0.48); g.lineTo(w * 0.86, h); g.lineTo(w * 0.24, h); g.fill();
      g.fillStyle = "#ffb627"; g.strokeStyle = O; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * 0.5, h * 0.74); g.lineTo(w * 0.6, h * 0.74); g.lineTo(w * 0.64, h * 0.92); g.lineTo(w * 0.5, h * 0.92); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#fff6c9"; g.beginPath(); g.moveTo(w * 0.53, h * 0.88); g.lineTo(w * 0.565, h * 0.77); g.lineTo(w * 0.61, h * 0.88); g.lineTo(w * 0.565, h * 0.84); g.closePath(); g.fill();
      const lh = SP.lighthouse[0], lw = w * 0.2; g.drawImage(lh, w * 0.04, h * 0.88 - lw * lh.height / lh.width, lw, lw * lh.height / lh.width);
      const b = SP.boat0[0], bw = w * 0.2; g.drawImage(b, w * 0.72, h * 0.62 - bw * b.height / b.width, bw, bw * b.height / b.width);
      gull(g, w * 0.66, h * 0.2, w / 900, 1);
    }, 2);
  }

  let GULL = null, FOAM = null;
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 4; v++) SP["hut" + v] = M(hut(v));
    for (let v = 0; v < 3; v++) { SP["house" + v] = M(house(v)); SP["boat" + v] = M(boat(v)); }
    for (let v = 0; v < 2; v++) SP["castle" + v] = M(castle(v));
    SP.buoy = M(buoy()); SP.lighthouse = M(lighthouse()); SP.lightlet = M(lightlet()); SP.rocks = M(rocks()); SP.pier = M(pier());
    SP.glh = M(grandLighthouse()); SP.carch = M(clockArch()); SP.tallship = M(tallShip()); SP.turtle0 = M(turtle(0)); SP.turtle1 = M(turtle(1));
    SP.hclk = M(window.SCENE.kit.clockFace(120)); SP.hbell = M(window.SCENE.kit.bellArt());
    SP.hpen = pennantFrames(TEAL); SP.hpen.forEach((m, f) => { SP["hpen" + f] = m; });
    SP.gullpost = M(gullPost()); SP.rope = M(rope(false)); SP.rail = M(rope(true)); SP.pots = M(pots()); SP.crates = M(crates());
    SP.grass = M(marram()); SP.lifebuoy = M(lifebuoy()); SP.bucket = M(bucket());
    // (picky-g) the Mr. Picky pieces
    SP.hpalm0 = M(hPalm(0)); SP.hpalm1 = M(hPalm(1)); SP.htree0 = M(hTree(0)); SP.htree1 = M(hTree(1));
    SP.hlamp = M(hLampPost()); SP.hlant = M(hLantern()); SP.htub0 = M(hTub(0)); SP.htub1 = M(hTub(1)); SP.hchain = M(hChain());
    for (let v = 0; v < 3; v++) SP["hstall" + v] = M(hStall(v));
    SP.hnets = M(hNets()); SP.hanchor = M(hAnchor()); SP.hbridge = M(towerBridge()); SP.helter = M(helter());
    Object.assign(WORLD_W, { hpalm0: 1480, hpalm1: 1480, htree0: 1150, htree1: 1150, hlamp: 430, htub0: 560, htub1: 560, hchain: 1150,
      hstall0: 1350, hstall1: 1350, hstall2: 1350, hnets: 1300, hanchor: 900, hbridge: 6800, helter: 2600 });
    for (let v = 0; v < 3; v++) SP["parasol" + v] = M(parasol(v));
    [CORAL, TEAL, YEL].forEach((c, ci) => { for (let f = 0; f < 3; f++) SP["flag" + f + ci] = M(flagpole(c, f)); });
    Object.assign(WORLD_W, { hut0: 900, hut1: 900, hut2: 900, hut3: 900, house0: 1700, house1: 1700, house2: 1700, boat0: 1500, boat1: 1600, boat2: 900,
      castle0: 760, castle1: 760, buoy: 330, lighthouse: 2300, lightlet: 900, rocks: 2000, pier: 1250, gullpost: 480, rope: 1150, rail: 1150,
      pots: 760, crates: 820, glh: 4000, carch: 5100, tallship: 4400, turtle: 1100, grass: 520, lifebuoy: 380, flagpole: 450, parasol0: 950, parasol1: 950, parasol2: 950, bucket: 620 });
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) WORLD_W["flag" + f + c] = 450;
    GULL = [0, 1].map((f) => A.bake(140, 100, (g) => gull(g, 70, 60, 1, f)));
    FOAM = A.bake(30, 30, (g) => { circ(g, 15, 15, 11); g.fillStyle = "rgba(255,255,255,.9)"; g.fill(); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 2; g.stroke(); });
    TW = A.bake(40, 40, (g) => { tw(g, 20, 20, 17); fs(g, CREAM, 3); });
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, fx, card };
})();
