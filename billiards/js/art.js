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
      ctx.restore();
      ctx.fillStyle = PAL.pocket; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.arc(x + sx * 9, y + sy * 9, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.pocketIn; ctx.beginPath(); ctx.arc(x + sx * 13, y + sy * 13, 23, 0, Math.PI * 2); ctx.fill();
    }
    for (const sy of [-1, 1]) {
      const x = W / 2, y = sy < 0 ? 0 : H;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 70, sy < 0 ? -RW : H + 4, 140, RW); ctx.clip();
      ctx.fillStyle = PAL.brass; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.ellipse(x, y + sy * 22, 50, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.brassDeep; ctx.beginPath(); ctx.ellipse(x, y + sy * 22, 40, 35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = PAL.pocket;
      ctx.beginPath(); ctx.arc(x, y + sy * 15, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.pocketIn; ctx.beginPath(); ctx.arc(x, y + sy * 19, 20, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- the parlour around the table (screen pixels) ----------
  // A cozy games room seen from above: a warm floor, a patterned rug under the table, and a few things round the edges
  // (potted plants, an armchair, a side table with a cup of tea, a floor lamp). z = the table's px per unit, so the room
  // grows with the table.
  function leaf(ctx, x, y, len, wid, ang, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid, len, 0); ctx.quadraticCurveTo(len * 0.5, wid, 0, 0); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(len * 0.12, 0); ctx.lineTo(len * 0.8, 0); ctx.stroke();
    ctx.restore();
  }
  function plant(ctx, x, y, z, seed = 0) {
    const lw = Math.max(1.4, 2.4 * z / 0.55);
    ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.fillStyle = "rgba(50,22,18,.18)"; ctx.beginPath(); ctx.arc(x + 10 * z, y + 14 * z, 66 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c9744f"; ctx.beginPath(); ctx.arc(x, y, 60 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b8653f"; ctx.beginPath(); ctx.arc(x, y, 47 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6b4a33"; ctx.beginPath(); ctx.arc(x, y, 42 * z, 0, Math.PI * 2); ctx.fill();
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + seed, l = (i % 2 ? 98 : 120) * z;
      leaf(ctx, x, y, l, 30 * z, a, i % 3 === 0 ? "#79b071" : i % 3 === 1 ? "#5f9a62" : "#6ea768");
    }
    for (let i = 0; i < 5; i++) leaf(ctx, x, y, 62 * z, 20 * z, (i / 5) * Math.PI * 2 + seed + 0.5, "#8cc07c");
    ctx.restore();
  }
  function armchair(ctx, x, y, z, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineWidth = Math.max(1.4, 2.4 * z / 0.55); ctx.strokeStyle = O; ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(50,22,18,.18)"; rr(ctx, -100 * z + 10 * z, -95 * z + 14 * z, 200 * z, 190 * z, 46 * z); ctx.fill();
    ctx.fillStyle = "#c98f3c"; rr(ctx, -100 * z, -95 * z, 200 * z, 190 * z, 46 * z); ctx.fill(); ctx.stroke();   // the back and arms
    ctx.fillStyle = "#d9a54c"; rr(ctx, -64 * z, -46 * z, 128 * z, 132 * z, 26 * z); ctx.fill(); ctx.stroke();      // the seat cushion
    ctx.fillStyle = "#e3b45e"; rr(ctx, -48 * z, -30 * z, 96 * z, 92 * z, 18 * z); ctx.fill();
    // buttons on the back (tufted): little rings
    ctx.fillStyle = "#b67d31";
    [-50, 0, 50].forEach((bx) => { ctx.beginPath(); ctx.arc(bx * z, -70 * z, 6 * z, 0, Math.PI * 2); ctx.fill(); });
    // a folded cream throw over one arm
    ctx.fillStyle = "#f6e7cb"; rr(ctx, 58 * z, -40 * z, 46 * z, 110 * z, 12 * z); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#e2c9a2"; ctx.beginPath(); ctx.moveTo(62 * z, 40 * z); ctx.lineTo(100 * z, 40 * z); ctx.stroke();
    ctx.restore();
  }
  function sideTable(ctx, x, y, z) {
    const lw = Math.max(1.4, 2.4 * z / 0.55);
    ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(50,22,18,.18)"; ctx.beginPath(); ctx.arc(x + 10 * z, y + 14 * z, 70 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a86e44"; ctx.beginPath(); ctx.arc(x, y, 68 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b97c4f"; ctx.beginPath(); ctx.arc(x, y, 56 * z, 0, Math.PI * 2); ctx.fill();
    // a lace doily, a cup of tea on its saucer, and a blue chalk cube
    ctx.fillStyle = "#fbf1df"; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr2 = (i % 2 ? 40 : 45) * z; ctx.lineTo(x - 8 * z + Math.cos(a) * rr2, y - 6 * z + Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fffaf3"; ctx.beginPath(); ctx.arc(x - 8 * z, y - 6 * z, 30 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e9a5a1"; ctx.beginPath(); ctx.arc(x - 8 * z, y - 6 * z, 21 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b5784a"; ctx.beginPath(); ctx.arc(x - 8 * z, y - 6 * z, 15 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e9a5a1"; rr(ctx, x + 12 * z, y - 12 * z, 16 * z, 10 * z, 5 * z); ctx.fill(); ctx.stroke();   // the handle
    ctx.fillStyle = "#6f9fd1"; ctx.save(); ctx.translate(x + 30 * z, y + 30 * z); ctx.rotate(0.3);
    rr(ctx, -12 * z, -12 * z, 24 * z, 24 * z, 4 * z); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4d7fb5"; rr(ctx, -6 * z, -6 * z, 12 * z, 12 * z, 3 * z); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  function pouf(ctx, x, y, z) {
    // a round tufted footstool in dusty teal, a folded newspaper on top
    const lw = Math.max(1.4, 2.4 * z / 0.55);
    ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(50,22,18,.18)"; ctx.beginPath(); ctx.arc(x + 10 * z, y + 14 * z, 66 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5f8f8c"; ctx.beginPath(); ctx.arc(x, y, 64 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#6f9f9b"; ctx.beginPath(); ctx.arc(x, y, 50 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4f7d7a"; ctx.lineWidth = Math.max(1, 2 * z / 0.55);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 14 * z, y + Math.sin(a) * 14 * z); ctx.lineTo(x + Math.cos(a) * 50 * z, y + Math.sin(a) * 50 * z); ctx.stroke(); }
    ctx.fillStyle = "#4f7d7a"; ctx.beginPath(); ctx.arc(x, y, 7 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = O; ctx.lineWidth = lw;
    ctx.save(); ctx.translate(x + 18 * z, y - 10 * z); ctx.rotate(-0.35);
    ctx.fillStyle = "#f4ecdc"; rr(ctx, -30 * z, -20 * z, 60 * z, 40 * z, 4 * z); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#c9b99c"; ctx.lineWidth = Math.max(1, 1.8 * z / 0.55);
    [-8, 0, 8].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-22 * z, yy * z); ctx.lineTo(22 * z, yy * z); ctx.stroke(); });
    ctx.restore(); ctx.restore();
  }
  function cueRack(ctx, x, y, z, rot) {
    // two cues and a little rack, resting against the wall, seen from above
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineWidth = Math.max(1.2, 2.2 * z / 0.55); ctx.strokeStyle = O; ctx.lineJoin = "round";
    ctx.fillStyle = "#8a5636"; rr(ctx, -30 * z, -160 * z, 60 * z, 320 * z, 12 * z); ctx.fill(); ctx.stroke();
    [-12, 12].forEach((dx, i) => {
      ctx.fillStyle = "#f1dcb2"; rr(ctx, dx * z - 6 * z, -150 * z, 12 * z, 300 * z, 6 * z); ctx.fill(); ctx.stroke();
      ctx.fillStyle = i ? "#5b82c6" : "#a44e45"; rr(ctx, dx * z - 6 * z, 50 * z, 12 * z, 100 * z, 6 * z); ctx.fill(); ctx.stroke();
    });
    ctx.restore();
  }

  // the room: floor, rug and furniture. tb = the table's outer box on screen {x, y, w, h}; z = px per table unit.
  function room(ctx, w, h, tb, z, portrait) {
    ctx.fillStyle = PAL.floor; ctx.fillRect(0, 0, w, h);
    // a big diamond parquet, very soft (not stripes)
    const g = Math.max(40, 150 * z);
    ctx.strokeStyle = PAL.floorDeep; ctx.lineWidth = Math.max(1, 2 * z / 0.55);
    ctx.beginPath();
    for (let x = -h; x < w + h; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); }
    ctx.stroke();
    // the rug, a good way bigger than the table
    const pad = 90 * z, rx = tb.x - pad, ry = tb.y - pad, rw = tb.w + 2 * pad, rh = tb.h + 2 * pad;
    ctx.lineWidth = Math.max(1.4, 2.6 * z / 0.55); ctx.strokeStyle = O;
    ctx.fillStyle = PAL.rugBand; rr(ctx, rx, ry, rw, rh, 18 * z); ctx.fill(); ctx.stroke();
    const b = 30 * z;
    ctx.fillStyle = PAL.rug; rr(ctx, rx + b, ry + b, rw - 2 * b, rh - 2 * b, 10 * z); ctx.fill();
    ctx.strokeStyle = PAL.rugLine; ctx.lineWidth = Math.max(1, 2 * z / 0.55);
    rr(ctx, rx + b + 12 * z, ry + b + 12 * z, rw - 2 * b - 24 * z, rh - 2 * b - 24 * z, 8 * z); ctx.stroke();
    // little lattice flowers in the rug's field
    ctx.fillStyle = PAL.rugField;
    const step = 70 * z;
    for (let yy = ry + b + 40 * z; yy < ry + rh - b - 20 * z; yy += step) for (let xx = rx + b + 40 * z + ((Math.round((yy - ry) / step) % 2) * step / 2); xx < rx + rw - b - 20 * z; xx += step) {
      ctx.beginPath(); ctx.moveTo(xx, yy - 14 * z); ctx.lineTo(xx + 10 * z, yy); ctx.lineTo(xx, yy + 14 * z); ctx.lineTo(xx - 10 * z, yy); ctx.closePath(); ctx.fill();
    }
    // the fringe at the rug's two short ends
    ctx.strokeStyle = PAL.rugBand; ctx.lineWidth = Math.max(1.2, 3 * z / 0.55);
    if (portrait) { for (let xx = rx + 14 * z; xx < rx + rw - 8 * z; xx += 16 * z) { ctx.beginPath(); ctx.moveTo(xx, ry); ctx.lineTo(xx, ry - 16 * z); ctx.moveTo(xx, ry + rh); ctx.lineTo(xx, ry + rh + 16 * z); ctx.stroke(); } }
    else { for (let yy = ry + 14 * z; yy < ry + rh - 8 * z; yy += 16 * z) { ctx.beginPath(); ctx.moveTo(rx, yy); ctx.lineTo(rx - 16 * z, yy); ctx.moveTo(rx + rw, yy); ctx.lineTo(rx + rw + 16 * z, yy); ctx.stroke(); } }
    // the furniture: two plants always peek from the corners; the rest only where the margins have room for it
    const L = tb.x, R = tb.x + tb.w, T = tb.y, B = tb.y + tb.h;
    const mL = L, mR = w - R, mT = T, mB = h - B;
    const fit = (room2, size) => Math.min(z, (room2 - 6) / size);
    if (portrait) {
      const zl = fit(Math.min(mL, mR), 190);
      if (zl > z * 0.6) {
        pouf(ctx, mL / 2, T + 130 * z, zl);
        armchair(ctx, mL / 2 - 6 * zl, B - 170 * z, zl, -Math.PI / 2);
        sideTable(ctx, w - mR / 2, (T + B) / 2 + 40 * z, zl);
        cueRack(ctx, w - mR / 2, T + 330 * z, zl, 0);
      }
      plant(ctx, w - 8 * z, 6 * z, z, 0.3);
      plant(ctx, 6 * z, h - 4 * z, z * 0.9, 1.1);
    } else {
      const zt = fit(Math.min(mT, mB), 190);
      if (zt > z * 0.6) {
        pouf(ctx, L + 140 * z, mT / 2, zt);
        cueRack(ctx, (L + R) / 2 + 240 * z, mT / 2, zt, Math.PI / 2);
        armchair(ctx, L + 260 * z, h - mB / 2 + 6 * zt, zt, Math.PI);
        sideTable(ctx, L + 520 * z, h - mB / 2, zt);
      }
      plant(ctx, w - 8 * z, 6 * z, z, 0.3);
      plant(ctx, 6 * z, h - 4 * z, z * 0.9, 1.1);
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
    if (i === 1) return `<svg viewBox="0 0 120 80">${felt}${b(40, 46, 0)}<path d="M40 46 L96 30" stroke="#fffaf3" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>
      <g class="bl-how-cue"><path d="M33 48 L6 56.5" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M33 48 L6 56.5" stroke="#f1dcb2" stroke-width="2.6" stroke-linecap="round"/><path d="M33 48 L31 48.6" stroke="#6f9fd1" stroke-width="2.6"/></g>
      <g class="bl-how-hand"><circle cx="60" cy="64" r="6.5" fill="#ffd9c4" stroke="${O}" stroke-width="2"/><path d="M70 61 L84 57" stroke="#fffaf3" stroke-width="2.4" stroke-linecap="round"/><path d="M84 57 l-4.4 -2.6 M84 57 l-3 3.8" stroke="#fffaf3" stroke-width="2.2" stroke-linecap="round"/></g></svg>`;
    if (i === 2) return `<svg viewBox="0 0 120 80">${felt}<circle cx="112" cy="8" r="9" fill="${PAL.pocket}" stroke="${O}" stroke-width="2"/>${b(36, 58, 0)}<path d="M44 54 L80 34" stroke="#fffaf3" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>${b(88, 30, 3)}<path d="M94 24 L106 12" stroke="#ffe7a3" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 120 80">${felt}<circle cx="8" cy="8" r="9" fill="${PAL.pocket}" stroke="${O}" stroke-width="2"/>${b(30, 40, 0, 8)}<path d="M30 40 m-12 0 a12 12 0 1 1 24 0" fill="none" stroke="#ffe7a3" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 22 l6 -4 M60 58 l6 4" stroke="#fffaf3" stroke-width="2" stroke-linecap="round"/>${b(84, 40, 5)}${b(100, 30, 11)}</svg>`;
  }

  // Pepper's stand-in drawing, for when the Dress-Up Closet can't load (img/pepper.svg is her usual look, baked)
  const PEPPER_IMG = "img/pepper.svg?v=bl1";

  return { O, PAL, BALL, ballColour, striped, ball, table, room, RW, ORN, ballSvg, ICON_CUE, ICON_RESTART, ICON_RACK, star, howto, PEPPER_IMG, rr };
})();
