// Toot Toot Rally: the beauty layer for the Windmill Garden Loop. A golden-afternoon sky, three rows of hills with far
// windmills turning, the road paint, the roadside friends (cottages, fences, lanterns, bunting, sunflowers...), the
// start arch, and the little extras (petals on the breeze, drift dust, boost twinkles, sweet glints).
// House look like the town: flat fills, the brown outline, soft warm colours. Everything is baked once into small
// canvases; per frame it is only drawImage calls and a handful of road polygons, so it stays quick on a phone.
window.SCENE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const INK = O, SOFT = "#9a6e50", CREAM = "#fffdf8", WALL = "#fff1dc", CORAL = "#f08a7a", TEAL = "#7cc9c0",
    YEL = "#ffe08a", WOOD = "#c99560", PINK = "#ffb8c8", BLUE = "#9cc7ea", MINT = "#bfe7e4";
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  // a soft four-point twinkle (the town's star shape)
  function twinkle(g, x, y, r) {
    const k = r * 0.38; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x + k * 0.5, y - k * 0.5, x + r, y); g.quadraticCurveTo(x + k * 0.5, y + k * 0.5, x, y + r);
    g.quadraticCurveTo(x - k * 0.5, y + k * 0.5, x - r, y); g.quadraticCurveTo(x - k * 0.5, y - k * 0.5, x, y - r); g.closePath();
  }
  function blossom(g, x, y, r, col) {
    for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4 - Math.PI / 2; circ(g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75); fs(g, col, Math.max(1.5, r * 0.32)); }
    circ(g, x, y, r * 0.5); fs(g, YEL, Math.max(1.2, r * 0.25));
  }

  // ---------- roadside art ----------
  function blossomHedge(kind) {   // the hedge, now dotted with blossoms
    const leaf = ["#86c97e", "#7cbf78"][kind], hi = ["#a5dc98", "#98d494"][kind], fl = [[PINK, CREAM], [YEL, CREAM]][kind];
    return bake(260, 116, (g) => {
      ell(g, 130, 108, 126, 8); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      g.beginPath(); g.moveTo(8, 106); g.lineTo(8, 48);
      for (let i = 0; i < 6; i++) g.arc(30 + i * 40, 42, 22, Math.PI, 0);
      g.lineTo(252, 106); g.closePath(); fs(g, leaf, 6);
      for (let i = 0; i < 5; i++) { ell(g, 34 + i * 46, 34, 9, 5, -0.4); g.fillStyle = hi; g.fill(); }
      seed = 31 + kind * 7;
      for (let i = 0; i < 9; i++) blossom(g, 26 + i * 25 + rnd() * 10, 50 + rnd() * 40, 6 + rnd() * 2, fl[i % 2]);
    });
  }
  function fence() {   // a cream picket fence with round-topped pickets
    return bake(300, 120, (g) => {
      ell(g, 150, 112, 146, 7); g.fillStyle = "rgba(90,60,40,.12)"; g.fill();
      rr(g, 6, 48, 288, 14, 6); fs(g, "#f3e3cc", 5); rr(g, 6, 82, 288, 14, 6); fs(g, "#f3e3cc", 5);
      for (let i = 0; i < 7; i++) {
        const x = 14 + i * 42; g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 34); g.quadraticCurveTo(x + 13, 12, x + 26, 34); g.lineTo(x + 26, 110); g.closePath(); fs(g, CREAM, 5);
      }
      // a little climbing rose on two of the pickets
      blossom(g, 70, 66, 7, CORAL); blossom(g, 84, 82, 6, PINK); blossom(g, 222, 58, 7, PINK);
      g.beginPath(); g.moveTo(60, 100); g.quadraticCurveTo(66, 84, 80, 76); g.strokeStyle = "#6fb86a"; g.lineWidth = 4; g.stroke();
    });
  }
  function lantern(col) {   // a wooden post with a round paper lantern
    return bake(110, 280, (g) => {
      ell(g, 40, 272, 30, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 32, 40, 16, 234, 6); fs(g, WOOD, 5);
      g.beginPath(); g.moveTo(40, 46); g.quadraticCurveTo(70, 34, 84, 50); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(84, 50); g.lineTo(84, 66); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      ell(g, 84, 104, 22, 34); g.fillStyle = "rgba(255,236,180,.55)"; g.fill();
      ell(g, 84, 102, 19, 28); fs(g, col, 5);
      g.beginPath(); g.moveTo(84, 74); g.quadraticCurveTo(72, 102, 84, 130); g.moveTo(84, 74); g.quadraticCurveTo(96, 102, 84, 130); g.strokeStyle = SOFT; g.lineWidth = 2.5; g.stroke();
      rr(g, 74, 68, 20, 9, 3); fs(g, "#e7b77c", 4); rr(g, 74, 127, 20, 9, 3); fs(g, "#e7b77c", 4);
      ell(g, 78, 92, 4, 7, 0.2); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      circ(g, 40, 38, 9); fs(g, YEL, 4);
    });
  }
  // little flags on a sagging string, with a pole each side of the road (drawn over the whole road, like the arch)
  function bunting(k) {
    const cols = [[PINK, YEL, MINT, CORAL, BLUE, CREAM], [YEL, CORAL, CREAM, TEAL, PINK, "#c7a6f0"]][k];
    return bake(1200, 420, (g) => {
      for (const x of [34, 1136]) { ell(g, x + 16, 412, 30, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill(); rr(g, x, 70, 30, 346, 10); fs(g, WOOD, 6); circ(g, x + 15, 64, 16); fs(g, YEL, 6); }
      const sag = (u) => 80 + Math.sin(u * Math.PI) * 50;
      for (let row = 0; row < 2; row++) {
        const dy = row * 52;
        g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(lerp(64, 1136, u), sag(u) + dy); } g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        const n = 17 - row;
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5 + row * 0.5) / (n + row), x = lerp(64, 1136, u), y = sag(u) + dy;
          g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.quadraticCurveTo(x + 6, y + 30, x, y + 52); g.quadraticCurveTo(x - 6, y + 30, x - 24, y); g.closePath();
          fs(g, cols[(i + row * 3) % cols.length], 4.5);
        }
      }
    });
  }
  function cottage(v) {   // the town cottage: a round thatch roof, a teal door and a heart
    const roof = ["#ffd98a", "#f6b9a4"][v], door = [TEAL, "#9cc7ea"][v];
    return bake(400, 340, (g) => {
      ell(g, 200, 330, 180, 9); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 244, 46, 34, 70, 6); fs(g, CORAL, 7);
      rr(g, 90, 150, 220, 180, 8); fs(g, WALL, 8);
      g.beginPath(); g.moveTo(58, 162); g.quadraticCurveTo(80, 18, 200, 14); g.quadraticCurveTo(320, 18, 342, 162); g.closePath(); fs(g, roof, 8);
      g.strokeStyle = v ? "#d98f7a" : "#d9a94e"; g.lineWidth = 5;
      for (const [x, y] of [[120, 120], [190, 70], [262, 112], [160, 104], [228, 82], [290, 142], [104, 148]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 11, y + 11, x + 22, y); g.stroke(); }
      g.beginPath(); g.moveTo(170, 330); g.lineTo(170, 268); g.arc(200, 268, 30, Math.PI, 0); g.lineTo(230, 330); g.closePath(); fs(g, door, 7);
      circ(g, 218, 296, 4.5); g.fillStyle = O; g.fill();
      for (const x of [108, 252]) {
        rr(g, x, 196, 46, 46, 8); fs(g, "#a8dcf0", 6); g.beginPath(); g.moveTo(x + 23, 196); g.lineTo(x + 23, 242); g.moveTo(x, 219); g.lineTo(x + 46, 219); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, x - 6, 242, 58, 14, 5); fs(g, WOOD, 5);
        for (let i = 0; i < 4; i++) { circ(g, x + 4 + i * 13, 238, 6); fs(g, [PINK, YEL, CORAL, CREAM][i], 3); }
      }
      // a heart on the wall, flowers by the door
      g.beginPath(); const hx = 200, hy = 196; g.moveTo(hx, hy + 14); g.bezierCurveTo(hx - 22, hy - 2, hx - 12, hy - 20, hx, hy - 7); g.bezierCurveTo(hx + 12, hy - 20, hx + 22, hy - 2, hx, hy + 14); fs(g, "#ff7f9c", 5);
      for (const x of [146, 254]) { circ(g, x, 316, 16); fs(g, "#8fcf8a", 5); blossom(g, x - 4, 308, 5, PINK); }
    });
  }
  function mushrooms() {
    return bake(180, 130, (g) => {
      ell(g, 90, 122, 80, 7); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const [x, s, c] of [[54, 1, CORAL], [118, 0.78, "#f6a05c"], [148, 0.55, CORAL]]) {
        const y = 122; rr(g, x - 13 * s, y - 52 * s, 26 * s, 52 * s, 10 * s); fs(g, WALL, 5);
        g.beginPath(); g.moveTo(x - 44 * s, y - 46 * s); g.quadraticCurveTo(x - 42 * s, y - 104 * s, x, y - 106 * s); g.quadraticCurveTo(x + 42 * s, y - 104 * s, x + 44 * s, y - 46 * s); g.closePath(); fs(g, c, 6);
        for (const [dx, dy, r] of [[-20, -70, 7], [10, -88, 6], [22, -60, 5], [-4, -58, 4]]) { circ(g, x + dx * s, y + dy * s, r * s); g.fillStyle = CREAM; g.fill(); }
      }
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(20 + i * 46, 122); g.quadraticCurveTo(24 + i * 46, 108, 30 + i * 46, 104); g.strokeStyle = "#6fb86a"; g.lineWidth = 4; g.stroke(); }
    });
  }
  function sunflowers() {
    return padBake(null, 0, 20, 200, 300, (g) => {
      ell(g, 100, 292, 84, 7); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      for (const [x, h, r] of [[52, 210, 30], [140, 250, 34], [100, 160, 26]]) {
        g.beginPath(); g.moveTo(x, 292); g.lineTo(x, 292 - h); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#6fb86a"; g.lineWidth = 5; g.stroke();
        for (const s of [-1, 1]) { ell(g, x + s * 18, 292 - h * 0.45, 18, 8, s * 0.5); fs(g, "#8fcf8a", 4); }
        const cy = 292 - h;
        for (let p = 0; p < 12; p++) { const a = p * Math.PI / 6; ell(g, x + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85, r * 0.42, r * 0.2, a); fs(g, "#ffd45e", 3.5); }
        circ(g, x, cy, r * 0.55); fs(g, "#b07a4e", 4.5);
        circ(g, x - r * 0.15, cy - r * 0.15, r * 0.14); g.fillStyle = "#cf9a66"; g.fill();
      }
    });
  }
  function hayBale() {
    return bake(220, 150, (g) => {
      ell(g, 110, 142, 100, 8); g.fillStyle = "rgba(90,60,40,.13)"; g.fill();
      rr(g, 20, 30, 150, 110, 40); fs(g, "#f3d38a", 6);
      ell(g, 160, 85, 42, 55); fs(g, "#f8e2a6", 6);
      g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 4 + a * 2.8; g.lineTo(160 + Math.cos(a) * r * 0.76, 85 + Math.sin(a) * r); } g.strokeStyle = "#d9b061"; g.lineWidth = 3.5; g.stroke();
      g.strokeStyle = "#d9b061"; g.lineWidth = 4; for (const y of [58, 84, 110]) { g.beginPath(); g.moveTo(40, y); g.lineTo(118, y); g.stroke(); }
      blossom(g, 60, 34, 8, PINK); blossom(g, 80, 30, 6, CREAM);
    });
  }
  function fancyTree(kind) {   // 0: a pink blossom tree, 1: an apple tree
    const leaf = [["#ffc2cf", "#ffdbe3"], ["#8fcf8a", "#a9e0a0"]][kind];
    return bake(220, 290, (g) => {
      ell(g, 110, 280, 70, 9); g.fillStyle = "rgba(90,60,40,.11)"; g.fill();
      rr(g, 96, 170, 28, 110, 8); fs(g, "#c98a52", 6);
      g.beginPath(); g.arc(110, 110, 78, Math.PI * 0.85, Math.PI * 2.15); g.arc(150, 150, 50, -Math.PI * 0.4, Math.PI * 0.6);
      g.arc(110, 170, 40, 0, Math.PI); g.arc(68, 150, 50, Math.PI * 0.4, Math.PI * 1.4); g.closePath(); fs(g, leaf[0], 7);
      ell(g, 84, 78, 22, 14, -0.5); g.fillStyle = leaf[1]; g.fill();
      seed = 77 + kind;
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, r = 20 + rnd() * 52, x = 110 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.75;
        if (kind) { circ(g, x, y, 8); fs(g, CORAL, 3.5); ell(g, x - 2, y - 3, 2.5, 1.6); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
        else blossom(g, x, y, 5.5, i % 2 ? CREAM : "#ff9fb2");
      }
    });
  }
  // the start arch: cream columns with star tops, a scalloped pink banner, bunting and flower pots
  function arch(title) {
    const CHECK = "#4b3b3a";
    return bake(1200, 470, (g) => {
      for (const x of [26, 1126]) {
        ell(g, x + 24, 462, 52, 7); g.fillStyle = "rgba(90,60,40,.15)"; g.fill();
        rr(g, x, 92, 48, 360, 12); fs(g, CREAM, 7);
        g.strokeStyle = "#efdcc4"; g.lineWidth = 6; for (let y = 150; y < 440; y += 56) { g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 38, y); g.stroke(); }
        rr(g, x - 10, 432, 68, 26, 8); fs(g, WOOD, 6);
        rr(g, x - 6, 84, 60, 20, 8); fs(g, CORAL, 6);
        g.beginPath(); g.moveTo(x + 24, 84); g.lineTo(x + 24, 46); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        A.star(g, x + 24, 30, 22, 10); fs(g, YEL, 6);
        // a flower pot at each foot
        const px = x < 600 ? x + 80 : x - 32;
        g.beginPath(); g.moveTo(px - 22, 420); g.lineTo(px - 16, 458); g.lineTo(px + 16, 458); g.lineTo(px + 22, 420); g.closePath(); fs(g, "#e8a06a", 5);
        circ(g, px, 408, 22); fs(g, "#8fcf8a", 5); blossom(g, px - 8, 400, 6, PINK); blossom(g, px + 9, 410, 5, CREAM); blossom(g, px + 2, 392, 5, YEL);
      }
      // bunting under the banner
      g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; g.lineTo(lerp(70, 1130, u), 222 + Math.sin(u * Math.PI) * 38); } g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      const cols = [YEL, MINT, PINK, BLUE, CREAM, CORAL];
      for (let i = 0; i < 16; i++) {
        const u = (i + 0.5) / 16, x = lerp(70, 1130, u), y = 222 + Math.sin(u * Math.PI) * 38;
        g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x + 22, y); g.quadraticCurveTo(x + 6, y + 26, x, y + 46); g.quadraticCurveTo(x - 6, y + 26, x - 22, y); g.closePath(); fs(g, cols[i % cols.length], 4);
      }
      // the banner
      rr(g, 60, 64, 1080, 132, 36); fs(g, "#ff9fb2", 8);
      g.beginPath(); g.moveTo(92, 192);
      for (let i = 0; i < 26; i++) g.arc(111.5 + i * 39, 192, 19.5, Math.PI, 0, true);
      g.lineTo(1108, 192); g.closePath(); fs(g, "#ff9fb2", 6);
      rr(g, 86, 84, 1028, 92, 26); fs(g, CREAM, 5);
      g.strokeStyle = "#ffc9d4"; g.lineWidth = 4; g.setLineDash([2, 14]); rr(g, 98, 96, 1004, 68, 18); g.stroke(); g.setLineDash([]);
      // checkered blocks at each end of the banner and a checkered strip along its bottom (the classic finish look)
      const chk = (x0, y0, cols, rows, sz) => {
        g.fillStyle = CREAM; g.fillRect(x0, y0, cols * sz, rows * sz); g.fillStyle = CHECK;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r + c) % 2) g.fillRect(x0 + c * sz, y0 + r * sz, sz, sz);
        g.strokeStyle = O; g.lineWidth = 5; g.strokeRect(x0, y0, cols * sz, rows * sz);
      };
      chk(106, 100, 6, 3, 20); chk(974, 100, 6, 3, 20);
      chk(86, 177, 52, 1, 19.77);
      for (const x of [252, 948]) { A.star(g, x, 130, 20, 9); fs(g, YEL, 4); }
      g.fillStyle = O; g.font = "600 76px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(title, 600, 133);
    });
  }

  // ---------- the far view: sky, sun, clouds, three rows of hills ----------
  function cloudArt(k, res) {   // the town cloud: one soft lozenge with a flat bottom
    return bake(240, 98, (g) => {   // (98 tall, puffs 8 lower: the top puff used to touch the canvas top and was cut flat)
      g.translate(120, 58); g.scale(4, 4);
      g.beginPath();
      if (k) { g.moveTo(-24, 6); g.quadraticCurveTo(-29, 6, -28, 0); g.quadraticCurveTo(-27, -5, -20, -4); g.quadraticCurveTo(-16, -11, -6, -9); g.quadraticCurveTo(2, -15, 12, -8); g.quadraticCurveTo(24, -9, 25, 0); g.quadraticCurveTo(26, 6, 20, 6); }
      else { g.moveTo(-22, 6); g.quadraticCurveTo(-28, 6, -27, 0); g.quadraticCurveTo(-26, -6, -17, -5); g.quadraticCurveTo(-12, -14, 0, -11); g.quadraticCurveTo(10, -16, 16, -6); g.quadraticCurveTo(27, -7, 27, 1); g.quadraticCurveTo(27, 6, 21, 6); }
      g.closePath(); g.fillStyle = CREAM; g.fill(); g.strokeStyle = O; g.lineWidth = 0.42; g.stroke();
      g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-10, -6, -4, -6); g.strokeStyle = "#f1e6da"; g.lineWidth = 1.1; g.stroke();
    }, res);
  }
  function sunArt(res) {
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 96); g.fillStyle = "rgba(255,244,205,.35)"; g.fill();
      circ(g, 100, 100, 74); g.fillStyle = "rgba(255,238,185,.45)"; g.fill();
      circ(g, 100, 100, 50); fs(g, "#ffd86a", 5);
      ell(g, 84, 82, 13, 8, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    }, res);
  }
  function smallSails() {
    return bake(120, 120, (g) => {
      g.translate(60, 60);
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2);
        rr(g, -3, -57, 6, 57, 2); fs(g, WOOD, 3.5);
        rr(g, 3, -55, 15, 40, 3); fs(g, CREAM, 4);
        g.beginPath(); g.moveTo(3, -42); g.lineTo(18, -42); g.moveTo(3, -29); g.lineTo(18, -29); g.strokeStyle = SOFT; g.lineWidth = 2; g.stroke();
        g.restore();
      }
      circ(g, 0, 0, 8); fs(g, YEL, 4);
    });
  }
  let sky = null;
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.25);
    // baked at full size so it is one plain copy each frame (stretching a thin strip is slow in software drawing)
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#6cc1f0"); gr.addColorStop(0.55, "#aedff4"); gr.addColorStop(0.86, "#f3ecd0"); gr.addColorStop(1, "#ffdcae");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const wave = (x, a, b, c, d) => Math.sin(x / w * Math.PI * a + b) * c + Math.sin(x / w * Math.PI * d + b * 2) * c * 0.35;
    const layer = (top, fill, line, extra) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2);
      for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x));
      c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -6; x <= w + 6; x += 6) c.lineTo(x, top(x));   // outline the ridge only, so the tiles join cleanly
      c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    // far: hazy blue-green hills, faint outline
    const farTop = (x) => h * 0.22 + wave(x, 4, 0.6, h * 0.12, 10);
    const far = layer(farTop, "#c6e4d0", "rgba(122,78,50,.32)", (c) => {
      for (let x = 0; x < w; x += 40) { c.beginPath(); c.ellipse(x, farTop(x) + h * 0.16, 30, 6, 0, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.18)"; c.fill(); }
    });
    // middle: patchwork fields and two windmills on the ridge
    const midTop = (x) => h * 0.46 + wave(x, 6, 2.1, h * 0.1, 14);
    const mills = [];
    const mid = layer(midTop, "#a6da80", "rgba(122,78,50,.6)", (c) => {
      const cols = ["#bde894", "#f1df88", "#9cd476", "#f7df96"];
      seed = 5;
      for (let x = -30; x < w + 30; x += 70 + rnd() * 60) {
        const y = midTop(x) + h * (0.14 + rnd() * 0.18), rw = 40 + rnd() * 40;
        c.beginPath(); c.ellipse(x, y, rw, h * 0.08, (rnd() - 0.5) * 0.2, 0, Math.PI * 2); c.fillStyle = cols[Math.floor(rnd() * 4)]; c.fill();
        c.strokeStyle = "rgba(122,78,50,.25)"; c.lineWidth = 1.2; c.stroke();
      }
      for (let x = 10; x < w; x += 15) { const y = midTop(x) + h * 0.32 + Math.sin(x / 60) * h * 0.05; c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fillStyle = "#7cbf66"; c.fill(); }
    });
    // the two far windmills: a small tower sprite each, drawn with their turning sails
    const th = h * 0.42, tw = th * 0.42, TWW = Math.ceil(tw + 4), TWH = Math.ceil(th * 1.5 + 4);
    const tower = A.bake(TWW, TWH, (c) => {
      const x = TWW / 2, y = TWH - 2;
      c.beginPath(); c.moveTo(x - tw / 2, y); c.lineTo(x - tw * 0.32, y - th); c.lineTo(x + tw * 0.32, y - th); c.lineTo(x + tw / 2, y); c.closePath();
      c.fillStyle = WALL; c.fill(); c.strokeStyle = O; c.lineWidth = 1.6; c.stroke();
      c.beginPath(); c.moveTo(x - tw * 0.4, y - th); c.quadraticCurveTo(x, y - th * 1.45, x + tw * 0.4, y - th); c.closePath(); c.fillStyle = CORAL; c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y - th * 0.45, tw * 0.14, 0, Math.PI * 2); c.fillStyle = "#a8dcf0"; c.fill(); c.lineWidth = 1.2; c.stroke();
    }, DPR);
    for (const fx of [0.27, 0.68]) { const x = Math.round(w * fx), y = Math.round(midTop(x) + 6); mills.push({ x, y: y - th * 1.02, r: th * 0.6, tx: x - TWW / 2, ty: y + 2 - TWH }); }
    // near: rounder hills with little trees, a cottage and bushes
    const nearTop = (x) => h * 0.7 + wave(x, 4, 4.2, h * 0.11, 10);   // whole waves per tile, so the tiles join
    const near = layer(nearTop, "#92d26b", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.strokeStyle = O; nc.lineWidth = 1.8;
    seed = 9; let nearMin = h;
    for (let x = 24; x < w - 20; x += 46 + rnd() * 70) {
      const y = nearTop(x) + 3, r = h * (0.06 + rnd() * 0.03), kind = rnd();
      nearMin = Math.min(nearMin, y - r * 3.3);
      if (kind < 0.12) {   // a tiny cottage
        const cw = r * 2.4; nc.fillStyle = WALL; nc.fillRect(x - cw / 2, y - cw * 0.6, cw, cw * 0.6); nc.strokeRect(x - cw / 2, y - cw * 0.6, cw, cw * 0.6);
        nc.beginPath(); nc.moveTo(x - cw * 0.66, y - cw * 0.55); nc.quadraticCurveTo(x, y - cw * 1.35, x + cw * 0.66, y - cw * 0.55); nc.closePath(); nc.fillStyle = "#ffcf6e"; nc.fill(); nc.stroke();
      } else if (kind < 0.3) {   // a bush
        nc.beginPath(); nc.moveTo(x - r, y); nc.quadraticCurveTo(x - r, y - r, x, y - r); nc.quadraticCurveTo(x + r, y - r, x + r, y); nc.closePath(); nc.fillStyle = "#82cf74"; nc.fill(); nc.stroke();
      } else {   // a little round tree, like the town's
        nc.fillStyle = WOOD; nc.fillRect(x - 1.8, y - r * 0.9, 3.6, r * 0.9); nc.strokeRect(x - 1.8, y - r * 0.9, 3.6, r * 0.9);
        nc.beginPath(); nc.arc(x, y - r * 1.7, r, 0, Math.PI * 2); nc.fillStyle = kind > 0.85 ? "#ffa9bd" : kind > 0.6 ? "#76c868" : "#8bd477"; nc.fill(); nc.stroke();
        nc.beginPath(); nc.moveTo(x - r * 0.45, y - r * 1.85); nc.quadraticCurveTo(x - r * 0.2, y - r * 2.2, x + r * 0.15, y - r * 2.2); nc.strokeStyle = CREAM; nc.lineWidth = 1.4; nc.stroke(); nc.strokeStyle = O; nc.lineWidth = 1.8;
      }
    }
    const hh = Math.round(H * 0.14), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,232,200,0)"); gr.addColorStop(0.3, "rgba(255,232,200,.45)"); gr.addColorStop(0.42, "rgba(255,232,200,.32)"); gr.addColorStop(1, "rgba(255,232,200,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    // keep only the rows of each layer that can show: from its own top down to where the next layer covers it
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1), span(nearTop, 1)), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    const skyRows = horizon - h + 2 + span(farTop, 1) + 24;   // the far hills cover the sky below this
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, mills, tower, w, h, haze, hh, skyRows,
      sun: sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.14, 0.17, 0.23][k]; return { img: cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const SKY = {};
  const px = (v, DPR) => Math.round(v * DPR) / DPR;   // snap to whole device pixels: an unscaled copy then needs no resampling
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const sr = H * 0.2, sunX = mod(W * 0.66 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.36 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    // two layers of clouds drifting, the far ones smaller and slower
    for (let i = 0; i < 7; i++) {
      const farC = i < 4, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.41 + (farC ? 90 : 0) - skyX * sp + t * (farC ? 3 : 7), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.1 + (i % 3) * 0.13 : 0.06 + (i % 2) * 0.22);
      g.globalAlpha = farC ? 0.85 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    KIT.birds(g, W, H, horizon, t, skyX, 3);   // tiny far-off birds
    const hy = horizon - sky.h + 2, now = performance.now() / 1000;
    [0.12, 0.25, 0.45].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) {
        const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue;
        g.drawImage(L.img, ox, hy + L.y, sky.w, L.h);
        if (li === 1) for (const m of sky.mills) {   // the far windmills, sails turning
          const mx = ox + m.x; if (mx < -m.r || mx > W + m.r) continue;
          g.drawImage(sky.tower, px(ox + m.tx, DPR), hy + m.ty, sky.tower.width / DPR, sky.tower.height / DPR);
          g.save(); g.translate(mx, hy + m.y); g.rotate(now * 0.8 + m.x); g.drawImage(SKY.sails, -m.r, -m.r, m.r * 2, m.r * 2); g.restore();
        }
      }
    });
    g.fillStyle = GRASS[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.04, W + 40, sky.hh); }

  // ---------- the road ----------
  const GRASS = ["#9cd96a", "#8fce5f"], ROAD = ["#dccbb0", "#d1c0a4"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#84c560", PAINT = "#fffaf3", CHECK = "#4b3b3a";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  // a matching pair either side of the road (offsets a..b from the middle, in road half-widths), filled in one go
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  const grid = new Map();   // start-grid boxes painted on the road, by road piece
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;   // a hair of overlap: no seams
    g.fillStyle = GRASS[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    // the darker verge, the red and white kerbs, and the house outline along the outside of the kerbs
    // (the kerb is 0.11 of the road's half-width, the verge 0.07 more; the outline at least a pixel wide)
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }   // the start line: a classic checkered band
    // a solid painted edge line just inside each kerb
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);   // the lane dashes
    marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the checkered finish line: two rows of squares across the road (row 0 and 1), dark on the cream paint
  function checker(g, row, x1, y1, w1, x2, y2, w2) {
    const n = 10; g.fillStyle = CHECK; g.beginPath();
    for (let c = 0; c < n; c++) {
      if ((c + row) % 2 === 0) continue;
      const a = -1 + c * 2 / n, b = a + 2 / n;
      g.moveTo(x1 + w1 * a, y1); g.lineTo(x1 + w1 * b, y1); g.lineTo(x2 + w2 * b, y2); g.lineTo(x2 + w2 * a, y2); g.closePath();
    }
    g.fill();
  }
  // the start-grid boxes painted on the road
  function marks(g, i, x1, y1, w1, x2, y2, w2) {
    const list = grid.get(i);
    if (list) for (const m of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + off * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const box = (pa, pb, xa, xb) => { const q1 = P(pa, m.x + xa), q2 = P(pa, m.x + xb), q3 = P(pb, m.x + xb), q4 = P(pb, m.x + xa); poly(g, q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], q4[0], q4[1], PAINT); };
      const back = Math.max(0, m.pc - 0.85);
      box(m.pc, Math.max(0, m.pc - 0.14), -0.22, 0.22);
      box(m.pc, back, -0.22, -0.19); box(m.pc, back, 0.19, 0.22);
    }
  }

  // ---------- little extras: petals, drift dust, boost twinkles, sweet glints ----------
  const ART2 = {};
  function petalArt(col) {   // a blossom petal: round at the base, a little notch at the tip
    return bake(30, 22, (g) => { g.beginPath(); g.moveTo(3, 11); g.bezierCurveTo(4, 1, 20, -1, 27, 6); g.lineTo(23, 11); g.lineTo(27, 16); g.bezierCurveTo(20, 23, 4, 21, 3, 11); g.closePath(); fs(g, col, 2.2); });
  }
  function dustArt() { return bake(80, 70, (g) => { g.beginPath(); g.arc(28, 40, 20, Math.PI * 0.6, Math.PI * 1.7); g.arc(46, 26, 18, Math.PI * 1.1, Math.PI * 2); g.arc(56, 44, 16, -Math.PI / 2, Math.PI * 0.7); g.closePath(); fs(g, "#efe0c6", 4); }); }
  function twinkleArt(col) { return bake(40, 40, (g) => { twinkle(g, 20, 20, 17); fs(g, col, 3); }); }
  // the extras use their own dice, so they never change the race's own random numbers
  let fxSeed = 1; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const petals = [], dust = [], sparks = [];
  let lastNow = 0, dustAcc = 0, sparkAcc = 0;
  function fx(g, o) {
    const now = performance.now(); let dt = lastNow ? (now - lastNow) / 1000 : 0; lastNow = now; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    if (o.live) {
      // a few petals on the breeze, blown sideways in the bends
      while (o.petals !== false && petals.length < 10) petals.push({ x: rand() * W, y: -rand() * H * 0.8, vx: 0, vy: 22 + rand() * 26, rot: rand() * 6, vr: (rand() - 0.5) * 3, s: 0.7 + rand() * 0.6, ph: rand() * 6, img: ART2.petal[petals.length % 3] });
      for (const p of petals) {
        p.ph += dt * 2; p.vx = lerp(p.vx, -o.curve * o.speed * 90 + 14 + Math.sin(p.ph) * 18, dt * 2);
        p.x += p.vx * dt; p.y += p.vy * dt * (1 + o.speed * 0.6); p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x < -40 || p.x > W + 40) { p.y = -20; p.x = rand() * W * 1.2 - W * 0.1; }
      }
      // dust from the outside wheel while drifting
      if (o.drift && o.drift.on && o.speed > 0.3) {
        dustAcc += dt * 13;
        while (dustAcc > 1 && dust.length < 24) {
          dustAcc -= 1; const d = o.drift.dir || 1;
          dust.push({ x: o.x - d * o.w * (0.28 + rand() * 0.12), y: o.y - o.w * 0.05, vx: -d * (40 + rand() * 70), vy: -(10 + rand() * 30), t: 0, life: 0.5 + rand() * 0.3, s: o.w * (0.11 + rand() * 0.07) });
        }
      } else dustAcc = 0;
      // twinkles round the kart while boosting
      if (o.boost) {
        sparkAcc += dt * 22;
        while (sparkAcc > 1 && sparks.length < 30) {
          sparkAcc -= 1;
          sparks.push({ x: o.x + (rand() - 0.5) * o.w * 1.2, y: o.y - rand() * o.w * 0.9, vx: (rand() - 0.5) * 40, vy: -(30 + rand() * 60), t: 0, life: 0.35 + rand() * 0.3, s: o.w * (0.06 + rand() * 0.06), img: ART2.tw[Math.floor(rand() * 2)] });
        }
      } else sparkAcc = 0;
      for (const arr of [dust, sparks]) for (let i = arr.length - 1; i >= 0; i--) { const p = arr[i]; p.t += dt; if (p.t >= p.life) { arr.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (const p of dust) { const q = p.t / p.life, s = p.s * (1 + q * 1.6); g.globalAlpha = (1 - q) * 0.7; g.drawImage(ART2.dust, p.x - s / 2, p.y - s / 2, s, s * 0.875); }
    for (const p of sparks) { const q = p.t / p.life, s = p.s * Math.sin(q * Math.PI) * 1.4; if (s < 0.5) continue; g.globalAlpha = 1; g.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s); }
    g.globalAlpha = 0.9;
    const m0 = g.getTransform(), D = m0.a;
    if (o.petals !== false) for (const p of petals) {
      if (p.y < -10) continue; const s = 6.5 * p.s * (0.35 + 0.65 * H / 390), c = Math.cos(p.rot) * D, n = Math.sin(p.rot) * D;
      g.setTransform(c, n, -n, c, m0.e + p.x * D, m0.f + p.y * D); g.drawImage(p.img, -s, -s * 0.66, s * 2, s * 1.33);
    }
    g.setTransform(m0); g.globalAlpha = 1;
  }
  // a little twinkle that blinks on each sweet now and then
  function glint(g, x, y, w, ph) {
    const q = (Math.sin(ph * 2.3) + 1) / 2; if (q < 0.72 || w < 6) return;
    const s = w * 0.22 * (q - 0.72) / 0.28; g.drawImage(ART2.tw[0], x + w * 0.12 - s / 2, y - w * 0.4 - s / 2, s, s);
  }

  // ---------- the set-piece kit (art pass, 2026-12-25): shared by the Sunny Cup tracks ----------
  // fade: a big landmark eases in out of the haze instead of popping in at the edge of the view; it needs sp.seg.
  // clipTo: keeps a live overlay (turning sails, clock hands) behind a hill the same way the sprite itself is.
  // clock: a gold-rimmed face drawn live, showing the real time, the second hand ticking round.
  // pennant: three baked frames of a little flag on a pole, so it flaps. birds: tiny far-off birds as flapping specks.
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const KIT = {
    fade(sp) {
      const R = window.__racer, me = R && R.player && R.player(); if (!me || sp.seg == null) return 1;
      const T = R.T, d = mod(sp.seg - T.at(me.z).i, T.N);
      return d > T.N - 30 ? 1 : clamp((204 - d) / 46, 0, 1);
    },
    clipTo(g, clip) { if (clip == null) return false; g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); return true; },
    clockFace(r, rim) {   // baked: the dial (r in px), numerals as little gold pips
      return bake(r * 2 + 16, r * 2 + 16, (g) => {
        const c = r + 8; circ(g, c, c, r); fs(g, rim || "#f2c14e", Math.max(3, r * 0.08));
        circ(g, c, c, r * 0.82); fs(g, CREAM, Math.max(2, r * 0.04));
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, c + Math.cos(a) * r * 0.68, c + Math.sin(a) * r * 0.68, r * (k % 3 ? 0.045 : 0.08)); g.fillStyle = k % 3 ? SOFT : O; g.fill(); }
      });
    },
    clock(g, img, x, y, r) {   // the dial plus live hands (local time)
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60, k = (r + 8) / r;
      const im = Array.isArray(img) ? A.pick(img, r * 2 * k * 1.5) : img;
      g.drawImage(im, x - r * k, y - r * k, r * 2 * k, r * 2 * k);
      if (r < 5) return;
      const hand = (a, len, w, col) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
      hand(h / 12 * Math.PI * 2, r * 0.42, Math.max(1.5, r * 0.11), O);
      hand(m / 60 * Math.PI * 2, r * 0.62, Math.max(1.2, r * 0.07), O);
      if (r > 9) hand(s / 60 * Math.PI * 2, r * 0.66, Math.max(0.8, r * 0.03), "#e0564a");
      circ(g, x, y, Math.max(1.5, r * 0.08)); g.fillStyle = "#f2c14e"; g.fill();
    },
    pennant(col, f, pole) {   // a pole with a swallow-tail pennant; frame f of 3
      return bake(200, 260, (g) => {
        if (pole !== false) { rr(g, 18, 40, 12, 216, 5); fs(g, "#f2c14e", 4); circ(g, 24, 34, 11); fs(g, "#ffd86a", 4); }
        const w = [0, 1, 2][f], y0 = 48, sag = [10, -6, 4][w], tip = [150, 160, 154][w];
        g.beginPath(); g.moveTo(30, y0); g.quadraticCurveTo(90, y0 + sag - 6, tip + 20, y0 + 10 + sag);
        g.lineTo(tip - 6, y0 + 34 + sag * 0.6); g.lineTo(tip + 20, y0 + 58 + sag * 0.4);
        g.quadraticCurveTo(90, y0 + 70 - sag, 30, y0 + 70); g.closePath(); fs(g, col, 5);
        g.beginPath(); g.moveTo(40, y0 + 22); g.quadraticCurveTo(90, y0 + 24 + sag * 0.3, tip - 8, y0 + 26 + sag * 0.6); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 5; g.stroke();
      });
    },
    birds(g, W, H, horizon, t, skyX, n, col) {   // a few loose flocks of specks, flapping as they glide
      g.strokeStyle = col || "rgba(90,70,90,.7)"; g.lineCap = "round"; g.lineJoin = "round";
      for (let f = 0; f < (n || 2); f++) {
        const fx = mod(W * (0.2 + f * 0.63) + t * (12 + f * 5) - skyX * 0.07, W * 1.7) - W * 0.35, fy = horizon * (0.26 + (f % 3) * 0.16) + Math.sin(t * 0.37 + f) * H * 0.02;
        for (let b = 0; b < 3 + (f % 2); b++) {
          const s = H * (0.01 - b * 0.0011), bx = fx - b * H * 0.03 * (b % 2 ? 1 : 0.7), by = fy + (b % 2 ? -1 : 1) * b * H * 0.011, fl = Math.sin(t * 8 + b * 1.9 + f) * s * 0.6;
          g.lineWidth = Math.max(1, s * 0.26); g.beginPath(); g.moveTo(bx - s, by - fl); g.quadraticCurveTo(bx - s * 0.4, by - s * 0.3, bx, by); g.quadraticCurveTo(bx + s * 0.4, by - s * 0.3, bx + s, by - fl); g.stroke();
        }
      }
    },
    sway(g, m, sx, sy, ww, clip, t, ph, amt, draw) {   // a plant swaying in the breeze (sheared about its foot, so it stays planted)
      if (ww < 14) { draw(m, sx, sy, ww, clip); return; }
      const k = Math.sin(t * 1.7 + ph) * (amt || 0.07) + Math.sin(t * 2.9 + ph * 1.3) * (amt || 0.07) * 0.35;
      g.save(); g.transform(1, 0, -k, 1, sx + k * sy, 0); draw(m, 0, sy, ww, clip); g.restore();
    },
    penAt(g, frames, f, x, y, s) {   // a pennant frame with its pole's foot at (x, y); s = size per baked px
      if (s * 200 < 3) return; g.drawImage(A.pick(frames[mod(f, 3)], s * 300), x - 24 * s, y - 256 * s, 200 * s, 260 * s);
    },
    bellArt() { return bake(120, 130, (g) => { g.beginPath(); g.moveTo(60, 10); g.quadraticCurveTo(22, 18, 22, 80); g.lineTo(10, 104); g.lineTo(110, 104); g.lineTo(98, 80); g.quadraticCurveTo(98, 18, 60, 10); g.closePath(); fs(g, "#f2c14e", 6); circ(g, 60, 112, 12); fs(g, "#c98a2e", 5); ell(g, 44, 50, 7, 22, 0.2); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); }); },
    puffArt: null,
    smoke(g, x, y, s, t, ph) {   // a lazy curl of chimney smoke: three puffs rising, growing and fading
      if (!KIT.puffArt) KIT.puffArt = bake(60, 60, (c) => { circ(c, 30, 30, 24); c.fillStyle = "rgba(255,253,248,.92)"; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = 3; c.stroke(); });
      for (let k = 0; k < 3; k++) {
        const q = mod(t * 0.35 + ph + k / 3, 1), r = s * (0.35 + q * 0.9);
        g.globalAlpha = (1 - q) * 0.85; g.drawImage(KIT.puffArt, x + Math.sin(q * 3 + ph) * s * 0.6 + q * s * 0.8 - r, y - q * s * 4 - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
    },
  };

  // ---------- the GRAND WINDMILL: the garden's showstopper, a great windmill you drive right through ----------
  // 1300 x 1700 (1 px = 4 world units); a stone archway over the road at its foot, a balcony stage, a clock above the
  // arch, a coral cap with gold trim and a star weathervane. The sails (GSAILS) turn live round HUB.
  const GM = { w: 1800, h: 2000, hub: [900, 760], sail: 820, clock: [900, 1010, 70], vane: 150 };
  function grandMill() {
    return bake(GM.w, GM.h, (g) => {
      const C = 900, AR = 430, AY = 1630;   // the archway: half-width (1 px = 4 world units, so it clears the kerbs) and springline
      const body = () => { g.beginPath(); g.moveTo(60, 2000); g.lineTo(450, 720); g.lineTo(1350, 720); g.lineTo(1740, 2000);
        g.lineTo(C + AR, 2000); g.lineTo(C + AR, AY); g.arc(C, AY, AR, 0, Math.PI, true); g.lineTo(C - AR, 2000); g.closePath(); };
      body(); g.save(); g.clip();
      g.fillStyle = "#fff3e0"; g.fillRect(0, 0, 1800, 2000);
      // stone courses on the lower part, plaster above with timber bands
      g.fillStyle = "#f1dcc0"; g.fillRect(0, 1420, 1800, 580);
      g.strokeStyle = "#d9bb98"; g.lineWidth = 6;
      for (let r = 0; r < 10; r++) { const y = 1430 + r * 60; g.beginPath(); g.moveTo(0, y); g.lineTo(1800, y); g.stroke(); for (let x = (r % 2) * 70; x < 1800; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60); g.stroke(); } }
      g.fillStyle = "#e9b98a"; for (const y of [880, 1130]) g.fillRect(0, y, 1800, 26);
      g.fillStyle = "#f7e9d6"; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(520 + k * 30, 900); g.lineTo(560 + k * 30, 1120); g.lineTo(540 + k * 30, 1120); g.closePath(); }
      g.restore();
      body(); fs(g, null, 14);
      // the arch's deep soffit, voussoirs and a gold keystone
      g.beginPath(); g.arc(C, AY, AR, Math.PI, 0); g.lineTo(C + AR, 2000); g.lineTo(C + AR - 40, 2000); g.lineTo(C + AR - 40, AY); g.arc(C, AY, AR - 40, 0, Math.PI, true); g.lineTo(C - AR + 40, 2000); g.lineTo(C - AR, 2000); g.closePath(); fs(g, "#d8b48c", 8);
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k * Math.PI / 12; g.beginPath(); g.moveTo(C + Math.cos(a) * AR, AY + Math.sin(a) * AR); g.lineTo(C + Math.cos(a) * (AR + 80), AY + Math.sin(a) * (AR + 80)); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      g.beginPath(); g.arc(C, AY, AR + 80, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(C - 50, AY - AR - 96); g.lineTo(C + 50, AY - AR - 96); g.lineTo(C + 36, AY - AR + 6); g.lineTo(C - 36, AY - AR + 6); g.closePath(); fs(g, "#f2c14e", 7);
      A.star(g, C, AY - AR - 44, 22, 10); fs(g, CREAM, 4);
      // ivy and roses climbing the stone each side
      for (const [x, d] of [[260, 1], [1540, -1]]) {
        g.beginPath(); g.moveTo(x, 2000); for (let k = 0; k < 9; k++) g.quadraticCurveTo(x + d * (k % 2 ? 50 : -14), 1930 - k * 64, x + d * 16 * k, 1910 - k * 66); g.strokeStyle = "#5fa85a"; g.lineWidth = 9; g.stroke();
        for (let k = 0; k < 11; k++) { const lx = x + d * 14 * k + (k % 2 ? 26 : -22), ly = 1950 - k * 58; ell(g, lx, ly, 24, 14, d * 0.5); fs(g, k % 3 ? "#86c97e" : "#a5dc98", 5); if (k % 3 === 1) blossom(g, lx + 8, ly - 14, 11, k % 2 ? PINK : CORAL); }
      }
      // two lanterns by the arch
      for (const x of [C - AR - 120, C + AR + 120]) { rr(g, x - 10, 1640, 20, 70, 6); fs(g, "#6b4a32", 5); ell(g, x, 1750, 34, 46); g.fillStyle = "rgba(255,236,180,.6)"; g.fill(); ell(g, x, 1750, 26, 36); fs(g, YEL, 6); }
      // the stage: a wooden balcony ring round the tower, rails and flower boxes
      rr(g, 370, 1270, 1060, 40, 12); fs(g, WOOD, 8);
      for (let x = 392; x <= 1410; x += 42) { g.beginPath(); g.moveTo(x, 1270); g.lineTo(x, 1200); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      rr(g, 378, 1186, 1044, 22, 10); fs(g, WOOD, 7);
      for (const x of [430, 800, 1170]) { rr(g, x, 1232, 200, 34, 10); fs(g, "#e8a06a", 6); for (let k = 0; k < 6; k++) blossom(g, x + 20 + k * 32, 1226, 13, [PINK, YEL, CORAL, CREAM][k % 4]); }
      // round windows with shutters and gold rims, one each side of the clock
      for (const [x, y, r] of [[620, 1010, 56], [1180, 1010, 56], [900, 1360, 60]]) {
        circ(g, x, y, r); fs(g, "#a8dcf0", 8); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        ell(g, x - r * 0.4, y - r * 0.4, r * 0.18, r * 0.3, 0.6); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
        circ(g, x, y, r + 12); g.strokeStyle = "#f2c14e"; g.lineWidth = 8; g.stroke();
      }
      // the clock's gold surround (the face and hands are drawn live)
      circ(g, GM.clock[0], GM.clock[1], GM.clock[2] + 26); fs(g, "#ffd86a", 8);
      // a name board under the stage
      rr(g, 610, 1440, 580, 80, 28); fs(g, CORAL, 8);
      g.fillStyle = CREAM; g.font = "600 56px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Windmill Garden", C, 1482);
      // the cap: a coral dome with gold trim and a scalloped hem
      g.beginPath(); g.moveTo(410, 740); g.quadraticCurveTo(420, 420, 900, 380); g.quadraticCurveTo(1380, 420, 1390, 740); g.closePath(); fs(g, CORAL, 12);
      g.beginPath(); g.moveTo(410, 740); for (let k = 0; k < 14; k++) g.arc(444 + k * 70.6, 740, 35, Math.PI, 0, true); g.lineTo(1390, 740); g.closePath(); fs(g, "#ffd86a", 8);
      for (const x of [560, 730, 900, 1070, 1240]) { g.beginPath(); g.moveTo(x, 715); g.quadraticCurveTo(x + (900 - x) * 0.25, 540, 900 + (x - 900) * 0.15, 394); g.strokeStyle = "#d96c5e"; g.lineWidth = 7; g.stroke(); }
      ell(g, 690, 520, 80, 26, -0.5); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
      // the weathervane: a gold ball, a spire and a gold star (its pennant flaps live, see special)
      circ(g, 900, 368, 32); fs(g, "#f2c14e", 8);
      g.beginPath(); g.moveTo(900, 338); g.lineTo(900, 120); g.strokeStyle = O; g.lineWidth = 11; g.stroke();
      A.star(g, 900, GM.vane, 50, 21); fs(g, "#ffd86a", 8);
      // the hub's housing on the front of the cap
      circ(g, GM.hub[0], GM.hub[1], 92); fs(g, "#c98a52", 9);
    }, 1);
  }
  function grandSails() {   // four lattice sails, cream canvas, a gold hub with a spiral
    const R = GM.sail, S2 = R * 2 + 40;
    return bake(S2, S2, (g) => {
      g.translate(S2 / 2, S2 / 2);
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2 + 0.06);
        rr(g, -14, -R, 28, R, 8); fs(g, "#b9814f", 7);
        g.beginPath(); g.moveTo(14, -R + 18); g.lineTo(190, -R + 40); g.lineTo(150, -150); g.lineTo(14, -140); g.closePath(); fs(g, "#fffaf0", 8);
        g.strokeStyle = SOFT; g.lineWidth = 5;
        for (let y = -R + 76; y < -160; y += 66) { g.beginPath(); g.moveTo(14, y); g.lineTo(190 - (y + R) * 0.06, y + 4); g.stroke(); }
        g.beginPath(); g.moveTo(100, -R + 30); g.lineTo(84, -146); g.stroke();
        g.beginPath(); g.moveTo(190, -R + 40); g.lineTo(150, -150); g.strokeStyle = CORAL; g.lineWidth = 10; g.stroke();
        g.restore();
      }
      circ(g, 0, 0, 84); fs(g, "#f2c14e", 9);
      g.beginPath(); for (let a = 0; a < 17; a += 0.25) { const r = 4 + a * 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.strokeStyle = "#c98a2e"; g.lineWidth = 6; g.stroke();
      ell(g, -22, -24, 14, 8, -0.7); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
    }, 1);
  }
  // ---------- the village clock tower: a tall cream tower, a gold clock (live), an open belfry with a swinging bell ----------
  const CT = { w: 520, h: 1500, clock: [260, 520, 96], bell: [260, 318] };
  function clockTower() {
    return bake(CT.w, CT.h, (g) => {
      ell(g, 260, 1490, 230, 12); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      rr(g, 120, 640, 280, 850, 10); fs(g, WALL, 9);
      g.fillStyle = "#f1dcc0"; g.fillRect(126, 1300, 268, 184); g.strokeStyle = "#d9bb98"; g.lineWidth = 4;
      for (let r = 0; r < 4; r++) { const y = 1306 + r * 46; g.beginPath(); g.moveTo(126, y); g.lineTo(394, y); g.stroke(); }
      rr(g, 120, 640, 280, 850, 10); fs(g, null, 9);
      // a door and two tall windows
      g.beginPath(); g.moveTo(214, 1490); g.lineTo(214, 1390); g.arc(260, 1390, 46, Math.PI, 0); g.lineTo(306, 1490); g.closePath(); fs(g, TEAL, 7);
      circ(g, 290, 1440, 6); g.fillStyle = O; g.fill();
      for (const y of [820, 1060]) { g.beginPath(); g.moveTo(226, y + 120); g.lineTo(226, y + 30); g.arc(260, y + 30, 34, Math.PI, 0); g.lineTo(294, y + 120); g.closePath(); fs(g, "#a8dcf0", 6); rr(g, 214, y + 118, 92, 16, 5); fs(g, WOOD, 5); }
      for (const y of [760, 1000, 1240]) { g.fillStyle = "#e9b98a"; g.fillRect(124, y, 272, 14); }
      // the clock stage: wider, with gold corners
      rr(g, 100, 400, 320, 250, 14); fs(g, "#ffe8c8", 9);
      for (const x of [100, 396]) { rr(g, x, 400, 24, 250, 8); fs(g, "#f2c14e", 6); }
      // the belfry: four posts, the bell hangs live (see special)
      rr(g, 110, 380, 300, 28, 8); fs(g, WOOD, 6);
      for (const x of [130, 370]) { rr(g, x, 230, 20, 160, 6); fs(g, WALL, 6); }
      rr(g, 110, 214, 300, 26, 8); fs(g, WOOD, 6);
      // the pointed roof, coral with gold ridges, and a gold ball and spire
      g.beginPath(); g.moveTo(84, 222); g.lineTo(260, 40); g.lineTo(436, 222); g.closePath(); fs(g, CORAL, 9);
      g.beginPath(); g.moveTo(84, 222); for (let k = 0; k < 8; k++) g.arc(106 + k * 44, 222, 22, Math.PI, 0, true); g.lineTo(436, 222); g.closePath(); fs(g, "#ffd86a", 6);
      g.beginPath(); g.moveTo(260, 44); g.lineTo(260, 210); g.strokeStyle = "#d96c5e"; g.lineWidth = 6; g.stroke();
      circ(g, 260, 34, 18); fs(g, "#f2c14e", 6);
      // flower boxes under the windows
      for (const y of [940, 1180]) for (let k = 0; k < 3; k++) blossom(g, 232 + k * 28, y - 4, 9, [PINK, YEL, CORAL][k]);
    }, 1);
  }
  // ---------- spiral topiary: a clipped cone of hedge with a spiral groove, in a terracotta pot, a gold ball on top ----------
  function topiary(v) {
    const leaf = ["#6fbf6a", "#7cc874"][v];
    return bake(220, 420, (g) => {
      ell(g, 110, 412, 80, 8); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      g.beginPath(); g.moveTo(58, 340); g.lineTo(70, 410); g.lineTo(150, 410); g.lineTo(162, 340); g.closePath(); fs(g, "#e8885a", 6);
      rr(g, 50, 328, 120, 22, 8); fs(g, "#f39b6a", 6);
      g.beginPath(); g.moveTo(110, 40); g.quadraticCurveTo(190, 250, 176, 320); g.quadraticCurveTo(110, 350, 44, 320); g.quadraticCurveTo(30, 250, 110, 40); g.closePath(); fs(g, leaf, 7);
      g.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60, y = 300 - u * 240, hw = 64 * (1 - u * 0.85), x = 110 + Math.sin(u * Math.PI * 9) * hw; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = "#4f9a4c"; g.lineWidth = 7; g.stroke();
      ell(g, 86, 140, 10, 26, 0.3); g.fillStyle = "rgba(255,255,255,.25)"; g.fill();
      circ(g, 110, 34, 16); fs(g, "#f2c14e", 5);
    });
  }

  // ---------- the palm house: a grand glasshouse with a gold-ribbed dome, palms inside, its panes glinting (live) ----------
  const PH = { w: 1500, h: 1000, glints: [[750, 330], [520, 620], [1010, 560], [300, 760], [1220, 740], [760, 640]] };
  function palmHouse() {
    return bake(PH.w, PH.h, (g) => {
      ell(g, 750, 985, 720, 14); g.fillStyle = "rgba(90,60,40,.14)"; g.fill();
      const GLASS = "#bfe8f2", RIB = "#f2c14e";
      const panes = (path, x0, x1, y0, y1, step) => {
        path(); g.save(); g.clip(); g.fillStyle = GLASS; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        // the palms and ferns inside, seen through the glass
        for (let k = 0; k < 9; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / 9, y = y1 - 60 - (k % 3) * 70; ell(g, x, y, 70, 40); g.fillStyle = k % 2 ? "#8fd0a0" : "#a6dcae"; g.fill(); }
        g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 10; for (let x = x0 - 200; x < x1; x += 140) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 160, y0); g.stroke(); }
        g.strokeStyle = O; g.lineWidth = 4; for (let x = x0 + step; x < x1; x += step) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
        for (let y = y0 + step; y < y1; y += step) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
        g.restore(); path(); fs(g, null, 9);
      };
      // the wings
      for (const [x0, x1] of [[60, 560], [940, 1440]]) {
        const p = () => { g.beginPath(); g.moveTo(x0, 980); g.lineTo(x0, 720); g.quadraticCurveTo((x0 + x1) / 2, 560, x1, 720); g.lineTo(x1, 980); g.closePath(); };
        panes(p, x0, x1, 560, 980, 70);
        rr(g, x0 - 10, 950, x1 - x0 + 20, 34, 8); fs(g, CREAM, 6);
      }
      // the great dome on its drum
      const drum = () => { g.beginPath(); g.rect(470, 560, 560, 420); };
      panes(drum, 470, 1030, 560, 980, 80);
      const dome = () => { g.beginPath(); g.moveTo(450, 580); g.bezierCurveTo(450, 200, 1050, 200, 1050, 580); g.closePath(); };
      panes(dome, 450, 1050, 250, 580, 75);
      for (const x of [560, 655, 750, 845, 940]) { g.beginPath(); g.moveTo(x, 580); g.quadraticCurveTo(x + (750 - x) * 0.4, 300, 750, 262); g.strokeStyle = RIB; g.lineWidth = 9; g.stroke(); }
      rr(g, 430, 560, 640, 34, 10); fs(g, RIB, 7);
      g.beginPath(); g.moveTo(430, 594); for (let k = 0; k < 10; k++) g.arc(462 + k * 64, 594, 32, 0, Math.PI); g.lineTo(1070, 594); fs(g, "#ffd86a", 6);
      // a cupola, a gold ball and a flagpole (the pennant flaps live)
      rr(g, 700, 196, 100, 70, 12); fs(g, GLASS, 7);
      g.beginPath(); g.moveTo(690, 200); g.quadraticCurveTo(750, 120, 810, 200); g.closePath(); fs(g, RIB, 7);
      circ(g, 750, 130, 18); fs(g, "#ffd86a", 6);
      // the doors, flower urns
      g.beginPath(); g.moveTo(690, 980); g.lineTo(690, 850); g.arc(750, 850, 60, Math.PI, 0); g.lineTo(810, 980); g.closePath(); fs(g, TEAL, 8);
      g.beginPath(); g.moveTo(750, 790); g.lineTo(750, 980); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const x of [600, 900]) { g.beginPath(); g.moveTo(x - 36, 900); g.lineTo(x - 22, 980); g.lineTo(x + 22, 980); g.lineTo(x + 36, 900); g.closePath(); fs(g, CREAM, 6); circ(g, x, 880, 40); fs(g, "#7cc874", 6); for (let k = 0; k < 4; k++) blossom(g, x - 24 + k * 16, 868 + (k % 2) * 12, 9, [PINK, YEL, CORAL, CREAM][k]); }
    }, 1);
  }

  // ---------- moving things by the road (garden): the grand mill's sails, the clock and bell, smoke, swaying flowers ----------
  // the garden's big pieces are baked only while the garden is raced (one world at a time, so a phone keeps its
  // memory): on first use, and let go again a few seconds after the garden stops being drawn
  let GH = null, ghUsed = 0;
  function heroes() {
    ghUsed = performance.now();
    if (GH) return GH;
    GH = { grandmill: A.mips(grandMill()), gsails: A.mips(grandSails()), clk: A.mips(KIT.clockFace(120)),
      clocktower: A.mips(clockTower()), bell: A.mips(KIT.bellArt()), palmhouse: A.mips(palmHouse()) };
    for (let f = 0; f < 3; f++) GH["pen" + f] = A.mips(KIT.pennant(CORAL, f));
    if (!new URLSearchParams(location.search).has("soft")) vividAll(GH);
    GH.pen = [GH.pen0, GH.pen1, GH.pen2];
    const iv = setInterval(() => { if (performance.now() - ghUsed > 4000) { GH = null; clearInterval(iv); } }, 2000);
    return GH;
  }
  const SWAY = { sunflowers: 0.06, tulips: 0.08, flowers0: 0.035, flowers1: 0.035, flowers2: 0.035, topi0: 0.015, topi1: 0.015 };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP0) {
    const k = sp.kind, SP = (k === "grandmill" || k === "clocktower" || k === "palmhouse") ? heroes() : SP0;
    if (k === "grandmill") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * GM.h / GM.w, top = sy - h, u = ww / GM.w;
      g.globalAlpha = a;
      draw(SP.grandmill, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      const hx = sx + (GM.hub[0] - GM.w / 2) * u, hy = top + GM.hub[1] * u;
      // the clock over the arch, then the sails turning in front of it all, then the weathervane's pennant
      KIT.clock(g, SP.clk, sx + (GM.clock[0] - GM.w / 2) * u, top + GM.clock[1] * u, GM.clock[2] * u);
      const sr = (GM.sail + 20) * u, im = A.pick(SP.gsails, sr * 2 * 1.5);
      g.save(); g.translate(hx, hy); g.rotate(t * 0.45); g.drawImage(im, -sr, -sr, sr * 2, sr * 2); g.restore();
      KIT.penAt(g, SP.pen, Math.floor(t * 6 + 1), sx, top + (GM.vane - 26) * u, u * 1.5);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "clocktower") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * CT.h / CT.w, top = sy - h, u = ww / CT.w;
      g.globalAlpha = a; draw(SP.clocktower, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      KIT.clock(g, SP.clk, sx, top + CT.clock[1] * u, CT.clock[2] * u);
      const bw = 110 * u, sw = Math.sin(t * 2.4) * 0.35;
      g.save(); g.translate(sx, top + 246 * u); g.rotate(sw); g.drawImage(A.pick(SP.bell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      KIT.penAt(g, SP.pen, Math.floor(t * 6 + 2), sx, top + 24 * u, u * 0.9);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "palmhouse") {
      const a = KIT.fade(sp); if (a <= 0) return true;
      const h = ww * PH.h / PH.w, top = sy - h, u = ww / PH.w;
      g.globalAlpha = a; draw(SP.palmhouse, sx, sy, ww, clip);
      const cl = KIT.clipTo(g, clip);
      PH.glints.forEach(([x, y], n) => {   // the panes catch the sun one after another
        const q = Math.sin(t * 2.1 + n * 1.9); if (q < 0.6) return;
        const r = (30 + 50 * (q - 0.6) / 0.4) * u; g.drawImage(ART2.tw[0], sx + (x - PH.w / 2) * u - r, top + y * u - r, r * 2, r * 2);
      });
      KIT.penAt(g, SP.pen, Math.floor(t * 6), sx, top + 116 * u, u * 1.2);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "cottage0" || k === "cottage1") {   // a curl of smoke from the chimney
      draw(SP0[k], sx, sy, ww, clip);
      const h = ww * 340 / 400, cx = sx + ww * 0.1525, cy = sy - h * (1 - 46 / 340);
      if (ww > 20 && cy < clip) KIT.smoke(g, cx, cy, ww * 0.05, t, sp.x);
      return true;
    }
    const amt = SWAY[k];
    if (amt) { if (sp.ph == null) sp.ph = (sp.x * 7.3) % 6.28 + Math.random() * 3; KIT.sway(g, SP0[k], sx, sy, ww, clip, t, sp.ph, amt, draw); return true; }
    return false;
  }

  // ---------- bake everything (called once, from the game's own bake) ----------
  function bakeAll(SP, WORLD_W, T) {
    SP.topi0 = A.mips(topiary(0)); SP.topi1 = A.mips(topiary(1));
    Object.assign(WORLD_W, { grandmill: 7200, palmhouse: 5600, clocktower: 2100, topi0: 520, topi1: 520 });
    const M = A.mips;
    SP.hedge = M(blossomHedge(0)); SP.hedgeB = M(blossomHedge(1));
    SP.fence = M(fence());
    SP.lantern0 = M(lantern("#ffcf9e")); SP.lantern1 = M(lantern("#ffc2cf"));
    SP.bunting0 = M(bunting(0)); SP.bunting1 = M(bunting(1));
    SP.cottage0 = M(cottage(0)); SP.cottage1 = M(cottage(1));
    SP.mushrooms = M(mushrooms()); SP.sunflowers = M(sunflowers()); SP.hay = M(hayBale());
    SP.tree3 = M(fancyTree(0)); SP.tree4 = M(fancyTree(1));
    SP.gantry = M(arch("Toot Toot Rally"));
    Object.assign(WORLD_W, { hedgeB: 1150, fence: 1150, lantern0: 330, lantern1: 330, bunting0: 3200, bunting1: 3200, cottage0: 1700, cottage1: 1700,
      mushrooms: 440, sunflowers: 620, hay: 640, tree3: 1000, tree4: 1000 });
    SKY.sails = smallSails();
    ART2.petal = [petalArt(PINK), petalArt(CREAM), petalArt("#ffd6de")]; ART2.dust = dustArt(); ART2.tw = [twinkleArt(CREAM), twinkleArt(YEL)];
    // start grid boxes, just ahead of each friend's starting spot (two columns, 520 apart, 160 staggered)
    for (let k = 0; k < 8; k++) {
      const row = Math.floor(k / 2), col = k % 2, z = T.START * T.SEG - (260 + row * 520 + col * 160) + 70;
      const si = Math.floor(z / T.SEG), m = { x: col ? 0.42 : -0.42, pc: (z % T.SEG) / T.SEG };
      (grid.get(si) || grid.set(si, []).get(si)).push(m);
    }
  }

  // ---------- the bolder look: a one-off colour lift on every baked sprite ----------
  // Jaime (2026-12-25): cute, but less punchy than the racers she knows. This deepens and saturates the light pastel
  // fills (the brown outline, creams and darks are left alone), once, at bake time.
  function vivid(c) {
    if (!c || !c.width || !c.height || c._vivid) return; c._vivid = 1;
    let im; const cg = c.getContext("2d");
    try { im = cg.getImageData(0, 0, c.width, c.height); } catch (e) { return; }
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      const mx = r > gg ? (r > b ? r : b) : (gg > b ? gg : b), mn = r < gg ? (r < b ? r : b) : (gg < b ? gg : b), ch = mx - mn, l = (mx + mn) >> 1;
      if (ch < 16 || l < 110) continue;
      const w = l > 170 ? 1 : (l - 110) / 60, s = 1 + 0.52 * w, dk = 1 - 0.07 * w * (ch > 60 ? 1 : ch / 60);
      const y = (r * 77 + gg * 150 + b * 29) >> 8;
      d[i] = (y + (r - y) * s) * dk; d[i + 1] = (y + (gg - y) * s) * dk; d[i + 2] = (y + (b - y) * s) * dk;
    }
    cg.putImageData(im, 0, 0);
  }
  function vividAll(SP) {
    for (const k in SP) { const v = SP[k]; if (Array.isArray(v)) v.forEach(vivid); else if (v && v.getContext) vivid(v); }
  }
  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#62bdf2"); gr.addColorStop(1, "#f3ecd0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#a6da80"; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.44); g.quadraticCurveTo(w * 0.85, h * 0.34, w, h * 0.42); g.lineTo(w, h * 0.52); g.lineTo(0, h * 0.52); g.fill();
      g.fillStyle = GRASS[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      const wm = SP.windmill[0], ww = w * 0.26, wh = ww * wm.height / wm.width; g.drawImage(wm, w * 0.06, h * 0.86 - wh, ww, wh);
      const sw = ww * 1.2; g.save(); g.translate(w * 0.06 + ww / 2, h * 0.86 - wh * 0.8); g.rotate(0.3); g.drawImage(SP.sails, -sw / 2, -sw / 2, sw, sw); g.restore();
      const fl = SP.flowers0[0], fw = w * 0.34; g.drawImage(fl, w * 0.66, h * 0.98 - fw * fl.height / fl.width, fw, fw * fl.height / fl.width);
      const tr = SP.tree0[0], tw2 = w * 0.16; g.drawImage(tr, w * 0.72, h * 0.6 - tw2 * tr.height / tr.width, tw2, tw2 * tr.height / tr.width);
    }, 2);
  }

  return { bake: bakeAll, sky: drawSky, haze: drawHaze, segment, fx, glint, GRASS, checker, marks, vividAll, card, special, kit: KIT,
    parts: { cloudArt, sunArt, twinkle }, setTrack() {} };
})();
