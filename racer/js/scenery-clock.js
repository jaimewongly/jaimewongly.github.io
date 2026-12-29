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
// window on the sunset town, a grandfather clock, a pocket-watch sign and a banjo clock; a cuckoo clock, a sunburst
// clock and a shelf of clocks over a tool rack; the bench back's jars and spools. Every clock tells the real time.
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

  // ---------- the open lid: the inside of a hunter case's cover, engraved (drawn 1000 x 1000, 1 px = 18 world units) ----------
  // only its top half shows, laid along the road in thin columns, so everything on it is bold: broad rays, big leaves,
  // big embossed letters on a cartouche, a ribbon banner with rolled ends and a chunky engraved train. Baked as two
  // quarters (the top half's left and right, 500 x 500 each at 3.2x (4x cost 21 MB more), a 2 px clear margin either side so no cut edge
  // touches the canvas's side) so it stays crisp when you race right by it
  function lidArt(side) {
    return bake(504, 500, (g) => {
      g.beginPath(); g.rect(2, 0, 500, 500); g.clip(); g.translate(2 - 500 * side, 0);
      const c = 500; g.translate(500, 500); g.scale(0.985, 0.985); g.translate(-500, -500);
      circ(g, c, c, 496); fs(g, GOLDD, 8);
      for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; circ(g, c + Math.cos(a) * 472, c + Math.sin(a) * 472, 14); g.fillStyle = k % 2 ? GOLDL : GOLD; g.fill(); g.strokeStyle = GOLDDD; g.lineWidth = 4; g.stroke(); }
      circ(g, c, c, 448); fs(g, GOLD, 8);
      // the sunburst: sixteen broad engraved rays
      g.save(); circ(g, c, c, 444); g.clip();
      for (let k = 0; k < 32; k += 2) { const a0 = (k - 0.5) / 32 * Math.PI * 2, a1 = (k + 0.5) / 32 * Math.PI * 2; g.beginPath(); g.moveTo(c, c); g.arc(c, c, 460, a0, a1); g.closePath(); g.fillStyle = "#f9cf62"; g.fill(); }
      g.restore();
      // a laurel of big leaves between two engraved rings
      circ(g, c, c, 432); g.strokeStyle = GOLDDD; g.lineWidth = 8; g.stroke();
      circ(g, c, c, 372); g.strokeStyle = GOLDDD; g.lineWidth = 10; g.stroke();
      for (let k = 0; k < 26; k++) {
        const a = k / 26 * Math.PI * 2, x = c + Math.cos(a) * 402, y = c + Math.sin(a) * 402;
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + 0.55);
        g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(19, 0, 0, 30); g.quadraticCurveTo(-19, 0, 0, -30); g.closePath(); g.fillStyle = GOLDL; g.fill(); g.strokeStyle = GOLDDD; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 18); g.strokeStyle = GOLDD; g.lineWidth = 5; g.stroke();
        g.restore();
      }
      // the cartouche: a lobed plaque, sunk a shade darker, with a bright raised rim
      const cart = (rx, ry) => {
        g.beginPath();
        for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2, w = 1 + 0.05 * Math.cos(a * 4); g.lineTo(c + Math.cos(a) * rx * w, 236 + Math.sin(a) * ry * w); }
        g.closePath();
      };
      cart(240, 96); fs(g, GOLDL, 9);
      cart(216, 76); fs(g, GOLDD, 0); g.strokeStyle = GOLDDD; g.lineWidth = 6; g.stroke();
      for (const s of [-1, 1]) { circ(g, c + s * 246, 236, 15); fs(g, GOLDL, 7); }   // plain gold bosses either side
      // TICK TOCK in big embossed letters: a dark gold side, the brown outline, a light gold face
      g.font = `700 124px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      let sz = 124; const tw = g.measureText("Tick Tock").width; if (tw > 400) { sz *= 400 / tw; g.font = `700 ${sz}px ${FONT}`; }
      g.fillStyle = GOLDDD; g.strokeStyle = GOLDDD; g.lineWidth = 16; g.strokeText("Tick Tock", c + 6, 228 + 8); g.fillText("Tick Tock", c + 6, 228 + 8);
      g.strokeStyle = O; g.lineWidth = 15; g.strokeText("Tick Tock", c, 228);
      g.fillStyle = GOLDH; g.fillText("Tick Tock", c, 228);
      // SPEEDWAY on a cream ribbon over the cartouche's foot, its ends tucked softly behind with round tips
      for (const s of [-1, 1]) {
        rr(g, s < 0 ? c - 292 : c + 192, 318, 100, 58, 29); fs(g, DIALD, 8);   // the end, a shade behind the banner, round-tipped
        g.beginPath(); g.moveTo(c + s * 222, 364); g.lineTo(c + s * 196, 364); g.lineTo(c + s * 222, 380); g.closePath(); g.fillStyle = "#d9c49c"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();   // the little fold
      }
      rr(g, c - 222, 292, 444, 72, 12); fs(g, CREAM, 8);
      g.font = `700 54px ${FONT}`; try { g.letterSpacing = "8px"; } catch (e) { /* older canvas */ }
      g.fillStyle = O; g.fillText("SPEEDWAY", c + 4, 330); try { g.letterSpacing = "0px"; } catch (e) { /* older canvas */ }
      // the engraved train puffing along under it: chunky raised shapes
      g.save(); g.translate(c - 100, 424); g.scale(0.8, 0.8); g.lineWidth = 9; g.strokeStyle = GOLDDD;
      for (const [x, y, r] of [[-26, -34, 12], [-50, -48, 15]]) { circ(g, x, y, r); g.fillStyle = GOLDH; g.fill(); g.stroke(); }
      rr(g, -6, -46, 26, 26, 5); g.fillStyle = GOLDD; g.fill(); g.stroke();
      rr(g, -16, -24, 150, 38, 14); g.fill(); g.stroke();
      rr(g, 136, -58, 82, 72, 10); g.fill(); g.stroke();
      rr(g, 126, -72, 102, 20, 8); g.fillStyle = GOLDL; g.fill(); g.stroke();
      rr(g, 154, -46, 44, 28, 6); g.fillStyle = GOLDH; g.fill(); g.stroke();
      for (const x of [20, 76, 176]) { circ(g, x, 22, 20); g.fillStyle = GOLDL; g.fill(); g.stroke(); circ(g, x, 22, 6); g.fillStyle = GOLDDD; g.fill(); }
      g.restore();
      circ(g, c, c, 496); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the cut edge it stands on: a squared, knurled case edge
      rr(g, 3, 452, 994, 52, 6); fs(g, GOLDD, 0);
      g.fillStyle = GOLDL; g.fillRect(8, 458, 984, 10);
      g.fillStyle = GOLDDD; for (let x = 16; x < 988; x += 22) g.fillRect(x, 472, 9, 28);
      rr(g, 3, 452, 994, 52, 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    }, 3.2);
  }
  function hinge() {   // the lid's barrel hinge on the case edge: a screwed leaf plate, five knuckles on a pin (300 x 150)
    return bake(300, 150, (g) => {
      shadow(g, 150, 140, 140, 10);
      rr(g, 30, 82, 240, 58, 10); fs(g, GOLDD, 6);
      g.save(); rr(g, 30, 82, 240, 58, 10); g.clip(); g.fillStyle = GOLDDD; g.fillRect(30, 126, 240, 14); g.restore();
      rr(g, 30, 82, 240, 58, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const x of [76, 150, 224]) {   // blued screws, slotted
        circ(g, x, 112, 13); fs(g, BLUE, 5);
        g.beginPath(); g.moveTo(x - 8, 117); g.lineTo(x + 8, 107); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      }
      rr(g, 18, 54, 264, 24, 8); fs(g, GOLDDD, 5);   // the pin, seen in the thin gaps
      for (let k = 0; k < 5; k++) {   // five knuckles, one round barrel: a lit top, a shaded underside, a groove ring at each end
        const x = 24 + k * 51.2, kw = 47;
        rr(g, x, 32, kw, 68, 8); fs(g, GOLD, 6);
        g.save(); rr(g, x, 32, kw, 68, 8); g.clip();
        g.fillStyle = GOLDD; g.fillRect(x, 80, kw, 22); g.fillStyle = GOLDDD; g.fillRect(x + 6, 32, 5, 70); g.fillRect(x + kw - 11, 32, 5, 70);
        g.fillStyle = GOLDL; g.fillRect(x + 12, 40, kw - 24, 12);
        g.restore(); rr(g, x, 32, kw, 68, 8); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      }
      for (const s of [-1, 1]) { const x = 150 + s * 129; g.beginPath(); g.ellipse(x, 66, 12, 22, 0, s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, s < 0 ? Math.PI * 1.5 : Math.PI * 0.5); g.closePath(); fs(g, GOLDL, 5); circ(g, x + s * 3, 60, 4); g.fillStyle = GOLDH; g.fill(); }   // the domed pin caps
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
  function crown() {   // the winding crown: a knurled knob, wider than tall, on a short neck and a tapered pendant collar (440 x 460)
    return bake(440, 460, (g) => {
      const cx = 220;
      shadow(g, cx, 450, 150, 10);
      // the pendant collar: tapering down into the case, two turned rings
      const collar = () => { g.beginPath(); g.moveTo(cx - 64, 330); g.lineTo(cx + 64, 330); g.lineTo(cx + 104, 446); g.lineTo(cx - 104, 446); g.closePath(); };
      collar(); fs(g, GOLD, 0);
      g.save(); collar(); g.clip(); g.fillStyle = GOLDD; g.fillRect(cx + 34, 320, 90, 140); g.fillStyle = GOLDL; g.fillRect(cx - 62, 320, 30, 140); g.restore();
      collar(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const [y, hw] of [[352, 78], [420, 100]]) { rr(g, cx - hw - 8, y - 13, (hw + 8) * 2, 26, 11); fs(g, GOLDL, 6); g.fillStyle = GOLDD; g.fillRect(cx + hw * 0.5, y - 9, hw * 0.45, 18); }
      // the neck between collar and knob
      rr(g, cx - 46, 290, 92, 48, 10); fs(g, GOLDD, 6); g.fillStyle = GOLDDD; g.fillRect(cx + 16, 294, 24, 40);
      // the knob: a short fat drum with a knurled band of ribs, its edge scalloped by them, a domed lit top
      const top = 84, bot = 296, kx0 = 30, kx1 = 410;
      const knob = () => {
        g.beginPath(); g.moveTo(kx0 + 40, top);
        g.lineTo(kx1 - 40, top); g.quadraticCurveTo(kx1, top, kx1, top + 40);
        for (let k = 0; k < 9; k++) { const y0 = top + 56 + k * 16; g.quadraticCurveTo(kx1 + 9, y0 + 8, kx1, y0 + 16); }   // the ribs bumping the side
        g.lineTo(kx1, bot - 30); g.quadraticCurveTo(kx1, bot, kx1 - 30, bot);
        g.lineTo(kx0 + 30, bot); g.quadraticCurveTo(kx0, bot, kx0, bot - 30);
        g.lineTo(kx0, top + 200);
        for (let k = 8; k >= 0; k--) { const y0 = top + 56 + k * 16; g.quadraticCurveTo(kx0 - 9, y0 + 8, kx0, y0); }
        g.lineTo(kx0, top + 40); g.quadraticCurveTo(kx0, top, kx0 + 40, top); g.closePath();
      };
      knob(); fs(g, GOLD, 0);
      g.save(); knob(); g.clip();
      g.fillStyle = GOLDD; g.fillRect(0, top + 52, 440, 152);
      for (let k = 0; k <= 24; k++) {   // ribs round a cylinder: crowded at its sides
        const t = -1 + 2 * k / 24, x = cx + Math.sin(t * Math.PI / 2) * 186, wr = Math.max(5, Math.cos(t * Math.PI / 2) * 10);
        g.fillStyle = k % 2 ? GOLDDD : GOLDL; g.fillRect(x - wr / 2, top + 52, wr, 152);
      }
      g.fillStyle = GOLDDD; g.fillRect(0, top + 204, 440, 30); g.fillRect(360, top, 80, 240);
      g.restore();
      knob(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const y of [top + 52, top + 204]) { g.beginPath(); g.moveTo(kx0 + 4, y); g.lineTo(kx1 - 4, y); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      ell(g, cx, top + 4, 176, 32); fs(g, GOLDL, 7);
      rr(g, cx - 76, top - 20, 152, 26, 12); fs(g, GOLDD, 6); ell(g, cx, top - 20, 76, 14); fs(g, GOLDL, 6);   // a raised button on top
    }, 2);
  }
  function link(stand) {   // a chunky chain link, lying flat (a squat ring) or standing on its edge: lit gold, a shaded inner rim, a rivet at its joint
    return stand ? bake(130, 270, (g) => {
      shadow(g, 65, 262, 44, 7);
      const ring = () => { g.beginPath(); g.ellipse(65, 135, 52, 124, 0, 0, Math.PI * 2); g.ellipse(65, 135, 18, 80, 0, 0, Math.PI * 2, true); };
      ring(); g.fillStyle = GOLD; g.fill();
      g.save(); ring(); g.clip();
      g.fillStyle = GOLDD; g.fillRect(82, 0, 60, 270);                                     // the shaded right side
      g.beginPath(); g.ellipse(65, 135, 18, 80, 0, 0, Math.PI * 2); g.strokeStyle = GOLDDD; g.lineWidth = 16; g.stroke();   // the inner rim, in shade
      g.beginPath(); g.ellipse(65, 135, 38, 104, 0, Math.PI * 0.95, Math.PI * 1.5); g.strokeStyle = GOLDL; g.lineWidth = 14; g.stroke();  // the lit upper left
      g.restore();
      ring(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 65, 24, 11); fs(g, GOLDL, 5); circ(g, 65, 24, 4); g.fillStyle = GOLDDD; g.fill();   // the rivet at its joint
    }, 2) : bake(300, 120, (g) => {
      shadow(g, 150, 104, 146, 13);
      const ring = () => { g.beginPath(); g.ellipse(150, 60, 140, 48, 0, 0, Math.PI * 2); g.ellipse(150, 56, 82, 17, 0, 0, Math.PI * 2, true); };
      ring(); g.fillStyle = GOLD; g.fill();
      g.save(); ring(); g.clip();
      g.fillStyle = GOLDD; g.beginPath(); g.ellipse(150, 76, 140, 36, 0, 0, Math.PI); g.fill();          // the near side in shade
      g.beginPath(); g.ellipse(150, 56, 82, 17, 0, Math.PI, Math.PI * 2); g.strokeStyle = GOLDDD; g.lineWidth = 14; g.stroke();   // the inner rim, in shade
      g.beginPath(); g.ellipse(150, 52, 112, 32, 0, Math.PI * 1.08, Math.PI * 1.55); g.strokeStyle = GOLDL; g.lineWidth = 14; g.stroke();  // the lit upper left
      g.restore();
      ring(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 270, 62, 11); fs(g, GOLDL, 5); circ(g, 270, 62, 4); g.fillStyle = GOLDDD; g.fill();   // the rivet at its joint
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
  function lamp() {   // the giant desk lamp: a weighted base, thick jointed brass arm tubes, a big teal shade over the track (800 x 2000, low res)
    return bake(800, 2000, (g) => {
      shadow(g, 260, 1984, 250, 16);
      ell(g, 260, 1930, 230, 60); fs(g, TEALD, 8); rr(g, 60, 1870, 400, 70, 34); fs(g, TEAL, 8); ell(g, 260, 1872, 196, 36); fs(g, TEALL, 6);
      rr(g, 60, 1904, 400, 14, 6); g.fillStyle = CREAM; g.fill();
      rr(g, 214, 1740, 92, 150, 20); fs(g, BRASS, 7); g.fillStyle = BRASSD; g.fillRect(270, 1748, 26, 136); g.fillStyle = BRASSL; g.fillRect(228, 1752, 14, 128);
      const J1 = [260, 1760], J2 = [560, 1050], J3 = [300, 420];
      for (const [a, b] of [[J1, J2], [J2, J3]]) {   // a fat brass tube: the outline, the brass, a shaded edge, a lit stripe
        const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny), ox = nx / nl, oy = ny / nl;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = O; g.lineWidth = 84; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 70; g.stroke();
        g.beginPath(); g.moveTo(a[0] + ox * 14, a[1] + oy * 14); g.lineTo(b[0] + ox * 18, b[1] + oy * 18); g.strokeStyle = BRASSD; g.lineWidth = 28; g.stroke();
        g.beginPath(); g.moveTo(a[0] - ox * 13, a[1] - oy * 13); g.lineTo(b[0] - ox * 17, b[1] - oy * 17); g.strokeStyle = BRASSL; g.lineWidth = 12; g.stroke();
        for (const p of [0.3, 0.7]) { const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p); g.save(); g.translate(x, y); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); rr(g, -20, -50, 40, 100, 12); fs(g, GOLDD, 7); g.restore(); }   // collar bands
      }
      for (const j of [J1, J2, J3]) { circ(g, j[0], j[1], 70); fs(g, GOLD, 8); circ(g, j[0] - 14, j[1] - 14, 24); g.fillStyle = GOLDL; g.fill(); circ(g, j[0], j[1], 22); fs(g, GOLDD, 6); circ(g, j[0], j[1], 9); g.fillStyle = BLUE; g.fill(); }
      // the shade: a big deep teal cone tipped toward the track, a cream rim band, the bulb a flat warm disc
      g.save(); g.translate(318, 370); g.rotate(-0.42); g.scale(1.24, 1.24);
      const cone = () => { g.beginPath(); g.moveTo(-60, -170); g.lineTo(60, -170); g.lineTo(250, 150); g.lineTo(-250, 150); g.closePath(); };
      cone(); fs(g, TEAL, 0);
      g.save(); cone(); g.clip();
      g.fillStyle = TEALD; g.beginPath(); g.moveTo(20, -170); g.lineTo(60, -170); g.lineTo(250, 150); g.lineTo(130, 150); g.closePath(); g.fill();
      g.fillStyle = TEALL; g.beginPath(); g.moveTo(-50, -160); g.lineTo(-20, -160); g.lineTo(-150, 140); g.lineTo(-200, 140); g.closePath(); g.fill();
      g.fillStyle = CREAM; g.fillRect(-260, 64, 520, 34);
      g.beginPath(); g.moveTo(-260, 64); g.lineTo(260, 64); g.moveTo(-260, 98); g.lineTo(260, 98); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.restore();
      cone(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      ell(g, 0, 150, 252, 46); fs(g, CREAM, 8); ell(g, 0, 156, 214, 32); fs(g, GOLDL, 5); circ(g, 0, 170, 56); fs(g, GOLDH, 5);
      rr(g, -54, -214, 108, 54, 20); fs(g, BRASS, 7); rr(g, -40, -232, 80, 24, 10); fs(g, GOLDD, 6);
      g.restore();
    }, 1);
  }
  function caddy(v) {   // the screwdriver caddy: a round brass cup of colour-capped screwdrivers and a pair of tweezers (700 x 900)
    return bake(700, 900, (g) => {
      shadow(g, 350, 888, 250, 12);
      const tools = v ? [[214, 150, -0.15, 2], [292, 66, -0.05, 4], [366, 126, 0.03, 1]] : [[220, 160, -0.16, 0], [300, 70, -0.04, 1], [380, 110, 0.05, 2], [450, 40, 0.1, 3], [520, 190, 0.2, 4]];
      // the tweezers, leaning behind: two broad steel legs joined at a rounded head, a ridged grip on each
      g.save(); g.translate(v ? 430 : 260, 720); g.rotate(v ? 0.04 : -0.26);
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 6, -600); g.lineTo(s * 44, -600); g.lineTo(s * 62, -300); g.lineTo(s * 36, 0); g.lineTo(s * 12, 0); g.lineTo(s * 24, -300); g.closePath(); fs(g, STEEL, 7);
        g.fillStyle = s > 0 ? STEELD : STEELL; g.beginPath(); g.moveTo(s * 30, -590); g.lineTo(s * 42, -590); g.lineTo(s * 58, -300); g.lineTo(s * 46, -300); g.closePath(); g.fill();
        for (let k = 0; k < 5; k++) { g.save(); g.translate(s * 42, -440 + k * 26); g.rotate(-s * 0.06); rr(g, -18, -5, 36, 10, 4); g.fillStyle = STEELD; g.fill(); g.restore(); }
      }
      rr(g, -50, -650, 100, 64, 28); fs(g, STEEL, 7); rr(g, -34, -638, 30, 14, 6); g.fillStyle = STEELL; g.fill();
      g.restore();
      if (v) {   // a little cleaning brush, bristles up: a wooden handle with a red band, a brass ferrule, a cream tuft
        g.save(); g.translate(500, 720); g.rotate(0.14);
        rr(g, -24, -440, 48, 440, 18); fs(g, WOOD, 7); g.fillStyle = WOODD; g.fillRect(6, -430, 14, 420);
        rr(g, -24, -300, 48, 34, 6); fs(g, RUBY, 5);
        rr(g, -34, -520, 68, 90, 12); fs(g, BRASS, 7); g.fillStyle = BRASSD; g.fillRect(-30, -470, 60, 12);
        g.beginPath(); g.moveTo(-32, -516); g.lineTo(-62, -650); g.quadraticCurveTo(0, -682, 62, -650); g.lineTo(32, -516); g.closePath(); fs(g, "#f1d9a6", 7);
        g.strokeStyle = "#d9bb80"; g.lineWidth = 8; for (const x of [-26, 0, 26]) { g.beginPath(); g.moveTo(x * 0.6, -528); g.lineTo(x * 1.3, -640); g.stroke(); }
        g.restore();
      }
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
      // through the glass: a wheel's teeth, seen big (no shine streaks: flat glass, a pale blue ring at its edge)
      g.save(); circ(g, 270, 190, 109); g.clip();
      gearPath(g, 330, 262, 120, 14, 26); fs(g, "#efd690", 6); circ(g, 330, 262, 40); fs(g, "#e2c47c", 5); circ(g, 330, 262, 16); g.fillStyle = "#e9a4ae"; g.fill();
      circ(g, 270, 190, 109); g.strokeStyle = "#bfdde6"; g.lineWidth = 14; g.stroke();
      g.restore(); circ(g, 270, 190, 112); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(270, 190, 126, Math.PI * 1.1, Math.PI * 1.45); g.strokeStyle = GOLDL; g.lineWidth = 12; g.stroke();
      rr(g, 236, 316, 40, 34, 10); fs(g, GOLDD, 5);
    }, 2);
  }
  function oiler() {   // a pump oil can: a round brass body with a teal band, the long thin spout, a thumb pump, a drop of oil (340 x 350)
    return bake(340, 350, (g) => {
      shadow(g, 160, 338, 132, 10);
      // the spout, up and out to the right, a drop of amber oil at its tip
      g.beginPath(); g.moveTo(150, 168); g.lineTo(296, 52); g.lineTo(306, 62); g.lineTo(186, 178); g.closePath(); fs(g, BRASS, 6);
      g.beginPath(); g.moveTo(160, 160); g.lineTo(292, 58); g.strokeStyle = BRASSL; g.lineWidth = 5; g.stroke();
      g.save(); g.translate(300, 51); g.rotate(0.9); g.translate(-300, -51); rr(g, 290, 38, 20, 28, 8); fs(g, GOLDD, 5); g.restore();
      g.beginPath(); g.moveTo(318, 70); g.quadraticCurveTo(330, 90, 318, 96); g.quadraticCurveTo(306, 90, 318, 70); g.closePath(); fs(g, AMBER, 4);
      // the thumb pump on its stalk at the shoulder
      g.beginPath(); g.moveTo(96, 214); g.lineTo(60, 184); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = BRASSD; g.lineWidth = 10; g.stroke();
      ell(g, 54, 178, 26, 15, -0.7); fs(g, TEAL, 6); ell(g, 50, 173, 12, 6, -0.7); g.fillStyle = TEALL; g.fill();
      // the body: a flat-bottomed dome, a neck and collar
      const body = () => { g.beginPath(); g.moveTo(52, 332); g.lineTo(52, 262); g.bezierCurveTo(52, 196, 126, 172, 160, 172); g.bezierCurveTo(194, 172, 268, 196, 268, 262); g.lineTo(268, 332); g.closePath(); };
      body(); fs(g, BRASS, 7);
      g.save(); body(); g.clip();
      g.fillStyle = BRASSD; g.beginPath(); g.moveTo(214, 160); g.bezierCurveTo(252, 190, 268, 226, 268, 262); g.lineTo(268, 340); g.lineTo(226, 340); g.lineTo(226, 240); g.closePath(); g.fill();
      g.fillStyle = BRASSL; g.fillRect(74, 254, 22, 76);
      g.fillStyle = TEAL; g.fillRect(40, 272, 240, 38); g.fillStyle = TEALD; g.fillRect(226, 272, 60, 38); g.fillStyle = TEALL; g.fillRect(74, 272, 22, 38);
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const y of [272, 310]) { g.beginPath(); g.moveTo(52, y); g.lineTo(268, y); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
      rr(g, 132, 146, 56, 30, 10); fs(g, GOLDD, 6); rr(g, 140, 132, 40, 18, 7); fs(g, GOLD, 5);
      rr(g, 40, 322, 240, 16, 7); fs(g, BRASSD, 6);
    }, 2);
  }
  // little parts for the tins: a blued screw head (its slot), a gold wheel, a cut ruby
  function screwHead(g, x, y, r, a) { circ(g, x, y, r); fs(g, BLUE, 4); g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7); g.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); g.strokeStyle = O; g.lineWidth = Math.max(3, r * 0.3); g.stroke(); }
  function littleWheel(g, x, y, r, col) { gearPath(g, x, y, r, 8, r * 0.28); fs(g, col, 4); circ(g, x, y, r * 0.3); g.fillStyle = O; g.fill(); }
  function cutGem(g, x, y, r) {   // a ruby seen from above at a tilt: an octagon, its table, a light facet
    g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); fs(g, RUBY, 4);
    g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; g.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4); } g.closePath(); g.fillStyle = RUBYD; g.fill();
    g.beginPath(); g.moveTo(x - r * 0.75, y - r * 0.2); g.lineTo(x - r * 0.3, y - r * 0.7); g.lineTo(x - r * 0.05, y - r * 0.32); g.lineTo(x - r * 0.42, y - r * 0.05); g.closePath(); g.fillStyle = RUBYL; g.fill();
  }
  function tin(v) {   // an open tin of parts, its lid leaning behind with a picture of what's in it (480 x 300)
    return bake(480, 300, (g) => {
      shadow(g, 230, 290, 220, 10);
      circ(g, 362, 166, 110); fs(g, v ? STEEL : GOLD, 7); circ(g, 362, 166, 86); fs(g, v ? STEELL : BRASSL, 5);
      if (v) cutGem(g, 372, 150, 46); else { screwHead(g, 372, 150, 40, -0.6); }
      rr(g, 30, 170, 300, 120, 22); fs(g, v ? STEEL : GOLD, 7);
      g.save(); rr(g, 30, 170, 300, 120, 22); g.clip(); g.fillStyle = v ? STEELD : GOLDD; g.fillRect(266, 170, 64, 120); g.fillStyle = v ? STEELL : GOLDL; g.fillRect(54, 196, 22, 80); g.restore();
      rr(g, 30, 170, 300, 120, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      ell(g, 180, 172, 150, 40); fs(g, v ? STEELD : GOLDD, 7); ell(g, 180, 170, 132, 30); g.fillStyle = v ? "#e9c7cf" : "#8a6a4e"; g.fill();
      // what's in it, heaped up over the rim: big slotted screws and little wheels, or cut rubies and a wheel or two
      const heap = v ? [[84, 168, 0, 15], [126, 156, 0, 17], [168, 164, 1, 16], [212, 152, 0, 18], [252, 166, 0, 15], [108, 176, 0, 14], [190, 178, 0, 15], [234, 180, 1, 13], [148, 182, 0, 14], [276, 176, 0, 13]]
        : [[84, 166, 1, 18], [128, 154, 0, 15], [170, 162, 1, 22], [218, 150, 0, 16], [256, 166, 1, 17], [110, 178, 0, 14], [194, 180, 0, 15], [238, 182, 0, 14], [150, 180, 1, 14], [280, 180, 0, 12]];
      heap.forEach(([x, y, k, r], j) => {
        if (v) { if (k) littleWheel(g, x, y, r, GOLD); else cutGem(g, x, y, r); }
        else if (k) littleWheel(g, x, y, r, j % 2 ? ROSE : GOLD); else screwHead(g, x, y, r, j * 0.9);
      });
    }, 2);
  }
  function crystals() {   // a glass bell jar on a wooden plinth, a pocket watch shown inside on a teal cushion (360 x 440)
    return bake(360, 440, (g) => {
      shadow(g, 180, 430, 162, 10);
      const dome = () => { g.beginPath(); g.moveTo(64, 372); g.lineTo(64, 172); g.arc(180, 172, 116, Math.PI, 0); g.lineTo(296, 372); g.closePath(); };
      dome(); g.fillStyle = "#e2eff2"; g.fill();
      // inside: the cushion, the watch on it (its bow, crown, case and dial)
      circ(g, 180, 150, 18); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
      rr(g, 164, 160, 32, 22, 6); fs(g, GOLDD, 5);
      circ(g, 180, 252, 78); fs(g, GOLD, 7); circ(g, 180, 252, 68); fs(g, GOLDD, 0);
      circ(g, 180, 252, 62); fs(g, CREAM, 5);
      g.save(); g.translate(180, 252);
      for (let k = 0; k < 12; k++) { const big = k % 3 === 0; g.fillStyle = O; g.fillRect(-(big ? 4.5 : 2.5), -56, big ? 9 : 5, big ? 16 : 10); g.rotate(Math.PI / 6); }
      g.restore();
      g.lineCap = "round"; g.strokeStyle = O;
      g.beginPath(); g.moveTo(180, 252); g.lineTo(180 - 26, 252 - 18); g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(180, 252); g.lineTo(180 + 14, 252 - 40); g.lineWidth = 6; g.stroke();
      circ(g, 180, 252, 7); fs(g, RUBY, 3);
      rr(g, 100, 318, 160, 50, 22); fs(g, TEAL, 6); rr(g, 114, 326, 72, 12, 6); g.fillStyle = TEALL; g.fill();
      // the glass: its outline, a thin inner edge down one side, the knob on top
      dome(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(84, 352); g.lineTo(84, 176); g.arc(180, 172, 96, Math.PI, Math.PI * 1.32); g.strokeStyle = "#bcd7de"; g.lineWidth = 7; g.stroke();
      ell(g, 180, 50, 22, 14); fs(g, "#cfe4ea", 6);
      // the plinth: a turned top, a moulded front
      rr(g, 40, 364, 280, 22, 9); fs(g, WOODL, 6);
      rr(g, 52, 384, 256, 44, 10); fs(g, WOOD, 6);
      g.save(); rr(g, 52, 384, 256, 44, 10); g.clip(); g.fillStyle = WOODD; g.fillRect(52, 414, 256, 14); g.fillRect(262, 384, 46, 44); g.restore();
      rr(g, 52, 384, 256, 44, 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 2);
  }
  function jewel() {   // a faceted ruby in a gold prong setting, lying on the mat (160 x 100)
    return bake(160, 100, (g) => {
      shadow(g, 80, 92, 70, 7);
      g.beginPath(); g.moveTo(28, 56); g.lineTo(132, 56); g.lineTo(80, 84); g.closePath(); fs(g, RUBYD, 5);   // the pavilion, down in the setting
      g.beginPath(); g.moveTo(42, 60); g.lineTo(118, 60); g.lineTo(100, 86); g.lineTo(60, 86); g.closePath(); fs(g, GOLD, 5);
      ell(g, 80, 88, 30, 6); fs(g, GOLDD, 4);
      // the crown: the table, the bezel facets, a light one at the upper left
      g.beginPath(); g.moveTo(26, 56); g.lineTo(50, 26); g.lineTo(110, 26); g.lineTo(134, 56); g.closePath(); fs(g, RUBY, 5);
      g.beginPath(); g.moveTo(62, 26); g.lineTo(98, 26); g.lineTo(106, 40); g.lineTo(54, 40); g.closePath(); g.fillStyle = RUBYL; g.fill();
      g.beginPath(); g.moveTo(26, 56); g.lineTo(50, 26); g.lineTo(54, 40); g.closePath(); g.fillStyle = "#f07d8e"; g.fill();
      g.beginPath(); g.moveTo(134, 56); g.lineTo(110, 26); g.lineTo(106, 40); g.closePath(); g.fillStyle = RUBYD; g.fill();
      g.beginPath(); g.moveTo(54, 40); g.lineTo(80, 56); g.lineTo(106, 40); g.strokeStyle = RUBYD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(26, 56); g.lineTo(50, 26); g.lineTo(110, 26); g.lineTo(134, 56); g.closePath(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const x of [34, 126]) { circ(g, x, 57, 9); fs(g, GOLDL, 4); }   // the setting's prongs: little gold beads holding the girdle
      for (const x of [62, 98]) { circ(g, x, 59, 7); fs(g, GOLDL, 4); }
    }, 2);
  }
  // an upright gear wheel standing on its teeth: spoke holes cut through, a ruby jewel at the hub
  function gearUp(g, x, y, r, n, sp, col, dk, lt) {
    const d = r * 0.2;
    gearPath(g, x, y, r, n, d); fs(g, col, 5);
    g.save(); gearPath(g, x, y, r, n, d); g.clip();
    for (let k = 0; k < sp; k++) {
      const a0 = k / sp * Math.PI * 2 + 0.32 - Math.PI / 2, a1 = (k + 1) / sp * Math.PI * 2 - 0.32 - Math.PI / 2;
      g.beginPath(); g.arc(x, y, r - d - r * 0.16, a0, a1); g.arc(x, y, r * 0.36, a1 - 0.12, a0 + 0.12, true); g.closePath();
      g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    }
    g.beginPath(); g.arc(x, y, r - d - r * 0.08, Math.PI * 1.08, Math.PI * 1.42); g.strokeStyle = lt; g.lineWidth = Math.max(3, r * 0.08); g.stroke();
    g.restore();
    gearPath(g, x, y, r, n, d); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    circ(g, x, y, r * 0.3); fs(g, dk, 4); circ(g, x, y, r * 0.16); fs(g, RUBY, 3);
  }
  function cog() {   // two little wheels standing on the mat, meshed: a brass one with a ruby hub, a rose one behind (220 x 110)
    return bake(220, 110, (g) => {
      shadow(g, 112, 101, 100, 8);
      gearUp(g, 156, 70, 31, 10, 4, ROSE, ROSED, ROSEL);
      gearUp(g, 80, 54, 47, 12, 5, GOLD, GOLDD, GOLDH);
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
  function screw() {   // a screw lying on its side: a blued slotted head, a gold thread (220 x 100)
    return bake(220, 100, (g) => {
      shadow(g, 110, 92, 100, 7);
      rr(g, 60, 34, 150, 40, 12); fs(g, GOLD, 5);
      for (let x = 80; x < 200; x += 18) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x + 10, 72); g.strokeStyle = GOLDDD; g.lineWidth = 4; g.stroke(); }
      rr(g, 14, 14, 56, 80, 18); fs(g, BLUE, 5); g.beginPath(); g.moveTo(42, 18); g.lineTo(42, 90); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 2);
  }

  // ================= the workshop behind (baked to the screen size) =================
  let sky = null, TR = null, SPR = null, WW = null, DPRn = 1, now = 0, LW = 2;
  const CL = { far: [], mid: [] };   // the live clocks on each layer: { x, y, r } (a pendulum: pend { y, len, bob } under the face)
  const WOODDD = "#8f5f38", MAHO = "#a4623e", MAHOD = "#874d31", MAHOL = "#c27f55", NAVY = "#45558f", GLASS = "#e3eef0", GLASSD = "#bcd7de";
  function face(g, x, y, r, rim, rimD) {   // a clock face (its hands are drawn live): a two-tone bezel, the cream dial, bold hour bars
    const lw = Math.max(1, Math.min(LW, r * 0.13));
    circ(g, x, y, r * 1.17); fs(g, rim || GOLD, lw);
    circ(g, x, y, r * 1.07); g.fillStyle = rimD || GOLDD; g.fill();
    circ(g, x, y, r); fs(g, CREAM, lw * 0.8);
    g.save(); g.translate(x, y); g.fillStyle = O;
    for (let k = 0; k < 12; k++) { const big = k % 3 === 0, bw = r * (big ? 0.15 : 0.08), bl = r * (big ? 0.24 : 0.15); g.fillRect(-bw / 2, -r * 0.9, bw, bl); g.rotate(Math.PI / 6); }
    g.restore();
  }
  const outl = (c, w) => { c.strokeStyle = O; c.lineWidth = w || LW; c.stroke(); };
  const fo = (c, col, w) => { c.fillStyle = col; c.fill(); outl(c, w); };
  function rod(c, pts, w, col) {   // a thick outlined stroke through points
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = O; c.lineWidth = w + LW * 1.6; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  }
  function chain(c, x0, y0, x1, y1, r) {   // a hanging chain: little links one after another
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 2.2))), a = Math.atan2(y1 - y0, x1 - x0);
    for (let k = 0; k <= n; k++) { const p = k / n; ell(c, lerp(x0, x1, p), lerp(y0, y1, p), r * 1.25, r * (k % 2 ? 0.55 : 0.8), a + (k % 2 ? 0 : Math.PI / 2)); c.fillStyle = k % 2 ? GOLDD : GOLD; c.fill(); outl(c, LW * 0.6); }
  }
  // ---------- the far wall: a grandfather clock, the watchmaker's hanging sign, a banjo clock ----------
  function grandfather(c, X, B, q) {   // standing on the floor at B, about 112 q tall
    const Y = (v) => B - v * q, box = (x0, x1, y0, y1, r) => rr(c, X + x0 * q, Y(y1), (x1 - x0) * q, (y1 - y0) * q, (r == null ? 0.5 : r) * q);
    const shade = (x0, x1, y0, y1, r, col) => { c.save(); box(x0, x1, y0, y1, r); c.clip(); c.fillStyle = col; c.fillRect(X + (x1 - 2.6) * q, Y(y1), 2.6 * q, (y1 - y0) * q); c.restore(); box(x0, x1, y0, y1, r); outl(c); };
    for (const s of [-1, 1]) {   // ogee bracket feet
      c.beginPath(); c.moveTo(X + s * 15 * q, Y(0)); c.lineTo(X + s * 15 * q, Y(3.6)); c.lineTo(X + s * 7 * q, Y(3.6)); c.quadraticCurveTo(X + s * 8.6 * q, Y(1), X + s * 11.4 * q, Y(1)); c.lineTo(X + s * 11.4 * q, Y(0)); c.closePath(); fo(c, MAHOD);
    }
    box(-14, 14, 3.4, 22); fo(c, MAHO); shade(-14, 14, 3.4, 22, 0.5, MAHOD);
    box(-9.6, 9.6, 6.4, 18.8, 1); c.fillStyle = MAHOD; c.fill(); box(-7.6, 7.6, 8.4, 16.8, 0.8); c.fillStyle = MAHOL; c.fill();   // the inset plinth panel
    circ(c, X, Y(12.6), 2 * q); c.fillStyle = GOLD; c.fill(); outl(c, LW * 0.7);
    box(-15.6, 15.6, 22, 24.8); fo(c, MAHOL);
    // the trunk and its arched glazed door: dark wood inside, two brass weights on their chains (the pendulum swings live)
    box(-11.6, 11.6, 24.8, 64.2, 0); fo(c, MAHO); shade(-11.6, 11.6, 24.8, 64.2, 0, MAHOD);
    const door = (i) => { c.beginPath(); c.moveTo(X - (8.4 - i) * q, Y(27.4 + i)); c.lineTo(X - (8.4 - i) * q, Y(53.6)); c.arc(X, Y(53.6), (8.4 - i) * q, Math.PI, 0); c.lineTo(X + (8.4 - i) * q, Y(27.4 + i)); c.closePath(); };
    door(0); fo(c, MAHOL); door(1.5); fo(c, "#6f4a33", LW * 0.8);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(X + s * 4.4 * q, Y(60)); c.lineTo(X + s * 4.4 * q, Y(51)); c.strokeStyle = GOLDD; c.lineWidth = Math.max(1, q * 0.5); c.setLineDash([q * 0.6, q * 0.7]); c.stroke(); c.setLineDash([]);
      box(s * 4.4 - 1.5, s * 4.4 + 1.5, 43.4, 51, 0.7); fo(c, BRASS, LW * 0.7); box(s * 4.4 - 1.5, s * 4.4 + 1.5, 46.4, 47.6, 0); c.fillStyle = BRASSD; c.fill();
    }
    box(-13, 13, 64.2, 67); fo(c, MAHOL);
    // the hood: brass columns, the arch-top dial with a moon-phase arch and corner curls
    box(-14.2, 14.2, 67, 98.2, 0); fo(c, MAHO); shade(-14.2, 14.2, 67, 98.2, 0, MAHOD);
    for (const s of [-1, 1]) { box(s * 12.2 - 1.1, s * 12.2 + 1.1, 68.4, 96.6, 0.4); fo(c, GOLD, LW * 0.8); box(s * 12.2 - 1.6, s * 12.2 + 1.6, 95.4, 97, 0.3); fo(c, GOLDD, LW * 0.7); box(s * 12.2 - 1.6, s * 12.2 + 1.6, 68, 69.6, 0.3); fo(c, GOLDD, LW * 0.7); }
    const plate = () => { c.beginPath(); c.moveTo(X - 9.6 * q, Y(69.4)); c.lineTo(X - 9.6 * q, Y(86.4)); c.arc(X, Y(86.4), 9.6 * q, Math.PI, 0); c.lineTo(X + 9.6 * q, Y(69.4)); c.closePath(); };
    plate(); fo(c, GOLD);
    c.save(); c.beginPath(); c.arc(X, Y(86.4), 7.8 * q, Math.PI, 0); c.closePath(); c.clip();
    c.fillStyle = NAVY; c.fillRect(X - 8 * q, Y(95), 16 * q, 9 * q);
    circ(c, X, Y(90.6), 3 * q); c.fillStyle = CREAM; c.fill();
    for (const [sx, sy, sr] of [[-5.2, 90.8, 1.1], [-2.6, 93.6, 0.8], [5.4, 91.4, 1], [3, 94, 0.7]]) { A.star(c, X + sx * q, Y(sy), sr * q, sr * q * 0.45); c.fillStyle = GOLDL; c.fill(); }
    for (const s of [-1, 1]) { circ(c, X + s * 5.2 * q, Y(86.4), 3.4 * q); c.fillStyle = GOLDD; c.fill(); }
    c.restore();
    c.beginPath(); c.arc(X, Y(86.4), 7.8 * q, Math.PI, 0); c.closePath(); outl(c, LW * 0.8);
    for (const [sx, sy] of [[-1, 69.4], [1, 69.4], [-1, 86.4], [1, 86.4]]) {   // the spandrel fans in the dial's corners
      const cx = X + sx * 9.6 * q, cy = Y(sy), a0 = sx < 0 ? (sy < 80 ? Math.PI * 1.5 : 0) : (sy < 80 ? Math.PI : Math.PI * 0.5);
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 2.8 * q, a0, a0 + Math.PI / 2); c.closePath(); c.fillStyle = GOLDD; c.fill();
      circ(c, cx - sx * 1.1 * q, cy + (sy < 80 ? -1.1 : 1.1) * q, 0.6 * q); c.fillStyle = GOLDL; c.fill();
    }
    face(c, X, Y(78), 6.4 * q, GOLDL, GOLDD);
    CL.far.push({ x: X, y: Y(78), r: 6.4 * q, pend: { y: Y(60.4), len: 27.6 * q, bob: 2.7 * q } });
    // the cornice, the swan-neck pediment with its rosettes, three brass ball finials
    box(-16, 16, 98.2, 100.8, 0.4); fo(c, MAHOL); box(-15, 15, 100.8, 102.6, 0.4); fo(c, MAHO);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(X + s * 13 * q, Y(102.4)); c.bezierCurveTo(X + s * 12 * q, Y(106.8), X + s * 7 * q, Y(109.6), X + s * 4.4 * q, Y(107.8));
      c.strokeStyle = O; c.lineWidth = 2.8 * q + LW * 1.6; c.stroke(); c.strokeStyle = MAHO; c.lineWidth = 2.8 * q; c.stroke();
      circ(c, X + s * 4.6 * q, Y(107.6), 1.7 * q); fo(c, GOLD, LW * 0.8); circ(c, X + s * 4.6 * q, Y(107.6), 0.6 * q); c.fillStyle = GOLDDD; c.fill();
      box(s * 14.6 - 1.4, s * 14.6 + 1.4, 102.6, 104.4, 0.3); fo(c, MAHOL, LW * 0.8); circ(c, X + s * 14.6 * q, Y(106.2), 1.7 * q); fo(c, GOLD, LW * 0.8);
    }
    box(-1.5, 1.5, 102.6, 106.4, 0.3); fo(c, MAHOL, LW * 0.8); circ(c, X, Y(108.6), 2.2 * q); fo(c, GOLD, LW * 0.8); circ(c, X, Y(111.2), 0.8 * q); fo(c, GOLD, LW * 0.6);
  }
  function watchSign(c, X, top, R) {   // the watchmaker's sign: a giant pocket watch hanging on two chains from the beam
    const by = top + R * 1.25, cy = by + R * 1.42;
    for (const s of [-1, 1]) chain(c, X + s * R * 0.75, top, X + s * R * 0.12, by - R * 0.26, R * 0.075);
    c.beginPath(); c.arc(X, by, R * 0.3, 0, Math.PI * 2); c.strokeStyle = O; c.lineWidth = R * 0.16 + LW * 1.6; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = R * 0.16; c.stroke();
    rr(c, X - R * 0.13, by + R * 0.22, R * 0.26, R * 0.24, R * 0.05); fo(c, GOLDD);
    rr(c, X - R * 0.24, by + R * 0.3, R * 0.48, R * 0.16, R * 0.07); fo(c, GOLD);   // the knurled crown
    for (let k = -2; k <= 2; k++) { c.fillStyle = GOLDDD; c.fillRect(X + k * R * 0.08 - R * 0.015, by + R * 0.33, R * 0.03, R * 0.1); }
    circ(c, X, cy, R); fo(c, GOLD); circ(c, X, cy, R * 0.9); c.fillStyle = GOLDD; c.fill();
    c.beginPath(); c.arc(X, cy, R * 0.95, Math.PI * 1.1, Math.PI * 1.45); c.strokeStyle = GOLDL; c.lineWidth = R * 0.07; c.stroke();
    face(c, X, cy, R * 0.72, GOLDL, GOLD);
    CL.far.push({ x: X, y: cy, r: R * 0.72 });
  }
  function banjo(c, X, top, u) {   // a banjo clock: a ball finial, the round head, a tapering glass throat between brass arms, a box, a drop
    const Y = (v) => top + v * u;
    rr(c, X - 2 * u, Y(3.4), 4 * u, 1.6 * u, 0.4 * u); fo(c, GOLDD, LW * 0.8); circ(c, X, Y(2), 1.8 * u); fo(c, GOLD, LW * 0.8);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * 5 * u, Y(14)); c.bezierCurveTo(X + s * 8.4 * u, Y(20), X + s * 3 * u, Y(26), X + s * 5.6 * u, Y(33)); c.strokeStyle = O; c.lineWidth = 1.1 * u + LW * 1.6; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 1.1 * u; c.stroke(); circ(c, X + s * 5.6 * u, Y(33.4), 0.9 * u); fo(c, GOLD, LW * 0.7); }
    c.beginPath(); c.moveTo(X - 2.4 * u, Y(14)); c.lineTo(X + 2.4 * u, Y(14)); c.lineTo(X + 4 * u, Y(35)); c.lineTo(X - 4 * u, Y(35)); c.closePath(); fo(c, MAHO);
    c.beginPath(); c.moveTo(X - 1.5 * u, Y(16)); c.lineTo(X + 1.5 * u, Y(16)); c.lineTo(X + 2.8 * u, Y(33.4)); c.lineTo(X - 2.8 * u, Y(33.4)); c.closePath(); fo(c, TEAL, LW * 0.7);
    c.beginPath(); c.moveTo(X, Y(19)); c.lineTo(X + 1.4 * u, Y(25)); c.lineTo(X, Y(31)); c.lineTo(X - 1.4 * u, Y(25)); c.closePath(); c.fillStyle = GOLDL; c.fill();
    rr(c, X - 6 * u, Y(35), 12 * u, 10 * u, 0.8 * u); fo(c, MAHO); rr(c, X - 4.4 * u, Y(36.6), 8.8 * u, 6.8 * u, 0.6 * u); fo(c, TEAL, LW * 0.7);
    ell(c, X, Y(40), 2.6 * u, 2 * u); c.strokeStyle = GOLDL; c.lineWidth = Math.max(1, 0.6 * u); c.stroke();
    c.beginPath(); c.moveTo(X - 3 * u, Y(45)); c.lineTo(X + 3 * u, Y(45)); c.quadraticCurveTo(X + 1 * u, Y(48), X, Y(50)); c.quadraticCurveTo(X - 1 * u, Y(48), X - 3 * u, Y(45)); c.closePath(); fo(c, MAHOL);
    circ(c, X, Y(50.4), 1 * u); fo(c, GOLD, LW * 0.7);
    circ(c, X, Y(9), 7.6 * u); fo(c, MAHOL); face(c, X, Y(9), 5.6 * u, GOLD, GOLDD);
    CL.far.push({ x: X, y: Y(9), r: 5.6 * u });
  }
  // ---------- the wall and shelf of clocks (a layer nearer) ----------
  // the cuckoo clock, as Patchwork Sums draws it (its own SVG paths and colours): k scales its units, the top of its crest at y
  const CK = { wood: "#e2ad6a", roof: "#ef7f6b", trim: "#8fd0c4", leaf: "#a9dd9a", cone: "#c98a4e", hole: "#6b4630", bird: "#f6cf62", beak: "#ef9f7a", gold: "#e2bf5a", carve: "#a06c3c", wing: "#e8b440" };
  function cuckoo(c, X, top, k) {
    const lw = LW / k;
    c.save(); c.translate(X, top); c.scale(k, k);
    const P = (d, fill, w) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (w !== 0) { c.strokeStyle = O; c.lineWidth = w || lw; c.stroke(p); } };
    const leaf = (x, y, rot, len, w) => { c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); P(`M0 0 C${len * 0.25} ${-w} ${len * 0.8} ${-w * 0.75} ${len} 0 C${len * 0.8} ${w * 0.75} ${len * 0.25} ${w} 0 0Z`, CK.leaf); c.beginPath(); c.moveTo(len * 0.18, 0); c.lineTo(len * 0.72, 0); c.strokeStyle = "#7fbf72"; c.lineWidth = lw * 0.6; c.stroke(); c.restore(); };
    const both = (fn) => { fn(1); c.save(); c.scale(-1, 1); fn(-1); c.restore(); };
    // the pine-cone weights on their dotted chains (the gold pendulum swings live between them)
    for (const [x, y] of [[-28, 226], [28, 208]]) {
      c.beginPath(); c.moveTo(x, 172); c.lineTo(x, y); c.strokeStyle = O; c.lineWidth = 3.4; c.setLineDash([0.1, 4.6]); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(x, y); P("M-7.5 8 C-8 -1 8 -1 7.5 8 C8.5 18 3.5 27 0 30 C-3.5 27 -8.5 18 -7.5 8Z", CK.cone); P("M-7 9 L0 14 L7 9 M-6.4 17 L0 22 L6.4 17", null, lw * 0.7); circ(c, 0, 0, 2.6); fo(c, CREAM, lw * 0.7); c.restore();
    }
    // the leaf vine up each side of the case
    both(() => { P("M36 172 C54 160 54 136 48 122 C44 112 46 104 52 96", null, 5.2); const v = new Path2D("M36 172 C54 160 54 136 48 122 C44 112 46 104 52 96"); c.strokeStyle = CK.cone; c.lineWidth = 2; c.stroke(v); leaf(50, 99, -52, 25, 8.5); leaf(49, 124, -8, 25, 8.5); leaf(50, 148, 30, 24, 8); });
    P("M-42 72 V174 q7 8 14 0 q7 8 14 2 q14 12 28 0 q7 6 14 -2 q7 8 14 0 V72 L0 30Z", CK.wood);
    // the carved apron: a leafy scroll each side, a dot between
    both(() => { c.save(); c.translate(21, 167); c.scale(-0.7, 0.7); const d = "M-17 1 c4 -1 3 -6.5 -1 -6 c-4 0.6 -3.6 7 2 8.2 c7 1.3 11 -8 19 -8 c5 0 8 2.6 12 5.8"; const p = new Path2D(d); c.strokeStyle = CK.carve; c.lineWidth = 3; c.stroke(p); P("M2 -3.6 q3.6 -6.4 9 -5.2 q-1.6 5 -9 5.2Z", "#c98d55", 0); c.restore(); });
    circ(c, 0, 170, 2.2); c.fillStyle = CK.carve; c.fill();
    // the chalet roof with its cream scalloped eaves, the crest
    P("M-67 73 L0 9 L67 73 L59 83 L0 27 L-59 83Z", CK.roof);
    both(() => { const n = 6, x0 = 57, y0 = 81, x1 = 3, y1 = 30, r = Math.hypot(x1 - x0, y1 - y0) / n / 2; let d = `M${x0} ${y0}`; for (let i = 1; i <= n; i++) d += `A${r} ${r} 0 0 1 ${lerp(x0, x1, i / n)} ${lerp(y0, y1, i / n)}`; P(d + "Z", CREAM, lw * 0.8); });
    both(() => leaf(4, 10, -38, 19, 6.5)); circ(c, 0, 9, 5.2); fo(c, CK.wood, lw);
    // the door ajar, the little yellow bird peeking out, the sill
    P("M-12 87 V65 a12 12 0 0 1 24 0 V87Z", CK.hole);
    c.save(); c.translate(2, 72); circ(c, 0, 0, 9.5); fo(c, CK.bird, lw * 0.8); P("M8 -3 L15 -0.5 L8 2.5Z", CK.beak, lw * 0.6); ell(c, 3, -2.4, 1.6, 2.3); c.fillStyle = O; c.fill(); ell(c, 1.2, 3, 2.4, 1.5); c.fillStyle = "#ffb0c0"; c.fill(); c.restore();
    P("M-12 87 V65 a12 12 0 0 1 4.5 -9.4 V87Z", CREAM, lw * 0.8); P("M12 87 V65 a12 12 0 0 0 -4.5 -9.4 V87Z", CREAM, lw * 0.8);
    P("M-19 87 H19 l-3 6 H-16Z", CREAM, lw * 0.8);
    // the teal face ring and the dial (its hands are live)
    circ(c, 0, 127, 25); fo(c, CK.trim, lw);
    c.restore();
    face(c, X, top + 127 * k, 19 * k, CK.trim, "#76bcb0");
    CL.mid.push({ x: X, y: top + 127 * k, r: 19 * k, pend: { y: top + 178 * k, len: 42 * k, bob: 9 * k } });
  }
  function sunburst(c, X, Y, R) {   // a gilded sunburst wall clock: long rays with ball tips between short ones
    for (const lng of [false, true]) for (let k = 0; k < 12; k++) {
      const a = (k + (lng ? 0 : 0.5)) / 12 * Math.PI * 2 - Math.PI / 2, r1 = R * (lng ? 0.94 : 0.76), wa = lng ? 0.2 : 0.17;
      c.beginPath(); c.moveTo(X + Math.cos(a - wa) * R * 0.44, Y + Math.sin(a - wa) * R * 0.44); c.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1); c.lineTo(X + Math.cos(a + wa) * R * 0.44, Y + Math.sin(a + wa) * R * 0.44); c.closePath(); fo(c, lng ? GOLD : GOLDD, LW * 0.7);
      if (lng) { circ(c, X + Math.cos(a) * R, Y + Math.sin(a) * R, R * 0.075); fo(c, GOLDL, LW * 0.7); }
    }
    circ(c, X, Y, R * 0.5); fo(c, GOLDD); circ(c, X, Y, R * 0.44); c.fillStyle = GOLD; c.fill();
    face(c, X, Y, R * 0.34, GOLDL, GOLDD);
    CL.mid.push({ x: X, y: Y, r: R * 0.34 });
  }
  // the things on the shelf (each standing on y = b, u its size unit)
  function mantel(c, x, b, u) {   // a Napoleon-hat mantel clock: a stepped plinth on ball feet, the humped case, its inlay and fan, an urn finial
    const Y = (v) => b - v * u;
    for (const s of [-1, 1]) { circ(c, x + s * 12 * u, Y(0.9), 1 * u); fo(c, GOLD, LW * 0.7); }
    rr(c, x - 16 * u, Y(3.4), 32 * u, 2.2 * u, 0.6 * u); fo(c, MAHOD); rr(c, x - 14.4 * u, Y(4.8), 28.8 * u, 1.6 * u, 0.5 * u); fo(c, MAHOL);
    const hat = (k) => { c.beginPath(); c.moveTo(x - 13.6 * k * u, Y(4.8)); c.lineTo(x - 13.6 * k * u, Y(4.8 + 2.6 * k)); c.bezierCurveTo(x - 13.6 * k * u, Y(4.8 + 4.8 * k), x - 9.6 * k * u, Y(4.8 + 4.6 * k), x - 8 * k * u, Y(4.8 + 5.6 * k));
      c.bezierCurveTo(x - 7 * k * u, Y(4.8 + 15 * k), x - 3.6 * k * u, Y(4.8 + 17 * k), x, Y(4.8 + 17 * k)); c.bezierCurveTo(x + 3.6 * k * u, Y(4.8 + 17 * k), x + 7 * k * u, Y(4.8 + 15 * k), x + 8 * k * u, Y(4.8 + 5.6 * k));
      c.bezierCurveTo(x + 9.6 * k * u, Y(4.8 + 4.6 * k), x + 13.6 * k * u, Y(4.8 + 4.8 * k), x + 13.6 * k * u, Y(4.8 + 2.6 * k)); c.lineTo(x + 13.6 * k * u, Y(4.8)); };
    hat(1); c.closePath(); fo(c, MAHO);
    hat(0.86); c.strokeStyle = MAHOL; c.lineWidth = Math.max(1, 0.55 * u); c.stroke();
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) / 7 * Math.PI; c.beginPath(); c.moveTo(x, Y(5)); c.arc(x, Y(5), 3.4 * u, a - 0.17, a + 0.17); c.closePath(); c.fillStyle = k % 2 ? MAHOL : GOLDL; c.fill(); }
    for (const s of [-1, 1]) { circ(c, x + s * 11 * u, Y(7), 0.8 * u); c.fillStyle = GOLDL; c.fill(); }
    rr(c, x - 1.4 * u, Y(22.6), 2.8 * u, 1 * u, 0.3 * u); fo(c, GOLDD, LW * 0.7);
    c.beginPath(); c.moveTo(x - 1.8 * u, Y(23.4)); c.quadraticCurveTo(x - 2 * u, Y(25.6), x - 0.7 * u, Y(26)); c.lineTo(x + 0.7 * u, Y(26)); c.quadraticCurveTo(x + 2 * u, Y(25.6), x + 1.8 * u, Y(23.4)); c.closePath(); fo(c, GOLD, LW * 0.7);
    circ(c, x, Y(26.8), 0.8 * u); fo(c, GOLD, LW * 0.6);
    face(c, x, Y(14), 5.2 * u, GOLD, GOLDD);
    CL.mid.push({ x, y: Y(14), r: 5.2 * u });
  }
  function alarm(c, x, b, u) {   // a twin-bell alarm clock: bells, a hammer between, a carry handle, splayed legs, a wind key
    const r = 6 * u, cy = b - 7.8 * u;
    for (const s of [-1, 1]) rod(c, [[x + s * r * 0.5, cy + r * 0.7], [x + s * r * 0.95, b - 0.4 * u]], 0.9 * u, GOLDD);
    rod(c, [[x + r * 0.7, cy - r * 0.1], [x + r * 1.28, cy - r * 0.1]], 0.8 * u, GOLDD);
    for (const s of [-1, 1]) { ell(c, x + r * 1.32, cy - r * 0.1 + s * r * 0.24, r * 0.12, r * 0.26); fo(c, GOLD, LW * 0.7); }
    rod(c, [[x - r * 0.62, cy - r * 0.9], [x - r * 0.5, cy - r * 1.62], [x + r * 0.5, cy - r * 1.62], [x + r * 0.62, cy - r * 0.9]], 0.7 * u, GOLD);
    for (const s of [-1, 1]) {
      c.save(); c.translate(x + s * r * 0.68, cy - r * 0.9); c.rotate(s * 0.55);
      c.beginPath(); c.arc(0, 0, r * 0.46, Math.PI, 0); c.closePath(); fo(c, GOLD, LW * 0.8); rr(c, -r * 0.08, -r * 0.62, r * 0.16, r * 0.18, r * 0.05); fo(c, GOLDD, LW * 0.6); c.restore();
    }
    rod(c, [[x, cy - r * 0.9], [x, cy - r * 1.24]], 0.4 * u, STEELD); circ(c, x, cy - r * 1.28, r * 0.13); fo(c, GOLDD, LW * 0.6);
    circ(c, x, cy, r); fo(c, RUBY);
    circ(c, x, cy, r * 0.84); c.fillStyle = RUBYD; c.fill();
    face(c, x, cy, r * 0.62, GOLD, GOLDD);
    CL.mid.push({ x, y: cy, r: r * 0.62 });
  }
  function watchStand(c, x, b, u) {   // a little watch stand: a turned post on a round foot, its brass arm, a pocket watch hanging on the hook
    const px = x - 2.6 * u, hx = x + 1.4 * u;
    rr(c, x - 4.8 * u, b - 1.8 * u, 9.6 * u, 1.8 * u, 0.8 * u); fo(c, WOODD); rr(c, px - 1.3 * u, b - 3 * u, 2.6 * u, 1.4 * u, 0.5 * u); fo(c, WOOD);
    rod(c, [[px, b - 3 * u], [px, b - 15.4 * u]], 1 * u, WOOD);
    c.beginPath(); c.moveTo(px, b - 15.6 * u); c.quadraticCurveTo(px + 0.4 * u, b - 17 * u, hx - 0.6 * u, b - 16.6 * u); c.quadraticCurveTo(hx + 0.4 * u, b - 16.4 * u, hx, b - 15.2 * u);
    c.strokeStyle = O; c.lineWidth = 0.6 * u + LW * 1.6; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 0.6 * u; c.stroke();
    circ(c, px, b - 15.8 * u, 0.9 * u); fo(c, GOLD, LW * 0.7);
    const wy = b - 9.4 * u, R = 3.8 * u;
    c.beginPath(); c.arc(hx, wy - R - 1.1 * u, 0.9 * u, 0, Math.PI * 2); c.strokeStyle = O; c.lineWidth = 0.5 * u + LW * 1.4; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 0.5 * u; c.stroke();
    rr(c, hx - 0.8 * u, wy - R - 0.5 * u, 1.6 * u, 0.9 * u, 0.3 * u); fo(c, GOLDD, LW * 0.6);
    circ(c, hx, wy, R); fo(c, GOLD); face(c, hx, wy, R * 0.74, GOLDL, GOLDD);
    CL.mid.push({ x: hx, y: wy, r: R * 0.74 });
  }
  function hourglass(c, x, b, u) {   // an hourglass: turned wooden caps, three posts, the glass, sand above and below, its thin stream
    const Y = (v) => b - v * u;
    rr(c, x + 0.6 * u, Y(14.2), 0.9 * u, 12.6 * u, 0.3 * u); c.fillStyle = WOODDD; c.fill();
    const glass = () => { c.beginPath(); c.moveTo(x - 2.9 * u, Y(1.8)); c.bezierCurveTo(x - 3.5 * u, Y(5.4), x - 0.7 * u, Y(6.6), x - 0.5 * u, Y(7.9)); c.bezierCurveTo(x - 0.7 * u, Y(9.2), x - 3.5 * u, Y(10.4), x - 2.9 * u, Y(14));
      c.lineTo(x + 2.9 * u, Y(14)); c.bezierCurveTo(x + 3.5 * u, Y(10.4), x + 0.7 * u, Y(9.2), x + 0.5 * u, Y(7.9)); c.bezierCurveTo(x + 0.7 * u, Y(6.6), x + 3.5 * u, Y(5.4), x + 2.9 * u, Y(1.8)); c.closePath(); };
    glass(); c.fillStyle = GLASS; c.fill();
    c.save(); glass(); c.clip(); c.fillStyle = "#f2c66e"; c.fillRect(x - 4 * u, Y(10.6), 8 * u, 2.8 * u);
    c.beginPath(); c.moveTo(x - 3.6 * u, Y(1.7)); c.quadraticCurveTo(x, Y(6.4), x + 3.6 * u, Y(1.7)); c.closePath(); c.fill();
    c.fillRect(x - 0.22 * u, Y(7.9), 0.44 * u, 3.6 * u); c.restore();
    glass(); outl(c, LW * 0.8);
    for (const s of [-1, 1]) { rr(c, x + s * 3.9 * u - 0.5 * u, Y(14.2), 1 * u, 12.6 * u, 0.3 * u); fo(c, WOODD, LW * 0.7); }
    for (const yy of [0, 14]) { rr(c, x - 5 * u, Y(yy + 1.8), 10 * u, 1.8 * u, 0.7 * u); fo(c, WOOD, LW * 0.8); rr(c, x - 4 * u, Y(yy + 1.8) + (yy ? -0.7 * u : 1.8 * u), 8 * u, 0.7 * u, 0.3 * u); fo(c, WOODL, LW * 0.6); }
  }
  function carriage(c, x, b, u) {   // a brass carriage clock: a cornice, a carry handle, corner columns, a glass panel showing a wheel, bun feet
    const Y = (v) => b - v * u;
    for (const s of [-1, 1]) { circ(c, x + s * 4.2 * u, Y(0.8), 0.9 * u); fo(c, GOLDD, LW * 0.7); }
    rr(c, x - 5.8 * u, Y(2.6), 11.6 * u, 1.6 * u, 0.4 * u); fo(c, GOLDD);
    c.beginPath(); c.moveTo(x - 3.4 * u, Y(16)); c.bezierCurveTo(x - 3.4 * u, Y(19.6), x + 3.4 * u, Y(19.6), x + 3.4 * u, Y(16)); c.strokeStyle = O; c.lineWidth = 0.8 * u + LW * 1.6; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 0.8 * u; c.stroke();
    rr(c, x - 4.8 * u, Y(14), 9.6 * u, 11.4 * u, 0.3 * u); fo(c, BRASS);
    rr(c, x - 3.2 * u, Y(6.6), 6.4 * u, 3.4 * u, 0.3 * u); fo(c, GLASS, LW * 0.7);
    gearPath(c, x - 0.6 * u, Y(4.9), 1.4 * u, 8, 0.4 * u); fo(c, GOLD, LW * 0.5); circ(c, x - 0.6 * u, Y(4.9), 0.4 * u); c.fillStyle = RUBY; c.fill();
    gearPath(c, x + 1.6 * u, Y(5.6), 0.9 * u, 6, 0.3 * u); fo(c, STEEL, LW * 0.5);
    for (const s of [-1, 1]) { rr(c, x + s * 4.2 * u - 0.7 * u, Y(14), 1.4 * u, 11.4 * u, 0.4 * u); fo(c, GOLD, LW * 0.7); }
    rr(c, x - 5.8 * u, Y(15.6), 11.6 * u, 1.8 * u, 0.4 * u); fo(c, GOLDD);
    face(c, x, Y(10.4), 2.6 * u, GOLDL, GOLDD);
    CL.mid.push({ x, y: Y(10.4), r: 2.6 * u });
  }
  function toolRack(c, x0, x1, y, u) {   // a brass rail under the shelf, each tool on its hook: chunky handles, each with a cream or colour band
    const L = LW;
    for (const x of [x0 + 1.4 * u, x1 - 1.4 * u]) { rr(c, x - 0.8 * u, y - 6 * u, 1.6 * u, 6.6 * u, 0.4 * u); fo(c, BRASSD, L); }
    rr(c, x0, y - 0.9 * u, x1 - x0, 1.8 * u, 0.9 * u); fo(c, BRASS, L);
    const n = 7, st = (x1 - x0 - 6 * u) / (n - 1);
    for (let k = 0; k < n; k++) {
      const x = x0 + 3 * u + k * st, t = y + 0.9 * u;
      c.beginPath(); c.arc(x, t + 0.7 * u, 0.8 * u, Math.PI * 1.1, Math.PI * 2.4); c.strokeStyle = O; c.lineWidth = Math.max(2, 0.75 * u); c.stroke(); c.strokeStyle = GOLDD; c.lineWidth = Math.max(1, 0.4 * u); c.stroke();
      const top = t + 1.4 * u;
      if (k === 0 || k === 3 || k === 6) {   // a screwdriver: a fat coloured handle with a cream band, a steel shaft
        const col = CAPS[k === 0 ? 0 : k === 3 ? 1 : 4];
        rr(c, x - 0.55 * u, top + 5.4 * u, 1.1 * u, 5.4 * u, 0.3 * u); fo(c, STEELL, L);
        rr(c, x - 1.5 * u, top, 3 * u, 5.8 * u, 1 * u); fo(c, col, L);
        c.fillStyle = CREAM; c.fillRect(x - 1.5 * u + L / 2, top + 3.6 * u, 3 * u - L, 0.9 * u);
        c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(x + 0.6 * u, top + 0.5 * u, 0.6 * u, 3 * u);
      } else if (k === 1) {   // tweezers: two broad steel legs from a round head
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 0.2 * u, top + 0.6 * u); c.lineTo(x + s * 1.2 * u, top + 0.6 * u); c.lineTo(x + s * 1.5 * u, top + 6 * u); c.lineTo(x + s * 0.5 * u, top + 9.6 * u); c.lineTo(x + s * 0.2 * u, top + 9.4 * u); c.lineTo(x + s * 0.5 * u, top + 6 * u); c.closePath(); fo(c, STEEL, L); }
        rr(c, x - 1.4 * u, top - 0.2 * u, 2.8 * u, 1.6 * u, 0.7 * u); fo(c, STEEL, L);
        c.fillStyle = TEAL; c.fillRect(x - 1.4 * u, top + 3.2 * u, 0.9 * u, 1.4 * u); c.fillRect(x + 0.5 * u, top + 3.2 * u, 0.9 * u, 1.4 * u);
      } else if (k === 2) {   // a file: a fat wooden handle with a red band, a steel blade
        rr(c, x - 1.2 * u, top, 2.4 * u, 4.2 * u, 0.9 * u); fo(c, WOODL, L);
        c.fillStyle = RUBY; c.fillRect(x - 1.2 * u + L / 2, top + 2.8 * u, 2.4 * u - L, 0.8 * u);
        c.beginPath(); c.moveTo(x - 1 * u, top + 4.2 * u); c.lineTo(x + 1 * u, top + 4.2 * u); c.lineTo(x + 0.45 * u, top + 10.8 * u); c.lineTo(x - 0.45 * u, top + 10.8 * u); c.closePath(); fo(c, STEELD, L);
      } else if (k === 4) {   // a little brush: a handle, a brass ferrule, a cream tuft
        rr(c, x - 0.8 * u, top, 1.6 * u, 6 * u, 0.6 * u); fo(c, WOOD, L); c.fillStyle = TEAL; c.fillRect(x - 0.8 * u + L / 2, top + 1.2 * u, 1.6 * u - L, 0.8 * u);
        rr(c, x - 1.1 * u, top + 5.6 * u, 2.2 * u, 1.3 * u, 0.3 * u); fo(c, BRASS, L);
        c.beginPath(); c.moveTo(x - 1.1 * u, top + 6.9 * u); c.lineTo(x + 1.1 * u, top + 6.9 * u); c.lineTo(x + 1.8 * u, top + 10 * u); c.quadraticCurveTo(x, top + 10.8 * u, x - 1.8 * u, top + 10 * u); c.closePath(); fo(c, "#f1d9a6", L);
      } else {   // a little hammer, hung by its handle, the head at the bottom
        rr(c, x - 0.7 * u, top, 1.4 * u, 7.4 * u, 0.6 * u); fo(c, WOOD, L); c.fillStyle = CREAM; c.fillRect(x - 0.7 * u + L / 2, top + 1 * u, 1.4 * u - L, 0.8 * u);
        rr(c, x - 2.6 * u, top + 7 * u, 5.2 * u, 2.4 * u, 0.6 * u); fo(c, STEEL, L); c.fillStyle = STEELD; c.fillRect(x + 1.2 * u, top + 7.4 * u, 1.2 * u, 1.6 * u);
      }
    }
  }
  // ---------- the bench back: bold little things standing along its edge (each returns its width) ----------
  const SPOOL = [[RUBY, RUBYD], [TEAL, TEALD], [BLUE, BLUED], ["#8fd18a", "#6fb06a"], ["#c79ae6", "#a77cc6"], [AMBER, "#d48a2a"]];
  const BITS = [
    function gearJar(c, x, bt, s) {
      const w = s * 0.84, jar = () => rr(c, x, bt - s * 0.9, w, s * 0.9, s * 0.14);
      jar(); c.fillStyle = GLASS; c.fill();
      c.save(); jar(); c.clip();
      for (const [gx, gy, gr, col, n] of [[0.3, 0.24, 0.24, GOLD, 7], [0.62, 0.3, 0.19, ROSE, 6], [0.4, 0.56, 0.15, STEEL, 6]]) { gearPath(c, x + gx * w, bt - gy * s, gr * s, n, gr * s * 0.32); fo(c, col, LW * 0.7); circ(c, x + gx * w, bt - gy * s, gr * s * 0.28); c.fillStyle = O; c.fill(); }
      c.restore(); jar(); outl(c);
      rr(c, x - s * 0.04, bt - s * 1.06, w + s * 0.08, s * 0.18, s * 0.05); fo(c, BRASS);
      c.save(); rr(c, x - s * 0.04, bt - s * 1.06, w + s * 0.08, s * 0.18, s * 0.05); c.clip(); c.fillStyle = BRASSD; for (let k = 1; k < 7; k++) c.fillRect(x - s * 0.04 + k * (w + s * 0.08) / 7 - s * 0.02, bt - s * 1.06, s * 0.04, s * 0.18); c.restore();
      rr(c, x - s * 0.04, bt - s * 1.06, w + s * 0.08, s * 0.18, s * 0.05); outl(c);
      return w;
    },
    function spool(c, x, bt, s, v) {
      const [col, dk] = SPOOL[v % SPOOL.length], w = s * 0.6;
      rr(c, x + w * 0.12, bt - s * 0.8, w * 0.76, s * 0.66, 2); fo(c, col);
      c.fillStyle = dk; for (let k = 1; k < 5; k++) c.fillRect(x + w * 0.16, bt - s * 0.8 + k * s * 0.13, w * 0.68, Math.max(1, s * 0.035));
      c.beginPath(); c.moveTo(x + w * 0.86, bt - s * 0.42); c.quadraticCurveTo(x + w * 1.25, bt - s * 0.3, x + w * 1.1, bt - s * 0.02); c.strokeStyle = O; c.lineWidth = s * 0.06 + LW; c.stroke(); c.strokeStyle = col; c.lineWidth = s * 0.06; c.stroke();
      for (const y of [bt - s * 0.92, bt - s * 0.14]) { rr(c, x, y, w, s * 0.14, s * 0.04); fo(c, WOODL); }
      return w * 1.2;
    },
    function oilBottle(c, x, bt, s) {
      const w = s * 0.52;
      rr(c, x, bt - s * 0.72, w, s * 0.72, s * 0.12); fo(c, "#d6893a");
      rr(c, x + w * 0.12, bt - s * 0.52, w * 0.76, s * 0.28, s * 0.04); c.fillStyle = CREAM; c.fill();
      c.beginPath(); c.moveTo(x + w * 0.5, bt - s * 0.48); c.quadraticCurveTo(x + w * 0.68, bt - s * 0.34, x + w * 0.5, bt - s * 0.29); c.quadraticCurveTo(x + w * 0.32, bt - s * 0.34, x + w * 0.5, bt - s * 0.48); c.fillStyle = AMBER; c.fill();
      rr(c, x + w * 0.26, bt - s * 0.86, w * 0.48, s * 0.16, s * 0.03); fo(c, SLATE);
      ell(c, x + w * 0.5, bt - s * 0.98, w * 0.24, s * 0.13); fo(c, RUBY);
      return w;
    },
    function drawers(c, x, bt, s) {
      const w = s * 1.04, h = s * 0.8;
      rr(c, x, bt - h, w, h, s * 0.05); fo(c, WOODD);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const dx = x + s * 0.07 + i * (w - s * 0.07) / 2, dy = bt - h + s * 0.07 + j * (h - s * 0.07) / 2, dw = (w - s * 0.07) / 2 - s * 0.07, dh = (h - s * 0.07) / 2 - s * 0.07;
        rr(c, dx, dy, dw, dh, s * 0.03); c.fillStyle = WOODL; c.fill();
        rr(c, dx + dw * 0.24, dy + dh * 0.16, dw * 0.52, dh * 0.3, 1); c.fillStyle = CREAM; c.fill();
        circ(c, dx + dw / 2, dy + dh * 0.68, Math.max(1.2, s * 0.045)); c.fillStyle = GOLDDD; c.fill();
      }
      rr(c, x - s * 0.05, bt - h - s * 0.08, w + s * 0.1, s * 0.1, s * 0.03); fo(c, WOOD);
      return w;
    },
    function bellJar(c, x, bt, s) {
      const w = s * 0.8, cx = x + w / 2, R = w * 0.38;
      const dome = () => { c.beginPath(); c.moveTo(cx - R, bt - s * 0.14); c.lineTo(cx - R, bt - s * 0.6); c.arc(cx, bt - s * 0.6, R, Math.PI, 0); c.lineTo(cx + R, bt - s * 0.14); c.closePath(); };
      dome(); c.fillStyle = GLASS; c.fill();
      circ(c, cx, bt - s * 0.44, R * 0.66); fo(c, GOLD, LW * 0.8); circ(c, cx, bt - s * 0.44, R * 0.44); c.fillStyle = CREAM; c.fill();
      c.beginPath(); c.moveTo(cx, bt - s * 0.44); c.lineTo(cx, bt - s * 0.44 - R * 0.34); c.moveTo(cx, bt - s * 0.44); c.lineTo(cx + R * 0.26, bt - s * 0.44); c.strokeStyle = O; c.lineWidth = Math.max(1, s * 0.04); c.stroke();
      dome(); outl(c); circ(c, cx, bt - s * 0.6 - R - s * 0.04, s * 0.06); fo(c, GLASSD, LW * 0.8);
      rr(c, x, bt - s * 0.16, w, s * 0.16, s * 0.05); fo(c, WOOD);
      return w;
    },
    function loupe(c, x, bt, s) {   // a jeweller's eye loupe on a little brass stand: a short black barrel seen three-quarter, its glass lens towards you
      const w = s * 0.66, cy = bt - s * 0.5, R = w * 0.33, fx = x + w * 0.36, bx = x + w * 0.68;
      rr(c, x + w * 0.1, bt - s * 0.1, w * 0.8, s * 0.1, s * 0.04); fo(c, WOOD);                  // the foot
      rr(c, x + w * 0.5 - s * 0.04, cy + R * 0.6, s * 0.08, bt - s * 0.1 - cy - R * 0.6, 1); fo(c, BRASS, LW * 0.8);   // the post
      ell(c, bx, cy, R * 0.5, R * 0.86); fo(c, "#2f2c36");                                        // the barrel's back end
      c.beginPath(); c.moveTo(fx, cy - R); c.lineTo(bx, cy - R * 0.86); c.lineTo(bx, cy + R * 0.86); c.lineTo(fx, cy + R); c.closePath(); fo(c, "#46434f");   // its short side
      c.fillStyle = "#2f2c36"; for (let k = 1; k < 4; k++) { const xx = lerp(fx, bx, k / 4); c.fillRect(xx - s * 0.012, cy - R * 0.9, s * 0.024, R * 1.8); }   // ridges round it
      ell(c, fx, cy, R * 0.62, R); fo(c, "#46434f");                                                // the front ring
      ell(c, fx, cy, R * 0.48, R * 0.8); fo(c, GOLD, LW * 0.8);                                    // a brass rim
      ell(c, fx, cy, R * 0.36, R * 0.64); c.fillStyle = "#cfe9f0"; c.fill();                      // the glass
      return w;
    },
    function drivers(c, x, bt, s, v) {
      const w = s * 0.96;
      for (let k = 0; k < 4; k++) {
        const dx = x + w * (0.16 + k * 0.23), ht = s * (0.62 + ((k + v) % 3) * 0.12);
        rr(c, dx - s * 0.035, bt - ht + s * 0.3, s * 0.07, ht - s * 0.3, 1); fo(c, STEELL, LW * 0.7);
        rr(c, dx - s * 0.08, bt - ht, s * 0.16, s * 0.34, s * 0.06); fo(c, CAPS[(k + v) % CAPS.length], LW * 0.8);
      }
      rr(c, x, bt - s * 0.28, w, s * 0.28, s * 0.05); fo(c, WOOD); c.fillStyle = WOODL; c.fillRect(x + s * 0.05, bt - s * 0.24, w - s * 0.1, s * 0.06);
      return w;
    },
  ];
  function bakeSky(W, H, hz, DPR) {
    const L = (w, h, fn) => A.bake(w * DPR, h * DPR, (c) => { c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round"; fn(c, w, h); }, 1);
    const lw = Math.max(1.5, H * 0.005); LW = lw;
    // the far wall: plaster, a ceiling beam, the arched window on the sunset town, its light on the wall, a grandfather
    // clock, the watchmaker's pocket-watch sign hanging from the beam, a banjo clock
    const w1 = Math.max(1000, Math.round(W * 1.4));
    CL.far.length = 0; CL.mid.length = 0;
    const far = L(w1, hz, (c, w, h) => {
      LW = lw * 0.75; c.fillStyle = WALL; c.fillRect(0, 0, w, h);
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
      watchSign(c, w * 0.47, h * 0.05, h * 0.085);
      grandfather(c, w * 0.7, h * 0.99, h * 0.0078);
      banjo(c, w * 0.9, h * 0.16, h * 0.0115);
      // the ceiling beam along the top
      c.fillStyle = WOODD; c.fillRect(0, 0, w, h * 0.05); c.fillStyle = WOOD; c.fillRect(0, h * 0.032, w, h * 0.018);
      c.beginPath(); c.moveTo(0, h * 0.05); c.lineTo(w, h * 0.05); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
    });
    // the wall of clocks and the shelf (nearer, so they move a little more)
    const w2 = Math.max(1000, Math.round(W * 1.15));
    const mid = L(w2, hz, (c, w, h) => {
      const sy = h * 0.5, s0 = w * 0.38, s1 = w * 0.98, S = s1 - s0, u = h * 0.01; LW = lw * 0.72;
      cuckoo(c, w * 0.1, h * 0.07, h * 0.0029);
      sunburst(c, w * 0.27, h * 0.3, h * 0.13);
      // the shelf: a top board, its moulded front lip, two scroll brackets; the tool rack under it
      for (const x of [s0 + S * 0.05, s1 - S * 0.05]) {
        c.beginPath(); c.moveTo(x, sy + 4 * u); c.lineTo(x + 5.4 * u, sy + 4 * u); c.bezierCurveTo(x + 5.4 * u, sy + 7.6 * u, x + 1.4 * u, sy + 7 * u, x + 1.4 * u, sy + 10.4 * u);
        c.quadraticCurveTo(x + 1.4 * u, sy + 12.6 * u, x, sy + 12.6 * u); c.closePath(); fo(c, WOODD);
        circ(c, x + 1.6 * u, sy + 11 * u, 1 * u); fo(c, WOODL, lw * 0.7); circ(c, x + 4.2 * u, sy + 5.4 * u, 0.7 * u); c.fillStyle = WOODL; c.fill();
      }
      toolRack(c, s0 + S * 0.2, s0 + S * 0.62, sy + 7.4 * u, u);
      rr(c, s0, sy, S, 1.4 * u, 0.4 * u); fo(c, WOODL);
      rr(c, s0, sy + 1.4 * u, S, 2.4 * u, 0.4 * u); fo(c, WOOD);
      c.fillStyle = WOODD; c.fillRect(s0 + 0.5 * u, sy + 2.9 * u, S - u, 0.5 * u);
      rr(c, s0 + 0.8 * u, sy + 3.8 * u, S - 1.6 * u, 1.1 * u, 0.5 * u); fo(c, WOODD, lw * 0.8);
      // on it: a Napoleon-hat mantel clock, a twin-bell alarm clock, a pocket watch on its stand, an hourglass, a carriage clock
      mantel(c, s0 + S * 0.13, sy, u);
      alarm(c, s0 + S * 0.34, sy, u);
      watchStand(c, s0 + S * 0.5, sy, u);
      hourglass(c, s0 + S * 0.64, sy, u);
      carriage(c, s0 + S * 0.82, sy, u);
    });
    // the back of the bench: its edge board, and along it jars of wheels, spools, oil bottles, a drawer cabinet, a bell jar, a loupe, screwdrivers
    const w3 = Math.max(1000, Math.round(W * 1.0)), h3 = Math.round(hz * 0.3);
    const near = L(w3, h3, (c, w, h) => {
      const bt = h * 0.62; LW = lw * 0.8;
      seed = 9; let x = h * 0.2, last = -1, n = 0;
      while (x < w - h * 0.75) {
        let k = (rnd() * BITS.length) | 0; if (k === last) k = (k + 1 + ((rnd() * 3) | 0)) % BITS.length;
        const s = h * (0.34 + rnd() * 0.16) * (k === 3 ? 1.1 : k === 0 || k === 4 ? 1.05 : 1);
        x += BITS[k](c, x, bt, s, n++) + h * (0.12 + rnd() * 0.3); last = k;
      }
      c.fillStyle = WOODD; c.fillRect(0, bt, w, h - bt); c.beginPath(); c.moveTo(0, bt); c.lineTo(w, bt); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
      c.fillStyle = WOODL; c.fillRect(0, bt + lw * 0.5, w, (h - bt) * 0.12);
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
          if (c.pend) {   // a pendulum swinging under its clock (the grandfather clock, the cuckoo)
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
    const pw = R * Math.max(u1, u2) * DPRn, imL = A.pick(SPR.tt_lidart, pw), imR = A.pick(SPR.tt_lidart2, pw), ih = imL.height;
    const pad = imL.width * 2 / 504, iw = imL.width * 500 / 504, fw = iw * 2;   // each quarter's drawn part, inside its clear margins
    const cols = clamp(Math.ceil(Math.abs(x2 - x1) / 4), 1, 56);   // thin enough up close that its edges don't step
    for (let c = 0; c < cols; c++) {
      const ta = c / cols, tb = (c + 1) / cols, da = lerp(d0, d1, ta), db = lerp(d0, d1, tb);
      if (db < -R || da > R) continue;
      const us = lerp(u1, u2, (ta + tb) / 2), yb = lerp(y1, y2, (ta + tb) / 2), hp = R * 0.52 * us;   // the top half only, leaning back (so lower): it stands on its cut edge
      const xa = lerp(x1, x2, ta), xb = lerp(x1, x2, tb), fx = clamp((da + R) / (2 * R), 0, 1) * fw, sw = Math.max(0.5, ((db - da) / (2 * R)) * fw);
      const right = fx + sw / 2 >= iw, sx0 = Math.min(iw - 0.5, right ? Math.max(0, fx - iw) : fx);   // which quarter this column comes from
      g.drawImage(right ? imR : imL, pad + sx0, 0, Math.max(0.5, Math.min(sw, iw - sx0)), ih, Math.min(xa, xb), yb - hp, Math.abs(xb - xa) + 0.7, hp);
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
    SP.tt_lidart = M(lidArt(0)); SP.tt_lidart2 = M(lidArt(1)); SP.tt_hinge = M(hinge());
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
