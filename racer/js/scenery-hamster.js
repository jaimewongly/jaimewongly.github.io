// Toot Toot Rally: the beauty layer for Hamster Hideaway (js/track-hamster.js), the lap inside the play tubes of a giant
// hamster playset in a bedroom. You are seed-sized; the hamsters are the size of houses.
// THE TUBE: a round tube (the road is its floor), drawn as rings shrinking down the road to the vanishing point (the
// engine has no yaw, so every cross-section is a circle on the screen). The tubes are a real playset's mix of colours,
// coupled together: flat see-through tints (one flat tint per tube piece, never stacked), coupler rings every 8 pieces,
// flat white highlight streaks along the plastic.
// THE OUTSIDE: everything beyond your tube is one layer (the bedroom wall and its window, the paper bedding, the homes,
// the snack bowl, the chew blocks, the other tubes, the giant wheel, the water bottle, the seed store), drawn first. In
// THE WHEEL LOOP only that layer rolls once round the vanishing point (eased in and out, over 200 pieces): your tube,
// the road, the karts and the buttons never turn. Reduced motion: no roll at all.
// THE HAMSTERS are Hamster Tubes' own drawings (../hamster-tubes/js/art.js, read from that game's file), given a trot
// (two paws, stepping in turn, by distance, so they never moonwalk); the Side by Side hamster is seen from behind (a new
// view in that game's style). They always run forwards. Never racers, never obstacles.
// THE SEED STORE DROP: you hop out of the open tube mouth and land in the seed pile: sunflower seeds splash over your
// screen (the Party Popper's cover layout from game.js, about 0.9 s, the road ahead kept clear).
// Same house look as the other tracks: flat fills, the chunky brown outline, no gradients or glow; big pieces baked once.
// Everything drawn per frame reuses its own arrays and colour strings (no garbage in the draw loop).
window.HIDEAWAY = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", FUR = "#f6b46a", PINK = "#ffb8c8";
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const RW = 1300;               // the road's half-width (game.js K.roadW)
  const R = 2350, H0 = 1311;     // the tube's radius and how high its axis is over the road (the floor is 1.5 road half-widths each side)
  const NEAR = 200;

  // ---------- the playset's tubes: [body, ring, seam (darker), floor A, floor B, tint alpha] ----------
  const TUBES = {
    honey: ["#ffd89a", "#f4ad62", "#e0954c", "#ffeccc", "#fde4bd", 0.3],
    mint: ["#c8ecd7", "#8fd3b6", "#6fbf9c", "#e6f7ec", "#dcf2e4", 0.3],
    pink: ["#ffc9d4", "#f29ab0", "#de7f98", "#ffe6ec", "#ffdde5", 0.3],
    sky: ["#cfe3ff", "#9fb8e0", "#8aa3cf", "#e8f1ff", "#dfeafd", 0.3],
    lilac: ["#ddd0f7", "#b9a6e6", "#a08ad6", "#efe9fc", "#e7defa", 0.3],
    lemon: ["#ffe6a3", "#f2c14e", "#dba63a", "#fff4d2", "#fff0c4", 0.3],
    clear: ["#e9f1fb", "#c9d7ec", "#9fb5d8", "#f4f7fc", "#ecf1f9", 0.2],
  };
  const TINT = {};   // the tint colours, made once
  for (const k in TUBES) { const c = TUBES[k][0], n = parseInt(c.slice(1), 16); TINT[k] = `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${TUBES[k][5]})`; TINT[k + "D"] = `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},0.14)`; }

  // ---------- the sunflower seeds (and pumpkin seeds, millet): Hamster Tubes' own seed shapes ----------
  function seedShape(g, kind, s) {   // centred on 0,0, s = its length
    g.save(); g.scale(s / 20, s / 20); g.lineJoin = "round"; g.lineCap = "round";
    if (kind === 1) { g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(5, -6, 5, 5, 0, 8); g.bezierCurveTo(-5, 5, -5, -6, 0, -8); fs(g, "#ece4bd", 1.4); g.strokeStyle = "#d6cc9c"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -5.5); g.lineTo(0, 5); g.stroke(); }
    else if (kind === 2) { circ(g, 0, 0, 3.6); fs(g, "#f3d98c", 1.1); }
    else {
      g.beginPath(); g.moveTo(0, -9.5); g.bezierCurveTo(5.4, -5, 5.4, 5, 0, 9.5); g.bezierCurveTo(-5.4, 5, -5.4, -5, 0, -9.5); fs(g, "#6e625c", 1.4);
      g.strokeStyle = "#efe5d6"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1.9, -6.2); g.lineTo(-1.9, 6.4); g.moveTo(1.9, -6.2); g.lineTo(1.9, 6.4); g.stroke();
    }
    g.restore();
  }
  // baked seeds: [kind][angle] (8 angles), 64 px
  let SEEDS = null;
  function bakeSeeds() {
    SEEDS = [0, 1, 2].map((k) => [0, 1, 2, 3, 4, 5, 6, 7].map((a) => bake(36, 36, (g) => { g.translate(18, 18); g.rotate(a * Math.PI / 8); seedShape(g, k, 30); })));
  }

  // ---------- paper bedding scraps (soft pastel paper, lying flat on the floor) ----------
  const SCRAP = ["#ffe0e6", "#e2f3e8", "#fffaf0", "#efd3ae", "#e9e1f8", "#fff1c9"];
  let SCRAPS = null;
  function bakeScraps() {
    SCRAPS = [];
    for (let k = 0; k < 12; k++) {
      seed = 31 + k * 7;
      SCRAPS.push(bake(44, 20, (g) => {
        const a = rnd() * 0.8 - 0.4, w = 15 + rnd() * 4;
        g.translate(22, 10); g.rotate(a);
        g.beginPath(); g.moveTo(-w, -5 + rnd() * 2); g.lineTo(w * 0.8, -6 + rnd() * 2); g.lineTo(w, 4 + rnd() * 2); g.lineTo(-w * 0.85, 5 + rnd()); g.closePath();
        fs(g, SCRAP[k % SCRAP.length], 1.6);
      }));
    }
  }

  // ---------- the bedroom wall: a strip of the room behind the playpen, tiled round you ----------
  // (design size: 1400 x 300, the skirting board at the bottom; it's drawn scaled to the screen's height)
  const ROOM_W = 1400, ROOM_H = 300;
  let ROOM = null, PAPER = null, PAPERPAT = null, CLOCK = null;
  function bakeRoom() {
    PAPER = bake(160, 160, (g) => {   // the seed wallpaper: Hamster Tubes' own pattern of scattered seeds (not a stripe)
      g.fillStyle = "#fde3cf"; g.fillRect(0, 0, 160, 160); g.globalAlpha = 0.5;
      for (const [x, y, a, k, s] of [[22, 24, 0.5, 0, 22], [76, 18, -0.7, 1, 18], [118, 30, 0, 2, 8], [124, 36, 0, 2, 8], [140, 70, -0.35, 0, 21], [56, 70, 0.4, 1, 17],
        [18, 88, 0, 2, 8], [98, 104, 1.2, 0, 22], [30, 136, 0.26, 1, 18], [130, 140, 2.4, 0, 20], [70, 140, 0, 2, 8], [150, 112, 0, 2, 8]]) { g.save(); g.translate(x, y); g.rotate(a); seedShape(g, k, s); g.restore(); }
    }, 1);
    CLOCK = A.mips(window.SCENE.kit.clockFace(80, "#f4ad62"));
    ROOM = bake(ROOM_W, ROOM_H, (g) => {
      g.drawImage(PAPER, 0, 0, 160, 160);   // (overdrawn below; the pattern is laid per frame)
      g.clearRect(0, 0, ROOM_W, ROOM_H);
      const B = ROOM_H;   // the skirting board's top
      // THE WINDOW: sky, two clouds, a green hill, cream frame and bars, soft curtains with scalloped hems
      const wx = 520, wy = B - 250, ww = 200, wh = 180;
      rr(g, wx - 12, wy - 12, ww + 24, wh + 24, 8); fs(g, CREAM, 3);
      g.fillStyle = "#c9e8f2"; g.fillRect(wx, wy, ww, wh);
      for (const [cx, cy, s] of [[wx + 56, wy + 52, 1.3], [wx + 150, wy + 104, 1]]) { g.beginPath(); g.arc(cx - 15 * s, cy, 12 * s, Math.PI * 0.5, Math.PI * 1.5); g.arc(cx, cy - 7 * s, 16 * s, Math.PI, 0); g.arc(cx + 17 * s, cy, 11 * s, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); fs(g, CREAM, 2); }
      g.beginPath(); g.moveTo(wx, wy + wh); g.quadraticCurveTo(wx + 60, wy + wh - 42, wx + 120, wy + wh - 18); g.quadraticCurveTo(wx + 165, wy + wh - 44, wx + ww, wy + wh - 24); g.lineTo(wx + ww, wy + wh); g.closePath(); g.fillStyle = "#8fd18a"; g.fill();
      g.fillStyle = CREAM; g.fillRect(wx + ww / 2 - 4, wy, 8, wh); g.fillRect(wx, wy + wh / 2 - 4, ww, 8);
      g.strokeStyle = O; g.lineWidth = 2.4; g.strokeRect(wx, wy, ww, wh);
      for (const sd of [-1, 1]) {
        const cx = sd < 0 ? wx - 8 : wx + ww + 8, sw = 46, x0 = cx - sw / 2;
        g.beginPath(); g.moveTo(x0, wy - 22); g.lineTo(x0 + sw, wy - 22); g.lineTo(x0 + sw, wy + wh + 8);
        for (let k = 3; k >= 0; k--) g.arc(x0 + sw * (k + 0.5) / 4, wy + wh + 8, sw / 8, 0, Math.PI, false);
        g.closePath(); fs(g, "#ffc9d4", 2.4);
        g.strokeStyle = "#f2a3b4"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + sw * 0.35, wy - 16); g.lineTo(x0 + sw * 0.35, wy + wh); g.moveTo(x0 + sw * 0.7, wy - 16); g.lineTo(x0 + sw * 0.7, wy + wh); g.stroke();
      }
      rr(g, wx - 60, wy - 34, ww + 120, 11, 5); fs(g, "#d9a77a", 2.4);
      // a shelf: books, a little plant, a toy beetle
      const sx = 120, sy = B - 150;
      rr(g, sx - 8, sy, 250, 12, 4); fs(g, "#d9a77a", 2.4);
      let bx = sx;
      for (const [bw, bh, col] of [[20, 66, "#ffc9d4"], [16, 76, "#c8ecd7"], [23, 58, "#ddd0f7"], [17, 70, "#ffe6a3"], [22, 80, "#cfe3ff"], [15, 64, "#f6b46a"]]) {
        rr(g, bx, sy - bh, bw, bh, 3); fs(g, col, 2); g.fillStyle = CREAM; g.fillRect(bx + 3, sy - bh + 11, bw - 6, 4); bx += bw + 3;
      }
      rr(g, bx + 14, sy - 36, 36, 36, 5); fs(g, "#f29a7a", 2);
      for (const a of [-0.6, 0, 0.6]) { ell(g, bx + 32 + a * 22, sy - 50 + Math.abs(a) * 6, 10, 17, a); fs(g, "#8fd18a", 1.8); }
      ell(g, bx + 86, sy - 12, 18, 12); fs(g, "#8fd0c8", 2); g.beginPath(); g.moveTo(bx + 86, sy - 24); g.lineTo(bx + 86, sy); g.strokeStyle = O; g.lineWidth = 1.6; g.stroke();
      circ(g, bx + 104, sy - 14, 6); fs(g, "#8fd0c8", 1.8);
      // a framed picture of a hamster (a plain golden loaf, its face to the right)
      rr(g, 30, B - 270, 96, 112, 6); fs(g, "#f4ad62", 3); rr(g, 41, B - 259, 74, 90, 4); fs(g, "#fff4e4", 1.6);
      ell(g, 78, B - 196, 28, 18); fs(g, FUR, 2); circ(g, 92, B - 205, 2.4); g.fillStyle = O; g.fill(); circ(g, 104, B - 199, 2); g.fillStyle = "#ff8fa6"; g.fill();
      circ(g, 82, B - 216, 5); fs(g, FUR, 1.6);
      // the round clock (its hands are drawn live, the real time)
      // a sunflower poster
      rr(g, 800, B - 262, 150, 190, 8); fs(g, "#c8ecd7", 3); rr(g, 814, B - 248, 122, 162, 4); fs(g, CREAM, 1.6);
      g.save(); g.translate(875, B - 178); for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); ell(g, 0, -28, 10, 19); fs(g, "#ffd23f", 1.8); } circ(g, 0, 0, 20); fs(g, "#8a5a3a", 2); g.restore();
      g.strokeStyle = "#8fc77d"; g.lineWidth = 4; g.beginPath(); g.moveTo(875, B - 148); g.lineTo(875, B - 92); g.stroke();
      // the dresser, a pair of cowboy boots on it (Jaime's boots), a little lamp
      rr(g, 1020, B - 120, 250, 120, 6); fs(g, "#e8c08a", 3);
      for (const [y, h] of [[B - 108, 48], [B - 54, 48]]) { rr(g, 1034, y, 222, h, 5); fs(g, "#f0cd98", 2); circ(g, 1100, y + h / 2, 5); fs(g, "#c98d62", 1.6); circ(g, 1190, y + h / 2, 5); fs(g, "#c98d62", 1.6); }
      for (const bxx of [1060, 1100]) {   // a cowboy boot: shaft, heel, pointed toe, a stitched swirl
        g.beginPath(); g.moveTo(bxx, B - 196); g.lineTo(bxx + 30, B - 196); g.lineTo(bxx + 31, B - 140); g.quadraticCurveTo(bxx + 58, B - 138, bxx + 66, B - 124); g.lineTo(bxx + 8, B - 122); g.lineTo(bxx + 6, B - 128); g.lineTo(bxx - 2, B - 128); g.closePath(); fs(g, "#c9764f", 2.4);
        rr(g, bxx - 3, B - 129, 12, 8, 2); fs(g, "#8a5a3a", 1.8);
        g.strokeStyle = "#ffd89a"; g.lineWidth = 2; g.beginPath(); g.moveTo(bxx + 15, B - 186); g.quadraticCurveTo(bxx + 26, B - 172, bxx + 14, B - 160); g.quadraticCurveTo(bxx + 4, B - 150, bxx + 16, B - 144); g.stroke();
        rr(g, bxx - 2, B - 200, 34, 8, 3); fs(g, "#a85a3a", 2);
      }
      rr(g, 1196, B - 160, 14, 40, 3); fs(g, "#d9a77a", 2); g.beginPath(); g.moveTo(1180, B - 160); g.lineTo(1226, B - 160); g.lineTo(1214, B - 196); g.lineTo(1192, B - 196); g.closePath(); fs(g, "#ffe6a3", 2.4);
      // the skirting board and the playpen's low clear wall in front of it
      g.fillStyle = "#fff3e2"; g.fillRect(0, B - 22, ROOM_W, 22); g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.moveTo(0, B - 22); g.lineTo(ROOM_W, B - 22); g.stroke();
    }, 1.4);
  }
  const CLOCK_X = 380, CLOCK_Y = 190, CLOCK_R = 40;   // the clock's place on the strip (design px)

  // ---------- the playset: homes, the bowl, chew blocks, bedding heaps, seed heaps, tubes, the wheel, the bottle ----------
  const IMG = { ready: false, side: [], gold: [], nap: null, back: [], homes: [], bowl: null };   // filled all at once when loaded
  // the homes and the bowl (Hamster Tubes' own drawings): viewBox picked so the house's floor line is the bottom
  const HOME_VB = [6, 9.5, 28, 24.2], HOME_W = 6330;   // dome 23 units = 5200 world
  const BOWL_VB = [6, 13, 28, 20], BOWL_W = 6030;
  function blocks(v) {   // two painted chew blocks, one on the other (local 200 x 220, floor at the bottom)
    const cols = [["#ffe6a3", "#f6cf7a", "#ffd9e0", "#ffb8c8"], ["#c8ecd7", "#9fd8b8", "#ddd0f7", "#c4b2ee"], ["#cfe3ff", "#a9c6f0", "#ffe6a3", "#f6cf7a"]][v];
    return bake(220, 230, (g) => {
      const cube = (cx, by, e, top, side, dark) => {
        g.beginPath(); g.rect(cx - e / 2, by - e, e, e); fs(g, side, 3);
        g.beginPath(); g.moveTo(cx - e / 2, by - e); g.lineTo(cx - e / 2 + e * 0.25, by - e * 1.2); g.lineTo(cx + e / 2 + e * 0.25, by - e * 1.2); g.lineTo(cx + e / 2, by - e); g.closePath(); fs(g, top, 3);
        g.beginPath(); g.moveTo(cx + e / 2, by); g.lineTo(cx + e / 2 + e * 0.25, by - e * 0.2); g.lineTo(cx + e / 2 + e * 0.25, by - e * 1.2); g.lineTo(cx + e / 2, by - e); g.closePath(); fs(g, dark, 3);
        g.fillStyle = "rgba(122,78,50,.22)"; circ(g, cx - e * 0.12, by - e * 0.55, e * 0.09); g.fill(); circ(g, cx + e * 0.2, by - e * 0.3, e * 0.06); g.fill();
      };
      cube(92, 226, 120, cols[0], cols[1], cols[1]); cube(102, 108, 80, cols[2], cols[3], cols[3]);
    });
  }
  function mound(v) {   // a heap of paper bedding (local 400 x 170, floor at the bottom)
    return bake(420, 180, (g) => {
      const x = 210, y = 178, a = 200, h = [0.62, 0.78, 0.5][v];
      g.beginPath(); g.moveTo(x - a, y); g.bezierCurveTo(x - a * 0.9, y - a * h * 0.8, x - a * 0.4, y - a * h, x - a * 0.1, y - a * h * 0.9); g.bezierCurveTo(x + a * 0.2, y - a * h * 1.1, x + a * 0.8, y - a * h * 0.8, x + a, y); g.closePath();
      fs(g, ["#fff4e4", "#ffe9ef", "#eef6ee"][v], 3);
      seed = 11 + v * 5;
      for (let k = 0; k < 22; k++) {
        const px = x + (rnd() * 1.6 - 0.8) * a, py = y - 6 - rnd() * a * h * 0.6, ss = a * (0.05 + rnd() * 0.05);
        if (Math.abs(px - x) / a + (y - py) / (a * h) > 0.95) continue;
        g.save(); g.translate(px, py); g.rotate(rnd() * 3); g.beginPath(); g.rect(-ss, -ss * 0.45, ss * 2, ss * 0.9); g.restore(); fs(g, SCRAP[k % SCRAP.length], 1.4);
      }
    });
  }
  function seedHeap() {   // a heap of sunflower seeds (local 400 x 210)
    return bake(420, 220, (g) => {
      const x = 210, y = 218, a = 200;
      g.beginPath(); g.moveTo(x - a, y); g.quadraticCurveTo(x, y - a * 1.05, x + a, y); g.closePath(); fs(g, "#a3958c", 3);
      seed = 17;
      for (let k = 0; k < 30; k++) { const t = rnd() * 2 - 1, hy = (1 - t * t) * a * 0.46; g.save(); g.translate(x + t * a * 0.8, y - rnd() * hy - 10); g.rotate(rnd() * 6); seedShape(g, k % 6 === 0 ? 1 : 0, 34); g.restore(); }
    });
  }
  function wheelDrum() {   // the giant wheel's drum: the rim, its rungs, six spokes (local 600 x 600, centred; it turns)
    return bake(620, 620, (g) => {
      const x = 310, y = 310, r = 290;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.arc(x, y, r * 0.86, 0, 7, true); fs(g, "#ffd89a", 4);
      g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.fillStyle = "rgba(255,244,228,.35)"; g.fill();
      g.strokeStyle = "#e0954c"; g.lineWidth = 5;
      for (let k = 0; k < 36; k++) { const a = k * Math.PI / 18; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); g.lineTo(x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98); g.stroke(); }
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(a - 0.05) * r * 0.1, y + Math.sin(a - 0.05) * r * 0.1); g.lineTo(x + Math.cos(a - 0.025) * r * 0.86, y + Math.sin(a - 0.025) * r * 0.86); g.lineTo(x + Math.cos(a + 0.025) * r * 0.86, y + Math.sin(a + 0.025) * r * 0.86); g.lineTo(x + Math.cos(a + 0.05) * r * 0.1, y + Math.sin(a + 0.05) * r * 0.1); g.closePath(); fs(g, "#fff4e4", 3); }
      circ(g, x, y, r * 0.12); fs(g, "#f4ad62", 4); circ(g, x, y, r * 0.05); fs(g, CREAM, 3);
    });
  }
  function wheelStand() {   // the wheel's stand, and the clear loop tube wrapped round outside the rim (local 760 x 820)
    return bake(760, 830, (g) => {
      const x = 380, cy = 380, r = 290, y = 826;
      g.beginPath(); g.moveTo(x - r * 0.95, y); g.lineTo(x - 18, cy + 10); g.lineTo(x + 18, cy + 10); g.lineTo(x + r * 0.95, y); g.lineTo(x + r * 0.95 - 46, y); g.lineTo(x, cy + 80); g.lineTo(x - r * 0.95 + 46, y); g.closePath(); fs(g, "#c8ecd7", 4);
      rr(g, x - r * 1.05, y - 22, r * 2.1, 22, 10); fs(g, "#8fd3b6", 4);
      // the loop tube round the rim: clear plastic, its couplers
      g.beginPath(); g.arc(x, cy, r * 1.24, 0, 7); g.arc(x, cy, r * 1.04, 0, 7, true); g.fillStyle = "rgba(201,215,236,.55)"; g.fill();
      g.strokeStyle = O; g.lineWidth = 3.4; g.beginPath(); g.arc(x, cy, r * 1.24, 0, 7); g.stroke(); g.beginPath(); g.arc(x, cy, r * 1.04, 0, 7); g.stroke();
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.save(); g.translate(x + Math.cos(a) * r * 1.14, cy + Math.sin(a) * r * 1.14); g.rotate(a); rr(g, -r * 0.11, -9, r * 0.22, 18, 6); fs(g, "#c9d7ec", 2.6); g.restore(); }
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 9; g.beginPath(); g.arc(x, cy, r * 1.16, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
    });
  }
  function bottle() {   // the water bottle on its stand, the spout leaning out (local 300 x 820, floor at the bottom)
    return bake(320, 830, (g) => {
      const x = 120, y = 826, a = 270;
      rr(g, x - 10, y - a * 2.2, 20, a * 2.2, 6); fs(g, "#cfe3ff", 3.4);
      rr(g, x - a * 0.4, y - 20, a * 0.8, 20, 10); fs(g, "#cfe3ff", 3.4);
      rr(g, x - a * 0.3, y - a * 2.7, a * 0.6, a * 1.15, a * 0.22); fs(g, "#e2eefb", 4);
      g.fillStyle = "#9fd3f0"; g.beginPath(); g.roundRect(x - a * 0.26, y - a * 2.3, a * 0.52, a * 0.74, [0, 0, a * 0.18, a * 0.18]); g.fill();
      g.fillStyle = "#ffffff"; g.fillRect(x - a * 0.2, y - a * 2.58, a * 0.07, a * 0.82);
      rr(g, x - a * 0.14, y - a * 1.58, a * 0.28, a * 0.14, 6); fs(g, "#ff9fb3", 3);
      g.beginPath(); g.moveTo(x - a * 0.05, y - a * 1.44); g.lineTo(x + a * 0.55, y - a * 1.0); g.lineTo(x + a * 0.6, y - a * 1.08); g.lineTo(x + a * 0.05, y - a * 1.44); g.closePath(); fs(g, "#d9dde6", 3);
      circ(g, x + a * 0.58, y - a * 1.02, a * 0.05); fs(g, "#d9dde6", 3);
      rr(g, x - a * 0.36, y - a * 2.86, a * 0.72, a * 0.2, 8); fs(g, "#ffc9d4", 3.4);
    });
  }
  const SPOUT = [0.58 * 270 + 120, 826 - 270 * 0.97];   // where the drips fall from (bottle local px)
  function archTube(kind, wide) {   // another of the playset's tubes, arching over the bedding, flat to the view (local 900 x 520)
    const T = TUBES[kind];
    return bake(940, 560, (g) => {
      const x1 = 120, x2 = 120 + wide, y = 556, top = 120, th = 92;
      const path = () => { g.beginPath(); g.moveTo(x1, y); g.lineTo(x1, top + (x2 - x1) / 2); g.arc((x1 + x2) / 2, top + (x2 - x1) / 2, (x2 - x1) / 2, Math.PI, 0); g.lineTo(x2, y); };
      g.lineCap = "butt"; g.lineJoin = "round";
      path(); g.strokeStyle = O; g.lineWidth = th + 7; g.stroke(); path(); g.strokeStyle = T[0]; g.lineWidth = th; g.stroke();
      path(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = th * 0.14; g.setLineDash([th * 2.2, th * 0.7]); g.stroke(); g.setLineDash([]);
      const L = (x2 - x1) / 2, cx = (x1 + x2) / 2, cy = top + L;
      const ring = (px, py, a) => { g.save(); g.translate(px, py); g.rotate(a); rr(g, -th * 0.62, -th * 0.16, th * 1.24, th * 0.32, th * 0.1); fs(g, T[1], 3); g.restore(); };
      for (let t = 70; t < y - cy; t += 150) { ring(x1, y - t, 0); ring(x2, y - t, 0); }
      for (let k = 1; k < 4; k++) { const a = Math.PI * k / 4; ring(cx - Math.cos(a) * L, cy - Math.sin(a) * L, -(Math.PI / 2 - a)); }
      ell(g, x1, y - 4, th * 0.75, 12); fs(g, T[1], 3); ell(g, x2, y - 4, th * 0.75, 12); fs(g, T[1], 3);   // its feet, a coupler on the floor
    });
  }
  // the big nest home's front, the tube going in at its door (local 1000 x 900, floor at the bottom; its door hole is cut
  // out where the tube goes in: the door circle is at (500, 900 - DOOR_Y), radius DOOR_R)
  const NEST_W = 15000, DOOR_Y = 360, DOOR_R = 300;
  function nestFront() {
    return bake(1000, 900, (g) => {
      g.beginPath(); g.moveTo(40, 896); g.lineTo(40, 470); g.arc(500, 470, 460, Math.PI, 0); g.lineTo(960, 896); g.closePath(); fs(g, "#ddd0f7", 6);
      circ(g, 500, 140, 46); fs(g, CREAM, 5);   // the round window up top
      g.globalCompositeOperation = "destination-out"; circ(g, 500, 900 - DOOR_Y, DOOR_R * 1.12); g.fill(); g.globalCompositeOperation = "source-over";
      circ(g, 500, 900 - DOOR_Y, DOOR_R * 1.12); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.strokeStyle = O; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 896); g.lineTo(970, 896); g.stroke();
      // a little sign over the door: a seed
      rr(g, 420, 900 - DOOR_Y - DOOR_R * 1.12 - 96, 160, 72, 14); fs(g, "#fff4e4", 4); g.save(); g.translate(500, 900 - DOOR_Y - DOOR_R * 1.12 - 60); g.rotate(1.2); seedShape(g, 0, 56); g.restore();
    });
  }
  // the pantry box, its side walls and its back wall (flat, from the front; a hole where the next tube goes through)
  function boxBack() {
    return bake(1200, 820, (g) => {
      g.beginPath(); g.rect(4, 4, 1192, 812); fs(g, "#e8c08a", 6);
      g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(4, 4, 1192, 40);
      // the printed label: a big sunflower and SEEDS
      rr(g, 120, 150, 520, 230, 30); fs(g, "#fffaf3", 5);
      g.save(); g.translate(250, 265); for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); ell(g, 0, -62, 19, 36); fs(g, "#ffd23f", 3.4); } circ(g, 0, 0, 40); fs(g, "#8a5a3a", 3.4); g.restore();
      g.fillStyle = O; g.font = "600 92px Fredoka, Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SEEDS", 470, 270);
      g.save(); g.translate(880, 250); g.rotate(0.6); seedShape(g, 0, 190); g.restore();
    }, 1.5);
  }
  function boxSide(sd) {   // a side wall, seen at a slant (drawn as a flat panel per frame: just its colours here)
    return sd < 0 ? "#e2b67c" : "#d9ab70";
  }

  // the hamsters: Hamster Tubes' own side view (facing right), given a trot by moving its two paws in turn and a little
  // bob; a napping one (eyes shut); and the new back view (Side by Side) drawn here in the same style
  async function loadHamsters() {
    let HA = null;
    try {
      const r = await fetch("../hamster-tubes/js/art.js"); if (!r.ok) throw new Error("no art");
      const win = {}; new Function("window", await r.text())(win); HA = win.ART;
    } catch (e) { HA = null; }
    if (!HA || !HA.hamster) return;
    const svgImg = (svg, w, h) => A.svgImage(svg, w * 2, h * 2).then((i) => (i ? A.toCanvas(i, w, h) : null));
    // the trot: [front paw dx, dy, back paw dx, dy, body bob] for 4 frames (by distance), paws in turn, never both up
    const STEP = [[0, 0, 0, 0, 0], [4.2, -2.8, -3.0, 0, -1.1], [0, 0, 0, 0, 0], [-3.0, 0, 4.2, -2.8, -1.1]];
    const trot = (svg, f) => {
      const feet = svg.match(/<ellipse cx="45" cy="38.3"[^>]*\/><ellipse cx="15" cy="38.3"[^>]*\/>/);
      if (!feet) return svg;
      const [fdx, fdy, bdx, bdy, bob] = STEP[f];
      const fr = feet[0].replace('cx="45" cy="38.3"', `cx="${45 + fdx}" cy="${38.3 + fdy}"`).replace('cx="15" cy="38.3"', `cx="${15 + bdx}" cy="${38.3 + bdy}"`);
      const body = svg.replace(feet[0], "");
      const i0 = body.indexOf("</defs>") + 7, sh = body.indexOf("/>", body.indexOf("<ellipse", i0)) + 2;   // after the floor shadow
      return body.slice(0, sh) + `<g transform="translate(0 ${bob})">` + body.slice(sh, body.lastIndexOf("</svg>")) + "</g>" + fr + "</svg>";
    };
    const SW = 620, SH = 460, L = { side: [], gold: [], back: [], homes: [], nap: null, bowl: null };
    // THE DETAILED HAMSTERS (Jaime 2026-12-28): the Hamster Visit's own close-up drawing (../arcade/js/hamster-closeup.js:
    // tufted coat, two-tone fur, pink inner ears, house eyes with a twinkle, two long whiskers a side, paws with toes,
    // each one's own extra), read from that file like the game's art; the small game drawing only if it can't load.
    let HC = null;
    try {
      const r = await fetch("../arcade/js/hamster-closeup.js"); if (!r.ok) throw new Error("no close-up");
      const win = { ART: HA }; new Function("window", await r.text())(win); HC = win.HAMSTER_CLOSEUP;
    } catch (e) { HC = null; }
    const pose = (k, st) => (HC ? HC.draw(k, Object.assign({ still: true }, st || {}), 420) : HA.hamster(200, false, k, true));
    // the close-up's trot: its two paws (back, front) step in turn, lifted and moved, by distance; never both up
    const STEP2 = [[0, 0, 0, 0], [-1.6, 0, 3.4, -2.4], [0, 0, 0, 0], [3.4, -2.4, -1.6, 0]];
    const trot2 = (svg, f) => {
      const [bdx, bdy, fdx, fdy] = STEP2[f];
      return svg.replace('translate(15 38.3)', `translate(${15 + bdx} ${38.3 + bdy})`).replace('translate(45 38.3)', `translate(${45 + fdx} ${38.3 + fdy})`);
    };
    const walk = (k, f) => (HC ? trot2(pose(k), f) : trot(pose(k), f));
    // the crossover trotter: Blossom (orange-and-white, her flower); the wheel runner: the orange one with his bow
    for (const [list, k] of [[L.side, 1], [L.gold, 7]]) for (let f = 0; f < 4; f++) list.push(await svgImg(walk(k, f), SW, SH));
    // the Nest Room sleeper (the grey fluffy one, his sprout): asleep, eyes shut in a soft downward curve
    const nap = pose(4).replace(/<g class="ey">.*?<\/g>/, '<g class="ey"><path d="M43.4 20.6Q46 23.4 48.6 20.6" fill="none" stroke="#7a4e32" stroke-width="1.05" stroke-linecap="round"/></g>');
    L.nap = await svgImg(nap, SW, SH);
    // the homes: a hamster peeking out of every door, now in the close-up's style (a front view of its face)
    const HK = [0, 1, 2, 3, 5];
    for (let n = 0; n < 5; n++) {
      const vb = HOME_VB.join(" "), coat = HC && HC.COAT ? HC.COAT[(HA.CAST ? HA.CAST[HK[n]] : ["", "golden"])[1]] : null;
      let hs = HA.house(HA.HOUSES[n], true, 220, ["#f6b46a", "#fffdf8", "#bfb8c6", "#f4d6a6", "#bfb8c6"][n]);
      if (coat) hs = hs.replace(/<g class="hm">[\s\S]*?<\/g>/, peekFace(coat, HA.CAST[HK[n]], n));
      L.homes.push(await svgImg(`<svg viewBox="${vb}">${hs}</svg>`, 560, Math.round(560 * HOME_VB[3] / HOME_VB[2])));
    }
    L.bowl = await svgImg(`<svg viewBox="${BOWL_VB.join(" ")}">${HA.bowl(240)}</svg>`, 560, 400);
    // Side by Side: Sprout, seen from behind, in the close-up's style (a new view)
    for (let f = 0; f < 4; f++) L.back.push(HC ? await svgImg(backSvg(HC.COAT.golden, f), 300, 367) : backView(f));
    if (!(L.side.every(Boolean) && L.gold.every(Boolean) && L.homes.every(Boolean))) return;
    for (const k of ["side", "gold", "back", "homes"]) IMG[k] = L[k].map((c) => (c ? A.mips(c) : null));
    IMG.nap = L.nap ? A.mips(L.nap) : null; IMG.bowl = L.bowl ? A.mips(L.bowl) : null;
    IMG.ready = IMG.side.every(Boolean) && IMG.homes.every(Boolean);
  }
  // ---------- the detailed hamsters' new views, in the Hamster Visit close-up's style ----------
  const OUT_ = "#7a4e32", PAW_ = "#ffc7d2", PINKD = "#f59ab0", INEAR = "#ffb8c8", BLUSH_ = "#ffb0c0", NOSE_ = "#ff8fa6", RING_ = "#fffaf2", WHISK = "#8a5c3e";
  const r2 = (x) => +x.toFixed(2);
  // a round outline with soft fur tufts along it (the close-up's tufted edge), as a path
  function tuftCircle(cx, cy, rx, ry, n, amp, a0, a1) {
    let d = "", A0 = a0 == null ? 0 : a0, A1 = a1 == null ? Math.PI * 2 : a1;
    for (let i = 0; i <= n; i++) {
      const t = A0 + (A1 - A0) * i / n, tm = A0 + (A1 - A0) * (i - 0.5) / n, x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry;
      if (!i) { d += `M${r2(x)} ${r2(y)}`; continue; }
      const k = 1 + amp * (0.7 + 0.3 * Math.sin(i * 2.3));
      d += `Q${r2(cx + Math.cos(tm) * rx * k)} ${r2(cy + Math.sin(tm) * ry * k)} ${r2(x)} ${r2(y)}`;
    }
    return d;
  }
  // the peeking face in a home's door (the house's own frame: door x 14.2..25.8, its floor y 32.5), unmistakably a
  // hamster: a small round head with chubby cheek pouches bulging out wider than its top, a short pale muzzle, a tiny
  // round pink nose, ONE small mouth, two short curved whiskers a side, the house eyes, each one's own coat markings
  // (as on its close-up) and extra; it peeks out of a deep, dark doorway (wider than the head, shadowed at the top)
  function peekFace(c, cast, n) {
    const sw = 0.22, cid = "hpd" + n, coatKey = cast[1];
    const base = c.base, light = c.light, belly = c.belly || "#fffdf8", patch = c.patch, earC = c.ear || base;
    const head = "M16.6 32.5C15.6 31.9 15.35 30.6 15.85 29.6C16.25 28.8 16.6 28.4 16.9 27.6C17.3 26.1 18.5 25.3 20 25.3C21.5 25.3 22.7 26.1 23.1 27.6C23.4 28.4 23.75 28.8 24.15 29.6C24.65 30.6 24.4 31.9 23.4 32.5Z";
    const ear = (x) => `<circle cx="${x}" cy="25.75" r="1.3" fill="${earC}" stroke="${OUT_}" stroke-width="${sw}"/><circle cx="${x}" cy="25.85" r=".72" fill="${INEAR}"/>` +
      `<path d="M${r2(x - .72)} 25.95Q${r2(x - .6)} 25.15 ${r2(x + .15)} 25.1" fill="none" stroke="${RING_}" stroke-width=".2" stroke-linecap="round"/>`;
    const eye = (x) => `<ellipse cx="${x}" cy="28.15" rx=".56" ry=".8" fill="${RING_}"/><ellipse cx="${x}" cy="28.15" rx=".4" ry=".66" fill="${OUT_}"/>` +
      `<path d="M${r2(x - .35)} 28.42Q${x} 29 ${r2(x + .35)} 28.42Q${x} 28.68 ${r2(x - .35)} 28.42Z" fill="#a8744c"/><circle cx="${r2(x + .15)}" cy="27.85" r=".17" fill="${RING_}"/>`;
    let x = "";
    if (cast[2] === "sprout") x = `<path d="M21 26Q21.2 24.8 21.6 23.95" fill="none" stroke="${OUT_}" stroke-width=".34" stroke-linecap="round"/><path d="M21 26Q21.2 24.8 21.6 23.95" fill="none" stroke="#7cc46a" stroke-width=".16" stroke-linecap="round"/><path d="M21.6 24C20.6 23.2 19.5 23.4 19.3 24.2C20.2 24.7 21.1 24.6 21.6 24Z" fill="#9bd583" stroke="${OUT_}" stroke-width=".14"/><path d="M21.6 24.05C22 23.1 23.1 22.85 23.6 23.4C23.2 24.2 22.4 24.45 21.6 24.05Z" fill="#7cc46a" stroke="${OUT_}" stroke-width=".14"/>`;
    else if (cast[2] === "flower") x = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${r2(23.1 + Math.cos(a * Math.PI / 180) * .5)}" cy="${r2(24.75 + Math.sin(a * Math.PI / 180) * .5)}" rx=".42" ry=".42" fill="#ffc9d4" stroke="${OUT_}" stroke-width=".12"/>`).join("") + `<circle cx="23.1" cy="24.75" r=".3" fill="#ffd23f"/>`;
    else if (cast[2] === "glasses") x = `<circle cx="18.7" cy="28.15" r="1.05" fill="none" stroke="${OUT_}" stroke-width=".18"/><circle cx="21.3" cy="28.15" r="1.05" fill="none" stroke="${OUT_}" stroke-width=".18"/><path d="M19.75 28.05Q20 27.8 20.25 28.05" fill="none" stroke="${OUT_}" stroke-width=".16"/>`;
    else if (cast[2] === "bow") x = `<g transform="translate(22.7 25.2) scale(1.45) translate(-22.7 -25.2)"><path d="M22.7 25.2L21.6 24.5L21.7 26ZM22.7 25.2L23.9 24.4L23.8 26Z" fill="#ff9fb3" stroke="${OUT_}" stroke-width=".14" stroke-linejoin="round"/><circle cx="22.7" cy="25.2" r=".3" fill="#f27f98" stroke="${OUT_}" stroke-width=".12"/></g>`;
    // the doorway: deep and dark, its top in shadow (the head sits well inside it)
    let s = `<defs><clipPath id="${cid}"><path d="M14.2 32.5v-6.4a5.8 5.8 0 0 1 11.6 0v6.4z"/></clipPath><clipPath id="${cid}h"><path d="${head}"/></clipPath></defs><g class="hm" clip-path="url(#${cid})">`;
    s += `<path d="M14.2 32.5v-6.4a5.8 5.8 0 0 1 11.6 0v6.4z" fill="#5e3e2c"/><path d="M14.2 26.1a5.8 5.8 0 0 1 11.6 0v1.4a5.8 4.4 0 0 0 -11.6 0z" fill="#46291b"/>`;
    s += ear(17.6) + ear(22.4);
    s += `<path d="${head}" fill="${base}"/><g clip-path="url(#${cid}h)">`;
    s += `<path d="M17.4 27.1Q20 25.4 22.6 27.1Q20 26.3 17.4 27.1Z" fill="${light}"/>`;
    // the markings, as on each one's close-up
    if (coatKey === "orange" || coatKey === "greyw") s += `<path d="M15 25L25 25L25 27.9Q23.4 27 22.3 27.4Q21.3 26.6 20 26.7Q18.7 26.6 17.7 27.4Q16.6 27 15 27.9Z" fill="${patch}"/>`;   // the coloured cap over the head, a white face
    if (coatKey === "patch") s += `<ellipse cx="21.45" cy="28.05" rx="1.35" ry="1.25" fill="${patch}"/><path d="M15 31.8Q16.4 30.9 16.9 32.6L15 32.6Z" fill="${patch}"/>`;   // the patch round one eye, a patch low on a cheek
    s += `<ellipse cx="20" cy="30.45" rx="1.35" ry=".95" fill="${belly}"/>`;   // the short pale muzzle
    if (c.belly) s += `<path d="M17.8 32.6Q18.2 31.5 20 31.4Q21.8 31.5 22.2 32.6Z" fill="${belly}"/>`;
    s += `</g><path d="${head}" fill="none" stroke="${OUT_}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += eye(18.7) + eye(21.3);
    s += `<ellipse cx="17.35" cy="30.2" rx=".72" ry=".46" fill="${BLUSH_}"/><ellipse cx="22.65" cy="30.2" rx=".72" ry=".46" fill="${BLUSH_}"/>`;   // the cheek pouches' blush
    // two short, gently curved whiskers each side, from the side of the muzzle out over the cheek
    s += `<path d="M18.8 30.15Q18 29.85 17.05 29.9M18.85 30.5Q18.1 30.6 17.25 31.05M21.2 30.15Q22 29.85 22.95 29.9M21.15 30.5Q21.9 30.6 22.75 31.05" fill="none" stroke="${WHISK}" stroke-width=".13" stroke-linecap="round"/>`;
    s += `<circle cx="20" cy="29.85" r=".34" fill="${NOSE_}" stroke="${OUT_}" stroke-width=".1"/><circle cx="19.9" cy="29.75" r=".1" fill="#ffd0db"/>`;   // a tiny round pink nose
    s += `<path d="M20 30.19V30.4M19.68 30.42Q19.84 30.66 20 30.4Q20.16 30.66 20.32 30.42" fill="none" stroke="${OUT_}" stroke-width=".13" stroke-linecap="round"/>`;   // ONE small mouth
    for (const px of [18.3, 21.7]) s += `<ellipse cx="${px}" cy="32.4" rx=".7" ry=".42" fill="${PAW_}" stroke="${OUT_}" stroke-width=".14"/><path d="M${r2(px - .25)} 32.15v.25M${px} 32.12v.28M${r2(px + .25)} 32.15v.25" stroke="${OUT_}" stroke-width=".1" stroke-linecap="round"/>`;
    return s + x + `</g>`;
  }
  // Sprout from behind (Side by Side), in the close-up's style: a tufted coat in two tones (light along the top of the
  // back, the shade low on the bum), ears with pink insides seen from the back (fur backs, a pink edge), his sprout,
  // a pale tail tuft low and centred, two hind paws with pink soles and toes, stepping in turn (frames 1 and 3)
  function backSvg(c, f) {
    const sw = 0.44, up = f === 1 ? 0 : f === 3 ? 1 : -1, bob = f === 1 || f === 3 ? -0.5 : 0;
    const body = tuftCircle(15, 26, 15, 17.2, 26, 0.035, Math.PI * 0.93, Math.PI * 2.07) + "Q30 38.8 25 38.8L5 38.8Q0 38.8 0.1 32Z";
    let s = `<svg viewBox="-3 -1 36 44"><defs><clipPath id="hbk${f}"><path d="${body}"/></clipPath></defs><ellipse cx="15" cy="40.4" rx="12.5" ry="1.4" fill="rgba(0,0,0,.08)"/><g transform="translate(0 ${bob})">`;
    for (const ex of [6.2, 23.8]) s += `<circle cx="${ex}" cy="11.2" r="3.1" fill="${c.ear}" stroke="${OUT_}" stroke-width="${sw}"/><path d="M${r2(ex - 2.2)} 10.1Q${ex} 7.6 ${r2(ex + 2.2)} 10.1" fill="none" stroke="${INEAR}" stroke-width=".9" stroke-linecap="round"/>`;
    s += `<path d="${body}" fill="${c.base}"/><g clip-path="url(#hbk${f})">`;
    s += `<path d="M3 17Q15 7.5 27 17Q21 13.4 15 13.2Q9 13.4 3 17Z" fill="${c.light}"/>`;
    s += `<path d="M-1 30Q15 37 31 30V40H-1Z" fill="${c.shade}"/>`;
    if (c.belly) s += `<path d="M2 36.5Q15 33.4 28 36.5V40H2Z" fill="${c.bellyS || c.belly}"/>`;
    for (const [x, y, r] of [[8, 18, -30], [11.5, 15, -15], [18.5, 15, 15], [22, 18, 30], [6, 24, -40], [24, 24, 40], [10, 22, -20], [20, 22, 20]])
      s += `<path d="M${x} ${y}c-.6 .6-.9 1.5-.9 2.5" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${c.shade}" stroke-width=".4" stroke-linecap="round"/>`;
    s += `</g><path d="${body}" fill="none" stroke="${OUT_}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M19 9.2Q19.2 7 19.9 5.2" fill="none" stroke="${OUT_}" stroke-width=".36" stroke-linecap="round"/>` +
      `<path d="M19.9 5.4C16.9 2.9 13.4 3.7 12.9 6.1C15.4 7.5 18.3 7.3 19.9 5.4Z" fill="#9bd583" stroke="${OUT_}" stroke-width=".32"/><path d="M19.9 5.5C21.1 2.5 24.5 1.7 26.1 3.5C24.7 5.9 22.1 6.7 19.9 5.5Z" fill="#7cc46a" stroke="${OUT_}" stroke-width=".32"/>`;
    s += `<path d="M13 35.2Q15 33.3 17 35.2Q15 36.9 13 35.2Z" fill="#fffaf2" stroke="${OUT_}" stroke-width=".26"/>`;   // the tail: a small pale tuft
    s += `</g>`;
    const foot = (x, lift, a) => `<g transform="translate(${x} ${38.6 - lift}) rotate(${a})"><ellipse cx="0" cy="0" rx="3" ry="1.85" fill="${PAW_}" stroke="${OUT_}" stroke-width=".32"/>` +
      `<ellipse cx="0" cy=".35" rx="1.3" ry=".8" fill="${PINKD}"/>` + [-1.6, 0, 1.6].map((t) => `<circle cx="${t}" cy="-1" r=".42" fill="${PINKD}"/>`).join("") + `</g>`;
    s += foot(8.4, up === 0 ? 2.6 : 0, up === 0 ? -14 : 0) + foot(21.6, up === 1 ? 2.6 : 0, up === 1 ? 14 : 0);
    return s + `</svg>`;
  }
  // the back view: the golden smooth hamster (Hamster Tubes' first cast member: the sprout), running away from you. The
  // same coat, ears with fur backs, the sprout on top, the tiny tail, the two hind paws with pink soles (one kicking up)
  function backView(f) {
    return bake(300, 340, (g) => {
      const k = 8.2; g.translate(150 - 15 * k, 336 - 39.7 * k); g.scale(k, k);
      const sw = 1.75 * 62 / 200 * 1.6;
      const bob = f === 1 || f === 3 ? -0.6 : 0;
      ell(g, 15, 39.6, 12, 1.4); g.fillStyle = "rgba(0,0,0,.08)"; g.fill();
      g.save(); g.translate(0, bob);
      const body = () => { g.beginPath(); g.moveTo(15, 8.6); g.bezierCurveTo(24.5, 8.6, 30, 17, 30, 27); g.bezierCurveTo(30, 33.5, 28, 38.6, 24, 38.6); g.lineTo(6, 38.6); g.bezierCurveTo(2, 38.6, 0, 33.5, 0, 27); g.bezierCurveTo(0, 17, 5.5, 8.6, 15, 8.6); g.closePath(); };
      for (const [ex, ey] of [[6.4, 11.4], [23.6, 11.4]]) { circ(g, ex, ey, 3); g.fillStyle = FUR; g.fill(); g.strokeStyle = O; g.lineWidth = sw * 0.75; g.stroke(); }
      body(); g.fillStyle = FUR; g.fill(); body(); g.strokeStyle = O; g.lineWidth = sw; g.lineJoin = "round"; g.stroke();
      g.lineWidth = sw * 0.75; g.lineCap = "round"; g.beginPath(); g.moveTo(15, 8.8); g.quadraticCurveTo(15.2, 6.4, 15.9, 4.6); g.stroke();
      g.beginPath(); g.moveTo(15.9, 4.9); g.bezierCurveTo(12.9, 2.4, 9.4, 3.2, 8.9, 5.6); g.bezierCurveTo(11.4, 7, 14.3, 6.8, 15.9, 4.9); g.fillStyle = "#9bd583"; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(15.9, 5); g.bezierCurveTo(17.1, 2, 20.5, 1.2, 22.1, 3); g.bezierCurveTo(20.7, 5.4, 18.1, 6.2, 15.9, 5); g.fillStyle = "#7cc46a"; g.fill(); g.stroke();
      ell(g, 15, 36.2, 2.3, 1.5); g.fillStyle = "#ffd9a8"; g.fill(); g.lineWidth = sw * 0.45; g.stroke();   // the tail: a little pale bump low on the bum
      g.beginPath(); g.moveTo(3.2, 35.5); g.quadraticCurveTo(15, 39.5, 26.8, 35.5); g.lineTo(24, 38.6); g.lineTo(6, 38.6); g.closePath(); g.fillStyle = "#fff0dc"; g.fill();   // a hint of cream belly at the bottom
      g.restore();
      // the hind paws, pink soles towards you; in turn one kicks up (frames 1 and 3), never both
      const foot = (fx, fy, a) => { g.save(); g.translate(fx, fy); g.rotate(a); ell(g, 0, 0, 3, 1.9); g.fillStyle = "#ffc7d2"; g.fill(); g.lineWidth = sw * 0.75; g.strokeStyle = O; g.stroke();
        g.fillStyle = "#ff9fb3"; for (const [tx, ty] of [[-1.6, -0.9], [0, -1.2], [1.6, -0.9]]) { circ(g, tx, ty, 0.45); g.fill(); } g.restore(); };
      const up = f === 1 ? 0 : f === 3 ? 1 : -1;
      foot(8.4, up === 0 ? 35.4 : 38.4, up === 0 ? -0.35 : 0); foot(21.6, up === 1 ? 35.4 : 38.4, up === 1 ? 0.35 : 0);
    });
  }

  // ---------- baking ----------
  let SPR = null, WWm = null;
  const K = {};   // the baked pictures by name (also in SP, for the memory count)
  let hamLoad = null;
  function bakeAll(SP, WORLD_W) {
    bakeSeeds(); bakeScraps(); bakeRoom();
    const M = A.mips;
    for (let v = 0; v < 3; v++) { K["hhblocks" + v] = M(blocks(v)); K["hhmound" + v] = M(mound(v)); }
    K.hhseeds = M(seedHeap()); K.hhdrum = M(wheelDrum()); K.hhstand = M(wheelStand()); K.hhbottle = M(bottle());
    K.hharch0 = M(archTube("mint", 520)); K.hharch1 = M(archTube("pink", 680)); K.hharch2 = M(archTube("sky", 600)); K.hharch3 = M(archTube("lemon", 560));
    K.hhnest = M(nestFront()); K.hhbox = M(boxBack());
    for (const k in K) SP[k] = K[k];
    SP.hhroom = ROOM;
    SPR = SP; WWm = WORLD_W;
    if (!hamLoad) hamLoad = loadHamsters().catch(() => {});
  }
  async function warm(breathe) { if (hamLoad) await hamLoad; if (breathe) await breathe(); }

  // ---------- the track's things outside the tube, placed once per track ----------
  let TR = null, at = null;
  // every thing outside: k (kind), seg, X (road half-widths across), w (world width), v (variant)
  const OUT = [];
  const BYSEG = new Map();
  function put(i, k, X, w, v, o) {
    const s = mod(i, TR.N), it = Object.assign({ k, seg: s, X, w, v: v || 0 }, o || {});
    OUT.push(it); (BYSEG.get(s) || BYSEG.set(s, []).get(s)).push(it);
    return it;
  }
  // bedding scraps per piece: [X, size, picture] (2 a piece)
  let SCR = null;
  // the seed pile's seeds per piece: [X, size, kind, angle]
  let PILE = null;
  function setTrack(T) {
    TR = T; at = T.stretch; OUT.length = 0; BYSEG.clear(); seed = 77;
    const N = T.N;
    SCR = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) {
      const sd = rnd() < 0.5 ? -1 : 1, X = sd * (1.9 + Math.pow(rnd(), 1.2) * 14), sz = 300 + rnd() * 320;
      SCR[i * 6 + k * 3] = X; SCR[i * 6 + k * 3 + 1] = sz; SCR[i * 6 + k * 3 + 2] = (rnd() * 12) | 0;
    }
    PILE = new Float32Array(N * 12);
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) {
      const onT = rnd() < 0.15, X = onT ? rnd() * 1.8 - 0.9 : (rnd() < 0.5 ? -1 : 1) * (1.15 + rnd() * 9);
      PILE[i * 12 + k * 4] = X; PILE[i * 12 + k * 4 + 1] = onT ? 190 : 260 + rnd() * 120; PILE[i * 12 + k * 4 + 2] = rnd() < 0.12 ? 1 : 0; PILE[i * 12 + k * 4 + 3] = (rnd() * 8) | 0;
    }
    const home = (i, X, v) => put(i, "home", X, HOME_W * (0.9 + rnd() * 0.25), v);
    // SNACK BOWL START: the giant snack bowl by the line, a seed heap, chew blocks, homes further off
    put(at.start + 18, "bowl", 6.2, BOWL_W); put(at.start + 40, "seeds", -4.6, 2600); put(at.start + 62, "blocks", -4.2, 1500, 0);
    home(at.start + 76, 9.5, 3); put(at.start + 86, "mound", 4.2, 3000, 1);
    put(N - 40, "blocks", 4.4, 1500, 1); home(N - 60, -8, 4); put(N - 24, "mound", -4, 2600, 0); put(N - 70, "arch", 6, 9000, 0, { span: 5 });
    // HAMSTER HOMES: a home every so often on both sides (a hamster in every door), varied in size, colour and spacing
    for (let i = at.homes + 6, n = 0; i < at.side - 4; i += 16 + ((n * 7) % 9), n++) home(i, (n % 2 ? -1 : 1) * (4.4 + ((n * 3) % 4) * 0.9), n % 5);
    put(at.homes + 50, "seeds", 9, 2600); put(at.homes + 96, "blocks", -9.5, 1700, 2);
    // SIDE BY SIDE: the hamster's clear tube on your right (drawn on its own); on the left, bedding heaps and homes
    for (let i = at.side + 10, n = 0; i < at.cork; i += 24 + (n % 3) * 6, n++) { if (n % 2) put(i, "mound", -(4 + (n % 3)), 2600 + (n % 2) * 500, n % 3); else home(i, -(5 + (n % 3) * 1.2), (n + 2) % 5); }
    put(at.side + 70, "arch", 10, 11000, 1, { span: 6 }); put(at.side + 120, "blocks", 11, 1600, 0);
    // THE CORKSCREW: the clear legs that hold it up, the playpen far below
    for (let i = at.cork + 8, n = 0; i < at.deck + 64; i += 22, n++) { put(i, "leg", -1.9, 0, 0); put(i + 11, "leg", 1.9, 0, 0); }
    for (let i = at.cork + 20, n = 0; i < at.deck; i += 30, n++) { if (n % 2) home(i, (n % 4 < 2 ? 1 : -1) * (7 + (n % 3) * 2), n % 5); else put(i, "mound", (n % 4 < 2 ? -1 : 1) * (8 + n % 4), 3400, n % 3); }
    put(at.cork + 150, "arch", -12, 10000, 2, { span: 6 });
    // THE CROSSOVER: a tube crossing over yours on the top deck (drawn on its own), homes far below
    home(at.deck + 30, -9, 2); home(at.deck + 20, 10, 0); put(at.deck + 44, "bowl", 7.5, BOWL_W * 0.9);
    // the Cross Junction: the four-way hub (drawn on its own), legs
    for (let i = at.junc + 4; i < T.LIP - 8; i += 22) { put(i, "leg", -1.9, 0, 0); put(i + 11, "leg", 1.9, 0, 0); }
    home(at.junc + 40, 9, 1); put(at.junc + 70, "mound", -9, 3200, 2);
    // THE WHEEL LOOP: the giant wheel beside you (it keeps pace with you round the loop: see wheelAt), homes, heaps
    put(at.store + 20, "blocks", 5, 1600, 2); home(at.store + 50, -6.5, 1); home(at.store + 76, 7.5, 4);
    for (let i = at.loop - 20, n = 0; i < at.loopEnd + 20; i += 26, n++) { if (n % 2) home(i, -(6 + (n % 3)), (n + 3) % 5); else put(i, "mound", -(5 + n % 3), 3000, n % 3); }
    put(at.loop + 120, "arch", -14, 9000, 3, { span: 6 });
    // THE DRIP BRIDGE: the water bottle on its stand, its spout over your tube, dripping; the bedding far below
    put(at.bridge + 58, "bottle", -2.3, 6600);
    for (let i = at.drip + 10, n = 0; i < at.chute; i += 28, n++) { if (n % 2) home(i, (n % 4 < 2 ? 1 : -1) * (7 + n % 3), n % 5); else put(i, "mound", (n % 4 < 2 ? -1 : 1) * (6 + n % 3), 3200, n % 3); }
    for (const k of [6, 104]) { put(at.bridge + k, "leg", -1.9, 0, 0); put(at.bridge + k, "leg", 1.9, 0, 0); }
    // THE CHUTE: down past an arch and the homes
    put(at.chute + 50, "arch", 7, 10000, 0, { span: 6 }); home(at.chute + 90, -6, 2); put(at.chute + 120, "blocks", 5, 1500, 1);
    // THE NEST ROOM: the big home's front (the tube goes in at its door); inside, a hamster napping in the bedding
    put(at.nest, "nest", 0, NEST_W);
    put(at.nest + 62, "nap", 3.4, 4100);
    // THE BURROW S: the bedding pile packed against the plastic both sides
    for (let i = at.burrow, n = 0; i < at.home - 4; i += 5, n++) for (const sd of [-1, 1]) put(i + (sd > 0 ? 2 : 0), "mound", sd * (2.2 + ((n * 5 + (sd > 0 ? 2 : 0)) % 4) * 0.35), 3200 + ((n * 3) % 4) * 500, (n + (sd > 0 ? 1 : 0)) % 3);
    // sorted far to near within a piece is not needed (one or two a piece); the frame walks the pieces far to near
  }

  // ---------- one frame ----------
  // sky() starts the frame, segment() notes each road piece the game draws (near to far), haze() draws it all
  const VIS = new Array(260); let nVis = 0;
  let fW = 0, fH = 0, fHz = 0, skyX0 = 0, raceNow = 0;
  function sky(g, W, H, horizon, skyX) {
    nVis = 0; fW = W; fH = H; fHz = horizon; skyX0 = skyX || 0;
    g.fillStyle = "#fde3cf"; g.fillRect(-4, -4, W + 8, H + 8);
    if (!ROOM) { bakeSeeds(); bakeScraps(); bakeRoom(); }
  }
  function segment(g, s, p1, p2) { if (nVis < VIS.length) VIS[nVis++] = s; }
  const u1 = (s) => s.p1.screen.w / RW;   // screen px per world unit (across) at a piece's near end
  const floorY = (s) => s.p1.screen.y + (s.p1.world.y - s.floorY) * u1(s);
  const okSeg = (s) => s.p1.camera.z > NEAR + 2;
  const pick = (m, w) => A.pick(m, w * DPRn);
  let DPRn = 1;
  function img(g, m, cx, by, w, foot) {   // a baked picture, its foot (a share of its height) at by
    if (!m) return; const c = pick(m, w); if (!c) return; const h = w * c.height / c.width;
    g.drawImage(c, cx - w / 2, by - h * (foot == null ? 1 : foot), w, h);
  }

  // the roll angle for where the camera is (eased in and out over the loop); none with reduced motion
  let rollA = 0;
  function rollFor(z) { return RM || !TR || !TR.rollAt ? 0 : TR.rollAt(z); }

  function haze(g, W, H, horizon) {
    if (!TR || !nVis || !ROOM) return;
    DPRn = g.getTransform ? g.getTransform().a || 1 : 1;
    const now = performance.now() / 1000; raceNow = now;
    const Rc = window.__racer, me = Rc && Rc.player && Rc.player();
    const first = VIS[0], i0 = first.i;
    const camSeg = me ? TR.at(me.z) : first;
    rollA = me ? rollFor(me.z) : 0;
    // the vanishing point: the far end of the road on the screen
    let far = VIS[nVis - 1]; const vpx = far.p2.screen.x, vpy = horizon;
    // ---------- THE OUTSIDE (it alone rolls in the wheel loop) ----------
    const rolling = Math.abs(Math.sin(rollA / 2)) > 0.0005;
    g.save();
    if (rolling) { g.translate(vpx, vpy); g.rotate(rollA); g.translate(-vpx, -vpy); }
    const big = rolling ? Math.hypot(Math.max(vpx, W - vpx), Math.max(vpy, H - vpy)) + 8 : 0;
    room(g, W, H, horizon, vpx, big);
    outside(g, W, H, horizon, i0, camSeg, now);
    g.restore();
    // ---------- YOUR TUBE, then its floor (the road) ----------
    tube(g, W, H, i0, camSeg);
    roadAll(g, W, H, now);
    crossTube(g, W, H, i0, now, true);   // the Crossover's tube in front of the far end of yours
  }

  // the bedroom: the wall (the seed wallpaper), its furniture strip along the floor, the bedding floor
  let paperPat = null, paperCtx = null;
  function room(g, W, H, hz, vpx, big) {
    const x0 = big ? vpx - big : -4, x1 = big ? vpx + big : W + 4, yT = big ? hz - big : -4, yB = big ? hz + big : H + 4;
    if (!paperPat || paperCtx !== g) { paperPat = g.createPattern(PAPER, "repeat"); paperCtx = g; }
    const sc = H / 390, stripH = ROOM_H * sc * 0.62, off = mod(-skyX0 * 260 * sc, ROOM_W * sc * 0.62);
    paperPat.setTransform(new DOMMatrix([sc * 0.5, 0, 0, sc * 0.5, off, 0]));
    g.fillStyle = paperPat; g.fillRect(x0, yT, x1 - x0, hz - yT);
    // the furniture strip (it tiles round the room), its skirting board on the horizon
    const tw = ROOM_W * sc * 0.62, y = hz - stripH;
    for (let x = off - tw + (x0 > 0 ? 0 : Math.floor(x0 / tw) * tw); x < x1; x += tw) {
      if (x + tw < x0) continue;
      g.drawImage(ROOM, x, y, tw, stripH);
      const cx = x + CLOCK_X * tw / ROOM_W, cy = y + CLOCK_Y * stripH / ROOM_H, cr = CLOCK_R * stripH / ROOM_H;
      window.SCENE.kit.clock(g, CLOCK, cx, cy, cr);
    }
    // the bedding floor (its scraps lie on it, placed in the world, drawn with the outside)
    g.fillStyle = "#f5e4c6"; g.fillRect(x0, hz, x1 - x0, yB - hz);
    g.fillStyle = "rgba(201,215,236,.5)"; g.fillRect(x0, hz - 9 * sc, x1 - x0, 9 * sc);   // the playpen's low clear wall
    g.strokeStyle = "#a9bede"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, hz - 9 * sc); g.lineTo(x1, hz - 9 * sc); g.stroke();
    g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, hz); g.lineTo(x1, hz); g.stroke();
  }

  // the outside things, far to near: bedding scraps, the homes and the rest, the hamsters' tubes, the seed store
  const DRAW_FAR = 196;
  function outside(g, W, H, hz, i0, camSeg, now) {
    const N = TR.N, z = camSeg.zone;
    const inNest = z === "nest";
    for (let n = DRAW_FAR; n >= 0; n--) {
      const s = TR.segs[(i0 + n) % N]; if (!okSeg(s)) continue;
      const u = u1(s), fy = floorY(s), sx = s.p1.screen.x, fade = n > 166 ? clamp((DRAW_FAR - n) / 30, 0, 1) : 1;
      if (fade <= 0) continue;
      if (fade < 1) g.globalAlpha = fade;
      // the bedding scraps (not in the seed store, not inside the nest)
      if (n < 120 && !s.pile && !s.gap && fy < H + 40 && !(inNest && s.zone === "nest")) {
        const b = s.i * 6;
        for (let k = 0; k < 2; k++) {
          const X = SCR[b + k * 3], w = SCR[b + k * 3 + 1] * u; if (w < 1.2) continue;
          const x = sx + X * RW * u; if (x < -w || x > W + w) continue;
          g.drawImage(SCRAPS[SCR[b + k * 3 + 2]], x - w, fy - w * 0.22, w * 2, w * 0.45);
        }
      }
      const list = BYSEG.get(s.i);
      if (list) for (const it of list) drawThing(g, it, s, u, fy, sx, now, W, H, n);
      if (s.i === at.store) storeBox(g, s, u, sx, W, H);
      if (s.i === at.gap) boxFront(g, s, u, sx);
      if (fade < 1) g.globalAlpha = 1;
    }
    if (inNest || (z === "chute" && mod(at.nest - camSeg.i, N) < 6)) nestInside(g, W, H, i0);
    sideTube(g, W, H, i0, now);
    wheelThing(g, W, H, i0, now);
    crossTube(g, W, H, i0, now);
    junctionHub(g, i0);
  }
  function drawThing(g, it, s, u, fy, sx, now, W, H, n) {
    const x = sx + it.X * RW * u, w = it.w * u;
    if (w < 1.5) return;
    switch (it.k) {
      case "home": { const m = IMG.homes[it.v]; if (m) img(g, m, x, fy, w, 1); return; }
      case "bowl": if (IMG.bowl) img(g, IMG.bowl, x, fy, w, 0.95); return;
      case "blocks": img(g, K["hhblocks" + it.v], x, fy, w, 1); return;
      case "mound": img(g, K["hhmound" + it.v], x, fy + w * 0.01, w, 1); return;
      case "seeds": img(g, K.hhseeds, x, fy + w * 0.01, w, 1); return;
      case "arch": img(g, K["hharch" + it.v], x, fy, w, 0.995); return;
      case "leg": {   // a clear leg from the tube down to the bedding, a round foot on the floor
        const top = s.p1.screen.y + (R - H0) * u, lw = 260 * u;
        if (fy - top < 2) return;
        g.fillStyle = "rgba(207,227,255,.85)"; g.fillRect(x - lw / 2, top, lw, fy - top); g.strokeStyle = O; g.lineWidth = Math.max(0.8, Math.min(2.4, lw * 0.06)); g.strokeRect(x - lw / 2, top, lw, fy - top);
        ell(g, x, fy, lw * 1.4, lw * 0.3); fs(g, "#c9d7ec", Math.max(0.8, Math.min(2.4, lw * 0.06)));
        return;
      }
      case "bottle": {
        const m = K.hhbottle, c = pick(m, w), h = w * c.height / c.width, top = s.p1.screen.y - (H0 + R) * u;   // its foot on the floor far below
        g.drawImage(c, x - w * 120 / 320, fy - h, w, h);
        // the drips: one forms at the spout, falls and plinks on top of your tube
        const spx = x + (SPOUT[0] - 120) * w / 320, spy = fy - h + SPOUT[1] * h / 830, ty = Math.max(spy + 4, top), ph = (now * 0.8) % 1;
        if (!RM) {
          const dy = ph < 0.35 ? 0 : (ph - 0.35) / 0.65, dw = Math.max(1.4, w * 0.012);
          const yy = spy + (ty - spy) * dy * dy;
          if (dy < 1) { ell(g, spx, yy + dw, dw, dw * 1.35); fs(g, "#9fd3f0", Math.max(0.8, dw * 0.35)); }
          if (ph > 0.9) { const q = (ph - 0.9) / 0.1; ell(g, spx, ty, dw * (1.5 + q * 3), dw * (0.5 + q)); g.strokeStyle = "#9fd3f0"; g.lineWidth = Math.max(1, dw * 0.5); g.stroke(); }
        }
        return;
      }
      case "nest": {   // the big home's front: the tube goes in at its door
        const m = K.hhnest, c = pick(m, w), h = w * c.height / c.width;
        const cy = s.p1.screen.y - H0 * u, by = cy + DOOR_Y * h / 900;   // the door circle sits round your tube
        if (by - h > H + 40) return;
        g.drawImage(c, x - w / 2, by - h, w, h);
        // through the door: the warm nest room beyond (the tube's own tint goes over it)
        const dr = DOOR_R * 1.12 * w / 1000;
        circ(g, x, cy, dr); g.fillStyle = "#c9b4ea"; g.fill();
        circ(g, x, cy, dr * 0.75); g.fillStyle = "#b9a2e2"; g.fill();
        return;
      }
      case "nap": { const m = IMG.nap; if (m) img(g, m, x, fy + w * 0.02, w, 41.7 / 46); return; }
    }
  }

  // THE NEST ROOM from inside: the chamber's lilac walls round you, its far wall with the door out (your tube goes through)
  function nestInside(g, W, H, i0) {
    const N = TR.N;
    let out = null;   // the exit wall: where the nest zone ends
    for (let n = 0; n < 200; n++) { const s = TR.segs[(i0 + n) % N]; if (s.zone !== "nest" && n > 0 && TR.segs[(i0 + n - 1) % N].zone === "nest") { out = s; break; } }
    g.fillStyle = "#cdb9ee";
    g.beginPath(); g.rect(-W, -H, W * 3, H * 3);
    if (out && okSeg(out)) { const u = u1(out), cx = out.p1.screen.x, cy = out.p1.screen.y - H0 * u, r = R * u * 1.12; g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2); }
    g.fill("evenodd");
    if (out && okSeg(out)) {
      const u = u1(out), cx = out.p1.screen.x, cy = out.p1.screen.y - H0 * u, r = R * u * 1.12, fy = floorY(out), wl = 9 * RW * u;
      // the far wall's edges and the floor line, a round window, bedding heaped along its foot
      g.strokeStyle = O; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-10, fy + (fy - cy) * 0.9); g.lineTo(cx - wl, fy); g.lineTo(cx + wl, fy); g.lineTo(W + 10, fy + (fy - cy) * 0.9); g.stroke();
      g.beginPath(); g.moveTo(cx - wl, fy); g.lineTo(cx - wl, fy - 9000 * u); g.moveTo(cx + wl, fy); g.lineTo(cx + wl, fy - 9000 * u); g.stroke();
      g.fillStyle = "#b9a2e2"; g.beginPath(); g.moveTo(-10, H + 10); g.lineTo(-10, fy + (fy - cy) * 0.9); g.lineTo(cx - wl, fy); g.lineTo(cx + wl, fy); g.lineTo(W + 10, fy + (fy - cy) * 0.9); g.lineTo(W + 10, H + 10); g.closePath(); g.fill();
      circ(g, cx - wl * 0.55, cy - r * 1.6, r * 0.32); fs(g, "#fff4e4", 2);
      for (const [dx, k] of [[-0.75, 0], [0.72, 1], [-0.35, 2]]) img(g, K["hhmound" + k], cx + dx * wl, fy + 4, 4200 * u, 1);
    }
    // the bedding heaped round the chamber, and the napping hamster (drawn again here, over the chamber)
    for (let n = 120; n >= 0; n--) {
      const s = TR.segs[(i0 + n) % N]; if (s.zone !== "nest" || !okSeg(s)) continue;
      const list = BYSEG.get(s.i); if (!list) continue;
      for (const it of list) if (it.k === "nap") { const u = u1(s), x = s.p1.screen.x + it.X * RW * u, fy = floorY(s), w = it.w * u; img(g, K.hhmound1, x - w * 0.1, fy + w * 0.06, w * 1.5, 1); img(g, IMG.nap, x, fy + w * 0.02, w, 41.7 / 46); }
    }
  }

  // ---------- the tube beside yours (Side by Side): clear plastic, a hamster running along it ahead of you ----------
  const SIDE_X = 3.8, SIDE_RING = [0, "rgba(201,215,236,.45)"];
  const P1x = new Float32Array(260), P1y = new Float32Array(260), P1r = new Float32Array(260);
  let sideH = -1, sideSeen = -1, sideStepD = 0, lastNow = 0;
  function sideTube(g, W, H, i0, now) {
    const N = TR.N, a0 = at.side - 4, a1 = at.cork - 6;
    const dA = mod(a0 - i0, N), dB = mod(a1 - i0, N);
    if (dA > 200 && dB > 200 && !(mod(i0 - a0, N) < a1 - a0)) return;
    // its rings (every 4 pieces) as screen circles, near to far, for the tint and the outline
    let m = 0;
    for (let n = 0; n < 200 && m < 250; n += 2) {
      const s = TR.segs[(i0 + n) % N], k = mod(s.i - a0, N); if (k > a1 - a0) continue; if (!okSeg(s)) continue;
      const u = u1(s); P1x[m] = s.p1.screen.x + SIDE_X * RW * u; P1y[m] = s.p1.screen.y - H0 * u; P1r[m] = R * u; m++;
    }
    if (m < 2) return;
    // the hamster: running ahead of you down its tube, always forwards (it trots on at its own pace, a little ahead)
    const me = window.__racer && __racer.player && __racer.player(), dt = Math.min(0.1, Math.max(0, now - lastNow)); lastNow = now;
    if (me) {
      const pd = me.z / TR.SEG, ip = mod(Math.floor(pd), N), inZone = mod(ip - (at.side - 120), N) < (a1 - at.side + 120);
      if (!inZone) { sideH = -1; }
      else {
        const rel = mod(ip - a0 + N / 2, N) - N / 2, want = rel + (pd % 1) + 26;   // (signed: you may still be before its tube)
        if (sideH < 0) sideH = Math.max(want, 20);
        const gap = want - sideH, v = clamp(42 + gap * 3, 30, 70);   // pieces a second
        const step = v * dt; sideH += step; sideStepD += step;
      }
    }
    const T = TUBES.clear;
    // its tint: the union of its cross-sections, one flat fill (never stacked)
    g.beginPath();
    for (let q = 0; q < m; q++) { g.moveTo(P1x[q] + P1r[q], P1y[q]); g.arc(P1x[q], P1y[q], P1r[q], 0, Math.PI * 2); }
    for (let q = 0; q + 1 < m; q++) { g.moveTo(P1x[q], P1y[q] - P1r[q]); g.lineTo(P1x[q + 1], P1y[q + 1] - P1r[q + 1]); g.lineTo(P1x[q + 1], P1y[q + 1] + P1r[q + 1]); g.lineTo(P1x[q], P1y[q] + P1r[q]); g.closePath(); }
    g.fillStyle = "rgba(225,234,247,.42)"; g.fill();
    // the far rings, the hamster, the near rings
    const hd = sideH >= 0 ? sideH : -9;
    let hamQ = -1;
    for (let q = m - 1; q >= 0; q--) {
      const s = TR.segs[(i0 + q * 2) % N], k = mod(s.i - a0, N);
      if (hamQ < 0 && k < hd) { hamQ = q; hamster(g, i0, hd + a0); }
      if (k % 16 > 1) continue;
      ringAt(g, P1x[q], P1y[q], P1r[q], SIDE_RING, 0.035);
    }
    if (hamQ < 0 && hd >= 0) hamster(g, i0, hd + a0);
    // its top and bottom edges, a highlight streak along it
    g.strokeStyle = O; g.lineWidth = 1.6; g.beginPath();
    for (let q = 0; q < m; q++) { if (q) g.lineTo(P1x[q], P1y[q] - P1r[q]); else g.moveTo(P1x[q], P1y[q] - P1r[q]); } g.stroke();
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 3; g.beginPath();
    for (let q = 0; q < m; q++) { const x = P1x[q] - P1r[q] * 0.55, y = P1y[q] - P1r[q] * 0.78; if (q) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
    function hamster(g2, i00, segF) {   // the back view, its feet at the side tube's floor
      const i = Math.floor(segF), s = TR.segs[mod(i, N)]; if (!okSeg(s) || !IMG.back.length) return;
      const pc = segF - i, s2 = TR.segs[mod(i + 1, N)], u = u1(s) + (u1(s2) - u1(s)) * pc;
      const x = s.p1.screen.x + (s2.p1.screen.x - s.p1.screen.x) * pc + SIDE_X * RW * u, y = s.p1.screen.y + (s2.p1.screen.y - s.p1.screen.y) * pc;
      const fr = Math.floor(sideStepD / 3) % 4;
      img(g2, IMG.back[fr], x, y + (R - H0) * u * 0.55, 2700 * u, 0.94);
    }
  }
  function ringAt(g, x, y, r, T, th) {   // a coupler ring: a band of the tube's ring colour between two circles
    if (r < 0.8 || r > 6000) return;
    g.beginPath(); g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); g.moveTo(x + r * (1 - th), y); g.arc(x, y, r * (1 - th), 0, Math.PI * 2, true);
    g.fillStyle = T[1]; g.fill();
    g.strokeStyle = O; g.lineWidth = clamp(r * 0.016, 0.6, 3.2); g.beginPath(); g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }

  // ---------- THE GIANT WHEEL: beside the loop tube; it keeps pace with you round the loop ----------
  let wheelSpin = 0, wheelStep = 0;
  function wheelThing(g, W, H, i0, now) {
    const me = window.__racer && __racer.player && __racer.player(); if (!me) return;
    const N = TR.N, pd = me.z / TR.SEG, ip = mod(pd, N);
    // where the wheel stands: at loop + 34 ahead until you reach the loop, then it keeps 34 ahead of you, then it stays
    let wz;
    if (ip >= at.loop && ip < at.loopEnd) wz = ip + 34; else if (mod(ip - at.loopEnd, N) < 200) wz = at.loopEnd + 34; else wz = at.loop + 34;
    const d = mod(wz - i0, N); if (d > 190) return;
    const i = Math.floor(wz), s = TR.segs[mod(i, N)]; if (!okSeg(s)) return;
    const pc = wz - i, s2 = TR.segs[mod(i + 1, N)], u = u1(s) + (u1(s2) - u1(s)) * pc;
    const x = s.p1.screen.x + (s2.p1.screen.x - s.p1.screen.x) * pc + 5.4 * RW * u, fy = floorY(s);
    const r = 4600 * u, cy = fy - r * (826 - 380) / 290 * 1.0;
    if (d > 166) g.globalAlpha = clamp((196 - d) / 30, 0, 1);
    const st = K.hhstand, cs = pick(st, r * 760 / 290), sw = r * 760 / 290, sh = sw * cs.height / cs.width;
    g.drawImage(cs, x - sw / 2, cy - 380 * sh / 830, sw, sh);
    const dt = Math.min(0.1, Math.max(0, now - (wheelThing.t || now))); wheelThing.t = now;
    if (!RM) { wheelSpin += dt * 1.3; wheelStep += dt * 1.3 * 290 / 40; }
    const cd = pick(K.hhdrum, r * 2 * 620 / 580), dw = r * 2 * 620 / 580;
    g.save(); g.translate(x, cy); g.rotate(wheelSpin); g.drawImage(cd, -dw / 2, -dw / 2, dw, dw); g.restore();
    // the hamster running in the drum, at its bottom, facing the way it runs (the drum turns under its paws)
    if (IMG.gold.length) { const fr = Math.floor(wheelStep) % 4; img(g, IMG.gold[fr], x, cy + r * 0.86, r * 0.92, 41.7 / 46); }
    g.globalAlpha = 1;
  }

  // ---------- THE CROSSOVER: another tube crosses yours at eye level, a hamster trotting through it, left to right ----------
  // (a four-way crossing: the lilac tube runs across your view at the height of your own tube; you see it, and its
  // hamster, through your clear plastic as you come up to it. The hamster's walk goes with your approach, always
  // forwards: it trots across in front of you while you're still far off and is over to the right long before you pass.)
  let crossX = -10, crossStep = 0, crossLap = -1, crossL = -7, crossR = 3.5;
  function crossTube(g, W, H, i0, now, inner) {   // inner: again after your tube and road, in the crossing's opening
    const N = TR.N, ci = at.deck + 56, d = mod(ci - i0, N); if (d > 196 || d < 3) return;
    const s = TR.segs[ci % N]; if (!okSeg(s)) return;
    const me = window.__racer && __racer.player && __racer.player(), lap = me ? Math.floor(me.d / TR.LEN) : 0;
    const u = u1(s), cx = s.p1.screen.x, cy = s.p1.screen.y - H0 * u, r = R * 0.8 * u, yt = cy - r, yb = cy + r, x0 = -W, x1 = W * 2;
    // the hamster: from the left (when it first shows) to the right (by the time you're 50 pieces off), never back
    // (it sets off as you come round onto the straight and is across by the time you're 30 pieces off)
    if (!inner && (lap !== crossLap || d > 160)) { crossLap = lap; crossX = crossL; }
    const want = crossL + (crossR - crossL) * clamp((150 - d) / 115, 0, 1);
    if (inner) { g.save(); g.beginPath(); g.arc(cx, cy, R * u, 0, Math.PI * 2); g.clip(); g.beginPath(); g.rect(-W, -H, W * 3, s.p1.screen.y + H); g.clip(); }
    else if (want > crossX) { crossStep += (want - crossX) * RW / 900; crossX = want; }
    const fa = d > 166 ? clamp((196 - d) / 30, 0, 1) : 1; if (fa < 1) g.globalAlpha = fa;
    // the plastic: one flat tint, its floor, coupler rings side-on (every 3 road widths), its edges
    g.fillStyle = "rgba(205,186,242,.74)"; g.fillRect(x0, yt, x1 - x0, yb - yt);
    const fl = cy + r * 0.62; g.fillStyle = "#e7defa"; g.fillRect(x0, fl, x1 - x0, yb - fl);
    g.strokeStyle = O; g.lineWidth = clamp(r * 0.02, 0.8, 2.4);
    for (let X = -15; X <= 15; X += 3) { const x = cx + X * RW * u; if (Math.abs(X) < 2) continue; rr(g, x - r * 0.07, yt - r * 0.06, r * 0.14, (yb - yt) + r * 0.12, r * 0.05); g.fillStyle = "#b9a6e6"; g.fill(); g.stroke(); }
    g.lineWidth = clamp(r * 0.025, 1, 2.8); g.beginPath(); g.moveTo(x0, yt); g.lineTo(x1, yt); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke();
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x0, yt + r * 0.18, x1 - x0, r * 0.1);
    if (inner) { ringAt(g, cx, cy, R * u, CROSS_RING, 0.07); g.restore(); }   // the crossing's collar round your tube
    // the hamster, solid, trotting on its floor (drawn over the plastic, and over the far end of your tube, so it reads)
    if (IMG.side.length) { const fr = Math.floor(crossStep) % 4, hx = cx + crossX * RW * u; img(g, IMG.side[fr], hx, fl + r * 0.06, 3700 * u, 41.7 / 46); }
    if (fa < 1) g.globalAlpha = 1;
  }
  const CROSS_RING = [0, "#b9a6e6"];
  // ---------- the Cross Junction's four-way hub: a fat lemon coupler, its side arms capped ----------
  function junctionHub(g, i0) {
    const N = TR.N, hi = at.junc + 46, d = mod(hi - i0, N); if (d > 190 || d < 2) return;
    const s = TR.segs[hi % N]; if (!okSeg(s)) return;
    const u = u1(s), cx = s.p1.screen.x, cy = s.p1.screen.y - H0 * u, r = R * u;
    for (const sd of [-1, 1]) {   // the side arms: short tubes going off sideways, capped
      const x = cx + sd * r * 1.02, len = r * 1.05;
      rr(g, sd < 0 ? x - len : x, cy - r * 0.78, len, r * 1.56, r * 0.12); g.fillStyle = "rgba(255,230,163,.6)"; g.fill(); g.strokeStyle = O; g.lineWidth = clamp(r * 0.014, 0.6, 2.6); g.stroke();
      ell(g, x + sd * len, cy, r * 0.16, r * 0.8); fs(g, "#f2c14e", clamp(r * 0.014, 0.6, 2.6));   // its cap
    }
  }

  // ---------- the seed store (the pantry box) ----------
  function storeBox(g, s, u, sx, W, H) {
    const fy = floorY(s), cy = s.p1.screen.y - H0 * u;
    const w = 20 * RW * u, h = w * 820 / 1200, top = fy - h * 0.95;
    if (top > H + 20) return;
    const c = pick(K.hhbox, w);
    // the back wall, the next tube's mouth cut through it (the tube is drawn over by its own rings and tint)
    g.save(); g.beginPath(); g.rect(sx - w / 2, top, w, h); g.moveTo(sx + R * u * 1.12, cy); g.arc(sx, cy, R * u * 1.12, 0, Math.PI * 2, true); g.clip();
    g.drawImage(c, sx - w / 2, top, w, h); g.restore();
    circ(g, sx, cy, R * u * 1.12); g.strokeStyle = O; g.lineWidth = clamp(u * 40, 1, 3); g.stroke();
    // the side walls: from the front of the box (under the lip) to the back, flat panels
    const fs0 = TR.segs[mod(at.gap, TR.N)]; if (!okSeg(fs0)) return;
    const uf = u1(fs0), ffy = floorY(fs0), fx = fs0.p1.screen.x, wf = 20 * RW * uf, hf = wf * 820 / 1200;
    for (const sd of [-1, 1]) {
      g.beginPath(); g.moveTo(fx + sd * wf / 2, ffy); g.lineTo(sx + sd * w / 2, fy); g.lineTo(sx + sd * w / 2, top); g.lineTo(fx + sd * wf / 2, ffy - hf * 0.95); g.closePath();
      fs(g, boxSide(sd), 2);
    }
  }
  function boxFront(g, s, u, sx) {   // the front wall under the lip: you hop over it
    const fy = floorY(s), w = 20 * RW * u, top = s.p1.screen.y + 500 * u;
    g.beginPath(); g.rect(sx - w / 2, top, w, fy - top); fs(g, "#f0cd98", 2.4);
    g.fillStyle = "rgba(122,78,50,.12)"; g.fillRect(sx - w / 2, top, w, (fy - top) * 0.12);
  }

  // ---------- YOUR TUBE: flat tints (one a tube piece), deeper tints far down it, couplers, highlights ----------
  const BX = new Float32Array(64), BY = new Float32Array(64), BR = new Float32Array(64), BK = new Array(64);
  const RX = new Float32Array(260), RY = new Float32Array(260), RR = new Float32Array(260), RK = new Array(260);
  function tube(g, W, H, i0, camSeg) {
    const N = TR.N;
    // the boundaries ahead: where one tube piece meets the next (or the open air of the seed store)
    let nb = 0, cur = camSeg.tube ? camSeg.sec : -2, nr = 0;
    BK[0] = camSeg.tube;
    for (let n = 0; n < 200; n++) {
      const s = TR.segs[(i0 + n) % N];
      const sec = s.tube ? s.sec : -2;
      if (okSeg(s)) {
        const u = u1(s);
        if (sec !== cur && nb < 63) { nb++; BX[nb] = s.p1.screen.x; BY[nb] = s.p1.screen.y - H0 * u; BR[nb] = R * u; BK[nb] = s.tube; }
        if (s.tube && nr < 259) { RX[nr] = s.p1.screen.x; RY[nr] = s.p1.screen.y - H0 * u; RR[nr] = R * u; RK[nr] = s; nr++; }
      } else if (sec !== cur && nb < 63) { BK[nb] = s.tube; }   // a boundary right behind the camera: this piece's tube is the first
      cur = sec;
    }
    // the tints: the region round the nearest boundary in the first tube's colour, then each ring between boundaries
    for (let b = 0; b <= nb; b++) {
      const k = BK[b]; if (!k) continue;
      g.beginPath();
      if (b === 0) g.rect(-W, -H, W * 3, H * 3); else { g.moveTo(BX[b] + BR[b], BY[b]); g.arc(BX[b], BY[b], BR[b], 0, Math.PI * 2); }
      if (b < nb) { g.moveTo(BX[b + 1] + BR[b + 1], BY[b + 1]); g.arc(BX[b + 1], BY[b + 1], BR[b + 1], 0, Math.PI * 2, true); }
      g.fillStyle = TINT[k]; g.fill("evenodd");
    }
    // deeper down the tube you look through more plastic: two soft deeper tints round the far end
    for (const dd of [30, 72]) {
      const q = Math.min(nr - 1, Math.floor(dd / 1)); if (q < 1) continue;
      let j = -1; for (let r = 0; r < nr; r++) if (RK[r].i === (i0 + dd) % N) { j = r; break; }
      if (j < 0) continue;
      const k = RK[j].tube; g.beginPath(); g.moveTo(RX[j] + RR[j], RY[j]); g.arc(RX[j], RY[j], RR[j], 0, Math.PI * 2); g.fillStyle = TINT[k + "D"]; g.fill();
    }
    // the couplers every 8 pieces (a fatter one where two tube pieces join, a rim at an open mouth), far to near
    for (let r = nr - 1; r >= 0; r--) {
      const s = RK[r], T = TUBES[s.tube], rad = RR[r];
      if (rad > 5000) continue;
      const prev = TR.segs[mod(s.i - 1, N)], next = TR.segs[mod(s.i + 1, N)];
      const join = prev.sec !== s.sec || !prev.tube, mouth = !next.tube;
      if (join || mouth) {
        const t1 = join && !prev.tube ? 0.12 : 0.1;
        g.beginPath(); g.moveTo(RX[r] + rad * 1.05, RY[r]); g.arc(RX[r], RY[r], rad * 1.05, 0, Math.PI * 2); g.moveTo(RX[r] + rad * (1 - t1), RY[r]); g.arc(RX[r], RY[r], rad * (1 - t1), 0, Math.PI * 2, true);
        g.fillStyle = join && prev.tube ? TUBES[prev.tube][1] : T[1]; g.fill("evenodd");
        g.strokeStyle = O; g.lineWidth = clamp(rad * 0.018, 0.6, 3.4);
        g.beginPath(); g.moveTo(RX[r] + rad * 1.05, RY[r]); g.arc(RX[r], RY[r], rad * 1.05, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.moveTo(RX[r] + rad * (1 - t1), RY[r]); g.arc(RX[r], RY[r], rad * (1 - t1), 0, Math.PI * 2); g.stroke();
        continue;
      }
      if (s.i % 8 !== 0) continue;
      g.beginPath(); g.moveTo(RX[r] + rad, RY[r]); g.arc(RX[r], RY[r], rad, 0, Math.PI * 2); g.moveTo(RX[r] + rad * 0.955, RY[r]); g.arc(RX[r], RY[r], rad * 0.955, 0, Math.PI * 2, true);
      g.fillStyle = T[1]; g.fill("evenodd");
      g.strokeStyle = T[2]; g.lineWidth = clamp(rad * 0.012, 0.5, 2.4); g.beginPath(); g.moveTo(RX[r] + rad * 0.955, RY[r]); g.arc(RX[r], RY[r], rad * 0.955, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = O; g.lineWidth = clamp(rad * 0.014, 0.5, 2.8); g.beginPath(); g.moveTo(RX[r] + rad, RY[r]); g.arc(RX[r], RY[r], rad, 0, Math.PI * 2); g.stroke();
    }
    // flat highlight streaks along the plastic (the window's light, up and to the left)
    streak(g, nr, 2.04, 2.16, "rgba(255,255,255,.5)");
    streak(g, nr, 2.27, 2.31, "rgba(255,255,255,.5)");
    streak(g, nr, 0.98, 1.05, "rgba(255,255,255,.32)");
  }
  function streak(g, nr, a1, a2, col) {
    if (nr < 3) return;
    const c1 = Math.cos(a1) * 0.985, s1 = Math.sin(a1) * 0.985, c2 = Math.cos(a2) * 0.985, s2 = Math.sin(a2) * 0.985;
    g.beginPath(); let started = false, last = -1;
    for (let r = 0; r < nr; r++) { if (RR[r] > 5000) continue; const x = RX[r] + c1 * RR[r], y = RY[r] - s1 * RR[r]; if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y); last = r; }
    for (let r = last; r >= 0; r--) { if (RR[r] > 5000) continue; g.lineTo(RX[r] + c2 * RR[r], RY[r] - s2 * RR[r]); }
    g.closePath(); g.fillStyle = col; g.fill();
  }

  // ---------- the road: the tube's own floor, far to near (the seed pile's packed track in the seed store) ----------
  function quad(g, p1, p2, a, b, col) {
    g.fillStyle = col; g.beginPath(); g.moveTo(p1.x + a * p1.w, p1.y); g.lineTo(p1.x + b * p1.w, p1.y); g.lineTo(p2.x + b * p2.w, p2.y - 0.7); g.lineTo(p2.x + a * p2.w, p2.y - 0.7); g.closePath(); g.fill();
  }
  function roadAll(g, W, H, now) {
    for (let n = nVis - 1; n >= 0; n--) {
      const s = VIS[n], p1 = s.p1.screen, p2 = s.p2.screen, i = s.i;
      if (s.gap) continue;
      if (s.pile) {   // the seed pile: seed-grey all round, the packed track across it, seeds strewn
        g.fillStyle = (i >> 1) % 2 ? "#b7a99c" : "#ab9d90"; g.fillRect(-4, p2.y - 0.7, W + 8, p1.y - p2.y + 0.7);
        quad(g, p1, p2, -1.08, 1.08, (i >> 1) % 2 ? "#e9d3a6" : "#e3cb9b");
        quad(g, p1, p2, -1.12, -1.08, O); quad(g, p1, p2, 1.08, 1.12, O);
        continue;
      }
      const T = TUBES[s.tube] || TUBES.honey;
      quad(g, p1, p2, -1.5, 1.5, T[4]);
      quad(g, p1, p2, -1.0, 1.0, (i >> 2) % 2 ? T[3] : T[4]);
      const kc = (i >> 1) % 2 ? T[1] : CREAM;
      quad(g, p1, p2, -1.1, -1.0, kc); quad(g, p1, p2, 1.0, 1.1, kc);
      if (p1.w > 1) { const o = Math.max(0.6 / p1.w, 0.012); quad(g, p1, p2, -1.1 - o, -1.1, O); quad(g, p1, p2, 1.1, 1.1 + o, O); quad(g, p1, p2, -1.5 - o, -1.5, O); quad(g, p1, p2, 1.5, 1.5 + o, O); }
      if ((i >> 2) % 2 === 0) quad(g, p1, p2, -0.025, 0.025, T[1]);
      if (i === TR.START || i === TR.START + 1) {   // the start line: a checker across the lane
        const cells = 8; for (let c = 0; c < cells; c++) quad(g, p1, p2, -1 + c * 2 / cells, -1 + (c + 1) * 2 / cells, (c + i) % 2 ? O : CREAM);
      }
      if (i % 8 === 0) {   // a coupler's seam across the floor
        quad(g, p1, p2, -1.5, 1.5, T[1]);
      }
      if (padAt && padAt.has(i)) pads(g, s, p1, p2);
    }
    // the seed pile's seeds, far to near (and a few husks on the track)
    for (let n = Math.min(nVis - 1, 60); n >= 0; n--) {
      const s = VIS[n]; if (!s.pile) continue;
      const p1 = s.p1.screen, u = p1.w / RW, b = s.i * 12;
      for (let k = 0; k < 3; k++) {
        const w = PILE[b + k * 4 + 1] * u; if (w < 1.4) continue;
        const x = p1.x + PILE[b + k * 4] * RW * u; if (x < -w || x > W + w) continue;
        g.drawImage(SEEDS[PILE[b + k * 4 + 2]][PILE[b + k * 4 + 3]], x - w * 0.6, p1.y - w * 1.0, w * 1.2, w * 1.2);
      }
    }
  }
  // boost pads (down the chute): a bright cream arrow plate
  let padAt = null;
  function pads(g, s, p1, p2) {
    for (const q of padAt.get(s.i)) {
      const x = q.p.x, a = x - 0.3, b = x + 0.3;
      quad(g, p1, p2, a, b, q.k % 2 ? "#ffd45e" : "#fff0b8");
      if (q.k === 1 && p1.w > 6) { quad(g, p1, p2, x - 0.12, x + 0.12, "#f4ad62"); }
    }
  }
  const setTrack0 = setTrack;
  function setTrackAll(T) {
    setTrack0(T);
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
    splash = null; wasAir = false;
  }

  // ---------- the seed splash: you land in the seed pile and sunflower seeds fly over your screen ----------
  // the Party Popper's own cover layout (game.js coverList: thick round the edges and the top, thin over the road ahead),
  // seeds instead of confetti, about 0.9 s, then they fall away. You only (the friends drive on). Reduced motion: a few
  // seeds drifting down, softly.
  let splash = null, wasAir = false;
  const SPLASH_T = 0.9;
  function fx(g, o) {
    const Rc = window.__racer, me = Rc && Rc.player && Rc.player(); if (!me || !TR) return;
    const s = TR.at(me.z), air = !!me.air;
    if (wasAir && !air && o.live && (s.pile || s.zone === "pile")) startSplash();
    wasAir = air;
    if (!splash) return;
    const now = performance.now() / 1000, dt = Math.min(0.05, Math.max(0, now - splash.last)); splash.last = now;
    if (o.live) splash.t += dt;
    const t = splash.t; if (t > SPLASH_T) { splash = null; return; }
    const a = clamp(Math.min(t / 0.08, (SPLASH_T - t) / 0.35), 0, 1), S = Math.max(o.W, o.H * 1.6);
    g.save(); g.globalAlpha = a;
    for (const c of splash.list) {
      if (o.live) { c.y += (c.vy + t * 0.5) * dt; c.x += c.vx * dt; c.rot += c.vr * dt; }
      const sz = c.s * S * 1.25, x = c.x * o.W, y = c.y * o.H;
      g.save(); g.translate(x, y); g.rotate(c.rot); g.drawImage(SEEDS[c.k][0], -sz / 2, -sz / 2, sz, sz); g.restore();
    }
    g.restore();
  }
  function startSplash() {
    const Rc = window.__racer; let list = Rc && Rc.coverList ? Rc.coverList() : null;
    if (!list) return;
    list = list.filter((c) => !((c.y > 0.45 && (c.x < 0.24 || c.x > 0.8)) || c.y < 0.17 || (c.x < 0.34 && (c.s * 1000 | 0) % 3 === 0)));   // the buttons and the top bar stay clear
    if (RM) list = list.filter((c, n) => n % 6 === 0);
    list.forEach((c, n) => { c.k = n % 7 === 0 ? 1 : n % 11 === 0 ? 2 : 0; if (RM) { c.vr *= 0.3; c.vx *= 0.3; } });
    list.sort((p, q) => p.s - q.s);
    splash = { t: 0, last: performance.now() / 1000, list };
    try { if (window.SND && SND.seedRattle) SND.seedRattle(); } catch (e) { /* no matter */ }
    try { if (window.cozyHaptic) window.cozyHaptic("light"); else if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(20); } catch (e) { /* no matter */ }
  }

  // ---------- the menu card's little picture (only if the real card picture can't load) ----------
  function card(w, h) {
    return bake(w, h, (g) => {
      g.fillStyle = "#fde3cf"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5e4c6"; g.fillRect(0, h * 0.55, w, h * 0.45);
      for (const [r, col] of [[0.62, "#ffd89a"], [0.4, "#c8ecd7"], [0.22, "#ffc9d4"]]) { circ(g, w / 2, h * 0.5, h * r); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = "#ffeccc"; g.beginPath(); g.moveTo(w * 0.47, h * 0.52); g.lineTo(w * 0.53, h * 0.52); g.lineTo(w * 0.8, h); g.lineTo(w * 0.2, h); g.closePath(); g.fill();
    }, 2);
  }

  return { bake: bakeAll, setTrack: setTrackAll, sky, haze, segment, fx, card, warm, IMG, get ready() { return IMG.ready; }, roll: () => rollA, TUBES };
})();
