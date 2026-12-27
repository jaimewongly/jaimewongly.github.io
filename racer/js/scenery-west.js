// Toot Toot Rally: the beauty layer for Tumbleweed Gulch (js/track-west.js), a little frontier town in a golden desert.
// A warm sky over three rows of desert (hazy far mesas, red buttes with stripes of rock, sandy dunes with cacti); by the
// road the town's main street (the saloon with its swinging doors, the general store, the boot shop with its big boot
// sign, the post office and the sweet shop), the water tower, cacti in flower, fence rails, wagon wheels, a covered
// wagon, the red canyon walls, the wooden bridge over the gulch, the ranch's windmill pump, the railway trestle, and the
// level crossing on the flats (rails across the road, a crossbuck and a flashing signal each side, and the toy train).
// Moving all the time: tumbleweeds rolling across the road and far off, dust devils swirling, the pump's wheel turning,
// the bunting flapping, the saloon doors swinging, the crossing's lights flashing, hawks circling high up,
// and sand blowing past. Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.WEST = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const SOFT = "#9a6e50", CREAM = "#fffdf8", CORAL = "#f08a7a", TEAL = "#7cc9c0", YEL = "#ffe08a", WOOD = "#c99560",
    WOODD = "#a9784e", WOODL = "#ebc690", PINK = "#ffb8c8", BLUE = "#9cc7ea", RED = "#e98a62",
    REDL = "#f4ad80", CACT = "#86c873", CACTL = "#b2e092", BOOT = "#c8714a", BOOTL = "#e89a66", DARK = "#7a5545";
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,60,40,.14)"; g.fill(); };
  // a sign board's words, fitted to the board
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a cowboy boot standing (x = the heel's back, y = the sole), pointed toe to the right; s = size (about 100 x 100 at 1)
  function boot(g, x, y, s, col, lw) {
    const L = (lw || 5) / s;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(6, -100); g.lineTo(10, -36); g.quadraticCurveTo(4, -14, 8, 0); g.lineTo(28, 0); g.lineTo(32, -6); g.lineTo(80, -6);
    g.quadraticCurveTo(99, -6, 96, -14); g.quadraticCurveTo(84, -22, 62, -26); g.quadraticCurveTo(48, -30, 46, -46); g.lineTo(48, -100); g.quadraticCurveTo(27, -86, 6, -100); g.closePath(); fs(g, col, L);
    rr(g, 8, -7, 22, 8, 2); fs(g, DARK, L * 0.7);   // the heel
    g.beginPath(); g.moveTo(16, -84); g.quadraticCurveTo(28, -66, 18, -48); g.moveTo(38, -84); g.quadraticCurveTo(26, -66, 36, -48); g.moveTo(52, -20); g.quadraticCurveTo(70, -14, 86, -12);   // stitching
    g.strokeStyle = YEL; g.lineWidth = L * 0.6; g.stroke();
    g.restore();
  }
  // a frontier building front: a tall false front with a sign board, clapboards and a boardwalk
  function frontier(g, wall, trim, sign, roofTop) {
    shadow(g, 260, 512, 244, 9);
    rr(g, 24, 470, 472, 34, 5); fs(g, WOOD, 6);   // the boardwalk
    g.strokeStyle = WOODD; g.lineWidth = 3; for (let x = 70; x < 480; x += 52) { g.beginPath(); g.moveTo(x, 474); g.lineTo(x, 500); g.stroke(); }
    g.beginPath(); g.moveTo(44, 470); g.lineTo(44, roofTop + 40); g.lineTo(100, roofTop + 40); g.lineTo(100, roofTop + 14); g.lineTo(160, roofTop + 14);
    g.quadraticCurveTo(260, roofTop - 30, 360, roofTop + 14); g.lineTo(420, roofTop + 14); g.lineTo(420, roofTop + 40); g.lineTo(476, roofTop + 40); g.lineTo(476, 470); g.closePath(); fs(g, wall, 8);
    g.strokeStyle = "rgba(122,78,50,.18)"; g.lineWidth = 3; for (let y = roofTop + 70; y < 460; y += 26) { g.beginPath(); g.moveTo(50, y); g.lineTo(470, y); g.stroke(); }
    rr(g, 40, roofTop + 34, 440, 14, 5); fs(g, trim, 5);
    rr(g, 110, roofTop + 56, 300, 62, 10); fs(g, CREAM, 6);
    words(g, sign, 260, roofTop + 88, 270, 40);
    return roofTop + 130;
  }
  function porch(g, y, col) {   // a porch roof on four posts, a scalloped edge
    for (const x of [62, 186, 334, 458]) { rr(g, x - 8, y, 16, 470 - y, 4); fs(g, WOODL, 5); }
    g.beginPath(); g.moveTo(30, y + 12); g.lineTo(52, y - 24); g.lineTo(468, y - 24); g.lineTo(490, y + 12); g.closePath(); fs(g, col, 6);
    g.beginPath(); g.moveTo(30, y + 12); for (let i = 0; i < 10; i++) g.arc(53 + i * 46, y + 12, 23, Math.PI, 0, true); g.lineTo(490, y + 12); fs(g, CREAM, 4);
  }
  function windowBox(g, x, y, w, h, col) {
    rr(g, x, y, w, h, 6); fs(g, "#a8dcf0", 6);
    g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    rr(g, x - 10, y - 4, 10, h + 8, 3); fs(g, col, 4); rr(g, x + w, y - 4, 10, h + 8, 3); fs(g, col, 4);
  }
  const barrelAt = (g, x, y, s) => { rr(g, x, y, 46 * s, 58 * s, 12 * s); fs(g, WOOD, 5); for (const yy of [y + 14 * s, y + 44 * s]) { g.beginPath(); g.moveTo(x + 2, yy); g.lineTo(x + 46 * s - 2, yy); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); } };

  // ---------- art pass (2026-12-25): the showstoppers ----------
  const GOLD = "#f2c14e", GOLDL = "#ffd86a";
  // THE RED ROCK ARCH: a great natural sandstone arch right over the canyon road, banded rock, cacti and a lone
  // juniper on top, a wooden name board swinging on chains under it (live). 2000 x 1300, 1 px = 3.5 world units.
  const RA = { w: 2000, h: 1300, hang: [[860, 690], [1140, 690]], board: [1000, 700] };
  function rockArch() {
    return bake(RA.w, RA.h, (g) => {
      const C = 1000, AR = 480, AY = 1000;
      const body = () => { g.beginPath(); g.moveTo(0, 1300); g.lineTo(30, 700); g.quadraticCurveTo(60, 420, 200, 330); g.quadraticCurveTo(420, 190, 700, 210);
        g.quadraticCurveTo(1000, 150, 1300, 200); g.quadraticCurveTo(1640, 180, 1820, 340); g.quadraticCurveTo(1960, 450, 1975, 760); g.lineTo(2000, 1300);
        g.lineTo(C + AR + 40, 1300); g.quadraticCurveTo(C + AR + 10, 1100, C + AR - 10, AY); g.bezierCurveTo(C + AR - 40, 640, C - AR + 40, 640, C - AR + 10, AY); g.quadraticCurveTo(C - AR - 10, 1100, C - AR - 40, 1300); g.closePath(); };
      body(); g.save(); g.clip();
      g.fillStyle = RED; g.fillRect(0, 0, 2000, 1300);
      const bands = ["#f4ad80", "#e98a62", "#d9734f", "#f0a070", "#e07e58", "#c9654a", "#e98a62"];
      bands.forEach((c, k) => { g.beginPath(); const y = 260 + k * 150; g.moveTo(0, y); for (let x = 0; x <= 2000; x += 100) g.lineTo(x, y + Math.sin(x / 260 + k) * 26); g.lineTo(2000, y + 90); for (let x = 2000; x >= 0; x -= 100) g.lineTo(x, y + 90 + Math.sin(x / 300 + k * 1.3) * 22); g.closePath(); g.fillStyle = c; g.fill(); });
      g.fillStyle = "rgba(255,255,255,.16)"; for (let k = 0; k < 22; k++) { ell(g, (k * 397) % 2000, 260 + (k * 211) % 1000, 60 + (k % 3) * 30, 12, 0); g.fill(); }
      g.fillStyle = "rgba(122,60,40,.18)"; g.beginPath(); g.moveTo(C - AR - 60, 1300); g.quadraticCurveTo(C - AR - 20, 900, C - AR + 60, 820); g.lineTo(C - AR + 130, 850); g.quadraticCurveTo(C - AR + 40, 960, C - AR + 30, 1300); g.fill();
      g.beginPath(); g.moveTo(C + AR + 60, 1300); g.quadraticCurveTo(C + AR + 20, 900, C + AR - 60, 820); g.lineTo(C + AR - 130, 850); g.quadraticCurveTo(C + AR - 40, 960, C + AR - 30, 1300); g.fill();
      g.restore(); body(); fs(g, null, 12);
      g.strokeStyle = "rgba(122,60,40,.5)"; g.lineWidth = 6;
      for (const [x, y, l] of [[260, 520, 120], [1700, 560, 140], [420, 900, 90], [1560, 960, 110], [880, 330, 160]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.4, y + l * 0.5); g.lineTo(x + l * 0.2, y + l); g.stroke(); }
      const sag = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s);
        rr(g, -22, -200, 44, 200, 22); fs(g, CACT, 7); rr(g, -70, -140, 30, 80, 15); fs(g, CACT, 6); rr(g, 40, -170, 30, 90, 15); fs(g, CACT, 6);
        rr(g, -70, -80, 60, 26, 13); fs(g, CACT, 6); rr(g, 10, -100, 60, 26, 13); fs(g, CACT, 6);
        g.strokeStyle = CACTL; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, -190); g.lineTo(-6, -10); g.stroke();
        circ(g, 0, -204, 12); fs(g, PINK, 4); g.restore(); };
      sag(380, 270, 1); sag(1580, 250, 0.8); sag(1240, 210, 0.55);
      circ(g, 760, 170, 70); fs(g, "#7cb46a", 8); circ(g, 720, 150, 30); g.fillStyle = "#98c884"; g.fill(); rr(g, 750, 220, 20, 30, 6); fs(g, WOODD, 5);
      for (const [x, y, r] of [[560, 220, 30], [1050, 180, 24], [1800, 330, 34]]) { ell(g, x, y, r * 1.4, r); fs(g, "#d9734f", 6); }
      for (const [x, y] of RA.hang) { circ(g, x, y - 26, 14); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
    }, 1);
  }
  function archBoard() {   // the hanging board: two chains and a plank with gold stars
    return bake(560, 330, (g) => {
      g.strokeStyle = O; g.lineWidth = 6; for (const x of [140, 420]) for (let y = 4; y < 200; y += 28) { ell(g, x, y + 12, 8, 13); g.stroke(); }
      rr(g, 30, 190, 500, 126, 26); fs(g, WOOD, 9);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (const y of [230, 270]) { g.beginPath(); g.moveTo(54, y); g.lineTo(506, y); g.stroke(); }
      words(g, "RED ROCK ARCH", 280, 254, 330, 50, CREAM);
      for (const x of [70, 490]) { A.star(g, x, 254, 22, 10); fs(g, GOLDL, 5); }
    });
  }
  // THE TOWN HALL: the grandest building on main street, two storeys and a balcony, with a clock tower (the clock runs
  // live, the bell swings), a gold star on the spire and its pennant flapping. 1400 x 1700, 1 px = 3 world units.
  const TH = { w: 1400, h: 1700, clock: [700, 520, 110] };
  function townHall() {
    return bake(TH.w, TH.h, (g) => {
      shadow(g, 700, 1690, 680, 14);
      rr(g, 40, 1620, 1320, 70, 10); fs(g, WOOD, 8);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (let x = 100; x < 1340; x += 70) { g.beginPath(); g.moveTo(x, 1628); g.lineTo(x, 1680); g.stroke(); }
      g.beginPath(); g.moveTo(90, 1620); g.lineTo(90, 900); g.lineTo(200, 900); g.lineTo(200, 860); g.lineTo(480, 860); g.lineTo(480, 820); g.lineTo(920, 820); g.lineTo(920, 860); g.lineTo(1200, 860); g.lineTo(1200, 900); g.lineTo(1310, 900); g.lineTo(1310, 1620); g.closePath(); fs(g, "#bfe3dc", 10);
      g.strokeStyle = "rgba(122,78,50,.18)"; g.lineWidth = 4; for (let y = 940; y < 1610; y += 30) { g.beginPath(); g.moveTo(96, y); g.lineTo(1304, y); g.stroke(); }
      rr(g, 80, 890, 1240, 22, 8); fs(g, GOLD, 6);
      rr(g, 470, 900, 460, 90, 18); fs(g, CREAM, 7); words(g, "TOWN HALL", 700, 946, 400, 66);
      for (const x of [170, 360, 920, 1110]) windowBox(g, x, 1020, 120, 150, CORAL);
      rr(g, 120, 1200, 1160, 26, 8); fs(g, WOODL, 6);
      for (let x = 140; x <= 1260; x += 40) { g.beginPath(); g.moveTo(x, 1200); g.lineTo(x, 1150); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      rr(g, 120, 1140, 1160, 16, 6); fs(g, WOODL, 5);
      g.beginPath(); g.moveTo(580, 1620); g.lineTo(580, 1380); g.arc(700, 1380, 120, Math.PI, 0); g.lineTo(820, 1620); g.closePath(); fs(g, CORAL, 9);
      g.beginPath(); g.moveTo(700, 1262); g.lineTo(700, 1620); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 680, 1500, 8); circ(g, 720, 1500, 8); g.fillStyle = GOLD; g.fill();
      for (const x of [200, 400, 1000, 1200]) windowBox(g, x - 50, 1340, 100, 140, TEAL);
      for (const x of [110, 1290]) { rr(g, x - 12, 1240, 24, 380, 6); fs(g, WOODL, 5); }
      for (const x of [530, 870]) { ell(g, x, 1350, 26, 34); fs(g, GOLDL, 6); }
      barrelAt(g, 120, 1560, 1); barrelAt(g, 1240, 1560, 1);
      boot(g, 940, 1616, 0.9, BOOT); circ(g, 990, 1520, 24); fs(g, CACT, 5); circ(g, 990, 1500, 7); fs(g, PINK, 3);
      rr(g, 540, 380, 320, 450, 10); fs(g, CREAM, 10);
      g.strokeStyle = "rgba(122,78,50,.16)"; g.lineWidth = 4; for (let y = 640; y < 820; y += 28) { g.beginPath(); g.moveTo(546, y); g.lineTo(854, y); g.stroke(); }
      for (const x of [540, 836]) { rr(g, x, 380, 24, 450, 8); fs(g, GOLD, 6); }
      circ(g, TH.clock[0], TH.clock[1], TH.clock[2] + 24); fs(g, GOLDL, 8);
      rr(g, 520, 360, 360, 34, 10); fs(g, CORAL, 7);
      for (const x of [556, 824]) { rr(g, x, 220, 20, 150, 6); fs(g, CREAM, 6); }
      rr(g, 520, 200, 360, 30, 10); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(510, 210); g.lineTo(700, 100); g.lineTo(890, 210); g.closePath(); fs(g, TEAL, 9);
      A.star(g, 700, 92, 34, 15); fs(g, GOLDL, 7);
    }, 1);
  }

  // ---------- main street ----------
  function saloon() {   // two storeys, a balcony rail, the batwing doors (drawn moving, see special), boots on the porch
    return bake(520, 520, (g) => {
      const top = frontier(g, "#f7b98a", CORAL, "SALOON", 30);
      windowBox(g, 112, top, 70, 70, TEAL); windowBox(g, 338, top, 70, 70, TEAL);
      rr(g, 60, top + 64, 400, 10, 4); fs(g, WOOD, 4);
      for (let x = 74; x < 452; x += 28) { g.beginPath(); g.moveTo(x, top + 92); g.lineTo(x, top + 72); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      rr(g, 60, top + 92, 400, 14, 5); fs(g, WOOD, 5);
      porch(g, 330, TEAL);
      rr(g, 214, 362, 92, 108, [8, 8, 0, 0]); fs(g, "#8a5a46", 6);   // the doorway (the doors go over it)
      windowBox(g, 86, 372, 74, 62, CORAL); windowBox(g, 360, 372, 74, 62, CORAL);
      // a pair of cowboy boots on the porch by the door, and a bench
      boot(g, 150, 472, 0.5, BOOT, 4); boot(g, 168, 474, 0.5, BOOT, 4);
      rr(g, 344, 440, 96, 14, 5); fs(g, WOOD, 4.5); rr(g, 350, 454, 10, 18, 3); fs(g, WOOD, 3.5); rr(g, 424, 454, 10, 18, 3); fs(g, WOOD, 3.5);
      A.star(g, 260, 340, 13, 6); fs(g, YEL, 4);
    }, 1.5);
  }
  function batDoor() {   // one swinging saloon door (its hinge on the left edge)
    return bake(50, 70, (g) => {
      g.beginPath(); g.moveTo(3, 6); g.quadraticCurveTo(26, 2, 46, 14); g.lineTo(46, 64); g.lineTo(3, 64); g.closePath(); fs(g, "#d99a5e", 4);
      g.strokeStyle = WOODD; g.lineWidth = 3; for (let x = 12; x < 44; x += 9) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, 58); g.stroke(); }
    });
  }
  function store() {   // the general store: a big shop window with sweet jars, barrels and a crate out front
    return bake(520, 520, (g) => {
      const top = frontier(g, "#bfe3e0", TEAL, "GENERAL STORE", 40);
      windowBox(g, 120, top + 4, 66, 62, CORAL); windowBox(g, 334, top + 4, 66, 62, CORAL);
      porch(g, 330, CORAL);
      rr(g, 220, 360, 80, 110, [8, 8, 0, 0]); fs(g, "#f6d9a8", 6); circ(g, 284, 418, 5); g.fillStyle = O; g.fill();
      rr(g, 72, 360, 120, 82, 6); fs(g, "#a8dcf0", 6);
      for (let i = 0; i < 4; i++) { rr(g, 82 + i * 27, 400, 20, 32, 6); fs(g, CREAM, 3.5); circ(g, 92 + i * 27, 420, 6); g.fillStyle = [CORAL, YEL, CACTL, PINK][i]; g.fill(); }
      barrelAt(g, 336, 412, 1); barrelAt(g, 386, 412, 1);
      rr(g, 438, 424, 46, 46, 5); fs(g, WOODL, 5); g.beginPath(); g.moveTo(444, 430); g.lineTo(478, 464); g.moveTo(478, 430); g.lineTo(444, 464); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke();
    }, 1.5);
  }
  function bootshop() {   // the boot shop: a giant cowboy boot sign on the roof, boots in the window, a boot-shaped cactus pot
    return bake(520, 720, (g) => {
      // the big boot sign, standing up on the false front on two posts
      rr(g, 214, 186, 14, 60, 3); fs(g, WOODD, 5); rr(g, 300, 186, 14, 60, 3); fs(g, WOODD, 5);
      boot(g, 160, 206, 2.0, BOOT, 9);
      A.star(g, 216, 80, 22, 10); fs(g, YEL, 5);
      g.translate(0, 200);
      const top = frontier(g, "#ffd9a6", BOOT, "BOOTS", 40);
      windowBox(g, 120, top + 4, 66, 62, TEAL); windowBox(g, 334, top + 4, 66, 62, TEAL);
      porch(g, 330, "#f3c25a");
      rr(g, 220, 360, 80, 110, [8, 8, 0, 0]); fs(g, TEAL, 6); circ(g, 284, 418, 5); g.fillStyle = O; g.fill();
      // the shop window: two shelves of boots, pairs side by side
      rr(g, 64, 352, 134, 100, 6); fs(g, "#a8dcf0", 6);
      rr(g, 64, 398, 134, 8, 2); fs(g, WOOD, 3.5);
      const cols = [BOOT, "#8fc6f0", "#ff9fb2", BOOTL];
      for (let i = 0; i < 2; i++) { boot(g, 74 + i * 62, 396, 0.3, cols[i], 3.5); boot(g, 88 + i * 62, 397, 0.3, cols[i], 3.5); }
      for (let i = 0; i < 2; i++) { boot(g, 74 + i * 62, 448, 0.3, cols[2 + i], 3.5); boot(g, 88 + i * 62, 449, 0.3, cols[2 + i], 3.5); }
      // a boot-shaped cactus pot by the door, a little flowering cactus growing out of it
      g.beginPath(); g.moveTo(368, 420); g.quadraticCurveTo(360, 396, 372, 388); g.quadraticCurveTo(384, 380, 396, 388); g.quadraticCurveTo(408, 400, 398, 420); g.closePath(); fs(g, CACT, 4.5);
      circ(g, 383, 384, 6); fs(g, PINK, 3);
      boot(g, 350, 472, 0.55, "#8fc6f0", 4.5);
    }, 1.5);
  }
  function front(v) {   // the other shops: the post office, the sweet shop, the hotel, the bakery
    const sign = ["POST OFFICE", "SWEETS", "HOTEL", "BAKERY"][v], wall = ["#ffe6a8", "#ffd0dc", "#cfe0f6", "#ffe1c2"][v], trim = [CORAL, TEAL, BOOT, "#f3c25a"][v];
    return bake(520, 520, (g) => {
      const top = frontier(g, wall, trim, sign, 50 + v * 10);
      windowBox(g, 120, top, 66, 62, trim); windowBox(g, 334, top, 66, 62, trim);
      porch(g, 330, [TEAL, CORAL, YEL, CORAL][v]);
      rr(g, 220, 360, 80, 110, [8, 8, 0, 0]); fs(g, [TEAL, CORAL, CREAM, TEAL][v], 6); circ(g, 284, 418, 5); g.fillStyle = O; g.fill();
      windowBox(g, 86, 370, 80, 64, trim); windowBox(g, 354, 370, 80, 64, trim);
      if (v === 0) { rr(g, 380, 440, 44, 30, 4); fs(g, "#ffd9a0", 4); g.beginPath(); g.moveTo(402, 440); g.lineTo(402, 470); g.strokeStyle = CORAL; g.lineWidth = 5; g.stroke(); }   // a parcel
      if (v === 1) for (let i = 0; i < 3; i++) { circ(g, 106 + i * 20, 402, 8); fs(g, [PINK, YEL, CACTL][i], 3); }
      if (v === 3) { ell(g, 126, 402, 26, 12); fs(g, "#f0c27a", 4); }
    }, 1.5);
  }
  function hitch() {   // a hitching post with a water trough
    return bake(240, 150, (g) => {
      shadow(g, 120, 142, 112, 6);
      rr(g, 30, 30, 14, 110, 4); fs(g, WOOD, 4.5); rr(g, 196, 30, 14, 110, 4); fs(g, WOOD, 4.5);
      rr(g, 20, 26, 200, 16, 5); fs(g, WOODL, 5);
      rr(g, 50, 94, 140, 44, 6); fs(g, WOOD, 5); rr(g, 58, 94, 124, 12, 4); fs(g, "#8fd0f0", 3.5);
    });
  }
  function barrels() {
    return bake(220, 170, (g) => {
      shadow(g, 110, 162, 100, 6);
      barrelAt(g, 26, 92, 1.2); barrelAt(g, 92, 84, 1.3); barrelAt(g, 58, 18, 1.15);
      circ(g, 190, 144, 16); fs(g, CACT, 4.5); circ(g, 190, 128, 6); fs(g, PINK, 3);
    });
  }
  function bunting(k, f) {   // pennants on a rope across main street, between two tall posts; three frames so it flaps
    return bake(1200, 560, (g) => {   // tall posts, so the pennants pass over your head
      for (const x of [30, 1170]) { ell(g, x, 554, 26, 5); g.fillStyle = "rgba(90,60,40,.14)"; g.fill(); rr(g, x - 12, 40, 24, 518, 7); fs(g, WOOD, 6); circ(g, x, 38, 14); fs(g, YEL, 4); }
      const sag = [70, 78, 74][f];
      const yAt = (x) => 54 + Math.sin((x - 30) / 1140 * Math.PI) * sag;
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = k ? [CORAL, YEL, TEAL, PINK, BLUE] : [YEL, CORAL, CACTL, BLUE, PINK];
      for (let i = 0; i < 16; i++) {
        const x = 70 + i * 68, y = yAt(x), sw = [0, 7, -6][(f + i) % 3];
        g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, yAt(x + 24)); g.lineTo(x + sw, y + 56); g.closePath(); fs(g, cols[i % 5], 4.5);
        circ(g, x + sw * 0.3, y + 18, 5); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      }
      for (const x of [30, 1170]) { const lx = x + (x < 600 ? 40 : -40); g.beginPath(); g.moveTo(x, 96); g.lineTo(lx, 96); g.lineTo(lx, 112); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); hurricane(g, lx, 150, 46, 4); }   // a lantern on each post
    }, 0.85);   // (Mr. Picky: 1020 px, it was 2400 at x2, six frames)
  }
  function townSign() {   // "Tumbleweed Gulch, pop. 8 friends"
    return bake(340, 260, (g) => {
      shadow(g, 170, 252, 150, 7);
      rr(g, 60, 110, 16, 144, 5); fs(g, WOOD, 5); rr(g, 264, 110, 16, 144, 5); fs(g, WOOD, 5);
      g.beginPath(); g.moveTo(20, 40); g.lineTo(320, 30); g.lineTo(316, 150); g.lineTo(24, 160); g.closePath(); fs(g, WOODL, 7);
      words(g, "Tumbleweed", 170, 70, 260, 42); words(g, "Gulch", 170, 110, 200, 38, BOOT);
      words(g, "pop. 8 friends", 170, 142, 200, 18, SOFT);
      circ(g, 300, 236, 18); fs(g, CACT, 4.5); circ(g, 300, 218, 6); fs(g, YEL, 3);
    });
  }
  function tower() {   // the town water tower
    return bake(360, 760, (g) => {
      shadow(g, 180, 752, 150, 8);
      for (const [x1, x2] of [[70, 110], [290, 250]]) { g.beginPath(); g.moveTo(x1, 750); g.lineTo(x2, 330); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke(); }
      g.beginPath(); g.moveTo(80, 650); g.lineTo(256, 450); g.moveTo(280, 650); g.lineTo(104, 450); g.moveTo(90, 560); g.lineTo(270, 560); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 5; g.stroke();
      rr(g, 54, 150, 252, 200, 20); fs(g, WOOD, 8);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (let x = 90; x < 300; x += 36) { g.beginPath(); g.moveTo(x, 156); g.lineTo(x, 344); g.stroke(); }
      for (const y of [190, 300]) { rr(g, 48, y, 264, 14, 5); fs(g, "#8d97a0", 4.5); }
      rr(g, 120, 220, 120, 52, 10); fs(g, CREAM, 5); words(g, "GULCH", 180, 247, 100, 34, BOOT);
      g.beginPath(); g.moveTo(36, 160); g.quadraticCurveTo(180, 40, 324, 160); g.closePath(); fs(g, CORAL, 8);
      circ(g, 180, 72, 12); fs(g, YEL, 4.5);
      rr(g, 300, 160, 10, 200, 3); fs(g, WOODL, 3.5);
      for (let y = 180; y < 350; y += 24) { g.beginPath(); g.moveTo(296, y); g.lineTo(314, y); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); }
    }, 1.5);
  }

  // ---------- the desert ----------
  function saguaro(v) {   // 0: tall with two arms, 1: the same in flower, 2: a little one with one arm
    return bake(240, 360, (g) => {
      shadow(g, 120, 352, 70, 7);
      const s = v === 2 ? 0.7 : 1, base = 352, h = 320 * s;
      const arm = (side, y, len) => {
        const x0 = 120 + side * 18 * s, x1 = 120 + side * 70 * s;
        g.beginPath(); g.moveTo(x0, base - y); g.lineTo(x1 - side * 18 * s, base - y); g.quadraticCurveTo(x1, base - y, x1, base - y - 20 * s); g.lineTo(x1, base - y - len * s);
        g.strokeStyle = O; g.lineWidth = 40 * s + 10; g.stroke(); g.strokeStyle = CACT; g.lineWidth = 40 * s; g.stroke();
      };
      if (v !== 2) { arm(-1, 150, 80); arm(1, 200, 70); } else arm(1, 120, 70);
      rr(g, 120 - 26 * s, base - h, 52 * s, h, 26 * s); fs(g, CACT, 8);
      g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(120 + dx * s, base - h + 30 * s); g.lineTo(120 + dx * s, base - 10); g.stroke(); }
      g.beginPath(); g.moveTo(108, base - h + 40 * s); g.quadraticCurveTo(110, base - h + 18 * s, 118, base - h + 12 * s); g.strokeStyle = CACTL; g.lineWidth = 5; g.stroke();
      if (v === 1) for (const [dx, dy, c] of [[-14, 8, PINK], [12, 4, CREAM], [0, -4, PINK]]) { circ(g, 120 + dx, base - h + 8 + dy, 12); fs(g, c, 4); circ(g, 120 + dx, base - h + 8 + dy, 4); g.fillStyle = YEL; g.fill(); }
    }, 1.5);
  }
  function barrelCactus() {   // round, ribbed, a crown of pink flowers
    return bake(170, 150, (g) => {
      shadow(g, 85, 142, 70, 6);
      ell(g, 85, 92, 58, 52); fs(g, CACT, 7);
      g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; for (const k of [0.3, 0.65]) { g.beginPath(); g.ellipse(85, 92, 58 * k, 50, 0, 0, Math.PI * 2); g.stroke(); }
      for (const [dx, c] of [[-24, PINK], [0, "#ff8fb0"], [24, PINK]]) { circ(g, 85 + dx, 44, 13); fs(g, c, 4); circ(g, 85 + dx, 44, 4.5); g.fillStyle = YEL; g.fill(); }
    });
  }
  function prickly() {   // prickly pear paddles with a yellow flower and pink fruit
    return bake(220, 200, (g) => {
      shadow(g, 110, 192, 90, 6);
      const pad = (x, y, rx, ry, r) => { ell(g, x, y, rx, ry, r); fs(g, CACTL, 6); for (let i = 0; i < 4; i++) { circ(g, x + Math.cos(i * 1.7 + r) * rx * 0.5, y + Math.sin(i * 1.7) * ry * 0.5, 2.6); g.fillStyle = "rgba(122,78,50,.5)"; g.fill(); } };
      pad(80, 148, 44, 40, -0.2); pad(144, 140, 40, 44, 0.3); pad(110, 86, 38, 42, 0.1); pad(60, 80, 30, 34, -0.5);
      circ(g, 112, 40, 14); fs(g, YEL, 4); circ(g, 112, 40, 5); g.fillStyle = "#ffb627"; g.fill();
      ell(g, 168, 98, 10, 13); fs(g, "#ff8fb0", 3.5); ell(g, 42, 50, 9, 12); fs(g, "#ff8fb0", 3.5);
    });
  }
  function sage() {   // a round grey-green sage bush with lilac flowers
    return bake(200, 120, (g) => {
      shadow(g, 100, 112, 90, 6);
      g.beginPath(); g.moveTo(12, 110); g.quadraticCurveTo(10, 60, 50, 54); g.quadraticCurveTo(70, 18, 110, 30); g.quadraticCurveTo(160, 22, 172, 62); g.quadraticCurveTo(196, 74, 190, 110); g.closePath(); fs(g, "#b5cf9a", 6);
      for (const [x, y] of [[60, 70], [110, 52], [150, 74]]) { ell(g, x, y, 14, 7, -0.3); g.fillStyle = "rgba(255,255,255,.25)"; g.fill(); }
      for (const [x, y] of [[44, 84], [128, 62], [166, 92]]) { circ(g, x, y, 5); g.fillStyle = "#c7a6f0"; g.fill(); }
    });
  }
  function flowers() {   // a little clump of desert flowers by the kerb
    return bake(160, 90, (g) => {
      for (let i = 0; i < 6; i++) { const x = 24 + i * 22, h = 34 + (i % 3) * 12; g.beginPath(); g.moveTo(x, 86); g.quadraticCurveTo(x + 4, 86 - h / 2, x, 86 - h); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8fcf7a"; g.lineWidth = 3; g.stroke(); circ(g, x, 86 - h, 9); fs(g, [YEL, CORAL, "#ffb627", PINK][i % 4], 3.5); }
    });
  }
  function rocks() {
    return bake(260, 150, (g) => {
      shadow(g, 130, 142, 120, 7);
      g.beginPath(); g.moveTo(14, 140); g.quadraticCurveTo(10, 80, 70, 70); g.quadraticCurveTo(100, 30, 150, 50); g.quadraticCurveTo(200, 40, 220, 90); g.quadraticCurveTo(250, 100, 248, 140); g.closePath(); fs(g, REDL, 7);
      ell(g, 120, 70, 26, 9, -0.2); g.fillStyle = "rgba(255,255,255,.3)"; g.fill();
      g.beginPath(); g.moveTo(40, 110); g.quadraticCurveTo(130, 100, 230, 116); g.strokeStyle = "rgba(122,78,50,.3)"; g.lineWidth = 4; g.stroke();
    });
  }
  // a red rock butte with stripes of rock (0: tall, 1: a wide flat mesa)
  function mesa(v) {
    const W0 = v ? 900 : 640;
    return bake(W0, 500, (g) => {
      const w = W0, tl = v ? 110 : 150, tr = w - tl, top = v ? 150 : 70;
      const shape = () => { g.beginPath(); g.moveTo(10, 496); g.quadraticCurveTo(50, 470, tl - 20, 380); g.lineTo(tl, top + 20); g.quadraticCurveTo(tl, top, tl + 20, top);
        g.lineTo(tr - 20, top); g.quadraticCurveTo(tr, top, tr, top + 20); g.lineTo(tr + 20, 380); g.quadraticCurveTo(w - 50, 470, w - 10, 496); g.closePath(); };
      shape(); g.fillStyle = RED; g.fill(); g.save(); g.clip();
      rockLayers(g, w, 500, top + 30, v + 3);
      g.fillStyle = "rgba(255,236,200,.22)"; g.fillRect(tl - 30, top, 70, 500); g.fillStyle = "rgba(122,60,40,.16)"; g.fillRect(tr - 50, top, 90, 500);   // a lit flank, a shaded flank
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const [x, r] of [[tl - 10, 30], [w * 0.5, 22], [tr + 20, 34]]) { g.beginPath(); g.moveTo(x - r, 496); g.quadraticCurveTo(x - r, 496 - r * 1.2, x, 496 - r * 1.2); g.quadraticCurveTo(x + r, 496 - r * 1.2, x + r, 496); g.closePath(); fs(g, "#f0a070", 6); }   // talus at the foot
      scrub(g, tl + 120, top + 2, 1); scrub(g, tr - 160, top + 2, 0.8);
      for (const x of [tl + 60, tr - 90]) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, top - 34); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = CACT; g.lineWidth = 8; g.stroke(); }
    }, 1.3);
  }
  // a canyon wall chunk (three shapes): stepped, uneven rock with stripes, so a row of them reads as one wall
  function cliff(v) {
    const tops = [[[0, 250], [70, 120], [150, 140], [200, 40], [300, 60], [340, 170], [420, 190], [520, 300]],
      [[0, 300], [60, 210], [130, 200], [180, 90], [260, 70], [330, 110], [400, 230], [520, 260]],
      [[0, 200], [90, 160], [140, 30], [230, 20], [280, 150], [380, 140], [440, 90], [520, 180]]][v];
    return bake(520, 640, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(4, 640); g.lineTo(4, tops[0][1] + 20);
        for (let i = 0; i < tops.length - 1; i++) { const [x0, y0] = tops[i], [x1, y1] = tops[i + 1]; const mx = (x0 + x1) / 2;
          if (Math.abs(y1 - y0) > 60) { g.lineTo(mx - 10, y0); g.quadraticCurveTo(mx, y0, mx, y0 + (y1 > y0 ? 12 : -12)); g.lineTo(mx, y1 + (y1 > y0 ? -12 : 12)); g.quadraticCurveTo(mx, y1, mx + 10, y1); }
          else g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, Math.min(y0, y1) - 8, x1, y1); }
        g.lineTo(516, 640); g.closePath(); };
      shape(); g.fillStyle = v === 1 ? "#e08c66" : "#e69a72"; g.fill(); g.save(); g.clip();
      rockLayers(g, 520, 640, 40 + v * 16, v + 1);   // (Mr. Picky: ledges with lit lips and shaded under-edges, cracks, not stripes)
      for (let k = 0; k < tops.length - 1; k++) { const [x0, y0] = tops[k], [x1] = tops[k + 1]; ell(g, (x0 + x1) / 2, y0 + 14, (x1 - x0) * 0.42, 12); g.fillStyle = "rgba(255,236,200,.4)"; g.fill(); }   // the lit tops of the steps
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (let k = 1; k < tops.length - 1; k += 2) { const [x, y] = tops[k]; scrub(g, x + 20, y + 4, 0.9); }   // scrub on the ledges
      for (const [x, r] of [[60 + v * 40, 34], [250, 26], [440 - v * 30, 40]]) { g.beginPath(); g.moveTo(x - r, 640); g.quadraticCurveTo(x - r, 640 - r * 1.3, x, 640 - r * 1.3); g.quadraticCurveTo(x + r, 640 - r * 1.3, x + r, 640); g.closePath(); fs(g, "#f0a070", 6); ell(g, x - r * 0.3, 640 - r * 0.9, r * 0.35, r * 0.18); g.fillStyle = "rgba(255,240,210,.45)"; g.fill(); }   // boulders at the foot
    }, 1.5);
  }
  function rail() {   // a wooden rail fence, two rails on three posts
    return bake(300, 130, (g) => {
      shadow(g, 150, 122, 146, 6);
      for (const y of [50, 84]) { rr(g, 8, y, 284, 16, 6); fs(g, WOODL, 5); }
      for (const x of [24, 150, 276]) { rr(g, x - 11, 26, 22, 100, 5); fs(g, WOOD, 5); }
    });
  }
  function wheel() {   // a wagon wheel, leaning
    return bake(200, 210, (g) => {
      shadow(g, 100, 202, 80, 6);
      g.save(); g.translate(100, 110); g.rotate(0.1);
      circ(g, 0, 0, 86); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 15; g.stroke();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); g.lineTo(-Math.cos(a) * 80, -Math.sin(a) * 80); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 5; g.stroke(); }
      circ(g, 0, 0, 18); fs(g, WOODD, 6);
      g.restore();
    });
  }
  function wagon() {   // a covered wagon (round 2 tail: it read like a toilet roll): a proper prairie schooner, side on, the
    // tongue to the left: the canvas bonnet sweeps UP at both ends over its hoops (the ribs showing as soft bulges, the
    // hem scalloped between them), a puckered drawstring opening at the front; a plank box bed with iron straps and a
    // toolbox, a water barrel strapped on; big spoked wheels (the rear one bigger) with iron tyres; the driver's seat and
    // footboard, the tongue and its yoke, a lantern on the back
    return bake(560, 380, (g) => {
      shadow(g, 290, 372, 250, 9);
      const wh = (x, y, r) => {   // a spoked wheel: iron tyre, wooden felloe, twelve spokes, a hub
        circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#8a8f99"; g.lineWidth = 11; g.stroke();
        circ(g, x, y, r - 8); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke();
        for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(an) * 12, y + Math.sin(an) * 12); g.lineTo(x + Math.cos(an) * (r - 10), y + Math.sin(an) * (r - 10)); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 3; g.stroke(); }
        circ(g, x, y, 15); fs(g, WOODD, 5); circ(g, x, y, 6); fs(g, "#8a8f99", 3);
      };
      // the tongue and its yoke, out front
      g.lineCap = "round"; g.beginPath(); g.moveTo(150, 300); g.lineTo(14, 336); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke();
      rr(g, 4, 326, 44, 14, 6); fs(g, WOOD, 4);
      // the far wheels peeking under the bed
      for (const [x, r] of [[150, 60], [410, 76]]) { circ(g, x + 16, 300, r); g.strokeStyle = "rgba(90,50,30,.5)"; g.lineWidth = 10; g.stroke(); }
      // the box bed: planks, an iron strap at each end, a toolbox, the bottom rail
      g.beginPath(); g.moveTo(88, 206); g.lineTo(452, 206); g.lineTo(444, 280); g.lineTo(96, 280); g.closePath(); fs(g, WOOD, 7);
      g.save(); g.beginPath(); g.moveTo(88, 206); g.lineTo(452, 206); g.lineTo(444, 280); g.lineTo(96, 280); g.closePath(); g.clip();
      g.strokeStyle = WOODD; g.lineWidth = 4; for (const y of [230, 254]) { g.beginPath(); g.moveTo(80, y); g.lineTo(460, y); g.stroke(); }
      for (const [x, y] of [[150, 218], [300, 242], [390, 266], [210, 266]]) { g.beginPath(); g.ellipse(x, y, 10, 3, 0, 0, Math.PI * 2); g.strokeStyle = "rgba(90,50,30,.4)"; g.lineWidth = 2.5; g.stroke(); }   // knots
      g.fillStyle = "rgba(255,240,210,.2)"; g.fillRect(80, 208, 380, 6);
      g.restore();
      for (const x of [104, 436]) { rr(g, x - 7, 204, 14, 78, 3); fs(g, "#8a8f99", 4); for (const y of [216, 248, 270]) { circ(g, x, y, 3); g.fillStyle = O; g.fill(); } }
      rr(g, 96, 276, 348, 12, 4); fs(g, WOODD, 5);
      rr(g, 238, 248, 70, 30, 5); fs(g, WOODD, 5); rr(g, 266, 256, 14, 8, 2); fs(g, GOLD, 3);   // the toolbox
      // THE BONNET: canvas sweeping up at both ends over the hoops
      const bon = () => { g.beginPath(); g.moveTo(98, 212); g.quadraticCurveTo(70, 130, 56, 58); g.quadraticCurveTo(160, 92, 270, 84); g.quadraticCurveTo(380, 92, 488, 52); g.quadraticCurveTo(470, 130, 442, 212);
        for (let k = 6; k >= 0; k--) { const x0 = 98 + (344 * k) / 7, x1 = 98 + (344 * (k + 1)) / 7; if (k === 6) g.lineTo(x1, 212); g.quadraticCurveTo((x0 + x1) / 2, 222, x0, 212); } g.closePath(); };
      bon(); g.fillStyle = CREAM; g.fill();
      g.save(); bon(); g.clip();
      for (const x of [150, 200, 250, 300, 350, 400]) {   // the hoops under the canvas: a soft bulge, a shadow between
        g.beginPath(); g.moveTo(x - 4, 30); g.quadraticCurveTo(x + 2, 150, x - 2, 214); g.strokeStyle = "rgba(160,130,100,.4)"; g.lineWidth = 9; g.stroke();
        g.beginPath(); g.moveTo(x + 6, 30); g.quadraticCurveTo(x + 12, 150, x + 8, 214); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 5; g.stroke();
      }
      g.fillStyle = "rgba(160,130,100,.18)"; g.beginPath(); g.ellipse(270, 214, 240, 40, 0, 0, Math.PI * 2); g.fill();   // shade low on the canvas
      g.restore();
      bon(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the puckered drawstring opening at the front: a dark mouth, the canvas gathered round it
      g.beginPath(); g.ellipse(80, 118, 16, 46, -0.25, 0, Math.PI * 2); g.fillStyle = "#6a4a3a"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = 3;
      for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; g.beginPath(); g.moveTo(80 + Math.cos(an) * 18, 118 + Math.sin(an) * 48); g.lineTo(80 + Math.cos(an) * 30, 118 + Math.sin(an) * 62); g.stroke(); }
      g.beginPath(); g.moveTo(62, 72); g.quadraticCurveTo(50, 60, 46, 70); g.strokeStyle = BOOT; g.lineWidth = 4; g.stroke();   // the drawstring
      // the back pucker, a lantern on its hook
      g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(478 - k * 4, 62 + k * 30); g.lineTo(462 - k * 4, 70 + k * 30); g.stroke(); }
      g.beginPath(); g.moveTo(452, 214); g.lineTo(470, 214); g.lineTo(470, 226); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      rr(g, 462, 226, 18, 24, 4); fs(g, "#ffd77a", 4); rr(g, 460, 222, 22, 6, 2); fs(g, DARK, 3);
      // the water barrel strapped on the side
      rr(g, 326, 236, 40, 46, 8); fs(g, WOOD, 5); for (const y of [246, 270]) { g.beginPath(); g.moveTo(326, y); g.lineTo(366, y); g.strokeStyle = "#8a8f99"; g.lineWidth = 4; g.stroke(); }
      // the driver's seat and footboard at the front
      rr(g, 70, 190, 48, 12, 4); fs(g, WOODD, 5); g.beginPath(); g.moveTo(78, 202); g.lineTo(62, 246); g.lineTo(96, 246); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 2.5; g.stroke();
      // the near wheels: the rear one bigger
      wh(150, 300, 62); wh(410, 296, 80);
    }, 1.4);
  }
  const baleAt = (g, x, y, w, h) => { rr(g, x, y, w, h, 18); fs(g, "#f6d27e", 6); g.strokeStyle = "#d9a94e"; g.lineWidth = 4; for (const yy of [y + h * 0.35, y + h * 0.65]) { g.beginPath(); g.moveTo(x + 10, yy); g.lineTo(x + w - 10, yy); g.stroke(); } g.strokeStyle = BOOT; g.lineWidth = 5; for (const xx of [x + w * 0.3, x + w * 0.7]) { g.beginPath(); g.moveTo(xx, y + 4); g.lineTo(xx, y + h - 4); g.stroke(); } };
  function stack() {   // hay bales stacked by the fence
    return bake(300, 200, (g) => { shadow(g, 150, 192, 140, 7); baleAt(g, 14, 110, 136, 80); baleAt(g, 150, 110, 136, 80); baleAt(g, 82, 34, 136, 80); });
  }
  function bale() {   // the obstacle bale on the road: one big bale with a wisp on top
    return bake(320, 220, (g) => {
      shadow(g, 160, 212, 150, 9);
      rr(g, 14, 50, 292, 160, 32); fs(g, "#f6d27e", 8);
      g.strokeStyle = "#d9a94e"; g.lineWidth = 5; for (const y of [96, 130, 164]) { g.beginPath(); g.moveTo(34, y); g.quadraticCurveTo(160, y + 6, 286, y); g.stroke(); }
      g.strokeStyle = BOOT; g.lineWidth = 8; for (const x of [96, 224]) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 204); g.stroke(); }
      for (const [x, l] of [[120, -26], [160, -34], [196, -22]]) { g.beginPath(); g.moveTo(x, 54); g.quadraticCurveTo(x + 8, 54 + l / 2, x + 14, 54 + l); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#f6d27e"; g.lineWidth = 3; g.stroke(); }
    });
  }
  function pumpTower() {   // the ranch's windmill pump: a lattice tower, a tail fin and a trough (the wheel turns, see special)
    return bake(300, 760, (g) => {
      shadow(g, 150, 752, 110, 7);
      for (const [x1, x2] of [[60, 132], [240, 168]]) { g.beginPath(); g.moveTo(x1, 750); g.lineTo(x2, 150); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 9; g.stroke(); }
      const f = (y) => (750 - y) / 600, xa = (y) => lerp(60, 132, f(y)), xb = (y) => lerp(240, 168, f(y));
      for (let k = 0; k < 4; k++) { const y1 = 740 - k * 145, y2 = y1 - 145;
        g.beginPath(); g.moveTo(xa(y1), y1); g.lineTo(xb(y2), y2); g.moveTo(xb(y1), y1); g.lineTo(xa(y2), y2); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 3.5; g.stroke(); }
      g.beginPath(); g.moveTo(170, 140); g.lineTo(270, 150); g.lineTo(290, 100); g.lineTo(262, 172); g.lineTo(170, 162); g.closePath(); fs(g, CORAL, 6);
      rr(g, 120, 130, 60, 40, 8); fs(g, "#8d97a0", 6);
      rr(g, 30, 690, 120, 56, 8); fs(g, WOOD, 6); rr(g, 38, 690, 104, 14, 4); fs(g, "#8fd0f0", 4);
    }, 1.5);
  }
  function vane() {   // the pump's wheel of blades
    return bake(280, 280, (g) => {
      g.translate(140, 140);
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(-8, -40); g.lineTo(-16, -130); g.lineTo(16, -130); g.lineTo(8, -40); g.closePath(); fs(g, i % 2 ? CREAM : "#ffe7b8", 4.5); g.restore(); }
      circ(g, 0, 0, 118); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, 0, 0, 22); fs(g, YEL, 5);
    });
  }
  // the railway trestle (drawn piece by piece in special(), world-anchored): a long deck on criss-crossed bents, right
  // across the valley from the station bluff (its water tower and little depot) to the mesa's tunnel mouth. Sizes are in
  // the old one-sprite trestle's pixels (1600 px = 4600 world units, ground at 560, the rail top at 76).
  function trestleDeck() {   // one seamless length of deck: rail, sleepers, the beam, the X-braced girder (840 px = 12 braces)
    return bake(840, 160, (g) => {
      g.translate(0, -70);
      g.fillStyle = WOODL; g.fillRect(0, 156, 840, 70);
      for (let x = 0; x < 840; x += 70) { g.beginPath(); g.moveTo(x, 156); g.lineTo(x + 70, 226); g.moveTo(x + 70, 156); g.lineTo(x, 226); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = WOOD; g.fillRect(0, 100, 840, 60);
      g.strokeStyle = O; g.lineWidth = 7; for (const y of [100, 157, 226]) { g.beginPath(); g.moveTo(0, y); g.lineTo(840, y); g.stroke(); }
      g.strokeStyle = WOODD; g.lineWidth = 3; for (let x = 35; x < 840; x += 140) { g.beginPath(); g.moveTo(x, 104); g.lineTo(x, 154); g.stroke(); }   // the beam's plank joins
      railTop(g, 840);
    });
  }
  function railTop(g, w) {   // sleepers and the rail (y 74 to 102 of the trestle's pixels)
    for (let x = 6; x < w; x += 35) { rr(g, x, 82, 22, 20, 3); fs(g, WOODD, 3); }
    g.fillStyle = O; g.fillRect(0, 72, w, 14); g.fillStyle = "#8d97a0"; g.fillRect(0, 75, w, 8);
  }
  function trackTop() { return bake(840, 34, (g) => { g.translate(0, -70); railTop(g, 840); }); }   // the line on the bluff
  function trestleBent() {   // one leg: two posts and three X braces, on a little footing
    return bake(240, 430, (g) => {
      shadow(g, 120, 418, 112, 9);
      const x0 = 30, x1 = 210;
      for (const x of [x0, x1]) { rr(g, x - 14, 6, 28, 410, 6); fs(g, WOOD, 7); }
      for (let k = 0; k < 3; k++) { const y = 26 + k * 130; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 130); g.moveTo(x1, y); g.lineTo(x0, y + 130); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke(); }
      for (const x of [x0, x1]) { rr(g, x - 22, 398, 44, 22, 5); fs(g, "#d9c3a0", 5); }
    });
  }
  function trestleSign() { return bake(940, 60, (g) => words(g, "CHOO-CHOO CIRCUIT LINE", 470, 30, 900, 34, CREAM)); }   // Baba's railway, from Choo-Choo Circuit
  // the mesa the line tunnels into: its left face is a cliff with the tunnel's dark mouth (1 px = 10 world units, ground at 440)
  function tunnelMesa() {
    return bake(1300, 450, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(4, 446); g.lineTo(4, 70); g.quadraticCurveTo(4, 50, 24, 50); g.lineTo(380, 50); g.quadraticCurveTo(420, 50, 440, 20);
        g.quadraticCurveTo(450, 6, 470, 6); g.lineTo(760, 6); g.quadraticCurveTo(790, 6, 800, 30); g.lineTo(860, 120); g.lineTo(1040, 120); g.quadraticCurveTo(1070, 120, 1090, 160);
        g.quadraticCurveTo(1180, 380, 1296, 446); g.closePath(); };
      shape(); g.fillStyle = RED; g.fill(); g.save(); g.clip();
      rockLayers(g, 1300, 450, 70, 2);
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(0, 0, 30, 450);   // the cliff face, in a touch of shade
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the tunnel mouth (x 60 to 230), its floor at the deck's rail
      g.beginPath(); g.moveTo(60, 301); g.lineTo(60, 230); g.arc(145, 230, 85, Math.PI, 0); g.lineTo(230, 301); g.closePath(); fs(g, "#5b3b30", 6);
      for (const x of [520, 640]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, -24); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = CACT; g.lineWidth = 8; g.stroke(); }
    }, 1);   // (Mr. Picky: 1300 px, it was 2600 at x2)
  }
  function portal() {   // the stone arch round the tunnel mouth: 1 px = 10 world units
    return bake(230, 160, (g) => {
      g.translate(-30, -150);
      g.beginPath(); g.moveTo(40, 304); g.lineTo(40, 230); g.arc(145, 230, 105, Math.PI, 0); g.lineTo(250, 304); g.lineTo(230, 304); g.lineTo(230, 230); g.arc(145, 230, 85, 0, Math.PI, true); g.lineTo(60, 304); g.closePath();
      fs(g, "#e8d2b0", 6);
      for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; g.beginPath(); g.moveTo(145 + Math.cos(a) * 85, 230 + Math.sin(a) * 85); g.lineTo(145 + Math.cos(a) * 105, 230 + Math.sin(a) * 105); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      for (const y of [260, 285]) for (const x of [40, 230]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      rr(g, 125, 116, 40, 26, 5); fs(g, YEL, 4);   // the keystone
    });
  }
  function depot() {   // the little station on the bluff
    return bake(520, 330, (g) => {
      shadow(g, 260, 322, 250, 8);
      rr(g, 10, 290, 500, 30, 5); fs(g, WOOD, 6);   // the platform
      rr(g, 90, 120, 340, 172, 6); fs(g, "#a8d8cf", 7);
      g.strokeStyle = "rgba(122,78,50,.18)"; g.lineWidth = 3; for (let y = 146; y < 290; y += 24) { g.beginPath(); g.moveTo(96, y); g.lineTo(424, y); g.stroke(); }
      rr(g, 230, 196, 60, 96, 6); fs(g, WOODD, 6);
      windowBox(g, 128, 190, 66, 56, CORAL); windowBox(g, 326, 190, 66, 56, CORAL);
      g.beginPath(); g.moveTo(40, 132); g.lineTo(110, 70); g.lineTo(410, 70); g.lineTo(480, 132); g.closePath(); fs(g, CORAL, 7);
      rr(g, 150, 22, 220, 50, 10); fs(g, CREAM, 6); words(g, "GULCH STOP", 260, 47, 190, 32, BOOT);
    }, 1.5);
  }
  function train() {   // a stand-in for the crossing train if Choo-Choo Circuit's own file can't be read: Baba's toy engine in its red, teal and yellow
    const RED = "#ff7a6b", TEA = "#3f9e90", YW = "#ffd36b", PLUM = "#4f4466";   // that game's colours (slitherlink/js/art.js)
    return bake(900, 260, (g) => {
      const wheels = (xs) => { for (const x of xs) { circ(g, x, 228, 22); fs(g, PLUM, 6); circ(g, x, 228, 7); fs(g, YW, 3); } };
      rr(g, 20, 160, 230, 56, 8); fs(g, TEA, 6); rr(g, 34, 100, 200, 66, 18); fs(g, "#f6d27e", 6); wheels([60, 210]);
      rr(g, 250, 190, 30, 10, 3); fs(g, O);
      rr(g, 280, 100, 260, 116, 12); fs(g, YW, 7); rr(g, 270, 86, 280, 22, 10); fs(g, RED, 6);
      for (let i = 0; i < 4; i++) { rr(g, 300 + i * 60, 120, 40, 40, 8); fs(g, "#a8dcf0", 5); }
      rr(g, 280, 172, 260, 14, 6); fs(g, TEA, 4);
      wheels([320, 500]); rr(g, 540, 190, 30, 10, 3); fs(g, O);
      rr(g, 570, 70, 120, 146, 10); fs(g, TEA, 7); rr(g, 560, 56, 140, 22, 8); fs(g, RED, 6);
      rr(g, 600, 92, 60, 46, 8); fs(g, "#a8dcf0", 5);
      rr(g, 680, 120, 170, 86, 40); fs(g, RED, 7);
      rr(g, 700, 126, 14, 74, 4); g.fillStyle = YW; g.fill();
      rr(g, 772, 50, 40, 76, 6); fs(g, PLUM, 6); rr(g, 760, 38, 64, 22, 8); fs(g, YW, 5);
      // the engine's face, as on the toy: dot eyes, pink cheeks, a little smile
      for (const x of [770, 806]) { ell(g, x, 150, 6, 9); g.fillStyle = O; g.fill(); }
      for (const x of [756, 820]) { ell(g, x, 172, 10, 6); g.fillStyle = "#ffb0c0"; g.fill(); }
      g.beginPath(); g.moveTo(780, 168); g.quadraticCurveTo(788, 177, 796, 168); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 830, 136, 26, 26, 8); fs(g, YW, 5);
      rr(g, 560, 196, 300, 18, 8); fs(g, TEA, 5);
      g.beginPath(); g.moveTo(850, 200); g.lineTo(896, 236); g.lineTo(850, 236); g.closePath(); fs(g, TEA, 5);
      wheels([620, 700, 800]);
      A.star(g, 410, 179, 12, 5.5); fs(g, RED, 3.5);
    });
  }
  const XSIG_PT = 44;   // (the crossbuck's top margin)
  function xsig() {   // the crossing signal: a crossbuck, a little bell, and two red lamps on a bar (lit in special())
    return padBake(null, 0, XSIG_PT, 240, 660, (g) => {
      shadow(g, 120, 652, 70, 8);
      rr(g, 84, 604, 72, 48, 8); fs(g, "#d9d2c4", 6);
      rr(g, 108, 110, 24, 500, 8); fs(g, CREAM, 6);
      for (const k of [0, 1, 2, 3, 4]) { rr(g, 108, 360 + k * 48, 24, 24, 0); g.fillStyle = CORAL; g.fill(); }
      rr(g, 108, 110, 24, 500, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 20, 226, 200, 22, 9); fs(g, "#4f4466", 6);
      for (const x of [56, 184]) {
        circ(g, x, 300, 46); fs(g, "#4f4466", 6);
        g.beginPath(); g.arc(x, 300, 52, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#4f4466"; g.lineWidth = 6; g.stroke();
        circ(g, x, 300, 27); fs(g, "#8a3b3b", 4);
        rr(g, x - 6, 244, 12, 12, 3); fs(g, "#4f4466", 4);
      }
      g.beginPath(); g.moveTo(98, 196); g.quadraticCurveTo(100, 166, 120, 164); g.quadraticCurveTo(140, 166, 142, 196); g.closePath(); fs(g, YEL, 5);   // the bell
      circ(g, 120, 200, 7); fs(g, YEL, 4);
      for (const a of [-0.62, 0.62]) {   // the crossbuck
        g.save(); g.translate(120, 82); g.rotate(a); rr(g, -116, -21, 232, 42, 8); fs(g, CREAM, 6);
        rr(g, -108, -14, 216, 28, 6); g.strokeStyle = CORAL; g.lineWidth = 3; g.stroke();
        words(g, a < 0 ? "RAILROAD" : "CROSSING", 0, 0, 190, 24); g.restore();
      }
      circ(g, 120, 82, 9); fs(g, WOODD, 4);
    });
  }
  function bridgePost() {   // a big post at each end of the gulch bridge, with a rope coil
    return bake(110, 300, (g) => {
      shadow(g, 55, 292, 44, 6);
      rr(g, 28, 40, 54, 256, 10); fs(g, WOOD, 6); circ(g, 55, 40, 30); fs(g, WOODL, 6);
      ell(g, 55, 150, 34, 12); fs(g, "#e7c48a", 5); ell(g, 55, 164, 34, 12); fs(g, "#e7c48a", 5);
    });
  }
  function bRail() {   // the bridge rail: wooden posts with a thick rope
    return bake(300, 130, (g) => {
      const xs = [24, 150, 276];
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(xs[k], 48); g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, 88, xs[k + 1], 48); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke(); }
      for (const x of xs) { rr(g, x - 12, 30, 24, 96, 7); fs(g, WOOD, 5); circ(g, x, 30, 13); fs(g, WOODL, 5); }
    });
  }
  // a tumbleweed: a loose round tangle of twigs (drawn turning as it rolls)
  function weed() {
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 86); g.fillStyle = "#efd19a"; g.fill();
      seed = 41; g.save(); circ(g, 100, 100, 84); g.clip();
      for (let i = 0; i < 34; i++) {
        const a = rnd() * Math.PI * 2, cr = rnd() * 44, ca = rnd() * Math.PI * 2, r = 22 + rnd() * 34, b = a + 1 + rnd() * 1.6;
        g.beginPath(); g.arc(100 + Math.cos(ca) * cr, 100 + Math.sin(ca) * cr, r, a, b);
        g.strokeStyle = i % 3 ? "#c08a58" : "#946640"; g.lineWidth = i % 3 ? 5 : 7; g.stroke();
      }
      g.restore();
      g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, r = 86 + (i % 2 ? 7 : -3); i ? g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r) : g.moveTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath();
      g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 70, 64, 18, 9, -0.6); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
    });
  }
  // a dust devil: a sandy swirl, three frames
  function devil(f) {
    return padBake("devil" + f, 30, 0, 200, 420, (g) => {
      for (let i = 0; i < 7; i++) {
        const y = 400 - i * 56, w = 26 + i * 12 + Math.sin(i + f * 2.1) * 6, x = 100 + Math.sin(i * 0.9 + f * 2.1) * 14;
        ell(g, x, y, w, 15 + i * 2); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 4; g.fillStyle = i % 2 ? "rgba(246,210,150,.72)" : "rgba(255,230,190,.72)"; g.fill(); g.stroke();
      }
      for (let i = 0; i < 5; i++) { circ(g, 40 + ((i * 37 + f * 50) % 120), 340 - i * 60, 6); g.fillStyle = "rgba(201,149,96,.8)"; g.fill(); }
    }, 1.2);
  }
  function hawk(g, flap) {   // a little hawk seen from below, gliding or flapping
    const wy = flap ? -16 : 2;
    g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-34, wy - 10, -64, wy + 4); g.quadraticCurveTo(-36, wy + 12, -6, 8); g.closePath(); fs(g, "#c98a5a", 5);
    g.beginPath(); g.moveTo(6, -2); g.quadraticCurveTo(34, wy - 10, 64, wy + 4); g.quadraticCurveTo(36, wy + 12, 6, 8); g.closePath(); fs(g, "#c98a5a", 5);
    g.beginPath(); g.moveTo(-10, 10); g.lineTo(0, 30); g.lineTo(10, 10); g.closePath(); fs(g, "#a9784e", 4);
    ell(g, 0, 2, 12, 16); fs(g, "#f3e2c0", 5);
    circ(g, 0, -14, 10); fs(g, "#f3e2c0", 4.5);
  }

  // ---------- Mr. Picky pass (2026-12-25): a love letter to the Wild West ----------
  // Two more hero pieces you drive under (the RODEO GATE on the ranch straight, the giant HORSESHOE welcome arch into
  // town), the BIG BOOT roadside boot store, and a fuller midground: brown log stables with weathervanes, a log ranch house
  // with chimney smoke, the rodeo grandstand with flags, a little chapel with its bell, the Lucky Strike mine with an ore
  // cart of gold, oil-lantern posts that glow, cactus gardens in bloom, more windmill pumps. All new keys start "wg".
  const STEEL = "#c9d2d8", IRON = "#8d97a0", STONE = "#e8d2b0", STONED = "#cdb08a", TEAD = "#3f9e90";
  // wood grain: soft wavy lines along a plank (x, y, w, h), and a knot or two
  function grain(g, x, y, w, h, k, vert) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = "rgba(122,78,50,.28)"; g.lineWidth = Math.max(1.5, Math.min(w, h) * 0.05);
    const n = 3, L = vert ? h : w, S = vert ? w : h;
    for (let j = 1; j <= n; j++) { g.beginPath(); for (let p = 0; p <= 1.001; p += 0.1) { const a = p * L, b = S * j / (n + 1) + Math.sin(p * 7 + k + j) * S * 0.08; vert ? g.lineTo(x + b, y + a) : g.lineTo(x + a, y + b); } g.stroke(); }
    const kx = vert ? x + w * 0.5 : x + w * (0.3 + ((k * 0.37) % 0.4)), ky = vert ? y + h * (0.3 + ((k * 0.37) % 0.4)) : y + h * 0.5;
    ell(g, kx, ky, vert ? S * 0.12 : S * 0.2, vert ? S * 0.2 : S * 0.12); g.stroke();
    g.restore();
  }
  // a log seen side on (horizontal), with bark grain and round cut ends
  function logH(g, x, y, w, h, col) {
    rr(g, x, y, w, h, h / 2); fs(g, col || WOOD, Math.max(4, h * 0.1)); grain(g, x + h * 0.3, y, w - h * 0.6, h, x * 0.01);
    for (const ex of [x + h * 0.4, x + w - h * 0.4]) { ell(g, ex, y + h / 2, h * 0.34, h * 0.46); fs(g, WOODL, Math.max(3, h * 0.07)); ell(g, ex, y + h / 2, h * 0.14, h * 0.2); g.strokeStyle = WOODD; g.lineWidth = Math.max(2, h * 0.05); g.stroke(); }
  }
  // a log post (vertical) with bark grain, iron bands and a stone footing
  function logV(g, x, y, w, h, bands) {
    rr(g, x, y, w, h, w * 0.35); fs(g, WOOD, Math.max(5, w * 0.08)); grain(g, x, y + w * 0.3, w, h - w * 0.6, x * 0.013, true);
    g.fillStyle = "rgba(255,240,200,.25)"; rr(g, x + w * 0.12, y + w * 0.3, w * 0.16, h - w * 0.6, w * 0.08); g.fill();
    for (const by of bands || []) { rr(g, x - w * 0.06, y + by, w * 1.12, w * 0.22, w * 0.08); fs(g, IRON, Math.max(3, w * 0.06)); for (const bx of [x + w * 0.2, x + w * 0.8]) { circ(g, bx, y + by + w * 0.11, w * 0.04); g.fillStyle = O; g.fill(); } }
  }
  // the house oil lantern (a hurricane lantern): a wire bail, a tin cap, the glass globe lit gold, a tin base. Centre of
  // the globe at x, y; s = its height (about 1.7 s tall overall)
  function hurricane(g, x, y, s, lw) {
    const L = lw || Math.max(2, s * 0.07);
    g.beginPath(); g.arc(x, y - s * 0.55, s * 0.32, Math.PI, 0); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    rr(g, x - s * 0.34, y - s * 0.62, s * 0.68, s * 0.18, s * 0.08); fs(g, "#d35d4a", L);
    g.beginPath(); g.moveTo(x - s * 0.2, y - s * 0.62); g.lineTo(x, y - s * 0.8); g.lineTo(x + s * 0.2, y - s * 0.62); g.closePath(); fs(g, "#d35d4a", L);
    ell(g, x, y, s * 0.36, s * 0.46); fs(g, "#ffe6a0", L);
    ell(g, x, y + s * 0.06, s * 0.2, s * 0.28); g.fillStyle = "#fff6cf"; g.fill();
    ell(g, x, y + s * 0.12, s * 0.07, s * 0.12); g.fillStyle = "#ffb627"; g.fill();
    g.beginPath(); g.moveTo(x - s * 0.44, y - s * 0.4); g.lineTo(x - s * 0.44, y + s * 0.42); g.moveTo(x + s * 0.44, y - s * 0.4); g.lineTo(x + s * 0.44, y + s * 0.42); g.strokeStyle = O; g.lineWidth = L * 0.9; g.stroke();
    rr(g, x - s * 0.42, y + s * 0.38, s * 0.84, s * 0.2, s * 0.08); fs(g, "#d35d4a", L);
    ell(g, x - s * 0.12, y - s * 0.16, s * 0.06, s * 0.14, 0.3); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
  }
  // a soft warm glow (a lantern lit), drawn live: it breathes a little, like a flame
  function glowAt(g, x, y, r, t, ph) {
    if (r < 1.5) return;
    const q = 0.85 + 0.15 * Math.sin(t * 7 + ph) * Math.sin(t * 3.1 + ph * 2), rr2 = r * q;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr2); gr.addColorStop(0, "rgba(255,236,160,.75)"); gr.addColorStop(0.4, "rgba(255,200,110,.3)"); gr.addColorStop(1, "rgba(255,180,90,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr2, 0, Math.PI * 2); g.fill();
  }
  function hlantArt() { return bake(80, 120, (g) => hurricane(g, 40, 70, 58, 4)); }   // 1 cell = 80 x 120; globe at (40, 70)
  // a big gold horseshoe, open end up (for luck) or down (an arch): centre x, y, outer radius r, band b
  function horseshoe(g, x, y, r, b, up, lw) {
    const d = up ? -1 : 1, legs = r * 0.55;
    g.beginPath(); const ri = r - b;
    g.moveTo(x - r, y); g.arc(x, y, r, Math.PI, 0, !up ? false : true);
    g.lineTo(x + r, y + d * legs); g.quadraticCurveTo(x + r + b * 0.15, y + d * (legs + b * 0.5), x + ri - b * 0.05, y + d * (legs + b * 0.35));
    g.lineTo(x + ri, y); g.arc(x, y, ri, 0, Math.PI, !up ? true : false);
    g.lineTo(x - ri + b * 0.05, y + d * (legs + b * 0.35)); g.quadraticCurveTo(x - r - b * 0.15, y + d * (legs + b * 0.5), x - r, y + d * legs); g.closePath();
    fs(g, GOLD, lw);
    g.beginPath(); g.arc(x, y, r - b / 2, Math.PI, 0, !up ? false : true); g.strokeStyle = "#d79a2c"; g.lineWidth = b * 0.14; g.stroke();   // the groove
    for (let k = 0; k < 8; k++) { const a = Math.PI + (k + 0.5) / 8 * Math.PI, ax = x + Math.cos(a) * (r - b / 2), ay = y + (up ? -1 : 1) * Math.sin(a) * (r - b / 2); rr(g, ax - b * 0.09, ay - b * 0.13, b * 0.18, b * 0.26, b * 0.06); g.fillStyle = "#8a5a2a"; g.fill(); }
    g.beginPath(); if (up) g.arc(x, y, r - b * 0.2, Math.PI * 0.6, Math.PI * 0.85); else g.arc(x, y, r - b * 0.2, Math.PI * 1.15, Math.PI * 1.45); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = b * 0.12; g.stroke();
  }
  function cactusPot(g, x, y, s) { rr(g, x - 22 * s, y - 30 * s, 44 * s, 30 * s, 8 * s); fs(g, "#e98a62", 4); rr(g, x - 12 * s, y - 78 * s, 24 * s, 52 * s, 12 * s); fs(g, CACT, 4); circ(g, x, y - 80 * s, 7 * s); fs(g, PINK, 3); }

  // THE RODEO GATE: two great log posts with iron bands, a double log beam, the GULCH RODEO board crowned by a gold
  // horseshoe, wagon wheels on the post tops, bunting under the beam; two oil lanterns and a HOWDY board hang live.
  // 1600 x 1300 for 5400 world (posts at 1.65 road half-widths).
  const RG = { w: 1600, h: 1300, lamps: [[430, 470], [1170, 470]], howdy: [800, 470] };
  function rodeoGate() {
    return bake(RG.w, RG.h, (g) => {
      for (const x of [205, 1395]) shadow(g, x, 1290, 120, 12);
      for (const x of [205, 1395]) { rr(g, x - 86, 1210, 172, 80, 14); fs(g, STONE, 7); for (const [dx, dy] of [[-40, 1240], [30, 1262], [10, 1228]]) { ell(g, x + dx, dy, 22, 9); g.strokeStyle = STONED; g.lineWidth = 4; g.stroke(); } }
      for (const x of [205, 1395]) logV(g, x - 55, 250, 110, 980, [360, 700, 900]);
      logH(g, 70, 340, 1460, 78); logH(g, 120, 418, 1360, 54, WOODL);
      // the bunting under the beam
      const yAt = (x) => 470 + Math.sin((x - 160) / 1280 * Math.PI) * 90;
      g.beginPath(); for (let x = 160; x <= 1440; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = [CORAL, YEL, TEAL, PINK, BLUE, BOOT];
      for (let i = 0; i < 16; i++) { const x = 205 + i * 78, y = yAt(x); if (Math.abs(x - 800) < 90) continue; g.beginPath(); g.moveTo(x - 28, y); g.lineTo(x + 28, yAt(x + 28)); g.lineTo(x, y + 64); g.closePath(); fs(g, cols[i % 6], 4.5); circ(g, x, y + 22, 6); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); }
      // a lasso coiled round the left post, a lucky horseshoe nailed to the right
      for (let k = 0; k < 3; k++) { ell(g, 205, 820 + k * 16, 70, 22); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 8; g.stroke(); }
      horseshoe(g, 1395, 640, 46, 22, true, 4);
      // the board, ropes to the beam, the gold horseshoe on top
      for (const x of [560, 1040]) { g.beginPath(); g.moveTo(x, 340); g.lineTo(x, 300); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 6; g.stroke(); }
      rr(g, 480, 150, 640, 170, 30); fs(g, "#a9784e", 10); rr(g, 504, 172, 592, 126, 20); fs(g, WOODL, 6); grain(g, 510, 176, 580, 118, 3);
      words(g, "GULCH RODEO", 800, 236, 520, 76, BOOT);
      for (const x of [534, 1066]) { A.star(g, x, 236, 26, 11); fs(g, GOLDL, 5); }
      horseshoe(g, 800, 96, 92, 38, true, 7);
      A.star(g, 800, 62, 20, 9); fs(g, CREAM, 4);
      // wagon wheels standing on the post tops
      for (const x of [205, 1395]) {
        circ(g, x, 196, 92); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 15; g.stroke();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6 + 0.2; g.beginPath(); g.moveTo(x + Math.cos(a) * 84, 196 + Math.sin(a) * 84); g.lineTo(x - Math.cos(a) * 84, 196 - Math.sin(a) * 84); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 5; g.stroke(); }
        circ(g, x, 196, 20); fs(g, WOODD, 6);
      }
      // flowering barrel cacti and a hay bale at the feet
      for (const x of [70, 1530]) { ell(g, x, 1250, 50, 44); fs(g, CACT, 6); circ(g, x, 1210, 12); fs(g, PINK, 4); circ(g, x - 22, 1218, 9); fs(g, YEL, 3.5); }
      baleAt(g, 300, 1200, 130, 80); baleAt(g, 1170, 1200, 130, 80);
    }, 0.85);
  }
  function howdyBoard() { return bake(300, 200, (g) => { for (const x of [70, 230]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 70); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); } rr(g, 20, 66, 260, 120, 22); fs(g, CORAL, 8); rr(g, 34, 80, 232, 92, 14); fs(g, CREAM, 5); words(g, "HOWDY!", 150, 126, 200, 54, BOOT); }); }

  // THE HORSESHOE ARCH: a giant gold horseshoe standing over the road into town (legs on stone plinths), nail holes and
  // its groove; WELCOME board swinging on chains under it (live); lanterns on the plinths glowing. 1500 x 1400, 5000 world.
  const WA = { w: 1500, h: 1400, board: [750, 300], lamps: [[120, 1150], [1380, 1150]] };
  function welcomeArch() {
    return bake(WA.w, WA.h, (g) => {
      for (const x of [120, 1380]) { shadow(g, x, 1392, 104, 12); rr(g, x - 100, 1230, 200, 160, 16); fs(g, STONE, 8); rr(g, x - 108, 1214, 216, 36, 12); fs(g, STONED, 6);
        for (const [dx, dy, w] of [[-60, 1290, 50], [20, 1320, 64], [-10, 1360, 40], [60, 1270, 30]]) { rr(g, x + dx, dy, w, 22, 8); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; g.stroke(); }
        rr(g, x - 6, 1080, 12, 140, 4); fs(g, IRON, 4); }
      // the horseshoe, open end down: outer radius 680, band 150, centre (750, 720); legs run down to the plinths
      const C = 750, CY = 730, R = 690, B = 150;
      g.beginPath(); g.moveTo(C - R, 1220); g.lineTo(C - R, CY); g.arc(C, CY, R, Math.PI, 0); g.lineTo(C + R, 1220);
      g.quadraticCurveTo(C + R - B / 2, 1250, C + R - B, 1220); g.lineTo(C + R - B, CY); g.arc(C, CY, R - B, 0, Math.PI, true); g.lineTo(C - R + B, 1220); g.quadraticCurveTo(C - R + B / 2, 1250, C - R, 1220); g.closePath(); fs(g, GOLD, 12);
      g.beginPath(); g.moveTo(C - R + B / 2, 1200); g.lineTo(C - R + B / 2, CY); g.arc(C, CY, R - B / 2, Math.PI, 0); g.lineTo(C + R - B / 2, 1200); g.strokeStyle = "#d79a2c"; g.lineWidth = 22; g.stroke();
      for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI, ax = C + Math.cos(a) * (R - B / 2), ay = CY + Math.sin(a) * (R - B / 2); rr(g, ax - 14, ay - 20, 28, 40, 9); fs(g, "#8a5a2a", 4); }
      for (const x of [C - R + B / 2, C + R - B / 2]) for (const y of [900, 1080]) { rr(g, x - 14, y - 20, 28, 40, 9); fs(g, "#8a5a2a", 4); }
      g.beginPath(); g.arc(C, CY, R - 26, Math.PI * 1.12, Math.PI * 1.42); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 18; g.stroke();
      g.beginPath(); g.moveTo(C - R + 22, 1160); g.lineTo(C - R + 22, CY + 40); g.stroke();
      A.star(g, C, CY - R + B / 2, 46, 20); fs(g, CREAM, 6);
      for (const x of [C - 120, C + 120]) { g.strokeStyle = O; g.lineWidth = 6; for (let y = CY - R + B + 6; y < 300; y += 30) { ell(g, x, y + 12, 9, 14); g.stroke(); } }
      // cacti and flowers round the plinths
      for (const [x, d] of [[120, 1], [1380, -1]]) { rr(g, x + d * 150 - 20, 1160, 40, 230, 20); fs(g, CACT, 6); rr(g, x + d * 150 - d * 60 - 14, 1220, 28, 80, 14); fs(g, CACT, 5); circ(g, x + d * 150, 1156, 13); fs(g, PINK, 4);
        for (let k = 0; k < 4; k++) { circ(g, x - d * 40 + d * k * 30, 1384, 11); fs(g, [YEL, CORAL, PINK, "#ffb627"][k], 3.5); } }
    }, 0.85);
  }
  function welcomeBoard() {
    return bake(760, 270, (g) => {
      rr(g, 20, 20, 720, 230, 34); fs(g, "#a9784e", 9); rr(g, 44, 42, 672, 186, 24); fs(g, WOODL, 6); grain(g, 50, 46, 660, 178, 7);
      words(g, "WELCOME TO", 380, 88, 420, 44, SOFT); words(g, "TUMBLEWEED GULCH", 380, 162, 620, 70, BOOT);
      for (const x of [86, 674]) { A.star(g, x, 135, 26, 11); fs(g, GOLDL, 5); }
    });
  }

  // THE BIG BOOT: the boot store is a giant cowboy boot (a proper roadside attraction): tooled scrolls and a star inlay on
  // the shaft, the pull straps, round windows, a door in the toe, BIG BOOT in gold, the welt stitched; a spur on the heel
  // whose rowel turns (live). A boardwalk out front with barrels and a boot-shaped cactus pot. 1000 x 1150, 3400 world.
  const BB = { w: 1000, h: 1150, rowel: [96, 1010, 62] };
  function bigBoot() {
    return bake(BB.w, BB.h, (g) => {
      shadow(g, 520, 1136, 470, 14);
      rr(g, 40, 1070, 920, 66, 10); fs(g, WOOD, 7);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (let x = 100; x < 940; x += 64) { g.beginPath(); g.moveTo(x, 1076); g.lineTo(x, 1130); g.stroke(); }
      const s = 9, X0 = 104, Y0 = 1070;
      g.save(); g.translate(X0, Y0); g.scale(s, s);
      const L = 9 / s;
      // (round 2 tail, Jaime: lines poked out past the boot and the big areas were plain): every seam, stitch and scroll is
      // now drawn INSIDE the boot's own shape, and the leather has real work on it: a tooled teal top with scalloped
      // stitching, a gold scroll-and-star panel, tooled curls down the shaft, creases at the ankle, a shaded heel counter,
      // stitched rows across the toe, the welt stitched round the sole, a lit edge down the front, worn speckles
      const bootPath = () => { g.beginPath(); g.moveTo(6, -100); g.lineTo(10, -36); g.quadraticCurveTo(4, -14, 8, 0); g.lineTo(28, 0); g.lineTo(32, -6); g.lineTo(80, -6);
        g.quadraticCurveTo(99, -6, 96, -14); g.quadraticCurveTo(84, -22, 62, -26); g.quadraticCurveTo(48, -30, 46, -46); g.lineTo(48, -100); g.quadraticCurveTo(27, -86, 6, -100); g.closePath(); };
      bootPath(); g.fillStyle = BOOT; g.fill();
      g.save(); bootPath(); g.clip();
      const seam1 = () => { g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(27, -52, 50, -60); };
      const seam2 = () => { g.beginPath(); g.moveTo(36, -42); g.quadraticCurveTo(60, -30, 100, -17); };
      seam1(); g.lineTo(50, -110); g.lineTo(0, -110); g.closePath(); g.fillStyle = TEAL; g.fill();   // the shaft, a teal top
      seam2(); g.lineTo(100, 0); g.lineTo(36, 0); g.closePath(); g.fillStyle = BOOTL; g.fill();   // the toe cap
      g.fillStyle = "rgba(90,40,20,.22)"; g.fillRect(4, -100, 7, 100);   // the back of the shaft in shade
      g.beginPath(); g.ellipse(14, -10, 14, 22, 0, 0, Math.PI * 2); g.fillStyle = "rgba(90,40,20,.2)"; g.fill();   // the heel counter
      g.fillStyle = "rgba(255,240,210,.28)"; g.fillRect(41, -98, 4, 52);   // the lit front edge
      g.fillStyle = "rgba(255,240,210,.18)"; g.beginPath(); g.ellipse(74, -14, 16, 4, -0.2, 0, Math.PI * 2); g.fill();   // the shine on the toe
      g.fillStyle = "rgba(90,40,20,.12)"; for (let k = 0; k < 40; k++) { const x = 10 + (k * 37) % 84, y = -4 - (k * 53) % 92; g.fillRect(x, y, 0.9, 0.9); }   // worn speckles
      // the teal top: a scalloped stitch line under its rim, a tooled diamond row
      g.strokeStyle = CREAM; g.lineWidth = L * 0.4; g.setLineDash([1.2, 1]);
      g.beginPath(); for (let x = 8; x < 48; x += 5) g.arc(x + 2.5, -95, 2.5, Math.PI, 0, true); g.stroke();
      g.beginPath(); g.moveTo(2, -63); g.quadraticCurveTo(27, -55, 50, -63); g.stroke();
      g.setLineDash([]);
      for (let x = 12; x < 46; x += 6) { g.beginPath(); g.moveTo(x, -70); g.lineTo(x + 1.6, -72.4); g.lineTo(x + 3.2, -70); g.lineTo(x + 1.6, -67.6); g.closePath(); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); }
      // the gold scroll panel and the star inlay
      g.setLineDash([1.6, 1.4]); g.strokeStyle = YEL; g.lineWidth = L * 0.55;
      g.beginPath(); g.moveTo(14, -90); g.bezierCurveTo(30, -84, 16, -76, 27, -74); g.moveTo(42, -90); g.bezierCurveTo(26, -84, 40, -76, 29, -74); g.stroke();
      // the stitched rows across the toe, the welt round the sole, the seams
      g.beginPath(); for (const k of [0, 1, 2]) { g.moveTo(50 + k * 7, -26 + k * 2); g.quadraticCurveTo(64 + k * 6, -17 + k, 84 + k * 2, -15 + k * 1.4); } g.stroke();
      g.beginPath(); g.moveTo(11, -3.5); g.lineTo(28, -3.5); g.moveTo(33, -8.5); g.lineTo(82, -8.5); g.quadraticCurveTo(93, -9.5, 93, -13); g.stroke();
      g.setLineDash([]);
      seam1(); g.strokeStyle = O; g.lineWidth = L * 0.7; g.stroke(); seam2(); g.stroke();
      // tooled curls down the lower shaft, each wholly inside the boot
      g.strokeStyle = GOLDL; g.lineWidth = L * 0.5;
      for (const [x, y, d] of [[19, -48, 1], [36, -48, -1], [27, -38, 1]]) { g.beginPath(); for (let an = 0; an < Math.PI * 2.6; an += 0.25) { const r = 0.5 + an * 0.75; g.lineTo(x + d * Math.cos(an) * r, y - Math.sin(an) * r); } g.stroke(); }
      g.strokeStyle = "rgba(90,40,20,.35)"; g.lineWidth = L * 0.4;   // creases at the ankle
      for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(34 + k * 2, -36 + k * 3); g.quadraticCurveTo(40 + k * 2, -38 + k * 3, 46 + k * 3, -33 + k * 3); g.stroke(); }
      A.star(g, 27, -81, 5.5, 2.4); fs(g, GOLDL, L * 0.5);
      g.fillStyle = DARK; g.fillRect(28, -3, 70, 3);   // the sole's edge
      g.restore();
      bootPath(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
      rr(g, 8, -7, 22, 8, 2); fs(g, DARK, L * 0.8);   // the heel
      g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(10, -6, 18, 1.6);
      // the pull straps
      for (const x of [10, 42]) { rr(g, x - 2, -108, 6, 12, 2.5); fs(g, BOOTL, L * 0.6); }
      g.restore();
      // round windows on the shaft, the toe door, the sign
      for (const [x, y] of [[238, 640], [306, 520]]) { circ(g, x, y, 36); fs(g, "#a8dcf0", 6); g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x + 36, y); g.moveTo(x, y - 36); g.lineTo(x, y + 36); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(616, 1018); g.lineTo(616, 900); g.arc(676, 900, 60, Math.PI, 0); g.lineTo(736, 1018); g.closePath(); fs(g, TEAL, 7); circ(g, 720, 960, 6); g.fillStyle = GOLD; g.fill();
      rr(g, 184, 330, 300, 90, 18); fs(g, "#7a5545", 7); words(g, "BIG BOOT", 334, 377, 260, 56, GOLDL);   // inside the shaft
      windowBox(g, 800, 940, 56, 50, CORAL);
      // the spur strap round the heel (the rowel itself turns live)
      g.beginPath(); g.moveTo(108, 1000); g.quadraticCurveTo(146, 980, 226, 990); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = STEEL; g.lineWidth = 10; g.stroke();
      g.beginPath(); g.moveTo(116, 1004); g.lineTo(BB.rowel[0] + 10, BB.rowel[1]); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = STEEL; g.lineWidth = 7; g.stroke();
      // on the boardwalk: barrels, a boot cactus pot, a lantern post, a little bench
      barrelAt(g, 820, 1012, 1); barrelAt(g, 872, 1020, 0.9);
      g.beginPath(); g.moveTo(560, 1068); g.quadraticCurveTo(550, 1040, 562, 1030); g.lineTo(566, 1000); g.lineTo(590, 1000); g.lineTo(590, 1040); g.quadraticCurveTo(612, 1044, 616, 1068); g.closePath(); fs(g, BOOTL, 4);
      rr(g, 572, 950, 14, 52, 7); fs(g, CACT, 3.5); circ(g, 579, 948, 6); fs(g, PINK, 3);
      rr(g, 476, 1036, 70, 12, 4); fs(g, WOOD, 4); rr(g, 482, 1048, 8, 20, 3); fs(g, WOOD, 3); rr(g, 532, 1048, 8, 20, 3); fs(g, WOOD, 3);
    }, 1);
  }
  function rowelArt() { return bake(140, 140, (g) => { g.translate(70, 70); A.star(g, 0, 0, 62, 22); fs(g, STEEL, 5); circ(g, 0, 0, 14); fs(g, GOLD, 4); }); }

  // a brown log stable (Jaime: no red barns, ever): honey-wood lap boards on a stone footing, a timber frame, a low
  // cedar-shingle gable with a scalloped barge board, two arched brown half doors, a hay loft window, a lantern; the
  // weathervane on the ridge turns (live). 720 x 640, 2700 world.
  const BN = { w: 720, h: 640, vane: [360, 92] };
  const HONEY = "#e6b77a", CEDAR = "#9a6a48", CEDARD = "#7f5438";
  function stable() {
    return bake(BN.w, BN.h, (g) => {
      shadow(g, 360, 628, 340, 12);
      const body = () => { g.beginPath(); g.moveTo(70, 610); g.lineTo(70, 300); g.lineTo(360, 150); g.lineTo(650, 300); g.lineTo(650, 610); g.closePath(); };
      body(); g.fillStyle = HONEY; g.fill(); g.save(); body(); g.clip();
      for (let y = 150; y < 610; y += 34) { g.fillStyle = "rgba(150,95,50,.22)"; g.fillRect(70, y + 26, 580, 8); g.fillStyle = "rgba(255,240,210,.22)"; g.fillRect(70, y, 580, 6); }   // lap boards (each board's shadowed lower lip)
      grain(g, 80, 320, 560, 280, 4);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      rr(g, 50, 600, 620, 30, 8); fs(g, STONE, 6); for (let x = 60; x < 660; x += 56) { rr(g, x, 604, 48, 22, 8); g.strokeStyle = STONED; g.lineWidth = 3; g.stroke(); }
      for (const x of [62, 642]) { rr(g, x - 14, 290, 28, 320, 6); fs(g, CEDAR, 6); }   // the timber frame
      rr(g, 60, 300, 600, 24, 6); fs(g, CEDAR, 6);
      // the low gable roof: cedar shingles, a scalloped barge board
      const roof = () => { g.beginPath(); g.moveTo(360, 110); g.lineTo(700, 312); g.lineTo(676, 336); g.lineTo(360, 156); g.lineTo(44, 336); g.lineTo(20, 312); g.closePath(); };
      roof(); g.fillStyle = CEDAR; g.fill(); g.save(); roof(); g.clip(); for (let y = 100; y < 340; y += 22) for (let x = (y / 22) % 2 ? 0 : 20; x < 720; x += 40) { g.beginPath(); g.arc(x, y + 20, 20, 0, Math.PI); g.strokeStyle = CEDARD; g.lineWidth = 3; g.stroke(); } g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (let k = 0; k < 9; k++) for (const d of [-1, 1]) { const q = (k + 0.5) / 9, x = 360 + d * q * 310, y = 158 + q * 176; g.beginPath(); g.arc(x, y + 6, 10, 0, Math.PI); g.fillStyle = CEDARD; g.fill(); }
      // the hay loft window
      rr(g, 310, 196, 100, 84, 10); fs(g, CEDAR, 6); rr(g, 322, 208, 76, 62, 6); fs(g, "#6a4632", 4);
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(328 + k * 20, 270); g.quadraticCurveTo(332 + k * 20, 244, 324 + k * 20 + (k % 2 ? 12 : -4), 236); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#f6d27e"; g.lineWidth = 3.5; g.stroke(); }
      // two arched half doors (split across the middle, like a stable's), brown, with iron hinges
      for (const x of [200, 380]) {
        g.beginPath(); g.moveTo(x, 600); g.lineTo(x, 430); g.arc(x + 70, 430, 70, Math.PI, 0); g.lineTo(x + 140, 600); g.closePath(); fs(g, CEDAR, 7);
        g.save(); g.clip(); g.strokeStyle = CEDARD; g.lineWidth = 4; for (let xx = x + 28; xx < x + 140; xx += 28) { g.beginPath(); g.moveTo(xx, 350); g.lineTo(xx, 600); g.stroke(); } g.restore();
        rr(g, x - 4, 494, 148, 16, 5); fs(g, WOODD, 4);
        for (const y of [452, 560]) { rr(g, x + 8, y, 40, 10, 4); fs(g, IRON, 3); }
      }
      horseshoe(g, 360, 342, 22, 10, true, 3);
      g.beginPath(); g.moveTo(600, 360); g.lineTo(600, 388); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); hurricane(g, 600, 416, 40, 4);
      baleAt(g, 30, 550, 110, 66); baleAt(g, 590, 550, 110, 66);
      rr(g, 354, 72, 12, 44, 4); fs(g, IRON, 4);
    }, 1.1);
  }
  function vaneArt() { return bake(200, 80, (g) => { g.beginPath(); g.moveTo(20, 40); g.lineTo(170, 40); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(190, 40); g.lineTo(160, 22); g.lineTo(160, 58); g.closePath(); fs(g, IRON, 4); g.beginPath(); g.moveTo(20, 40); g.lineTo(46, 14); g.lineTo(62, 14); g.lineTo(44, 40); g.lineTo(62, 66); g.lineTo(46, 66); g.closePath(); fs(g, GOLD, 4); A.star(g, 100, 40, 20, 8); fs(g, GOLDL, 4); }); }
  // a log ranch house: round-ended logs, a shingle roof, a stone chimney (smoke live), a porch with a rocking chair and a
  // lantern, flower boxes, a horseshoe over the door. 660 x 480, 2300 world.
  const RH = { w: 660, h: 480, chim: [520, 70], lamp: [430, 300] };
  function ranchHouse() {
    return bake(RH.w, RH.h, (g) => {
      shadow(g, 330, 470, 310, 10);
      rr(g, 490, 70, 64, 230, 8); fs(g, STONE, 6); for (let y = 96; y < 290; y += 34) for (let x = 494 + ((y / 34) % 2) * 14; x < 550; x += 28) { rr(g, x, y, 24, 28, 6); g.strokeStyle = STONED; g.lineWidth = 3; g.stroke(); }
      for (let k = 0; k < 7; k++) logH(g, 40, 190 + k * 36, 520, 38, k % 2 ? WOODL : WOOD);
      g.beginPath(); g.moveTo(10, 210); g.lineTo(290, 70); g.lineTo(590, 210); g.lineTo(560, 220); g.lineTo(290, 98); g.lineTo(40, 220); g.closePath(); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(40, 214); g.lineTo(290, 96); g.lineTo(560, 214); g.closePath(); fs(g, "#f7b98a", 6);
      g.save(); g.clip(); g.strokeStyle = "rgba(122,60,40,.25)"; g.lineWidth = 4; for (let y = 120; y < 214; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(660, y); g.stroke(); } g.restore();
      for (const x of [110, 470]) windowBox(g, x - 40, 270, 80, 70, TEAL);
      for (const x of [110, 470]) { rr(g, x - 50, 344, 100, 24, 6); fs(g, WOODD, 4); for (let k = 0; k < 4; k++) { circ(g, x - 34 + k * 22, 340, 10); fs(g, [PINK, YEL, CORAL, CREAM][k], 3); } }
      rr(g, 250, 280, 90, 168, [10, 10, 0, 0]); fs(g, "#8a5a46", 6); circ(g, 324, 368, 6); g.fillStyle = GOLD; g.fill();
      horseshoe(g, 295, 262, 18, 8, true, 3);
      // the porch: a roof on posts, a rocking chair, a lantern
      for (const x of [30, 600]) { rr(g, x - 10, 226, 20, 226, 5); fs(g, WOODL, 4); }
      rr(g, 10, 440, 620, 28, 6); fs(g, WOOD, 6); grain(g, 14, 442, 612, 24, 2);
      g.beginPath(); g.moveTo(370, 444); g.quadraticCurveTo(400, 456, 440, 444); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 4; g.stroke();
      rr(g, 380, 360, 50, 80, 8); fs(g, WOOD, 5); rr(g, 376, 400, 60, 14, 5); fs(g, CORAL, 4);
      g.beginPath(); g.moveTo(RH.lamp[0], 230); g.lineTo(RH.lamp[0], 262); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); hurricane(g, RH.lamp[0], 290, 40, 4);
    }, 1.1);
  }
  // the rodeo grandstand: five tiers of benches with cushions, a scalloped roof on posts, bunting on the front rail, the
  // announcer's booth with its RODEO board; flags fly on the roof (live). 1400 x 520, 4800 world.
  const GS = { w: 1400, h: 520, flags: [[120, 120], [500, 104], [900, 104], [1280, 120]] };
  function grandstand() {
    return bake(GS.w, GS.h, (g) => {
      shadow(g, 700, 510, 680, 10);
      for (let k = 0; k < 5; k++) { const y = 470 - k * 56, x0 = 60 + k * 20; rr(g, x0, y - 14, 1280 - k * 40, 22, 6); fs(g, WOODL, 5); grain(g, x0 + 10, y - 12, 1260 - k * 40, 18, k);
        rr(g, x0, y + 8, 1280 - k * 40, 30, 4); fs(g, WOOD, 4);
        for (let c = 0; c < 18; c++) { const cx = x0 + 50 + c * 66; if (cx > x0 + 1240 - k * 40) break; if ((c * 7 + k * 3) % 5 < 2) { rr(g, cx - 18, y - 26, 36, 14, 6); fs(g, [CORAL, TEAL, YEL, PINK, BLUE][(c + k) % 5], 3); } } }
      for (let x = 80; x <= 1320; x += 155) { rr(g, x - 9, 150, 18, 350, 5); fs(g, WOODD, 4); }
      g.beginPath(); g.moveTo(30, 170); g.lineTo(80, 110); g.lineTo(1320, 110); g.lineTo(1370, 170); g.closePath(); fs(g, CORAL, 7);
      g.beginPath(); g.moveTo(30, 170); for (let i = 0; i < 24; i++) g.arc(58 + i * 56, 170, 28, Math.PI, 0, true); g.lineTo(1370, 170); fs(g, CREAM, 4);
      rr(g, 600, 30, 200, 100, 12); fs(g, "#bfe3dc", 6); rr(g, 620, 48, 160, 50, 8); fs(g, "#a8dcf0", 4); words(g, "RODEO", 700, 116, 150, 30, BOOT);
      g.beginPath(); g.moveTo(586, 40); g.lineTo(700, 10); g.lineTo(814, 40); g.closePath(); fs(g, TEAL, 5);
      // the front rail with bunting
      rr(g, 40, 488, 1320, 16, 6); fs(g, WOODD, 4);
      const yAt = (x) => 490 + Math.sin(((x - 40) / 200) * Math.PI) * 16;
      for (let x = 60; x < 1350; x += 50) { g.beginPath(); g.moveTo(x - 20, 492); g.lineTo(x + 20, 492); g.lineTo(x, yAt(x) + 14); g.closePath(); fs(g, [YEL, CORAL, TEAL, PINK][((x - 60) / 50) % 4], 3); }
      horseshoe(g, 1340, 230, 26, 12, true, 3); horseshoe(g, 60, 230, 26, 12, true, 3);
    }, 1);
  }
  // a little white chapel: clapboards, a round window, the steeple with its belfry (the bell swings, live) and a gold
  // star, a picket fence and flowers. 520 x 760, 1800 world.
  const CH = { w: 520, h: 760, bell: [260, 236] };
  function chapel() {
    return bake(CH.w, CH.h, (g) => {
      shadow(g, 260, 750, 240, 9);
      rr(g, 90, 380, 340, 360, 8); fs(g, CREAM, 8);
      g.strokeStyle = "rgba(122,78,50,.16)"; g.lineWidth = 3; for (let y = 410; y < 736; y += 24) { g.beginPath(); g.moveTo(96, y); g.lineTo(424, y); g.stroke(); }
      g.beginPath(); g.moveTo(60, 400); g.lineTo(260, 270); g.lineTo(460, 400); g.closePath(); fs(g, TEAL, 7);
      rr(g, 200, 160, 120, 170, 6); fs(g, CREAM, 6); g.beginPath(); g.moveTo(214, 300); g.lineTo(214, 230); g.arc(260, 230, 46, Math.PI, 0); g.lineTo(306, 300); g.closePath(); fs(g, "#7a4e3a", 5);
      g.beginPath(); g.moveTo(186, 166); g.lineTo(260, 40); g.lineTo(334, 166); g.closePath(); fs(g, CORAL, 7);
      A.star(g, 260, 30, 22, 9); fs(g, GOLDL, 5);
      circ(g, 260, 470, 46); fs(g, "#ffd0dc", 6); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(260, 470); g.lineTo(260 + Math.cos(a) * 46, 470 + Math.sin(a) * 46); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); } circ(g, 260, 470, 12); fs(g, YEL, 3);
      g.beginPath(); g.moveTo(210, 740); g.lineTo(210, 620); g.arc(260, 620, 50, Math.PI, 0); g.lineTo(310, 740); g.closePath(); fs(g, CORAL, 7); g.beginPath(); g.moveTo(260, 570); g.lineTo(260, 740); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const x of [130, 390]) { rr(g, x - 26, 560, 52, 90, [26, 26, 4, 4]); fs(g, "#a8dcf0", 5); }
      for (let x = 14; x < 510; x += 34) { if (x > 190 && x < 330) continue; g.beginPath(); g.moveTo(x, 750); g.lineTo(x, 700); g.lineTo(x + 10, 688); g.lineTo(x + 20, 700); g.lineTo(x + 20, 750); g.closePath(); fs(g, CREAM, 3.5); }
      rr(g, 10, 716, 180, 10, 3); fs(g, CREAM, 3); rr(g, 330, 716, 180, 10, 3); fs(g, CREAM, 3);
      for (let k = 0; k < 8; k++) { circ(g, 40 + k * 60 + (k > 3 ? 40 : 0), 742, 10); fs(g, [PINK, YEL, CORAL, "#c7a6f0"][k % 4], 3); }
    }, 1.1);
  }
  // the Lucky Strike mine: a mound of layered red rock (ledges, cracks, scrub), a timber portal with a dark mouth and a
  // lantern inside (glowing, live), rails out to an ore cart heaped with gold, a pickaxe. 820 x 560, 2700 world.
  const MN = { w: 820, h: 560, lamp: [400, 330] };
  function mine() {
    return bake(MN.w, MN.h, (g) => {
      shadow(g, 410, 550, 400, 10);
      const mound = () => { g.beginPath(); g.moveTo(10, 556); g.quadraticCurveTo(30, 300, 170, 230); g.lineTo(250, 150); g.quadraticCurveTo(330, 90, 460, 110); g.lineTo(560, 170); g.quadraticCurveTo(720, 220, 770, 380); g.quadraticCurveTo(800, 470, 812, 556); g.closePath(); };
      mound(); g.fillStyle = RED; g.fill(); g.save(); mound(); g.clip(); rockLayers(g, 820, 560, 140, 5);
      g.restore(); mound(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      scrub(g, 220, 160, 1); scrub(g, 600, 200, 0.9); scrub(g, 720, 330, 0.8);
      // the portal
      g.beginPath(); g.moveTo(300, 556); g.lineTo(300, 330); g.quadraticCurveTo(400, 250, 500, 330); g.lineTo(500, 556); g.closePath(); fs(g, "#4a3028", 6);
      for (const x of [280, 492]) { rr(g, x, 300, 28, 256, 6); fs(g, WOOD, 6); grain(g, x, 300, 28, 256, x, true); }
      rr(g, 262, 280, 276, 34, 8); fs(g, WOOD, 6); grain(g, 262, 280, 276, 34, 5);
      rr(g, 320, 210, 160, 56, 10); fs(g, WOODL, 5); words(g, "LUCKY STRIKE", 400, 238, 140, 22, BOOT);
      g.beginPath(); g.moveTo(400, 314); g.lineTo(400, 300); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); hurricane(g, MN.lamp[0], MN.lamp[1], 34, 3.5);
      // the rails and the ore cart
      for (const x of [360, 440]) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x + (x - 400) * 2.6, 556); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 4; g.stroke(); }
      for (let k = 0; k < 4; k++) { const y = 480 + k * 22, hw = 50 + k * 34; rr(g, 400 - hw, y, hw * 2, 9, 3); fs(g, WOODD, 3); }
      g.beginPath(); g.moveTo(300, 452); g.lineTo(316, 512); g.lineTo(484, 512); g.lineTo(500, 452); g.closePath(); fs(g, IRON, 6);
      for (const [x, y, r] of [[340, 446, 22], [380, 436, 26], [424, 440, 24], [462, 448, 20], [400, 424, 18]]) { circ(g, x, y, r); fs(g, GOLD, 4); circ(g, x - r * 0.3, y - r * 0.3, r * 0.3); g.fillStyle = "#fff3b0"; g.fill(); }
      g.beginPath(); g.moveTo(440, 420); g.lineTo(452, 398); g.lineTo(464, 420); g.lineTo(452, 434); g.closePath(); fs(g, "#8fd6f0", 3);
      for (const x of [340, 460]) { circ(g, x, 518, 18); fs(g, "#5b4a46", 5); circ(g, x, 518, 6); fs(g, IRON, 2.5); }
      g.beginPath(); g.moveTo(560, 552); g.lineTo(620, 420); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(584, 410); g.quadraticCurveTo(624, 396, 660, 430); g.lineTo(648, 438); g.quadraticCurveTo(622, 416, 590, 424); g.closePath(); fs(g, STEEL, 4);
      barrelAt(g, 150, 490, 1); barrelAt(g, 204, 500, 0.85);
    }, 1.0);
  }
  // layered sandstone for a rock face (inside a clip): ledges with a lit lip and a shaded under-edge (so a band reads as a
  // step in the rock, not a stripe), cracks, pebbly patches and a few bright facets; top = where the first ledge starts
  function rockLayers(g, w, h, top, k) {
    const cols = ["#f4ad80", "#e98a62", "#f6c49a", "#de7a55", "#f0a070", "#e48a60"];
    for (let j = 0; j < 7; j++) {
      const y = top + j * (h - top) / 6.2, th = (h - top) / 7.5;
      const edge = (x) => y + Math.sin(x * 0.013 + j * 2 + k) * th * 0.25 + Math.sin(x * 0.041 + j) * th * 0.1;
      g.beginPath(); g.moveTo(0, edge(0)); for (let x = 0; x <= w; x += 20) g.lineTo(x, edge(x)); g.lineTo(w, edge(w) + th); for (let x = w; x >= 0; x -= 20) g.lineTo(x, edge(x) + th * (0.8 + 0.2 * Math.sin(x * 0.02 + j))); g.closePath(); g.fillStyle = cols[(j + k) % cols.length]; g.fill();
      g.beginPath(); for (let x = 0; x <= w; x += 20) g.lineTo(x, edge(x)); g.strokeStyle = "rgba(255,236,200,.55)"; g.lineWidth = Math.max(3, th * 0.08); g.stroke();   // the lit lip
      g.beginPath(); for (let x = 0; x <= w; x += 20) g.lineTo(x, edge(x) + Math.max(4, th * 0.1)); g.strokeStyle = "rgba(122,60,40,.32)"; g.lineWidth = Math.max(3, th * 0.12); g.stroke();   // its shadow
    }
    let sd = 11 + k * 7; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    g.strokeStyle = "rgba(122,60,40,.42)"; g.lineWidth = Math.max(3, w * 0.006);
    for (let n = 0; n < 7; n++) { const x = r() * w, y = top + r() * (h - top) * 0.8, l = 30 + r() * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 20, y + l * 0.5); g.lineTo(x + (r() - 0.5) * 30, y + l); g.stroke(); }
    for (let n = 0; n < 10; n++) { const x = r() * w, y = top + r() * (h - top); ell(g, x, y, 8 + r() * 14, 5 + r() * 6); g.fillStyle = n % 2 ? "rgba(255,240,210,.3)" : "rgba(122,60,40,.2)"; g.fill(); }
  }
  // a tuft of desert scrub growing out of a ledge
  function scrub(g, x, y, s) { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.35; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 20 * s, x + Math.cos(a) * 26 * s, y + Math.sin(a) * 30 * s); g.strokeStyle = O; g.lineWidth = 8 * s; g.stroke(); g.strokeStyle = "#9ccf7a"; g.lineWidth = 4 * s; g.stroke(); } circ(g, x + 6 * s, y - 26 * s, 5 * s); g.fillStyle = YEL; g.fill(); }
  // an oil-lantern post: a squared post, an iron crook, the lantern hanging (its glow is live). 220 x 560, 640 world
  function lampPost() {
    return bake(220, 560, (g) => {
      shadow(g, 70, 552, 46, 6);
      rr(g, 52, 70, 36, 484, 6); fs(g, WOOD, 5); grain(g, 52, 80, 36, 470, 3, true);
      rr(g, 44, 520, 52, 34, 6); fs(g, STONE, 4);
      g.beginPath(); g.moveTo(70, 90); g.quadraticCurveTo(70, 40, 130, 40); g.lineTo(170, 40); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(170, 40); g.lineTo(170, 70); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      hurricane(g, 170, 120, 58, 4.5);
      cactusPot(g, 120, 554, 0.8);
    });
  }
  // a cactus garden: saguaros in bloom, barrel cacti, prickly pears, rocks and flowers, one cluster. 640 x 460, 2000 world
  function cactusGarden(v) {
    return bake(640, 460, (g) => {
      shadow(g, 320, 450, 300, 9);
      const sag = (x, y, s, fl) => { g.save(); g.translate(x, y); g.scale(s, s);
        for (const [ax, ay, len] of [[-1, -150, 90], [1, -200, 80]]) { g.beginPath(); g.moveTo(0, ay); g.lineTo(ax * 50, ay); g.quadraticCurveTo(ax * 70, ay, ax * 70, ay - 20); g.lineTo(ax * 70, ay - len); g.strokeStyle = O; g.lineWidth = 48; g.stroke(); g.strokeStyle = CACT; g.lineWidth = 38; g.stroke(); g.strokeStyle = CACTL; g.lineWidth = 6; g.beginPath(); g.moveTo(ax * 64, ay - 20); g.lineTo(ax * 64, ay - len + 10); g.stroke(); if (fl) { circ(g, ax * 70, ay - len - 14, 13); fs(g, PINK, 4); circ(g, ax * 70, ay - len - 14, 4.5); g.fillStyle = YEL; g.fill(); } }
        rr(g, -26, -320, 52, 320, 26); fs(g, CACT, 8); g.strokeStyle = "rgba(122,78,50,.3)"; g.lineWidth = 4; for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(dx, -290); g.lineTo(dx, -12); g.stroke(); }
        g.beginPath(); g.moveTo(-14, -280); g.quadraticCurveTo(-12, -300, -4, -306); g.strokeStyle = CACTL; g.lineWidth = 6; g.stroke();
        if (fl) for (const [dx, c] of [[-14, PINK], [12, CREAM], [0, CORAL]]) { circ(g, dx, -322, 13); fs(g, c, 4); circ(g, dx, -322, 4.5); g.fillStyle = YEL; g.fill(); }
        g.restore(); };
      sag(200, 430, 1.1, true); sag(430, 440, 0.8, v === 0); sag(560, 446, 0.55, true);
      g.beginPath(); g.moveTo(40, 446); g.quadraticCurveTo(50, 380, 120, 386); g.quadraticCurveTo(170, 360, 210, 410); g.quadraticCurveTo(250, 420, 250, 446); g.closePath(); fs(g, REDL, 6);
      for (const [x, y] of [[320, 420], [96, 410]]) { ell(g, x, y, 46, 40); fs(g, CACT, 6); g.strokeStyle = "rgba(122,78,50,.3)"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 20, 38, 0, 0, Math.PI * 2); g.stroke(); circ(g, x - 14, y - 38, 10); fs(g, PINK, 3.5); circ(g, x + 12, y - 38, 10); fs(g, "#ff8fb0", 3.5); }
      for (const [x, y, rx, ry] of [[520, 380, 34, 30], [560, 340, 26, 30], [490, 330, 24, 28]]) { ell(g, x, y, rx, ry); fs(g, CACTL, 5); for (let i = 0; i < 3; i++) { circ(g, x - 8 + i * 9, y - 4 + (i % 2) * 8, 2.6); g.fillStyle = "rgba(122,78,50,.5)"; g.fill(); } }
      circ(g, 560, 304, 11); fs(g, YEL, 3.5);
      for (let k = 0; k < 9; k++) { const x = 30 + k * 68, h = 20 + (k % 3) * 12; g.beginPath(); g.moveTo(x, 452); g.lineTo(x + 2, 452 - h); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = "#8fcf7a"; g.lineWidth = 2.5; g.stroke(); circ(g, x + 2, 452 - h, 8); fs(g, [YEL, CORAL, "#ffb627", PINK, "#c7a6f0"][k % 5], 3); }
    }, 1.1);
  }

  // ---------- the ground's texture: lying flat, fixed to its road piece (nothing swims) ----------
  const hsh = (i, k) => mod(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  function flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, sq) {
    const w = lerp(w1, w2, pc), rx = r * w, ry = Math.min(rx * (sq || 0.5), r * (y1 - y2) / 0.154);
    g.moveTo(lerp(x1, x2, pc) + u * w + rx, lerp(y1, y2, pc)); g.ellipse(lerp(x1, x2, pc) + u * w, lerp(y1, y2, pc), rx, Math.max(0.4, ry), 0, 0, Math.PI * 2);
  }
  // sand ripples (a lit crest and a shaded trough), pebbles, red stones with a lit top, cracked-earth pans, scrub tufts
  // and little flowers; in the canyon more stones; on main street wagon-wheel ruts and scattered straw
  function groundBits(g, s, x1, y1, w1, x2, y2, w2, W) {
    const dy = y1 - y2, i = s.i, z = s.zone, near = w1 > 60;
    if (dy < 0.3 || w1 < 10) return;
    if (z === "town") {   // wheel ruts either side of main street, a little straw
      for (const a of [1.36, 1.86]) { pair(g, x1, y1, w1, x2, y2, w2, a, a + 0.05, "rgba(160,110,70,.22)"); pair(g, x1, y1, w1, x2, y2, w2, a + 0.05, a + 0.07, "rgba(255,240,210,.35)"); }
      if (near && i % 3 === 0) { g.strokeStyle = "#e7c070"; g.lineWidth = Math.max(0.8, w1 * 0.006); g.beginPath();
        for (let k = 0; k < 4; k++) { const sd = (k + i) % 2 ? 1 : -1, u = sd * (1.3 + hsh(i, k) * 1.1), pc = hsh(i, k + 1), w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), l = w * 0.05; g.moveTo(x - l, y); g.lineTo(x + l, y - l * 0.3); } g.stroke(); }
    }
    // drifts of sand in two tones (colour-blocked, so the flats aren't one flat colour)
    if (z !== "town") {
      let D = s._wD;   // (the drifts' places, once per road piece: the heat pass, 2026-12-27)
      if (!D) { D = s._wD = []; for (let k = 0; k < 2; k++) { if (hsh(i, k + 60) < 0.5) continue; const sd = hsh(i, k + 61) < 0.5 ? -1 : 1; D.push([sd * (1.6 + hsh(i, k + 62) * 6), hsh(i, k + 63), 0.35 + hsh(i, k + 64) * 0.7]); } }
      if (D.length) {
        g.beginPath(); for (const [u, pc, r] of D) flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, 0.35); g.fillStyle = z === "canyon" ? "#e49e6a" : "#efbd76"; g.fill();
        g.beginPath(); for (const [u, pc, r] of D) flat(g, x1, y1, w1, x2, y2, w2, u - r * 0.2, pc + 0.2, r * 0.6, 0.3); g.fillStyle = z === "canyon" ? "#f2b884" : "#fbdca2"; g.fill();
      }
    }
    // ripples: soft curved crests out in the sand
    if (z !== "town" && i % 2 === 0) {
      for (let k = 0; k < 3; k++) { if (hsh(i, k + 5) < 0.4) continue; const sd = hsh(i, k + 6) < 0.5 ? -1 : 1, u = sd * (1.5 + hsh(i, k + 7) * 5), pc = hsh(i, k + 8), r = 0.25 + hsh(i, k + 9) * 0.35;
        const w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), rx = r * w, ry = Math.max(0.5, Math.min(rx * 0.18, dy * 0.5));
        if (x + rx < 0 || x - rx > W) continue;
        g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = "rgba(255,246,220,.7)"; g.lineWidth = Math.max(0.7, dy * 0.12); g.stroke();
        g.beginPath(); g.ellipse(x, y + ry * 0.7, rx * 0.9, ry, 0, Math.PI * 1.15, Math.PI * 1.85); g.strokeStyle = "rgba(190,130,80,.28)"; g.stroke(); }
    }
    // cracked-earth pans (now and then): a pale flat patch with crack lines
    if (z !== "town" && i % 4 === 1 && hsh(i, 20) < 0.3) {
      const sd = hsh(i, 21) < 0.5 ? -1 : 1, u = sd * (2 + hsh(i, 22) * 3.5), r = 0.45 + hsh(i, 23) * 0.4;
      g.beginPath(); flat(g, x1, y1, w1, x2, y2, w2, u, 0.5, r, 0.4); g.fillStyle = "rgba(255,236,200,.6)"; g.fill();
      if (w1 > 25) { const w = lerp(w1, w2, 0.5), cx = lerp(x1, x2, 0.5) + u * w, cy = lerp(y1, y2, 0.5), rx = r * w * 0.8, ry = Math.max(0.6, Math.min(rx * 0.3, dy * 0.9));
        g.strokeStyle = "rgba(170,110,70,.35)"; g.lineWidth = Math.max(0.6, w1 * 0.004); g.beginPath();
        for (let k = 0; k < 5; k++) { const a = k * 1.3 + hsh(i, k + 24), b = a + 1.1; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rx * 0.6, cy + Math.sin(a) * ry * 0.6); g.lineTo(cx + Math.cos(b) * rx, cy + Math.sin(b) * ry); } g.stroke(); }
    }
    // pebbles and red stones (more in the canyon), each with a shadow and a lit top
    const nS = z === "canyon" ? 4 : 2, P = [];
    for (let k = 0; k < nS; k++) { if (hsh(i, k + 30) < 0.45) continue; const sd = hsh(i, k + 31) < 0.5 ? -1 : 1; P.push([sd * (1.25 + Math.pow(hsh(i, k + 32), 1.5) * (z === "canyon" ? 1.3 : 4.5)), hsh(i, k + 33), 0.04 + hsh(i, k + 34) * 0.07]); }
    if (P.length) {
      g.beginPath(); for (const [u, pc, r] of P) flat(g, x1, y1, w1, x2, y2, w2, u + r * 0.3, pc - 0.1, r * 1.2); g.fillStyle = "rgba(120,70,40,.18)"; g.fill();
      g.beginPath(); for (const [u, pc, r] of P) flat(g, x1, y1, w1, x2, y2, w2, u, pc, r, 0.75); g.fillStyle = z === "canyon" ? "#d9734f" : "#e8a070"; g.fill();
      if (near) { g.beginPath(); for (const [u, pc, r] of P) flat(g, x1, y1, w1, x2, y2, w2, u - r * 0.25, pc + 0.15, r * 0.45, 0.6); g.fillStyle = "rgba(255,230,190,.7)"; g.fill(); }
    }
    // scrub tufts and little desert flowers, close up
    if (near && z !== "town") {
      g.strokeStyle = "#8fb85e"; g.lineWidth = Math.max(0.8, w1 * 0.006); g.beginPath(); const F = [];
      for (let k = 0; k < 4; k++) { const sd = (k + i) % 2 ? -1 : 1, u = sd * (1.25 + hsh(i, k + 40) * 3.2), pc = hsh(i, k + 41), w = lerp(w1, w2, pc), x = lerp(x1, x2, pc) + u * w, y = lerp(y1, y2, pc), h = w * 0.035; if (x < -h || x > W + h) continue;
        g.moveTo(x - h * 0.5, y); g.lineTo(x - h * 0.8, y - h); g.moveTo(x, y); g.lineTo(x, y - h * 1.3); g.moveTo(x + h * 0.5, y); g.lineTo(x + h * 0.9, y - h * 0.9); if (hsh(i, k + 42) < 0.4) F.push([x, y - h * 1.3, h * 0.28, k]); }
      g.stroke();
      for (const [x, y, r, k] of F) { g.beginPath(); g.arc(x, y, Math.max(0.8, r), 0, Math.PI * 2); g.fillStyle = [YEL, PINK, CORAL, "#c7a6f0"][k % 4]; g.fill(); }
    }
  }

  // ---------- the far view: a warm sky and three rows of desert (the depth ladder: soft far, bold near) ----------
  let sky = null;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.26);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#58b4ee"); gr.addColorStop(0.5, "#9fd8f2"); gr.addColorStop(0.8, "#ffe6b4"); gr.addColorStop(1, "#ffc98c");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // a flat-topped mesa line: plateaus with soft shoulders (it wraps, so the tiles join)
    const plateaus = (list) => (x) => {
      let best = 0;
      for (const [c, half, ht] of list) {
        const d = Math.abs(mod(x - c * w + w / 2, w) - w / 2) / (half * w);
        const e = d < 1 ? 1 : d < 1.35 ? 1 - (d - 1) / 0.35 : 0;
        best = Math.max(best, ht * (e * e * (3 - 2 * e)));
      }
      return best;
    };
    const layer = (top, fill, line, extra) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    const farP = plateaus([[0.08, 0.06, 0.34], [0.3, 0.1, 0.42], [0.55, 0.04, 0.3], [0.78, 0.09, 0.38]]);
    const farTop = (x) => h * 0.58 - farP(x) * h + Math.sin(x / w * Math.PI * 8) * h * 0.02;
    const far = layer(farTop, "#f0c4b8", "rgba(122,78,50,.3)", (c) => {
      for (let y = h * 0.3; y < h; y += h * 0.09) { c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, y, w, h * 0.025); }
    });
    const midP = plateaus([[0.18, 0.07, 0.36], [0.43, 0.05, 0.5], [0.66, 0.11, 0.3], [0.92, 0.04, 0.44]]);
    const midTop = (x) => h * 0.74 - midP(x) * h;
    const mid = layer(midTop, "#e99a6c", "rgba(122,78,50,.6)", (c) => {
      for (const [f, col] of [[0.32, "#f3b58a"], [0.46, "#f7c79e"], [0.6, "#f3b58a"]]) { c.beginPath(); c.moveTo(0, h * f); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * f + Math.sin(x * 0.02) * 2); c.lineTo(w, h * f + h * 0.045); c.lineTo(0, h * f + h * 0.045); c.closePath(); c.fillStyle = col; c.fill(); }
    });
    const nearTop = (x) => h * 0.84 + Math.sin(x / w * Math.PI * 6 + 1) * h * 0.04 + Math.sin(x / w * Math.PI * 14) * h * 0.015;
    const near = layer(nearTop, "#f7c27c", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round"; nc.strokeStyle = O;
    seed = 13; let nearMin = h;
    for (let x = 30; x < w - 30; x += 50 + rnd() * 90) {
      const y = nearTop(x) + 2, r = h * (0.05 + rnd() * 0.03);
      nearMin = Math.min(nearMin, y - r * 2.4);
      if (rnd() < 0.7) {   // a little saguaro
        nc.beginPath(); nc.moveTo(x, y); nc.lineTo(x, y - r * 2.2); nc.moveTo(x, y - r * 1.1); nc.lineTo(x - r * 0.6, y - r * 1.1); nc.lineTo(x - r * 0.6, y - r * 1.6);
        nc.lineWidth = r * 0.55 + 2; nc.strokeStyle = O; nc.stroke(); nc.strokeStyle = CACT; nc.lineWidth = Math.max(1, r * 0.55 - 1.4); nc.stroke(); nc.strokeStyle = O;
      } else {   // a round rock
        nc.lineWidth = 1.6; nc.beginPath(); nc.moveTo(x - r, y); nc.quadraticCurveTo(x - r, y - r * 0.9, x, y - r * 0.9); nc.quadraticCurveTo(x + r, y - r * 0.9, x + r, y); nc.closePath(); nc.fillStyle = REDL; nc.fill(); nc.stroke();
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,226,180,0)"); gr.addColorStop(0.35, "rgba(255,226,180,.5)"); gr.addColorStop(1, "rgba(255,226,180,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1), span(nearTop, 1)), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, skyRows: horizon - h + 2 + span(farTop, 1) + 24,
      sun: SC.sunArt(H * 0.46 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.09, 0.12, 0.15, 0.2][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const sr = H * 0.23, sunX = mod(W * 0.72 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.42 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 5; i++) {   // a few lazy desert clouds
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.1 + (i % 3) * 0.1 : 0.05 + (i % 2) * 0.16);
      g.globalAlpha = farC ? 0.85 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const hy = horizon - sky.h + 2;
    [0.1, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
    });
    g.fillStyle = GROUND[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road: sand, the canyon floor, main street, the gulch bridge ----------
  const GROUND = ["#f7cf8c", "#f2c47c"], CANYON = ["#eeb27a", "#e8a86e"], ROAD = ["#dcc7a8", "#d3bd9c"], TOWN = ["#e9d3ad", "#e1c9a1"],
    KERB = ["#f0574a", "#fffaf3"], VERGE = "#e2a768", PAINT = "#fffaf3", PLANK = ["#dcaa70", "#d19e64"], BEAM = "#a9784e",
    GULCH = ["#c86f4c", "#bf6644"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;
    if (s.deck) {   // the gulch bridge: the gorge far below, then the planks on their beams
      g.fillStyle = GULCH[Math.floor(i / 7) % 2]; g.fillRect(0, y2, W, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.6, 4, "rgba(255,214,170,.22)");
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.08, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.08, 1.08 + Math.max(0.6 / Math.max(1, w1), 0.014), O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      return;
    }
    g.fillStyle = (s.zone === "canyon" ? CANYON : GROUND)[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    if (s.zone === "town") pair(g, x1, y1, w1, x2, y2, w2, 1.18, 2.5, TOWN[Math.floor(i / 4) % 2]);   // main street's packed dirt
    groundBits(g, s, x1, y1, w1, x2, y2, w2, W);   // (Mr. Picky: ripples, pebbles, cracked pans, scrub, ruts)
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    if (s.xrail) rails(g, x1, y1, w1, x2, y2, w2, W);
  }
  // the level crossing (js/track-west.js): the line's sleepers out across the desert, planks over the road, two rails
  function rails(g, x1, y1, w1, x2, y2, w2, W) {
    const at = (f) => [lerp(y1, y2, f), lerp(x1, x2, f), lerp(w1, w2, f)], h = y1 - y2;
    const [ya, xa, wa] = at(0), [yb, xb, wb] = at(1);
    g.fillStyle = "#c79a68"; g.fillRect(0, yb, W, ya - yb);                       // the line's bed, off to both sides
    poly(g, xa - wa * 1.2, ya, xa + wa * 1.2, ya, xb + wb * 1.2, yb, xb - wb * 1.2, yb, WOOD);   // planks across the road
    g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = Math.max(0.6, h * 0.03);
    for (let k = -5; k <= 5; k++) { const f = k / 5 * 1.2; g.beginPath(); g.moveTo(xa + f * wa, ya); g.lineTo(xb + f * wb, yb); g.stroke(); }
    for (const f of [0.25, 0.75]) {
      const [y] = at(f), th = Math.max(1.6, h * 0.15);
      g.fillStyle = O; g.fillRect(0, y - th * 0.75, W, th * 1.5);
      g.fillStyle = "#b9c3cc"; g.fillRect(0, y - th * 0.4, W, th * 0.8);
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  let PUFF = null;
  const TRESTLE_END = 16000, STATION_END = 12000, RAIL_H = 1391.5;   // the railway: the mesa face this far right of the road, the station bluff's edge this far left, and its rail height
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function ahead(sp) {   // road pieces from you to sp.seg (negative once you're past)
    const R = window.__racer, me = R && R.player && R.player(), T = R && R.T; if (!me || !T || sp.seg == null) return 999;
    const d = mod(sp.seg - T.at(me.z).i, T.N); return d > T.N / 2 ? d - T.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { rail: { kinds: ["rail"], W: 1150, h: 383, pw: 84, post: WOOD, cap: null, every: 3, rails: [[260, 62, WOODL, 0], [130, 62, WOODL, 0]] },
    brail: { kinds: ["brail"], W: 1150, h: 368, pw: 92, post: WOOD, cap: "round", capC: WOODL, every: 3, rails: [[300, 28, "#e7c48a", 150]] } };
  // (r3-d2: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["cliff0", "cliff1", "cliff2"], W: 1850, gap: 8, inset: 750, crop: [0.03, 0.97] }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the canyon walls
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    if (k === "wbunt0" || k === "wbunt1") { draw(SP[k + "_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    const KIT = window.SCENE.kit;
    if (k === "rockarch") {   // the red rock arch, its name board swinging on its chains
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * RA.h / RA.w, top = sy - h, u = ww / RA.w;
      g.globalAlpha = a; draw(SP.rockarch, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      const bw = 560 * u * 0.9, bx = sx + (RA.board[0] - RA.w / 2) * u, by = top + (RA.board[1] - 30) * u;
      g.save(); g.translate(bx, by); g.rotate(Math.sin(t * 1.3) * 0.06); g.drawImage(A.pick(SP.archboard, bw * 1.5), -bw / 2, 0, bw, bw * 330 / 560); g.restore();
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    // (Mr. Picky) the new pieces: a baked picture plus its live bits, eased in from the haze, big ones eased out overhead
    if (k.startsWith("wg")) {
      const B = { wgrodeo: RG, wgwelcome: WA, wgboot: BB, wgbarn: BN, wgranch: RH, wgstand: GS, wgchapel: CH, wgmine: MN }[k] || { w: 220, h: 560 };
      const big = k === "wgrodeo" || k === "wgwelcome";
      const a = Math.min(KIT.fade(sp), big ? nearFade(sp, 1, 5) : 1); if (a <= 0) return true;
      const u = ww / B.w, top = sy - B.h * u, X = (px) => sx + (px - B.w / 2) * u, Y = (py) => top + py * u;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      if (ww < 12 || top > clip) { g.globalAlpha = 1; return true; }
      const cl = KIT.clipTo(g, clip), ph = sp.ph || sp.x || 0;
      const hl = (gx, gy, f, rot) => { const im = A.pick(SP.wghl, 80 * f * DPR); g.save(); g.translate(gx, gy); if (rot) g.rotate(rot); g.drawImage(im, -40 * f, -70 * f, 80 * f, 120 * f); g.restore(); };
      if (k === "wgrodeo") {
        for (const [lx, ly] of RG.lamps) {   // the lanterns swing on short chains under the beam
          const rot = Math.sin(t * 1.5 + lx) * 0.12, L = 50 * u, f = 1.1 * u;
          g.save(); g.translate(X(lx), Y(ly)); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.strokeStyle = O; g.lineWidth = Math.max(0.8, 5 * u); g.stroke();
          glowAt(g, 0, L + 70 * f, 120 * u, t, lx); hl(0, L + 70 * f, f); g.restore();
        }
        const bw = 300 * u; g.save(); g.translate(X(RG.howdy[0]), Y(RG.howdy[1])); g.rotate(Math.sin(t * 1.2 + 1) * 0.07); g.drawImage(A.pick(SP.wghowdy, bw * DPR), -bw / 2, 0, bw, bw * 200 / 300); g.restore();
      } else if (k === "wgwelcome") {
        const bw = 700 * u; g.save(); g.translate(X(WA.board[0]), Y(WA.board[1])); g.rotate(Math.sin(t * 1.1) * 0.05); g.drawImage(A.pick(SP.wgwboard, bw * DPR), -bw / 2, 0, bw, bw * 270 / 760); g.restore();
        for (const [lx, ly] of WA.lamps) { glowAt(g, X(lx), Y(ly - 100), 160 * u, t, lx); hl(X(lx), Y(ly - 100), 1.3 * u); }
      } else if (k === "wgboot") {
        const r = BB.rowel[2] * u; g.save(); g.translate(X(BB.rowel[0]), Y(BB.rowel[1])); g.rotate(t * 2.2); g.drawImage(A.pick(SP.wgrowel, r * 2.3 * DPR), -r * 1.13, -r * 1.13, r * 2.26, r * 2.26); g.restore();
      } else if (k === "wgbarn") {
        const c = Math.cos(t * 0.6 + ph), vw = 200 * u * 0.9; g.save(); g.translate(X(BN.vane[0]), Y(BN.vane[1])); g.scale(Math.abs(c) < 0.15 ? 0.15 * Math.sign(c || 1) : c, 1); g.drawImage(A.pick(SP.wgvane, vw * DPR), -vw / 2, -vw * 0.2, vw, vw * 0.4); g.restore();
      } else if (k === "wgranch") {
        KIT.smoke(g, X(RH.chim[0]), Y(RH.chim[1]), 40 * u, t, ph); g.globalAlpha = a;
        glowAt(g, X(RH.lamp[0]), Y(RH.lamp[1]), 80 * u, t, ph);
      } else if (k === "wgstand") {
        GS.flags.forEach(([fx, fy], j) => KIT.penAt(g, j % 2 ? SP.wgpen : SP.wpen, Math.floor(t * 6 + j), X(fx), Y(fy), u * 0.6));
      } else if (k === "wgchapel") {
        const bw = 70 * u, ring = mod(t + ph, 7) < 2 ? Math.sin(t * 6) * 0.45 * (1 - mod(t + ph, 7) / 2) : 0;
        g.save(); g.translate(X(CH.bell[0]), Y(CH.bell[1] - 30)); g.rotate(ring); g.drawImage(A.pick(SP.wbell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      } else if (k === "wgmine") {
        glowAt(g, X(MN.lamp[0]), Y(MN.lamp[1]), 90 * u, t, ph);
      } else if (k === "wglamp") {
        glowAt(g, X(170), Y(120), 110 * u, t, ph);
      }
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "townhall") {   // the town hall: the clock runs, the bell swings, a pennant flaps over the star
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * TH.h / TH.w, top = sy - h, u = ww / TH.w;
      g.globalAlpha = a; draw(SP.townhall, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      KIT.clock(g, SP.wclk, sx, top + TH.clock[1] * u, TH.clock[2] * u);
      const bw = 130 * u; g.save(); g.translate(sx, top + 222 * u); g.rotate(Math.sin(t * 2.5) * 0.35); g.drawImage(A.pick(SP.wbell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      KIT.penAt(g, SP.wpen, Math.floor(t * 6), sx, top + 72 * u, u * 1.4);
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "saloon") {
      draw(SP.saloon, sx, sy, ww, clip);
      const h = ww * SP.saloon[0].height / SP.saloon[0].width, u = ww / 520, dy = sy - h + 374 * u;
      if (dy + 64 * u > clip || ww < 40) return true;
      // the batwing doors swing open and shut every so often
      const q = Math.max(0, Math.sin(t * 0.9 + sp.x)), sw = 0.45 + 0.55 * Math.abs(Math.cos(Math.sin(t * 6) * q * 1.3));
      const im = A.pick(SP.batdoor, 50 * u * DPR);
      for (const side of [-1, 1]) { g.save(); g.translate(sx + side * 46 * u, dy); g.scale(-side, 1); g.drawImage(im, 0, 0, 46 * u * sw, 64 * u); g.restore(); }
      return true;
    }
    if (k === "pump") {
      draw(SP.pump, sx, sy, ww, clip);
      const h = ww * SP.pump[0].height / SP.pump[0].width, u = ww / 300, cy = sy - h + 150 * u, r = 128 * u;
      if (cy - r > clip) return true;
      g.save(); g.translate(sx - 6 * u, cy); g.rotate(t * 1.6); g.drawImage(A.pick(SP.vane, r * 2 * DPR), -r * 1.1, -r * 1.1, r * 2.2, r * 2.2); g.restore();
      return true;
    }
    if (k === "trestle") {   // the railway right across the valley, the toy train on it (js/track-west.js times it)
      const R = sp.tr, u = ww / 4600, W = g.canvas.width / DPR, X = (x) => sx + x * u, Y = (h) => sy - h * u;   // u: pixels per world unit
      const E = TRESTLE_END, EL = STATION_END, top = Y(RAIL_H), lw = Math.max(1, 22 * u), mL = X(E), mW = 13000 * u;
      if (Y(4600) > clip) return true;
      g.save(); g.beginPath(); g.rect(0, 0, W, clip); g.clip();
      // the mesa it tunnels into (the road goes on round behind it)
      if (mL < W && mL + mW > 0) draw(SP.wtmesa, mL + mW / 2, sy + 100 * u, mW, clip);
      // the station bluff on the other side: off past the edge of the screen, the line running along its top
      const bx = X(-EL);
      if (X(-EL + 1300) > 0) {
        const bt = Y(RAIL_H - 40), foot = X(-EL + 1300);
        g.beginPath(); g.moveTo(-lw, sy + lw); g.lineTo(-lw, bt); g.lineTo(bx - 200 * u, bt); g.quadraticCurveTo(bx, bt, bx + 120 * u, Y(RAIL_H - 400));
        g.quadraticCurveTo(foot - 300 * u, sy - 120 * u, foot, sy + lw); g.closePath(); fs(g, "#ebb06e");   // sandstone, paler than the red mesas behind
        g.save(); g.clip(); g.fillStyle = "#f6cc8a"; g.fillRect(-lw, Y(RAIL_H * 0.66), bx + 600 * u + lw, 170 * u); g.fillStyle = "#dc9a5c"; g.fillRect(-lw, Y(RAIL_H * 0.32), bx + 900 * u + lw, 130 * u); g.restore();
        g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        const dw = 2000 * u, tw = 1250 * u;
        if (X(-EL - 1900) - tw / 2 < W) draw(SP.tower, X(-EL - 1900), bt + 20 * u, tw, clip);
        if (X(-EL - 5200) + dw / 2 > 0) draw(SP.wdepot, X(-EL - 5200), bt + 30 * u, dw, clip);
      }
      // the bents, one every deck length, clear of the road
      const bw = 690 * u;
      if (bw > 0.6) for (let s = -1; s <= 1; s += 2) for (let x = 1926; x < (s < 0 ? EL : E) - 200; x += 2415) {
        const lx = X(s * x); if (lx + bw / 2 < 0 || lx - bw / 2 > W) continue;
        draw(SP.wtbent, lx, sy + 30 * u, bw, clip);
      }
      // the tunnel mouth's stone arch; the train goes in (or comes out) past its far side
      const pw = 2300 * u; if (mL + 300 * u < W && mL + 300 * u + pw > 0) g.drawImage(A.pick(SP.wtportal, pw * DPR), mL + 300 * u, Y(2900), pw, 1600 * u);
      // the train: out of the tunnel (or in from the station), the whole way across
      const hole = Math.min(W, X(E + 2300));
      if (R && R.on && hole > 0) {
        g.save(); g.beginPath(); g.rect(0, top - ww, hole, ww + 10 * u); g.clip();
        const real = !!(SP.xeng && SP.xcar), sc = 0.6, t2 = performance.now() / 1000;
        if (real) {
          const L = [1.4, 1.108, 1.108];
          let off = 0;
          L.forEach((len, part) => {
            const c = R.c + (1.86 - (off + len / 2)) * 1300 * sc, im = part ? SP.xcar[part - 1] : SP.xeng;   // the middle of each piece
            off += len + 0.05;
            const w = len * 1300 * sc * u, hh = w * im[0].height / im[0].width, x = sx + R.dir * c * u;
            if (x + w / 2 < 0 || x - w / 2 > hole) return;
            g.save(); g.translate(x, top + 4 * u - Math.abs(Math.sin(t2 * 13 + part)) * hh * 0.012); if (R.dir < 0) g.scale(-1, 1);
            g.drawImage(A.pick(im, w * DPR), -w / 2, -hh, w, hh);
            if (!part && w > 24) for (let i = 0; i < 4; i++) {   // puffs from the chimney
              const a = mod(t2 * 1.5 + i * 0.25, 1), r = w * (0.035 + a * 0.06);
              g.globalAlpha = 0.85 * (1 - a); g.drawImage(PUFF, 0.28 * w - a * 0.4 * w - r, -0.88 * hh - a * 0.55 * hh - r, r * 2, r * 1.75); g.globalAlpha = 1;
            }
            g.restore();
          });
        } else {   // the stand-in engine (Choo-Choo Circuit's file couldn't be read)
          const w = 3.66 * 1300 * sc * u, hh = w * 260 / 900;
          g.save(); g.translate(sx + R.dir * R.c * u, top + 4 * u); if (R.dir < 0) g.scale(-1, 1);
          g.drawImage(A.pick(SP.train, w * DPR), -w / 2, -hh, w, hh); g.restore();
        }
        g.restore();
      }
      // the deck, length by length, from the bluff's edge into the tunnel mouth; the line on along the bluff's top
      const tw = 2415 * u, dy = Y(1409), x0 = X(-EL), x1 = Math.min(W, X(E + 800));
      if (tw > 0.5) {
        const im = A.pick(SP.wtdeck, tw * DPR), rim = A.pick(SP.wttrack, tw * DPR), dh = 460 * u, rh = 97.75 * u;
        let k = Math.max(0, Math.floor(-x0 / tw));
        g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, clip); g.clip();
        for (let x = x0 + k * tw; x < x1; x += tw) g.drawImage(im, x, dy, tw + 0.5, dh);
        g.restore();
        if (x0 > 0) { k = Math.ceil(x0 / tw); for (let x = x0 - k * tw; x < x0; x += tw) g.drawImage(rim, x, dy, tw + 0.5, rh); }
        const sw = 2702 * u; if (sw > 8) g.drawImage(A.pick(SP.wtsign, sw * DPR), sx - sw / 2, Y(1233) - 86 * u, sw, 172.5 * u);
      }
      g.restore();
      return true;
    }
    if (k === "xsig") {   // the crossing signal: its two red lamps take turns while a train's coming
      draw(SP.xsig, sx, sy, ww, clip);
      const X = sp.xing; if (!X || !X.flash) return true;
      const u = ww / 240, h = ww * SP.xsig[0].height / SP.xsig[0].width, top = sy - h + XSIG_PT * u, lit = mod(Math.floor(t * 2.6), 2);
      for (const [lx, n] of [[56, 0], [184, 1]]) {
        const x = sx + (lx - 120) * u, y = top + 300 * u;
        if (y > clip) continue;
        const on = n === lit, gr = Math.max(70 * u, 4);   // the glow stays big enough to see from way back
        if (on) { g.globalAlpha = 0.4; circ(g, x, y, gr * 1.5); g.fillStyle = "#ff8a6e"; g.fill(); g.globalAlpha = 1; }
        circ(g, x, y, Math.max(27 * u, on ? 2 : 0)); g.fillStyle = on ? "#ff4a3a" : "#8a3b3b"; g.fill();
        if (on && u > 0.05) { circ(g, x - 8 * u, y - 8 * u, 7 * u); g.fillStyle = "#ffd0c4"; g.fill(); }
      }
      return true;
    }
    if (k === "devil") {   // a dust devil wandering about off the road, swirling
      const off = Math.sin(t * 0.35 + sp.ph) * 0.9 * ww * 1300 / 600, im = SP["devil" + mod(Math.floor(t * 9 + sp.ph), 3)];
      g.globalAlpha = 0.85; draw(im, sx + off, sy, ww * (1 + Math.sin(t * 2 + sp.ph) * 0.06), clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "weedfar") {   // a tumbleweed rolling along far off the road
      const per = 7, q = mod(t + sp.ph, per) / per, u = ww * 1300 / 480, dir = Math.sign(sp.x || 1), x = sx + (q - 0.5) * 5 * u * dir;
      const r = ww / 2, hop = Math.abs(Math.sin(q * Math.PI * 7)) * r * 0.9;
      if (sy - r * 2 - hop > clip || ww < 3) return true;
      g.save(); g.translate(x, sy - r - hop); g.rotate(q * 30 * dir); g.drawImage(A.pick(SP.weed, ww * DPR), -r, -r, r * 2, r * 2); g.restore();
      return true;
    }
    return false;
  }
  // the obstacles on the road (js/track-west.js): o.kind "weed" (rolling) or "bale"; s = pixels per world unit
  function obstacle(g, o, sx, sy, s, clip, DPR, SP) {
    if (o.kind === "xtrain") { crossTrain(g, o, sx, sy, s, clip, DPR, SP); return; }
    if (o.kind === "weed") {
      const r = 230 * o.size * s, hop = (Math.abs(Math.sin(o.ph)) * 0.35 + (o.hop > 0 ? Math.sin((1 - o.hop) * Math.PI) * 2.4 : 0)) * r;
      if (sy - r * 2 - hop > clip + 2 || r < 1) return;
      g.fillStyle = "rgba(90,60,40,.16)"; g.beginPath(); g.ellipse(sx, sy, r * 0.85 * Math.max(0.5, 1 - hop / r * 0.2), r * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(sx, sy - r - hop); g.rotate(o.rot); g.drawImage(A.pick(SP.weed, r * 2 * DPR), -r, -r, r * 2, r * 2); g.restore();
      if (o.poof > 0) {   // a puff of dust where it bounced off
        const q = 1 - o.poof / 0.45, pr = r * (0.8 + q * 1.4);
        g.globalAlpha = 1 - q; g.drawImage(PUFF, sx - pr, sy - r * 0.6 - pr * 0.7, pr * 2, pr * 1.75); g.globalAlpha = 1;
      }
      return;
    }
    const w = 700 * s, h = w * 220 / 320, wob = Math.sin(o.wob * 18) * o.wob * 0.08;   // a hay bale, wobbling when bumped
    if (sy - h > clip + 2 || w < 2) return;
    g.save(); g.translate(sx, sy); g.rotate(wob); g.scale(1 + wob, 1 - wob);
    g.drawImage(A.pick(SP.obale, w * DPR), -w / 2, -h, w, h); g.restore();
  }

  // the crossing train (js/track-west.js): Choo-Choo Circuit's own engine and carriages (js/tieins.js borrows them);
  // if that game's file couldn't be read, the engine drawn here stands in, alone
  function crossTrain(g, o, sx, sy, s, clip, DPR, SP) {
    const real = !!(SP.xeng && SP.xcar), im = real ? (o.part ? SP.xcar[(o.part - 1) % 2] : SP.xeng) : (o.part === 1 ? SP.train : null);
    if (!im) return;
    const w = (real ? o.len : 3.66) * 1300 * s, h = w * im[0].height / im[0].width, lead = real ? !o.part : o.part === 1;
    if (sy - h > clip + 2 || w < 2) return;
    const t = performance.now() / 1000, bob = Math.abs(Math.sin(t * 13 + o.part)) * h * 0.012;
    g.save();
    if (sy > clip) { g.beginPath(); g.rect(sx - w, sy - h * 2, w * 2, clip - sy + h * 2); g.clip(); }
    g.fillStyle = "rgba(90,60,40,.16)"; g.beginPath(); g.ellipse(sx, sy, w * 0.5, Math.max(1, w * 0.03), 0, 0, Math.PI * 2); g.fill();
    g.translate(sx, sy - bob); if (o.dir < 0) g.scale(-1, 1);
    g.drawImage(A.pick(im, w * DPR), -w / 2, -h, w, h);
    if (lead && w > 30) for (let i = 0; i < 4; i++) {   // puffs from the chimney, trailing back
      const a = mod(t * 1.5 + i * 0.25, 1), r = w * (0.035 + a * 0.06), cx = real ? 0.28 * w : 0.38 * w, cy = real ? -0.88 * h : -0.85 * h;
      g.globalAlpha = 0.85 * (1 - a); g.drawImage(PUFF, cx - a * 0.4 * w - r, cy - a * 0.55 * h - r, r * 2, r * 1.75); g.globalAlpha = 1;
    }
    g.restore();
  }

  // ---------- atmosphere over the view: hawks circling high up, sand blowing past ----------
  let fxSeed = 5; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const hawks = [], sand = [];
  let last = 0, sandAcc = 0, HAWK = null, GRAIN = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon;
    if (o.live) {
      while (hawks.length < 2) hawks.push({ cx: rand() * W, cy: hz * (0.25 + rand() * 0.25), r: W * (0.06 + rand() * 0.05), a: rand() * 6, v: (rand() < 0.5 ? -1 : 1) * (0.35 + rand() * 0.2), s: 0.5 + rand() * 0.3, ph: rand() * 6 });
      for (const b of hawks) {
        b.a += b.v * dt; b.ph += dt; b.cx -= o.curve * o.speed * 18 * dt;
        if (b.cx < -W * 0.2) b.cx += W * 1.4; if (b.cx > W * 1.2) b.cx -= W * 1.4;
      }
      sandAcc += dt * (4 + o.speed * 10);   // blowing sand: a few little grains streaming across, more at speed
      while (sandAcc > 1 && sand.length < 26) {
        sandAcc -= 1; const dir = rand() < 0.75 ? 1 : -1;
        sand.push({ x: dir > 0 ? -10 : W + 10, y: hz + (H - hz) * (0.1 + rand() * 0.85), vx: dir * (120 + rand() * 200), vy: (rand() - 0.5) * 20, t: 0, life: 1.4 + rand(), r: H * (0.004 + rand() * 0.005) });
      }
      for (let i = sand.length - 1; i >= 0; i--) { const p = sand[i]; p.t += dt; if (p.t > p.life) { sand.splice(i, 1); continue; } p.x += (p.vx - o.curve * o.speed * 160) * dt; p.y += p.vy * dt; }
    }
    const hw = H * 0.085;
    for (const b of hawks) {
      const x = b.cx + Math.cos(b.a) * b.r, y = b.cy + Math.sin(b.a) * b.r * 0.35, flap = Math.sin(b.ph * 1.3) > 0.7 && Math.sin(b.ph * 9) > 0 ? 1 : 0, s = hw * b.s;
      g.drawImage(HAWK[flap], x - s / 2, y - s * 0.3, s, s * 0.6);
    }
    for (const p of sand) { const q = p.t / p.life; g.globalAlpha = Math.sin(q * Math.PI) * 0.7; g.drawImage(GRAIN, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#58b4ee"); gr.addColorStop(0.7, "#ffe6b4"); gr.addColorStop(1, "#ffc98c"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const ms = SP.mesa1[0], mw = w * 0.42; g.drawImage(ms, w * 0.56, h * 0.53 - mw * ms.height / ms.width, mw, mw * ms.height / ms.width);
      const m0 = SP.mesa0[0], m0w = w * 0.2; g.drawImage(m0, w * 0.36, h * 0.52 - m0w * m0.height / m0.width, m0w, m0w * m0.height / m0.width);
      g.fillStyle = GROUND[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      const sl = SP.bootshop[0], sw = w * 0.3; g.drawImage(sl, w * 0.01, h * 0.97 - sw * sl.height / sl.width, sw, sw * sl.height / sl.width);
      const c = SP.saguaro1[0], cw = w * 0.12; g.drawImage(c, w * 0.84, h * 0.94 - cw * c.height / c.width, cw, cw * c.height / c.width);
      const wd = SP.weed[0], ws = w * 0.14; g.save(); g.translate(w * 0.6, h * 0.8); g.rotate(0.6); g.drawImage(wd, -ws / 2, -ws / 2, ws, ws); g.restore();
      g.save(); g.translate(w * 0.36, h * 0.16); g.scale(w / 1100, w / 1100); hawk(g, 0); g.restore();
    }, 2);
  }

  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.rockarch = M(rockArch()); SP.archboard = M(archBoard()); SP.townhall = M(townHall());
    SP.wclk = M(window.SCENE.kit.clockFace(120)); SP.wbell = M(window.SCENE.kit.bellArt());
    SP.wpen = [0, 1, 2].map((f) => M(window.SCENE.kit.pennant(CORAL, f))); SP.wpen.forEach((m, f) => { SP["wpen" + f] = m; });
    SP.saloon = M(saloon()); SP.batdoor = M(batDoor()); SP.store = M(store()); SP.bootshop = M(bootshop());
    for (let v = 0; v < 4; v++) SP["front" + v] = M(front(v));
    SP.hitch = M(hitch()); SP.barrels = M(barrels()); SP.townsign = M(townSign()); SP.tower = M(tower());
    for (let k = 0; k < 2; k++) for (let f = 0; f < 3; f++) SP["wbunt" + k + "_" + f] = M(bunting(k, f));
    for (let v = 0; v < 3; v++) { SP["saguaro" + v] = M(saguaro(v)); SP["cliff" + v] = M(cliff(v)); SP["devil" + v] = M(devil(v)); }
    SP.barrel = M(barrelCactus()); SP.prickly = M(prickly()); SP.sage = M(sage()); SP.dflowers = M(flowers()); SP.rocks = M(rocks());
    SP.mesa0 = M(mesa(0)); SP.mesa1 = M(mesa(1)); SP.rail = M(rail()); SP.wheel = M(wheel()); SP.wagon = M(wagon());
    SP.stack = M(stack()); SP.obale = M(bale()); SP.pump = M(pumpTower()); SP.vane = M(vane());
    SP.wtdeck = M(trestleDeck()); SP.wttrack = M(trackTop()); SP.wtbent = M(trestleBent()); SP.wtsign = M(trestleSign()); SP.wtmesa = M(tunnelMesa()); SP.wtportal = M(portal()); SP.wdepot = M(depot()); SP.train = M(train()); SP.xsig = M(xsig()); SP.bpost = M(bridgePost()); SP.brail = M(bRail()); SP.weed = M(weed());
    Object.assign(WORLD_W, { rockarch: 7000, townhall: 4200, saloon: 1900, store: 1800, bootshop: 1800, front0: 1750, front1: 1750, front2: 1750, front3: 1750,
      hitch: 520, barrels: 460, townsign: 900, tower: 1250, wbunt0: 3300, wbunt1: 3300,
      saguaro0: 620, saguaro1: 620, saguaro2: 620, cliff0: 1850, cliff1: 1850, cliff2: 1850, devil: 600,
      barrel: 360, prickly: 440, sage: 440, dflowers: 330, rocks: 640, mesa0: 4200, mesa1: 5600, rail: 1150, wheel: 420, wagon: 1500,
      stack: 760, pump: 1050, trestle: 4600, xsig: 560, bpost: 330, brail: 1150, weedfar: 480 });
    // (Mr. Picky) the new pieces
    SP.wgrodeo = M(rodeoGate()); SP.wghowdy = M(howdyBoard()); SP.wgwelcome = M(welcomeArch()); SP.wgwboard = M(welcomeBoard());
    SP.wgboot = M(bigBoot()); SP.wgrowel = M(rowelArt()); SP.wgbarn = M(stable()); SP.wgvane = M(vaneArt()); SP.wgranch = M(ranchHouse());
    SP.wgstand = M(grandstand()); SP.wgchapel = M(chapel()); SP.wgmine = M(mine()); SP.wglamp = M(lampPost()); SP.wghl = M(hlantArt());
    SP.wgcacti0 = M(cactusGarden(0)); SP.wgcacti1 = M(cactusGarden(1));
    SP.wgpen = [0, 1, 2].map((f) => M(window.SCENE.kit.pennant(TEAL, f)));
    Object.assign(WORLD_W, { wgrodeo: 5400, wgwelcome: 5000, wgboot: 5100, wgbarn: 2700, wgranch: 2300, wgstand: 4800, wgchapel: 1800, wgmine: 2700, wglamp: 640, wgcacti0: 2000, wgcacti1: 2000 });
    for (const k in PADS) if (PADS[k][0] && WORLD_W[k]) WORLD_W[k] *= (PADS[k][1] + 2 * PADS[k][0]) / PADS[k][1];   // padded sides: same size art
    HAWK = [0, 1].map((f) => A.bake(140, 84, (g) => { g.translate(70, 44); hawk(g, f); }));
    GRAIN = A.bake(20, 20, (g) => { circ(g, 10, 10, 7); g.fillStyle = "#e9b878"; g.fill(); g.strokeStyle = "rgba(122,78,50,.4)"; g.lineWidth = 2; g.stroke(); });
    PUFF = A.puff();
  }

  return { bake: bakeAll, setTrack() {}, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
