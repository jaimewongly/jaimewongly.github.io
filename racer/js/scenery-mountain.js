// Toot Toot Rally: the beauty layer for Rocky Mountain Trek (js/track-mountain.js), a drive in the Rockies.
// A crisp blue sky over three rows of mountains (pale snowy peaks far off, forested ridges, a near line of pines); by the
// road the log-cabin village and its lodge with a gondola lift up the mountain, pine forest, the creek bridge, two
// waterfalls, the turquoise glacier lake (a glacier pouring down to it on the far side) with a dock and a red canoe, and
// the railway beside you. THE SWITCHBACKS: a narrow road between a towering cliff wall (with overhangs leaning out over
// you) and a low cable rail over the drop, pine tops poking up from the valley far below, mist drifting up out of it, and
// great snowy peaks looming close by and swinging past on every hairpin. A huge peak towers over the tunnel's mouth,
// which has a clock (the real time).
// THE TUNNEL: drawn as rings of rock, far to near (one cheap filled band per ring, js/game.js draws them in its usual
// far-to-near sprite pass): dark rock walls, a stone rib and a pair of warm lamps every few rings, light pools on the
// road under each lamp, daylight spilling in near the far end. Inside, the view darkens a touch, the lamps glide softly past
// overhead, and the music is muffled (MUSIC.muffle, if music.js has it). Out the other end: a bright burst of fresh air
// and a gust of snow sparkles, with the lake and the peaks in front of you.
// Moving all the time: waterfall water and spray, chimney smoke, flapping bunting, clouds drifting round the peaks, a
// tiny eagle soaring far up, a few snowflakes, and once a lap a little train coming the other way on the railway.
// Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.MOUNTAIN = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const SOFT = "#9a6e50", CREAM = "#fffdf8", CORAL = "#f08a7a", TEAL = "#7cc9c0", YEL = "#ffe08a", WOOD = "#c99560",
    WOODD = "#a9784e", WOODL = "#ebc690", PINK = "#ffb8c8", RED = "#e9675a", LOG = "#c88752", LOGD = "#a96a3e",
    PINE = "#4fa86e", PINED = "#3f9160", PINEL = "#7cc98a", ROCK = "#a9adb8", ROCKL = "#c9ccd6", ROCKD = "#8d919e",
    SNOW = "#f7fbff", SNOWS = "#d8e6f4", LAKE = "#43cbd0", LAKEL = "#8ae6e2", LILAC = "#b9a2ef";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 9; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(60,50,60,.14)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

  // ---------- the forest ----------
  function pine(v) {   // 0: tall, 1: wide, 2: snowy-tipped; tiers of round-edged boughs on a little trunk
    return bake(260, 560, (g) => {
      shadow(g, 130, 552, 90, 7);
      rr(g, 116, 470, 28, 86, 6); fs(g, LOGD, 5);
      const tiers = v === 1 ? 4 : 5, top = v === 1 ? 90 : 20, bot = 500, wMax = v === 1 ? 122 : 104;
      for (let k = tiers - 1; k >= 0; k--) {
        const y0 = top + (bot - top) * k / tiers, y1 = top + (bot - top) * (k + 1.25) / tiers, hw = wMax * (0.42 + 0.58 * (k + 1) / tiers);
        g.beginPath(); g.moveTo(130, y0 - 10); g.quadraticCurveTo(130 - hw * 0.4, y0 + (y1 - y0) * 0.5, 130 - hw, y1);
        g.quadraticCurveTo(130, y1 + 22, 130 + hw, y1); g.quadraticCurveTo(130 + hw * 0.4, y0 + (y1 - y0) * 0.5, 130, y0 - 10); g.closePath();
        fs(g, k % 2 ? PINED : PINE, 6);
        g.beginPath(); g.moveTo(130 - hw * 0.15, y0 + 12); g.quadraticCurveTo(130 - hw * 0.5, y0 + (y1 - y0) * 0.6, 130 - hw * 0.72, y1 - 6); g.strokeStyle = PINEL; g.lineWidth = 5; g.stroke();
        if (v === 2) { g.beginPath(); g.moveTo(130 - hw * 0.8, y1 - 2); g.quadraticCurveTo(130, y1 + 10, 130 + hw * 0.8, y1 - 2); g.quadraticCurveTo(130, y1 - 14, 130 - hw * 0.8, y1 - 2); g.closePath(); fs(g, SNOW, 3); }
      }
      if (v === 2) { g.beginPath(); g.moveTo(130, 8); g.lineTo(112, 52); g.quadraticCurveTo(130, 60, 148, 52); g.closePath(); fs(g, SNOW, 4); }
    });
  }
  function boulder() {
    return bake(260, 170, (g) => {
      shadow(g, 130, 162, 120, 7);
      g.beginPath(); g.moveTo(14, 160); g.quadraticCurveTo(8, 90, 60, 70); g.quadraticCurveTo(96, 24, 150, 36); g.quadraticCurveTo(214, 34, 230, 92); g.quadraticCurveTo(252, 110, 248, 160); g.closePath(); fs(g, ROCK, 7);
      ell(g, 116, 62, 30, 10, -0.2); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
      g.beginPath(); g.moveTo(70, 120); g.quadraticCurveTo(130, 108, 214, 126); g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 4; g.stroke();
      ell(g, 70, 150, 26, 10); fs(g, PINEL, 4);
    });
  }
  function aflowers() {   // alpine flowers: lilac, yellow and pink by the kerb
    return bake(160, 90, (g) => {
      for (let i = 0; i < 6; i++) { const x = 22 + i * 23, h = 30 + (i % 3) * 13; g.beginPath(); g.moveTo(x, 86); g.quadraticCurveTo(x + 4, 86 - h / 2, x, 86 - h); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8fcf7a"; g.lineWidth = 3; g.stroke(); circ(g, x, 86 - h, 9); fs(g, [LILAC, YEL, PINK, CREAM][i % 4], 3.5); }
    });
  }
  // ---------- the mountain walls: a cliff face right beside the road on the switchbacks ----------
  // Tall granite faces, baked at 520 x 1000 and set every 2 road pieces on the mountain side, so they read as one long
  // wall towering over you (no outline down the sides, so the overlapping faces join up). v 3 is the overhang: the same
  // face with a great lip of rock leaning out over the road (900 wide, the face on the left; flipped for the right side).
  // ART ROUND 2 (Jaime: "real Rockies cliffs: jutting, craggy, jaggedy, grassy"): a cliff face of tilted rock bands
  // (buff, slate and rust layers, each with a lit top and a shaded lip), split by fractures into jutting buttresses (a lit
  // facet and a shaded facet each), jagged crags along a top edge that rises and falls a lot (so the walls stand at
  // different heights), grassy ledges with shrubs, little pines growing out of the cracks, a snow cap on the highest
  // crags only, scree and grass at the foot
  const WALLC = [["#b3a596", "#cbbcab", "#8f7f72", "#a89a9a"], ["#a3a2b0", "#bdbccb", "#83819a", "#b0a090"], ["#b8a48c", "#d0bea5", "#93806c", "#a7a2ad"]];
  function cliffWall(v) {
    const ov = v === 3, W0 = ov ? 900 : 520, c = WALLC[ov ? 1 : v];
    seed = 31 + v * 7;
    return bake(W0, 1000, (g) => {
      // the top edge: big jagged crags, a tall spire or two, low notches between
      const tops = [], base = [150, 260, 90, 130][v], spire = 60 + rnd() * 400;
      for (let x = -10; x <= 530; x += 22 + rnd() * 30) {
        const d = Math.abs(x - spire), up = d < 70 ? (70 - d) * 1.6 : 0;
        tops.push([x, clamp(base + (rnd() - 0.4) * 150 + Math.sin(x * 0.02 + v) * 50 - up, 24, 520)]);
      }
      tops.push([532, base + rnd() * 120]);
      const face = () => {
        g.beginPath(); g.moveTo(-2, 1000); g.lineTo(-2, tops[0][1]);
        for (const [x, y] of tops) g.lineTo(x, y);
        if (ov) {   // the overhang: the lip leans out to the right, its underside curving back into the face
          g.lineTo(640, 40); g.lineTo(700, 30); g.lineTo(760, 62); g.lineTo(820, 74); g.lineTo(880, 120); g.lineTo(898, 176); g.quadraticCurveTo(860, 236, 770, 252);
          g.quadraticCurveTo(640, 268, 560, 330); g.quadraticCurveTo(522, 380, 520, 470);
        }
        g.lineTo(ov ? 520 : 522, 1000); g.closePath();
      };
      const tilt = (v % 2 ? -1 : 1) * (0.1 + v * 0.03);
      face(); g.fillStyle = c[0]; g.fill();
      g.save(); face(); g.clip();
      // the rock bands: tilted layers in turn, a lit top edge, a shaded lip under each
      const hash = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return q - Math.floor(q); };
      const bandY = (k, x) => { const xs = Math.round(x / 20) * 20; return 40 + k * 92 + (x - 260) * tilt + Math.sin(x * 0.03 + k * 1.7) * 8 + (hash(xs, k) - 0.5) * 16; };   // jagged, not smooth
      for (let k = 0; k < 12; k++) {
        const col = [c[0], c[1], c[3], c[0], c[1]][k % 5];
        g.beginPath(); for (let x = -10; x <= W0 + 10; x += 20) g.lineTo(x, bandY(k, x)); for (let x = W0 + 10; x >= -10; x -= 20) g.lineTo(x, bandY(k + 1, x)); g.closePath(); g.fillStyle = col; g.fill();
        g.beginPath(); for (let x = -10; x <= W0 + 10; x += 20) g.lineTo(x, bandY(k, x) + 4); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 5; g.stroke();
        g.beginPath(); for (let x = -10; x <= W0 + 10; x += 20) g.lineTo(x, bandY(k + 1, x) - 3); g.strokeStyle = c[2]; g.lineWidth = 4; g.stroke();
      }
      // fractures: jutting buttresses, each with a shaded facet on its right and a lit edge on its left
      for (let x = 30 + rnd() * 60; x < W0 - 20; x += 90 + rnd() * 90) {
        const lean = (rnd() - 0.5) * 60, w = 30 + rnd() * 40;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + lean * 0.5, 500); g.lineTo(x + lean, 1000); g.lineTo(x + lean + w, 1000); g.lineTo(x + lean * 0.5 + w * 0.7, 500); g.lineTo(x + w * 0.4, 0); g.closePath();
        g.fillStyle = "rgba(60,45,70,.24)"; g.fill();
        g.beginPath(); g.moveTo(x - 34, 0); g.lineTo(x - 34 + lean * 0.5, 500); g.lineTo(x - 30 + lean, 1000); g.lineTo(x + lean, 1000); g.lineTo(x + lean * 0.5, 500); g.lineTo(x, 0); g.closePath();
        g.fillStyle = "rgba(255,250,240,.12)"; g.fill();   // the lit facet of the buttress
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + lean * 0.5, 500); g.lineTo(x + lean, 1000); g.strokeStyle = c[2]; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(x - 5, 10); g.lineTo(x + lean * 0.5 - 5, 500); g.lineTo(x + lean - 5, 990); g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 4; g.stroke();
      }
      // jagged chips and cracks all over the face
      for (let k = 0; k < 16; k++) {
        const x = rnd() * W0, y = 120 + rnd() * 760, s = 14 + rnd() * 22;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * 0.4); g.lineTo(x + s * 0.4, y + s * 1.1); g.closePath(); g.fillStyle = rnd() < 0.5 ? c[2] : "rgba(255,255,255,.3)"; g.fill();
      }
      for (let k = 0; k < 3; k++) { const x = 60 + rnd() * (W0 - 120), y = 200 + rnd() * 500; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y + 50); g.lineTo(x + 8, y + 100); g.lineTo(x + 36, y + 170); g.strokeStyle = c[2]; g.lineWidth = 6; g.stroke(); }
      // the snow cap: only on the high crags
      g.beginPath(); let on = false;
      for (let i = 0; i < tops.length; i++) { const [x, y] = tops[i]; if (y < base - 20) { if (!on) { g.moveTo(x, y); on = true; } g.lineTo(x, y); } }
      for (let i = tops.length - 1; i >= 0; i--) { const [x, y] = tops[i]; if (y < base - 20) g.lineTo(x + (i % 2 ? 6 : -5), y + 22 + (i % 3) * 10); }
      g.closePath(); g.fillStyle = SNOW; g.fill();
      if (ov) {   // the underside of the lip in deep shade, a few icicles hanging off it
        g.beginPath(); g.moveTo(898, 176); g.quadraticCurveTo(860, 236, 770, 252); g.quadraticCurveTo(640, 268, 560, 330); g.quadraticCurveTo(522, 380, 520, 470);
        g.lineTo(470, 470); g.quadraticCurveTo(500, 300, 640, 220); g.quadraticCurveTo(780, 170, 898, 150); g.closePath(); g.fillStyle = c[2]; g.fill();
        for (const [x, y] of [[860, 214], [800, 240], [720, 256], [620, 284]]) { g.beginPath(); g.moveTo(x - 8, y - 4); g.lineTo(x, y + 34); g.lineTo(x + 8, y - 4); g.closePath(); g.fillStyle = SNOWS; g.fill(); }
        g.beginPath(); g.moveTo(640, 40); g.lineTo(700, 30); g.lineTo(760, 62); g.lineTo(820, 74); g.lineTo(880, 120); g.lineTo(870, 150); g.lineTo(760, 96); g.lineTo(630, 80); g.closePath(); g.fillStyle = "#7cbf6a"; g.fill();
      }
      // grassy ledges: a green shelf on a band line, its shadow under it, tufts, shrubs and now and then a little pine
      const ledges = 3 + (v % 2);
      for (let k = 0; k < ledges; k++) {
        const kk = 3 + k * 2 + (rnd() < 0.5 ? 0 : 1), x0 = rnd() * (W0 * 0.55), x1 = x0 + W0 * (0.2 + rnd() * 0.3), Y = (x) => bandY(kk, x) - 2;
        g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, Y(x) + 10); for (let x = x1; x >= x0; x -= 12) g.lineTo(x, Y(x) + 34); g.closePath(); g.fillStyle = "rgba(50,40,60,.22)"; g.fill();
        g.beginPath(); g.moveTo(x0, Y(x0) + 6);
        for (let x = x0; x <= x1; x += 16) g.lineTo(x, Y(x) - 8 - ((x / 16) % 2 ? 6 : 0));
        g.lineTo(x1, Y(x1) + 8); for (let x = x1; x >= x0; x -= 12) g.lineTo(x, Y(x) + 14); g.closePath();
        g.fillStyle = "#7cbf6a"; g.fill(); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
        for (let x = x0 + 14; x < x1 - 10; x += 22 + (x % 3) * 6) { g.beginPath(); g.moveTo(x - 7, Y(x) + 12); g.lineTo(x, Y(x) + 30 + (x % 5) * 3); g.lineTo(x + 7, Y(x) + 12); g.closePath(); g.fillStyle = "#6aae5e"; g.fill(); }   // grass hanging over the lip
        g.beginPath(); for (let x = x0 + 8; x <= x1 - 8; x += 16) g.lineTo(x, Y(x) - 2); g.strokeStyle = "#a8dc8a"; g.lineWidth = 3; g.stroke();
        for (let n = 0; n < 3; n++) {
          const sx2 = lerp(x0 + 20, x1 - 20, rnd()), sy2 = Y(sx2) - 6;
          if (rnd() < 0.45) { for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(sx2, sy2 - 46 + j * 14); g.lineTo(sx2 - 16 + j * 3, sy2 - 18 + j * 14); g.lineTo(sx2 + 16 - j * 3, sy2 - 18 + j * 14); g.closePath(); fs(g, j % 2 ? PINED : PINE, 3); } }
          else { for (const [dx, dy, r] of [[-10, -6, 11], [8, -8, 13], [0, -16, 11]]) { circ(g, sx2 + dx, sy2 + dy, r); fs(g, n % 2 ? "#5fa25e" : "#6fb46a", 3); } }
        }
      }
      // little pines and shrubs growing out of the cracks
      for (let k = 0; k < 3; k++) {
        const x = 40 + rnd() * (W0 - 80), y = 280 + rnd() * 460, s2 = 0.6 + rnd() * 0.5;
        g.beginPath(); g.moveTo(x - 10 * s2, y + 6); g.quadraticCurveTo(x, y - 4, x + 10 * s2, y + 6); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
        if (k % 2) for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x, y - 52 * s2 + j * 15 * s2); g.lineTo(x - 17 * s2 + j * 3, y - 22 * s2 + j * 15 * s2); g.lineTo(x + 17 * s2 - j * 3, y - 22 * s2 + j * 15 * s2); g.closePath(); fs(g, j % 2 ? PINED : PINE, 3); }
        else for (const [dx, dy, r] of [[-9, -4, 10], [8, -6, 11], [0, -14, 9]]) { circ(g, x + dx * s2, y + dy * s2, r * s2); fs(g, "#6fb46a", 3); }
      }
      // scree and grass at the foot
      for (let k = 0; k < 10; k++) { const x = rnd() * W0, y = 900 + rnd() * 40, s3 = 10 + rnd() * 16; g.beginPath(); g.moveTo(x - s3, y + s3 * 0.6); g.lineTo(x - s3 * 0.3, y - s3 * 0.5); g.lineTo(x + s3, y + s3 * 0.6); g.closePath(); g.fillStyle = k % 2 ? c[1] : c[2]; g.fill(); }
      g.beginPath(); g.moveTo(-2, 1000); for (let x = 0; x <= W0 + 20; x += 24) g.lineTo(x, 948 - Math.abs(Math.sin(x * 0.05 + v)) * 36); g.lineTo(W0 + 20, 1000); g.closePath(); g.fillStyle = "#6fae6c"; g.fill();
      g.beginPath(); for (let x = 0; x <= W0 + 20; x += 24) g.lineTo(x, 948 - Math.abs(Math.sin(x * 0.05 + v)) * 36); g.strokeStyle = "#8fcb7a"; g.lineWidth = 4; g.stroke();
      g.restore();
      // the outline: only along the top (and the overhang's lip), so the faces join into one wall
      g.beginPath(); g.moveTo(-2, tops[0][1]); for (const [x, y] of tops) g.lineTo(x, y);
      if (ov) { g.lineTo(640, 40); g.lineTo(700, 30); g.lineTo(760, 62); g.lineTo(820, 74); g.lineTo(880, 120); g.lineTo(898, 176); g.quadraticCurveTo(860, 236, 770, 252); g.quadraticCurveTo(640, 268, 560, 330); g.quadraticCurveTo(522, 380, 520, 470); }
      g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    }, 1.5);
  }
  // the great peaks: towering snowy mountains close by (set well off the road, they loom up and swing past on the
  // switchbacks). A sunlit face and a shaded face, snowfields, a forest skirt. 1200 x 900.
  function slopes(g, W0, sd) {   // rocky bands, snow patches and trees climbing the lower slopes of a big mountain
    // rocky bands and scree lower down, and trees climbing the gullies
    seed = sd;
    for (let k = 0; k < 4; k++) {
      const y = 520 + k * 70; g.beginPath(); g.moveTo(-10, y + rnd() * 30);
      for (let x = 40; x <= W0 + 20; x += 60) g.lineTo(x, y + Math.sin(x * 0.02 + k) * 22 + rnd() * 18);
      g.strokeStyle = k % 2 ? "rgba(70,80,130,.3)" : "rgba(255,255,255,.25)"; g.lineWidth = 7; g.stroke();
    }
    for (let k = 0; k < 9; k++) {   // snow patches lower down
      const x = 80 + rnd() * (W0 - 160), y = 470 + rnd() * 160; ell(g, x, y, 30 + rnd() * 40, 8 + rnd() * 8, (rnd() - 0.5) * 0.6); g.fillStyle = SNOW; g.fill();
    }
    for (let k = 0; k < 70; k++) {
      const x = rnd() * W0, y = 600 + rnd() * 240, h = 26 + rnd() * 26;
      g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.4, y); g.lineTo(x + h * 0.4, y); g.closePath(); g.fillStyle = rnd() < 0.5 ? "#3f8a62" : "#4f9c6e"; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 2.5; g.stroke();
    }
  }
  function bigPeak(v) {
    const P = [[[0, 900], [140, 600], [260, 520], [420, 300], [560, 70], [640, 150], [720, 120], [860, 360], [980, 430], [1200, 900]],
      [[0, 900], [180, 520], [300, 420], [380, 250], [470, 300], [620, 40], [780, 280], [900, 230], [1060, 520], [1200, 900]],
      [[0, 900], [120, 700], [300, 340], [400, 380], [520, 120], [600, 90], [700, 200], [820, 160], [1000, 500], [1200, 900]]][v];
    return bake(1200, 900, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); };
      let top = P[0]; for (const p of P) if (p[1] < top[1]) top = p;
      shape(); g.fillStyle = ["#7287c6", "#7b8ecb", "#6f83c0"][v]; g.fill();
      g.save(); shape(); g.clip();
      // the sunlit face: from the summit down to the left
      g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0] - 60, 520); g.lineTo(top[0] + 40, 900); g.lineTo(-10, 900); g.lineTo(-10, 0); g.closePath(); g.fillStyle = "#a2b6ec"; g.fill();
      // gullies
      for (let k = 0; k < 6; k++) { const x = 120 + k * 180; g.beginPath(); g.moveTo(x + 60, 260 + (k % 3) * 60); g.lineTo(x, 760); g.strokeStyle = "rgba(70,80,120,.25)"; g.lineWidth = 8; g.stroke(); }
      // snowfields: a jagged snow line below the tops
      g.beginPath(); g.moveTo(-10, 0);
      for (let x = -10; x <= 1210; x += 30) { let y = 900; for (let i = 1; i < P.length; i++) if (x >= P[i - 1][0] && x <= P[i][0]) { const f = (x - P[i - 1][0]) / Math.max(1, P[i][0] - P[i - 1][0]); y = lerp(P[i - 1][1], P[i][1], f); } g.lineTo(x, Math.min(y + 70 + ((x / 30) % 2) * 50 + Math.sin(x * 0.02) * 30, 470 + Math.sin(x * 0.013) * 40)); }
      g.lineTo(1210, 0); g.closePath(); g.fillStyle = SNOW; g.fill();
      // the snow's shaded side
      g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0] + 30, 300); g.lineTo(top[0] + 140, 420); g.lineTo(1210, 420); g.lineTo(1210, 0); g.closePath(); g.fillStyle = "rgba(150,175,225,.45)"; g.fill();
      slopes(g, 1200, 50 + v * 11);
      // the forest skirt
      for (let x = -20; x < 1220; x += 34) { const y = 830 + Math.sin(x * 0.03) * 24, h = 70 + ((x * 7) % 40); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - 26, y + 70); g.lineTo(x + 26, y + 70); g.closePath(); g.fillStyle = (x / 34) % 2 ? "#3f8a62" : "#4a9a6c"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      shape(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the ridge line down from the summit
      g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0] - 60, 520); g.lineTo(top[0] + 40, 860); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; g.stroke();
    }, 1);
  }
  // across the glacier lake: a wide massif with a glacier pouring down a valley to the water's edge. 1400 x 900.
  function glacier() {
    return bake(1400, 900, (g) => {
      const P = [[0, 900], [90, 520], [240, 330], [360, 180], [470, 260], [600, 60], [720, 210], [840, 130], [980, 300], [1120, 190], [1260, 420], [1400, 900]];
      const shape = () => { g.beginPath(); g.moveTo(0, 900); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); };
      shape(); g.fillStyle = "#8492bb"; g.fill();
      g.save(); shape(); g.clip();
      for (const [x, y] of [[360, 180], [600, 60], [840, 130], [1120, 190]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 140, 900); g.lineTo(x - 420, 900); g.closePath(); g.fillStyle = "#a6b3d8"; g.fill(); }
      g.beginPath(); g.moveTo(-10, 0);
      for (let x = -10; x <= 1410; x += 28) g.lineTo(x, 330 + Math.sin(x * 0.021) * 70 + ((x / 28) % 2) * 34);
      g.lineTo(1410, 0); g.closePath(); g.fillStyle = SNOW; g.fill();
      slopes(g, 1400, 91);
      // the glacier: a tongue of blue-white ice flowing down between the peaks to the lake
      g.beginPath(); g.moveTo(600, 140); g.quadraticCurveTo(700, 400, 640, 560); g.quadraticCurveTo(600, 720, 520, 900); g.lineTo(880, 900); g.quadraticCurveTo(800, 700, 780, 540); g.quadraticCurveTo(760, 380, 720, 220); g.closePath();
      g.fillStyle = "#dff4fb"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "#9fd6ea"; g.lineWidth = 6;
      for (let k = 0; k < 7; k++) { const y = 300 + k * 85, x0 = 660 - k * 12, x1 = 760 + k * 6; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + 26, x1, y); g.stroke(); }
      g.fillStyle = "#7fd0e6"; g.beginPath(); g.moveTo(560, 860); g.quadraticCurveTo(690, 820, 840, 860); g.lineTo(870, 900); g.lineTo(530, 900); g.closePath(); g.fill();
      for (let x = -20; x < 1420; x += 30) { if (x > 500 && x < 900) continue; const y = 850 + Math.sin(x * 0.04) * 20, h = 60 + ((x * 7) % 34); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - 22, y + 60); g.lineTo(x + 22, y + 60); g.closePath(); g.fillStyle = (x / 30) % 2 ? "#3f8a62" : "#4a9a6c"; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      shape(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1);
  }
  // the gondola lift up the mountain by the village: a forested slope, a log station at the foot, a summit station with
  // a flag, pylons, the cable (the cabins ride it per frame). 1400 x 1000; the cable runs (230, 770) to (1170, 170).
  const BIGW = { mpeak0: 18000, mpeak1: 18000, mpeak2: 18000, bigpeak: 30000, glacier: 20000 };   // their world widths (for the fade-in)
  const LIFT = { x0: 230, y0: 770, x1: 1170, y1: 170 };
  function gondolaHill() {
    return bake(1400, 1000, (g) => {
      const hill = () => { g.beginPath(); g.moveTo(0, 1000); g.quadraticCurveTo(200, 860, 420, 720); g.quadraticCurveTo(700, 520, 900, 330); g.lineTo(1040, 210); g.lineTo(1120, 230); g.lineTo(1190, 190); g.lineTo(1280, 260); g.quadraticCurveTo(1360, 600, 1400, 1000); g.closePath(); };
      hill(); g.fillStyle = "#5fa877"; g.fill();
      g.save(); hill(); g.clip();
      g.beginPath(); g.moveTo(1000, 180); g.lineTo(1300, 180); g.lineTo(1340, 420); g.quadraticCurveTo(1150, 380, 960, 420); g.closePath(); g.fillStyle = ROCK; g.fill();
      g.beginPath(); g.moveTo(1000, 160); g.lineTo(1300, 160); g.lineTo(1300, 290); g.quadraticCurveTo(1150, 330, 1010, 280); g.closePath(); g.fillStyle = SNOW; g.fill();
      seed = 77;
      for (let k = 0; k < 90; k++) { const x = rnd() * 1400, y = 300 + rnd() * 700; if (y < 1000 - x * 0.62 - 60 || Math.abs(y - (LIFT.y0 + (x - LIFT.x0) * (LIFT.y1 - LIFT.y0) / (LIFT.x1 - LIFT.x0))) < 50) continue; const h = 50 + rnd() * 40; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - 22, y + 10); g.lineTo(x + 22, y + 10); g.closePath(); g.fillStyle = rnd() < 0.5 ? PINE : PINED; g.fill(); g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      hill(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // pylons along the cable
      for (const f of [0.3, 0.62]) { const x = lerp(LIFT.x0, LIFT.x1, f), y = lerp(LIFT.y0, LIFT.y1, f); rr(g, x - 9, y, 18, 150, 4); fs(g, "#d5d8e0", 4); rr(g, x - 34, y - 6, 68, 14, 5); fs(g, RED, 4); }
      // the cable
      g.beginPath(); g.moveTo(LIFT.x0, LIFT.y0); g.lineTo(LIFT.x1, LIFT.y1); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(LIFT.x0, LIFT.y0 + 26); g.lineTo(LIFT.x1, LIFT.y1 + 26); g.stroke();
      // the stations
      rr(g, 140, 750, 190, 130, 8); fs(g, LOG, 6); g.beginPath(); g.moveTo(120, 760); g.lineTo(235, 690); g.lineTo(350, 760); g.closePath(); fs(g, RED, 6);
      rr(g, 200, 790, 70, 60, 6); fs(g, "#ffe9a8", 4);
      rr(g, 1110, 140, 150, 100, 8); fs(g, LOG, 6); g.beginPath(); g.moveTo(1094, 150); g.lineTo(1185, 92); g.lineTo(1276, 150); g.closePath(); fs(g, RED, 6);
      rr(g, 1160, 170, 50, 44, 5); fs(g, "#ffe9a8", 4);
      g.beginPath(); g.moveTo(1185, 92); g.lineTo(1185, 30); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    }, 1);
  }
  function liftCabin(col) {
    return bake(90, 120, (g) => {
      g.beginPath(); g.moveTo(45, 2); g.lineTo(45, 34); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 30, 28, 30, 10, 4); fs(g, "#d5d8e0", 3.5);
      rr(g, 8, 38, 74, 74, 16); fs(g, col, 5);
      rr(g, 16, 48, 58, 30, 9); fs(g, "#cdeefa", 3.5);
      rr(g, 8, 90, 74, 10, 4); fs(g, CREAM, 3);
    });
  }
  function liftFlag(f) {   // the summit station's pennant: three frames
    return bake(90, 50, (g) => { const w = [-5, 4, 9][f]; g.beginPath(); g.moveTo(4, 6); g.quadraticCurveTo(40, 4 + w, 86, 20 + w * 0.4); g.quadraticCurveTo(40, 30 + w, 4, 40); g.closePath(); fs(g, RED, 4); });
  }
  function snowbank() {
    return bake(260, 110, (g) => {
      g.beginPath(); g.moveTo(8, 104); g.quadraticCurveTo(20, 50, 80, 50); g.quadraticCurveTo(120, 16, 170, 38); g.quadraticCurveTo(240, 40, 252, 104); g.closePath(); fs(g, SNOW, 6);
      g.beginPath(); g.moveTo(40, 92); g.quadraticCurveTo(130, 76, 230, 94); g.strokeStyle = SNOWS; g.lineWidth = 8; g.stroke();
    });
  }
  function pole() {   // a telegraph pole beside the railway
    return bake(120, 520, (g) => {
      shadow(g, 60, 514, 30, 4);
      rr(g, 50, 40, 20, 476, 6); fs(g, LOGD, 5);
      rr(g, 12, 60, 96, 14, 5); fs(g, LOG, 4.5);
      for (const x of [22, 60, 98]) { rr(g, x - 6, 46, 12, 16, 5); fs(g, TEAL, 3.5); }
    });
  }

  // ---------- the village ----------
  function cabin(v) {   // a log cabin: stacked logs, a pitched roof, a stone chimney (its smoke is drawn moving)
    const roof = v ? RED : TEAL, door = v ? TEAL : CORAL;
    return bake(520, 460, (g) => {
      shadow(g, 260, 452, 240, 9);
      // the chimney
      rr(g, v ? 330 : 120, 40, 60, 140, 6); fs(g, ROCKL, 6);
      for (const y of [70, 110, 150]) { g.beginPath(); g.moveTo(v ? 334 : 124, y); g.lineTo(v ? 386 : 176, y); g.strokeStyle = "rgba(122,78,50,.3)"; g.lineWidth = 3; g.stroke(); }
      // the log walls
      rr(g, 50, 220, 420, 226, 8); fs(g, LOG, 7);
      g.save(); rr(g, 50, 220, 420, 226, 8); g.clip();
      for (let y = 236; y < 446; y += 28) { rr(g, 40, y, 440, 22, 11); fs(g, y % 56 < 28 ? LOG : "#d39560", 3.5); }
      g.restore();
      for (const x of [50, 470]) for (let y = 236; y < 446; y += 28) { circ(g, x, y + 11, 11); fs(g, WOODL, 3.5); }   // the log ends
      // the roof
      g.beginPath(); g.moveTo(20, 236); g.lineTo(260, 70); g.lineTo(500, 236); g.closePath(); fs(g, roof, 8);
      g.beginPath(); g.moveTo(20, 236); g.lineTo(260, 70); g.lineTo(500, 236); g.lineTo(476, 236); g.lineTo(260, 100); g.lineTo(44, 236); g.closePath(); fs(g, SNOW, 4);
      // a door, windows with flower boxes, a little porch light
      rr(g, 220, 320, 80, 126, [10, 10, 0, 0]); fs(g, door, 6); circ(g, 284, 386, 5); g.fillStyle = O; g.fill();
      for (const x of [88, 352]) { rr(g, x, 290, 80, 70, 8); fs(g, "#ffe7a8", 6); g.beginPath(); g.moveTo(x + 40, 290); g.lineTo(x + 40, 360); g.moveTo(x, 325); g.lineTo(x + 80, 325); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, x - 6, 360, 92, 18, 5); fs(g, WOODD, 4); for (let k = 0; k < 4; k++) { circ(g, x + 8 + k * 22, 356, 8); fs(g, [PINK, YEL, LILAC, CORAL][k], 3); } }
      circ(g, 316, 312, 9); fs(g, YEL, 4);
      circ(g, 260, 180, 22); fs(g, "#ffe7a8", 5);   // the round attic window
    });
  }
  function lodge() {   // the big lodge: two storeys of logs, a wide porch, the lodge sign
    return bake(760, 600, (g) => {
      shadow(g, 380, 592, 360, 11);
      rr(g, 560, 60, 70, 200, 8); fs(g, ROCKL, 6);
      rr(g, 60, 250, 640, 336, 10); fs(g, LOG, 8);
      g.save(); rr(g, 60, 250, 640, 336, 10); g.clip();
      for (let y = 264; y < 586; y += 30) { rr(g, 50, y, 660, 24, 12); fs(g, y % 60 < 30 ? LOG : "#d39560", 3.5); }
      g.restore();
      g.beginPath(); g.moveTo(24, 268); g.lineTo(380, 60); g.lineTo(736, 268); g.closePath(); fs(g, "#7aa86a", 9);
      g.beginPath(); g.moveTo(24, 268); g.lineTo(380, 60); g.lineTo(736, 268); g.lineTo(704, 268); g.lineTo(380, 92); g.lineTo(56, 268); g.closePath(); fs(g, SNOW, 4);
      for (const x of [110, 250, 440, 580]) { rr(g, x, 300, 74, 66, 8); fs(g, "#ffe7a8", 6); g.beginPath(); g.moveTo(x + 37, 300); g.lineTo(x + 37, 366); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      // the porch
      for (const x of [86, 262, 498, 674]) { rr(g, x - 9, 420, 18, 166, 4); fs(g, WOODL, 5); }
      g.beginPath(); g.moveTo(50, 432); g.lineTo(76, 396); g.lineTo(684, 396); g.lineTo(710, 432); g.closePath(); fs(g, CORAL, 6);
      rr(g, 330, 466, 100, 120, [10, 10, 0, 0]); fs(g, TEAL, 6);
      rr(g, 120, 520, 120, 16, 5); fs(g, WOOD, 4); rr(g, 520, 520, 120, 16, 5); fs(g, WOOD, 4);
      // the sign on the gable
      rr(g, 250, 168, 260, 66, 12); fs(g, CREAM, 6); words(g, "SUMMIT LODGE", 380, 202, 230, 34);
      A.star(g, 380, 130, 18, 8); fs(g, YEL, 4);
    });
  }
  function woodpile() {
    return bake(220, 140, (g) => {
      shadow(g, 110, 134, 100, 6);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const x = 40 + c * 46 + r * 23, y = 110 - r * 40; circ(g, x, y, 22); fs(g, WOODL, 5); circ(g, x, y, 9); g.strokeStyle = LOGD; g.lineWidth = 3; g.stroke(); }
    });
  }
  function lampPost() {
    return bake(120, 420, (g) => {
      shadow(g, 60, 414, 34, 5);
      rr(g, 52, 100, 16, 316, 5); fs(g, "#6d6a7a", 5);
      rr(g, 30, 40, 60, 70, 12); fs(g, "#ffe7a8", 6); rr(g, 24, 28, 72, 18, 8); fs(g, "#6d6a7a", 5);
      circ(g, 60, 76, 12); g.fillStyle = YEL; g.fill();
    });
  }
  function bunting(k, f) {   // pennants on a rope across the village street, between two log poles; three frames so it flaps
    return bake(1200, 560, (g) => {
      for (const x of [30, 1170]) { ell(g, x, 554, 26, 5); g.fillStyle = "rgba(60,50,60,.14)"; g.fill(); rr(g, x - 12, 40, 24, 518, 7); fs(g, LOGD, 6); circ(g, x, 38, 14); fs(g, YEL, 4); }
      const sag = [70, 78, 74][f];
      const yAt = (x) => 54 + Math.sin((x - 30) / 1140 * Math.PI) * sag;
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const cols = k ? [RED, YEL, TEAL, PINK, LILAC] : [TEAL, CORAL, YEL, LILAC, PINK];
      for (let i = 0; i < 16; i++) {
        const x = 70 + i * 68, y = yAt(x), sw = [0, 7, -6][(f + i) % 3];
        g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, yAt(x + 24)); g.lineTo(x + sw, y + 56); g.closePath(); fs(g, cols[i % 5], 4.5);
      }
    }, 1);
  }
  function sign() {   // the welcome sign: "Rocky Mountain Trek", a little peak on top
    return bake(360, 280, (g) => {
      shadow(g, 180, 272, 150, 7);
      rr(g, 64, 130, 16, 144, 5); fs(g, LOGD, 5); rr(g, 280, 130, 16, 144, 5); fs(g, LOGD, 5);
      g.beginPath(); g.moveTo(150, 52); g.lineTo(184, 10); g.lineTo(218, 52); g.closePath(); fs(g, ROCK, 5);
      g.beginPath(); g.moveTo(170, 28); g.lineTo(184, 10); g.lineTo(198, 28); g.closePath(); fs(g, SNOW, 3);
      rr(g, 20, 48, 320, 120, 18); fs(g, WOODL, 7);
      words(g, "Rocky Mountain", 180, 88, 280, 38); words(g, "Trek", 180, 130, 200, 40, RED);
      g.beginPath(); g.moveTo(300, 270); g.lineTo(316, 226); g.lineTo(332, 270); g.closePath(); fs(g, PINE, 4);
    });
  }
  function tunnelSign() {   // "Tunnel ahead: lights on!" with a little lamp
    return bake(240, 300, (g) => {
      shadow(g, 120, 294, 60, 5);
      rr(g, 110, 120, 20, 176, 5); fs(g, "#6d6a7a", 5);
      rr(g, 16, 20, 208, 120, 16); fs(g, YEL, 7);
      g.beginPath(); g.moveTo(40, 112); g.lineTo(40, 80); g.quadraticCurveTo(40, 44, 76, 44); g.quadraticCurveTo(112, 44, 112, 80); g.lineTo(112, 112); g.closePath(); fs(g, "#5b4b55", 5);
      circ(g, 76, 66, 9); fs(g, "#ffd98a", 3);
      words(g, "TUNNEL", 166, 66, 96, 26); words(g, "lights on", 166, 100, 96, 20, SOFT);
    });
  }

  // ---------- water ----------
  function falls(f) {   // a waterfall off a grey cliff into a pool; three frames of moving water
    return bake(560, 760, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(10, 700); g.lineTo(30, 200); g.lineTo(90, 120); g.lineTo(170, 150); g.lineTo(230, 40); g.lineTo(330, 60); g.lineTo(400, 20); g.lineTo(470, 120); g.lineTo(540, 180); g.lineTo(550, 700); g.closePath(); };
      shape(); fs(g, ROCK, 8);
      g.save(); shape(); g.clip();
      for (let k = 0; k < 5; k++) { const x = 40 + k * 110; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 700); g.lineTo(x + 56, 700); g.lineTo(x + 20, 0); g.closePath(); g.fillStyle = "rgba(255,255,255,.18)"; g.fill(); }
      g.beginPath(); g.moveTo(10, 210); g.lineTo(90, 140); g.lineTo(170, 170); g.lineTo(230, 62); g.lineTo(330, 82); g.lineTo(400, 42); g.lineTo(470, 140); g.lineTo(550, 200); g.lineTo(550, 160); g.lineTo(470, 100); g.lineTo(400, 0); g.lineTo(230, 0); g.lineTo(10, 150); g.closePath(); g.fillStyle = SNOW; g.fill();
      g.restore();
      // the water: a wide fall from a notch, streaks rolling down (the frame shifts them)
      const wx0 = 236, wx1 = 330;
      g.beginPath(); g.moveTo(wx0, 70); g.quadraticCurveTo(220, 380, 196, 660); g.lineTo(370, 660); g.quadraticCurveTo(346, 380, wx1, 70); g.closePath(); fs(g, LAKE, 6);
      g.save(); g.clip();
      for (let k = 0; k < 14; k++) { const y = 40 + ((k * 50 + f * 17) % 700), x = 200 + (k * 37) % 150; rr(g, x, y, 10, 44 + (k % 3) * 16, 5); g.fillStyle = k % 2 ? CREAM : LAKEL; g.fill(); }
      g.restore();
      // the pool and foam
      ell(g, 284, 690, 200, 46); fs(g, LAKE, 6);
      ell(g, 284, 668, 120 + f * 6, 26); fs(g, CREAM, 4);
      for (const [x, r] of [[190, 18], [380, 16], [284, 22]]) { circ(g, x, 650 - f * 4, r); fs(g, CREAM, 3.5); }
      for (const x of [70, 500]) { g.beginPath(); g.moveTo(x, 640); g.lineTo(x - 34, 720); g.lineTo(x + 34, 720); g.closePath(); fs(g, PINE, 5); }
    }, 1.4);
  }
  function dock() {   // a little wooden dock with a red canoe tied up
    return bake(520, 200, (g) => {
      rr(g, 10, 120, 400, 30, 6); fs(g, WOOD, 6);
      for (const x of [40, 160, 280, 390]) { rr(g, x - 10, 140, 20, 56, 4); fs(g, WOODD, 4); }
      g.strokeStyle = WOODD; g.lineWidth = 3; for (let x = 50; x < 400; x += 40) { g.beginPath(); g.moveTo(x, 124); g.lineTo(x, 146); g.stroke(); }
      g.beginPath(); g.moveTo(120, 74); g.quadraticCurveTo(290, 120, 500, 70); g.quadraticCurveTo(470, 110, 300, 116); g.quadraticCurveTo(150, 112, 120, 74); g.closePath(); fs(g, RED, 6);
      g.beginPath(); g.moveTo(150, 84); g.quadraticCurveTo(300, 108, 470, 80); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(260, 40); g.lineTo(330, 110); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
      ell(g, 330, 112, 14, 7, 0.8); fs(g, WOODL, 3);
    });
  }
  function bRail() {   // the creek bridge rail: log posts with a thick rope
    return bake(300, 130, (g) => {
      const xs = [24, 150, 276];
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(xs[k], 48); g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, 88, xs[k + 1], 48); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 7; g.stroke(); }
      for (const x of xs) { rr(g, x - 12, 30, 24, 96, 7); fs(g, LOGD, 5); circ(g, x, 30, 13); fs(g, WOODL, 5); }
    });
  }
  function bPost() {
    return bake(110, 300, (g) => {
      shadow(g, 55, 292, 44, 6);
      rr(g, 28, 40, 54, 256, 10); fs(g, LOG, 6); circ(g, 55, 40, 30); fs(g, WOODL, 6);
      circ(g, 55, 40, 12); g.strokeStyle = LOGD; g.lineWidth = 3; g.stroke();
    });
  }

  // ---------- the train (seen from the front: it comes the other way) ----------
  function engine() {
    return bake(240, 300, (g) => {
      rr(g, 40, 30, 160, 40, 10); fs(g, RED, 6);   // the cab roof behind
      rr(g, 50, 60, 140, 120, 12); fs(g, TEAL, 6);
      rr(g, 70, 76, 40, 40, 8); fs(g, "#a8dcf0", 5); rr(g, 130, 76, 40, 40, 8); fs(g, "#a8dcf0", 5);
      rr(g, 100, 14, 40, 76, 6); fs(g, "#5b4b4f", 6); rr(g, 90, 5, 60, 18, 8); fs(g, RED, 5);   // the stack (clear of the top edge)
      circ(g, 120, 190, 78); fs(g, "#5b4b4f", 7);   // the boiler front
      circ(g, 120, 190, 50); fs(g, "#6d5c62", 4);
      A.star(g, 120, 192, 24, 11); fs(g, YEL, 4);
      circ(g, 120, 116, 20); fs(g, "#fff3c4", 5);   // the headlight
      g.beginPath(); g.moveTo(30, 260); g.lineTo(210, 260); g.lineTo(184, 296); g.lineTo(56, 296); g.closePath(); fs(g, RED, 6);   // the cowcatcher
      g.strokeStyle = O; g.lineWidth = 4; for (const x of [80, 120, 160]) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x + (x - 120) * 0.15, 294); g.stroke(); }
    });
  }
  function carFront(v) {
    return bake(240, 300, (g) => {
      rr(g, 20, 30, 200, 30, 12); fs(g, v ? CORAL : RED, 6);
      rr(g, 30, 50, 180, 210, 12); fs(g, v ? "#f6d27e" : TEAL, 7);
      rr(g, 90, 110, 60, 140, [10, 10, 0, 0]); fs(g, "#a8dcf0", 5);
      rr(g, 44, 84, 34, 40, 6); fs(g, "#a8dcf0", 4); rr(g, 162, 84, 34, 40, 6); fs(g, "#a8dcf0", 4);
      for (const x of [56, 184]) { circ(g, x, 280, 18); fs(g, "#5b4b4f", 5); }
    });
  }
  function eagle(g) {   // a tiny soaring eagle, wings wide (only ever drawn small, far up)
    g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-30, -12, -62, -4); g.quadraticCurveTo(-40, 4, -8, 8); g.closePath(); fs(g, "#7a5a48", 4);
    g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(30, -12, 62, -4); g.quadraticCurveTo(40, 4, 8, 8); g.closePath(); fs(g, "#7a5a48", 4);
    g.beginPath(); g.moveTo(-8, 8); g.lineTo(0, 24); g.lineTo(8, 8); g.closePath(); fs(g, "#fffaf3", 3.5);
    ell(g, 0, 2, 9, 12); fs(g, "#7a5a48", 4); circ(g, 0, -10, 7); fs(g, "#fffaf3", 3.5);
  }

  // ---------- the far view: a crisp sky over three rows of mountains (soft far, bold near) ----------
  let sky = null, now = 0;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#3fa6ee"); gr.addColorStop(0.55, "#8fd0f4"); gr.addColorStop(0.85, "#d9f1fb"); gr.addColorStop(1, "#eef8f4");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // jagged peaks (they wrap, so the tiles join)
    const peaks = (list) => (x) => {
      let best = 0;
      for (const [c, half, ht] of list) {
        const d = Math.abs(mod(x - c * w + w / 2, w) - w / 2) / (half * w);
        if (d < 1) best = Math.max(best, ht * (1 - d) * (1 - d * 0.25));
      }
      return best;
    };
    const layer = (top, fill, line, extra) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    const farP = peaks([[0.06, 0.09, 0.62], [0.17, 0.07, 0.48], [0.3, 0.1, 0.78], [0.42, 0.06, 0.5], [0.55, 0.09, 0.66], [0.68, 0.07, 0.56], [0.8, 0.1, 0.72], [0.93, 0.06, 0.5]]);
    const farTop = (x) => h * 0.86 - farP(x) * h * 0.95;
    const far = layer(farTop, "#bccbe8", "rgba(122,78,50,.3)", (c) => {
      // snow caps: everything above a wavy snow line
      c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 8) c.lineTo(x, Math.max(farTop(x) + h * 0.12, h * (0.4 + 0.04 * Math.sin(x * 0.03)))); c.lineTo(w, 0); c.closePath(); c.fillStyle = "#f8fbff"; c.fill();
      for (let x = 0; x < w; x += 23) { c.beginPath(); c.moveTo(x, farTop(x) + 4); c.lineTo(x + 6, h); c.strokeStyle = "rgba(120,140,190,.16)"; c.lineWidth = 3; c.stroke(); }
    });
    const midP = peaks([[0.12, 0.12, 0.44], [0.33, 0.1, 0.36], [0.5, 0.13, 0.5], [0.72, 0.11, 0.4], [0.9, 0.09, 0.46]]);
    const midTop = (x) => h * 0.92 - midP(x) * h * 0.85 + Math.sin(x * 0.05) * h * 0.01;
    const mid = layer(midTop, "#6fb59a", "rgba(122,78,50,.55)", (c) => {
      c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 8) c.lineTo(x, Math.max(midTop(x) + h * 0.07, h * 0.52)); c.lineTo(w, 0); c.closePath(); c.fillStyle = "#eef6fb"; c.fill();
      for (let x = 10; x < w; x += 17) { const y = Math.max(midTop(x) + h * 0.1, h * 0.6) + (x % 3) * 4; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x - 5, y + 4); c.lineTo(x + 5, y + 4); c.closePath(); c.fillStyle = "#5ea488"; c.fill(); }
    });
    const nearTop = (x) => h * 0.9 + Math.sin(x / w * Math.PI * 6 + 1) * h * 0.03;
    const near = layer(nearTop, "#4f9a6a", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.strokeStyle = O; nc.lineWidth = 1.6;
    seed = 17; let nearMin = h;
    for (let x = 6; x < w - 6; x += 9 + rnd() * 16) {   // a dense line of little pines
      const y = nearTop(x) + 3, r = h * (0.05 + rnd() * 0.05);
      nearMin = Math.min(nearMin, y - r * 2.2);
      nc.beginPath(); nc.moveTo(x, y - r * 2.1); nc.lineTo(x - r * 0.62, y); nc.lineTo(x + r * 0.62, y); nc.closePath(); nc.fillStyle = rnd() < 0.5 ? PINE : PINED; nc.fill(); nc.stroke();
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(230,246,250,0)"); gr.addColorStop(0.35, "rgba(230,246,250,.45)"); gr.addColorStop(1, "rgba(230,246,250,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), h), crop(mid, span(midTop, -1), h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, skyRows: horizon - h + 2 + span(farTop, 1) + 24, peakY: span(farTop, -1),
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.16, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  let TR = null;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    if (inTun && !exitSeen) { g.fillStyle = "#2a2028"; g.fillRect(-20, -20, W + 40, H + 40); return; }   // deep in the tunnel: the rock hides the sky
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const sr = H * 0.2, sunX = mod(W * 0.25 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.3 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 3; i++) {   // high clouds
      const cl = sky.clouds[i % 2], cw = cl.w, x = mod(i * W * 0.61 + 40 - skyX * 0.05 + t * 3, W + cw * 2) - cw;
      g.globalAlpha = 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.06 + i * 0.09), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    const hy = horizon - sky.h + 2;
    [0.1, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
      if (li === 0) for (let i = 0; i < 3; i++) {   // clouds drifting round the peaks, in front of the far range
        const cl = sky.clouds[2 + (i % 2)], cw = cl.w, x = mod(i * W * 0.47 + 120 - skyX * 0.12 + t * (5 + i * 2), W + cw * 2) - cw;
        g.globalAlpha = 0.78; g.drawImage(cl.img, px(x, DPR), px(hy + sky.peakY + sky.h * (0.05 + i * 0.07) - cl.img.height / DPR * 0.5, DPR), cl.img.width / DPR, cl.img.height / DPR); g.globalAlpha = 1;
      }
    });
    g.fillStyle = GRASS[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const GRASS = ["#8fd26a", "#84c862"], FOREST = ["#79bd62", "#70b35a"], VALLEY = ["#8cc9b2", "#84c2ab"], SCREE = ["#c2c0c4", "#b8b6bc"],
    SNOWG = ["#eaf3fb", "#dfeaf6"], ROAD = ["#d4cdc6", "#cbc4bd"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#6cb35a", PAINT = "#fffaf3",
    PLANK = ["#dcaa70", "#d19e64"], BEAM = "#a9784e", CREEK = ["#5ccfd8", "#50c4cf"], SHORE = ["#d9d2c4", "#cfc7b8"], WATER = ["#43cbd0", "#3cc2c9"],
    BALLAST = ["#b4aaa6", "#aaa09c"], TIE = "#8a6a52", STEEL = "#7d8290";
  // the tunnel's colours, worked out once: [lamp phase 0..23][distance step 0..7]. (Jaime: the old 6-piece light pools
  // and bright/dark ring bands strobed at speed: now a lamp every 24 pieces and a soft, low-contrast swell of warm light
  // under each, so nothing flashes; under 3 lamps a second even at full boost)
  const T_WALL = [74, 60, 70], T_LIT = [170, 116, 86], T_FAR = [38, 31, 40], T_DAY = [196, 210, 214], T_ROAD = [104, 92, 96], T_ROADL = [214, 168, 120];
  const NL = 24, POOL = Array.from({ length: NL }, (_, p) => 0.44 + 0.16 * (0.5 + 0.5 * Math.cos(p / NL * Math.PI * 2)));
  const tunRoad = [], tunFloor = [], tunKerb = [];
  for (let p = 0; p < NL; p++) {
    tunRoad.push([]); tunFloor.push([]); tunKerb.push([]);
    for (let d = 0; d < 8; d++) {
      const f = d / 7 * 0.85, lit = POOL[p];
      tunRoad[p].push(rgb(mix(mix(T_ROAD, T_ROADL, lit), T_FAR, f)));
      tunFloor[p].push(rgb(mix(mix([70, 58, 62], [150, 108, 80], lit), T_FAR, f)));
      tunKerb[p].push(rgb(mix(mix([150, 144, 150], [236, 200, 150], lit), T_FAR, f)));
    }
  }
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);   // the game's camera depth (fov 100)
  const distStep = (scale) => clamp(Math.floor((CAMD / Math.max(1e-6, scale) - 1500) / 4200), 0, 7);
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
  function rails(g, s, x1, y1, w1, x2, y2, w2, r, dark) {   // the railway: gravel, sleepers, two steel rails
    const i = s.i;
    band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.42, r + 0.42, dark ? dark[0] : BALLAST[Math.floor(i / 4) % 2]);
    if (i % 2 === 0) band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.34, r + 0.34, dark ? dark[1] : TIE);
    band(g, x1, y1, w1, x2, y2, w2, 1, r - 0.2, r - 0.16, dark ? dark[2] : STEEL);
    band(g, x1, y1, w1, x2, y2, w2, 1, r + 0.16, r + 0.2, dark ? dark[2] : STEEL);
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    if (z === "tunnel") {   // the tunnel floor: light pools under every lamp, darker into the distance
      const p = s.lamp || 0, d = distStep(p1.scale);
      g.fillStyle = tunFloor[p][d]; g.fillRect(0, y2, W, y1 - y2);
      if (s.rail) rails(g, s, x1, y1, w1, x2, y2, w2, s.rail, [tunFloor[(p + NL / 2) % NL][d], tunFloor[p][Math.min(7, d + 2)], tunKerb[p][d]]);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.16, tunKerb[p][d]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, tunRoad[p][d]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, tunKerb[p][d]);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, tunKerb[p][d]);
      return;
    }
    if (s.deck) {   // the creek bridge: water rushing under the planks
      g.fillStyle = CREEK[Math.floor(i / 3 + now * 3) % 2]; g.fillRect(0, y2, W, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.6, 2.4, "rgba(255,255,255,.3)");
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.08, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.08, 1.08 + Math.max(0.6 / Math.max(1, w1), 0.014), O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      return;
    }
    const k5 = Math.floor(i / 5) % 2;
    const base = z === "village" ? GRASS : z === "ridge" ? SNOWG : z === "cliff" ? SCREE : FOREST;
    g.fillStyle = base[k5]; g.fillRect(0, y2, W, y1 - y2);
    if ((z === "cliff" || z === "ridge") && s.hill) {   // the drop side: the valley far below
      const far = s.hill > 0 ? (x1 + 20) / Math.max(1, w1) + 2 : (W - x1 + 20) / Math.max(1, w1) + 2;
      band(g, x1, y1, w1, x2, y2, w2, -s.hill, 1.75, Math.max(2, far + 4), VALLEY[k5]);
      band(g, x1, y1, w1, x2, y2, w2, -s.hill, 1.18, 1.75, z === "ridge" ? SNOWG[1 - k5] : SCREE[1 - k5]);
      band(g, x1, y1, w1, x2, y2, w2, -s.hill, 1.75, 1.75 + Math.max(0.9 / Math.max(1, w1), 0.02), SOFT);   // the edge of the drop
    } else if (z === "village") pair(g, x1, y1, w1, x2, y2, w2, 1.18, 2.4, FOREST[k5]);
    if (s.lake < 30) {   // the glacier lake on the left: a pebble shore, then turquoise water with rolling ripples
      const far = (x1 + 20) / Math.max(1, w1) + 2, L = s.lake;
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.18, L + 0.05, SHORE[Math.floor(i / 6) % 2]);
      if (L < far) {
        band(g, x1, y1, w1, x2, y2, w2, -1, L, Math.max(L + 0.1, far + 4), WATER[Math.floor(i / 4 + now * 1.6) % 2]);
        const lap = 0.08 + 0.06 * Math.sin(i * 0.35 + now * 2.2);
        band(g, x1, y1, w1, x2, y2, w2, -1, L - lap * 0.5, L + lap, "#e6fbf8");
        if (i % 4 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, L + 1.2 + (i % 3) * 0.8, L + 1.5 + (i % 3) * 0.8, "rgba(255,255,255,.35)");
      }
    }
    if (s.rail) rails(g, s, x1, y1, w1, x2, y2, w2, s.rail);
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "ridge" ? SNOWS : VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }

  // ---------- the tunnel's rings (drawn from the sprite pass, far to near) ----------
  const TW = 2.7, SH = 2000, CROWN = 3500, NA = 9;   // half-width (road half-widths), shoulder and crown heights (world)
  const bufA = new Float32Array((NA + 3) * 2), bufB = new Float32Array((NA + 3) * 2);
  let farBuf = bufA, nearBuf = bufB, have = false, exitSeen = true, ringT = -1, exitArch = null, LAMPIMG = null, GLOW = null, BLOOM = null, VIGN = null, PLAQUE = null;
  // the arch's outline from the left foot, up and over, to the right foot, into buf; returns its sizes
  function arch(buf, cx, sy, w1, vk) {
    const hw = TW * w1, sh = SH * vk, cr = (CROWN - SH) * vk;
    let n = 0; buf[n++] = cx - hw; buf[n++] = sy; buf[n++] = cx - hw; buf[n++] = sy - sh;
    for (let k = 1; k < NA; k++) { const a = Math.PI + Math.PI * k / NA; buf[n++] = cx + Math.cos(a) * hw; buf[n++] = sy - sh + Math.sin(a) * cr; }
    buf[n++] = cx + hw; buf[n++] = sy - sh; buf[n++] = cx + hw; buf[n++] = sy;
    return { hw, sh, cr };
  }
  const PTS = NA + 3;
  function archPath(g, buf, rev, sub) {   // sub: start a new sub-path (a hole) rather than carry on the current one
    if (!rev) { g.moveTo(buf[0], buf[1]); for (let k = 1; k < PTS; k++) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
    else { const L = PTS - 1; if (sub) g.moveTo(buf[L * 2], buf[L * 2 + 1]); for (let k = L; k >= 0; k--) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
  }
  function ringColour(sp, scale) {
    const lit = sp.lamp ? 0.66 : 0.46 + 0.14 * (0.5 + 0.5 * Math.cos((sp.ph || 0) / NL * Math.PI * 2));   // a soft swell, no bands
    const f = clamp((CAMD / Math.max(1e-6, scale) - 1500) / 34000, 0, 1) * 0.85;
    let c = mix(mix(T_WALL, T_LIT, lit * 0.68), T_FAR, f);
    if (sp.toExit < 14) c = mix(c, T_DAY, (1 - sp.toExit / 14) * 0.75);
    return rgb(c);
  }
  // a ring: the band of rock wall between this cross-section and the one just beyond it
  function ring(g, sp, sx, sy, ww, clip, t, DPR, portal) {
    if (t !== ringT) { ringT = t; have = false; exitSeen = !!exitArch; exitArch = null; }
    if (!sp.lamp && !sp.exit && !portal && ww < 40) return;   // far off, only every third ring: fewer, still seamless bands
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
    const w1 = ww, vk = w1 / (1300 * cw / 2) * (chh - hz);   // ww is the road's half-width here (WORLD_W 1300)
    const sz = arch(nearBuf, sx, sy, w1, vk);
    const scale = w1 / (1300 * cw / 2);
    if (sp.exit) exitArch = { x: sx, y: sy - sz.sh * 0.7, r: sz.hw * 1.3 };
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    if (have && sy - sz.sh - sz.cr < chh + 50) {
      g.beginPath(); archPath(g, nearBuf, false); archPath(g, farBuf, true); g.closePath();
      g.fillStyle = ringColour(sp, scale); g.fill();
      if (sp.lamp && w1 > 1.2) {   // a stone rib and a pair of warm lamps
        g.beginPath(); archPath(g, nearBuf, false); g.strokeStyle = "rgba(60,36,40,.45)"; g.lineWidth = Math.max(1, w1 * 0.04); g.stroke();   // a soft rib, not a hard stripe
        const ls = sz.hw * 0.3;
        for (const a of [Math.PI + 0.62, Math.PI * 2 - 0.62]) {
          const lx = sx + Math.cos(a) * sz.hw * 0.97, ly = sy - sz.sh + Math.sin(a) * sz.cr * 0.97;
          if (lx + ls < 0 || lx - ls > cw || ly + ls < 0 || ly - ls > chh) continue;   // off the screen: skip it
          g.globalAlpha = 0.38; g.drawImage(GLOW, lx - ls, ly - ls * 0.8, ls * 2, ls * 2); g.globalAlpha = 1;
          if (ls < 1.5) continue;
          if (ls > 2) g.drawImage(LAMPIMG, lx - ls * 0.3, ly - ls * 0.14, ls * 0.6, ls * 0.34);
        }
      }
    }
    if (portal) drawPortal(g, sx, sy, sz, w1, cw);
    if (clipIt) g.restore();
    const tmp = farBuf; farBuf = nearBuf; nearBuf = tmp; have = true;
  }
  // the tunnel mouth: a stone arch in a big grey mountain face, with snow and pines on it and a name plaque
  function drawPortal(g, sx, sy, sz, w1, cw) {
    const hw = sz.hw, top = sz.sh + sz.cr, L = Math.max(1, w1 * 0.06);
    // the great peak the tunnel goes through, towering over the mouth (kept out of the mouth itself); it rises out of the
    // haze as you climb the ridge
    const z = CAMD / Math.max(1e-6, w1 / (1300 * cw / 2)), pa = clamp((41000 - z) / 9000, 0, 1);
    if (PEAKIMG && pa > 0.01) {
      const pw = hw * 7.5, ph = pw * 900 / 1200;
      g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, sy + 22); archPath(g, nearBuf, true, true); g.closePath(); g.clip("evenodd");
      g.globalAlpha = pa; g.drawImage(A.pick(PEAKIMG, pw * DPRn), sx - pw * 0.47, sy - ph * 0.97, pw, ph); g.restore();
    }
    g.beginPath();
    g.moveTo(sx - hw * 4.2, sy + 2); g.lineTo(sx - hw * 3.4, sy - top * 0.9); g.lineTo(sx - hw * 2.6, sy - top * 1.25); g.lineTo(sx - hw * 1.8, sy - top * 1.15);
    g.lineTo(sx - hw * 0.9, sy - top * 1.9); g.lineTo(sx + hw * 0.3, sy - top * 1.6); g.lineTo(sx + hw * 1.4, sy - top * 2.25); g.lineTo(sx + hw * 2.5, sy - top * 1.4);
    g.lineTo(sx + hw * 3.3, sy - top * 1.5); g.lineTo(sx + hw * 4.3, sy + 2); g.closePath();
    const outer = new Float32Array(nearBuf.length);
    archPath(g, nearBuf, true, true); g.closePath();
    g.fillStyle = "#9ea3b2"; g.fill("evenodd"); g.strokeStyle = O; g.lineWidth = L; g.stroke();
    g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = Math.max(1, hw * 0.06); g.beginPath();   // light streaks down the rock
    for (const [dx, y0, y1] of [[-3.1, 0.95, 0.2], [-2.2, 1.1, 0.3], [-1.3, 1.5, 1.05], [1.0, 1.8, 1.05], [1.9, 1.75, 0.3], [2.9, 1.35, 0.25]]) { g.moveTo(sx + dx * hw, sy - top * y0); g.lineTo(sx + (dx + 0.12) * hw, sy - top * y1); }
    g.stroke(); g.strokeStyle = O; g.lineWidth = L;
    // snow on the peaks of the face
    g.beginPath(); g.moveTo(sx - hw * 1.45, sy - top * 1.55); g.lineTo(sx - hw * 0.9, sy - top * 1.9); g.lineTo(sx - hw * 0.4, sy - top * 1.72); g.lineTo(sx - hw * 0.7, sy - top * 1.62); g.lineTo(sx - hw * 1.0, sy - top * 1.7); g.closePath();
    g.moveTo(sx + hw * 0.85, sy - top * 1.93); g.lineTo(sx + hw * 1.4, sy - top * 2.25); g.lineTo(sx + hw * 2.0, sy - top * 1.82); g.lineTo(sx + hw * 1.6, sy - top * 1.88); g.lineTo(sx + hw * 1.3, sy - top * 1.78); g.closePath();
    g.fillStyle = SNOW; g.fill(); g.stroke();
    // pines on the face
    if (PINEIMG) for (const [dx, dy, s] of [[-2.9, 0.9, 0.8], [-2.3, 1.08, 0.7], [-1.5, 0.3, 0.7], [1.5, 0.35, 0.75], [2.4, 1.25, 0.8], [3.0, 1.2, 0.7], [-3.6, 0.15, 0.9], [3.7, 0.12, 0.9]]) {
      const pw = hw * 0.5 * s, ph = pw * PINEIMG[0].height / PINEIMG[0].width, im = A.pick(PINEIMG, pw * DPRn);
      g.drawImage(im, sx + dx * hw - pw / 2, sy - top * dy - ph, pw, ph);
    }
    // the stone arch round the mouth
    arch(outer, sx, sy, w1 * 1.12, sz.cr / (CROWN - SH) * 1.06);
    g.beginPath(); archPath(g, outer, false); archPath(g, nearBuf, true); g.closePath(); g.fillStyle = "#dccfb8"; g.fill(); g.lineWidth = L; g.stroke();
    for (let k = 1; k < NA; k += 1) { g.beginPath(); g.moveTo(nearBuf[(k + 1) * 2], nearBuf[(k + 1) * 2 + 1]); g.lineTo(outer[(k + 1) * 2], outer[(k + 1) * 2 + 1]); g.lineWidth = L * 0.6; g.stroke(); }
    // the plaque
    const pw = hw * 0.9, ph = pw * 0.26;
    if (pw > 8) g.drawImage(A.pick(PLAQUE, pw * DPRn), sx - pw / 2, sy - top * 1.12 - ph, pw, ph);
    // the tunnel clock over the plaque: a stone housing with a gold roof, its hands telling the real time
    const R = hw * 0.27, cy = sy - top * 1.12 - ph - R * 1.3;
    if (R > 2.5) {
      const lw = Math.max(0.8, R * 0.1);
      g.lineWidth = lw; g.strokeStyle = O;
      g.beginPath(); g.moveTo(sx - R * 1.45, cy - R * 0.9); g.lineTo(sx, cy - R * 2.1); g.lineTo(sx + R * 1.45, cy - R * 0.9); g.closePath(); g.fillStyle = GOLDC; g.fill(); g.stroke();
      A.rr(g, sx - R * 1.3, cy - R * 1.05, R * 2.6, R * 2.3, R * 0.25); g.fillStyle = "#dccfb8"; g.fill(); g.stroke();
      circ(g, sx, cy, R); g.fillStyle = CREAM; g.fill(); g.lineWidth = lw * 2.2; g.strokeStyle = GOLDC; g.stroke(); g.lineWidth = lw; g.strokeStyle = O; g.stroke();
      if (R > 5) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = R * (k % 3 ? 0.8 : 0.7); g.beginPath(); g.moveTo(sx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(sx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88); g.stroke(); }
      const d = new Date(), mi = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + mi / 60;
      for (const [a, l, w] of [[hr / 12, 0.5, 1.6], [mi / 60, 0.75, 1.1]]) { const an = a * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(sx, cy); g.lineTo(sx + Math.cos(an) * R * l, cy + Math.sin(an) * R * l); g.lineWidth = lw * w; g.stroke(); }
      circ(g, sx, cy, R * 0.1); g.fillStyle = GOLDC; g.fill();
      // (round 2 tail, Jaime: the lanterns that hung either side of the mouth floated off the mountain face: gone)
    }
  }
  let PINEIMG = null, PEAKIMG = null, DPRn = 1;
  const GOLDC = "#ffc145";

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  let PUFF = null;
  function smoke(g, x, y, s, t, ph) {   // chimney smoke: three puffs rising and fading
    for (let i = 0; i < 3; i++) {
      const a = mod(t * 0.45 + i / 3 + ph, 1), r = s * (0.5 + a * 1.1);
      g.globalAlpha = 0.75 * (1 - a); g.drawImage(PUFF, x - r + a * s * 1.2, y - a * s * 4 - r, r * 2, r * 1.75);
    }
    g.globalAlpha = 1;
  }
  // ART ROUND 2: the guard rail over the drop is a low, light post-and-cable rail now (Jaime: the wooden one was too
  // heavy and BLOCKED the lake): slim log posts with a red reflector, two steel cables sagging from post to post (drawn
  // live, far to near, like the treetop rope rails), and a gap every few posts, so the view down the valley stays open
  let gT = -1; const gPrev = { "-1": null, "1": null };
  function cableRail(g, sp, sx, sy, ww, clip, t) {
    if (t !== gT) { gT = t; gPrev["-1"] = gPrev["1"] = null; }
    const side = sp.x < 0 ? -1 : 1, cw = g.canvas.width / DPRn, ch = g.canvas.height / DPRn, vy = ww * (ch - Math.round(ch * 0.42)) / (650 * cw);
    const hp = 240 * vy, pw = Math.max(1, 56 * ww / 1300), top = sy - hp, P = gPrev[side];
    gPrev[side] = { x: sx, top, mid: sy - hp * 0.5, n: sp.n, gap: sp.gap, ww };
    if (ww < 1.5 || sx < -cw * 0.5 || sx > cw * 1.5) return;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    if (P && P.n === sp.n + 1 && !P.gap) {   // the cables back to the farther post
      const lw = Math.min(cw * 0.005, Math.max(0.7, (ww + P.ww) / 2 * 0.012));   // (capped: no gigantic cables by the camera)
      for (const [a, b] of [[P.top, top], [P.mid, sy - hp * 0.5]]) {
        g.beginPath(); g.moveTo(P.x, a); g.quadraticCurveTo((P.x + sx) / 2, (a + b) / 2 + Math.abs(b - a) * 0.12 + hp * 0.06, sx, b);
        g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); g.strokeStyle = "#dfe4ec"; g.lineWidth = lw; g.stroke();
      }
    }
    rr(g, sx - pw / 2, top, pw, hp, pw * 0.3); g.fillStyle = LOG; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(0.7, pw * 0.16); g.stroke();
    if (pw > 2.5) { rr(g, sx - pw * 0.25, top + hp * 0.14, pw * 0.5, hp * 0.12, pw * 0.1); g.fillStyle = RED; g.fill(); }
    if (clipIt) g.restore();
  }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  // (r3-d2, Jaime: "the mountain wall, it's all a bunch of like flat images kind of lined up together") the cliff
  // beside the road as ONE continuous rock face (SCENE.kit.wall): its crags rise and fall point to point (a spire now
  // and then, snow on the high ones), tilted rock layers with lit and shaded edges, buttresses with a shaded facet,
  // grassy ledges; the overhang (cwall3) stays its picture, leaning out over the road from the face.
  const mh = (n) => { const x = Math.sin(n * 57.31 + 7.7) * 43758.5453; return x - Math.floor(x); };
  const ROCKW = { kinds: ["cwall0", "cwall1", "cwall2"], W: 1500, h: 2500, d: 300, style: "rock", gap: 4, every: 0, inset: 650,
    face: WALLC[0][0], top: WALLC[0][1],
    hf: (sp) => { const n = sp._seg, sp1 = n % 23 < 3 ? 0.3 - Math.abs(n % 23 - 1) * 0.12 : 0; return 0.78 + 0.3 * mh(n) + 0.12 * Math.sin(n * 0.21) + sp1; },
    crown(g, st, sp, P, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // the crags' edge, and snow on the high ones
      const f1 = st.hf(sp), f2 = st.hf(sp._nx || sp);
      if (f1 > 1.02 && f2 > 1.02 && h1 > 4) { const s1 = Math.min(h1, 140 * u1), s2 = Math.min(h2, 140 * u2);
        g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.lineTo(x2, y2 - h2 + s2 * (0.7 + 0.5 * mh(sp._seg + 3))); g.lineTo(x1, y1 - h1 + s1 * (0.7 + 0.5 * mh(sp._seg + 2))); g.closePath(); g.fillStyle = "#fbfdff"; g.fill(); }
      g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();   // the crest's outline
    },
    tex(g, st, sp, P, u1, u2, h1, face, dark, h2) {
      // everything is a function of the distance along the road (n + t), so the face runs on unbroken piece to piece:
      // rock layers with jagged edges that wander up and down, bulges in light and shade, cracks, grassy ledges
      const c = WALLC[0], n = sp._seg, big = h1 > 40, lw = Math.max(0.8, 4 * u1), L = 520, H = st.h * 1.45;
      const by = (k, t) => { const x = n + t; return k * L + 120 * Math.sin(x * 0.09 + k * 1.9) + 60 * Math.sin(x * 0.31 + k) + (t === 0.5 ? (mh(n * 7 + k) - 0.5) * 70 : 0); };
      const edge = (k) => [P(-0.02, by(k, 0)), P(0.5, by(k, 0.5)), P(1.02, by(k, 1))];
      const COLS = [c[1], c[0], c[3], WALLC[2][1], "#9f9083", c[0]];
      for (let k = 0; k * L < H + L; k++) {
        const e0 = edge(k), e1 = edge(k + 1);
        g.beginPath(); g.moveTo(e0[0][0], e0[0][1]); g.lineTo(e0[1][0], e0[1][1]); g.lineTo(e0[2][0], e0[2][1]); g.lineTo(e1[2][0], e1[2][1]); g.lineTo(e1[1][0], e1[1][1]); g.lineTo(e1[0][0], e1[0][1]); g.closePath();
        g.fillStyle = COLS[k % COLS.length]; g.fill(); g.strokeStyle = COLS[k % COLS.length]; g.lineWidth = 1; g.stroke();
        if (big && k > 0) { g.beginPath(); g.moveTo(e0[0][0], e0[0][1]); g.lineTo(e0[1][0], e0[1][1]); g.lineTo(e0[2][0], e0[2][1]); g.strokeStyle = c[2]; g.lineWidth = lw * 1.4; g.stroke();
          g.beginPath(); g.moveTo(e0[0][0], e0[0][1] - lw * 1.5); g.lineTo(e0[1][0], e0[1][1] - lw * 1.5); g.lineTo(e0[2][0], e0[2][1] - lw * 1.5); g.strokeStyle = "rgba(255,255,255,.28)"; g.stroke(); }
      }
      // light and shade across the face: the rock bulging out (lit) and folding back (shaded), smoothly along the road
      const sh = (x) => 0.16 * Math.sin(x * 0.23) + 0.1 * Math.sin(x * 0.57 + 1);
      const a0 = sh(n - 0.03), a1 = sh(n + 1.03), A0 = P(-0.03, 0), A1 = P(1.03, 0), gr = g.createLinearGradient(A0[0], 0, A1[0] + 0.01, 0);
      const col = (v) => v > 0 ? "rgba(60,45,70," + v.toFixed(3) + ")" : "rgba(255,250,240," + (-v * 0.8).toFixed(3) + ")";
      gr.addColorStop(0, col(a0)); gr.addColorStop(1, col(a1));
      const T0 = P(-0.03, H), T1 = P(1.03, H); g.beginPath(); g.moveTo(A0[0], A0[1]); g.lineTo(A1[0], A1[1]); g.lineTo(T1[0], T1[1]); g.lineTo(T0[0], T0[1]); g.closePath(); g.fillStyle = gr; g.fill();
      if (big && mh(n * 13) < 0.28) {   // a crack
        const t = 0.2 + 0.6 * mh(n * 5), h0 = 300 + mh(n * 3) * 1200, p = P(t, h0), q = P(t + 0.12, h0 - 200), r = P(t + 0.04, h0 - 420);
        g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.strokeStyle = c[2]; g.lineWidth = lw; g.stroke();
      }
      if (big && n % 7 < 2) {   // a grassy ledge along a layer edge, over two pieces
        const k = 1 + (Math.floor(n / 7) % 2), e = edge(k), hg = 70 * u1;
        g.beginPath(); g.moveTo(e[0][0], e[0][1]); g.lineTo(e[1][0], e[1][1]); g.lineTo(e[2][0], e[2][1]); g.lineTo(e[2][0], e[2][1] - hg); g.lineTo(e[1][0], e[1][1] - hg * 1.3); g.lineTo(e[0][0], e[0][1] - hg); g.closePath(); g.fillStyle = "#86c46a"; g.fill();
        g.beginPath(); g.moveTo(e[0][0], e[0][1] - hg); g.lineTo(e[1][0], e[1][1] - hg * 1.3); g.lineTo(e[2][0], e[2][1] - hg); g.strokeStyle = "#a6dc8a"; g.lineWidth = lw; g.stroke();
      }
      if (big) { const a = P(0, 0), b = P(1, 0), c2 = P(1, 120 + 40 * Math.sin(n + 1)), d = P(0, 120 + 40 * Math.sin(n)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = "#86c46a"; g.fill(); }   // grass at its foot
    } };
  const FENCES = { mrail: { kinds: ["mrail"], W: 1150, h: 368, pw: 92, post: LOGD, cap: "round", capC: WOODL, every: 3, rails: [[300, 28, "#e7c48a", 150]] } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "guard") { cableRail(g, sp, sx, sy, ww, clip, t); return true; }
    if (k === "tun") { ring(g, sp, sx, sy, ww, clip, t, DPR, false); return true; }
    if (k === "portal") { ring(g, sp, sx, sy, ww, clip, t, DPR, true); return true; }
    if (k === "mbunt0" || k === "mbunt1") { draw(SP[k + "_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "falls") {
      draw(SP["falls_" + mod(Math.floor(t * 9 + sp.ph), 3)], sx, sy, ww, clip);
      const h = ww * 760 / 560, u = ww / 560;
      if (sy - 120 * u < clip && ww > 20) for (let i = 0; i < 4; i++) {   // spray at the foot
        const a = mod(t * 0.8 + i * 0.25 + sp.ph, 1), r = (40 + a * 90) * u;
        g.globalAlpha = 0.7 * (1 - a); g.drawImage(PUFF, sx + (i - 1.5) * 70 * u - r, sy - h * 0.12 - a * 120 * u - r, r * 2, r * 1.75);
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "cabin0" || k === "cabin1") {
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 460 / 520, u = ww / 520, cx = sx + ((k === "cabin1" ? 360 : 150) - 260) * u, cy = sy - h + 40 * u;
      if (cy < clip && ww > 16) smoke(g, cx, cy, 34 * u, t, sp.x);
      return true;
    }
    if ((k === "cwall0" || k === "cwall1" || k === "cwall2") && SCENE.kit.wall(g, sp, sx, sy, ww, clip, ROCKW) !== false) return true;
    if (k[0] === "c" && k.startsWith("cwall")) {   // the mountain wall; the overhang leans out over the road on either side
      const cw = g.canvas.width / DPR;
      if (sx - ww > cw || sx + ww < 0) return true;
      if (k !== "cwall3" && sp.x < 0) { draw(SP[k], sx, sy, ww, clip); return true; }
      g.save(); g.translate(sx, 0); if (sp.x > 0) g.scale(-1, 1);
      draw(SP[k], k === "cwall3" ? ww * (450 - 260) / 900 : 0, sy, ww, clip); g.restore();
      return true;
    }
    if (k === "mpeak0" || k === "mpeak1" || k === "mpeak2" || k === "bigpeak" || k === "glacier") {   // the great peaks: they rise out of the haze
      if (k === "bigpeak" && inTun) return true;
      const cw = g.canvas.width / DPR, z = CAMD * (cw / 2) * BIGW[k] / Math.max(1e-6, ww), a = clamp((41000 - z) / 9000, 0, 1);
      if (a <= 0.01 || sx - ww / 2 > cw || sx + ww / 2 < 0) return true;
      const m = SP[k === "bigpeak" ? "mpeak0" : k];
      g.globalAlpha = a;
      if (k === "glacier" && clip > sy - 1) {   // its reflection in the lake, soft and squashed
        const im = A.pick(m, ww * DPR), h = ww * m[0].height / m[0].width;
        g.save(); g.globalAlpha = a * 0.22; g.translate(sx, sy); g.scale(1, -0.32); g.drawImage(im, -ww / 2, -h, ww, h); g.restore(); g.globalAlpha = a;
      }
      draw(m, sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "deep") {   // a pine far down the drop: only its top pokes up past the edge of the road
      const cw = g.canvas.width / DPR, ch = g.canvas.height / DPR, dy = sp.d * ww / (900 * cw / 2) * ch * 0.58;
      draw(SP["pine" + sp.v], sx, sy + dy, ww, clip);
      return true;
    }
    if (k === "gondola") {   // the lift: cabins riding up one cable and down the other, the summit pennant flapping
      draw(SP.gondola, sx, sy, ww, clip);
      const s = ww / 1400, X = (bx) => sx + (bx - 700) * s, Y = (by) => sy - (1000 - by) * s;
      if (ww < 40 || Y(LIFT.y1) > clip) return true;
      const fl = SP["liftflag" + mod(Math.floor(t * 7), 3)], fw = 90 * s;
      g.drawImage(A.pick(fl, fw * DPR), X(1187), Y(30), fw, 50 * s);
      const cw = 90 * s, chh = 120 * s;
      for (let j = 0; j < 6; j++) {
        const up = j < 3, f = mod(t * 0.035 * (up ? 1 : -1) + (j % 3) / 3, 1), bx = lerp(LIFT.x0, LIFT.x1, f), by = lerp(LIFT.y0, LIFT.y1, f) + (up ? 0 : 26);
        if (f < 0.04 || f > 0.96) continue;
        const cy = Y(by); if (cy > clip) continue;
        const im = A.pick(SP["liftcab" + (j % 3)], cw * DPR);
        g.save(); g.translate(X(bx), cy); g.rotate(Math.sin(t * 1.6 + j) * 0.05); g.drawImage(im, -cw / 2, -2 * s, cw, chh); g.restore();
      }
      return true;
    }
    if (k === "lodge") {
      draw(SP.lodge, sx, sy, ww, clip);
      const h = ww * 600 / 760, u = ww / 760;
      if (sy - h < clip && ww > 16) smoke(g, sx + (595 - 380) * u, sy - h + 60 * u, 40 * u, t, 0.3);
      return true;
    }
    return false;
  }
  // the train on the railway: o.part 0 is the engine (smoke and its headlight), then the carriages
  function obstacle(g, o, sx, sy, s, clip, DPR, SP) {
    if (o.gone || o.kind !== "train") return;
    const w = 1100 * s, h = w * 300 / 240;
    if (sy - h > clip + 2 || w < 2) return;
    const m = o.part === 0 ? SP.tengine : SP["tcar" + (o.part % 2)];
    let vis = h; if (sy > clip) vis = h - (sy - clip);
    if (vis <= 0) return;
    const im = A.pick(m, w * DPR);
    g.drawImage(im, 0, 0, im.width, im.height * vis / h, sx - w / 2, sy - h, w, vis);
    if (o.part === 0) {
      const u = w / 240;
      if (inTun) { const r = 90 * u; g.globalAlpha = 0.6; g.drawImage(GLOW, sx - r, sy - h + 116 * u - r, r * 2, r * 2); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) {   // puffs from the stack
        const a = mod(now * 1.8 + i / 3, 1), r = (14 + a * 30) * u;
        g.globalAlpha = 0.8 * (1 - a); g.drawImage(PUFF, sx - r, sy - h - a * 60 * u - r, r * 2, r * 1.75);
      }
      g.globalAlpha = 1;
    }
  }

  // ---------- atmosphere over the view ----------
  let fxSeed = 11; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flakes = [], gust = [];
  let last = 0, EAGLE = null, FLAKE = null, TWINK = null, eagle1 = null;
  let mistA = 0, inTun = false, dark = 0, flash = 0, muffled = false, wasIn = false, toOut = 999;
  // how deep in the tunnel the camera is (0 outside, 1 deep in), by distance, smoothstepped like the pirate cave's: it
  // eases in over the first 40 road pieces and back out over the last 72 before the far mouth (~0.7 s in, ~1.3 s out at
  // top speed), so coming out into the daylight is a gentle brightening, never a jump or a flash
  function tunDepth(ci) {
    const st = TR.stretch, din = ci - st.tunnel, dout = st.vista - ci;
    toOut = dout;
    if (din <= 0 || dout <= 0) { toOut = 999; return 0; }
    const p = clamp(Math.min(din / 40, dout / 72), 0, 1);
    return p * p * (3 - 2 * p);
  }
  function setMuffle(on) { if (on === muffled) return; muffled = on; try { if (window.MUSIC && MUSIC.muffle) MUSIC.muffle(on); } catch (e) { /* no matter */ } }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon;
    const R = window.__racer, me = R && R.player && R.player();
    let lampQ = 0;
    if (me && TR) {
      const camZ = me.z - 840, cs = TR.at(camZ), ps = TR.at(me.z);
      inTun = cs.zone === "tunnel";
      if (inTun) lampQ = mod(camZ / TR.SEG - TR.stretch.tunnel, TR.LAMP) / TR.LAMP;
      if (o.live) {
        dark += (tunDepth(mod(camZ / TR.SEG, TR.N)) - dark) * Math.min(1, dt * 10); if (dark < 0.002) dark = 0;
        const pIn = ps.zone === "tunnel";
        if (wasIn && !pIn && ps.zone === "lake") {   // popped out into the fresh air
          flash = 0;   // (bgfix: no white flash on the way out; the darkness has already eased off)
          for (let i = 0; i < 46; i++) gust.push({ x: W * (0.1 + rand() * 0.8), y: H * (0.1 + rand() * 0.6), vx: -40 + rand() * 80 - o.curve * 60, vy: -(20 + rand() * 60), t: 0, life: 1.2 + rand() * 1.2, s: H * (0.012 + rand() * 0.016), img: rand() < 0.6 ? TWINK : FLAKE });
        }
        wasIn = pIn;
      }
    }
    setMuffle(!!(o.live && inTun));
    if (o.live) {
      if (flash > 0) flash = Math.max(0, flash - dt / 1.1);
      // a few snowflakes outside, drifting
      const want = inTun ? 0 : 14;
      while (flakes.length < want) flakes.push({ x: rand() * W, y: -rand() * H, vy: 16 + rand() * 20, ph: rand() * 6, s: H * (0.006 + rand() * 0.006) });
      if (flakes.length > want) flakes.length = want;
      for (const p of flakes) { p.ph += dt * 1.5; p.x += (Math.sin(p.ph) * 14 - o.curve * o.speed * 80) * dt; p.y += p.vy * dt * (1 + o.speed * 0.8); if (p.y > H + 10 || p.x < -20 || p.x > W + 20) { p.y = -10; p.x = rand() * W * 1.2 - W * 0.1; } }
      for (let i = gust.length - 1; i >= 0; i--) { const p = gust[i]; p.t += dt; if (p.t > p.life) { gust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; }
      if (!eagle1) eagle1 = { cx: W * 0.6, cy: hz * 0.32, r: W * 0.12, a: 0, v: 0.22 };
      eagle1.a += eagle1.v * dt; eagle1.cx -= o.curve * o.speed * 18 * dt;
      if (eagle1.cx < -W * 0.2) eagle1.cx += W * 1.4; if (eagle1.cx > W * 1.2) eagle1.cx -= W * 1.4;
    }
    if (!inTun && dark < 0.5) {   // little flocks of birds, specks far off, flapping as they cross
      g.strokeStyle = "rgba(90,70,80,.7)"; g.lineWidth = Math.max(1, H * 0.0035);
      for (let f = 0; f < 2; f++) {
        const cx = mod(W * (0.2 + f * 0.55) + now * W * (0.012 + f * 0.006), W * 1.5) - W * 0.25, cy = hz * (0.22 + f * 0.14);
        g.beginPath();
        for (let b = 0; b < 5; b++) {
          const bx = cx + (b - 2) * H * 0.028 + Math.sin(b * 2.3) * H * 0.01, by = cy + Math.abs(b - 2) * H * 0.012 + Math.sin(now * 0.7 + b) * H * 0.004;
          const s2 = H * 0.009, fl = Math.sin(now * 9 + b * 1.3) * s2 * 0.6;
          g.moveTo(bx - s2, by - fl); g.quadraticCurveTo(bx - s2 * 0.4, by - s2 * 0.3, bx, by); g.quadraticCurveTo(bx + s2 * 0.4, by - s2 * 0.3, bx + s2, by - fl);
        }
        g.stroke();
      }
      if (sky && TR && me) {   // mist drifting up out of the valley on the drop side of the switchbacks
        const cs = TR.at(me.z - 840);
        mistA = clamp(mistA + ((cs.zone === "cliff" || cs.zone === "ridge") ? dt : -dt) * 0.8, 0, 1);
        if (mistA > 0.01) {
          const side = -(cs.hill || -1), cl = sky.clouds[3];
          for (let i = 0; i < 3; i++) {
            const q = mod(now * 0.03 + i / 3, 1), x = W / 2 + side * W * (0.2 + q * 0.5) - cl.w / 2, y = hz + H * (0.02 - q * 0.08);
            g.globalAlpha = mistA * 0.55 * Math.sin(q * Math.PI); g.drawImage(cl.img, x, y - cl.img.height / DPRn * 0.5, cl.img.width / DPRn, cl.img.height / DPRn);
          }
          g.globalAlpha = 1;
        }
      }
    }
    if (!inTun && eagle1 && dark < 0.5) {   // a tiny eagle soaring far up (just a speck of scenery)
      const s = H * 0.05, x = eagle1.cx + Math.cos(eagle1.a) * eagle1.r, y = eagle1.cy + Math.sin(eagle1.a) * eagle1.r * 0.3;
      g.save(); g.translate(x, y); g.rotate(Math.sin(eagle1.a) * 0.12); g.drawImage(EAGLE, -s / 2, -s * 0.3, s, s * 0.6); g.restore();
    }
    for (const p of flakes) { if (p.y < 0) continue; g.globalAlpha = 0.85; g.drawImage(FLAKE, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
    // inside the tunnel: a little darker, the lamps gliding past overhead, the exit glowing (more as you near it)
    if (dark > 0.01) {
      if (inTun && exitArch && ringT >= 0) { const r = exitArch.r * 2.4; g.globalAlpha = 0.55 * clamp((200 - toOut) / 80, 0, 1); g.drawImage(BLOOM, exitArch.x - r, exitArch.y - r, r * 2, r * 2); g.globalAlpha = 1; }
      // (no more whole-screen pulse at each lamp: just a steady, gentle warm tint)
      g.globalAlpha = dark * 0.85; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1;
      if (dark > 0.05) { g.fillStyle = `rgba(255,190,120,${(0.035 * dark).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    }
    if (flash > 0) {   // the bright burst of fresh air
      g.fillStyle = `rgba(255,252,240,${(0.45 * flash * flash).toFixed(3)})`; g.fillRect(0, 0, W, H);   // (softened: one gentle glow, no white-out)
    }
    for (const p of gust) { const q = p.t / p.life, s = p.s * Math.sin(q * Math.PI) * 1.6; if (s < 0.5) continue; g.globalAlpha = 0.95; g.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#3fa6ee"); gr.addColorStop(1, "#d9f1fb"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round";
      const pk = [[0, 0.5], [0.12, 0.2], [0.24, 0.36], [0.4, 0.08], [0.55, 0.32], [0.7, 0.14], [0.86, 0.3], [1, 0.22], [1, 0.5]];
      g.beginPath(); g.moveTo(0, h * 0.52); for (const [x, y] of pk) g.lineTo(w * x, h * y); g.closePath(); g.fillStyle = "#bccbe8"; g.fill();
      g.save(); g.clip(); g.fillStyle = SNOW; g.fillRect(0, 0, w, h * 0.24); g.restore();
      g.beginPath(); g.moveTo(0, h * 0.52); for (const [x, y] of pk) g.lineTo(w * x, h * y); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 1; g.stroke();
      g.fillStyle = "#4f9a6a"; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = WATER[0]; g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w * 0.36, h * 0.5); g.lineTo(w * 0.1, h); g.lineTo(0, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.46, h * 0.5); g.lineTo(w * 0.58, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.15, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.475, h * 0.5); g.lineTo(w * 0.565, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.2, h); g.fill();
      // a tunnel mouth in a grey rock face, up the road
      const cx = w * 0.52, by = h * 0.56, aw = w * 0.13, ah = h * 0.22;
      g.beginPath(); g.moveTo(cx - aw * 2.3, by); g.lineTo(cx - aw * 1.4, by - ah * 1.6); g.lineTo(cx, by - ah * 2.1); g.lineTo(cx + aw * 1.5, by - ah * 1.5); g.lineTo(cx + aw * 2.4, by); g.closePath();
      g.fillStyle = ROCK; g.fill(); g.strokeStyle = O; g.lineWidth = 1.6; g.stroke();
      g.beginPath(); g.moveTo(cx - aw * 0.6, by); g.lineTo(cx - aw * 0.6, by - ah * 0.5); g.quadraticCurveTo(cx, by - ah * 1.25, cx + aw * 0.6, by - ah * 0.5); g.lineTo(cx + aw * 0.6, by); g.closePath();
      g.fillStyle = "#5b4a55"; g.fill(); g.strokeStyle = "#dccfb8"; g.lineWidth = 2.4; g.stroke();
      circ(g, cx - aw * 0.3, by - ah * 0.55, 1.8); g.fillStyle = YEL; g.fill(); circ(g, cx + aw * 0.3, by - ah * 0.55, 1.8); g.fill();
      const p = SP.pine0[0], pw = w * 0.11; g.drawImage(p, w * 0.82, h * 0.98 - pw * p.height / p.width, pw, pw * p.height / p.width);
      const p2 = SP.pine2[0], pw2 = w * 0.08; g.drawImage(p2, w * 0.7, h * 0.7 - pw2 * p2.height / p2.width, pw2, pw2 * p2.height / p2.width);
      g.save(); g.translate(w * 0.3, h * 0.14); g.scale(w / 1400, w / 1400); eagle(g); g.restore();
    }, 2);
  }

  function setTrack(T) { TR = T; dark = 0; flash = 0; wasIn = false; inTun = false; flakes.length = 0; gust.length = 0; eagle1 = null; setMuffle(false); }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 3; v++) { SP["pine" + v] = M(pine(v)); SP["falls_" + v] = M(falls(v)); }
    SP.boulder = M(boulder()); SP.aflowers = M(aflowers()); SP.snowbank = M(snowbank()); SP.pole = M(pole());
    SP.cabin0 = M(cabin(0)); SP.cabin1 = M(cabin(1)); SP.lodge = M(lodge()); SP.woodpile = M(woodpile()); SP.lamp = M(lampPost());
    for (let k = 0; k < 2; k++) for (let f = 0; f < 3; f++) SP["mbunt" + k + "_" + f] = M(bunting(k, f));
    SP.msign = M(sign()); SP.tsign = M(tunnelSign()); SP.dock = M(dock()); SP.mrail = M(bRail()); SP.mpost = M(bPost());
    SP.tengine = M(engine()); SP.tcar0 = M(carFront(0)); SP.tcar1 = M(carFront(1));
    for (let v = 0; v < 4; v++) SP["cwall" + v] = M(cliffWall(v));
    for (let v = 0; v < 3; v++) SP["mpeak" + v] = M(bigPeak(v));
    SP.glacier = M(glacier()); SP.gondola = M(gondolaHill());
    SP.liftcab0 = M(liftCabin(RED)); SP.liftcab1 = M(liftCabin(TEAL)); SP.liftcab2 = M(liftCabin(YEL));
    for (let f = 0; f < 3; f++) SP["liftflag" + f] = M(liftFlag(f));
    Object.assign(WORLD_W, { cwall0: 1500, cwall1: 1500, cwall2: 1500, cwall3: 2600, ...BIGW, gondola: 12000, deep: 900 });
    Object.assign(WORLD_W, { pine0: 760, pine1: 820, pine2: 700, falls: 2600,
      boulder: 620, aflowers: 330, snowbank: 700, guard: 1300, pole: 260, cabin0: 1700, cabin1: 1700, lodge: 2600, woodpile: 520,
      lamp: 300, mbunt0: 3300, mbunt1: 3300, msign: 900, tsign: 640, dock: 1500, mrail: 1150, mpost: 330, tun: 1300, portal: 1300 });
    PINEIMG = SP.pine0; PEAKIMG = SP.mpeak0;
    EAGLE = A.bake(140, 84, (g) => { g.translate(70, 40); eagle(g); });
    FLAKE = A.bake(20, 20, (g) => { circ(g, 10, 10, 7); g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = "rgba(120,140,190,.45)"; g.lineWidth = 2; g.stroke(); });
    TWINK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, CREAM, 3); });
    LAMPIMG = A.bake(60, 34, (g) => { rr(g, 4, 4, 52, 26, 10); fs(g, "#ffe39a", 4); rr(g, 12, 10, 36, 8, 4); g.fillStyle = "#fff8dc"; g.fill(); });
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOW = radial(128, [[0, "rgba(255,214,140,.9)"], [0.35, "rgba(255,190,110,.35)"], [1, "rgba(255,180,100,0)"]]);
    BLOOM = radial(128, [[0, "rgba(255,255,248,.95)"], [0.4, "rgba(255,252,236,.4)"], [1, "rgba(255,250,230,0)"]]);
    VIGN = A.bake(320, 160, (g) => { const gr = g.createRadialGradient(160, 92, 30, 160, 80, 190); gr.addColorStop(0, "rgba(28,20,30,0)"); gr.addColorStop(0.55, "rgba(28,20,30,.18)"); gr.addColorStop(1, "rgba(28,20,30,.6)"); g.fillStyle = gr; g.fillRect(0, 0, 320, 160); }, 1);
    PLAQUE = A.mips(A.bake(360, 94, (g) => { rr(g, 6, 6, 348, 82, 16); fs(g, CREAM, 7); words(g, "TOOT TOOT TUNNEL", 180, 48, 310, 40); }));
    PUFF = A.puff();
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
