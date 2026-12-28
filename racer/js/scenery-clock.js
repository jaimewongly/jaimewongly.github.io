// Toot Toot Rally: the world of Tick Tock Speedway (js/track-clock.js), a giant open pocket watch lying on a watchmaker's
// bench at golden hour. You race round its gold rim, seven laps, flat out.
// Its colours: polished gold and warm brass, the cream enamel dial, ruby jewels, blued steel, a teal leather bench mat,
// and the workshop behind in honey wood and peach plaster, the low sun in the window. Flat fills, the house brown
// outline #7a4e32, no gradients, glow or shadowBlur (the sun is a flat disc, its light flat patches on the wall).
// THE HANDS tell the REAL time (Jaime loves real clocks): each is a flat gold plate high over the dial, drawn live in
// perspective, its underside and its front edge, a slab per road piece (drawHands): the hour hand lies over the dial,
// the long minute hand reaches right out over the rim, a bridge you race under wherever the minute is, and the red
// second hand sweeps round once a minute (five beats a second, like a real watch), so you overtake it every lap. Their
// shadows lie across the road and the dial under them.
// THE OPEN LID stands up beside the home straight: a great engraved gold disc, its hinge at the case edge, laid along
// the road a column at a time (drawLid) so it is one solid wall in perspective; it runs out of the top of the view.
// THE BOW, the watch's ring, is the start arch, by the knurled crown, the gold chain lying out across the bench to its fob.
// THE BALANCE BRIDGE: on the gentle hump the dial is cut away in an oval window; the movement's wheels turn on their
// pillars either side, the escape wheel ticks and the balance wheel swings.
// Round the outside of the bends: the bench and its giant tools (a desk lamp, the screwdriver caddy, a loupe, oil cup,
// parts tins, a mainspring, spare crystals), screws and jewels dropped on the mat. Behind: the workshop wall, an arched
// window on the sunset town, a regulator clock and shelves of clocks, every one telling the real time.
window.TICKTOCK = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const GOLD = "#f6c552", GOLDL = "#ffe08a", GOLDH = "#fff1c0", GOLDD = "#dfa23c", GOLDDD = "#bd8630", BRASS = "#e6c27a", BRASSD = "#c99f58", BRASSL = "#f4dca0",
    ROSE = "#f0b590", ROSED = "#d9926c", ROSEL = "#fbd3b8", STEEL = "#d3d8e0", STEELD = "#aab2c0", STEELL = "#eef1f5", BLUE = "#6584c8", BLUED = "#4a67a6",
    RUBY = "#e0566a", RUBYD = "#b83d52", RUBYL = "#ff9fae", CREAM = "#fffaf3", DIAL = "#fbf0d9", DIALD = "#efdfbf", MAT = ["#5e9e92", "#5a998d"], MATD = "#4c867b", MATL = "#7ab4a8",
    WOOD = "#c99560", WOODD = "#a87444", WOODL = "#e0b47a", WALL = "#f6d6ab", WALLL = "#fbe5c3", WALLD = "#e9c08f", SKY = ["#f6ad86", "#f9bf8e", "#fcd197", "#ffe2a8"],
    SUN = "#ffd66e", ROOF = ["#e09a8e", "#d68b85", "#e8aa94"], SLATE = "#5d6378", SLATEL = "#7b8199", AMBER = "#f2a83c", TEAL = "#3f8f86", TEALD = "#327a72", TEALL = "#5aa79d";
  const CAPS = ["#e8735a", "#6fb8ea", "#8fd18a", "#ffd45e", "#c79ae6"];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);   // the game's camera depth (fov 100)
  const RW = 1300;                                  // the road's half width (K.roadW)
  const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const FONT = "Fredoka, Nunito, system-ui, sans-serif";
  const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(90,50,30,.18)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col, wt) {
    g.font = `${wt || 600} ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `${wt || 600} ${size}px ${FONT}`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a gear wheel's outline path: n teeth round radius r (tooth depth d), centred at x, y
  function gearPath(g, x, y, r, n, d, club) {
    g.beginPath();
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, st = Math.PI * 2 / n;
      if (club) {   // an escape wheel's hooked teeth
        g.lineTo(x + Math.cos(a0) * (r - d), y + Math.sin(a0) * (r - d));
        g.lineTo(x + Math.cos(a0 + st * 0.55) * (r + d * 0.2), y + Math.sin(a0 + st * 0.55) * (r + d * 0.2));
        g.lineTo(x + Math.cos(a0 + st * 0.72) * (r + d * 0.1), y + Math.sin(a0 + st * 0.72) * (r + d * 0.1));
        g.lineTo(x + Math.cos(a0 + st * 0.8) * (r - d), y + Math.sin(a0 + st * 0.8) * (r - d));
      } else {
        for (const [f, q] of [[0, r - d], [0.18, r - d], [0.28, r], [0.52, r], [0.62, r - d]]) g.lineTo(x + Math.cos(a0 + st * f) * q, y + Math.sin(a0 + st * f) * q);
      }
    }
    g.closePath();
  }

  // ================= the pictures (baked once, while the track is raced) =================
  // ---------- the hands, seen from below: their plan shape (lateral across the picture, along-road down it) ----------
  // HANDS: lat0..lat1 the picture's span across the road (road half-widths; the pivot near the dial's middle), w the
  // blade's width along the road (pieces), hb the underside's height over the road, th its thickness
  const HANDS = {
    hour: { lat0: 1.35, lat1: 10.2, piv: 8.6, w: 6, hb: 1950, th: 760, iw: 700, col: GOLD, dk: GOLDD, lt: GOLDL },
    minute: { lat0: -2.15, lat1: 10.2, piv: 8.6, w: 4.4, hb: 1300, th: 1150, iw: 1000, col: GOLD, dk: GOLDD, lt: GOLDL },
    second: { lat0: -2.1, lat1: 10.0, piv: 8.6, w: 1.2, hb: 2700, th: 360, iw: 1000, col: RUBY, dk: RUBYD, lt: RUBYL },
  };
  function handPlan(H, kind, face) {
    const upp = (H.lat1 - H.lat0) * RW / H.iw, IH = Math.ceil(H.w * 200 / upp) + 8, X = (lat) => (lat - H.lat0) * RW / upp, c = IH / 2;
    H.ih = IH;
    return bake(H.iw, IH, (g) => {
      const half = (IH - 8) / 2 / 1.18, xp = X(H.piv), lw = 3;
      g.beginPath();
      if (kind === "second") {   // a thin needle, a ring near the tip, a round counterweight past the pivot
        const xt = X(H.lat0) + 2, xr = X(H.lat0 + 0.8);
        g.moveTo(xt, c); g.lineTo(xr, c - half * 0.35); g.lineTo(xp, c - half * 0.5); g.lineTo(xp + 60, c - half * 0.4); g.lineTo(xp + 60, c + half * 0.4); g.lineTo(xp, c + half * 0.5); g.lineTo(xr, c + half * 0.35); g.closePath();
        fs(g, face ? H.col : H.dk, lw);
        circ(g, xr, c, half * 0.95); fs(g, face ? H.col : H.dk, lw); circ(g, xr, c, half * 0.5); g.fillStyle = face ? H.lt : H.col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        circ(g, xp + 72, c, half * 1.0); fs(g, face ? H.col : H.dk, lw);
        circ(g, xp, c, half * 0.9); fs(g, GOLD, lw);
        return;
      }
      // a spade hand: a spear tip, a spade (a pointed heart) near it, the blade widening to the pivot boss, a tail
      const xt = X(H.lat0) + 3, xs = xt + H.iw * (kind === "minute" ? 0.11 : 0.16), sw = half, bw0 = half * 0.34, bw1 = half * 0.5;
      g.moveTo(xt, c);
      g.quadraticCurveTo(xs - sw * 0.6, c - sw * 0.25, xs - sw * 0.2, c - sw * 0.92);
      g.quadraticCurveTo(xs + sw * 0.55, c - sw * 1.05, xs + sw * 0.75, c - bw0);
      g.lineTo(xp - half, c - bw1); g.lineTo(xp, c - bw1 * 1.1); g.lineTo(H.iw - 30, c - bw0 * 0.9);
      g.quadraticCurveTo(H.iw - 4, c, H.iw - 30, c + bw0 * 0.9);
      g.lineTo(xp, c + bw1 * 1.1); g.lineTo(xp - half, c + bw1); g.lineTo(xs + sw * 0.75, c + bw0);
      g.quadraticCurveTo(xs + sw * 0.55, c + sw * 1.05, xs - sw * 0.2, c + sw * 0.92);
      g.quadraticCurveTo(xs - sw * 0.6, c + sw * 0.25, xt, c);
      g.closePath();
      fs(g, face ? H.col : H.dk, lw);
      if (face) {   // the front edge: lit gold, a bright line along it
        g.beginPath(); g.moveTo(xs + sw, c - bw0 * 0.2); g.lineTo(xp - half, c - bw1 * 0.3); g.strokeStyle = H.lt; g.lineWidth = Math.max(3, bw0 * 0.5); g.stroke();
      } else {      // the underside, in its own shade: a groove down the blade, the spade's hollow, little screws
        g.beginPath(); g.moveTo(xs + sw * 0.8, c); g.lineTo(xp - half * 1.2, c); g.strokeStyle = GOLDDD; g.lineWidth = Math.max(2, bw0 * 0.3); g.stroke();
        ell(g, xs, c, sw * 0.32, sw * 0.42); g.fillStyle = GOLDDD; g.fill();
        for (const f of [0.3, 0.55, 0.8]) { circ(g, lerp(xs + sw, xp - half, f), c, Math.max(2, bw0 * 0.3)); g.fillStyle = H.col; g.fill(); }
      }
      circ(g, xp, c, half * 1.15); fs(g, face ? GOLD : GOLDD, lw);
      circ(g, xp, c, half * 0.55); g.fillStyle = RUBY; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
    }, 2);
  }

  // ---------- the open lid: the inside of a hunter case's cover, engraved (1000 x 1000, 1 px = 18 world units) ----------
  function lidArt() {
    return bake(1000, 1000, (g) => {
      const c = 500; g.translate(500, 500); g.scale(0.985, 0.985); g.translate(-500, -500);
      circ(g, c, c, 496); fs(g, GOLDD, 8);
      for (let k = 0; k < 120; k++) { const a = k / 120 * Math.PI * 2; circ(g, c + Math.cos(a) * 474, c + Math.sin(a) * 474, 9); g.fillStyle = k % 2 ? GOLDL : GOLD; g.fill(); }
      circ(g, c, c, 452); fs(g, GOLD, 6);
      // a sunburst of engraved rays from the middle (two golds, finely), then rings of leaves round the plaque
      g.save(); circ(g, c, c, 448); g.clip();
      for (let k = 0; k < 72; k += 2) { const a0 = k / 72 * Math.PI * 2, a1 = (k + 1) / 72 * Math.PI * 2; g.beginPath(); g.moveTo(c, c); g.arc(c, c, 460, a0, a1); g.closePath(); g.fillStyle = "#f9cf62"; g.fill(); }
      g.restore();
      circ(g, c, c, 330); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke();
      for (let k = 0; k < 36; k++) {   // the laurel: little leaves along the ring, pointing round it
        const a = k / 36 * Math.PI * 2, x = c + Math.cos(a) * 360, y = c + Math.sin(a) * 360;
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (k % 2 ? 0.5 : -0.5));
        g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(12, 0, 0, 22); g.quadraticCurveTo(-12, 0, 0, -22); g.closePath(); g.fillStyle = GOLDL; g.fill(); g.strokeStyle = GOLDDD; g.lineWidth = 3; g.stroke();
        g.restore();
      }
      // only the top half shows (the lid stands on its cut edge along the road), so it's all up there: the plaque, the
      // words, a little engraved train puffing along under them
      ell(g, c, c - 205, 250, 140); fs(g, GOLDL, 7);
      ell(g, c, c - 205, 228, 120); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke();
      words(g, "Tick Tock", c, c - 238, 380, 88, GOLDDD, 700);
      words(g, "SPEEDWAY", c, c - 160, 300, 44, GOLDDD, 600);
      g.save(); g.translate(c - 95, c - 26); g.scale(0.8, 0.8);
      g.lineWidth = 6; g.strokeStyle = GOLDDD; g.fillStyle = GOLDD;
      rr(g, 0, -40, 120, 50, 10); g.fill(); g.stroke();
      rr(g, 120, -78, 70, 88, 10); g.fill(); g.stroke();
      rr(g, 20, -78, 26, 40, 6); g.fill(); g.stroke();
      rr(g, 112, -92, 86, 18, 8); g.fill(); g.stroke();
      for (const x of [30, 90, 160]) { circ(g, x, 18, 20); g.fillStyle = GOLDL; g.fill(); g.stroke(); }
      for (const [x, y, r] of [[30, -100, 18], [60, -124, 22], [100, -138, 16]]) { circ(g, x, y, r); g.fillStyle = GOLDH; g.fill(); g.stroke(); }
      g.restore();
      circ(g, c, c, 496); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, 2, 458, 996, 46, 14); fs(g, GOLDD, 7); rr(g, 14, 468, 972, 10, 5); g.fillStyle = GOLDL; g.fill();   // the cut edge it stands on: the lid's thick rim
    }, 2);
  }
  function hinge() {   // the lid's hinge knuckle on the case edge (300 x 150)
    return bake(300, 150, (g) => {
      shadow(g, 150, 140, 140, 10);
      rr(g, 12, 50, 276, 90, 44); fs(g, GOLD, 6);
      for (const x of [100, 200]) { g.beginPath(); g.moveTo(x, 52); g.lineTo(x, 138); g.strokeStyle = GOLDDD; g.lineWidth = 5; g.stroke(); }
      rr(g, 30, 66, 240, 16, 8); g.fillStyle = GOLDL; g.fill();
      circ(g, 22, 95, 18); fs(g, GOLDD, 5);
    }, 2);
  }

  // ---------- the bow (the start arch), the crown, the chain and its fob ----------
  // the bow: 1000 x 900, 1 px = 6.24 world units, the posts at 2.1 road half-widths either side
  function bow() {
    return bake(1000, 900, (g) => {
      g.translate(500, 0); g.scale(0.95, 1); g.translate(-500, 0);   // a little in from the canvas's edges
      for (const x of [63, 937]) shadow(g, x, 890, 70, 9);
      // the ring: a thick round gold rod in a tall arc
      g.beginPath(); g.ellipse(500, 660, 437, 600, 0, Math.PI, 0); g.lineCap = "round";
      g.strokeStyle = O; g.lineWidth = 62; g.stroke(); g.strokeStyle = GOLDD; g.lineWidth = 52; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 38; g.stroke();
      g.beginPath(); g.ellipse(500, 660, 425, 588, 0, Math.PI * 1.08, Math.PI * 1.62); g.strokeStyle = GOLDH; g.lineWidth = 9; g.stroke();
      // the sign hanging from the top: two little rods, a cream plaque with checks either side
      for (const x of [380, 620]) { g.beginPath(); g.moveTo(x, 78); g.lineTo(x, 172); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke(); }
      rr(g, 300, 160, 400, 100, 22); fs(g, CREAM, 7);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) for (const x0 of [318, 642]) { if ((r + k) % 2) continue; g.fillStyle = O; g.fillRect(x0 + k * 20, 180 + r * 20, 20, 20); }
      words(g, "TICK TOCK", 500, 211, 250, 54, O, 700);
      // the posts: the pendant knobs, knurled (purposeful flutes), a collar, a ruby
      for (const x of [63, 937]) {
        rr(g, x - 50, 620, 100, 280, 22); fs(g, GOLD, 7);
        g.save(); rr(g, x - 50, 620, 100, 280, 22); g.clip();
        g.fillStyle = GOLDD; for (let k = -2; k <= 2; k++) g.fillRect(x + k * 20 - 3, 640, 6, 250);
        g.fillStyle = GOLDDD; g.fillRect(x + 26, 620, 24, 280);
        g.restore(); rr(g, x - 50, 620, 100, 280, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        rr(g, x - 62, 600, 124, 44, 18); fs(g, GOLDL, 7);
        circ(g, x, 622, 13); fs(g, RUBY, 4);
      }
    }, 2);
  }
  function crown() {   // the winding crown: a fat fluted knob on its neck (440 x 460)
    return bake(440, 460, (g) => {
      shadow(g, 220, 450, 200, 10);
      rr(g, 150, 330, 140, 124, 20); fs(g, GOLDD, 7);
      rr(g, 40, 70, 360, 280, 70); fs(g, GOLD, 8);
      g.save(); rr(g, 40, 70, 360, 280, 70); g.clip();
      for (let k = 0; k < 12; k++) { const x = 52 + k * 30; rr(g, x, 60, 14, 300, 7); g.fillStyle = k > 8 ? GOLDDD : GOLDD; g.fill(); }
      g.fillStyle = "rgba(255,241,192,.55)"; g.fillRect(70, 70, 36, 280);
      g.restore(); rr(g, 40, 70, 360, 280, 70); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ell(g, 220, 70, 150, 34); fs(g, GOLDL, 7); circ(g, 220, 64, 18); fs(g, RUBY, 4);
    }, 2);
  }
  function link(stand) {   // a chain link, lying flat (a squat ring) or standing on its edge
    return stand ? bake(130, 270, (g) => {
      shadow(g, 65, 262, 40, 7);
      ell(g, 65, 135, 48, 125); fs(g, GOLD, 6); ell(g, 65, 135, 20, 92); g.fillStyle = "rgba(0,0,0,0)"; g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.ellipse(65, 135, 36, 112, 0, Math.PI * 1.1, Math.PI * 1.45); g.strokeStyle = GOLDH; g.lineWidth = 6; g.stroke();
    }, 2) : bake(300, 120, (g) => {
      shadow(g, 150, 102, 148, 14);
      ell(g, 150, 62, 142, 46); fs(g, GOLD, 6);
      ell(g, 150, 58, 96, 22); g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.ellipse(150, 62, 120, 32, 0, Math.PI * 0.05, Math.PI * 0.95); g.strokeStyle = GOLDD; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.ellipse(150, 60, 128, 38, 0, Math.PI * 1.15, Math.PI * 1.5); g.strokeStyle = GOLDH; g.lineWidth = 5; g.stroke();
    }, 2);
  }
  function fob() {   // the chain's fob: a round medallion standing on its edge, a train engraved on it (400 x 470)
    return bake(400, 470, (g) => {
      shadow(g, 200, 460, 150, 10);
      circ(g, 200, 74, 40); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 16; g.stroke();
      circ(g, 200, 280, 178); fs(g, GOLDD, 8);
      circ(g, 200, 280, 150); fs(g, GOLD, 5);
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; circ(g, 200 + Math.cos(a) * 164, 280 + Math.sin(a) * 164, 5); g.fillStyle = GOLDL; g.fill(); }
      g.save(); g.translate(130, 300); g.strokeStyle = GOLDDD; g.fillStyle = GOLDD; g.lineWidth = 4;
      rr(g, 0, -30, 80, 36, 8); g.fill(); g.stroke(); rr(g, 80, -58, 50, 64, 8); g.fill(); g.stroke(); rr(g, 14, -58, 18, 28, 4); g.fill(); g.stroke();
      for (const x of [20, 60, 110]) { circ(g, x, 14, 14); g.fillStyle = GOLDL; g.fill(); g.stroke(); }
      for (const [x, y, r] of [[22, -76, 12], [44, -94, 15]]) { circ(g, x, y, r); g.fillStyle = GOLDH; g.fill(); g.stroke(); }
      g.restore();
      g.beginPath(); g.arc(200, 280, 130, Math.PI * 1.1, Math.PI * 1.4); g.strokeStyle = GOLDH; g.lineWidth = 10; g.stroke();
    }, 2);
  }
  // a little gold pennant on the case edge (KIT.pennant), three frames
  function chev() {   // a bend plaque: a gold sign on a post, two brown chevrons pointing round the bend (200 x 300)
    return bake(200, 300, (g) => {
      shadow(g, 100, 292, 40, 7);
      rr(g, 88, 150, 24, 146, 8); fs(g, GOLDD, 5);
      rr(g, 14, 30, 172, 130, 24); fs(g, GOLD, 7);
      rr(g, 28, 44, 144, 102, 16); g.fillStyle = CREAM; g.fill();
      for (const x of [62, 112]) { g.beginPath(); g.moveTo(x - 20, 62); g.lineTo(x + 18, 95); g.lineTo(x - 20, 128); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); }
    }, 2);
  }

  // ---------- the numerals: raised gold Roman numerals standing on the dial (a block letter, its side in shade) ----------
  const NUMH = 1500;   // world height
  // the letters drawn as a watch dial's serif strokes (a type font's I and II read as bars, or a pause button): each a
  // list of four-point strokes in a 200-high box, and its width
  const GL = {
    I: { w: 96, s: [[[30, 0], [66, 0], [66, 200], [30, 200]], [[0, 0], [96, 0], [96, 24], [0, 24]], [[0, 176], [96, 176], [96, 200], [0, 200]]] },
    V: { w: 176, s: [[[14, 0], [62, 0], [100, 200], [78, 200]], [[124, 0], [148, 0], [100, 200], [86, 200]], [[0, 0], [80, 0], [80, 22], [0, 22]], [[108, 0], [176, 0], [176, 22], [108, 22]]] },
    X: { w: 184, s: [[[12, 0], [60, 0], [172, 200], [124, 200]], [[134, 0], [158, 0], [52, 200], [28, 200]], [[0, 0], [78, 0], [78, 22], [0, 22]], [[114, 0], [178, 0], [178, 22], [114, 22]], [[6, 178], [70, 178], [70, 200], [6, 200]], [[104, 178], [184, 178], [184, 200], [104, 200]]] },
  };
  function glyphs(g, txt, x0, y0, sc, mode) {   // mode: "out" the outline under it all, "fill" a fill colour
    let x = x0;
    for (const ch of txt) {
      const G = GL[ch];
      for (const q of G.s) { g.beginPath(); q.forEach(([px, py], j) => (j ? g.lineTo : g.moveTo).call(g, x + px * sc, y0 + py * sc)); g.closePath(); if (mode === "out") g.stroke(); else g.fill(); }
      x += (G.w + 14) * sc;
    }
  }
  function numeral(h) {
    const txt = ROMAN[h], sc = 0.92;
    let tw = 0; for (const ch of txt) tw += (GL[ch].w + 14) * sc; tw -= 14 * sc;
    const w = Math.ceil(tw) + 70, H = 250, x0 = 38, y0 = H - 22 - 200 * sc;
    const c = bake(w, H, (g) => {
      shadow(g, w / 2, H - 9, w / 2 - 6, 9);
      g.lineJoin = "round";
      g.fillStyle = GOLDDD; for (let k = 12; k >= 1; k -= 2) glyphs(g, txt, x0 - k, y0 + k * 0.5, sc, "fill");   // its side, in shade
      g.strokeStyle = O; g.lineWidth = 12; glyphs(g, txt, x0 - 12, y0 + 6, sc, "out"); glyphs(g, txt, x0, y0, sc, "out");
      g.fillStyle = GOLDDD; glyphs(g, txt, x0 - 12, y0 + 6, sc, "fill");
      g.fillStyle = GOLD; glyphs(g, txt, x0, y0, sc, "fill");
      g.save(); g.beginPath(); g.rect(0, 0, w, y0 + 70 * sc); g.clip(); g.fillStyle = GOLDL; glyphs(g, txt, x0, y0, sc, "fill"); g.restore();
    }, 2);
    return { c, ww: w * NUMH / H };
  }

  // ---------- the movement: wheels on their pillars, the balance wheel, the escape wheel ----------
  function pillar() {   // the pillar a wheel turns on: a brass column on a screwed plate, a ruby jewel on top (200 x 406; the axle at 100, 30)
    return bake(200, 406, (g) => {
      g.translate(0, 6);
      shadow(g, 100, 392, 96, 8);
      rr(g, 6, 340, 188, 54, 18); fs(g, BRASS, 6);
      for (const x of [30, 170]) { circ(g, x, 366, 11); fs(g, BLUE, 4); g.beginPath(); g.moveTo(x - 7, 366); g.lineTo(x + 7, 366); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); }
      rr(g, 74, 30, 52, 320, 14); fs(g, BRASS, 6);
      g.fillStyle = BRASSD; g.fillRect(108, 36, 15, 306); g.fillStyle = BRASSL; g.fillRect(82, 40, 10, 296);
      rr(g, 74, 30, 52, 320, 14); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 62, 140, 76, 24, 10); fs(g, BRASSD, 5);
      circ(g, 100, 24, 22); fs(g, GOLD, 6); circ(g, 100, 24, 11); fs(g, RUBY, 3);
    }, 2);
  }
  const WHEELS = { tt_wheel0: { D: 4200, n: 60, sp: 4, col: GOLD, dk: GOLDD, lt: GOLDL, v: 0.55 }, tt_wheel1: { D: 3400, n: 48, sp: 5, col: ROSE, dk: ROSED, lt: ROSEL, v: -0.8 },
    tt_wheel2: { D: 2600, n: 36, sp: 4, col: STEEL, dk: STEELD, lt: STEELL, v: 1.3 }, tt_escape: { D: 2400, n: 15, sp: 4, col: STEEL, dk: STEELD, lt: STEELL, club: true },
    tt_balance: { D: 3800, balance: true } };
  function wheelArt(Wd) {   // 400 x 400, centred
    return bake(400, 400, (g) => {
      const c = 200;
      if (Wd.balance) {   // the balance: a gold rim with timing screws, a crossbar, the blued hairspring
        g.translate(c, c); g.scale(0.92, 0.92); g.translate(-c, -c);
        circ(g, c, c, 186); fs(g, GOLD, 7); circ(g, c, c, 158); g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; circ(g, c + Math.cos(a) * 186, c + Math.sin(a) * 186, 13); fs(g, k % 4 ? GOLDL : BLUE, 4); }
        for (const a of [0, Math.PI / 2]) { g.save(); g.translate(c, c); g.rotate(a); rr(g, -164, -12, 328, 24, 10); fs(g, GOLD, 5); g.restore(); }
        g.beginPath(); for (let k = 0; k <= 320; k++) { const th = k / 320 * Math.PI * 2 * 4.5, r = 18 + k * 0.33; g.lineTo(c + Math.cos(th) * r, c + Math.sin(th) * r); }
        g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = BLUE; g.lineWidth = 3.5; g.stroke();
        circ(g, c, c, 22); fs(g, GOLD, 5); circ(g, c, c, 10); fs(g, RUBY, 3);
        return;
      }
      const r = 186, d = Wd.club ? 34 : 15;
      gearPath(g, c, c, r, Wd.n, d, Wd.club); fs(g, Wd.col, 6);
      circ(g, c, c, r - d - 22); g.strokeStyle = Wd.dk; g.lineWidth = 7; g.stroke();
      // the spokes, the gaps between them cut out (curved on the rose wheel)
      g.save(); circ(g, c, c, r - d - 26); g.clip();
      for (let k = 0; k < Wd.sp; k++) {
        const a0 = k / Wd.sp * Math.PI * 2 + 0.18, a1 = (k + 1) / Wd.sp * Math.PI * 2 - 0.18;
        g.beginPath(); g.arc(c, c, r - d - 30, a0, a1); g.arc(c, c, 56, a1 - 0.1, a0 + 0.1, true); g.closePath();
        g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      }
      g.restore();
      gearPath(g, c, c, r, Wd.n, d, Wd.club); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(c, c, r - d - 8, Math.PI * 1.1, Math.PI * 1.45); g.strokeStyle = Wd.lt; g.lineWidth = 8; g.stroke();
      circ(g, c, c, 50); fs(g, Wd.dk, 5); circ(g, c, c, 26); fs(g, GOLD, 4); circ(g, c, c, 12); fs(g, RUBY, 3);
    }, 2);
  }

  // ---------- the bench's tools and parts ----------
  function lamp() {   // the giant desk lamp: a weighted base, a jointed brass arm, a teal shade over the track (800 x 2000, low res)
    return bake(800, 2000, (g) => {
      shadow(g, 260, 1984, 250, 16);
      ell(g, 260, 1930, 230, 60); fs(g, TEALD, 8); rr(g, 60, 1870, 400, 70, 34); fs(g, TEAL, 8); ell(g, 260, 1872, 196, 36); fs(g, TEALL, 6);
      rr(g, 230, 1760, 60, 130, 14); fs(g, BRASS, 6);
      const J1 = [260, 1760], J2 = [560, 1050], J3 = [300, 420];
      for (const [a, b] of [[J1, J2], [J2, J3]]) for (const off of [-22, 22]) { g.beginPath(); g.moveTo(a[0] + off, a[1]); g.lineTo(b[0] + off, b[1]); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 13; g.stroke(); }
      for (const [a, b] of [[J1, J2], [J2, J3]]) {   // the springs along the arm
        const n = 12; g.beginPath(); for (let k = 0; k <= n; k++) { const p = 0.25 + k / n * 0.4, x = lerp(a[0], b[0], p) + (k % 2 ? 30 : -30), y = lerp(a[1], b[1], p); g.lineTo(x, y); } g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = STEEL; g.lineWidth = 4; g.stroke();
      }
      for (const j of [J1, J2, J3]) { circ(g, j[0], j[1], 44); fs(g, GOLD, 7); circ(g, j[0], j[1], 16); fs(g, GOLDD, 4); }
      // the shade: a deep teal cone tipped toward the track, its gold rim, the bulb a flat warm disc
      g.save(); g.translate(300, 330); g.rotate(-0.42);
      g.beginPath(); g.moveTo(-60, -170); g.lineTo(60, -170); g.lineTo(250, 150); g.lineTo(-250, 150); g.closePath(); fs(g, TEAL, 9);
      g.fillStyle = TEALD; g.beginPath(); g.moveTo(20, -170); g.lineTo(60, -170); g.lineTo(250, 150); g.lineTo(130, 150); g.closePath(); g.fill();
      g.fillStyle = TEALL; g.beginPath(); g.moveTo(-50, -160); g.lineTo(-20, -160); g.lineTo(-150, 140); g.lineTo(-200, 140); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-60, -170); g.lineTo(60, -170); g.lineTo(250, 150); g.lineTo(-250, 150); g.closePath(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      ell(g, 0, 150, 252, 46); fs(g, GOLD, 8); ell(g, 0, 156, 210, 30); fs(g, "#fff3c8", 5); circ(g, 0, 170, 54); fs(g, GOLDH, 5);
      rr(g, -50, -210, 100, 50, 18); fs(g, BRASS, 7);
      g.restore();
    }, 1);
  }
  function caddy(v) {   // the screwdriver caddy: a round brass cup of colour-capped screwdrivers and a pair of tweezers (700 x 900)
    return bake(700, 900, (g) => {
      shadow(g, 350, 888, 250, 12);
      const tools = v ? [[250, 120, 0.1, 2], [330, 60, -0.03, 4], [400, 150, 0.08, 1], [470, 220, -0.12, 3]] : [[220, 160, -0.16, 0], [300, 70, -0.04, 1], [380, 110, 0.05, 2], [450, 40, 0.1, 3], [520, 190, 0.2, 4]];
      // the tweezers, leaning behind
      g.save(); g.translate(v ? 470 : 260, 720); g.rotate(v ? 0.22 : -0.26);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 14, -260); g.lineTo(s * 4, -620); g.lineTo(s * 26, -620); g.lineTo(s * 40, -260); g.lineTo(s * 26, 0); g.closePath(); fs(g, STEEL, 6); g.fillStyle = STEELD; g.fillRect(s > 0 ? 28 : -36, -250, 8, 220); }
      g.restore();
      for (const [x, top, a, ci] of tools) {   // each screwdriver: a steel blade, a knurled body, a swivel cap in its colour
        g.save(); g.translate(x, 720); g.rotate(a);
        rr(g, -9, -(720 - top) + 300, 18, 420, 6); fs(g, STEELL, 5);
        rr(g, -30, -(720 - top) + 60, 60, 260, 14); fs(g, STEEL, 6);
        g.fillStyle = STEELD; for (let k = 0; k < 9; k++) g.fillRect(-26, -(720 - top) + 80 + k * 26, 52, 8);
        rr(g, -36, -(720 - top), 72, 66, 22); fs(g, CAPS[ci], 6);
        ell(g, -10, -(720 - top) + 18, 10, 16); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
        g.restore();
      }
      // the cup
      rr(g, 160, 660, 380, 230, 30); fs(g, v ? WOOD : BRASS, 8);
      g.save(); rr(g, 160, 660, 380, 230, 30); g.clip(); g.fillStyle = v ? WOODD : BRASSD; g.fillRect(460, 660, 80, 230); g.fillStyle = v ? WOODL : BRASSL; g.fillRect(190, 680, 30, 190); g.restore();
      rr(g, 160, 660, 380, 230, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ell(g, 350, 662, 196, 30); fs(g, v ? WOODL : GOLD, 7);
      rr(g, 200, 760, 300, 64, 14); fs(g, CREAM, 5); words(g, v ? "No. 2" : "Tick Tock", 350, 792, 260, 40, O, 700);
    }, 2);
  }
  function loupe() {   // the bench magnifier: a big round lens in a gold ring on a jointed brass arm, a weighted foot (420 x 560)
    return bake(420, 560, (g) => {
      shadow(g, 150, 550, 130, 9);
      ell(g, 150, 530, 120, 26); fs(g, TEALD, 7); rr(g, 40, 496, 220, 40, 18); fs(g, TEAL, 7);
      for (const [a, b] of [[[150, 500], [110, 330]], [[110, 330], [250, 220]]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 12; g.stroke(); }
      for (const [x, y] of [[150, 500], [110, 330]]) { circ(g, x, y, 20); fs(g, GOLD, 6); }
      circ(g, 270, 190, 140); fs(g, GOLD, 9); circ(g, 270, 190, 112); fs(g, "#dcf0f5", 6);
      g.beginPath(); g.arc(270, 190, 86, Math.PI * 1.05, Math.PI * 1.5); g.strokeStyle = CREAM; g.lineWidth = 16; g.stroke();
      g.beginPath(); g.arc(270, 190, 86, Math.PI * 0.1, Math.PI * 0.3); g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke();
      rr(g, 236, 316, 40, 34, 10); fs(g, GOLDD, 5);
    }, 2);
  }
  function oiler() {   // a brass oil cup, amber oil in it, the fine oiler pin leaning in (340 x 350)
    return bake(340, 350, (g) => {
      g.translate(0, 50);
      shadow(g, 170, 290, 150, 9);
      g.save(); g.translate(230, 160); g.rotate(0.5); rr(g, -8, -150, 16, 200, 6); fs(g, STEEL, 5); rr(g, -20, -190, 40, 70, 14); fs(g, RUBY, 6); g.restore();
      rr(g, 120, 220, 100, 70, 14); fs(g, BRASSD, 6);
      ell(g, 170, 200, 150, 40); fs(g, BRASS, 7); ell(g, 170, 192, 118, 26); fs(g, AMBER, 5); ell(g, 140, 186, 30, 7); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
    }, 2);
  }
  function tin(v) {   // an open tin of parts, its lid leaning on it (480 x 300)
    return bake(480, 300, (g) => {
      shadow(g, 230, 290, 220, 10);
      circ(g, 360, 170, 110); fs(g, v ? STEEL : GOLD, 7); circ(g, 360, 170, 84); fs(g, v ? CREAM : BRASSL, 4);
      words(g, v ? "Jewels" : "Screws", 372, 112, 110, 30, O, 700);
      rr(g, 30, 170, 300, 120, 22); fs(g, v ? STEEL : GOLD, 7);
      g.save(); rr(g, 30, 170, 300, 120, 22); g.clip(); g.fillStyle = v ? STEELD : GOLDD; g.fillRect(270, 170, 60, 120); g.restore(); rr(g, 30, 170, 300, 120, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 180, 172, 150, 40); fs(g, v ? STEELD : GOLDD, 7); ell(g, 180, 170, 132, 30); g.fillStyle = v ? "#e9c7cf" : "#8a6a4e"; g.fill();
      for (let k = 0; k < 14; k++) {   // what's in it: little wheels, screws, jewels
        const x = 70 + (k * 53) % 220, y = 158 + (k * 7) % 22;
        if (v) { circ(g, x, y, 8); fs(g, RUBY, 3); } else if (k % 3) { circ(g, x, y, 7); fs(g, BLUE, 3); } else { gearPath(g, x, y, 14, 10, 4); fs(g, GOLD, 3); }
      }
    }, 2);
  }
  function spring() {   // a coiled mainspring standing in a little brass cradle (360 x 380)
    return bake(360, 380, (g) => {
      shadow(g, 180, 370, 150, 9);
      g.beginPath(); for (let k = 0; k <= 400; k++) { const th = k / 400 * Math.PI * 2 * 7, r = 24 + k * 0.36; g.lineTo(180 + Math.cos(th) * r, 180 + Math.sin(th) * r); }
      g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(180, 180, 166, Math.PI * 1.15, Math.PI * 1.4); g.strokeStyle = GOLDL; g.lineWidth = 4; g.stroke();
      rr(g, 60, 300, 240, 74, 20); fs(g, BRASS, 7); g.beginPath(); g.arc(180, 250, 126, Math.PI * 0.2, Math.PI * 0.8); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
    }, 2);
  }
  function crystals() {   // a stack of spare watch crystals (glass discs), a little apart (360 x 300)
    return bake(360, 300, (g) => {
      shadow(g, 180, 290, 160, 9);
      for (let k = 0; k < 5; k++) {
        const y = 262 - k * 42, x = 180 + (k % 2 ? 10 : -8);
        rr(g, x - 150, y - 24, 300, 30, 14); fs(g, "#cfe4ee", 5);
        ell(g, x, y - 24, 150, 30); fs(g, "#e8f4f9", 5); ell(g, x - 50, y - 30, 40, 8, -0.1); g.fillStyle = CREAM; g.fill();
      }
    }, 2);
  }
  function screw() {   // a screw lying on its side: a blued slotted head, a gold thread (220 x 100)
    return bake(220, 100, (g) => {
      shadow(g, 110, 92, 100, 7);
      rr(g, 60, 34, 150, 40, 12); fs(g, GOLD, 5);
      for (let x = 80; x < 200; x += 18) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x + 10, 72); g.strokeStyle = GOLDDD; g.lineWidth = 4; g.stroke(); }
      rr(g, 14, 14, 56, 80, 18); fs(g, BLUE, 5); g.beginPath(); g.moveTo(42, 18); g.lineTo(42, 90); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 2);
  }
  function jewel() {   // a ruby jewel in its gold setting, lying (160 x 90)
    return bake(160, 90, (g) => {
      shadow(g, 80, 82, 72, 6);
      ell(g, 80, 56, 70, 26); fs(g, GOLD, 5); ell(g, 80, 50, 44, 16); fs(g, RUBY, 4); ell(g, 70, 45, 14, 5); g.fillStyle = RUBYL; g.fill();
    }, 2);
  }
  function cog() {   // a little wheel lying flat on the mat (220 x 90)
    return bake(220, 90, (g) => {
      shadow(g, 110, 80, 100, 8);
      g.save(); g.translate(110, 48); g.scale(1, 0.3); gearPath(g, 0, 0, 96, 20, 12); g.restore(); fs(g, ROSE, 5);
      ell(g, 110, 46, 26, 9); fs(g, ROSED, 4);
    }, 2);
  }

  // ================= the workshop behind (baked to the screen size) =================
  let sky = null, TR = null, SPR = null, WW = null, DPRn = 1, now = 0;
  const CL = { far: [], mid: [] };   // the live clocks on each layer: { x, y, r }
  function face(g, x, y, r, rim) {   // a clock face (its hands are drawn live)
    circ(g, x, y, r * 1.14); fs(g, rim || GOLD, Math.max(1.5, r * 0.08));
    circ(g, x, y, r); fs(g, CREAM, Math.max(1, r * 0.05));
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * (k % 3 ? 0.04 : 0.075)); g.fillStyle = O; g.fill(); }
  }
  function bakeSky(W, H, hz, DPR) {
    const L = (w, h, fn) => A.bake(w * DPR, h * DPR, (c) => { c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round"; fn(c, w, h); }, 1);
    const lw = Math.max(1.5, H * 0.005);
    // the far wall: plaster, a ceiling beam, the arched window on the sunset town, its light on the wall, the regulator
    const w1 = Math.max(1000, Math.round(W * 1.4));
    CL.far.length = 0; CL.mid.length = 0;
    const far = L(w1, hz, (c, w, h) => {
      c.fillStyle = WALL; c.fillRect(0, 0, w, h);
      const wx = w * 0.1, wwid = Math.min(w * 0.3, h * 0.8), wt = h * 0.1 + wwid / 2, wb = h * 0.84, cx = wx + wwid / 2;
      // the sunlight thrown on the wall: flat paler patches slanting down from the window
      c.fillStyle = WALLL; c.beginPath(); c.moveTo(wx + wwid, wt); c.lineTo(wx + wwid + h * 0.5, wt + h * 0.12); c.lineTo(wx + wwid + h * 0.62, h); c.lineTo(wx + wwid * 0.98, h); c.closePath(); c.fill();
      const pane = () => { c.beginPath(); c.moveTo(wx, wb); c.lineTo(wx, wt); c.arc(cx, wt, wwid / 2, Math.PI, 0); c.lineTo(wx + wwid, wb); c.closePath(); };
      pane(); c.fillStyle = SKY[0]; c.fill();
      c.save(); pane(); c.clip();
      const top = wt - wwid / 2;
      for (let k = 1; k < 4; k++) { c.fillStyle = SKY[k]; c.fillRect(wx, top + (wb - top) * (0.28 + k * 0.14), wwid, wb); }
      circ(c, cx + wwid * 0.14, top + (wb - top) * 0.68, wwid * 0.17); c.fillStyle = SUN; c.fill(); c.strokeStyle = "rgba(122,78,50,.35)"; c.lineWidth = lw; c.stroke();
      // the town's roofs, a clock tower among them
      seed = 5; let x = wx - 10;
      while (x < wx + wwid + 10) {
        const bw = wwid * (0.08 + rnd() * 0.07), bh = (wb - top) * (0.1 + rnd() * 0.12), y0 = wb - bh;
        c.fillStyle = ROOF[(rnd() * 3) | 0]; c.beginPath(); c.moveTo(x, wb); c.lineTo(x, y0); c.lineTo(x + bw / 2, y0 - bw * 0.45); c.lineTo(x + bw, y0); c.lineTo(x + bw, wb); c.closePath(); c.fill();
        x += bw * 0.92;
      }
      const tx = wx + wwid * 0.3, tw = wwid * 0.09, ty = wb - (wb - top) * 0.36;
      c.fillStyle = "#cf8481"; c.fillRect(tx, ty, tw, wb - ty); c.beginPath(); c.moveTo(tx - tw * 0.15, ty); c.lineTo(tx + tw / 2, ty - tw * 1.1); c.lineTo(tx + tw * 1.15, ty); c.closePath(); c.fill();
      circ(c, tx + tw / 2, ty + tw * 0.7, tw * 0.32); c.fillStyle = "#ffe8c2"; c.fill();
      c.restore();
      // the frame and its glazing bars
      pane(); c.strokeStyle = O; c.lineWidth = wwid * 0.05; c.stroke(); c.strokeStyle = WOOD; c.lineWidth = wwid * 0.035; c.stroke();
      c.beginPath(); c.moveTo(cx, top); c.lineTo(cx, wb); c.moveTo(wx, wt); c.lineTo(wx + wwid, wt); c.moveTo(wx, lerp(wt, wb, 0.5)); c.lineTo(wx + wwid, lerp(wt, wb, 0.5));
      c.strokeStyle = O; c.lineWidth = wwid * 0.026; c.stroke(); c.strokeStyle = WOOD; c.lineWidth = wwid * 0.014; c.stroke();
      rr(c, wx - wwid * 0.06, wb - h * 0.01, wwid * 1.12, h * 0.045, h * 0.01); c.fillStyle = WOODL; c.fill(); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
      // the regulator clock: a tall honey-wood case, a round face, a window for the pendulum
      const rx = w * 0.68, rwid = h * 0.24, rtop = h * 0.12, rbot = h * 0.92;
      rr(c, rx, rtop, rwid, rbot - rtop, rwid * 0.18); c.fillStyle = WOOD; c.fill(); c.strokeStyle = O; c.lineWidth = lw * 1.4; c.stroke();
      c.beginPath(); c.moveTo(rx - rwid * 0.08, rtop + rwid * 0.1); c.lineTo(rx + rwid / 2, rtop - rwid * 0.22); c.lineTo(rx + rwid * 1.08, rtop + rwid * 0.1); c.closePath(); c.fillStyle = WOODD; c.fill(); c.stroke();
      rr(c, rx + rwid * 0.18, rtop + rwid * 1.05, rwid * 0.64, (rbot - rtop) - rwid * 1.25, rwid * 0.1); c.fillStyle = "#f3dfc0"; c.fill(); c.stroke();
      face(c, rx + rwid / 2, rtop + rwid * 0.52, rwid * 0.34, GOLD);
      CL.far.push({ x: rx + rwid / 2, y: rtop + rwid * 0.52, r: rwid * 0.34, pend: { x: rx + rwid / 2, y: rtop + rwid * 1.08, len: (rbot - rtop) - rwid * 1.5, bob: rwid * 0.12 } });
      // the ceiling beam along the top
      c.fillStyle = WOODD; c.fillRect(0, 0, w, h * 0.05); c.beginPath(); c.moveTo(0, h * 0.05); c.lineTo(w, h * 0.05); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
    });
    // the shelves of clocks (nearer, so they move a little more)
    const w2 = Math.max(1000, Math.round(W * 1.15));
    const mid = L(w2, hz, (c, w, h) => {
      const sy = h * 0.5, s0 = w * 0.4, s1 = w * 0.98;
      // a round wall clock and a small one, hanging on the wall
      for (const [x, y, r] of [[w * 0.12, h * 0.28, h * 0.1], [w * 0.27, h * 0.42, h * 0.065]]) { c.beginPath(); c.moveTo(x, y - r * 1.15); c.lineTo(x, y - r * 1.6); c.strokeStyle = O; c.lineWidth = lw; c.stroke(); face(c, x, y, r, x < w * 0.2 ? WOODD : GOLDD); CL.mid.push({ x, y, r }); }
      // the shelf and its brackets
      rr(c, s0, sy, s1 - s0, h * 0.035, h * 0.008); c.fillStyle = WOOD; c.fill(); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
      for (const x of [s0 + (s1 - s0) * 0.12, s0 + (s1 - s0) * 0.88]) { c.beginPath(); c.moveTo(x, sy + h * 0.035); c.lineTo(x, sy + h * 0.12); c.lineTo(x + h * 0.06, sy + h * 0.035); c.closePath(); c.fillStyle = WOODD; c.fill(); c.stroke(); }
      // on it: a mantel clock (a dome), an alarm clock with its bells, an hourglass, a carriage clock
      const base = sy, u = h * 0.01;
      { const x = s0 + (s1 - s0) * 0.14, r = 9 * u; c.beginPath(); c.moveTo(x - r * 1.9, base); c.lineTo(x - r * 1.9, base - r * 1.2); c.quadraticCurveTo(x - r * 1.9, base - r * 3.1, x, base - r * 3.1); c.quadraticCurveTo(x + r * 1.9, base - r * 3.1, x + r * 1.9, base - r * 1.2); c.lineTo(x + r * 1.9, base); c.closePath(); c.fillStyle = WOODD; c.fill(); c.stroke(); face(c, x, base - r * 1.75, r * 0.95, GOLD); CL.mid.push({ x, y: base - r * 1.75, r: r * 0.95 }); }
      { const x = s0 + (s1 - s0) * 0.38, r = 6 * u; for (const s of [-1, 1]) { circ(c, x + s * r * 0.75, base - r * 2.2, r * 0.5); c.fillStyle = GOLD; c.fill(); c.stroke(); }
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.6, base - r * 0.4); c.lineTo(x + s * r * 0.9, base); c.stroke(); }
        circ(c, x, base - r * 1.15, r); c.fillStyle = RUBY; c.fill(); c.stroke(); face(c, x, base - r * 1.15, r * 0.72, RUBY); CL.mid.push({ x, y: base - r * 1.15, r: r * 0.72 }); }
      { const x = s0 + (s1 - s0) * 0.58, hh = 8 * u, ww = 3 * u; c.fillStyle = WOODD; c.fillRect(x - ww, base - hh, ww * 2, u * 0.9); c.fillRect(x - ww, base - u * 0.9, ww * 2, u * 0.9);
        c.beginPath(); c.moveTo(x - ww * 0.8, base - hh + u); c.lineTo(x + ww * 0.8, base - hh + u); c.lineTo(x, base - hh / 2); c.lineTo(x + ww * 0.8, base - u); c.lineTo(x - ww * 0.8, base - u); c.lineTo(x, base - hh / 2); c.closePath(); c.fillStyle = "#e6f2f8"; c.fill(); c.stroke();
        c.beginPath(); c.moveTo(x - ww * 0.55, base - u); c.lineTo(x + ww * 0.55, base - u); c.lineTo(x, base - hh * 0.36); c.closePath(); c.fillStyle = "#f4cf8a"; c.fill(); }
      { const x = s0 + (s1 - s0) * 0.8, bw = 11 * u, bh = 13 * u; rr(c, x - bw / 2, base - bh, bw, bh, u); c.fillStyle = GOLDD; c.fill(); c.stroke(); rr(c, x - bw * 0.36, base - bh * 0.86, bw * 0.72, bh * 0.66, u * 0.6); c.fillStyle = "#f3dfc0"; c.fill(); c.stroke();
        c.beginPath(); c.arc(x, base - bh, bw * 0.24, Math.PI, 0); c.lineWidth = lw * 1.4; c.stroke(); c.lineWidth = lw; face(c, x, base - bh * 0.56, bw * 0.24, GOLD); CL.mid.push({ x, y: base - bh * 0.56, r: bw * 0.24 }); }
    });
    // the back of the bench: its edge board, jars of little parts, spools, a bottle of oil
    const w3 = Math.max(1000, Math.round(W * 1.0)), h3 = Math.round(hz * 0.3);
    const near = L(w3, h3, (c, w, h) => {
      const bt = h * 0.62;
      seed = 9; let x = 10;
      while (x < w - 40) {
        const k = rnd(), s = h * (0.3 + rnd() * 0.2);
        if (k < 0.4) {   // a glass jar of parts
          rr(c, x, bt - s, s * 0.8, s, s * 0.14); c.fillStyle = "#e3eef0"; c.fill(); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
          rr(c, x + s * 0.06, bt - s * 0.5, s * 0.68, s * 0.46, s * 0.1); c.fillStyle = [GOLD, RUBY, BLUE, ROSE][(rnd() * 4) | 0]; c.fill();
          rr(c, x - s * 0.04, bt - s * 1.08, s * 0.88, s * 0.16, s * 0.05); c.fillStyle = BRASS; c.fill(); c.stroke();
          x += s * 0.95;
        } else if (k < 0.7) {   // a spool of thread
          rr(c, x, bt - s * 0.9, s * 0.62, s * 0.12, 2); c.fillStyle = WOODL; c.fill(); c.stroke(); rr(c, x, bt - s * 0.12, s * 0.62, s * 0.12, 2); c.fill(); c.stroke();
          c.fillStyle = CAPS[(rnd() * 5) | 0]; c.fillRect(x + s * 0.08, bt - s * 0.78, s * 0.46, s * 0.66); c.strokeRect(x + s * 0.08, bt - s * 0.78, s * 0.46, s * 0.66);
          x += s * 0.75;
        } else {          // a little bottle of oil
          rr(c, x, bt - s * 0.8, s * 0.5, s * 0.8, s * 0.12); c.fillStyle = AMBER; c.fill(); c.stroke(); rr(c, x + s * 0.15, bt - s * 1.05, s * 0.2, s * 0.28, 2); c.fillStyle = SLATE; c.fill(); c.stroke();
          x += s * 0.62;
        }
        x += h * (0.06 + rnd() * 0.3);
      }
      c.fillStyle = WOODD; c.fillRect(0, bt, w, h - bt); c.beginPath(); c.moveTo(0, bt); c.lineTo(w, bt); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
      c.fillStyle = WOOD; c.fillRect(0, bt + (h - bt) * 0.35, w, (h - bt) * 0.65);
    });
    sky = { key: W + "x" + H + "x" + DPR, far, w1, mid, w2, near, w3, h3 };
  }
  // a clock's hands at the real time (local); the second hand ticks (five beats a second)
  let tz = 0, clk = { h: 0, m: 0, s: 0, ms: -1 };
  const CARD_MS = (10 * 3600 + 47 * 60 + 40) * 1000;   // the menu card's picture (racer/tools/card-shot.js): ten to eleven, the minute hand just ahead over the road
  let fixed = null;   // (test tools only: TICKTOCK.fixTime(ms of the day) holds the hands at a time, for pictures)
  function timeNow() {
    const ms = fixed != null ? fixed : window.CARD_SHOT ? CARD_MS : Date.now() - tz; if (ms === clk.ms) return clk;
    clk.ms = ms; const sec = Math.floor((ms % 60000) / 200) * 0.2; clk.s = sec; clk.m = Math.floor(ms / 60000) % 60 + sec / 60; clk.h = Math.floor(ms / 3600000) % 12 + clk.m / 60;
    return clk;
  }
  function hands(g, x, y, r, secs) {
    const T = timeNow(); g.lineCap = "round"; g.strokeStyle = O;
    let a = T.h / 12 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * 0.5, y - Math.cos(a) * r * 0.5); g.lineWidth = Math.max(1.2, r * 0.12); g.stroke();
    a = T.m / 60 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * 0.76, y - Math.cos(a) * r * 0.76); g.lineWidth = Math.max(1, r * 0.08); g.stroke();
    if (secs && r > 8) { a = T.s / 60 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8); g.strokeStyle = RUBY; g.lineWidth = Math.max(0.8, r * 0.035); g.stroke(); }
    circ(g, x, y, Math.max(1.2, r * 0.08)); g.fillStyle = GOLD; g.fill();
  }
  const px = (v) => Math.round(v * DPRn) / DPRn;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    for (let li = 0; li < 2; li++) {
      const img = li ? sky.mid : sky.far, w = li ? sky.w2 : sky.w1, clocks = li ? CL.mid : CL.far, off = px(mod(-skyX * (li ? 0.11 : 0.05), w));
      for (let k = -1; k <= 1; k++) {
        const ox = off + k * w; if (ox > W || ox + w < 0) continue;
        g.drawImage(img, ox, 0, w, horizon);
        for (const c of clocks) {
          const cx = ox + c.x; if (cx < -c.r * 2 || cx > W + c.r * 2) continue;
          if (c.pend) {   // the regulator's pendulum swinging in its window
            const a = Math.sin(now * Math.PI * (RM ? 0.5 : 1)) * 0.12, ex = cx + Math.sin(a) * c.pend.len, ey = c.pend.y + Math.cos(a) * c.pend.len;
            g.beginPath(); g.moveTo(cx, c.pend.y); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = Math.max(1.5, c.r * 0.12); g.stroke(); g.strokeStyle = GOLDD; g.lineWidth = Math.max(0.8, c.r * 0.06); g.stroke();
            circ(g, ex, ey, c.pend.bob); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1.2, c.r * 0.06); g.stroke();
          }
          hands(g, cx, c.y, c.r, true);
        }
      }
    }
    const off3 = px(mod(-skyX * 0.2, sky.w3));
    for (let k = -1; k <= 1; k++) { const ox = off3 + k * sky.w3; if (ox > W || ox + sky.w3 < 0) continue; g.drawImage(sky.near, ox, horizon - sky.h3 + 2, sky.w3, sky.h3); }
    g.fillStyle = MAT[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    if (TR) updateHands();
  }
  function drawHaze(g, W, H, horizon) { g.fillStyle = "rgba(250,224,186,.35)"; g.fillRect(-20, horizon - H * 0.012, W + 40, H * 0.03); }

  // ================= the road and the ground =================
  const ROAD = ["#f6cf6e", "#f3c962"], ROADH = ["#f2dda6", "#ead49a"], KERB = ["#d99c3a", "#fff1c4"], KERBH = [RUBY, GOLDL], PAINT = "#fffaf3", LANE = "#e5b85e";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {   // a strip a..b out from the road's middle on one side (a, b may differ at the two ends: see bandE)
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  function bandE(g, x1, y1, w1, x2, y2, w2, side, a1, b1, a2, b2, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a1, y1); g.lineTo(x1 + side * w1 * b1, y1); g.lineTo(x2 + side * w2 * b2, y2); g.lineTo(x2 + side * w2 * a2, y2); g.closePath(); g.fill();
  }
  function across(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {   // a patch from pa to pb along the piece, ua to ub across it (signed)
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  // the movement window on the balance bridge: an oval cut in the dial (half its width across, at a piece)
  let H0 = 0, HL = 1;
  const winE = (i) => { const q = ((i - H0) / HL) * 2 - 1; return Math.abs(q) >= 1 ? 0 : 6.5 * Math.sqrt(1 - q * q); };
  const MOVE = ["#efc888", "#eac182"], MOVED = "#dcae6c";
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;
    const o = Math.max(0.6 / Math.max(1, w1), 0.012), dy = y1 - y2;
    g.fillStyle = MAT[Math.floor(i / 6) % 2]; g.fillRect(0, y2, W, dy);
    const e1 = winE(i), e2 = winE(i + 1), hump = e1 > 0 || e2 > 0;
    // the dial (right): cream enamel to the far side of the watch; its minute track by the rim
    band(g, x1, y1, w1, x2, y2, w2, 1, 1.1, 34, DIAL);
    if (dy > 0.4) {
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.3, 1.3 + o * 2.5, O); band(g, x1, y1, w1, x2, y2, w2, 1, 1.72, 1.72 + o * 2.5, O);
      const f0 = s.dial * 60, f1 = f0 + 60 / TR.N, k = Math.ceil(f0 - 1e-9);
      if (k < f1) {   // a minute tick (bold, and gold-capped, every five)
        const pa = (k - f0) / (f1 - f0), big = k % 5 === 0, len = big ? 0.55 : 0.28;
        across(g, x1, y1, w1, x2, y2, w2, pa, Math.min(1, pa + len), 1.3, big ? 2.05 : 1.72, O);
        if (big) across(g, x1, y1, w1, x2, y2, w2, Math.min(1, pa + 0.12), Math.min(1, pa + len - 0.12), 1.4, 1.95, GOLD);
      }
      if (i % 5 === 0) band(g, x1, y1, w1, x2, y2, w2, 1, 4.6, 4.6 + o * 1.5, DIALD);   // a faint engraved ring further in
    }
    // the case (left): the polished gold flank, a knurled edge, its side going down to the mat, its shadow on the mat
    band(g, x1, y1, w1, x2, y2, w2, -1, 1.1, 1.42, Math.floor(i / 3) % 2 ? GOLD : "#f3bf4c");
    if (dy > 0.6 && i % 2 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 1.4, "rgba(255,241,192,.45)");
    band(g, x1, y1, w1, x2, y2, w2, -1, 1.42, 1.42 + o * 2.5, O);
    band(g, x1, y1, w1, x2, y2, w2, -1, 1.42 + o * 2.5, 1.7, GOLDDD);
    band(g, x1, y1, w1, x2, y2, w2, -1, 1.7, 1.7 + o * 2.5, O);
    band(g, x1, y1, w1, x2, y2, w2, -1, 1.7 + o * 2.5, 2.15, "rgba(40,70,64,.22)");
    if (hump) {   // the movement under the bridge, through its oval window (both sides), the window's edge outlined
      for (const sd of [-1, 1]) {
        bandE(g, x1, y1, w1, x2, y2, w2, sd, 1.1, 1.1 + e1, 1.1, 1.1 + e2, MOVE[Math.floor(i / 4) % 2]);
        if (dy > 0.8 && i % 7 === 3) for (let r = 2.2; r < 1.1 + Math.min(e1, e2) - 0.5; r += 1.9) { across(g, x1, y1, w1, x2, y2, w2, 0.15, 0.85, sd * r, sd * (r + 0.32), O); across(g, x1, y1, w1, x2, y2, w2, 0.25, 0.75, sd * (r + 0.05), sd * (r + 0.27), r % 2 < 1 ? BLUE : RUBY); }   // screws and jewels set in the plate
        bandE(g, x1, y1, w1, x2, y2, w2, sd, 1.1 + e1, 1.1 + e1 + o * 3, 1.1 + e2, 1.1 + e2 + o * 3, O);
      }
    }
    // the shadows of the hands, on the ground under them
    for (const hk of HKEYS) { const h = HANDS[hk]; if (!h.on) continue; const r = overlap(h, i); if (r) shade(g, x1, y1, w1, x2, y2, w2, r[0], r[1], h); }
    // the kerbs: the bezel's knurled gold and cream (rubies on the bridge), the outline, the road
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, (hump ? KERBH : KERB)[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : (hump ? ROADH : ROAD)[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    for (const hk of HKEYS) { const h = HANDS[hk]; if (!h.on || hk === "hour") continue; const r = overlap(h, i); if (r) roadShade(g, x1, y1, w1, x2, y2, w2, r[0], r[1]); }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1 / 3 - 0.02, 1 / 3 + 0.02, LANE);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  function shade(g, x1, y1, w1, x2, y2, w2, ta, tb, h) {   // a hand's shadow over the dial and the mat (the road gets its own, over it)
    const a = Math.max(h.lat0, -3), b = Math.min(h.lat1, 12);
    across(g, x1, y1, w1, x2, y2, w2, ta, tb, a, b, "rgba(90,50,20,.13)");
  }
  function roadShade(g, x1, y1, w1, x2, y2, w2, ta, tb) { across(g, x1, y1, w1, x2, y2, w2, ta, tb, -1, 1, "rgba(90,50,20,.13)"); }

  // ================= the hands over the dial, live =================
  const HKEYS = ["hour", "minute", "second"];
  function updateHands() {
    const T = timeNow(), N = TR.N, S0 = TR.START;
    HANDS.hour.c = S0 + T.h / 12 * N; HANDS.minute.c = S0 + T.m / 60 * N; HANDS.second.c = S0 + T.s / 60 * N;
    for (const k of HKEYS) HANDS[k].on = true;
  }
  // which part of road piece i a hand covers: [ta, tb] in 0..1 along it, or null
  const OV = [0, 0];
  function overlap(h, i) {
    const N = TR.N, d = mod(h.c - h.w / 2 - i + N / 2, N) - N / 2;   // the hand's near edge, in pieces from this one
    const a = Math.max(0, d), b = Math.min(1, d + h.w);
    if (b <= a) return null;
    OV[0] = a; OV[1] = b; return OV;
  }
  // a hand drawn from road piece s: its underside a few slabs at a time (its own shade), then, on the piece with its
  // near edge, its front face standing th over that edge (the lit gold, the hand's shape); far slab to near, so it all
  // stacks right, and it leaves the screen over the top as you pass under
  const NEARZ = 60;
  function drawHand(g, s, h, ta, tb, Wv, Hv, hz, a) {
    const c1 = s.p1.camera, c2 = s.p2.camera; if (!(c1.z > NEARZ) || !(c2.z > NEARZ)) return;
    const half = Wv / 2, n = 3, under = SPR["tt_h" + h.k], top = SPR["tt_hf" + h.k], L0 = h.lat0 * RW, L1 = h.lat1 * RW;
    const e0d = mod(s.i + ta - (h.c - h.w / 2), TR.N), e0 = e0d < 1e-4 || e0d > TR.N - 1e-4;   // this piece holds the hand's near edge (either side of 0, as floats land)
    g.globalAlpha = a;
    for (let j = n - 1; j >= 0; j--) {
      const pa = lerp(ta, tb, j / n), pb = lerp(ta, tb, (j + 1) / n);
      const za = lerp(c1.z, c2.z, pa), zb = lerp(c1.z, c2.z, pb), sa = CAMD / za, sb = CAMD / zb;
      const xa = lerp(c1.x, c2.x, pa), xb = lerp(c1.x, c2.x, pb), ya = lerp(c1.y, c2.y, pa), yb = lerp(c1.y, c2.y, pb);
      const ra = (mod(s.i + pa - (h.c - h.w / 2), TR.N)) / h.w, rb = (mod(s.i + pb - (h.c - h.w / 2), TR.N)) / h.w;
      const sm = (sa + sb) / 2, xm = (xa + xb) / 2, xl = half + sm * (xm + L0) * half, xr = half + sm * (xm + L1) * half;
      if (xr < 0 || xl > Wv) continue;
      const ytA = hz - sa * ya * (Hv - hz) - h.hb * sa * half, ytB = hz - sb * yb * (Hv - hz) - h.hb * sb * half;
      if (ytB < -4 || ytA > Hv) continue;
      const im = A.pick(under, (xr - xl) * DPRn), k = im.height / h.ih;
      const r0 = Math.max(0, ra * (h.ih - 8) + 4) * k, r1 = Math.min(h.ih, rb * (h.ih - 8) + 4) * k;
      if (r1 - r0 > 0.01) g.drawImage(im, 0, r0, im.width, r1 - r0, xl, ytA, xr - xl, Math.max(0.6, ytB - ytA));
    }
    if (e0) {   // the front face, at the near edge
      const sa = CAMD / lerp(c1.z, c2.z, ta), xa = lerp(c1.x, c2.x, ta), ya = lerp(c1.y, c2.y, ta);
      const xl = half + sa * (xa + L0) * half, xr = half + sa * (xa + L1) * half, yb = hz - sa * ya * (Hv - hz) - h.hb * sa * half, yt = yb - h.th * sa * half;
      if (xr > 0 && xl < Wv && yb > -4) { const im = A.pick(top, (xr - xl) * DPRn); g.drawImage(im, xl, yt, xr - xl, yb - yt); }
    }
    g.globalAlpha = 1;
  }
  // ================= the open lid, laid along the road a column at a time =================
  function drawLid(g, s, clip, a) {
    const n = TR.segs[(s.i + 1) % TR.N], P = s.p1.screen, Q = n.p1.screen;
    if (!P.scale || !Q.scale || !(n.p1.camera.z > s.p1.camera.z)) return;
    const L = TR.lid, clipIt = clip != null && clip < P.y + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    g.globalAlpha = a;
    lidStrip(g, P, Q, (s.i - L.hinge) * 200, (s.i + 1 - L.hinge) * 200);
    // the piece you're on: the game draws nothing from it (its near end is behind you), so the first piece ahead draws
    // that stretch too, from its near end pulled to the near plane, so the lid runs right up to the screen's edge
    const pv = TR.segs[(s.i - 1 + TR.N) % TR.N];
    if (pv.zone === "lid" && pv.nz < pv.p1.camera.z - 1e-3 && pv.p1.screen.scale && Math.abs(pv.p2.camera.z - s.p1.camera.z) < 1) {
      const f = clamp((pv.p1.camera.z - pv.nz) / Math.max(1, s.p1.camera.z - pv.nz), 0, 1);
      lidStrip(g, pv.p1.screen, P, (pv.i + f - L.hinge) * 200, (s.i - L.hinge) * 200);
    }
    g.globalAlpha = 1;
    if (clipIt) g.restore();
  }
  function lidStrip(g, P, Q, d0, d1) {
    const L = TR.lid, R = 45 * 200, half = g.canvas.width / DPRn / 2;
    if (d1 < -R || d0 > R) return;
    const x1 = P.x + L.x * P.w, x2 = Q.x + L.x * Q.w, u1 = P.scale * half, u2 = Q.scale * half, y1 = P.y, y2 = Q.y;
    const m = SPR.tt_lidart, im = A.pick(m, 2 * R * Math.max(u1, u2) * DPRn), iw = im.width, ih = im.height;
    const cols = clamp(Math.ceil(Math.abs(x2 - x1) / 5), 1, 20);
    for (let c = 0; c < cols; c++) {
      const ta = c / cols, tb = (c + 1) / cols, da = lerp(d0, d1, ta), db = lerp(d0, d1, tb);
      if (db < -R || da > R) continue;
      const us = lerp(u1, u2, (ta + tb) / 2), yb = lerp(y1, y2, (ta + tb) / 2), hp = R * 0.52 * us;   // the top half only, leaning back (so lower): it stands on its cut edge
      const xa = lerp(x1, x2, ta), xb = lerp(x1, x2, tb), sx0 = clamp((da + R) / (2 * R), 0, 1) * iw, sw = Math.max(0.5, ((db - da) / (2 * R)) * iw);
      g.drawImage(im, Math.min(iw - 0.5, sx0), 0, Math.max(0.5, Math.min(sw, iw - sx0)), ih / 2, Math.min(xa, xb), yb - hp, Math.abs(xb - xa) + 0.7, hp);
    }
  }

  // ================= the roadside's moving things =================
  function ahead(seg) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || seg == null) return 999;
    const d = mod(seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const fadeIn = (seg) => { const d = ahead(seg); return d < 0 ? 1 : clamp((206 - d) / 44, 0, 1); };
  function wheel(g, sp, sx, sy, ww, clip, t, draw) {
    const Wd = WHEELS[sp.kind], D = Wd.D, Hc = D / 2 + 500, u = ww / D;
    if (ww < 2 || sy - (Hc + D / 2) * u > clip) return;
    if (sx + ww < 0 || sx - ww > g.canvas.width / DPRn) return;
    const clipIt = clip < sy + 1; if (clipIt) { g.save(); g.beginPath(); g.rect(-4000, -9000, 12000, clip + 9000); g.clip(); }
    draw(SPR.tt_pillar, sx, sy, Hc * u * 200 / 376, 1e9);   // (the axle 376 px over its foot)
    let a;
    if (Wd.balance) a = Math.sin(t * Math.PI * 2 * (RM ? 0.3 : 1.25) + sp.ph) * (RM ? 0.6 : 2.4);
    else if (Wd.club) a = (Math.floor(t * (RM ? 1 : 5) + sp.ph) + (RM ? 0 : Math.min(1, (t * 5 % 1) * 6))) * Math.PI * 2 / 30;
    else a = t * Wd.v * (RM ? 0.3 : 1) + sp.ph;
    const im = A.pick(SPR[sp.kind], ww * DPRn), cy = sy - Hc * u;
    g.save(); g.translate(sx, cy); g.rotate(a); g.drawImage(im, -ww / 2, -ww / 2, ww, ww); g.restore();
    if (clipIt) g.restore();
  }
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR;
    if (k === "tt_hands") {
      if (!TR) return true;
      const Wv = g.canvas.width / DPR, Hv = g.canvas.height / DPR, hz = Math.round(Hv * 0.42), s = TR.segs[sp.s];
      for (const hk of HKEYS) { const h = HANDS[hk]; if (!h.on) continue; const r = overlap(h, s.i); if (r) drawHand(g, s, h, r[0], r[1], Wv, Hv, hz, fadeIn(s.i)); }
      return true;
    }
    if (k === "tt_lid") { const a = fadeIn(sp.s); if (a > 0) drawLid(g, TR.segs[sp.s], clip, a); return true; }
    if (WHEELS[k]) { wheel(g, sp, sx, sy, ww, clip, t, draw); return true; }
    if (k === "tt_pen0" || k === "tt_pen1") { draw(SP[k + "_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "tt_lamp" || k === "tt_caddy" || k === "tt_caddy2" || k.startsWith("tt_num")) {   // the big ones ease in out of the haze
      const a = fadeIn(sp.seg); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1; return true;
    }
    return false;
  }

  // ================= the air: golden dust motes drifting in the low sun =================
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = []; let last = 0, MOTE = null;
  function fx(g, o) {
    const tn = performance.now(); let dt = last ? (tn - last) / 1000 : 0; last = tn; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, n = RM ? 8 : 22;
    if (o.live) {
      while (motes.length < n) motes.push({ x: rand() * W, y: rand() * H * 0.7, v: 6 + rand() * 10, ph: rand() * 6, s: H * (0.004 + rand() * 0.005) });
      for (const p of motes) {
        p.ph += dt * 0.9; p.y -= p.v * dt; p.x += (Math.sin(p.ph) * 10 - o.curve * o.speed * 90) * dt;
        if (p.y < -10 || p.x < -20 || p.x > W + 20) { p.y = H * (0.3 + rand() * 0.5); p.x = rand() * W; }
      }
    }
    for (let k = 0; k < motes.length && k < n; k++) { const p = motes[k]; g.globalAlpha = 0.5 + 0.35 * Math.sin(p.ph * 2); g.drawImage(MOTE, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
  }

  // ================= the menu card's little picture (only if the real card picture can't load) =================
  function card(w, h) {
    return bake(w, h, (g) => {
      g.fillStyle = WALL; g.fillRect(0, 0, w, h * 0.5); g.fillStyle = SKY[1]; rr(g, w * 0.1, h * 0.08, w * 0.25, h * 0.34, w * 0.1); g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
      g.fillStyle = MAT[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = DIAL; g.beginPath(); g.ellipse(w * 0.62, h * 0.78, w * 0.45, h * 0.3, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = GOLD; g.lineWidth = h * 0.08; g.stroke(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(w * 0.62, h * 0.78); g.lineTo(w * 0.2, h * 0.62); g.strokeStyle = GOLDD; g.lineWidth = h * 0.05; g.stroke();
    }, 2);
  }

  function setTrack(T) {
    TR = T.id === "clock" ? T : null; motes.length = 0;
    tz = new Date().getTimezoneOffset() * 60000; clk.ms = -1;
    if (!TR) return;
    for (const s of T.segs) { s.dial = T.dial(s.i); for (const sp of s.sprites) if (sp.kind === "tt_hands" || sp.kind === "tt_lid") sp.s = s.i; }
    let a = -1, b = -1; for (const s of T.segs) if (s.zone === "hump") { if (a < 0) a = s.i; b = s.i; }
    H0 = a; HL = b - a + 1;
    for (const k of HKEYS) HANDS[k].on = false;
    updateHands();
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    let n = 0; for (const k of HKEYS) { const H = HANDS[k]; H.k = n; SP["tt_h" + n] = M(handPlan(H, k, false)); SP["tt_hf" + n] = M(handPlan(H, k, true)); n++; }
    SP.tt_lidart = M(lidArt()); SP.tt_hinge = M(hinge());
    SP.tt_bow = M(bow()); SP.tt_crown = M(crown()); SP.tt_linkA = M(link(false)); SP.tt_linkB = M(link(true)); SP.tt_fob = M(fob()); SP.tt_chev = M(chev());
    for (let f = 0; f < 3; f++) { SP["tt_pen0_" + f] = M(window.SCENE.kit.pennant(RUBY, f)); SP["tt_pen1_" + f] = M(window.SCENE.kit.pennant(TEAL, f)); }
    for (let h = 0; h < 12; h++) { const q = numeral(h); SP["tt_num" + h] = M(q.c); WORLD_W["tt_num" + h] = q.ww; }
    SP.tt_pillar = M(pillar()); for (const k in WHEELS) { SP[k] = M(wheelArt(WHEELS[k])); WORLD_W[k] = WHEELS[k].D; }
    SP.tt_lamp = M(lamp()); SP.tt_caddy = M(caddy(0)); SP.tt_caddy2 = M(caddy(1)); SP.tt_loupe = M(loupe()); SP.tt_oiler = M(oiler());
    SP.tt_tin = M(tin(0)); SP.tt_tin2 = M(tin(1)); SP.tt_spring = M(spring()); SP.tt_crystals = M(crystals());
    SP.tt_screw = M(screw()); SP.tt_jewel = M(jewel()); SP.tt_cog = M(cog());
    Object.assign(WORLD_W, { tt_bow: 6568, tt_crown: 3300, tt_linkA: 1100, tt_linkB: 480, tt_fob: 2800, tt_chev: 800, tt_pen0: 700, tt_pen1: 700, tt_hinge: 2600,
      tt_lamp: 9000, tt_caddy: 7400, tt_caddy2: 7000, tt_loupe: 5200, tt_oiler: 2600, tt_tin: 4380, tt_tin2: 4170, tt_spring: 3200, tt_crystals: 3000,
      tt_screw: 950, tt_jewel: 620, tt_cog: 850 });
    WW = WORLD_W; SPR = SP;
    MOTE = A.bake(16, 16, (g) => { circ(g, 8, 8, 6); g.fillStyle = "#fff1c0"; g.fill(); }, 1);
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, fx, card, HANDS, fixTime: (ms) => { fixed = ms; clk.ms = -1; } };
})();
