// Toot Toot Rally: the beauty layer for Castle in the Clouds (js/track-sky.js), floating islands and suspension bridges.
// A golden-hour pastel sky (lilac up high, pink and peach low, a big low sun, a rainbow), puffy cloud ranges far off with
// a distant castle and two floating isles, waterfalls spilling off them. Below the road: the cloud sea, drifting. By the
// road: green island tops with earthy cliff edges, blossom trees, cloud houses, hot-air balloons, floating isles with
// waterfalls, rock spires, a rainbow arch, the castle's walls, round towers, keep and two gatehouses.
// THE BRIDGES: drawn live from the sprite pass, far to near: a hanger every 2 road pieces (a thin line from the deck up
// to the main cable), and the main cable itself is the line joining each hanger's top to the next one's, so it swoops
// down from the tower tops to mid-span and up again; string lights twinkle along it. The towers are baked pictures whose
// cable saddles sit exactly where the cable heights say. The rope bridges are the same with wooden towers and ropes that
// sway a touch. The drawbridge: lamp posts at both ends (the lamps flash red while it moves), chains to the leaf tips.
// Moving all the time: the cloud sea, waterfalls, bobbing balloons, flapping pennants, drifting clouds, golden motes,
// twinkling string lights, and a soft white-out as you drive through a cloud.
// Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.SKYWORLD = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const SOFT = "#9a6e50", CREAM = "#fffdf8", CORAL = "#f08a7a", CORALD = "#e46f61", TEAL = "#7cc9c0", YEL = "#ffe08a",
    GOLD = "#ffcf4d", GOLDD = "#f0a92c", PINK = "#ffb8c8", RED = "#e9675a", LILAC = "#b9a2ef", LILACD = "#9b82e0",
    MINT = "#9fe0bf", LOG = "#c88752", LOGD = "#a96a3e", WOODL = "#ebc690", STONE = "#f6e9da", STONED = "#e6d0bc",
    LEAF = "#6cc48a", LEAFD = "#55ad74", BLOSSOM = "#ffb3c8", BLOSSOMD = "#f592ad", ROCK = "#c4b4d8", ROCKD = "#ab99c6",
    WATER = "#6fd3e6", WATERL = "#c4f1f7", SKYB = "#8fc6f0";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 5; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(60,50,60,.14)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a puffy cloud made of circles (list of [x, y, r]), flat-ish bottom, pink shade underneath
  function puffs(g, list, fill, lw, shade) {
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
    g.fillStyle = fill; g.fill();
    if (shade) { g.save(); g.clip(); let my = 0; for (const [, y, r] of list) my = Math.max(my, y + r); g.fillStyle = shade; g.fillRect(-9999, my - (my - Math.min(...list.map((c) => c[1]))) * 0.32, 99999, 9999); g.restore(); }
    if (lw) {   // outline only the outer edge: stroke every circle, then cover the insides again
      g.save(); g.strokeStyle = O; g.lineWidth = lw * 2;
      g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.stroke(); g.restore();
      g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r - 0.5, y); g.arc(x, y, r - 0.5, 0, Math.PI * 2); } g.fillStyle = fill; g.fill();
      if (shade) { g.save(); g.clip(); let my = 0, mn = 1e9; for (const [, y, r] of list) { my = Math.max(my, y + r); mn = Math.min(mn, y); } g.fillStyle = shade; g.fillRect(-9999, my - (my - mn) * 0.32, 99999, 9999); g.restore(); }
    }
  }

  // ---------- the bridges ----------
  // the grand bridge tower: two tapered coral pillars, cream bands, lit arched windows, gold spire caps, two portals
  // (760 x 1300 for 4940 world: the cable saddles sit at x 96 and 664, y 100, where the cable is 7800 up)
  function tower() {
    return bake(760, 1300, (g) => {
      for (const [y0, y1] of [[300, 370], [650, 720]]) {
        g.beginPath(); g.moveTo(120, y0); g.lineTo(640, y0); g.lineTo(640, y1 + 24); g.quadraticCurveTo(380, y1 - 40, 120, y1 + 24); g.closePath(); fs(g, CORAL, 7);
        rr(g, 120, y0 - 8, 520, 22, 9); fs(g, CREAM, 5);
        A.star(g, 380, y0 + 34, 17, 7.5); fs(g, GOLD, 4);
      }
      for (const x of [96, 664]) {
        g.beginPath(); g.moveTo(x - 48, 1300); g.lineTo(x - 37, 150); g.lineTo(x + 37, 150); g.lineTo(x + 48, 1300); g.closePath(); fs(g, CORAL, 7);
        g.beginPath(); g.moveTo(x - 32, 1296); g.lineTo(x - 24, 160); g.lineTo(x - 11, 160); g.lineTo(x - 15, 1296); g.closePath(); g.fillStyle = "rgba(255,255,255,.22)"; g.fill();
        g.beginPath(); g.moveTo(x + 22, 1296); g.lineTo(x + 18, 160); g.lineTo(x + 34, 160); g.lineTo(x + 44, 1296); g.closePath(); g.fillStyle = "rgba(160,60,60,.14)"; g.fill();
        for (const y of [560, 960]) { rr(g, x - 50, y, 100, 26, 9); fs(g, CREAM, 5); }
        for (const y of [250, 800, 1110]) { g.beginPath(); g.moveTo(x - 13, y + 46); g.lineTo(x - 13, y + 13); g.arc(x, y + 13, 13, Math.PI, 0); g.lineTo(x + 13, y + 46); g.closePath(); fs(g, "#ffe7a8", 4.5); }
        rr(g, x - 44, 102, 88, 56, 12); fs(g, CREAM, 6);
        g.beginPath(); g.moveTo(x - 48, 110); g.quadraticCurveTo(x - 18, 74, x, 18); g.quadraticCurveTo(x + 18, 74, x + 48, 110); g.closePath(); fs(g, GOLD, 6);
        g.beginPath(); g.moveTo(x - 20, 96); g.quadraticCurveTo(x - 8, 70, x - 2, 40); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 5; g.stroke();
        circ(g, x, 16, 9); fs(g, GOLD, 4);
      }
    });
  }
  // a rope bridge's wooden tower: two log posts with little red shingle caps and lanterns, a cross log
  // (640 x 560 for 4030 world: saddles at x 52 and 588, y 84, where the rope is 3000 up)
  function rtower() {
    return bake(640, 560, (g) => {
      rr(g, 30, 132, 580, 30, 13); fs(g, LOG, 6);
      for (const x of [52, 588]) {
        rr(g, x - 22, 86, 44, 474, 11); fs(g, LOG, 6);
        rr(g, x - 13, 96, 10, 456, 5); g.fillStyle = "rgba(255,255,255,.2)"; g.fill();
        for (const y of [190, 330, 470]) { rr(g, x - 25, y, 50, 14, 6); fs(g, "#d9b27a", 4); }
        rr(g, x - 14, 96, 28, 24, 6); fs(g, "#ffe7a8", 4);
        g.beginPath(); g.moveTo(x - 38, 96); g.lineTo(x, 34); g.lineTo(x + 38, 96); g.closePath(); fs(g, RED, 5);
        circ(g, x, 32, 7); fs(g, GOLD, 3.5);
      }
    });
  }
  function anchor() {   // the block the main cable dives into at each end
    return bake(200, 170, (g) => {
      shadow(g, 100, 164, 92, 6);
      rr(g, 14, 50, 172, 116, 14); fs(g, STONE, 6);
      rr(g, 14, 50, 172, 26, [14, 14, 0, 0]); fs(g, CORAL, 5);
      circ(g, 100, 40, 20); fs(g, GOLD, 5);
    });
  }

  // ---------- the islands ----------
  function stree(v) {   // 0: a pink blossom tree, 1: a round mint tree, 2: a tall green topiary
    return bake(260, 420, (g) => {
      shadow(g, 130, 412, 80, 7);
      rr(g, 116, 270, 28, 146, 7); fs(g, LOGD, 5);
      if (v === 2) { ell(g, 130, 170, 74, 150); fs(g, LEAF, 6); ell(g, 104, 110, 20, 50, -0.2); g.fillStyle = "rgba(255,255,255,.25)"; g.fill(); return; }
      const c = v ? MINT : BLOSSOM, d = v ? "#7fcda4" : BLOSSOMD;
      puffs(g, [[130, 150, 92], [64, 210, 60], [196, 210, 60], [130, 250, 64]], c, 3, d);
      for (const [x, y] of [[96, 120], [160, 170], [118, 214], [182, 120]]) { circ(g, x, y, 9); g.fillStyle = v ? "#c8f2da" : CREAM; g.fill(); }
    });
  }
  function sflowers() {
    return bake(160, 90, (g) => {
      for (let i = 0; i < 6; i++) { const x = 22 + i * 23, h = 30 + (i % 3) * 13; g.beginPath(); g.moveTo(x, 86); g.quadraticCurveTo(x + 4, 86 - h / 2, x, 86 - h); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8fcf7a"; g.lineWidth = 3; g.stroke(); circ(g, x, 86 - h, 9); fs(g, [LILAC, YEL, PINK, CREAM][i % 4], 3.5); }
    });
  }
  function cpuff() {   // a cloud puff resting on the island's edge
    return bake(360, 190, (g) => { puffs(g, [[90, 120, 60], [170, 92, 80], [260, 116, 66], [320, 140, 38], [40, 148, 36]], CREAM, 3, "#f8dfe2"); });
  }
  function chouse(v) {   // a little round cloud house: pastel walls, a dome roof, round windows, sitting on a cloud
    const wall = v ? "#ffd2dc" : "#d8f3e6", roof = v ? LILAC : CORAL;
    return bake(440, 420, (g) => {
      rr(g, 280, 70, 40, 90, 6); fs(g, STONED, 5);   // the chimney
      rr(g, 100, 170, 240, 190, 50); fs(g, wall, 7);
      g.beginPath(); g.moveTo(84, 196); g.quadraticCurveTo(90, 60, 220, 56); g.quadraticCurveTo(350, 60, 356, 196); g.closePath(); fs(g, roof, 7);
      g.beginPath(); g.moveTo(120, 170); g.quadraticCurveTo(140, 96, 210, 82); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 8; g.stroke();
      circ(g, 220, 48, 13); fs(g, GOLD, 4);
      for (const x of [150, 290]) { circ(g, x, 250, 26); fs(g, "#ffe7a8", 5); g.beginPath(); g.moveTo(x - 26, 250); g.lineTo(x + 26, 250); g.moveTo(x, 224); g.lineTo(x, 276); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); }
      g.beginPath(); g.moveTo(196, 362); g.lineTo(196, 300); g.quadraticCurveTo(220, 270, 244, 300); g.lineTo(244, 362); g.closePath(); fs(g, TEAL, 5);
      puffs(g, [[60, 370, 46], [140, 384, 54], [230, 392, 52], [320, 384, 56], [392, 368, 42]], CREAM, 3, "#f8dfe2");
    });
  }
  function spire() {   // a tall sandstone rock spire with a grassy top and a little blossom tree
    return bake(360, 1000, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(20, 1000); g.lineTo(60, 640); g.lineTo(40, 420); g.lineTo(90, 200); g.lineTo(120, 120); g.lineTo(250, 110); g.lineTo(290, 260); g.lineTo(320, 520); g.lineTo(300, 760); g.lineTo(344, 1000); g.closePath(); };
      shape(); g.fillStyle = ROCK; g.fill(); g.save(); g.clip();
      g.beginPath(); g.moveTo(230, 120); g.lineTo(290, 260); g.lineTo(320, 520); g.lineTo(300, 760); g.lineTo(344, 1000); g.lineTo(220, 1000); g.lineTo(240, 700); g.lineTo(220, 400); g.closePath(); g.fillStyle = ROCKD; g.fill();
      for (const [x, y, r] of [[120, 300, 22], [90, 520, 18], [150, 760, 26], [200, 420, 14]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,255,255,.2)"; g.fill(); }
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(100, 150); g.quadraticCurveTo(180, 70, 266, 140); g.quadraticCurveTo(180, 176, 100, 150); g.closePath(); fs(g, "#8fdc7a", 5);
      rr(g, 176, 50, 16, 64, 5); fs(g, LOGD, 4);
      puffs(g, [[184, 46, 34], [160, 60, 24], [208, 60, 24]], BLOSSOM, 2.5, BLOSSOMD);
      puffs(g, [[30, 560, 40], [90, 590, 46], [20, 610, 30]], CREAM, 2.5, "#f8dfe2");   // a wisp of cloud round its waist
    });
  }
  // a floating isle: a grassy top with trees or a cloud house, a rocky underside, a waterfall spilling off into a cloud
  function fisle(v, f) {
    return bake(600, 780, (g) => {
      const rock = () => { g.beginPath(); g.moveTo(26, 160); g.quadraticCurveTo(30, 300, 130, 340); g.quadraticCurveTo(170, 440, 260, 450); g.quadraticCurveTo(300, 500, 340, 446); g.quadraticCurveTo(450, 420, 470, 330); g.quadraticCurveTo(570, 290, 574, 160); g.closePath(); };
      rock(); g.fillStyle = ROCK; g.fill(); g.save(); g.clip();
      ell(g, 360, 330, 150, 80); g.fillStyle = ROCKD; g.fill();
      for (const [x, y, r] of [[150, 230, 26], [300, 300, 20], [430, 250, 24], [250, 380, 16]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,255,255,.22)"; g.fill(); }
      g.restore(); rock(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the waterfall, from a notch near the right edge, all the way down into a cloud
      const wx = v ? 160 : 430;
      g.beginPath(); g.moveTo(wx - 22, 168); g.quadraticCurveTo(wx - 34, 450, wx - 26, 720); g.lineTo(wx + 26, 720); g.quadraticCurveTo(wx + 34, 450, wx + 22, 168); g.closePath(); fs(g, WATER, 5);
      g.save(); g.clip();
      for (let k = 0; k < 12; k++) { const y = 160 + ((k * 52 + f * 18) % 580), x = wx - 20 + (k * 13) % 34; rr(g, x, y, 7, 34 + (k % 3) * 12, 4); g.fillStyle = k % 2 ? CREAM : WATERL; g.fill(); }
      g.restore();
      puffs(g, [[wx - 60, 730, 34], [wx, 716, 46], [wx + 60, 734, 34]], CREAM, 2.5, "#f8dfe2");
      // the grassy top
      ell(g, 300, 160, 280, 44); fs(g, "#8fdc7a", 7);
      ell(g, 240, 146, 140, 16); g.fillStyle = "rgba(255,255,255,.25)"; g.fill();
      if (v) {
        rr(g, 380, 60, 140, 92, 36); fs(g, "#ffd2dc", 5);
        g.beginPath(); g.moveTo(370, 80); g.quadraticCurveTo(376, 10, 450, 8); g.quadraticCurveTo(524, 10, 530, 80); g.closePath(); fs(g, LILAC, 5);
        circ(g, 450, 108, 16); fs(g, "#ffe7a8", 4);
        rr(g, 232, 60, 16, 84, 5); fs(g, LOGD, 4); puffs(g, [[240, 50, 44], [210, 70, 30], [272, 70, 30]], MINT, 3, "#7fcda4");
      } else {
        for (const [x, s, c] of [[140, 1, BLOSSOM], [230, 0.8, MINT], [330, 0.9, BLOSSOM]]) { rr(g, x - 8, 150 - 80 * s, 16, 80 * s, 5); fs(g, LOGD, 4); puffs(g, [[x, 150 - 90 * s, 44 * s], [x - 30 * s, 150 - 70 * s, 30 * s], [x + 30 * s, 150 - 70 * s, 30 * s]], c, 3, c === MINT ? "#7fcda4" : BLOSSOMD); }
      }
    });
  }
  function balloon(v) {   // a hot-air balloon: colour panels, a band, ropes, a wicker basket
    const cols = [[CORAL, YEL], [TEAL, CREAM], [LILAC, PINK]][v];
    return bake(300, 440, (g) => {
      const env = () => { g.beginPath(); g.moveTo(104, 300); g.bezierCurveTo(10, 220, 10, 20, 150, 16); g.bezierCurveTo(290, 20, 290, 220, 196, 300); g.closePath(); };
      env(); g.fillStyle = cols[0]; g.fill(); g.save(); g.clip();
      for (let k = -2; k <= 2; k += 2) { g.beginPath(); g.moveTo(150 + k * 30, 0); g.quadraticCurveTo(150 + k * 62, 150, 150 + k * 22, 310); g.lineTo(150 + (k + 1) * 22, 310); g.quadraticCurveTo(150 + (k + 1) * 62, 150, 150 + (k + 1) * 30, 0); g.closePath(); g.fillStyle = cols[1]; g.fill(); }
      g.fillStyle = "rgba(255,255,255,.22)"; ell(g, 100, 100, 26, 60, 0.2); g.fill();
      g.restore(); env(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 98, 286, 104, 20, 8); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(108, 306); g.lineTo(122, 370); g.moveTo(192, 306); g.lineTo(178, 370); g.moveTo(150, 306); g.lineTo(150, 370); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      rr(g, 112, 366, 76, 60, 10); fs(g, WOODL, 5);
      g.beginPath(); g.moveTo(116, 390); g.lineTo(184, 390); g.moveTo(116, 408); g.lineTo(184, 408); g.strokeStyle = LOGD; g.lineWidth = 3; g.stroke();
    });
  }
  function rainbow() {   // a rainbow arching over the road, its feet in two clouds
    return bake(1000, 540, (g) => {
      const cols = ["#ff8a8a", "#ffb36b", "#ffe08a", "#8fdc9a", SKYB, LILAC], R0 = 470, bw = 24;
      for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(500, 520, R0 - k * bw, Math.PI, 0); g.arc(500, 520, R0 - (k + 1) * bw, 0, Math.PI, true); g.closePath(); g.fillStyle = cols[k]; g.fill(); }
      g.beginPath(); g.arc(500, 520, R0, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.arc(500, 520, R0 - 6 * bw, Math.PI, 0); g.stroke();
      for (const x of [74, 926]) puffs(g, [[x - 50, 500, 40], [x, 482, 56], [x + 50, 500, 40]], CREAM, 3, "#f8dfe2");
    });
  }
  function pwall() {   // the bank of cloud you dive into
    return bake(1000, 420, (g) => {
      const L = []; for (let k = 0; k < 11; k++) L.push([50 + k * 90, 300 - Math.sin(k * 1.3) * 60 - (k % 2) * 30, 90 + (k % 3) * 24]);
      L.push([500, 160, 130], [300, 200, 110], [700, 190, 120], [120, 360, 80], [880, 360, 80]);
      puffs(g, L, CREAM, 4, "#f8dfe2");
    });
  }
  function hpar() {   // the hump bridge's stone parapet
    return bake(300, 130, (g) => {
      rr(g, 8, 40, 284, 86, 26); fs(g, STONE, 6);
      for (const x of [80, 150, 220]) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x, 122); g.strokeStyle = STONED; g.lineWidth = 4; g.stroke(); }
      rr(g, 0, 30, 300, 22, 10); fs(g, "#efdcc6", 5);
    });
  }
  function ppole() {   // a pennant pole (the flag is drawn live)
    return bake(60, 480, (g) => { shadow(g, 30, 474, 22, 4); rr(g, 22, 30, 16, 446, 6); fs(g, STONED, 4); circ(g, 30, 24, 12); fs(g, GOLD, 4); });
  }

  // ---------- the castle ----------
  function ctower(f) {   // a round tower with a pointed roof and a pennant (three frames)
    return bake(300, 780, (g) => {
      shadow(g, 150, 770, 130, 8);
      rr(g, 44, 230, 212, 544, 18); fs(g, STONE, 7);
      rr(g, 190, 240, 50, 524, 12); g.fillStyle = "rgba(160,110,90,.12)"; g.fill();
      for (const y of [340, 500, 640]) { g.beginPath(); g.moveTo(138, y + 50); g.lineTo(138, y + 16); g.arc(150, y + 16, 12, Math.PI, 0); g.lineTo(162, y + 50); g.closePath(); fs(g, "#ffe7a8", 4); }
      for (let x = 44; x < 256; x += 42) { rr(g, x, 214, 30, 30, 4); fs(g, STONE, 5); }
      g.beginPath(); g.moveTo(24, 236); g.lineTo(150, 54); g.lineTo(276, 236); g.closePath(); fs(g, LILAC, 7);
      g.beginPath(); g.moveTo(70, 226); g.lineTo(150, 88); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(150, 60); g.lineTo(150, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      const sw = [0, 8, -6][f];
      g.beginPath(); g.moveTo(152, 8); g.quadraticCurveTo(190, 10 + sw, 232, 22 + sw); g.lineTo(200, 30 + sw * 0.5); g.lineTo(230, 40 + sw); g.quadraticCurveTo(190, 36, 152, 42); g.closePath(); fs(g, CORAL, 4);
    });
  }
  function cwall() {   // a run of crenellated castle wall
    return bake(520, 300, (g) => {
      shadow(g, 260, 294, 250, 6);
      rr(g, 6, 90, 508, 206, 8); fs(g, STONE, 7);
      for (let x = 6; x < 514; x += 64) { rr(g, x, 56, 40, 44, 5); fs(g, STONE, 6); }
      g.strokeStyle = STONED; g.lineWidth = 4;
      for (let y = 140; y < 290; y += 50) { g.beginPath(); g.moveTo(14, y); g.lineTo(506, y); g.stroke(); for (let x = (y / 50) % 2 ? 40 : 90; x < 506; x += 110) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 50 > 290 ? 290 : y + 50); g.stroke(); } }
      rr(g, 220, 110, 80, 120, [12, 12, 0, 0]); fs(g, CORAL, 5); A.star(g, 260, 156, 16, 7); fs(g, GOLD, 3.5);
    });
  }
  function keep() {   // the great keep: a tall middle tower, two side towers, lit windows, pennants
    return bake(1000, 960, (g) => {
      shadow(g, 500, 948, 470, 10);
      const tw = (x, y, w, roof, flag) => {
        rr(g, x - w / 2, y, w, 950 - y, 14); fs(g, STONE, 7);
        for (let k = 0; k < 4; k++) { const yy = y + 80 + k * 150; if (yy > 860) break; g.beginPath(); g.moveTo(x - 12, yy + 44); g.lineTo(x - 12, yy + 14); g.arc(x, yy + 14, 12, Math.PI, 0); g.lineTo(x + 12, yy + 44); g.closePath(); fs(g, "#ffe7a8", 4); }
        g.beginPath(); g.moveTo(x - w / 2 - 20, y + 10); g.lineTo(x, y - w * 0.9); g.lineTo(x + w / 2 + 20, y + 10); g.closePath(); fs(g, roof, 7);
        g.beginPath(); g.moveTo(x, y - w * 0.9); g.lineTo(x, y - w * 0.9 - 50); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(x + 2, y - w * 0.9 - 50); g.lineTo(x + 56, y - w * 0.9 - 38); g.lineTo(x + 2, y - w * 0.9 - 24); g.closePath(); fs(g, flag, 4);
      };
      rr(g, 150, 520, 700, 430, 10); fs(g, STONE, 7);
      for (let x = 150; x < 850; x += 56) { rr(g, x, 494, 34, 36, 4); fs(g, STONE, 5); }
      g.beginPath(); g.moveTo(440, 950); g.lineTo(440, 760); g.quadraticCurveTo(500, 690, 560, 760); g.lineTo(560, 950); g.closePath(); fs(g, CORALD, 6);
      tw(190, 400, 130, CORAL, TEAL); tw(810, 400, 130, CORAL, YEL); tw(340, 300, 110, LILAC, PINK); tw(660, 300, 110, LILAC, PINK); tw(500, 190, 170, CORAL, GOLD);
    });
  }
  // the gatehouse you drive through: two turrets, a crenellated block over a big arch, the portcullis up, a banner
  // (880 x 1000 for 5720 world: the arch's opening is x 180 to 700, 1.3 road half-widths either side)
  function gate() {
    return bake(880, 1000, (g) => {
      g.beginPath(); g.rect(150, 240, 580, 760); g.moveTo(180, 1000); g.lineTo(180, 800); g.arc(440, 800, 260, Math.PI, 0); g.lineTo(700, 1000); g.closePath();
      g.fillStyle = STONE; g.fill("evenodd"); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.save(); g.beginPath(); g.moveTo(180, 1000); g.lineTo(180, 800); g.arc(440, 800, 260, Math.PI, 0); g.lineTo(700, 1000); g.closePath(); g.clip();
      g.strokeStyle = "#8a7a8a"; g.lineWidth = 12; g.beginPath();
      for (let x = 200; x < 700; x += 52) { g.moveTo(x, 520); g.lineTo(x, 612); } g.moveTo(180, 580); g.lineTo(700, 580); g.stroke();
      g.fillStyle = "#8a7a8a"; for (let x = 200; x < 700; x += 52) { g.beginPath(); g.moveTo(x - 9, 610); g.lineTo(x, 634); g.lineTo(x + 9, 610); g.closePath(); g.fill(); }
      g.restore();
      g.beginPath(); g.arc(440, 800, 260, Math.PI, 0); g.arc(440, 800, 226, 0, Math.PI, true); g.closePath(); fs(g, STONED, 5);
      for (let x = 150; x < 730; x += 58) { rr(g, x, 206, 36, 44, 5); fs(g, STONE, 6); }
      g.beginPath(); g.moveTo(370, 280); g.lineTo(510, 280); g.lineTo(510, 420); g.lineTo(440, 450); g.lineTo(370, 420); g.closePath(); fs(g, CORAL, 6);
      A.star(g, 440, 350, 34, 15); fs(g, GOLD, 4.5);
      for (const x of [90, 790]) {
        rr(g, x - 86, 220, 172, 780, 16); fs(g, STONE, 7);
        rr(g, x + 30, 230, 46, 760, 12); g.fillStyle = "rgba(160,110,90,.12)"; g.fill();
        for (const y of [330, 520, 720]) { rr(g, x - 10, y, 20, 64, 9); fs(g, "#ffe7a8", 4); }
        g.beginPath(); g.moveTo(x - 106, 232); g.lineTo(x, 30); g.lineTo(x + 106, 232); g.closePath(); fs(g, CORAL, 7);
        g.beginPath(); g.moveTo(x - 50, 220); g.lineTo(x, 70); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 9; g.stroke();
        circ(g, x, 28, 13); fs(g, GOLD, 4.5);
      }
    });
  }
  function dpost() {   // a drawbridge post: stone, a coral cap, the lamp housing (the lamp itself is drawn live)
    return bake(120, 430, (g) => {
      shadow(g, 60, 424, 50, 5);
      rr(g, 22, 96, 76, 330, 12); fs(g, STONE, 6);
      rr(g, 14, 86, 92, 26, 9); fs(g, CORAL, 5);
      rr(g, 30, 22, 60, 66, 14); fs(g, "#6d6a7a", 5);
      circ(g, 60, 112, 9); fs(g, "#8a8f9c", 3.5);
    });
  }
  function signBoard(top, bottom, w, h, icon) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 8, w * 0.42, 7);
      rr(g, w * 0.18 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, STONED, 5); rr(g, w * 0.82 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, STONED, 5);
      rr(g, 16, 40, w - 32, h * 0.46, 18); fs(g, CREAM, 7);
      words(g, top, w / 2, 40 + h * 0.15, w - 70, h * 0.12); words(g, bottom, w / 2, 40 + h * 0.32, w - 90, h * 0.13, CORALD);
      if (icon) icon(g);
    });
  }

  // ---------- the far view: a golden-hour sky over puffy cloud ranges ----------
  let sky = null, now = 0, TR = null, WW = {};
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#8d8ae8"); gr.addColorStop(0.35, "#bfa0ee"); gr.addColorStop(0.68, "#ffb4c4"); gr.addColorStop(0.9, "#ffd6b4"); gr.addColorStop(1, "#ffe6cc");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // puffy tops: the lowest point of a row of circles (they wrap, so the tiles join)
    const bumps = (list) => (x) => {
      let best = h + 9;
      for (const [cx, r, cy] of list) {
        const dx = Math.abs(mod(x - cx * w + w / 2, w) - w / 2), R = r * h;
        if (dx < R) best = Math.min(best, cy * h - Math.sqrt(R * R - dx * dx));
      }
      return best;
    };
    const layer = (top, fill, line, extra, after) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      if (after) after(c);   // things standing on the clouds (drawn first: the cloud's edge tucks over their feet)
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 3) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -3; x <= w + 3; x += 3) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    seed = 41;
    const farL = []; for (let k = 0; k < 16; k++) farL.push([k / 16 + rnd() * 0.02, 0.18 + rnd() * 0.22 + (k % 4 === 1 ? 0.2 : 0), 0.92]);
    const farTop = bumps(farL);
    const far = layer(farTop, "#ffd2e0", "rgba(122,78,50,.25)", (c) => {
      c.fillStyle = "rgba(185,150,230,.35)"; c.fillRect(0, h * 0.74, w, h);   // lilac shade low down
    }, (c) => {
      // a far-off castle on the tallest cloud
      const cx = w * 0.33, by = farTop(cx) + h * 0.07;
      c.fillStyle = "#cdb6ee";
      for (const [dx, tw, th] of [[-0.05, 0.016, 0.3], [0, 0.026, 0.44], [0.05, 0.016, 0.3], [-0.025, 0.012, 0.22], [0.025, 0.012, 0.22]]) {
        const x = cx + dx * w, ww = tw * w, top = by - th * h;
        c.fillRect(x - ww / 2, top, ww, by - top + 4);
        c.beginPath(); c.moveTo(x - ww * 0.75, top + 1); c.lineTo(x, top - ww * 1.6); c.lineTo(x + ww * 0.75, top + 1); c.closePath(); c.fill();
      }
      c.fillRect(cx - 0.06 * w, by - 0.12 * h, 0.12 * w, 0.14 * h);
    });
    const midL = []; for (let k = 0; k < 22; k++) midL.push([k / 22 + rnd() * 0.015, 0.1 + rnd() * 0.12, 0.98]);
    const midTop = bumps(midL);
    const mid = layer(midTop, "#fff0ef", "rgba(122,78,50,.4)", (c) => { c.fillStyle = "#f9dde2"; c.fillRect(0, h * 0.86, w, h); });
    const nearL = []; for (let k = 0; k < 30; k++) nearL.push([k / 30 + rnd() * 0.01, 0.05 + rnd() * 0.05, 1.02]);
    const nearTop = bumps(nearL);
    const near = layer(nearTop, CLOUD[0], "rgba(122,78,50,.5)", null);
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,226,220,0)"); gr.addColorStop(0.35, "rgba(255,226,220,.5)"); gr.addColorStop(1, "rgba(255,226,220,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1) - h * 0.5, h), crop(mid, span(midTop, -1), h), crop(near, span(nearTop, -1), h)];
    const rbW = W * 0.9, rb = A.bake(Math.round(rbW * DPR), Math.round(rbW * 0.5 * DPR), (c) => {
      c.scale(DPR, DPR); const R0 = rbW * 0.48, bw = rbW * 0.022, cols = ["#ff9a9a", "#ffc07a", "#ffe69a", "#9fe0a8", "#9fd0f4", "#c4b0f2"];
      for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(rbW / 2, rbW * 0.5, R0 - k * bw, Math.PI, 0); c.arc(rbW / 2, rbW * 0.5, R0 - (k + 1) * bw, 0, Math.PI, true); c.closePath(); c.fillStyle = cols[k]; c.fill(); }
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, rb, rbW, skyRows: horizon - h + 2 + span(farTop, 1) + 24,
      sun: SC.sunArt(H * 0.55 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  let SPR = null;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const hy = horizon - sky.h + 2;
    // the big low sun and the rainbow, far away
    const sr = H * 0.275, sunX = mod(W * 0.7 - skyX * 0.04, W * 1.8) - W * 0.4;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.62 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    const rbX = mod(W * 0.05 - skyX * 0.06, W * 2.4) - W * 0.7;
    g.globalAlpha = 0.5; g.drawImage(sky.rb, px(rbX, DPR), px(hy + sky.h * 0.6 - sky.rbW * 0.5, DPR), sky.rbW, sky.rbW * 0.5); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {   // high clouds
      const cl = sky.clouds[i % 2], cw = cl.w, x = mod(i * W * 0.61 + 40 - skyX * 0.05 + t * 3, W + cw * 2) - cw;
      g.globalAlpha = 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.05 + i * 0.1), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
      if (li === 0 && SPR) for (let i = 0; i < 2; i++) {   // two floating isles far off, their waterfalls running
        const m = SPR["fisle" + i + "_" + mod(Math.floor(t * 8 + i), 3)], iw = H * (0.16 + i * 0.05), x = mod(W * (0.2 + i * 0.75) - skyX * 0.14, W * 1.6) - W * 0.3;
        const y = hy + sky.h * (0.1 - i * 0.18) + Math.sin(t * 0.7 + i * 2) * H * 0.006, im = A.pick(m, iw * DPR);
        g.drawImage(im, px(x - iw / 2, DPR), px(y - iw * 1.3, DPR), iw, iw * 1.3);
      }
      if (li === 1) for (let i = 0; i < 3; i++) {   // clouds drifting low over the cloud ranges
        const cl = sky.clouds[2 + (i % 2)], cw = cl.w, x = mod(i * W * 0.47 + 120 - skyX * 0.25 + t * (5 + i * 2), W + cw * 2) - cw;
        g.globalAlpha = 0.85; g.drawImage(cl.img, px(x, DPR), px(hy + sky.h * (0.62 + i * 0.07) - cl.img.height / DPR * 0.5, DPR), cl.img.width / DPR, cl.img.height / DPR); g.globalAlpha = 1;
      }
    });
    g.fillStyle = CLOUD[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const CLOUD = ["#fff0ec", "#fdeae8"], CLOUDL = "#fffaf6", GRASS = ["#8fdc7a", "#84d06f"], CLIFF = "#d39066", CLIFFD = "#b8744e",
    COBBLE = ["#efe1cf", "#e7d6c2"], ROAD = ["#d8ccd6", "#cfc2cc"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#6cc05a", PAINT = "#fffaf3",
    DECK = ["#dccfd4", "#d3c5cb"], WALK = ["#f6e7da", "#efdccd"], GIRD = "#e46f61", PLANK = ["#dcaa70", "#d19e64"], BEAM = "#a9784e",
    STREAM = ["#7fd8ea", "#72cfe3"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    g.fillStyle = CLOUD[mod(Math.floor(i / 4 + now * 1.3), 2)]; g.fillRect(0, y2, W, y1 - y2);
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "grand") {   // the grand bridge: pavers, a cream walkway, coral girders, nothing but cloud below
      pair(g, x1, y1, w1, x2, y2, w2, 1.5, 1.6, GIRD);
      pair(g, x1, y1, w1, x2, y2, w2, 1.6, 1.6 + o, SOFT);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.5, WALK[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.06, GIRD);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, DECK[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "rope" || z === "draw") {   // planks, a plank walkway each side, a dark beam at the edge
      pair(g, x1, y1, w1, x2, y2, w2, 1.36, 1.44, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.44, 1.44 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.36, PLANK[(i + 1) % 2]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1 * 1.36, y1, x1 + w1 * 1.36, y1, x1 + w1 * 1.36, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1 * 1.36, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      if (z === "draw" && (i - TR.stretch.draw === 17 || i - TR.stretch.draw === 18)) poly(g, x1 - w1 * 1.36, y1, x1 + w1 * 1.36, y1, x2 + w2 * 1.36, y2, x2 - w2 * 1.36, y2, i - TR.stretch.draw === 17 ? CORAL : GOLD);   // the leaves' tips
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      return;
    }
    // an island: grass out to its edge, an earthy cliff lip, a cloud puff fringe, then the cloud sea
    const k5 = Math.floor(i / 5) % 2, eL = s.edgeL, eR = s.edgeR;
    if (z === "hump") {   // the stream running under the hump bridge, right across the island
      const k = i - TR.stretch.hump;
      if (k >= 5 && k < 15) { g.fillStyle = STREAM[mod(Math.floor(i / 2 + now * 4), 2)]; g.fillRect(0, y2, W, y1 - y2); }
    }
    for (const [side, e] of [[-1, eL], [1, eR]]) {
      if (z === "hump" && i - TR.stretch.hump >= 5 && i - TR.stretch.hump < 15) break;
      band(g, x1, y1, w1, x2, y2, w2, side, e + 0.2, e + 0.42, CLOUDL);
      band(g, x1, y1, w1, x2, y2, w2, side, e, e + 0.22, CLIFF);
      band(g, x1, y1, w1, x2, y2, w2, side, 1.18, e, GRASS[k5]);
      if (z === "castle") band(g, x1, y1, w1, x2, y2, w2, side, 1.18, Math.min(e, 2.35), COBBLE[Math.floor(i / 2) % 2]);
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "castle" ? COBBLE[1] : VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : z === "castle" || z === "hump" ? COBBLE[Math.floor(i / 2) % 2] : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the rainbow boost pads: a bright pad with rainbow chevrons lighting up one after another, running forwards
  const PADC = ["#ff8a8a", "#ffb36b", "#ffe08a", "#8fdc9a"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#b9a2ef");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      const pts = [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]];
      pts.forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the bridges' cables and hangers (drawn from the sprite pass, far to near) ----------
  const CABLE = "#e9675a", HANGC = "#c95a50", ROPEC = "#d9b27a", CHAIN = "#8a8f9c";
  let cT = -1; const prev = []; let dPrev = null, VK = 0, DPRn = 1, GLOW = null, BULB = null;
  function frameStart(g, t) {
    if (t === cT) return;
    cT = t; prev.length = 0; dPrev = null;
    const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn, hz = Math.round(chh * 0.42);
    VK = (chh - hz) / (1300 * cw / 2);   // screen pixels up per world unit, per road half-width pixel
  }
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;   // far off: one hanger in three is plenty
    if (sp.tower) draw(SP[sp.kind], sx, sy, ww, clip);
    const vk = VK * rw, wob = B.rope && !sp.tower && !sp.anchor ? Math.sin(t * 1.7 + sp.n * 0.3) * 60 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    if (!sp.tower && !sp.anchor && rw > 2.5) {   // the hangers
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = B.rope ? ROPEC : HANGC; g.lineWidth = Math.max(0.7, rw * (B.rope ? 0.018 : 0.02)); g.stroke();
    }
    if (P) {
      const lw = Math.max(1.1, (rw + P.rw) / 2 * (B.rope ? 0.04 : 0.065));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = lw + Math.max(1, lw * 0.6); g.stroke();
      g.strokeStyle = B.rope ? ROPEC : CABLE; g.lineWidth = lw; g.stroke();
      if (!sp.tower && !P.tower) {   // the handrail
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = B.rope ? ROPEC : CREAM; g.lineWidth = Math.max(0.8, rw * 0.025); g.stroke();
      }
    }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.anchor, x, sy, rw * 520 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 4 === 1 && rw > 3) {   // string lights along the cable
      const r = Math.max(1.4, rw * 0.05), tw = 0.6 + 0.4 * Math.sin(t * 3 + sp.n * 0.9);
      for (const x of [xl, xr]) {
        g.globalAlpha = 0.5 * tw; g.drawImage(GLOW, x - r * 3, yT - r * 3, r * 6, r * 6); g.globalAlpha = 1;
        g.drawImage(BULB[(sp.n >> 2) % 3], x - r, yT - r, r * 2, r * 2);
      }
    }
    if (sp.tower) {   // pennants on the tower tops
      const im = SP[sp.kind][0], h = ww * im.height / im.width;
      for (const ix of B.rope ? [52, 588] : [96, 664]) pennant(g, sx + (ix / im.width - 0.5) * ww, sy - h * (1 - (B.rope ? 30 : 8) / im.height), rw * (B.rope ? 0.22 : 0.3), t, ix + sp.b, B.rope ? TEAL : CORAL);
    }
    if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }
  // a little flapping pennant on a pole whose top is at (x, y); s is its length
  function pennant(g, x, y, s, t, ph, col) {
    if (s < 3) return;
    const lw = Math.max(1, s * 0.06), w1 = Math.sin(t * 6 + ph) * s * 0.12, w2 = Math.sin(t * 6 + ph + 1.4) * s * 0.16;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.7); g.strokeStyle = O; g.lineWidth = lw * 1.4; g.stroke();
    g.beginPath(); g.moveTo(x, y - s * 0.7); g.quadraticCurveTo(x + s * 0.5, y - s * 0.72 + w1, x + s, y - s * 0.62 + w2); g.lineTo(x + s * 0.72, y - s * 0.52 + w1); g.lineTo(x + s * 0.95, y - s * 0.4 + w2); g.quadraticCurveTo(x + s * 0.5, y - s * 0.44 + w1, x, y - s * 0.42); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // the drawbridge: posts with lamps at both ends, chains to the leaf tips
  function drawbridge(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const rw = ww * 1300 / WW[sp.kind], DB = TR.drawbridge;
    if (sp.kind === "dtip") {
      const tip = { xl: sx - rw * 1.2, xr: sx + rw * 1.2, y: sy - 60 * VK * rw, rw };
      if (dPrev) chains(g, dPrev, tip);
      dPrev = tip; return;
    }
    const pw = rw * 380 / 1300, ph = pw * 430 / 120, top = sy - ph * (1 - 112 / 430), lampY = sy - ph * (1 - 55 / 430);
    const pts = { xl: sx - rw * 1.5, xr: sx + rw * 1.5, y: top, rw };
    if (sp.end === 0 && dPrev) chains(g, pts, dPrev);
    for (const x of [pts.xl, pts.xr]) {
      draw(SP.dpost, x, sy, pw, clip);
      if (lampY > clip) continue;
      const on = DB.warn && Math.sin(t * 12 + (x > sx ? Math.PI : 0)) > 0, r = pw * 0.24;
      if (on) { g.globalAlpha = 0.8; g.drawImage(RGLOW, x - r * 4, lampY - r * 4, r * 8, r * 8); g.globalAlpha = 1; }
      g.fillStyle = on ? "#ff5a4a" : DB.warn ? "#7a3a3a" : "#ffe39a"; g.beginPath(); g.arc(x, lampY, r, 0, Math.PI * 2); g.fill();
    }
    if (sp.end === 1) dPrev = pts;
  }
  function chains(g, a, b) {
    const lw = Math.max(1, Math.min(a.rw, b.rw) * 0.022);
    g.beginPath(); g.moveTo(a.xl, a.y); g.lineTo(b.xl, b.y); g.moveTo(a.xr, a.y); g.lineTo(b.xr, b.y);
    g.strokeStyle = O; g.lineWidth = lw * 1.8; g.stroke();
    g.setLineDash([lw * 1.6, lw * 1.1]); g.strokeStyle = CHAIN; g.lineWidth = lw; g.stroke(); g.setLineDash([]);
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  let RGLOW = null;
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR; frameStart(g, t);
    if (k === "hang" || k === "anchor" || k === "tower" || k === "rtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "dpost" || k === "dtip") { drawbridge(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (sp.lift != null) {   // floating things: isles and balloons, bobbing gently
      const up = (sp.lift + Math.sin(t * 0.9 + sp.ph) * 120) * VK * ww * 1300 / WW[k];
      const m = k === "fisle0" || k === "fisle1" ? SP[k + "_" + mod(Math.floor(t * 8 + sp.ph), 3)] : SP[k];
      if (ww < 1.5) return true;
      draw(m, sx, sy - up, ww, clip);
      return true;
    }
    if (k === "ctower") { draw(SP["ctower_" + mod(Math.floor(t * 5 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "pennant") {
      draw(SP.ppole, sx, sy, ww * 60 / 520, clip);
      const h = ww * 60 / 520 * 480 / 60;
      if (sy - h < clip) pennant(g, sx, sy - h * 0.94, ww * 0.55, t, sp.ph, [CORAL, TEAL, YEL, LILAC][Math.floor(sp.ph * 3) % 4]);
      return true;
    }
    if (k === "rainbow") { g.globalAlpha = 0.92; draw(SP.rainbow, sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    return false;
  }
  function obstacle() { /* the drawbridge is part of the road: nothing on it to draw */ }

  // ---------- atmosphere over the view ----------
  let fxSeed = 13; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = [], wisps = [];
  let last = 0, fog = 0, TWINK = null, SOFTB = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player();
    let inPuff = false;
    if (me && TR) inPuff = TR.at(me.z - 840).zone === "puff";
    if (o.live) {
      fog = clamp(fog + (inPuff ? dt * 3.2 : -dt * 2.4), 0, 1);
      // golden motes drifting on the breeze
      while (motes.length < 16) motes.push({ x: rand() * W, y: rand() * H * 0.8, vy: -(6 + rand() * 10), ph: rand() * 6, s: H * (0.008 + rand() * 0.008) });
      for (const p of motes) { p.ph += dt * 1.3; p.x += (Math.sin(p.ph) * 12 - o.curve * o.speed * 70) * dt; p.y += p.vy * dt; if (p.y < -10 || p.x < -20 || p.x > W + 20) { p.y = H * (0.3 + rand() * 0.6); p.x = rand() * W; } }
      // in a cloud: wisps rush past from the middle of the view outwards
      if (fog > 0.05 && wisps.length < 9 && rand() < dt * 14) { const a = rand() * Math.PI * 2; wisps.push({ a, d: 0.05, v: 0.9 + rand() * 0.8, s: 0.2 + rand() * 0.2 }); }
      for (let i = wisps.length - 1; i >= 0; i--) { const w = wisps[i]; w.d += w.v * dt * (0.6 + w.d * 2.5) * (0.4 + o.speed); if (w.d > 1.4) wisps.splice(i, 1); }
    }
    for (const p of motes) { g.globalAlpha = 0.5 + 0.4 * Math.sin(p.ph * 2); g.drawImage(TWINK, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
    if (fog > 0.01) {   // the soft white-out
      g.fillStyle = `rgba(255,247,246,${(0.78 * fog).toFixed(3)})`; g.fillRect(0, 0, W, H);
      for (const w of wisps) {
        const s = W * w.s * (0.5 + w.d * 2), x = W / 2 + Math.cos(w.a) * w.d * W * 0.6, y = H * 0.45 + Math.sin(w.a) * w.d * H * 0.6;
        g.globalAlpha = fog * Math.min(1, (1.4 - w.d) * 2) * 0.9; g.drawImage(SOFTB, x - s / 2, y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#9a90ea"); gr.addColorStop(0.6, "#ffb4c4"); gr.addColorStop(1, "#ffe0c4"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round"; g.lineCap = "round";
      circ(g, w * 0.78, h * 0.36, h * 0.13); g.fillStyle = "#ffd86a"; g.fill();
      g.fillStyle = CLOUD[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      for (let k = 0; k < 9; k++) { circ(g, w * (k / 8), h * 0.5, h * (0.05 + (k % 3) * 0.02)); g.fill(); }
      // the deck in perspective and a tower with its cables
      g.fillStyle = WALK[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 1.02, h); g.lineTo(-w * 0.02, h); g.fill();
      g.fillStyle = DECK[0]; g.beginPath(); g.moveTo(w * 0.47, h * 0.5); g.lineTo(w * 0.53, h * 0.5); g.lineTo(w * 0.82, h); g.lineTo(w * 0.18, h); g.fill();
      const tw = SP.tower[0], tww = w * 0.3, twh = tww * tw.height / tw.width; g.drawImage(tw, w * 0.5 - tww / 2, h * 0.58 - twh, tww, twh);
      g.strokeStyle = CABLE; g.lineWidth = 2.2;
      for (const s of [-1, 1]) {
        const tx = w * 0.5 + s * tww * (284 / 760), ty = h * 0.58 - twh * (1200 / 1300);
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(w * 0.5 + s * w * 0.36, h * 0.88, w * 0.5 + s * w * 0.6, h * 0.2); g.stroke();
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(w * 0.5 + s * w * 0.12, h * 0.46, w * 0.5 + s * w * 0.07, h * 0.5); g.stroke();
      }
      const fi = SP.fisle0_0[0], fw = w * 0.2; g.drawImage(fi, w * 0.04, h * 0.06, fw, fw * fi.height / fi.width);
      const bl = SP.balloon0[0], bw = w * 0.09; g.drawImage(bl, w * 0.8, h * 0.08, bw, bw * bl.height / bl.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; fog = 0; motes.length = 0; wisps.length = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.tower = M(tower()); SP.rtower = M(rtower()); SP.anchor = M(anchor());
    for (let v = 0; v < 3; v++) { SP["stree" + v] = M(stree(v)); SP["balloon" + v] = M(balloon(v)); SP["ctower_" + v] = M(ctower(v)); }
    for (let v = 0; v < 2; v++) { SP["chouse" + v] = M(chouse(v)); for (let f = 0; f < 3; f++) SP["fisle" + v + "_" + f] = M(fisle(v, f)); }
    SP.sflowers = M(sflowers()); SP.cpuff = M(cpuff()); SP.spire = M(spire()); SP.rainbow = M(rainbow()); SP.pwall = M(pwall());
    SP.hpar = M(hpar()); SP.ppole = M(ppole()); SP.cwall = M(cwall()); SP.keep = M(keep()); SP.gate = M(gate()); SP.dpost = M(dpost());
    SP.ssign = M(signBoard("Castle in the", "Clouds", 400, 300, (g) => { puffs(g, [[60, 46, 26], [96, 36, 30], [130, 48, 22]], CREAM, 3, "#f8dfe2"); }));
    SP.dsign = M(signBoard("Drawbridge", "lifts!", 300, 300, (g) => { g.beginPath(); g.moveTo(150, 4); g.lineTo(176, 36); g.lineTo(124, 36); g.closePath(); fs(g, "#ff5a4a", 4); }));
    Object.assign(WORLD_W, { tower: 4940, rtower: 4030, anchor: 1300, hang: 1300, stree0: 900, stree1: 900, stree2: 700, sflowers: 330,
      cpuff: 1400, chouse0: 1600, chouse1: 1600, spire: 1500, fisle0: 5000, fisle1: 5000, balloon0: 1400, balloon1: 1400, balloon2: 1400,
      rainbow: 8840, pwall: 9880, hpar: 1150, pennant: 520, ctower: 1300, cwall: 1800, keep: 7000, gate: 5720, dpost: 1300, dtip: 1300,
      ssign: 1000, dsign: 700 });
    WW = WORLD_W; SPR = SP;
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOW = radial(64, [[0, "rgba(255,226,150,.95)"], [0.4, "rgba(255,210,130,.35)"], [1, "rgba(255,200,120,0)"]]);
    RGLOW = radial(64, [[0, "rgba(255,110,90,.95)"], [0.4, "rgba(255,90,80,.35)"], [1, "rgba(255,90,80,0)"]]);
    BULB = [GOLD, PINK, "#fff6c9"].map((c) => A.bake(24, 24, (g) => { circ(g, 12, 12, 9); fs(g, c, 2.5); }));
    TWINK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fff3c4", 3); });
    SOFTB = radial(96, [[0, "rgba(255,255,255,.95)"], [0.5, "rgba(255,252,250,.6)"], [1, "rgba(255,250,248,0)"]]);
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
