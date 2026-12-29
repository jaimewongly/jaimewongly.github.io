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
  // (prop audit 2026-12-28) a barrel: a bulged body of staves (a lit left side, a shaded right), iron hoops with a darker
  // lower lip, a round lid on top; the same box as before (x, y, 46 s by 58 s)
  const barrelAt = (g, x, y, s) => {
    const w = 46 * s, h = 58 * s, body = () => { g.beginPath(); g.moveTo(x + w * 0.12, y + h * 0.06); g.quadraticCurveTo(x - w * 0.04, y + h * 0.5, x + w * 0.12, y + h); g.lineTo(x + w * 0.88, y + h); g.quadraticCurveTo(x + w * 1.04, y + h * 0.5, x + w * 0.88, y + h * 0.06); g.closePath(); };
    body(); g.fillStyle = WOOD; g.fill(); g.save(); body(); g.clip();
    g.fillStyle = WOODL; g.fillRect(x, y, w * 0.3, h); g.fillStyle = WOODD; g.fillRect(x + w * 0.74, y, w * 0.3, h);
    g.strokeStyle = WOODD; g.lineWidth = Math.max(1.5, 2.4 * s); for (const f of [0.3, 0.5, 0.7]) { g.beginPath(); g.moveTo(x + w * f, y); g.quadraticCurveTo(x + w * (f + (f - 0.5) * 0.3), y + h * 0.5, x + w * f, y + h); g.stroke(); }
    for (const f of [0.24, 0.78]) { g.fillStyle = IRON_; g.fillRect(x, y + h * f - 3.5 * s, w, 7 * s); g.fillStyle = "#6f7880"; g.fillRect(x, y + h * f + 1.5 * s, w, 2 * s); }
    g.restore(); body(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    for (const f of [0.24, 0.78]) { g.beginPath(); g.moveTo(x + w * 0.02, y + h * f - 3.5 * s); g.lineTo(x + w * 0.98, y + h * f - 3.5 * s); g.moveTo(x + w * 0.02, y + h * f + 3.5 * s); g.lineTo(x + w * 0.98, y + h * f + 3.5 * s); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); }
    ell(g, x + w / 2, y + h * 0.07, w * 0.38, 5 * s); fs(g, WOODL, 3); ell(g, x + w / 2, y + h * 0.08, w * 0.24, 2.6 * s); g.fillStyle = WOODD; g.fill();
  };
  const IRON_ = "#9aa3ab";
  // a pointed leaf from (x, y) out to len along angle a (0 = straight up), w wide (adds to the current path)
  const leafAt = (g, x, y, len, w, a) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const [ax, ay] = P(w, -len * 0.45), [bx, by] = P(0, -len), [cx, cy] = P(-w, -len * 0.45); g.moveTo(x, y); g.quadraticCurveTo(ax, ay, bx, by); g.quadraticCurveTo(cx, cy, x, y); };
  // a clump edged with pointed leaves round the top of an ellipse (cx, by = its flat base; rx, ry); n tips, d = notch depth
  function leafDome(g, cx, by, rx, ry, n, d, wob) {
    const A = (q) => Math.PI * (1.07 + 0.86 * q);
    g.beginPath(); g.moveTo(cx - rx * 0.96, by);
    for (let i = 0; i < n; i++) {
      const a0 = A(i / n), a1 = A((i + 0.5) / n), a2 = A((i + 1) / n), k = 1 + Math.sin(i * 2.3 + (wob || 0)) * 0.07, kv = i === n - 1 ? 0.97 : 1 - d;
      g.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * rx * k, by + Math.sin((a0 + a1) / 2) * ry * k, cx + Math.cos(a1) * rx * k * 1.05, by + Math.sin(a1) * ry * k * 1.05);
      g.quadraticCurveTo(cx + Math.cos((a1 + a2) / 2) * rx * k, by + Math.sin((a1 + a2) / 2) * ry * k, cx + Math.cos(a2) * rx * kv, by + Math.sin(a2) * ry * kv);
    }
    g.lineTo(cx + rx * 0.96, by); g.quadraticCurveTo(cx, by - ry * 0.1, cx - rx * 0.96, by); g.closePath();
  }
  // a five-petal flower head (petals col, a darker eye), r = its radius
  function bloom(g, x, y, r, col, eye, lw) {
    g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.ellipse(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.48, r * 0.36, a, 0, Math.PI * 2); }
    fs(g, col, lw || Math.max(2, r * 0.2));
    circ(g, x, y, r * 0.34); fs(g, eye, Math.max(1.5, r * 0.14));
  }
  // a little cowboy hat (crown centre x, brim y, s = brim half-width)
  function hat(g, x, y, s, col) {
    g.beginPath(); g.moveTo(x - s * 0.5, y); g.quadraticCurveTo(x - s * 0.56, y - s * 0.7, x - s * 0.3, y - s * 0.78); g.quadraticCurveTo(x, y - s * 0.6, x + s * 0.3, y - s * 0.78); g.quadraticCurveTo(x + s * 0.56, y - s * 0.7, x + s * 0.5, y); g.closePath(); fs(g, col, Math.max(2.5, s * 0.1));
    g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.16); g.lineTo(x + s * 0.5, y - s * 0.16); g.strokeStyle = "#d9574a"; g.lineWidth = s * 0.14; g.stroke();
    g.beginPath(); g.moveTo(x - s, y - s * 0.22); g.quadraticCurveTo(x - s * 0.7, y + s * 0.14, x, y + s * 0.1); g.quadraticCurveTo(x + s * 0.7, y + s * 0.14, x + s, y - s * 0.22); g.quadraticCurveTo(x + s * 0.6, y - s * 0.02, x, y - s * 0.04); g.quadraticCurveTo(x - s * 0.6, y - s * 0.02, x - s, y - s * 0.22); g.closePath(); fs(g, col, Math.max(2.5, s * 0.1));
  }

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
    return bake(50, 70, (g) => {   // (prop audit) a shaped, scalloped top rail, a louvred panel in a darker tone, a kick panel, brass hinges
      const door = () => { g.beginPath(); g.moveTo(4, 8); g.quadraticCurveTo(14, 1, 22, 8); g.quadraticCurveTo(32, 15, 46, 12); g.lineTo(46, 64); g.lineTo(4, 64); g.closePath(); };
      door(); g.fillStyle = "#d99a5e"; g.fill(); g.save(); door(); g.clip();
      rr(g, 10, 16, 30, 26, 2); g.fillStyle = "#b8784a"; g.fill();
      g.strokeStyle = "#e8b47a"; g.lineWidth = 2.2; for (let y = 19; y < 42; y += 5) { g.beginPath(); g.moveTo(11, y); g.lineTo(39, y + 1.5); g.stroke(); }
      rr(g, 10, 47, 30, 12, 2); g.fillStyle = "#c48650"; g.fill();
      g.fillStyle = "#b8784a"; g.fillRect(40, 8, 6, 58);
      g.restore(); door(); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      for (const y of [16, 52]) { rr(g, 1.5, y, 8, 9, 2); fs(g, GOLD, 2); }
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
  function hitch() {   // (prop audit) a hitching rail on round posts, reins looped over it, a hat on a post, a plank water
    // trough with iron bands, and a pair of boots left standing by it
    return bake(240, 150, (g) => {
      shadow(g, 120, 144, 114, 6);
      for (const x of [34, 206]) { rr(g, x - 10, 44, 20, 104, 8); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(x + 3, 46, 6, 100); rr(g, x - 10, 44, 20, 104, 8); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); }
      rr(g, 16, 46, 208, 16, 8); fs(g, WOODL, 4.5); g.fillStyle = WOOD; g.fillRect(24, 55, 192, 4);
      for (const x of [34, 206]) { ell(g, x, 44, 11, 5); fs(g, WOODL, 3.5); }
      // the reins looped over the rail
      for (const k of [0, 1, 2]) { ell(g, 104 + k * 3, 74 + k * 2, 17 - k * 2, 22 - k * 2); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e0b878"; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(118, 90); g.quadraticCurveTo(126, 104, 120, 116); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e0b878"; g.lineWidth = 4; g.stroke();
      // the trough: planks, iron bands, blue water with a lighter ripple
      rr(g, 76, 98, 124, 48, 6); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 76, 98, 124, 48, 6); g.clip(); g.fillStyle = WOODD; g.fillRect(76, 128, 124, 20); g.fillStyle = WOODL; g.fillRect(76, 98, 124, 8); g.restore();
      g.beginPath(); g.moveTo(80, 122); g.lineTo(196, 122); g.strokeStyle = WOODD; g.lineWidth = 3; g.stroke();
      for (const x of [88, 188]) { rr(g, x - 5, 98, 10, 48, 2); fs(g, IRON_, 3); }
      rr(g, 76, 98, 124, 48, 6); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      rr(g, 82, 100, 112, 10, 4); fs(g, "#7cc4ea", 3); g.beginPath(); g.moveTo(104, 104); g.quadraticCurveTo(116, 101, 128, 104); g.moveTo(144, 105); g.quadraticCurveTo(154, 102, 166, 105); g.strokeStyle = "#c4e9f8"; g.lineWidth = 3; g.stroke();
      hat(g, 206, 40, 22, "#c8714a");
      boot(g, 30, 147, 0.4, BOOT, 3.5); boot(g, 42, 148, 0.4, BOOT, 3.5);
    });
  }
  function barrels() {   // (prop audit) three barrels stacked, a flowering barrel cactus beside them
    return bake(220, 170, (g) => {
      shadow(g, 110, 163, 100, 6);
      barrelAt(g, 22, 90, 1.25); barrelAt(g, 88, 84, 1.35); barrelAt(g, 56, 16, 1.2);
      ell(g, 188, 146, 20, 20); fs(g, CACT, 4.5); g.beginPath(); g.ellipse(188, 146, 8, 19, 0, 0, Math.PI * 2); g.strokeStyle = "#5f9e52"; g.lineWidth = 3; g.stroke();
      bloom(g, 188, 126, 9, PINK, YEL, 2.5);
    });
  }
  function bunting(k, f) {   // pennants on a rope across main street, between two tall posts; three frames so it flaps
    return bake(1200, 560, (g) => {   // tall posts, so the pennants pass over your head
      // (prop audit) thick posts with a knob on top and a cream base block; ten big pennants on a thick two-tone rope, in
      // western red, cream and denim, each with a darker fold and a star
      for (const x of [30, 1170]) { ell(g, x, 554, 26, 5); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
        rr(g, x - 16, 40, 32, 500, 8); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(x + 5, 44, 9, 492); g.fillStyle = WOODL; g.fillRect(x - 11, 44, 6, 492); rr(g, x - 16, 40, 32, 500, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        rr(g, x - 25, 516, 50, 40, 8); fs(g, "#f3e3c4", 6); g.fillStyle = "#dcc7a2"; g.fillRect(x + 9, 520, 12, 32);
        rr(g, x - 25, 516, 50, 40, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        rr(g, x - 20, 32, 40, 14, 5); fs(g, WOODD, 5); circ(g, x, 26, 14); fs(g, GOLD, 5); circ(g, x - 4, 22, 4); g.fillStyle = "#ffe7a0"; g.fill(); }
      const sag = [70, 78, 74][f];
      const yAt = (x) => 58 + Math.sin((x - 30) / 1140 * Math.PI) * sag;
      const cols = k ? [["#d9574a", "#b8443a", "#fff3d6"], ["#fff3d6", "#ecd6ac", "#d9574a"], ["#6f8fc0", "#56739f", "#fff3d6"]]
        : [["#6f8fc0", "#56739f", "#fff3d6"], ["#d9574a", "#b8443a", "#fff3d6"], ["#fff3d6", "#ecd6ac", "#6f8fc0"]];
      for (let i = 0; i < 10; i++) {
        const x = 108 + i * 109, y = yAt(x), sw = [0, 9, -8][(f + i) % 3], [c, cd, em] = cols[i % 3], yl = yAt(x - 40), yr = yAt(x + 40);
        g.beginPath(); g.moveTo(x - 40, yl); g.lineTo(x + 40, yr); g.lineTo(x + sw, y + 96); g.closePath(); g.fillStyle = c; g.fill();
        g.beginPath(); g.moveTo(x + 12, (y + yr) / 2 + 2); g.lineTo(x + 40, yr); g.lineTo(x + sw, y + 96); g.closePath(); g.fillStyle = cd; g.fill();   // the fold
        g.beginPath(); g.moveTo(x - 40, yl); g.lineTo(x + 40, yr); g.lineTo(x + sw, y + 96); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        A.star(g, x + sw * 0.3, y + 30, 15, 6.5); g.fillStyle = em; g.fill();
        rr(g, x - 42, Math.min(yl, yr) - 4, 84, 10, 4); g.fillStyle = cd; g.fill();   // the sewn hem over the rope
      }
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#c99a62"; g.lineWidth = 7; g.stroke();
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x) - 1.5); g.strokeStyle = "#ecca92"; g.lineWidth = 3; g.stroke();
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
  function saguaro(v) {   // 0: tall with two arms, 1: the same in flower, 2: a little one with two short arms
    // (prop audit) thick ribbed trunks with a lit left side, darker rib grooves and spine ticks, arms at different heights,
    // a cream-and-pink bloom crown (on the top in flower, on one arm otherwise)
    return bake(240, 360, (g) => {
      shadow(g, 120, 352, 72, 7);
      const s = v === 2 ? 0.72 : 1, base = 354, h = 322 * s, tw = 60 * s, aw = 40 * s, CD = "#5f9e52";
      const ticks = (x, y0, y1) => { g.beginPath(); for (let y = y0; y < y1; y += 22 * s) { g.moveTo(x - 3, y); g.lineTo(x - 7, y - 3); g.moveTo(x + 3, y + 8 * s); g.lineTo(x + 7, y + 5 * s); } g.strokeStyle = "#e8f2c8"; g.lineWidth = 2.5; g.stroke(); };
      const arm = (side, y, len, out) => {
        const x0 = 120 + side * tw * 0.3, x1 = 120 + side * out * s, yy = base - y, top = yy - len * s;
        const p = () => { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1 - side * 20 * s, yy); g.quadraticCurveTo(x1, yy, x1, yy - 22 * s); g.lineTo(x1, top); };
        p(); g.strokeStyle = O; g.lineWidth = aw + 10; g.stroke(); p(); g.strokeStyle = CACT; g.lineWidth = aw; g.stroke();
        g.beginPath(); g.moveTo(x1 - aw * 0.26, yy - 24 * s); g.lineTo(x1 - aw * 0.26, top + 4); g.strokeStyle = CACTL; g.lineWidth = aw * 0.24; g.stroke();
        g.beginPath(); g.moveTo(x1 + aw * 0.14, yy - 26 * s); g.lineTo(x1 + aw * 0.14, top + 8); g.strokeStyle = CD; g.lineWidth = 3.5; g.stroke();
        return [x1, top];
      };
      const A1 = v === 2 ? arm(1, 110, 66, 62) : arm(-1, 136, 92, 70), A2 = v === 2 ? arm(-1, 70, 40, 56) : arm(1, 196, 64, 66);
      // the trunk: a lit left side, two rib grooves, a shaded right edge
      const trunk = () => rr(g, 120 - tw / 2, base - h, tw, h, tw / 2);
      trunk(); g.fillStyle = CACT; g.fill(); g.save(); trunk(); g.clip();
      g.fillStyle = CACTL; g.fillRect(120 - tw / 2, base - h, tw * 0.3, h); g.fillStyle = "#6fb05e"; g.fillRect(120 + tw * 0.22, base - h, tw * 0.3, h);
      g.strokeStyle = CD; g.lineWidth = 4; for (const dx of [-0.08, 0.2]) { g.beginPath(); g.moveTo(120 + dx * tw, base - h + 20 * s); g.lineTo(120 + dx * tw, base); g.stroke(); }
      g.restore(); trunk(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ticks(120 - tw * 0.22, base - h + 34 * s, base - 16);
      ell(g, 120, base - h + 8 * s, tw * 0.22, 5 * s); g.fillStyle = "#c4e6a2"; g.fill();   // the woolly crown
      // blooms: a crown of them on top when in flower, else a little cluster on one arm
      const crown = (x, y, n, r) => { const P = n === 3 ? [[-1, 4], [0, -4], [1, 4]] : [[-0.6, 2], [0.6, 2]]; for (const [d, dy] of P) bloom(g, x + d * r * 1.25, y + dy, r, d ? PINK : CREAM, d ? YEL : "#f4b8c8", 3); };
      if (v === 1) crown(120, base - h + 4, 3, 19);
      else if (v === 0) crown(A1[0], A1[1] - 2, 2, 16);
      else crown(A1[0], A1[1] - 2, 2, 14);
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
  function sage() {   // (prop audit) a spiky sagebrush: silvery pointed leaf tufts in three tones, twiggy stems at its foot,
    // and little lavender flower sprigs poking out of the top
    return bake(200, 120, (g) => {
      shadow(g, 100, 113, 88, 6);
      const SL = "#cfdeb8", SM = "#a3bb8c", SD = "#7d986b";
      for (const [x0, x1, y1] of [[90, 52, 90], [96, 86, 84], [104, 124, 86], [110, 152, 94], [88, 36, 98]]) {   // stems
        const p = () => { g.beginPath(); g.moveTo(98 + (x0 - 98) * 0.4, 117); g.quadraticCurveTo(x0, 108, x1, y1); };
        p(); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); p(); g.strokeStyle = "#a87850"; g.lineWidth = 4; g.stroke();
      }
      // the lavender sprigs (behind the leaves, so they grow out of the bush)
      for (const [x, y, a] of [[64, 18, -0.25], [104, 9, 0.05], [142, 22, 0.3]]) {
        const bx = x - Math.sin(a) * 30, by = y + 34;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y + 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8a9f70"; g.lineWidth = 3; g.stroke();
        for (let k = 3; k >= 0; k--) { const q = k / 4, cx = lerp(x, bx, q * 0.6) + (k ? (k % 2 ? -5 : 5) : 0), cy = lerp(y + 4, by, q * 0.6); circ(g, cx, cy, k ? 5 : 5.5); fs(g, k ? "#b79be6" : "#d4c2f4", 2.5); }
      }
      // the bush: one pointed-leaf outline, a dark olive inside low on the right, silvery tufts on the upper left
      leafDome(g, 100, 102, 90, 74, 12, 0.13, 1); g.fillStyle = SM; g.fill(); g.save(); g.clip();
      leafDome(g, 118, 108, 82, 44, 10, 0.22, 3); g.fillStyle = SD; g.fill();
      g.beginPath(); for (const [x, y, l] of [[126, 92, 22], [150, 96, 20], [100, 98, 22], [168, 100, 16]]) for (const a of [-0.6, 0, 0.6]) leafAt(g, x, y, l, l * 0.26, a); g.fillStyle = SM; g.fill();
      g.beginPath(); for (const [x, y, l] of [[46, 74, 22], [68, 54, 24], [96, 42, 24], [124, 48, 22], [40, 94, 18], [80, 78, 20], [148, 62, 18]]) for (const a of [-0.6, 0, 0.6]) leafAt(g, x, y, l, l * 0.34, a);
      g.fillStyle = SL; g.fill();
      g.restore();
      leafDome(g, 100, 102, 90, 74, 12, 0.13, 1); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    });
  }
  function flowers() {   // (prop audit) desert marigolds and globe mallow on a feathery grey-green tuft, on a little sand mound
    return bake(160, 90, (g) => {
      g.beginPath(); g.moveTo(4, 88); g.quadraticCurveTo(80, 60, 156, 88); g.closePath(); fs(g, "#f2cf92", 4);
      g.beginPath(); g.moveTo(30, 80); g.quadraticCurveTo(80, 70, 130, 80); g.strokeStyle = "#e3b874"; g.lineWidth = 3; g.stroke();
      // the stems
      g.beginPath(); for (const [x0, x1, y1] of [[46, 34, 46], [62, 60, 30], [82, 86, 32], [96, 108, 34], [110, 128, 48]]) { g.moveTo(x0, 80); g.quadraticCurveTo(x0, (80 + y1) / 2, x1, y1); }
      g.strokeStyle = O; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = "#8fae78"; g.lineWidth = 2.5; g.stroke();
      // the feathery leaves, a darker row behind
      g.beginPath(); for (const [x, y] of [[56, 82], [104, 82]]) for (let k = -3; k <= 3; k++) leafAt(g, x, y, 22, 5, k * 0.4); fs(g, "#93ab82", 2.5);
      g.beginPath(); for (const [x, y] of [[40, 84], [80, 82], [120, 84]]) for (let k = -2; k <= 2; k++) leafAt(g, x, y, 18 + (k & 1) * 6, 5.5, k * 0.45); fs(g, "#b7cba4", 2.5);
      // globe mallow: little coral cups up a spike, a bud on top
      for (const [x, y] of [[60, 34], [108, 40]]) { bloom(g, x, y + 12, 9, "#f08a5a", "#c4583a", 3); bloom(g, x - 1, y - 4, 8, "#f6a070", "#c4583a", 3); }
      // desert marigolds (one cream)
      bloom(g, 34, 44, 13, "#ffd25a", "#e0902e", 3); bloom(g, 86, 30, 13, "#fff3d6", "#e8a33a", 3); bloom(g, 128, 46, 12, "#ffd25a", "#e0902e", 3);
    });
  }
  function rocks() {   // (prop audit) red-rock boulders with flat tops and strata (a lit top, a mid face, dark cracks), pebbles,
    // a tiny flowering cactus and a grass tuft at the foot
    return bake(260, 150, (g) => {
      shadow(g, 130, 143, 122, 7);
      const lump = (pts, topY, rightX, k) => {
        const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x, y, cx, cy] = pts[i]; cx != null ? g.quadraticCurveTo(cx, cy, x, y) : g.lineTo(x, y); } g.closePath(); };
        path(); g.fillStyle = "#e98a62"; g.fill(); g.save(); path(); g.clip();
        g.fillStyle = "#f4ad80"; g.fillRect(0, 0, 260, topY + 16); g.fillStyle = "#fbc69c"; g.fillRect(0, 0, 260, topY + 5);
        g.fillStyle = "#d9734f"; g.fillRect(rightX, 0, 80, 150);
        for (const [y, t] of [[topY + 40, 8], [topY + 62, 6]]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 260; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + k) * 2.5); g.lineTo(260, y + t); g.lineTo(0, y + t); g.closePath(); g.fillStyle = "#cf6a48"; g.fill(); }
        g.strokeStyle = "#b45a3e"; g.lineWidth = 4; g.beginPath(); for (const [x, y, l] of k === 1 ? [[196, topY + 18, 30]] : k === 2 ? [[104, topY + 8, 20]] : [[64, topY + 20, 34], [128, topY + 26, 24]]) { g.moveTo(x, y); g.lineTo(x + 5, y + l * 0.3); g.lineTo(x - 2, y + l * 0.62); g.lineTo(x + 3, y + l); } g.stroke();
        g.restore(); path(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      };
      lump([[16, 144], [24, 104], [34, 86], [52, 72], [92, 66], [140, 64], [160, 70], [172, 92], [176, 118], [182, 144]], 66, 140, 0);
      lump([[150, 144], [154, 116], [164, 100], [184, 90], [222, 88], [240, 96], [248, 114], [252, 144]], 90, 214, 1);
      lump([[66, 72], [72, 52], [90, 40], [122, 38], [134, 48], [138, 66], [100, 70]], 40, 118, 2);   // a smaller block resting on top
      for (const [x, y, rx] of [[110, 146, 11], [128, 147, 7], [210, 147, 8]]) { ell(g, x, y - 1, rx, rx * 0.55); fs(g, "#e8a070", 3); }
      // a tiny barrel cactus and a grass tuft
      ell(g, 36, 132, 14, 15); fs(g, CACT, 4); g.beginPath(); g.ellipse(36, 132, 6, 14, 0, 0, Math.PI * 2); g.strokeStyle = "#5f9e52"; g.lineWidth = 2.5; g.stroke(); bloom(g, 36, 116, 7, PINK, YEL, 2.5);
      g.beginPath(); for (let k = -2; k <= 2; k++) leafAt(g, 186, 147, 22 - Math.abs(k) * 3, 4.5, k * 0.4); fs(g, "#9ccf7a", 3);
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
      rockLayers(g, w, 500, top + 30, v + 3); if (v) ledges(g, w, top + 20, 470, 4, 1);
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
  // (prop audit) a hay bale: a lit top, a shaded base, straw ticks, two twine bands with a knot each
  const baleAt = (g, x, y, w, h) => {
    rr(g, x, y, w, h, Math.min(18, h * 0.25)); g.fillStyle = "#f6d27e"; g.fill(); g.save(); rr(g, x, y, w, h, Math.min(18, h * 0.25)); g.clip();
    g.fillStyle = "#fbe5a6"; g.fillRect(x, y, w, h * 0.22); g.fillStyle = "#e3b45c"; g.fillRect(x, y + h * 0.78, w, h * 0.22);
    g.strokeStyle = "#d9a94e"; g.lineWidth = Math.max(2.5, h * 0.045); g.beginPath();
    for (let k = 0; k < Math.round(w / 14); k++) { const px = x + 8 + ((k * 37) % (w - 16)), py = y + h * (0.3 + ((k * 53) % 40) / 100); g.moveTo(px - 5, py + 2); g.lineTo(px + 5, py - 2); } g.stroke();
    g.restore(); rr(g, x, y, w, h, Math.min(18, h * 0.25)); g.strokeStyle = O; g.lineWidth = Math.max(4, h * 0.075); g.stroke();
    for (const xx of [x + w * 0.3, x + w * 0.7]) { g.beginPath(); g.moveTo(xx, y + 3); g.lineTo(xx, y + h - 3); g.strokeStyle = BOOT; g.lineWidth = Math.max(4, h * 0.07); g.stroke(); circ(g, xx, y + h * 0.5, Math.max(3.5, h * 0.07)); fs(g, "#a8583a", 2.5); }
  };
  function stack() {   // hay bales stacked by the fence
    return bake(300, 200, (g) => { shadow(g, 150, 192, 140, 7); baleAt(g, 14, 110, 136, 80); baleAt(g, 150, 110, 136, 80); baleAt(g, 82, 34, 136, 80); });
  }
  function bale() {   // the obstacle bale on the road: one big bale with a wisp on top
    return bake(320, 220, (g) => {
      shadow(g, 160, 212, 150, 9);
      baleAt(g, 14, 50, 292, 160);   // (prop audit) the same bale as the stacks, with its straw ticks and twine knots
      for (const [x, l] of [[120, -26], [160, -34], [196, -22]]) { g.beginPath(); g.moveTo(x, 54); g.quadraticCurveTo(x + 8, 54 + l / 2, x + 14, 54 + l); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#f6d27e"; g.lineWidth = 3; g.stroke(); }
    });
  }
  function pumpTower() {   // the ranch's windmill pump (prop audit): thick two-tone lattice legs and braces, a ladder up the
    // middle, a platform under the wheel, a tail fin with a painted star, a big plank trough (the wheel turns, see special)
    return bake(300, 760, (g) => {
      shadow(g, 150, 752, 128, 7);
      const f = (y) => (750 - y) / 560, xa = (y) => lerp(64, 128, f(y)), xb = (y) => lerp(236, 172, f(y));
      const beam = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = w; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(x1 - w * 0.22, y1); g.lineTo(x2 - w * 0.22, y2); g.stroke(); };
      // the ladder up the middle (behind the braces)
      for (const x of [138, 162]) { g.beginPath(); g.moveTo(x, 748); g.lineTo(x, 196); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke(); }
      g.beginPath(); for (let y = 730; y > 200; y -= 30) { g.moveTo(138, y); g.lineTo(162, y); } g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 3.5; g.stroke();
      for (let k = 0; k < 4; k++) { const y1 = 740 - k * 135, y2 = y1 - 135; beam(xa(y1), y1, xb(y2), y2, 9); beam(xb(y1), y1, xa(y2), y2, 9); beam(xa(y2), y2, xb(y2), y2, 9); }
      beam(64, 750, 128, 190, 18); beam(236, 750, 172, 190, 18);
      // the platform under the wheel, its little rail
      rr(g, 92, 186, 116, 18, 5); fs(g, WOODL, 5); g.fillStyle = WOODD; g.fillRect(96, 197, 108, 5);
      for (const x of [98, 202]) { rr(g, x - 4, 160, 8, 28, 3); fs(g, WOOD, 3.5); } rr(g, 94, 156, 112, 8, 3); fs(g, WOOD, 3.5);
      // the tail fin, a star painted on it
      g.beginPath(); g.moveTo(166, 136); g.lineTo(258, 120); g.lineTo(292, 92); g.lineTo(290, 176); g.lineTo(258, 162); g.lineTo(166, 160); g.closePath(); fs(g, CORAL, 6);
      g.beginPath(); g.moveTo(258, 120); g.lineTo(292, 92); g.lineTo(290, 176); g.lineTo(258, 162); g.closePath(); g.fillStyle = "#d9705e"; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      A.star(g, 222, 147, 13, 6); g.fillStyle = "#fff3d6"; g.fill();
      rr(g, 118, 126, 64, 44, 8); fs(g, IRON, 6); g.fillStyle = "#7a838c"; g.fillRect(158, 130, 20, 36);
      // the pipe down to the trough, and the trough: planks, iron bands, water with a ripple
      g.beginPath(); g.moveTo(150, 204); g.lineTo(150, 660); g.lineTo(110, 660); g.lineTo(110, 676); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 5; g.stroke();
      rr(g, 14, 684, 140, 64, 8); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 14, 684, 140, 64, 8); g.clip(); g.fillStyle = WOODD; g.fillRect(14, 722, 140, 30); g.fillStyle = WOODL; g.fillRect(14, 684, 140, 9); g.restore();
      g.beginPath(); g.moveTo(18, 718); g.lineTo(150, 718); g.strokeStyle = WOODD; g.lineWidth = 3.5; g.stroke();
      for (const x of [28, 140]) { rr(g, x - 6, 684, 12, 64, 3); fs(g, IRON_, 3.5); }
      rr(g, 14, 684, 140, 64, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 22, 687, 124, 12, 4); fs(g, "#7cc4ea", 3.5); g.beginPath(); g.moveTo(44, 692); g.quadraticCurveTo(58, 689, 72, 692); g.moveTo(92, 693); g.quadraticCurveTo(104, 690, 116, 693); g.strokeStyle = "#c4e9f8"; g.lineWidth = 3.5; g.stroke();
    }, 1.5);
  }
  function vane() {   // the pump's wheel (prop audit): cream and butter blades with a darker trailing edge, a riveted rim, a hub cap
    return bake(280, 280, (g) => {
      g.translate(140, 140);
      for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8);
        g.beginPath(); g.moveTo(-7, -38); g.lineTo(-17, -128); g.lineTo(17, -128); g.lineTo(7, -38); g.closePath(); g.fillStyle = i % 2 ? "#fff3d6" : "#ffdf8a"; g.fill();
        g.beginPath(); g.moveTo(3, -38); g.lineTo(8, -128); g.lineTo(17, -128); g.lineTo(7, -38); g.closePath(); g.fillStyle = i % 2 ? "#ecd3a4" : "#e8b860"; g.fill();
        g.beginPath(); g.moveTo(-7, -38); g.lineTo(-17, -128); g.lineTo(17, -128); g.lineTo(7, -38); g.closePath(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.restore(); }
      for (const r of [118, 76]) { circ(g, 0, 0, r); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 8; g.stroke(); }
      for (let i = 0; i < 16; i++) { const a = (i + 0.5) * Math.PI / 8; circ(g, Math.cos(a) * 118, Math.sin(a) * 118, 3); g.fillStyle = "#5f666d"; g.fill(); }
      for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + 0.4); rr(g, -5, -76, 10, 52, 3); fs(g, IRON, 3.5); g.restore(); }
      circ(g, 0, 0, 26); fs(g, YEL, 5); circ(g, 4, 4, 15); g.fillStyle = "#e8b860"; g.fill(); circ(g, 0, 0, 7); fs(g, IRON, 3);
    });
  }
  // the railway trestle (drawn piece by piece in special(), world-anchored): a long deck on criss-crossed bents, right
  // across the valley from the station bluff (its water tower and little depot) to the mesa's tunnel mouth. Sizes are in
  // the old one-sprite trestle's pixels (1600 px = 4600 world units, ground at 560, the rail top at 76).
  function trestleDeck() {   // one seamless length of deck: rail, sleepers, the beam, the X-braced girder (840 px = 12 braces)
    return bake(840, 160, (g) => {
      g.translate(0, -70);
      g.fillStyle = WOODL; g.fillRect(0, 156, 840, 70);
      for (let x = 0; x < 840; x += 70) { g.beginPath(); g.moveTo(x, 156); g.lineTo(x + 70, 226); g.moveTo(x + 70, 156); g.lineTo(x, 226); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke(); }
      g.fillStyle = WOOD; g.fillRect(0, 100, 840, 60);
      g.strokeStyle = O; g.lineWidth = 7; for (const y of [100, 157, 226]) { g.beginPath(); g.moveTo(0, y); g.lineTo(840, y); g.stroke(); }
      g.strokeStyle = WOODD; g.lineWidth = 3; for (let x = 35; x < 840; x += 140) { g.beginPath(); g.moveTo(x, 104); g.lineTo(x, 154); g.stroke(); }   // the beam's plank joins
      railTop(g, 840);
    });
  }
  function railTop(g, w) {   // sleepers and the rail (y 72 to 102 of the trestle's pixels); (prop audit) two-tone sleepers, a lit
    // rail top, spikes
    for (let x = 4; x < w; x += 35) { rr(g, x, 80, 27, 22, 3); g.fillStyle = WOODD; g.fill(); g.fillStyle = WOOD; g.fillRect(x + 2, 88, 23, 4); rr(g, x, 80, 27, 22, 3); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke(); }
    g.fillStyle = O; g.fillRect(0, 72, w, 15); g.fillStyle = "#8d97a0"; g.fillRect(0, 75, w, 9); g.fillStyle = "#c9d2d8"; g.fillRect(0, 75, w, 3);
    for (let x = 4; x < w; x += 35) { g.fillStyle = "#4f4a48"; g.fillRect(x + 5, 87, 5, 5); g.fillRect(x + 17, 87, 5, 5); }
  }
  function trackTop() { return bake(840, 34, (g) => { g.translate(0, -70); railTop(g, 840); }); }   // the line on the bluff
  function trestleBent() {   // one leg: two posts and three X braces, on a little footing
    return bake(240, 430, (g) => {
      shadow(g, 120, 418, 112, 9);
      const x0 = 30, x1 = 210;
      for (const x of [x0, x1]) { rr(g, x - 15, 6, 30, 410, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(x + 4, 8, 9, 406); g.fillStyle = WOODL; g.fillRect(x - 11, 8, 6, 406); rr(g, x - 15, 6, 30, 410, 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      for (let k = 0; k < 3; k++) { const y = 26 + k * 130; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 130); g.moveTo(x1, y); g.lineTo(x0, y + 130); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
        rr(g, x0 - 18, y - 9, x1 - x0 + 36, 18, 5); fs(g, WOODD, 5); }
      for (const x of [x0, x1]) for (let k = 0; k < 3; k++) { circ(g, x, 26 + k * 130, 6); fs(g, IRON, 3); }
      for (const x of [x0, x1]) { rr(g, x - 22, 398, 44, 22, 5); fs(g, "#d9c3a0", 5); }
    });
  }
  function trestleSign() {   // Baba's railway, from Choo-Choo Circuit: (prop audit) a cream plank sign in a brown frame, bolted on
    // the girder, dark brown letters
    return bake(940, 60, (g) => {
      rr(g, 160, 3, 620, 54, 10); fs(g, WOODD, 5);
      rr(g, 172, 10, 596, 40, 6); g.fillStyle = "#f8e6c0"; g.fill(); g.fillStyle = "#eed39f"; g.fillRect(172, 31, 596, 19);
      g.beginPath(); g.moveTo(176, 31); g.lineTo(764, 31); g.strokeStyle = "#d9b47a"; g.lineWidth = 2.5; g.stroke();
      rr(g, 172, 10, 596, 40, 6); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      for (const x of [166, 774]) for (const y of [16, 44]) { circ(g, x, y, 4.5); fs(g, IRON, 2.5); }
      words(g, "CHOO-CHOO CIRCUIT LINE", 470, 30, 540, 30, "#5b3624");
      A.star(g, 196, 30, 11, 5); fs(g, "#d9574a", 2.5); A.star(g, 744, 30, 11, 5); fs(g, "#d9574a", 2.5);
    });
  }
  // the mesa the line tunnels into: its left face is a cliff with the tunnel's dark mouth (1 px = 10 world units, ground at 440)
  function tunnelMesa() {
    return bake(1300, 450, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(4, 446); g.lineTo(4, 70); g.quadraticCurveTo(4, 50, 24, 50); g.lineTo(380, 50); g.quadraticCurveTo(420, 50, 440, 20);
        g.quadraticCurveTo(450, 6, 470, 6); g.lineTo(760, 6); g.quadraticCurveTo(790, 6, 800, 30); g.lineTo(860, 120); g.lineTo(1040, 120); g.quadraticCurveTo(1070, 120, 1090, 160);
        g.quadraticCurveTo(1180, 380, 1296, 446); g.closePath(); };
      shape(); g.fillStyle = RED; g.fill(); g.save(); g.clip();
      rockLayers(g, 1300, 450, 70, 2); ledges(g, 1300, 60, 430, 4, 2);
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(0, 0, 30, 450);   // the cliff face, in a touch of shade
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the tunnel mouth (x 60 to 230), its floor at the deck's rail
      g.beginPath(); g.moveTo(60, 301); g.lineTo(60, 230); g.arc(145, 230, 85, Math.PI, 0); g.lineTo(230, 301); g.closePath(); fs(g, "#5b3b30", 6);
      for (const x of [520, 640]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, -24); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = CACT; g.lineWidth = 8; g.stroke(); }
    }, 1);   // (Mr. Picky: 1300 px, it was 2600 at x2)
  }
  function portal() {   // the stone arch round the tunnel mouth: 1 px = 10 world units. (prop audit) cut stone blocks in two
    // tones, a keystone with its date, the dark tunnel inside; the canvas starts 30 px higher so the arch's crown isn't cut
    return bake(230, 190, (g) => {
      g.translate(-30, -120);
      g.beginPath(); g.moveTo(60, 304); g.lineTo(60, 230); g.arc(145, 230, 85, Math.PI, 0); g.lineTo(230, 304); g.closePath(); g.fillStyle = "#4a3028"; g.fill();
      g.beginPath(); g.moveTo(72, 304); g.lineTo(72, 232); g.arc(145, 232, 73, Math.PI, 0); g.lineTo(218, 304); g.closePath(); g.fillStyle = "#3a241e"; g.fill();
      const block = (pts, k) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = k % 2 ? STONED : STONE; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); };
      const P = (a, r) => [145 + Math.cos(a) * r, 230 + Math.sin(a) * r];
      for (let i = 0; i < 9; i++) { if (i === 4) continue; const a0 = Math.PI + i * Math.PI / 9, a1 = a0 + Math.PI / 9; block([P(a0, 85), P(a0, 107), P((a0 + a1) / 2, 108), P(a1, 107), P(a1, 85)], i);
        const [lx, ly] = P(a0 + 0.06, 100), [mx, my] = P(a1 - 0.06, 100); g.beginPath(); g.moveTo(lx, ly); g.lineTo(mx, my); g.strokeStyle = i % 2 ? "#e2c79e" : "#f6e6c8"; g.lineWidth = 4; g.stroke(); }
      for (const x of [40, 230]) for (let k = 0; k < 3; k++) { const y = 234 + k * 24; rr(g, x + (k % 2 ? 2 : 0), y, 18, 24, 3); g.fillStyle = (k + x) % 2 ? STONED : STONE; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.fillStyle = "#f6e6c8"; g.fillRect(x + 3 + (k % 2 ? 2 : 0), y + 3, 12, 4); }
      g.beginPath(); g.moveTo(127, 114); g.lineTo(163, 114); g.lineTo(158, 150); g.lineTo(132, 150); g.closePath(); fs(g, "#f2c14e", 4.5); g.fillStyle = "#d79a2c"; g.fillRect(150, 118, 8, 28);   // the keystone
      words(g, "1886", 145, 132, 24, 13, "#7a4e32");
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
      rr(g, 104, 110, 32, 500, 8); g.fillStyle = "#e9e2d4"; g.fill(); g.fillStyle = "#c9c0ae"; g.fillRect(122, 112, 12, 496); g.fillStyle = "#fffaf3"; g.fillRect(108, 112, 5, 496);
      rr(g, 104, 110, 32, 500, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const y of [340, 560]) { rr(g, 100, y, 40, 14, 4); fs(g, "#8d97a0", 4); }
      rr(g, 20, 226, 200, 22, 9); fs(g, "#4f4466", 6);
      for (const x of [56, 184]) {
        circ(g, x, 300, 46); fs(g, "#4f4466", 6);
        g.beginPath(); g.arc(x, 300, 52, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#4f4466"; g.lineWidth = 6; g.stroke();
        circ(g, x, 300, 33); fs(g, "#fff3d6", 4); circ(g, x, 300, 27); fs(g, "#8a3b3b", 3);
        rr(g, x - 6, 244, 12, 12, 3); fs(g, "#4f4466", 4);
      }
      g.beginPath(); g.moveTo(98, 196); g.quadraticCurveTo(100, 166, 120, 164); g.quadraticCurveTo(140, 166, 142, 196); g.closePath(); fs(g, YEL, 5);   // the bell
      circ(g, 120, 200, 7); fs(g, YEL, 4);
      for (const a of [-0.62, 0.62]) {   // the crossbuck
        g.save(); g.translate(120, 82); g.rotate(a); rr(g, -118, -26, 236, 52, 9); fs(g, "#fffaf3", 6);
        rr(g, -110, -18, 220, 36, 6); g.strokeStyle = "#d9574a"; g.lineWidth = 4; g.stroke();
        g.font = "700 27px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#5b3624";
        { const [l, r] = a < 0 ? ["RAIL", "ROAD"] : ["CROSS", "ING"]; g.fillText(l, -60, 1.5); g.fillText(r, 60, 1.5); }   // each word split round the middle bolt, so the other arm hides none of it
        g.restore();
      }
      circ(g, 120, 82, 9); fs(g, WOODD, 4);
    });
  }
  function bridgePost() {   // a big post at each end of the gulch bridge, with a rope coil
    return bake(110, 300, (g) => {
      shadow(g, 55, 292, 44, 6);
      // (prop audit) a log: bark grooves, a shaded side, a cut top with its rings, rope wrapped round, an iron band
      rr(g, 26, 52, 58, 244, 12); g.fillStyle = WOOD; g.fill(); g.save(); rr(g, 26, 52, 58, 244, 12); g.clip();
      g.fillStyle = WOODD; g.fillRect(66, 52, 20, 244); g.fillStyle = WOODL; g.fillRect(30, 52, 8, 244);
      g.strokeStyle = WOODD; g.lineWidth = 3.5; g.beginPath(); for (const [x, y0, y1] of [[44, 80, 140], [54, 190, 280], [46, 220, 270], [58, 70, 120]]) { g.moveTo(x, y0); g.quadraticCurveTo(x + 4, (y0 + y1) / 2, x - 1, y1); } g.stroke();
      g.restore(); rr(g, 26, 52, 58, 244, 12); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 55, 52, 29, 12); fs(g, "#f2cf96", 5); ell(g, 55, 52, 18, 7); g.strokeStyle = "#d9a96a"; g.lineWidth = 3; g.stroke(); ell(g, 55, 52, 8, 3); g.stroke();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(55, 136 + k * 16, 32, 9, -0.12, 0, Math.PI); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#c99a62"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(55, 138 + k * 16, 30, 8, -0.12, 0.3, Math.PI - 0.3); g.stroke(); }
      rr(g, 22, 246, 66, 16, 5); fs(g, IRON, 4.5); for (const x of [36, 74]) { circ(g, x, 254, 3); g.fillStyle = O; g.fill(); }
    });
  }
  function bRail() {   // the bridge rail: wooden posts with a thick rope
    return bake(300, 130, (g) => {
      const xs = [24, 150, 276];
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(xs[k], 48); g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, 88, xs[k + 1], 48); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke(); }
      for (const x of xs) { rr(g, x - 12, 30, 24, 96, 7); fs(g, WOOD, 5); circ(g, x, 30, 13); fs(g, WOODL, 5); }
    });
  }
  // a tumbleweed (prop audit): an open round tangle of thick twig loops in two tones, gaps showing through, a few dry
  // leaf flecks (drawn turning as it rolls)
  function weed() {
    return bake(200, 200, (g) => {
      let sd = 41; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
      const loops = (n, rmax) => { const L = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = r() * 34, rad = 24 + r() * Math.max(4, rmax - d - 24); L.push([100 + Math.cos(a) * d, 100 + Math.sin(a) * d, rad, r() * Math.PI * 2, 1.5 + r() * 1.7]); } return L; };
      const path = (L) => { g.beginPath(); for (const [x, y, rad, a, l] of L) { g.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); g.arc(x, y, rad, a, a + l); } };
      const back = loops(10, 76), front = loops(12, 80);
      for (let k = 0; k < 6; k++) front.push([100, 100, 72 + (k % 2) * 4, k * 1.05 + 0.3, 0.8]);   // the ball's broken rim
      g.beginPath(); for (let k = 0; k < 14; k++) { const a = k * 0.449 + 0.2 + r() * 0.2, r0 = 64, r1 = 84 + r() * 6; g.moveTo(100 + Math.cos(a) * r0, 100 + Math.sin(a) * r0); g.lineTo(100 + Math.cos(a + 0.08) * r1, 100 + Math.sin(a + 0.08) * r1); }
      g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#946640"; g.lineWidth = 3.5; g.stroke();   // twig ends bristling out
      path(back); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#946640"; g.lineWidth = 4.5; g.stroke();
      path(front); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#c49460"; g.lineWidth = 6; g.stroke();
      path(front.slice(0, 7)); g.strokeStyle = "#e2bd84"; g.lineWidth = 3; g.stroke();
      g.beginPath(); for (const [x, y, a] of [[62, 58, -0.6], [140, 72, 0.9], [118, 140, 2.6], [56, 128, -2.2], [100, 34, 0.2]]) leafAt(g, x, y, 18, 6, a); fs(g, "#d8bf78", 3);
    });
  }
  // a dust devil (prop audit): a tapering funnel of sand with swoosh bands (tan and sand on pale cream) that curl out at
  // their tips, grit and a twig flung out, a dust puff at its foot; three frames march the bands down, so it spins
  function devil(f) {
    return padBake("devil" + f, 30, 0, 200, 420, (g) => {
      const top = 40, bot = 380, cxAt = (y) => 100 + Math.sin(y * 0.011 + 0.4) * 12, hw = (y) => lerp(80, 16, Math.pow(clamp((y - top) / (bot - top), 0, 1), 0.85)) + Math.sin(y * 0.06 + f * 2.1) * 5;
      const funnel = () => { g.beginPath(); g.moveTo(cxAt(top) - hw(top), top); for (let y = top; y <= bot; y += 8) g.lineTo(cxAt(y) - hw(y), y); for (let y = bot; y >= top; y -= 8) g.lineTo(cxAt(y) + hw(y), y);
        for (let k = 1; k <= 4; k++) { const x0 = cxAt(top) + hw(top) - (k - 1) * hw(top) / 2, x1 = x0 - hw(top) / 2; g.quadraticCurveTo((x0 + x1) / 2, top - 16 - (k % 2) * 6, x1, top); } g.closePath(); };
      funnel(); g.fillStyle = "#fbe8c4"; g.fill(); g.save(); funnel(); g.clip();
      const step = 46, BAND = ["#e0ad72", "#efc790"], ends = [];
      for (let k = -2; k < 9; k++) {
        const y = top + 10 + (k + f * 2 / 3) * step; if (y < top - step || y > bot + step) continue;
        const w = hw(clamp(y, top, bot)), c = cxAt(y), d = 9, t = Math.max(8, w * 0.32), side = k % 2 ? 1 : -1;
        const xl = c - w - 4, xr = c + w + 4, yl = y + side * d, yr = y - side * d;
        g.beginPath(); g.moveTo(xl, yl); g.quadraticCurveTo(c, y - t * 1.2, xr, yr); g.quadraticCurveTo(c, y + t * 1.2, xl, yl); g.closePath(); g.fillStyle = BAND[mod(k, 2)]; g.fill();
        g.beginPath(); g.moveTo(xl, yl); g.quadraticCurveTo(c, y + t * 1.2, xr, yr); g.strokeStyle = "#cf9a60"; g.lineWidth = 3.5; g.stroke();
        if (y > top + 6 && y < bot - 30) ends.push([side > 0 ? c + w : c - w, side > 0 ? yr : yl, side, BAND[mod(k, 2)], w]);
      }
      g.restore(); funnel(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the curled tips flicking out at the edges
      for (const [x, y, sd, col, w] of ends) { const s = clamp(w / 60, 0.45, 1.1);
        const p = () => { g.beginPath(); g.moveTo(x - sd * 8 * s, y + 2); g.quadraticCurveTo(x + sd * 20 * s, y + 2, x + sd * 20 * s, y - 10 * s); g.quadraticCurveTo(x + sd * 19 * s, y - 20 * s, x + sd * 9 * s, y - 16 * s); };
        p(); g.strokeStyle = O; g.lineWidth = 10 * s + 1; g.stroke(); p(); g.strokeStyle = col; g.lineWidth = 5 * s; g.stroke(); }
      // grit and a twig flung out round it
      for (let i = 0; i < 5; i++) { const a = i * 2.2 + f * 2.1, y = 90 + i * 60, x = cxAt(y) + Math.cos(a) * (hw(y) + 22); circ(g, x, y + Math.sin(a) * 8, 5); fs(g, "#c99560", 2.5); }
      { const a = f * 2.1 + 1, y = 150 + f * 40, x = cxAt(y) + Math.cos(a) * (hw(y) + 30); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.moveTo(2, 0); g.lineTo(9, -7); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#a87850"; g.lineWidth = 3; g.stroke(); g.restore(); }
      // the dust puff at its foot: one bumpy shape with a flat base, a darker lower half
      const puff = () => { g.beginPath(); g.moveTo(30, 419); g.lineTo(30, 404); g.arc(48, 402, 18, Math.PI, Math.PI * 1.75); g.arc(78, 386, 24, Math.PI * 1.15, Math.PI * 1.85); g.arc(112, 384, 26, Math.PI * 1.15, Math.PI * 1.9); g.arc(146, 398, 20, Math.PI * 1.2, Math.PI * 2); g.lineTo(166, 419); g.closePath(); };
      puff(); g.fillStyle = "#fbe8c4"; g.fill(); g.save(); puff(); g.clip(); g.fillStyle = "#efd3a4"; g.fillRect(0, 404, 230, 20); g.restore(); puff(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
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
  // with chimney smoke, the rodeo grandstand with flags, a little chapel with its bell, the Gulch Mine with an ore
  // cart, oil-lantern posts that glow, cactus gardens in bloom, more windmill pumps. All new keys start "wg".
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
  // the house oil lantern (a hurricane lantern, after house/js/props.js "lantern" v1): a wire bail, a vented red cap, a
  // cream glass globe (a shaded right side) round a flame, guard wires, a red fount. Centre of the globe at x, y; s = its
  // height (about 1.45 s tall overall, as before). (prop audit: no gloss streak, no glow fill)
  function hurricane(g, x, y, s, lw) {
    const L = lw || Math.max(2, s * 0.07), red = "#c4604c", redS = "#9e4a3c", redL = "#d97a62";
    g.beginPath(); g.arc(x, y - s * 0.5, s * 0.32, Math.PI, 0); g.strokeStyle = O; g.lineWidth = L * 1.3; g.stroke(); g.strokeStyle = IRON; g.lineWidth = L * 0.5; g.stroke();
    rr(g, x - s * 0.12, y - s * 0.82, s * 0.24, s * 0.16, s * 0.04); fs(g, redL, L);
    g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.48); g.lineTo(x - s * 0.18, y - s * 0.68); g.lineTo(x + s * 0.18, y - s * 0.68); g.lineTo(x + s * 0.3, y - s * 0.48); g.closePath(); fs(g, red, L);
    g.beginPath(); for (const d of [-0.1, 0, 0.1]) { g.moveTo(x + d * s * 1.5, y - s * 0.64); g.lineTo(x + d * s * 1.7, y - s * 0.53); } g.strokeStyle = redS; g.lineWidth = Math.max(1.5, L * 0.5); g.stroke();
    const globe = () => { g.beginPath(); g.moveTo(x - s * 0.22, y - s * 0.48); g.bezierCurveTo(x - s * 0.5, y - s * 0.3, x - s * 0.5, y + s * 0.2, x - s * 0.32, y + s * 0.38); g.lineTo(x + s * 0.32, y + s * 0.38); g.bezierCurveTo(x + s * 0.5, y + s * 0.2, x + s * 0.5, y - s * 0.3, x + s * 0.22, y - s * 0.48); g.closePath(); };
    globe(); g.fillStyle = "#fff1c4"; g.fill(); g.save(); globe(); g.clip(); g.fillStyle = "#f3d590"; g.fillRect(x + s * 0.16, y - s * 0.5, s * 0.4, s * 0.9); g.restore();
    globe(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    g.beginPath(); g.moveTo(x, y - s * 0.26); g.bezierCurveTo(x - s * 0.17, y - s * 0.06, x - s * 0.15, y + s * 0.16, x, y + s * 0.18); g.bezierCurveTo(x + s * 0.15, y + s * 0.16, x + s * 0.17, y - s * 0.06, x, y - s * 0.26); g.closePath(); fs(g, "#f2a93b", L * 0.7);
    ell(g, x, y + s * 0.06, s * 0.06, s * 0.09); g.fillStyle = "#fff7e0"; g.fill();
    g.beginPath(); g.moveTo(x - s * 0.24, y - s * 0.46); g.bezierCurveTo(x - s * 0.58, y - s * 0.22, x - s * 0.56, y + s * 0.2, x - s * 0.4, y + s * 0.38); g.moveTo(x + s * 0.24, y - s * 0.46); g.bezierCurveTo(x + s * 0.58, y - s * 0.22, x + s * 0.56, y + s * 0.2, x + s * 0.4, y + s * 0.38);
    g.strokeStyle = O; g.lineWidth = L * 0.95; g.stroke(); g.strokeStyle = IRON; g.lineWidth = L * 0.35; g.stroke();
    const fount = () => { g.beginPath(); g.moveTo(x - s * 0.4, y + s * 0.38); g.quadraticCurveTo(x - s * 0.48, y + s * 0.5, x - s * 0.38, y + s * 0.58); g.lineTo(x + s * 0.38, y + s * 0.58); g.quadraticCurveTo(x + s * 0.48, y + s * 0.5, x + s * 0.4, y + s * 0.38); g.closePath(); };
    fount(); g.fillStyle = red; g.fill(); g.save(); fount(); g.clip(); g.fillStyle = redS; g.fillRect(x + s * 0.2, y + s * 0.36, s * 0.3, s * 0.24); g.restore(); fount(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
  }
  // a lantern lit, drawn live: (prop audit, no glow halos) two flat pale discs that breathe a little, like a flame
  function glowAt(g, x, y, r, t, ph) {
    if (r < 1.5) return;
    const q = 0.85 + 0.15 * Math.sin(t * 7 + ph) * Math.sin(t * 3.1 + ph * 2);
    g.fillStyle = "rgba(255,226,150,.2)"; g.beginPath(); g.arc(x, y, r * 0.62 * q, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,236,170,.26)"; g.beginPath(); g.arc(x, y, r * 0.4 * q, 0, Math.PI * 2); g.fill();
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
      for (const x of [250, 510]) { circ(g, x, 22, 11); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 4; g.stroke(); }   // eye bolts for the chains
      rr(g, 20, 30, 720, 222, 34); fs(g, "#a9784e", 9);
      rr(g, 44, 52, 672, 178, 24); g.fillStyle = WOODL; g.fill(); g.save(); rr(g, 44, 52, 672, 178, 24); g.clip(); g.fillStyle = "#e0b47e"; g.fillRect(44, 142, 672, 90);
      g.fillStyle = WOODD; g.fillRect(44, 139, 672, 5); g.restore(); grain(g, 50, 56, 660, 82, 7); grain(g, 50, 146, 660, 80, 3);
      rr(g, 44, 52, 672, 178, 24); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      words(g, "WELCOME TO", 380, 100, 330, 42, "#7a5545"); words(g, "TUMBLEWEED GULCH", 380, 186, 480, 62, "#9a3e26");
      for (const x of [96, 664]) { A.star(g, x, 141, 24, 10); fs(g, GOLDL, 5); }
      horseshoe(g, 380, 34, 26, 12, true, 4);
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
  function rowelArt() {   // (prop audit: it read as a sheriff's badge) a spur rowel: ten slim points, a darker inner steel, a hub
    return bake(140, 140, (g) => {
      g.translate(70, 70);
      const pts = (ro, ri) => { g.beginPath(); for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i * Math.PI / 10, q = i % 2 ? ri : ro; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
      pts(62, 20); fs(g, STEEL, 4.5); pts(40, 16); g.fillStyle = "#a9b4bc"; g.fill();
      circ(g, 0, 0, 17); fs(g, GOLD, 4); circ(g, 0, 0, 6); fs(g, IRON, 2.5);
    });
  }

  // (prop audit 2026-12-28: it still read as a barn, and Jaime is scared of barns) a long, low brown log STABLE: honey
  // lap boards on a stone footing, a shallow single-pitch shingle roof that runs out over a covered porch on posts, a row
  // of stall half-doors (top halves open onto hay racks, no horses), a STABLES board with horseshoes, a hay cart on the
  // porch, bales and a lantern; the weathervane on its post at the roof's high end turns (live). 720 x 640, 2700 world.
  const BN = { w: 720, h: 640, vane: [150, 214] };
  const HONEY = "#e6b77a", CEDAR = "#9a6a48", CEDARD = "#7f5438";
  function stable() {
    return bake(BN.w, BN.h, (g) => {
      shadow(g, 360, 628, 340, 12);
      const rTop = (x) => 262 + (x - 24) * 0.09, rBot = (x) => rTop(x) + 48;   // the roof slab's top and fascia lines
      // the wall: lap boards under the roof
      const wall = () => { g.beginPath(); g.moveTo(56, 604); g.lineTo(56, rBot(56) - 6); g.lineTo(664, rBot(664) - 6); g.lineTo(664, 604); g.closePath(); };
      wall(); g.fillStyle = HONEY; g.fill(); g.save(); wall(); g.clip();
      for (let y = 300; y < 604; y += 30) { g.fillStyle = "#cf9b62"; g.fillRect(56, y + 23, 608, 7); g.fillStyle = "#f2cb92"; g.fillRect(56, y, 608, 5); }
      g.fillStyle = "rgba(122,78,50,.16)"; g.fillRect(56, rBot(56), 608, 26);   // the porch roof's shade on the wall
      g.restore(); wall(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the stone footing and the porch boards
      rr(g, 40, 596, 640, 34, 8); fs(g, STONE, 6); for (let x = 50; x < 670; x += 56) { rr(g, x, 602, 48, 22, 8); g.strokeStyle = STONED; g.lineWidth = 3; g.stroke(); }
      // the stall half-doors: top halves open (a dark stall, a hay rack), bottom halves shut with a Z brace
      for (const cx of [176, 334, 492]) {
        rr(g, cx - 58, 400, 116, 200, 6); fs(g, CEDAR, 6);   // the frame
        rr(g, cx - 46, 410, 92, 74, 4); fs(g, "#5a3a2c", 4);
        leafDome(g, cx, 470, 38, 34, 8, 0.14, cx); fs(g, "#f6d27e", 4);   // hay heaped in the rack
        g.beginPath(); for (const dx of [-20, 0, 20]) { g.moveTo(cx + dx - 7, 458); g.lineTo(cx + dx, 451); g.lineTo(cx + dx + 7, 458); } g.strokeStyle = "#d9a94e"; g.lineWidth = 3.5; g.stroke();
        rr(g, cx - 44, 466, 88, 12, 3); fs(g, WOODD, 3);   // the rack's rail
        rr(g, cx - 50, 486, 100, 108, 4); fs(g, "#b07a52", 6);   // the lower door
        g.save(); rr(g, cx - 50, 486, 100, 108, 4); g.clip(); g.strokeStyle = CEDARD; g.lineWidth = 4; for (let x = cx - 25; x < cx + 50; x += 25) { g.beginPath(); g.moveTo(x, 486); g.lineTo(x, 594); g.stroke(); }
        g.lineWidth = 9; g.strokeStyle = CEDAR; g.beginPath(); g.moveTo(cx - 44, 498); g.lineTo(cx + 44, 498); g.lineTo(cx - 44, 582); g.lineTo(cx + 44, 582); g.stroke(); g.restore();
        rr(g, cx - 54, 480, 108, 12, 4); fs(g, WOODL, 4);   // the door's top ledge
        for (const y of [504, 568]) { rr(g, cx - 54, y - 5, 26, 10, 3); fs(g, IRON, 3); }
        horseshoe(g, cx, 548, 14, 7, true, 2.5);   // one nailed on each door, for luck
      }
      // the roof: a shallow single-pitch slab of cedar shingles, a fascia board, running out over the porch
      const roof = () => { g.beginPath(); g.moveTo(24, rTop(24)); g.lineTo(700, rTop(700)); g.lineTo(700, rBot(700)); g.lineTo(24, rBot(24)); g.closePath(); };
      roof(); g.fillStyle = CEDAR; g.fill(); g.save(); roof(); g.clip();
      for (let r = 0; r < 2; r++) for (let x = (r ? 18 : 0); x < 720; x += 36) { const y = rTop(x) + 8 + r * 16; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 18, y + 8); g.arc(x, y + 8, 18, Math.PI, 0, true); g.lineTo(x + 18, y); g.strokeStyle = CEDARD; g.lineWidth = 3.5; g.stroke(); }
      g.fillStyle = "#b3805a"; g.beginPath(); g.moveTo(24, rTop(24)); g.lineTo(700, rTop(700)); g.lineTo(700, rTop(700) + 7); g.lineTo(24, rTop(24) + 7); g.fill();   // the lit top edge
      g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(20, rBot(20) - 14); g.lineTo(704, rBot(704) - 14); g.lineTo(704, rBot(704) + 4); g.lineTo(20, rBot(20) + 4); g.closePath(); fs(g, WOODD, 6);   // the fascia
      // the porch posts (log posts with a darker side)
      for (const x of [40, 255, 413, 680]) { const y0 = rBot(x) + 2; rr(g, x - 12, y0, 24, 600 - y0, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(x + 3, y0 + 2, 7, 596 - y0); rr(g, x - 12, y0, 24, 600 - y0, 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        g.beginPath(); for (const d of [-1, 1]) { if ((x < 100 && d < 0) || (x > 620 && d > 0)) continue; g.moveTo(x + d * 36, y0 + 1); g.lineTo(x + d * 10, y0 + 28); }
        g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 5; g.stroke(); }
      // the STABLES board hung under the fascia, horseshoes either side
      for (const x of [292, 428]) { g.beginPath(); g.moveTo(x, rBot(x) + 2); g.lineTo(x, rBot(x) + 14); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      rr(g, 262, 350, 196, 42, 10); fs(g, "#7a5545", 6); rr(g, 270, 357, 180, 28, 6); fs(g, WOODL, 3); words(g, "STABLES", 360, 371, 132, 26, "#7a4e32");
      horseshoe(g, 244, 370, 13, 6.5, true, 2.5); horseshoe(g, 476, 370, 13, 6.5, true, 2.5);
      // the weathervane's post at the roof's high end
      rr(g, BN.vane[0] - 6, BN.vane[1] - 4, 12, rTop(BN.vane[0]) - BN.vane[1] + 10, 4); fs(g, IRON, 4); circ(g, BN.vane[0], BN.vane[1] - 6, 8); fs(g, GOLD, 3.5);
      // a lantern on the end post, a hay cart and bales on the porch
      g.beginPath(); g.moveTo(600, rBot(600) + 4); g.lineTo(600, rBot(600) + 30); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); hurricane(g, 600, rBot(600) + 64, 40, 4);
      baleAt(g, 30, 540, 120, 62); baleAt(g, 60, 486, 90, 56);
      boot(g, 424, 598, 0.42, BOOT, 4); boot(g, 440, 600, 0.42, BOOTL, 4);   // a pair of riding boots left on the porch
      // the hay cart: a plank box heaped with hay, a big spoked wheel, its shafts down on the porch
      g.beginPath(); g.moveTo(560, 590); g.lineTo(704, 574); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
      leafDome(g, 610, 522, 66, 40, 9, 0.12, 2); fs(g, "#f6d27e", 5);
      g.beginPath(); for (const [x, y] of [[580, 506], [604, 494], [630, 500], [652, 512]]) { g.moveTo(x - 8, y + 6); g.lineTo(x, y); g.lineTo(x + 8, y + 6); } g.strokeStyle = "#d9a94e"; g.lineWidth = 4; g.stroke();
      rr(g, 544, 518, 132, 46, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(546, 542, 128, 20); rr(g, 544, 518, 132, 46, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(548, 541); g.lineTo(672, 541); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      circ(g, 612, 574, 32); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 8; g.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.3; g.beginPath(); g.moveTo(612 + Math.cos(a) * 28, 574 + Math.sin(a) * 28); g.lineTo(612 - Math.cos(a) * 28, 574 - Math.sin(a) * 28); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 3.5; g.stroke(); }
      circ(g, 612, 574, 9); fs(g, WOODD, 4);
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
      // (prop audit) four big tiers: a lit seat plank over a shaded riser, cushions here and there; thick posts
      for (let x = 80; x <= 1320; x += 155) { rr(g, x - 15, 150, 30, 350, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(x + 4, 152, 9, 346); rr(g, x - 15, 150, 30, 350, 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      for (let k = 3; k >= 0; k--) { const y = 452 - k * 72, x0 = 56 + k * 26, w = 1288 - k * 52;   // back row first
        rr(g, x0, y + 4, w, 44, 4); g.fillStyle = WOODD; g.fill(); g.fillStyle = "#8f6240"; g.fillRect(x0 + 4, y + 30, w - 8, 14); rr(g, x0, y + 4, w, 44, 4); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        rr(g, x0 - 8, y - 18, w + 16, 26, 6); g.fillStyle = WOODL; g.fill(); g.fillStyle = "#f6dcae"; g.fillRect(x0 - 4, y - 16, w + 8, 6); g.fillStyle = WOOD; g.fillRect(x0 - 4, y + 2, w + 8, 4); rr(g, x0 - 8, y - 18, w + 16, 26, 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        for (let c = 0; c < 16; c++) { const cx = x0 + 60 + c * 80; if (cx > x0 + w - 40) break; if ((c * 7 + k * 3) % 5 < 2) { rr(g, cx - 24, y - 34, 48, 18, 7); fs(g, [CORAL, TEAL, YEL, PINK, BLUE][(c + k) % 5], 4); } } }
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
  // the Gulch Mine: a mound of layered red rock (ledges, cracks, scrub), a timber portal with a dark mouth and a
  // lantern inside (glowing, live), rails out to an ore cart heaped with ore, a pickaxe. 820 x 560, 2700 world.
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
      rr(g, 320, 210, 160, 56, 10); fs(g, WOODL, 5); words(g, "GULCH MINE", 400, 238, 136, 26, BOOT);
      g.beginPath(); g.moveTo(400, 314); g.lineTo(400, 300); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); hurricane(g, MN.lamp[0], MN.lamp[1], 34, 3.5);
      // the rails and the ore cart
      for (const x of [360, 440]) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x + (x - 400) * 2.6, 556); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 4; g.stroke(); }
      for (let k = 0; k < 4; k++) { const y = 480 + k * 22, hw = 50 + k * 34; rr(g, 400 - hw, y, hw * 2, 9, 3); fs(g, WOODD, 3); }
      g.beginPath(); g.moveTo(300, 452); g.lineTo(316, 512); g.lineTo(484, 512); g.lineTo(500, 452); g.closePath(); fs(g, IRON, 6);
      for (const [x, y, r] of [[340, 446, 22], [380, 436, 26], [424, 440, 24], [462, 448, 20], [400, 424, 18]]) {   // a heap of ore: rough grey rocks, a fleck or two of gold
        g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + x * 0.1; g.lineTo(x + Math.cos(a) * r * (i % 2 ? 0.86 : 1), y + Math.sin(a) * r * (i % 2 ? 0.86 : 1)); } g.closePath(); fs(g, "#a39a94", 4);
        g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.1); g.lineTo(x - r * 0.2, y - r * 0.7); g.lineTo(x + r * 0.4, y - r * 0.6); g.closePath(); g.fillStyle = "#c4bcb4"; g.fill();
        circ(g, x + r * 0.3, y + r * 0.2, r * 0.18); g.fillStyle = GOLD; g.fill(); }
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
  // (prop audit) bold rock ledges over a face (inside a clip): a lit lip over a shaded under-edge, so a flat slab reads stepped
  function ledges(g, w, y0, y1, n, k) {
    for (let j = 0; j < n; j++) { const y = y0 + (j + 0.5) * (y1 - y0) / n, e = (x) => y + Math.sin(x * 0.011 + j * 1.7 + k) * 9;
      g.beginPath(); g.moveTo(0, e(0)); for (let x = 0; x <= w; x += 20) g.lineTo(x, e(x)); g.lineTo(w, e(w) + 12); for (let x = w; x >= 0; x -= 20) g.lineTo(x, e(x) + 12); g.closePath(); g.fillStyle = "#c45f44"; g.fill();
      g.beginPath(); g.moveTo(0, e(0) - 7); for (let x = 0; x <= w; x += 20) g.lineTo(x, e(x) - 7); g.lineTo(w, e(w)); for (let x = w; x >= 0; x -= 20) g.lineTo(x, e(x)); g.closePath(); g.fillStyle = "#fbc69c"; g.fill(); }
  }
  // a tuft of desert scrub growing out of a ledge
  function scrub(g, x, y, s) { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.35; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 20 * s, x + Math.cos(a) * 26 * s, y + Math.sin(a) * 30 * s); g.strokeStyle = O; g.lineWidth = 8 * s; g.stroke(); g.strokeStyle = "#9ccf7a"; g.lineWidth = 4 * s; g.stroke(); } circ(g, x + 6 * s, y - 26 * s, 5 * s); g.fillStyle = YEL; g.fill(); }
  // an oil-lantern post (prop audit): a thick squared timber post (a lit and a shaded face) on a stone footing, a carved
  // bracket arm with a scrolled brace, a lucky horseshoe nailed on, and a big hanging tin lantern on a ring: a cap and
  // chimney, a cream glass panel round a flame, tin corner posts, a base tray (its glow is live). 220 x 560, 640 world
  function tinLantern(g, cx, top, w) {   // top = the ring's top; about 1.75 w tall
    const L = Math.max(3, w * 0.06), TIN = "#9aa3ab", TIND = "#7a838c", TINL = "#c3cad0";
    circ(g, cx, top + w * 0.08, w * 0.08); g.strokeStyle = O; g.lineWidth = L * 1.6; g.stroke(); g.strokeStyle = TIN; g.lineWidth = L * 0.6; g.stroke();
    rr(g, cx - w * 0.1, top + w * 0.14, w * 0.2, w * 0.14, w * 0.04); fs(g, TIN, L);
    g.beginPath(); g.moveTo(cx - w * 0.14, top + w * 0.28); g.lineTo(cx + w * 0.14, top + w * 0.28); g.lineTo(cx + w * 0.56, top + w * 0.5); g.lineTo(cx - w * 0.56, top + w * 0.5); g.closePath(); g.fillStyle = TIN; g.fill();
    g.beginPath(); g.moveTo(cx + w * 0.04, top + w * 0.28); g.lineTo(cx + w * 0.14, top + w * 0.28); g.lineTo(cx + w * 0.56, top + w * 0.5); g.lineTo(cx + w * 0.26, top + w * 0.5); g.closePath(); g.fillStyle = TIND; g.fill();
    g.beginPath(); g.moveTo(cx - w * 0.14, top + w * 0.28); g.lineTo(cx + w * 0.14, top + w * 0.28); g.lineTo(cx + w * 0.56, top + w * 0.5); g.lineTo(cx - w * 0.56, top + w * 0.5); g.closePath(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    rr(g, cx - w * 0.5, top + w * 0.5, w, w * 0.1, w * 0.04); fs(g, TINL, L);
    const gy = top + w * 0.6, gh = w * 0.82;
    rr(g, cx - w * 0.42, gy, w * 0.84, gh, w * 0.04); fs(g, "#fff1c4", L);
    g.fillStyle = "#f3d590"; g.fillRect(cx + w * 0.16, gy + L * 0.5, w * 0.24, gh - L);
    g.beginPath(); g.moveTo(cx, gy + gh * 0.22); g.bezierCurveTo(cx - w * 0.16, gy + gh * 0.48, cx - w * 0.14, gy + gh * 0.72, cx, gy + gh * 0.74); g.bezierCurveTo(cx + w * 0.14, gy + gh * 0.72, cx + w * 0.16, gy + gh * 0.48, cx, gy + gh * 0.22); g.closePath(); fs(g, "#f2a93b", L * 0.7);
    ell(g, cx, gy + gh * 0.6, w * 0.05, w * 0.08); g.fillStyle = "#fff7e0"; g.fill();
    rr(g, cx - w * 0.07, gy + gh * 0.74, w * 0.14, gh * 0.22, 2); fs(g, "#fffaf3", L * 0.6);   // the candle
    for (const d of [-0.42, 0.42]) { rr(g, cx + d * w - w * 0.06, gy - 2, w * 0.12, gh + 4, w * 0.03); fs(g, d < 0 ? TINL : TIN, L * 0.8); }
    g.beginPath(); g.moveTo(cx - w * 0.5, gy + gh); g.lineTo(cx + w * 0.5, gy + gh); g.lineTo(cx + w * 0.36, gy + gh + w * 0.14); g.lineTo(cx - w * 0.36, gy + gh + w * 0.14); g.closePath(); fs(g, TIN, L);
    circ(g, cx, gy + gh + w * 0.2, w * 0.06); fs(g, TIND, L * 0.7);
  }
  function lampPost() {
    return bake(220, 560, (g) => {
      shadow(g, 72, 552, 56, 6);
      rr(g, 46, 40, 48, 494, 6); g.fillStyle = WOOD; g.fill(); g.fillStyle = WOODD; g.fillRect(76, 42, 16, 490); g.fillStyle = WOODL; g.fillRect(50, 42, 8, 490);
      g.strokeStyle = WOODD; g.lineWidth = 3; g.beginPath(); for (const [y0, y1] of [[90, 170], [230, 330], [400, 470]]) { g.moveTo(64, y0); g.quadraticCurveTo(68, (y0 + y1) / 2, 63, y1); } g.stroke();
      rr(g, 46, 40, 48, 494, 6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 40, 30, 60, 16, 5); fs(g, WOODD, 5);   // the cap
      rr(g, 34, 512, 74, 42, 8); fs(g, STONE, 5); g.fillStyle = STONED; g.fillRect(84, 516, 20, 34); rr(g, 34, 512, 74, 42, 8); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the bracket arm and its scrolled brace
      rr(g, 88, 62, 104, 18, 5); fs(g, WOOD, 5); g.fillStyle = WOODD; g.fillRect(92, 74, 96, 4);
      g.beginPath(); g.moveTo(94, 150); g.quadraticCurveTo(104, 96, 150, 80); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.arc(112, 108, 10, Math.PI * 0.2, Math.PI * 1.7); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 3.5; g.stroke();
      horseshoe(g, 70, 236, 16, 8, true, 3);
      g.beginPath(); g.moveTo(166, 80); g.lineTo(166, 92); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      tinLantern(g, 166, 90, 82);
      cactusPot(g, 136, 554, 0.8);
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
      const y = nearTop(x) + 2, r = h * (0.05 + rnd() * 0.03) * 1.3;   // (prop audit) a touch bigger, two tones
      nearMin = Math.min(nearMin, y - r * 2.4);
      if (rnd() < 0.7) {   // a little saguaro
        nc.beginPath(); nc.moveTo(x, y); nc.lineTo(x, y - r * 2.2); nc.moveTo(x, y - r * 1.1); nc.lineTo(x - r * 0.6, y - r * 1.1); nc.lineTo(x - r * 0.6, y - r * 1.6);
        nc.lineWidth = r * 0.6 + 2.4; nc.strokeStyle = O; nc.stroke(); nc.strokeStyle = CACT; nc.lineWidth = Math.max(1, r * 0.6 - 1.4); nc.stroke();
        nc.beginPath(); nc.moveTo(x - r * 0.12, y - r * 0.2); nc.lineTo(x - r * 0.12, y - r * 2.05); nc.strokeStyle = CACTL; nc.lineWidth = Math.max(0.8, r * 0.16); nc.stroke(); nc.strokeStyle = O;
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
        glowAt(g, X(166), Y(172), 110 * u, t, ph);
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
      const pw = 2300 * u; if (mL + 300 * u < W && mL + 300 * u + pw > 0) g.drawImage(A.pick(SP.wtportal, pw * DPR), mL + 300 * u, Y(3200), pw, 1900 * u);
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
