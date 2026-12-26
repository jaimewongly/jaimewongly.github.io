/* Pocket Parlour: the drawings. Flat fills, one #7a4e32 outline, no gloss and no glow.
   The table is drawn in table units (see physics.js) under a canvas transform; balls, people and words are drawn
   upright in screen pixels, so numbers never turn on their side. */
window.BL_ART = (() => {
  "use strict";
  const O = "#7a4e32";
  const PAL = {
    felt: "#3f8c7d", feltPool: "#46978a", feltPool2: "#4d9f92", cushion: "#33776a", cushionLine: "#2c695e",
    rail: "#8a5636", railTop: "#9c6642", railDeep: "#6f4127", brass: "#e2bb62", brassDeep: "#c99a43",
    pocket: "#3a2a22", pocketIn: "#2b1e18", sight: "#f4e4c4",
    floor: "#d8b28a", floorDeep: "#cda47b", rug: "#9c5a5c", rugField: "#a86466", rugBand: "#ecd3a8", rugLine: "#7f4547",
  };
  // the ball colours: soft, warm takes on the classic set (8 is a deep chocolate, not black)
  const BALL = {
    1: "#f2c14e", 2: "#5b82c6", 3: "#d65f4f", 4: "#8d6fbb", 5: "#ee9147", 6: "#4f9b6b", 7: "#a44e45", 8: "#4b3a32",
  };
  const ballColour = (n) => (n === 0 ? "#fffaf3" : BALL[n > 8 ? n - 8 : n]);
  const striped = (n) => n > 8;

  // ---------- a ball, upright, at screen (X, Y) with radius R ----------
  // o: { a: alpha, ring: true for a trick-shot target, s: extra scale (a ball dropping or popping) }
  function ball(ctx, n, X, Y, R, o = {}) {
    const s = o.s == null ? 1 : o.s, r = R * s;
    if (r <= 0.3) return;
    ctx.save();
    if (o.a != null) ctx.globalAlpha = o.a;
    // a soft flat shadow ellipse (about 8% black), a little down and right of the ball
    if (!o.noShadow) {
      ctx.fillStyle = "rgba(40,22,12,.2)";
      ctx.beginPath(); ctx.ellipse(X + r * 0.16, Y + r * 0.26, r * 1.0, r * 0.92, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (o.ring) {
      // a trick-shot target: a gold ring round the ball, the felt showing in between
      ctx.beginPath(); ctx.arc(X, Y, r * 1.52, 0, Math.PI * 2);
      ctx.strokeStyle = O; ctx.lineWidth = Math.max(3, r * 0.36); ctx.stroke();
      ctx.strokeStyle = "#f6cd57"; ctx.lineWidth = Math.max(1.6, r * 0.2); ctx.stroke();
    }
    const lw = Math.max(1.3, r * 0.14);
    ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2);
    ctx.fillStyle = striped(n) ? "#fffaf3" : ballColour(n); ctx.fill();
    if (striped(n)) {
      ctx.save(); ctx.clip();
      ctx.fillStyle = ballColour(n); ctx.fillRect(X - r, Y - r * 0.56, r * 2, r * 1.12);
      ctx.restore();
    }
    ctx.lineWidth = lw; ctx.strokeStyle = O;
    ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.stroke();
    if (n > 0) {
      ctx.beginPath(); ctx.arc(X, Y, r * 0.5, 0, Math.PI * 2); ctx.fillStyle = "#fffaf3"; ctx.fill();
      ctx.lineWidth = Math.max(0.8, r * 0.07); ctx.stroke();
      const fs = r * (n > 9 ? 0.56 : 0.66);
      ctx.fillStyle = "#5a4636"; ctx.font = `600 ${fs.toFixed(1)}px Fredoka, system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(n), X, Y + r * 0.04);
    }
    ctx.restore();
  }

  // ---------- the table, in table units (transform already set; k = screen px per unit) ----------
  const RW = 58;   // rail width
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function table(ctx, k, T) {
    const W = T.W, H = T.H, lw = 2.6 / k;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    // the table's flat shadow on the rug
    ctx.fillStyle = "rgba(50,22,18,.28)"; rr(ctx, -RW + 8, -RW + 16, W + 2 * RW, H + 2 * RW, 40); ctx.fill();
    // walnut rails
    ctx.fillStyle = PAL.rail; ctx.strokeStyle = O; ctx.lineWidth = lw;
    rr(ctx, -RW, -RW, W + 2 * RW, H + 2 * RW, 40); ctx.fill(); ctx.stroke();
    // a lighter top band on the rails, and a darker inner lip
    ctx.fillStyle = PAL.railTop; rr(ctx, -RW + 9, -RW + 9, W + 2 * RW - 18, H + 2 * RW - 18, 32); ctx.fill();
    ctx.fillStyle = PAL.railDeep; rr(ctx, -22, -22, W + 44, H + 44, 10); ctx.fill();
    // cushions, then the felt
    ctx.fillStyle = PAL.cushion; ctx.fillRect(-16, -16, W + 32, H + 32);
    ctx.fillStyle = PAL.felt; ctx.fillRect(0, 0, W, H);
    // the lamp's pool of light: two flat, slightly lighter ovals
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.fillStyle = PAL.feltPool; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * 0.46, H * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.feltPool2; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * 0.3, H * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // a fine line where the cushion meets the felt
    ctx.strokeStyle = PAL.cushionLine; ctx.lineWidth = 1.6 / k; ctx.strokeRect(0, 0, W, H);
    // the spots: the head and the foot (small cream rings, not dots)
    ctx.strokeStyle = "rgba(255,250,243,.45)"; ctx.lineWidth = 2.2 / k;
    [[W * 0.25, H / 2], [W * 0.72, H / 2]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke(); });
    // diamonds (the sights) along the rails
    ctx.fillStyle = PAL.sight; ctx.strokeStyle = O; ctx.lineWidth = 1.4 / k;
    const dia = (x, y) => { ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    const mid = -RW / 2 - 6;
    [1, 2, 3, 5, 6, 7].forEach((i) => { dia(W * i / 8, mid); dia(W * i / 8, H - mid); });
    [1, 2, 3].forEach((i) => { dia(mid, H * i / 4); dia(W - mid, H * i / 4); });
    // brass corner caps and the pockets
    ctx.lineWidth = lw;
    const corners = [[0, 0, -1, -1], [W, 0, 1, -1], [0, H, -1, 1], [W, H, 1, 1]];
    for (const [x, y, sx, sy] of corners) {
      ctx.save();
      ctx.beginPath(); rr(ctx, -RW, -RW, W + 2 * RW, H + 2 * RW, 40); ctx.clip();
      ctx.fillStyle = PAL.brass; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.arc(x + sx * 14, y + sy * 14, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.brassDeep; ctx.beginPath(); ctx.arc(x + sx * 14, y + sy * 14, 44, 0, Math.PI * 2); ctx.fill();
      // the brass catches the lamp on its upper-left curve
      ctx.strokeStyle = "#f1d58a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + sx * 14, y + sy * 14, 49, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = PAL.pocket; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.arc(x + sx * 9, y + sy * 9, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#5a3e2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + sx * 9, y + sy * 9, 29, 0, Math.PI * 2); ctx.stroke();   // the leather lip
      ctx.fillStyle = PAL.pocketIn; ctx.beginPath(); ctx.arc(x + sx * 13, y + sy * 13, 23, 0, Math.PI * 2); ctx.fill();
    }
    for (const sy of [-1, 1]) {
      const x = W / 2, y = sy < 0 ? 0 : H;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 70, sy < 0 ? -RW : H + 4, 140, RW); ctx.clip();
      ctx.fillStyle = PAL.brass; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.ellipse(x, y + sy * 22, 50, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.brassDeep; ctx.beginPath(); ctx.ellipse(x, y + sy * 22, 40, 35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f1d58a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y + sy * 22, 45, 39.5, 0, Math.PI * 1.05, Math.PI * 1.4); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = PAL.pocket; ctx.strokeStyle = O; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(x, y + sy * 15, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#5a3e2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y + sy * 15, 25.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = O; ctx.lineWidth = lw;
      ctx.fillStyle = PAL.pocketIn; ctx.beginPath(); ctx.arc(x, y + sy * 19, 20, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- the parlour around the table (screen pixels) ----------
  // A games room seen from above: oak plank floor, a kilim rug under the table, and a few real things round the edges
  // (potted ferns, a wingback armchair, a side table set for tea, a leather pouf with the paper, a sideboard with the
  // spare cue and the triangle). Light comes from the upper left: edges that face it get a light strip, the far sides
  // a shade. z = the table's px per unit, so the room grows with the table. Inner detail has no outline colour.
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const LWB = (z) => Math.max(1.3, 2.2 * z / 0.55), LWS = (z) => Math.max(1.1, 1.7 * z / 0.55), LWT = (z) => Math.max(0.9, 1.3 * z / 0.55);
  function shadow(ctx, draw) { ctx.save(); ctx.fillStyle = "rgba(90,62,42,.2)"; draw(); ctx.fill(); ctx.restore(); }

  // a fern in a terracotta pot, seen from above: fronds with leaflets down both sides, in four greens
  function fern(ctx, x, y, z, seed = 0) {
    const G = ["#4f7a45", "#5d8a50", "#6e9a52", "#97b872"], pr = 54 * z;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    shadow(ctx, () => { ctx.beginPath(); ctx.arc(x + 9 * z, y + 12 * z, pr * 1.05, 0, Math.PI * 2); });
    // the pot: rim, its inner lip, the soil
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    ctx.fillStyle = "#b87048"; ctx.beginPath(); ctx.arc(x, y, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#cc8a5e"; ctx.beginPath(); ctx.arc(x - 3 * z, y - 3 * z, pr * 0.9, Math.PI * 0.9, Math.PI * 1.75); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9c5c3a"; ctx.beginPath(); ctx.arc(x, y, pr * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a4030"; ctx.beginPath(); ctx.arc(x + 1.5 * z, y + 1.5 * z, pr * 0.72, 0, Math.PI * 2); ctx.fill();
    // the fronds: longest first, so the short ones sit on top
    const n = 11, fr = [];
    for (let i = 0; i < n; i++) fr.push({ a: seed + (i / n) * Math.PI * 2 + (hash(i + seed * 9) - 0.5) * 0.4, l: (86 + hash(i * 3 + seed) * 64) * z, c: G[i % 4], bend: (hash(i * 7 + seed) - 0.5) * 0.9 });
    fr.sort((a, b) => b.l - a.l);
    for (const f of fr) {
      const ca = Math.cos(f.a), sa = Math.sin(f.a), px = -sa, py = ca;
      const P = (t) => { const d = f.l * t, side = f.bend * f.l * 0.22 * t * t; return [x + ca * d + px * side, y + sa * d + py * side]; };
      // leaflets, biggest near the middle of the frond
      ctx.fillStyle = f.c; ctx.strokeStyle = "#3f6238"; ctx.lineWidth = LWT(z) * 0.8;
      for (let k = 1; k <= 9; k++) {
        const t = 0.12 + k * 0.095; if (t > 0.98) break;
        const [lx, ly] = P(t), [nx, ny] = P(Math.min(1, t + 0.05)), dx = nx - lx, dy = ny - ly, dl = Math.hypot(dx, dy) || 1;
        const ux = dx / dl, uy = dy / dl, size = f.l * 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 4 * z;
        for (const sd of [-1, 1]) {
          const ox = -uy * sd, oy = ux * sd, tx = lx + (ox * 0.85 + ux * 0.5) * size, ty = ly + (oy * 0.85 + uy * 0.5) * size;
          ctx.beginPath(); ctx.moveTo(lx, ly);
          ctx.quadraticCurveTo(lx + ox * size * 0.55 - ux * size * 0.1, ly + oy * size * 0.55 - uy * size * 0.1, tx, ty);
          ctx.quadraticCurveTo(lx + ox * size * 0.2 + ux * size * 0.55, ly + oy * size * 0.2 + uy * size * 0.55, lx + ux * size * 0.3, ly + uy * size * 0.3);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      // the stem
      ctx.strokeStyle = "#3f6238"; ctx.lineWidth = LWS(z);
      ctx.beginPath(); ctx.moveTo(x, y); for (let t = 0.1; t <= 1.001; t += 0.1) ctx.lineTo(...P(t)); ctx.stroke();
    }
    ctx.restore();
  }

  // a wingback armchair from above, its seat facing the table: wings and rolled arms, a piped seat cushion,
  // diamond tufting on the back, a blue cushion, and a linen throw with fringed ends over one arm
  function armchair(ctx, x, y, z, rot) {
    const M = "#d4a843", MS = "#b38a2e", ML = "#e2bf66";
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = "round"; ctx.lineCap = "round";
    shadow(ctx, () => rr(ctx, -96 * z + 9 * z, -96 * z + 13 * z, 192 * z, 192 * z, 40 * z));
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    // the back with its wings
    ctx.fillStyle = M; ctx.beginPath();
    ctx.moveTo(-96 * z, -40 * z); ctx.quadraticCurveTo(-98 * z, -96 * z, -40 * z, -96 * z); ctx.lineTo(40 * z, -96 * z); ctx.quadraticCurveTo(98 * z, -96 * z, 96 * z, -40 * z);
    ctx.lineTo(96 * z, -10 * z); ctx.lineTo(-96 * z, -10 * z); ctx.closePath(); ctx.fill(); ctx.stroke();
    // tufting: a diamond seam pattern on the back's inside face
    ctx.save(); rr(ctx, -66 * z, -86 * z, 132 * z, 50 * z, 14 * z); ctx.clip();
    ctx.fillStyle = MS; ctx.fillRect(-70 * z, -90 * z, 140 * z, 60 * z);
    ctx.strokeStyle = "#9c7826"; ctx.lineWidth = LWT(z);
    for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 22 * z, -90 * z); ctx.lineTo(k * 22 * z + 56 * z, -30 * z); ctx.moveTo(k * 22 * z, -90 * z); ctx.lineTo(k * 22 * z - 56 * z, -30 * z); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = LWS(z); rr(ctx, -66 * z, -86 * z, 132 * z, 50 * z, 14 * z); ctx.stroke();
    // the rolled arms
    for (const sd of [-1, 1]) {
      ctx.fillStyle = sd < 0 ? ML : M; ctx.lineWidth = LWB(z); ctx.strokeStyle = O;
      rr(ctx, sd < 0 ? -98 * z : 62 * z, -40 * z, 36 * z, 136 * z, 16 * z); ctx.fill(); ctx.stroke();
      ctx.fillStyle = sd < 0 ? M : MS; ctx.beginPath(); ctx.ellipse(sd * 80 * z, 84 * z, 15 * z, 10 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = MS; ctx.lineWidth = LWT(z); ctx.beginPath(); ctx.ellipse(sd * 80 * z, 84 * z, 9 * z, 5.5 * z, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // the seat cushion, piped round the edge
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z); ctx.fillStyle = ML; rr(ctx, -62 * z, -34 * z, 124 * z, 124 * z, 18 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = M; ctx.beginPath(); ctx.moveTo(62 * z, -10 * z); ctx.lineTo(62 * z, 72 * z); ctx.quadraticCurveTo(62 * z, 90 * z, 44 * z, 90 * z); ctx.lineTo(-40 * z, 90 * z); ctx.lineTo(-40 * z, 74 * z); ctx.lineTo(46 * z, 74 * z); ctx.lineTo(46 * z, -10 * z); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = MS; ctx.lineWidth = LWT(z); rr(ctx, -54 * z, -26 * z, 108 * z, 108 * z, 13 * z); ctx.stroke();
    // a dusty-blue scatter cushion leaning on the back, a little diamond on it, tassels at the corners
    ctx.save(); ctx.translate(-22 * z, -22 * z); ctx.rotate(-0.22);
    ctx.fillStyle = "#7d97b5"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    ctx.beginPath(); ctx.moveTo(-30 * z, -16 * z); ctx.quadraticCurveTo(0, -11 * z, 30 * z, -16 * z); ctx.quadraticCurveTo(26 * z, 0, 30 * z, 16 * z); ctx.quadraticCurveTo(0, 11 * z, -30 * z, 16 * z); ctx.quadraticCurveTo(-26 * z, 0, -30 * z, -16 * z); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4f6688"; ctx.beginPath(); ctx.moveTo(0, -8 * z); ctx.lineTo(11 * z, 0); ctx.lineTo(0, 8 * z); ctx.lineTo(-11 * z, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#efe4cc"; ctx.beginPath(); ctx.moveTo(0, -3.5 * z); ctx.lineTo(5 * z, 0); ctx.lineTo(0, 3.5 * z); ctx.lineTo(-5 * z, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#4f6688"; ctx.lineWidth = LWS(z);
    for (const [cx2, cy2, dx, dy] of [[-30, -16, -1, -1], [30, -16, 1, -1], [30, 16, 1, 1], [-30, 16, -1, 1]]) { ctx.beginPath(); ctx.moveTo(cx2 * z, cy2 * z); ctx.lineTo((cx2 + dx * 6) * z, (cy2 + dy * 5) * z); ctx.stroke(); }
    ctx.restore();
    // a linen throw over the right arm: folded over, the fringed ends hanging past the arm
    ctx.save(); ctx.translate(80 * z, 18 * z);
    ctx.fillStyle = "#efe4cc"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    rr(ctx, -24 * z, -30 * z, 58 * z, 62 * z, 6 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#dccfae"; ctx.fillRect(10 * z, -29 * z, 23 * z, 60 * z);
    ctx.strokeStyle = "#c98478"; ctx.lineWidth = LWS(z) * 1.2;
    ctx.beginPath(); ctx.moveTo(-24 * z, -20 * z); ctx.lineTo(34 * z, -20 * z); ctx.moveTo(-24 * z, 22 * z); ctx.lineTo(34 * z, 22 * z); ctx.stroke();
    ctx.strokeStyle = "#cbbd98"; ctx.lineWidth = LWT(z);
    for (let k = 0; k < 7; k++) { const yy = (-26 + k * 8.5) * z; ctx.beginPath(); ctx.moveTo(34 * z, yy); ctx.lineTo(41 * z, yy + 1.5 * z); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }

  // a round walnut side table, set for tea: a cup on its saucer, two books (one with a ribbon), and a cube of chalk
  function sideTable(ctx, x, y, z) {
    const r = 70 * z;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    shadow(ctx, () => { ctx.beginPath(); ctx.arc(x + 9 * z, y + 13 * z, r, 0, Math.PI * 2); });
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    ctx.fillStyle = "#8a5a3a"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // a lighter top inside a moulded edge, the light side up-left, grain rings
    ctx.fillStyle = "#9e6c48"; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b27e57"; ctx.lineWidth = LWS(z) * 1.3; ctx.beginPath(); ctx.arc(x, y, r * 0.93, Math.PI * 0.95, Math.PI * 1.7); ctx.stroke();
    ctx.strokeStyle = "#74482d"; ctx.beginPath(); ctx.arc(x, y, r * 0.93, Math.PI * 1.95, Math.PI * 0.7); ctx.stroke();
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = LWT(z);
    for (const f of [0.28, 0.5, 0.7]) { ctx.beginPath(); ctx.ellipse(x + 8 * z, y + 4 * z, r * f, r * f * 0.82, 0.3, 0.4, 2.6); ctx.stroke(); }
    // two books, lying flat: covers, spine bands, a page block on the two edges you can see, a ribbon
    const book = (bx, by, w, hh, ang, col, dark) => {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
      ctx.fillStyle = "#f5ecd6"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
      ctx.fillRect(-w / 2 + 3 * z, -hh / 2 + 3 * z, w, hh); ctx.strokeRect(-w / 2 + 3 * z, -hh / 2 + 3 * z, w, hh);   // the pages, peeking out
      ctx.strokeStyle = "#dccfae"; ctx.lineWidth = LWT(z) * 0.8;
      for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(w / 2 + k * 0.9 * z, -hh / 2 + 4 * z); ctx.lineTo(w / 2 + k * 0.9 * z, hh / 2 + 2 * z); ctx.stroke(); }
      ctx.fillStyle = col; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
      rr(ctx, -w / 2, -hh / 2, w, hh, 2.5 * z); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; ctx.fillRect(-w / 2 + 1, -hh / 2 + 1, 8 * z, hh - 2);
      ctx.strokeStyle = "#c9a050"; ctx.lineWidth = LWT(z);
      ctx.beginPath(); ctx.moveTo(-w / 2 + 2 * z, -hh / 2 + 8 * z); ctx.lineTo(-w / 2 + 7 * z, -hh / 2 + 8 * z); ctx.moveTo(-w / 2 + 2 * z, hh / 2 - 8 * z); ctx.lineTo(-w / 2 + 7 * z, hh / 2 - 8 * z); ctx.stroke();
      rr(ctx, -w / 2 + 15 * z, -hh / 2 + 7 * z, w - 22 * z, hh - 14 * z, 2 * z); ctx.stroke();
      ctx.restore();
    };
    book(x + 18 * z, y + 24 * z, 56 * z, 40 * z, 0.32, "#b8643e", "#9c5332");
    book(x + 16 * z, y + 18 * z, 48 * z, 34 * z, 0.08, "#4f6688", "#40557a");
    ctx.strokeStyle = "#b85a4a"; ctx.lineWidth = LWS(z) * 1.3;
    ctx.beginPath(); ctx.moveTo(x + 22 * z, y + 35 * z); ctx.quadraticCurveTo(x + 26 * z, y + 46 * z, x + 20 * z, y + 54 * z); ctx.stroke();
    // the saucer with a gold rim, the cup, the tea, its handle
    const cx2 = x - 22 * z, cy2 = y - 16 * z;
    ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    ctx.fillStyle = "#f5ecd6"; ctx.beginPath(); ctx.arc(cx2, cy2, 27 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#c9a050"; ctx.lineWidth = LWT(z); ctx.beginPath(); ctx.arc(cx2, cy2, 23 * z, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#f5ecd6"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    rr(ctx, cx2 + 13 * z, cy2 - 5 * z, 15 * z, 10 * z, 5 * z); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx2, cy2, 17 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9a6038"; ctx.beginPath(); ctx.arc(cx2, cy2, 13 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b47a4c"; ctx.beginPath(); ctx.ellipse(cx2 - 4 * z, cy2 - 4 * z, 5 * z, 2.6 * z, -0.6, 0, Math.PI * 2); ctx.fill();
    // chalk: a blue cube with the dish worn into its top
    ctx.save(); ctx.translate(x + 42 * z, y - 30 * z); ctx.rotate(0.35);
    ctx.fillStyle = "#6f8fb8"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z); rr(ctx, -10 * z, -10 * z, 20 * z, 20 * z, 3 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4f6f99"; ctx.beginPath(); ctx.arc(0, 0, 5.5 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8fb8d8"; ctx.fillRect(-9 * z, -9 * z, 18 * z, 3 * z);
    ctx.restore();
    ctx.restore();
  }

  // a round leather pouf: eight stitched panels to a centre button, piping round the top, and the newspaper with reading glasses
  function pouf(ctx, x, y, z) {
    const r = 64 * z;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    shadow(ctx, () => { ctx.beginPath(); ctx.arc(x + 9 * z, y + 13 * z, r, 0, Math.PI * 2); });
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    ctx.fillStyle = "#6a8e8b"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7fa3a0"; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, Math.PI * 2); ctx.fill();
    // alternate panels a shade lighter towards the window
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2, a1 = a0 + Math.PI / 4, mid = (a0 + a1) / 2;
      if (Math.cos(mid - Math.PI * 1.25) < 0.2) continue;
      ctx.fillStyle = "#94b6b2"; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.arc(x, y, r * 0.86, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#557a77"; ctx.lineWidth = LWT(z);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + 0.12) * r * 0.5, y + Math.sin(a + 0.12) * r * 0.5, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); ctx.stroke(); }
    ctx.setLineDash([3 * z, 3 * z]); ctx.beginPath(); ctx.arc(x, y, r * 0.93, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#557a77"; ctx.strokeStyle = O; ctx.lineWidth = LWT(z); ctx.beginPath(); ctx.arc(x, y, 6 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // the newspaper, folded: masthead, headline, a photo, columns
    ctx.save(); ctx.translate(x + 14 * z, y + 8 * z); ctx.rotate(-0.32);
    ctx.fillStyle = "#e9dcc0"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    ctx.fillRect(-32 * z + 3 * z, -22 * z + 3 * z, 64 * z, 44 * z); ctx.strokeRect(-32 * z + 3 * z, -22 * z + 3 * z, 64 * z, 44 * z);
    ctx.fillStyle = "#f5ecd6"; ctx.fillRect(-32 * z, -22 * z, 64 * z, 44 * z); ctx.strokeRect(-32 * z, -22 * z, 64 * z, 44 * z);
    ctx.fillStyle = "#5e5c58"; ctx.fillRect(-27 * z, -18 * z, 54 * z, 6 * z);
    ctx.fillStyle = "#8f8270"; ctx.fillRect(-27 * z, -9 * z, 36 * z, 3.5 * z);
    ctx.fillStyle = "#a89a84"; ctx.fillRect(-27 * z, -2 * z, 22 * z, 16 * z);
    ctx.fillStyle = "#cbbd98";
    for (let k = 0; k < 4; k++) { ctx.fillRect(-1 * z, (-2 + k * 4.4) * z, 12 * z, 2 * z); ctx.fillRect(14 * z, (-2 + k * 4.4) * z, 13 * z, 2 * z); }
    ctx.restore();
    // reading glasses resting on it
    ctx.save(); ctx.translate(x - 22 * z, y - 26 * z); ctx.rotate(0.5);
    ctx.strokeStyle = "#5e5c58"; ctx.lineWidth = LWS(z); ctx.fillStyle = "rgba(185,214,211,.55)";
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 10 * z, 0, 8 * z, 6.5 * z, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-2.5 * z, -1 * z); ctx.quadraticCurveTo(0, -4 * z, 2.5 * z, -1 * z); ctx.moveTo(-18 * z, -1 * z); ctx.lineTo(-26 * z, -6 * z); ctx.moveTo(18 * z, -1 * z); ctx.lineTo(26 * z, -6 * z); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // a walnut sideboard against the wall: the wooden triangle, a spare cue lying along it, two chalks, a little plant
  function sideboard(ctx, x, y, z, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const W2 = 44 * z, H2 = 170 * z;
    shadow(ctx, () => rr(ctx, -W2 + 8 * z, -H2 + 12 * z, 2 * W2, 2 * H2, 8 * z));
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    ctx.fillStyle = "#8a5a3a"; rr(ctx, -W2, -H2, 2 * W2, 2 * H2, 8 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9e6c48"; rr(ctx, -W2 + 6 * z, -H2 + 6 * z, 2 * W2 - 12 * z, 2 * H2 - 12 * z, 5 * z); ctx.fill();
    ctx.fillStyle = "#b27e57"; ctx.fillRect(-W2 + 6 * z, -H2 + 6 * z, 4 * z, 2 * H2 - 12 * z);
    ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = LWT(z);
    for (const yy of [-58, 58]) { ctx.beginPath(); ctx.moveTo(-W2 + 6 * z, yy * z); ctx.lineTo(W2 - 6 * z, yy * z); ctx.stroke(); }
    // the triangle rack, in maple, its inner edge
    ctx.save(); ctx.translate(0, -100 * z);
    ctx.fillStyle = "#d8a874"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    const tri = (s) => { ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.87, s * 0.5); ctx.lineTo(-s * 0.87, s * 0.5); ctx.closePath(); };
    tri(34 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9e6c48"; tri(24 * z); ctx.fill(); ctx.strokeStyle = "#a8743f"; ctx.stroke();
    ctx.restore();
    // two chalk cubes
    [[-16, -26, 0.2], [14, -34, -0.3]].forEach(([cx2, cy2, a]) => {
      ctx.save(); ctx.translate(cx2 * z, cy2 * z); ctx.rotate(a);
      ctx.fillStyle = "#6f8fb8"; ctx.strokeStyle = O; ctx.lineWidth = LWS(z); rr(ctx, -9 * z, -9 * z, 18 * z, 18 * z, 2.5 * z); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4f6f99"; ctx.beginPath(); ctx.arc(0, 0, 5 * z, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    // a little potted plant at the far end
    fernSmall(ctx, -14 * z, 124 * z, z);
    // the spare cue, lying along the top: tip, ferrule, maple shaft, brass joint, wrapped walnut butt and its cap
    ctx.save(); ctx.translate(4 * z, 0); ctx.rotate(0.03);
    const seg = (y1, y2, w, col) => { ctx.fillStyle = col; rr(ctx, -w / 2 + 22 * z, y1 * z, w, (y2 - y1) * z, Math.min(w / 2, 3 * z)); ctx.fill(); ctx.stroke(); };
    ctx.strokeStyle = O; ctx.lineWidth = LWT(z);
    seg(-162, -158, 7 * z, "#6f8fb8"); seg(-158, -150, 7 * z, "#f5ecd6"); seg(-150, 20, 8 * z, "#e6c993");
    seg(20, 26, 10 * z, "#c9a050"); seg(26, 120, 11 * z, "#74482d"); seg(52, 92, 11 * z, "#4a4a48"); seg(120, 132, 12 * z, "#3a2a22");
    ctx.restore();
    ctx.restore();
  }
  function fernSmall(ctx, x, y, z) {
    ctx.save(); ctx.strokeStyle = O; ctx.lineWidth = LWS(z);
    ctx.fillStyle = "#b87048"; ctx.beginPath(); ctx.arc(x, y, 20 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5a4030"; ctx.beginPath(); ctx.arc(x, y, 14 * z, 0, Math.PI * 2); ctx.fill();
    const G = ["#4f7a45", "#6e9a52", "#97b872", "#5d8a50"];
    ctx.strokeStyle = "#3f6238"; ctx.lineWidth = LWT(z);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + 0.4, l = (30 + (i % 3) * 8) * z;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = G[i % 4];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.5, -l * 0.3, l, 0); ctx.quadraticCurveTo(l * 0.5, l * 0.3, 0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(l * 0.1, 0); ctx.lineTo(l * 0.85, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // the floor: honey-oak planks along the table's length, two tones, staggered joints, a few grain lines
  function floor(ctx, w, h, z, portrait) {
    ctx.fillStyle = "#c48e58"; ctx.fillRect(0, 0, w, h);
    const pw = Math.max(16, 52 * z), pl = Math.max(70, 330 * z);
    const across = portrait ? w : h, along = portrait ? h : w;
    for (let i = 0; i * pw < across + pw; i++) {
      const off = hash(i) * pl;
      for (let j = -1; j * pl < along + pl; j++) {
        const a0 = j * pl + off, k = hash(i * 31 + j * 7), tone = k < 0.33 ? "#bd8752" : k < 0.66 ? "#c8935e" : "#c48e58";
        const rect = (p, q, pp, qq) => (portrait ? ctx.fillRect(p, q, pp, qq) : ctx.fillRect(q, p, qq, pp));
        ctx.fillStyle = tone; rect(i * pw, a0, pw, pl);
        ctx.fillStyle = "#d1a06d"; rect(i * pw, a0, Math.max(1, 2 * z / 0.55), pl);                       // the light edge
        ctx.fillStyle = "#a8743f"; rect(i * pw + pw - Math.max(1, 1.6 * z / 0.55), a0, Math.max(1, 1.6 * z / 0.55), pl);   // the seam
        rect(i * pw, a0 + pl - Math.max(1, 1.6 * z / 0.55), pw, Math.max(1, 1.6 * z / 0.55));
        // grain
        ctx.strokeStyle = "#b07a46"; ctx.lineWidth = Math.max(0.8, 1.2 * z / 0.55);
        for (let g = 0; g < 2; g++) {
          const gp = i * pw + pw * (0.3 + 0.4 * hash(i * 13 + j * 5 + g)), s0 = a0 + pl * 0.15 * (1 + g), s1 = s0 + pl * (0.3 + 0.2 * hash(j + g * 3));
          ctx.beginPath();
          if (portrait) { ctx.moveTo(gp, s0); ctx.quadraticCurveTo(gp + pw * 0.12, (s0 + s1) / 2, gp, s1); }
          else { ctx.moveTo(s0, gp); ctx.quadraticCurveTo((s0 + s1) / 2, gp + pw * 0.12, s1, gp); }
          ctx.stroke();
        }
      }
    }
    // the far side of the room is a touch dimmer than the window side
    ctx.fillStyle = "rgba(58,42,26,.1)"; ctx.beginPath(); ctx.moveTo(w, h * 0.25); ctx.lineTo(w, h); ctx.lineTo(w * 0.3, h); ctx.closePath(); ctx.fill();
  }

  // the rug: a kilim, bigger than the table: an outer guard, a border of stepped lozenges, the madder field with its
  // lattice, and knotted tassels on the two short ends
  function rug(ctx, tb, z, portrait) {
    const pad = 90 * z, rx = tb.x - pad, ry = tb.y - pad, rw = tb.w + 2 * pad, rh = tb.h + 2 * pad;
    const b = 32 * z;
    shadow(ctx, () => { ctx.beginPath(); ctx.rect(rx + 4 * z, ry + 6 * z, rw, rh); });
    // fringe first, so the rug lies over its roots: knotted bundles
    ctx.lineCap = "round";
    // each tassel: a few loose strands fanning out from a little wrapped binding
    const tassel = (px, py, dx, dy, i) => {
      const qx = Math.abs(dy), qy = Math.abs(dx), len = (17 + hash(i) * 5) * z;
      ctx.strokeStyle = "#e6d8b8"; ctx.lineWidth = Math.max(0.8, 1.3 * z / 0.55);
      for (const o of [-2.2, -0.8, 0.8, 2.2]) { ctx.beginPath(); ctx.moveTo(px + o * z * qx * 0.6, py + o * z * qy * 0.6); ctx.lineTo(px + dx * len + o * z * qx * 1.4, py + dy * len + o * z * qy * 1.4); ctx.stroke(); }
      ctx.strokeStyle = "#c9b48a"; ctx.lineWidth = Math.max(1, 1.8 * z / 0.55);
      ctx.beginPath(); ctx.moveTo(px + dx * 6 * z - 2.4 * z * qx, py + dy * 6 * z - 2.4 * z * qy); ctx.lineTo(px + dx * 6 * z + 2.4 * z * qx, py + dy * 6 * z + 2.4 * z * qy); ctx.stroke();
    };
    let ti = 0;
    if (portrait) for (let xx = rx + 12 * z; xx < rx + rw - 6 * z; xx += 13 * z) { tassel(xx, ry, 0, -1, ti++); tassel(xx, ry + rh, 0, 1, ti++); }
    else for (let yy = ry + 12 * z; yy < ry + rh - 6 * z; yy += 13 * z) { tassel(rx, yy, -1, 0, ti++); tassel(rx + rw, yy, 1, 0, ti++); }
    ctx.lineCap = "butt";
    ctx.strokeStyle = O; ctx.lineWidth = LWB(z);
    ctx.fillStyle = "#4f6688"; ctx.fillRect(rx, ry, rw, rh); ctx.strokeRect(rx, ry, rw, rh);        // outer guard, indigo
    ctx.fillStyle = "#efe4cc"; ctx.fillRect(rx + 7 * z, ry + 7 * z, rw - 14 * z, rh - 14 * z);       // the border's linen ground
    // stepped lozenges round the border, madder and ochre in turn
    const lz = (cx2, cy2, s, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx2, cy2 - s); ctx.lineTo(cx2 + s * 0.8, cy2); ctx.lineTo(cx2, cy2 + s); ctx.lineTo(cx2 - s * 0.8, cy2); ctx.closePath(); ctx.fill(); };
    const mid = 7 * z + (b - 7 * z) / 2, sp = 34 * z;
    let k = 0;
    for (let xx = rx + b; xx < rx + rw - b; xx += sp, k++) { const c = k % 2 ? "#d4a843" : "#b85a4a"; lz(xx + sp / 2, ry + mid, 9 * z, c); lz(xx + sp / 2, ry + rh - mid, 9 * z, c); }
    k = 0;
    for (let yy = ry + b; yy < ry + rh - b; yy += sp, k++) { const c = k % 2 ? "#d4a843" : "#b85a4a"; lz(rx + mid, yy + sp / 2, 9 * z, c); lz(rx + rw - mid, yy + sp / 2, 9 * z, c); }
    // corner squares
    ctx.fillStyle = "#4f6688";
    for (const [cx2, cy2] of [[rx + mid, ry + mid], [rx + rw - mid, ry + mid], [rx + mid, ry + rh - mid], [rx + rw - mid, ry + rh - mid]]) { lz(cx2, cy2, 10 * z, "#4f6688"); lz(cx2, cy2, 4 * z, "#efe4cc"); }
    // the field, with a fine guard line
    ctx.fillStyle = "#a86466"; ctx.fillRect(rx + b, ry + b, rw - 2 * b, rh - 2 * b);
    ctx.strokeStyle = "#7f4547"; ctx.lineWidth = Math.max(1, 2 * z / 0.55); ctx.strokeRect(rx + b, ry + b, rw - 2 * b, rh - 2 * b);
    ctx.strokeStyle = "#d4a843"; ctx.lineWidth = Math.max(1, 1.4 * z / 0.55); ctx.strokeRect(rx + b + 6 * z, ry + b + 6 * z, rw - 2 * b - 12 * z, rh - 2 * b - 12 * z);
    const step = 64 * z;
    for (let yy = ry + b + 34 * z, row = 0; yy < ry + rh - b - 20 * z; yy += step, row++)
      for (let xx = rx + b + 34 * z + (row % 2) * step / 2; xx < rx + rw - b - 20 * z; xx += step) { lz(xx, yy, 13 * z, "#9a5658"); lz(xx, yy, 5 * z, "#c98478"); }
  }

  // the room: floor, rug and furniture. tb = the table's outer box on screen {x, y, w, h}; z = px per table unit.
  function room(ctx, w, h, tb, z, portrait) {
    floor(ctx, w, h, z, portrait);
    rug(ctx, tb, z, portrait);
    // the furniture: two ferns always peek from the corners; the rest only where the margins have room for it
    const L = tb.x, R = tb.x + tb.w, T = tb.y, B = tb.y + tb.h;
    const mL = L, mR = w - R, mT = T, mB = h - B;
    const fit = (room2, size) => Math.min(z, (room2 - 6) / size);
    if (portrait) {
      const zl = fit(Math.min(mL, mR), 190);
      if (zl > z * 0.6) {
        pouf(ctx, mL / 2, T + 130 * z, zl);
        armchair(ctx, mL / 2 - 6 * zl, B - 170 * z, zl, -Math.PI / 2);
        sideTable(ctx, w - mR / 2, (T + B) / 2 + 40 * z, zl);
        sideboard(ctx, w - mR / 2, T + 330 * z, zl, 0);
      }
      fern(ctx, w - 8 * z, 6 * z, z, 0.3);
      fern(ctx, 6 * z, h - 4 * z, z * 0.9, 1.1);
    } else {
      const zt = fit(Math.min(mT, mB), 190);
      if (zt > z * 0.6) {
        pouf(ctx, L + 140 * z, mT / 2, zt);
        sideboard(ctx, (L + R) / 2 + 240 * z, mT / 2, zt, Math.PI / 2);
        armchair(ctx, L + 260 * z, h - mB / 2 + 6 * zt, zt, Math.PI);
        sideTable(ctx, L + 520 * z, h - mB / 2, zt);
      }
      fern(ctx, w - 8 * z, 6 * z, z, 0.3);
      fern(ctx, 6 * z, h - 4 * z, z * 0.9, 1.1);
    }
  }

  // ---------- the header ornament: a little banker's lamp, its pull chain gently swaying ----------
  const ORN = `<svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M18.6 23v9" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9 36.6h19.4a2 2 0 0 0 0-4H9a2 2 0 0 0 0 4Z" fill="${PAL.brass}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M3.6 22.6C4.4 15.4 10 12 18.6 12s14.2 3.4 15 10.6Z" fill="#4f9b7d" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M7.4 19.2c2.6-3.2 6.4-4.4 11.2-4.4" fill="none" stroke="#7cc0a0" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M3.6 22.6h30" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <g class="bl-chain"><path d="M28 22.8v6.2" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><circle cx="28" cy="30.6" r="2" fill="${PAL.brass}" stroke="${O}" stroke-width="1.4"/></g>
  </svg>`;

  // a ball as a little SVG (for the readouts, the help pictures and the level cards)
  function ballSvg(n, px = 22) {
    const c = ballColour(n), st = striped(n);
    const band = st ? `<clipPath id="bc${n}x${px}"><circle cx="12" cy="12" r="9.6"/></clipPath><rect x="1" y="6.6" width="22" height="10.8" fill="${c}" clip-path="url(#bc${n}x${px})"/>` : "";
    const num = n > 0 ? `<circle cx="12" cy="12" r="4.8" fill="#fffaf3" stroke="${O}" stroke-width=".8"/><text x="12" y="12.4" text-anchor="middle" dominant-baseline="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${n > 9 ? 5.6 : 6.6}" fill="#5a4636">${n}</text>` : "";
    return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><circle cx="12" cy="12" r="9.6" fill="${st ? "#fffaf3" : c}"/>${band}<circle cx="12" cy="12" r="9.6" fill="none" stroke="${O}" stroke-width="1.8"/>${num}</svg>`;
  }
  // a little cue-and-rack icon for the "shots" read-out
  const ICON_CUE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20.4L18.6 5.8" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M4 20.4L18.6 5.8" stroke="#f1dcb2" stroke-width="2.2" stroke-linecap="round"/><path d="M4 20.4l4.6-4.6" stroke="#a44e45" stroke-width="2.2" stroke-linecap="round"/><circle cx="20.2" cy="4.2" r="2.4" fill="#fffaf3" stroke="${O}" stroke-width="1.5"/></svg>`;
  const ICON_RESTART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 12.4a6.8 6.8 0 1 0 2-4.8" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4.4v4.8h4.8Z" fill="#fffaf3" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const ICON_RACK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4L21.4 19.6H2.6Z" fill="#c99560" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10.4" r="2.6" fill="#f2c14e" stroke="${O}" stroke-width="1.3"/><circle cx="9" cy="15.4" r="2.6" fill="#5b82c6" stroke="${O}" stroke-width="1.3"/><circle cx="15" cy="15.4" r="2.6" fill="#d65f4f" stroke="${O}" stroke-width="1.3"/></svg>`;
  const star = (on, px = 30) => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M12 2.6 14.8 8.4 21.2 9.2 16.5 13.6 17.7 20 12 16.9 6.3 20 7.5 13.6 2.8 9.2 9.2 8.4Z" fill="${on ? "#f6cd57" : "#efe3cf"}" stroke="${on ? O : "#cdb79a"}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

  // the how-to-play pictures (drawn, three steps)
  function howto(i) {
    const felt = `<rect x="4" y="4" width="112" height="72" rx="8" fill="${PAL.felt}" stroke="${O}" stroke-width="2.4"/>`;
    const b = (x, y, n, r = 8) => { const c = ballColour(n), st = striped(n);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${st ? "#fffaf3" : c}" stroke="${O}" stroke-width="1.8"/>` + (n ? `<circle cx="${x}" cy="${y}" r="${r * 0.46}" fill="#fffaf3"/>` : ""); };
    // a fingertip pressing on the felt: the nail, a knuckle crease, the rest of the hand off the picture's edge
    const finger = `<path d="M54 61.5c0-3.6 2.8-6.2 6.2-6.2 3.2 0 5.8 2.4 6.2 5.4l2.6 15.3H55.6Z" fill="#f0c9a8" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M57 60.8c.4-2 1.9-3.2 3.6-3.2 1.8 0 3.2 1.2 3.5 3l.3 2.2h-7.6Z" fill="#fbe6d6" stroke="#d9a888" stroke-width="1"/>
      <path d="M56.4 69.4h10.6" stroke="#d9a888" stroke-width="1.2" stroke-linecap="round"/>`;
    if (i === 1) return `<svg viewBox="0 0 120 80">${felt}${b(40, 46, 0)}<path d="M40 46 L96 30" stroke="#fffaf3" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>
      <g class="bl-how-cue"><path d="M33 48 L6 56.5" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M33 48 L6 56.5" stroke="#f1dcb2" stroke-width="2.6" stroke-linecap="round"/><path d="M33 48 L31 48.6" stroke="#6f9fd1" stroke-width="2.6"/></g>
      <g class="bl-how-hand">${finger}<path d="M74 60 L86 56.4" stroke="#fffaf3" stroke-width="2.4" stroke-linecap="round"/><path d="M86 56.4 l-4.4 -2.4 M86 56.4 l-3 3.8" stroke="#fffaf3" stroke-width="2.2" stroke-linecap="round" fill="none"/></g></svg>`;
    if (i === 2) return `<svg viewBox="0 0 120 80">${felt}<circle cx="112" cy="8" r="9" fill="${PAL.pocket}" stroke="${O}" stroke-width="2"/>${b(36, 58, 0)}<path d="M44 54 L80 34" stroke="#fffaf3" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>${b(88, 30, 3)}<path d="M94 24 L106 12" stroke="#ffe7a3" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    // a ball dropping into the corner pocket, a gold ring round the pocket, the cue ball rolling on
    return `<svg viewBox="0 0 120 80">${felt}<path d="M4 22V12a8 8 0 0 1 8-8h10a18 18 0 0 1-18 18Z" fill="${PAL.brass}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="11" cy="11" r="8.5" fill="${PAL.pocket}" stroke="${O}" stroke-width="1.8"/><circle cx="12" cy="12" r="5.2" fill="${PAL.pocketIn}"/>
      <circle cx="11" cy="11" r="15" fill="none" stroke="${O}" stroke-width="3.6"/><circle cx="11" cy="11" r="15" fill="none" stroke="#f6cd57" stroke-width="2"/>
      <g opacity=".9">${b(15, 15, 5, 5.6)}</g>
      <path d="M26 26 l8 8 M31 22 l5 5" stroke="#fffaf3" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <path d="M48 44 L70 58" stroke="#fffaf3" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>${b(78, 62, 0)}${b(96, 30, 11)}</svg>`;
  }

  // Pepper's stand-in drawing, for when the Dress-Up Closet can't load (img/pepper.svg is her usual look, baked)
  const PEPPER_IMG = "img/pepper.svg?v=bl1";

  return { O, PAL, BALL, ballColour, striped, ball, table, room, RW, ORN, ballSvg, ICON_CUE, ICON_RESTART, ICON_RACK, star, howto, PEPPER_IMG, rr };
})();
