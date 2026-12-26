// Toot Toot Rally: the beauty layer for Beetle Jungle Climb (js/track-jungle.js).
// The jungle forest floor: dappled green-gold light through the canopy, rows of jungle trees fading into the mist, giant
// leaves, ferns, roots, mushrooms (some of them glow), glowing flowers, vines hanging over the road and two waterfalls.
// Then THE GREAT TREE: a root arch at its foot, and a wooden road spiralling up round its huge trunk (the bark is a wall
// on the inside; on the outside the treetops sink away below you), out along the great branches in the canopy, a hop
// over the gap between two branches, a rope bridge, and the big jump off the last branch down to the floor.
// Our BEETLES are the real Beetle Match drawings (read from that game's own folder, so they always match): they walk
// across the road on the forest floor, now and then one flies up and flutters across in front of you (it never covers
// much of the view, and it's gone in a moment), and once a lap one zooms right up to say "Boo!" (a cute jump-scare).
// Moving all the time: drifting leaves, light shafts, mist, swaying vines, the waterfalls, fireflies (beetles too!) and
// glowing pollen motes. Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.JUNGLE = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffdf8", CORAL = "#f08a7a", YEL = "#ffe08a", PINK = "#ffb8c8", LILAC = "#c7a6f0", RED = "#ef6a5e",
    LEAF = "#58b85e", LEAFD = "#3f9a52", LEAFL = "#8ed878", LEAFY = "#b5e36a", TEAL = "#3fb7a3", TEALL = "#7fe0cf",
    BARK = "#b07a4e", BARKD = "#8e5c3a", BARKL = "#cf9a68", MOSS = "#86c95a", MOSSD = "#6fb24c", GLOW = "#a8fff0",
    WATER = "#53c8e0", WATERL = "#a8ecf6", ROCK = "#9aa8a0", ROCKL = "#bcc8c0", WOOD = "#d8a468", WOODD = "#b0794a";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(40,60,40,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  const tint = (h, k) => A.shade(h, k);

  // ---------- art round 2: fluffy leaf crowns and real bark ----------
  // a scalloped circle: a ring of little bumps (n of them), so a crown reads as a clump of leaves, not a flat disc
  function scallop(g, x, y, r, n, ph) {
    n = Math.max(6, n | 0); const rb = r * Math.sin(Math.PI / n) * 1.3, rc = r - rb * 0.6;
    g.beginPath();
    for (let k = 0; k < n; k++) { const a = (ph || 0) + k / n * Math.PI * 2; g.arc(x + Math.cos(a) * rc, y + Math.sin(a) * rc, rb, a - Math.PI / 2 - 0.25, a + Math.PI / 2 + 0.25); }
    g.closePath();
  }
  // a crown of leaf clumps, colour-blocked for depth: each clump (back to front, top to bottom) gets a dark underside, a
  // mid body and a light top, all scalloped, then a few leafy flicks and bright bumps. pal: [dark, mid, light, bright]
  function crown(g, blobs, pal, lw, flicks, lc) {
    const bump = (r) => Math.max(7, Math.round(r / 11));
    const list = blobs.slice().sort((a, b) => a[1] - b[1]);
    if (lw) { for (const [x, y, r] of list) { scallop(g, x, y, r, bump(r), x * 0.013); g.strokeStyle = lc || O; g.lineWidth = lw; g.stroke(); } }
    for (const [x, y, r] of list) {
      scallop(g, x, y, r, bump(r), x * 0.013); g.fillStyle = pal[0]; g.fill();
      scallop(g, x - r * 0.05, y - r * 0.13, r * 0.84, bump(r * 0.84), x * 0.017 + 0.6); g.fillStyle = pal[1]; g.fill();
      scallop(g, x - r * 0.16, y - r * 0.36, r * 0.52, bump(r * 0.52), x * 0.021 + 1.3); g.fillStyle = pal[2]; g.fill();
      if (flicks !== false && r > 26) {   // leafy flicks: little crescents in the dark green across the body
        g.strokeStyle = pal[0]; g.lineWidth = Math.max(1.2, r * 0.035);
        for (const [dx, dy] of [[0.32, 0.18], [-0.38, 0.3], [0.05, 0.46], [0.5, -0.12]]) { const cx = x + dx * r, cy = y + dy * r, q = r * 0.13; g.beginPath(); g.arc(cx, cy - q * 0.5, q, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }
      }
      if (pal[3]) for (const [dx, dy, q] of [[-0.3, -0.52, 0.1], [-0.05, -0.6, 0.07], [-0.48, -0.32, 0.06]]) { circ(g, x + dx * r, y + dy * r, r * q); g.fillStyle = pal[3]; g.fill(); }
    }
  }
  const palOf = (mid, k) => [tint(mid, -0.2 * (k || 1)), mid, tint(mid, 0.24 * (k || 1)), tint(mid, 0.45 * (k || 1))];
  // a bark-textured trunk, filled into the current path: grooves, a shaded side, a lit edge, knots and moss
  function barkFill(g, x0, x1, y0, y1, base, sd) {
    g.save(); g.clip();
    g.fillStyle = base; g.fillRect(x0 - 80, y0, x1 - x0 + 160, y1 - y0);
    const w = x1 - x0;
    g.fillStyle = "rgba(70,36,16,.22)"; g.fillRect(x0 + w * 0.62, y0, w * 0.5 + 80, y1 - y0);   // the shaded side
    g.fillStyle = "rgba(255,226,180,.18)"; g.fillRect(x0 - 80, y0, w * 0.18 + 80, y1 - y0);   // the lit edge
    seed = sd || 3;
    const n = Math.max(3, Math.round(w / 22));
    for (let k = 0; k < n; k++) {   // wavy vertical grooves, each with a light ridge beside it
      const x = x0 + (k + 0.3 + rnd() * 0.4) * w / n, len = (y1 - y0) * (0.4 + rnd() * 0.6), ys = y0 + rnd() * (y1 - y0 - len), ph = rnd() * 6;
      g.beginPath(); for (let y = ys; y <= ys + len; y += 18) g.lineTo(x + Math.sin(y / 55 + ph) * w * 0.03, y);
      g.strokeStyle = "rgba(90,50,26,.55)"; g.lineWidth = Math.max(2.5, w * 0.035); g.stroke();
      g.beginPath(); for (let y = ys + 10; y <= ys + len - 10; y += 18) g.lineTo(x + w * 0.035 + Math.sin(y / 55 + ph) * w * 0.03, y);
      g.strokeStyle = "rgba(255,225,185,.28)"; g.lineWidth = Math.max(1.5, w * 0.015); g.stroke();
    }
    g.restore();
  }
  function knot(g, x, y, r) { ell(g, x, y, r, r * 1.35); fs(g, BARKD, Math.max(3, r * 0.18)); ell(g, x + r * 0.08, y + r * 0.1, r * 0.55, r * 0.8); g.fillStyle = "#5c3a26"; g.fill(); g.beginPath(); g.arc(x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.6); g.strokeStyle = BARKL; g.lineWidth = Math.max(2, r * 0.14); g.stroke(); }
  function mossCap(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w / 2, y + h * 0.4); for (let k = 0; k <= 6; k++) { const xx = x - w / 2 + k * w / 6; g.quadraticCurveTo(xx - w / 12, y - h * (k % 2 ? 0.9 : 0.5), xx, y); } g.quadraticCurveTo(x + w * 0.4, y + h, x, y + h * 0.8); g.quadraticCurveTo(x - w * 0.4, y + h, x - w / 2, y + h * 0.4); g.closePath(); fs(g, MOSS, Math.max(2.5, h * 0.12)); ell(g, x - w * 0.15, y + h * 0.05, w * 0.18, h * 0.16); g.fillStyle = LEAFY; g.fill(); }

  // ---------- leaves and plants ----------
  // one leaf: a pointed oval along an angle, with a midrib (k: 0 plain, 1 with monstera notches)
  function leafShape(g, x, y, len, wid, ang, fill, k) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.25, -wid, len * 0.75, -wid * 0.9, len, 0);
    g.bezierCurveTo(len * 0.75, wid * 0.9, len * 0.25, wid, 0, 0); g.closePath();
    fs(g, fill, Math.max(3, wid * 0.12));
    g.beginPath(); g.moveTo(len * 0.05, 0); g.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.92, 0); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = Math.max(2, wid * 0.07); g.stroke();
    if (k) { g.fillStyle = "rgba(0,0,0,0)"; g.globalCompositeOperation = "destination-out";
      for (const p of [0.3, 0.5, 0.7]) for (const sd of [-1, 1]) { ell(g, len * p, sd * wid * 0.62, len * 0.05, wid * 0.16, sd * 0.5); g.fillStyle = "#000"; g.fill(); }
      g.globalCompositeOperation = "source-over"; }
    g.restore();
  }
  function stem(g, x0, y0, x1, y1, bend, col) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
    g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = col || LEAFD; g.lineWidth = 6; g.stroke();
  }
  // (art round 3) a picture baked with a margin round it, so leaf clumps that bulge past the old edge aren't cut flat.
  // The art keeps its size and place: only the top and side margins are added, and WORLD_W grows with the sides.
  const PADS = {}, GLC = {};
  function padBake(key, pl, pt, w, h, fn, res) { PADS[key] = [pl, pt, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g); }, res); }
  const GL = (k) => GLC[k] || (GLC[k] = PADS[k] ? GLOWS[k].map(([x, y, r]) => [x + PADS[k][0], y + PADS[k][1], r]) : GLOWS[k]);   // live glows, in the padded picture
  function bigLeaf(v) {   // 0: monstera, 1: banana leaves, 2: elephant ears
    return padBake("leaf" + v, 26, 20, 440, 380, (g) => {
      shadow(g, 220, 370, 190, 9);
      if (v === 0) {
        for (const [a, l, c] of [[-2.5, 210, LEAFD], [-0.6, 210, LEAF], [-1.9, 200, LEAF], [-1.2, 230, LEAFL]]) { const ex = 220 + Math.cos(a) * l * 0.55, ey = 360 + Math.sin(a) * l * 0.55; stem(g, 220, 370, ex, ey, 10); leafShape(g, ex, ey, l * 0.75, l * 0.32, a, c, 1); }
      } else if (v === 1) {
        for (const [a, l, c] of [[-2.2, 250, LEAF], [-0.9, 250, LEAFD], [-1.6, 290, LEAFL], [-2.7, 200, LEAFD], [-0.4, 200, LEAF]]) { leafShape(g, 220, 372, l, 40, a, c, 0); }
      } else {
        for (const [a, l, c] of [[-2.3, 190, LEAFD], [-0.8, 190, LEAF], [-1.55, 220, LEAFL]]) {
          const ex = 220 + Math.cos(a) * l * 0.7, ey = 370 + Math.sin(a) * l * 0.7; stem(g, 220, 372, ex, ey, 14, LEAFD);
          g.save(); g.translate(ex, ey); g.rotate(a + Math.PI / 2);
          g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-90, 10, -100, -120, 0, -170); g.bezierCurveTo(100, -120, 90, 10, 0, 18); g.closePath(); fs(g, c, 6);
          g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -150); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 5; g.stroke();
          for (const sd of [-1, 1]) for (const yy of [-40, -80, -115]) { g.beginPath(); g.moveTo(0, yy); g.quadraticCurveTo(sd * 30, yy - 6, sd * 60, yy + 14); g.stroke(); }
          g.restore();
        }
      }
    });
  }
  function fern() {
    return bake(280, 190, (g) => {
      shadow(g, 140, 184, 120, 6);
      for (const [a, l] of [[-2.7, 130], [-2.2, 150], [-1.57, 140], [-0.95, 150], [-0.45, 130]]) {
        const x1 = 140 + Math.cos(a) * l, y1 = 182 + Math.sin(a) * l * 0.95;
        g.beginPath(); g.moveTo(140, 182); g.quadraticCurveTo((140 + x1) / 2, (182 + y1) / 2 - 30, x1, y1); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 4; g.stroke();
        for (let k = 1; k < 7; k++) { const p = k / 7, x = lerp(140, x1, p), y = lerp(182, y1, p) - Math.sin(p * Math.PI) * 18, r = 15 * (1 - p * 0.6);
          for (const sd of [-1, 1]) { ell(g, x + sd * r * 0.7, y - r * 0.3, r, r * 0.45, a + sd * 1.2); fs(g, k % 2 ? LEAFL : LEAF, 3); } }
      }
    });
  }
  function mushrooms(v) {   // 0: red caps with cream spots, 1: a tall orange pair
    return bake(240, 200, (g) => {
      shadow(g, 120, 194, 100, 6);
      const list = v ? [[90, 70, 34, "#ff9a4d"], [160, 110, 26, "#ffb86b"]] : [[80, 100, 36, RED], [150, 80, 46, RED], [200, 130, 22, CORAL]];
      for (const [x, h, r, c] of list) {
        rr(g, x - r * 0.32, 194 - h, r * 0.64, h, r * 0.3); fs(g, CREAM, 5);
        g.beginPath(); g.moveTo(x - r * 1.2, 194 - h + 6); g.quadraticCurveTo(x - r * 1.1, 194 - h - r * 1.1, x, 194 - h - r * 1.05); g.quadraticCurveTo(x + r * 1.1, 194 - h - r * 1.1, x + r * 1.2, 194 - h + 6); g.closePath(); fs(g, c, 5);
        for (const [dx, dy, rs] of [[-0.5, -0.5, 0.2], [0.3, -0.7, 0.16], [0.6, -0.2, 0.13]]) { circ(g, x + dx * r, 194 - h + dy * r, rs * r); g.fillStyle = CREAM; g.fill(); }
      }
    });
  }
  function glowMush() {   // teal mushrooms that glow (a soft halo baked in)
    return bake(240, 220, (g) => {
      const gr = g.createRadialGradient(120, 120, 10, 120, 120, 120); gr.addColorStop(0, "rgba(168,255,240,.55)"); gr.addColorStop(1, "rgba(168,255,240,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 240, 220);
      for (const [x, h, r] of [[80, 70, 30], [140, 100, 38], [190, 50, 20]]) {
        rr(g, x - r * 0.3, 214 - h, r * 0.6, h, r * 0.3); fs(g, "#e8fff8", 5);
        g.beginPath(); g.moveTo(x - r * 1.15, 214 - h + 4); g.quadraticCurveTo(x, 214 - h - r * 1.5, x + r * 1.15, 214 - h + 4); g.closePath(); fs(g, TEALL, 5);
        g.beginPath(); g.moveTo(x - r * 0.7, 214 - h - 2); g.quadraticCurveTo(x, 214 - h - r * 0.9, x + r * 0.4, 214 - h - r * 0.55); g.strokeStyle = GLOW; g.lineWidth = 5; g.stroke();
      }
    });
  }
  function glowFlower() {   // tall glowing flowers: pink and yellow bulbs on curly stems
    return bake(220, 260, (g) => {
      for (const [x, h, c] of [[60, 160, PINK], [120, 210, YEL], [175, 140, LILAC]]) {
        const gr = g.createRadialGradient(x, 256 - h, 4, x, 256 - h, 50); gr.addColorStop(0, "rgba(255,250,220,.7)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(x - 50, 206 - h, 100, 100);
        g.beginPath(); g.moveTo(x, 256); g.bezierCurveTo(x - 20, 256 - h * 0.4, x + 20, 256 - h * 0.7, x, 256 - h); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = LEAFD; g.lineWidth = 4; g.stroke();
        leafShape(g, x, 256 - h * 0.35, 40, 12, -0.6, LEAF, 0);
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; ell(g, x + Math.cos(a) * 15, 256 - h + Math.sin(a) * 15, 13, 9, a); fs(g, c, 3.5); }
        circ(g, x, 256 - h, 9); fs(g, CREAM, 3);
      }
    });
  }
  function rootArt() {   // a big arching root poking out of the ground
    return bake(460, 200, (g) => {
      shadow(g, 230, 194, 210, 7);
      g.beginPath(); g.moveTo(10, 196); g.bezierCurveTo(60, 40, 220, 30, 300, 110); g.bezierCurveTo(350, 160, 410, 150, 450, 196); g.lineTo(400, 196);
      g.bezierCurveTo(370, 180, 330, 190, 290, 150); g.bezierCurveTo(220, 80, 110, 90, 80, 196); g.closePath(); fs(g, BARK, 7);
      g.beginPath(); g.moveTo(40, 170); g.bezierCurveTo(80, 70, 200, 60, 260, 100); g.strokeStyle = BARKL; g.lineWidth = 6; g.stroke();
      ell(g, 170, 66, 50, 14, -0.1); fs(g, MOSS, 4);
    });
  }
  // ---------- Mr. Picky round 2: a fuller forest-floor midground (low, so the great tree still towers up ahead) ----------
  function jlog() {   // a mossy fallen log: ridged bark, a cut end with growth rings, bracket fungi, mushrooms and a caterpillar
    return padBake("jlog", 10, 30, 620, 230, (g) => {
      shadow(g, 300, 222, 290, 9);
      const body = () => { g.beginPath(); g.moveTo(90, 90); g.lineTo(530, 70); g.quadraticCurveTo(560, 140, 530, 214); g.lineTo(90, 220); g.closePath(); };
      body(); g.save(); g.clip();
      g.fillStyle = BARK; g.fillRect(60, 50, 520, 180);
      g.fillStyle = "rgba(70,36,16,.22)"; g.fillRect(60, 160, 520, 70);   // shaded underside
      g.fillStyle = "rgba(255,226,180,.2)"; g.fillRect(60, 60, 520, 30);   // lit top
      seed = 77;
      for (let k = 0; k < 7; k++) {   // long wavy grooves along the log, each with a pale ridge
        const y = 92 + k * 18 + rnd() * 6, x0 = 100 + rnd() * 80, x1 = 470 + rnd() * 60, ph = rnd() * 6;
        g.beginPath(); for (let x = x0; x <= x1; x += 16) g.lineTo(x, y + Math.sin(x / 40 + ph) * 4); g.strokeStyle = "rgba(90,50,26,.55)"; g.lineWidth = 5; g.stroke();
        g.beginPath(); for (let x = x0 + 10; x <= x1 - 10; x += 16) g.lineTo(x, y + 5 + Math.sin(x / 40 + ph) * 4); g.strokeStyle = "rgba(255,225,185,.3)"; g.lineWidth = 2.5; g.stroke();
      }
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      knot(g, 300, 150, 14);
      // the cut end: pale wood with growth rings and a dark heart
      ell(g, 90, 155, 44, 66); fs(g, "#efc98e", 7);
      for (const r of [0.75, 0.52, 0.3]) { ell(g, 92, 155, 44 * r, 66 * r); g.strokeStyle = "rgba(150,96,52,.6)"; g.lineWidth = 3.5; g.stroke(); }
      circ(g, 94, 156, 6); g.fillStyle = "#a26a3c"; g.fill();
      // moss along the top, ferns and fungi
      mossCap(g, 240, 82, 170, 30); mossCap(g, 430, 74, 120, 24);
      for (const [x, y, w] of [[380, 132, 54], [420, 160, 40], [190, 150, 46]]) {   // bracket fungi: layered shelves
        g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - w * 0.55, x + w / 2, y); g.quadraticCurveTo(x, y + w * 0.16, x - w / 2, y); g.closePath(); fs(g, "#ffcf8a", 4);
        g.beginPath(); g.moveTo(x - w * 0.36, y - w * 0.12); g.quadraticCurveTo(x, y - w * 0.4, x + w * 0.36, y - w * 0.12); g.strokeStyle = "#e89a5a"; g.lineWidth = 3; g.stroke();
      }
      for (const [x, h, r, c] of [[520, 34, 16, RED], [548, 22, 11, CORAL], [140, 26, 12, RED]]) {
        rr(g, x - r * 0.3, 222 - h, r * 0.6, h, r * 0.3); fs(g, CREAM, 3.5);
        g.beginPath(); g.moveTo(x - r * 1.2, 222 - h + 4); g.quadraticCurveTo(x, 222 - h - r * 1.4, x + r * 1.2, 222 - h + 4); g.closePath(); fs(g, c, 3.5);
        circ(g, x - r * 0.4, 222 - h - r * 0.4, r * 0.22); g.fillStyle = CREAM; g.fill();
      }
      leafShape(g, 560, 214, 60, 18, -2.2, LEAF, 0); leafShape(g, 40, 214, 56, 16, -0.9, LEAFL, 0);
      // a little green caterpillar inching along the top
      for (let k = 0; k < 6; k++) { circ(g, 300 + k * 17, 62 - Math.sin(k * 0.9) * 5, 11 - k * 0.6); fs(g, k % 2 ? "#9ad85a" : "#86c94a", 3.5); }
      circ(g, 290, 58, 12); fs(g, "#a6e066", 3.5); circ(g, 286, 55, 2.6); g.fillStyle = O; g.fill();
      for (const dx of [-5, 5]) { g.beginPath(); g.moveTo(290 + dx, 48); g.lineTo(290 + dx * 1.8, 36); g.strokeStyle = O; g.lineWidth = 2.5; g.stroke(); }
    }, 1.5);
  }
  function jstump() {   // a mossy tree stump: growth rings on top, grooved bark, a ring of glowing mushrooms at its foot
    return padBake("jstump", 10, 24, 320, 300, (g) => {
      shadow(g, 160, 292, 150, 8);
      const body = () => { g.beginPath(); g.moveTo(66, 84); g.lineTo(254, 84); g.lineTo(262, 240); g.quadraticCurveTo(300, 286, 312, 294); g.lineTo(8, 294); g.quadraticCurveTo(24, 282, 58, 240); g.closePath(); };
      body(); barkFill(g, 40, 280, 60, 300, BARK, 19); body(); fs(g, null, 7);
      ell(g, 160, 84, 96, 30); fs(g, "#efc98e", 7);
      for (const r of [0.74, 0.5, 0.26]) { ell(g, 162, 85, 96 * r, 30 * r); g.strokeStyle = "rgba(150,96,52,.6)"; g.lineWidth = 3.5; g.stroke(); }
      g.beginPath(); g.moveTo(160, 64); g.lineTo(188, 90); g.strokeStyle = "rgba(122,72,38,.6)"; g.lineWidth = 3; g.stroke();   // a crack
      mossCap(g, 84, 110, 70, 22); mossCap(g, 236, 150, 56, 20);
      knot(g, 196, 190, 12);
      for (const [x, h, r] of [[40, 40, 18], [76, 26, 12], [262, 34, 15], [290, 20, 10]]) {
        rr(g, x - r * 0.3, 292 - h, r * 0.6, h, r * 0.3); fs(g, "#e8fff8", 3.5);
        g.beginPath(); g.moveTo(x - r * 1.15, 292 - h + 3); g.quadraticCurveTo(x, 292 - h - r * 1.5, x + r * 1.15, 292 - h + 3); g.closePath(); fs(g, TEALL, 3.5);
      }
      leafShape(g, 300, 290, 50, 15, -2.0, LEAF, 0);
    }, 1.5);
  }
  function jlant() {   // a bamboo lantern post: a jointed pole, a crook, a paper lantern swinging gently (the glow is live)
    return padBake("jlant", 0, 20, 200, 520, (g) => {
      shadow(g, 70, 514, 46, 5);
      rr(g, 58, 60, 24, 456, 8); fs(g, "#c8b46a", 5);
      for (const y of [150, 260, 370, 470]) { rr(g, 54, y, 32, 10, 4); fs(g, "#a8944e", 3.5); }   // the bamboo's joints
      g.beginPath(); g.moveTo(70, 66); g.quadraticCurveTo(80, 20, 130, 26); g.quadraticCurveTo(150, 30, 150, 50); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#c8b46a"; g.lineWidth = 6; g.stroke();
      leafShape(g, 70, 200, 46, 13, -2.7, LEAF, 0); leafShape(g, 74, 330, 50, 14, -0.4, LEAFL, 0);
      g.beginPath(); g.moveTo(70, 150); g.quadraticCurveTo(50, 260, 76, 380); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = LEAFL; g.lineWidth = 3; g.stroke();   // a vine winding up it
    }, 1.5);
  }
  const JLANT = { x: 150, y: 50, n: 0 };   // where the lantern hangs (image px, in the padded picture: +20 down)
  function jungleTree(v) {   // a tall jungle tree: flared buttress roots, a grooved bark trunk, a fluffy colour-blocked crown
    const tall = [900, 1000, 860][v];
    return padBake("jtree" + v, 26, 36, 420, tall, (g) => {
      shadow(g, 210, tall - 6, 190, 10);
      const tw = [56, 70, 48][v], top = 250, foot = tall - 6;
      const trunk = () => { g.beginPath(); g.moveTo(210 - tw, top); g.lineTo(210 - tw * 1.06, foot - 150); g.quadraticCurveTo(210 - tw - 30, foot - 30, 40, foot); g.lineTo(380, foot);
        g.quadraticCurveTo(210 + tw + 30, foot - 30, 210 + tw * 1.06, foot - 150); g.lineTo(210 + tw, top); g.closePath(); };
      trunk(); barkFill(g, 210 - tw, 210 + tw, top, foot, v === 1 ? "#9c6a44" : BARK, 5 + v); trunk(); fs(g, null, 7);
      // buttress root fins flaring out at the foot, each with a lit top edge
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(210 + sd * tw * 0.4, foot - 190); g.quadraticCurveTo(210 + sd * (tw + 40), foot - 60, 210 + sd * 190, foot); g.lineTo(210 + sd * 120, foot); g.quadraticCurveTo(210 + sd * tw * 0.7, foot - 60, 210 + sd * tw * 0.1, foot - 150); g.closePath(); fs(g, sd < 0 ? BARKL : BARKD, 6);
        g.beginPath(); g.moveTo(210 + sd * tw * 0.42, foot - 180); g.quadraticCurveTo(210 + sd * (tw + 30), foot - 60, 210 + sd * 178, foot - 4); g.strokeStyle = "rgba(255,230,190,.5)"; g.lineWidth = 4; g.stroke();
      }
      mossCap(g, 110, foot - 26, 80, 26); mossCap(g, 318, foot - 22, 64, 22);
      knot(g, 210 + tw * 0.25, top + (tall - top) * [0.38, 0.5, 0.3][v], tw * 0.2);
      mossCap(g, 210 - tw * 0.35, top + (tall - top) * 0.62, tw * 0.9, 24);
      // a vine wrapping it, with leaves along it
      g.beginPath(); for (let y = top; y < foot - 110; y += 8) { const x = 210 + Math.sin(y / 60) * tw * 0.95; y === top ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = LEAFL; g.lineWidth = 4; g.stroke();
      for (let y = top + 60; y < foot - 150; y += 95) { const x = 210 + Math.sin(y / 60) * tw * 0.95; leafShape(g, x, y, 34, 12, Math.cos(y / 60) > 0 ? -0.5 : -2.6, LEAF, 0); }
      // the crown: a fluffy colour-blocked cloud of leaf clumps
      const blobs = [[210, 150, 140], [100, 210, 96], [320, 210, 96], [150, 90, 96], [280, 90, 96], [210, 236, 104]];
      crown(g, blobs, v === 2 ? ["#2c8a80", TEAL, TEALL, "#c6f6ec"] : [LEAFD, LEAF, LEAFL, "#c8f0a8"], 8);
      if (v === 0) for (const [x, y] of [[130, 180], [260, 120], [300, 230]]) { circ(g, x, y, 12); fs(g, PINK, 4); circ(g, x, y, 4); g.fillStyle = YEL; g.fill(); }   // flowers in the crown
    }, 1.9);   // (1.9x: padded, the tallest one stays under 2000 px)
  }

  // ---------- the great tree ----------
  // where the live lantern glows sit on the art (image px): bark panels 3 and 4, the next turn of the road overhead
  const GLOWS = { bark3: [[452, 1300, 1]], bark4: [[150, 1170, 1.2], [420, 1390, 0.8]], uproad: [[150, 236, 1], [450, 236, 1]], tbranch0: [[900, 520, 1], [1320, 470, 1]], tbranch1: [[700, 500, 1], [1180, 520, 1]],
    crowngate: [[520, 560, 1.3], [1280, 560, 1.3], [900, 260, 1]], lpost: [[80, 70, 1.3]] };
  const LAMPC = ["#ffd86a", "#ffb0c8", "#a8f0e0", "#ffc27a"];
  function lantern(g, x, y, s, c) {   // a round paper lantern on a little cord
    g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x, y - 22 * s); g.strokeStyle = O; g.lineWidth = 4 * s; g.stroke();
    rr(g, x - 10 * s, y - 26 * s, 20 * s, 8 * s, 3 * s); fs(g, WOODD, 3 * s);
    ell(g, x, y, 22 * s, 20 * s); fs(g, c, 5 * s);
    for (const dx of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + dx * s, y - 18 * s); g.quadraticCurveTo(x + dx * 1.5 * s, y, x + dx * s, y + 18 * s); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 2.5 * s; g.stroke(); }
    ell(g, x - 7 * s, y - 6 * s, 6 * s, 8 * s); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    rr(g, x - 8 * s, y + 18 * s, 16 * s, 7 * s, 3 * s); fs(g, WOODD, 3 * s);
  }
  // one tall panel of the great trunk's bark (a row of them makes the wall round the spiral): deep grooves, a shaded side,
  // knots, moss and ferns; 3 is a beetle's little front door (a step, a round window, a lantern), 4 a lantern and a window
  function barkPanel(v) {
    return bake(600, 1600, (g) => {
      const base = [BARK, "#a87248", "#b88052", "#aa744a", "#b27a4e"][v];
      g.fillStyle = base; g.fillRect(0, 0, 600, 1600);
      seed = 11 + v * 7;
      // (Jaime: "a wall of short trees": no shaded side per panel any more, so the panels join into ONE trunk)
      const gv = GROOVES[v] = [];
      for (let k = 0; k < 8; k++) {   // deep vertical grooves, with a lit ridge beside each one
        const x = 20 + k * 76 + rnd() * 26, ph = rnd() * 6;
        gv.push([x + Math.sin(ph) * 14, 0]);
        g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1600; y += 40) g.lineTo(x + Math.sin(y / 170 + ph) * 14, y);
        g.strokeStyle = BARKD; g.lineWidth = gv[k][1] = 12 + rnd() * 8; g.stroke();
        g.beginPath(); g.moveTo(x + 15, 0); for (let y = 0; y <= 1600; y += 40) g.lineTo(x + 15 + Math.sin(y / 170 + ph) * 14, y);
        g.strokeStyle = BARKL; g.lineWidth = 5; g.stroke();
        for (let j = 0; j < 3; j++) { const y = 80 + rnd() * 1440, d = rnd() < 0.5 ? -1 : 1; g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 34, y + d * 16); g.strokeStyle = "rgba(90,50,26,.45)"; g.lineWidth = 5; g.stroke(); }   // little slanting cracks between the grooves
      }
      for (let k = 0; k < 3; k++) mossCap(g, 80 + rnd() * 440, 260 + rnd() * 900, 110 + rnd() * 60, 34);
      if (v === 1) { knot(g, 300, 900, 50); for (const [x, y, r, c] of [[150, 1250, 70, "#ffcf7a"], [210, 1190, 50, "#ffb86b"]]) { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * 0.9, y - r * 0.6, x, y - r * 0.62); g.quadraticCurveTo(x + r * 0.9, y - r * 0.6, x + r, y); g.quadraticCurveTo(x, y + r * 0.2, x - r, y); g.closePath(); fs(g, c, 5); } }
      if (v === 2) { knot(g, 440, 520, 34); for (const [x, y] of [[200, 1200], [420, 700]]) for (let k = 0; k < 4; k++) leafShape(g, x, y, 60, 16, -0.6 - k * 0.6, LEAF, 0); }
      if (v === 0) knot(g, 180, 640, 30);
      if (v === 3) {   // a beetle's front door at the roadside: round-topped, a step, a round window above, a lantern on a hook
        g.beginPath(); g.moveTo(170, 1560); g.lineTo(170, 1380); g.arc(270, 1380, 100, Math.PI, 0); g.lineTo(370, 1560); g.closePath(); fs(g, BARKD, 9);
        g.beginPath(); g.moveTo(190, 1560); g.lineTo(190, 1384); g.arc(270, 1384, 80, Math.PI, 0); g.lineTo(350, 1560); g.closePath(); fs(g, "#ef8a5e", 6);
        for (const x of [230, 270, 310]) { g.beginPath(); g.moveTo(x, 1330); g.lineTo(x, 1556); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 5; g.stroke(); }
        circ(g, 326, 1470, 9); fs(g, YEL, 4);
        rr(g, 150, 1552, 240, 30, 10); fs(g, "#cfd6cc", 6);
        circ(g, 270, 1180, 54); fs(g, BARKD, 8); circ(g, 270, 1180, 40); fs(g, "#ffe8a0", 0); g.beginPath(); g.moveTo(230, 1180); g.lineTo(310, 1180); g.moveTo(270, 1140); g.lineTo(270, 1220); g.strokeStyle = WOODD; g.lineWidth = 7; g.stroke();
        mossCap(g, 270, 1076, 150, 30);
        g.beginPath(); g.moveTo(420, 1230); g.lineTo(452, 1230); g.lineTo(452, 1250); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        lantern(g, 452, 1300, 1.4, LAMPC[0]);
      }
      if (v === 4) {   // a lantern on a hook and a lit round window, little ferns
        g.beginPath(); g.moveTo(110, 1080); g.lineTo(150, 1080); g.lineTo(150, 1110); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        lantern(g, 150, 1170, 1.6, LAMPC[(v + 1) % 4]);
        circ(g, 420, 1390, 62); fs(g, BARKD, 8); circ(g, 420, 1390, 47); fs(g, "#ffe8a0", 0); g.beginPath(); g.moveTo(373, 1390); g.lineTo(467, 1390); g.moveTo(420, 1343); g.lineTo(420, 1437); g.strokeStyle = WOODD; g.lineWidth = 7; g.stroke();
        rr(g, 350, 1450, 140, 22, 8); fs(g, WOOD, 5);
        for (let k = 0; k < 3; k++) leafShape(g, 350, 1460, 56, 16, -2.2 - k * 0.5, LEAF, 0);
      }
      // the foot of the trunk: moss where it meets the road
      g.beginPath(); g.moveTo(0, 1600); for (let x = 0; x <= 600; x += 40) g.lineTo(x, 1548 + Math.sin(x / 50 + v) * 14); g.lineTo(600, 1600); g.closePath(); fs(g, MOSS, 0);
      for (let x = 20; x < 600; x += 46) { circ(g, x, 1552 + Math.sin(x / 50 + v) * 14, 14); g.fillStyle = MOSSD; g.fill(); }
    }, 1);
  }
  // THE GREAT TRUNK goes on up past the top of the screen (Jaime: "one tree you can't even see the top of"): above each
  // bark panel, its grooves carry straight on up (drawn stretched, so only up-and-down things: grooves, lit ridges, long
  // moss streaks, hanging vines, the odd root-vine climbing it)
  const GROOVES = [];
  function barkCol(v) {
    return bake(600, 64, (g) => {
      const base = [BARK, "#a87248", "#b88052", "#aa744a", "#b27a4e"][v];
      g.fillStyle = base; g.fillRect(0, 0, 600, 400);
      seed = 51 + v * 5;
      for (const [x, lw] of GROOVES[v]) {
        g.fillStyle = BARKD; g.fillRect(x - lw / 2, 0, lw, 400);
        g.fillStyle = BARKL; g.fillRect(x + 15 - 2.5, 0, 5, 400);
      }
      for (let k = 0; k < 2; k++) {   // long moss streaks running down the bark
        const x = 60 + rnd() * 480, w = 26 + rnd() * 30;
        g.fillStyle = k ? MOSSD : MOSS; g.globalAlpha = 0.55; g.fillRect(x, 0, w, 400); g.globalAlpha = 1;
        g.fillStyle = LEAFY; g.globalAlpha = 0.35; g.fillRect(x + w * 0.2, 0, w * 0.25, 400); g.globalAlpha = 1;
      }
      if (v % 2 === 0) { const x = 120 + rnd() * 360;   // a vine hanging down the trunk from far above
        g.fillStyle = O; g.fillRect(x - 6, 0, 12, 400); g.fillStyle = v ? LEAF : LEAFL; g.fillRect(x - 3, 0, 6, 400); }
    }, 0.5);
  }
  // the next turn of the spiral, passing over your head along the bark: the underside of its planks and beams, its railing,
  // lanterns hanging under it and a few vines (drawn over the bark panels, a turn's height above the road)
  function upRoad() {
    return bake(600, 300, (g) => {
      for (let i = 0; i < 6; i++) { const x = 30 + i * 108; g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + 6, 220, x - 4, 250 + (i % 3) * 20); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = i % 2 ? LEAF : LEAFL; g.lineWidth = 4; g.stroke(); leafShape(g, x - 4, 250 + (i % 3) * 20, 26, 9, 1.9, LEAF, 0); }
      for (const x of [20, 210, 400, 590]) { g.beginPath(); g.moveTo(x - 8, 110); g.lineTo(x + 8, 110); g.lineTo(x + 2, 170); g.lineTo(x - 2, 170); g.closePath(); fs(g, WOODD, 5); }   // brackets into the bark
      rr(g, -10, 96, 620, 52, 6); fs(g, "#a5744a", 6);   // the deck's side
      for (let x = 0; x < 600; x += 40) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 144); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 4; g.stroke(); }
      rr(g, -10, 140, 620, 16, 5); fs(g, BEAM0, 5);
      for (const x of [40, 190, 340, 490]) { rr(g, x - 8, 14, 16, 88, 5); fs(g, WOODD, 5); circ(g, x, 14, 10); fs(g, WOOD, 4); }   // its railing posts
      rr(g, -10, 30, 620, 14, 7); fs(g, WOOD, 5);
      for (const x of [150, 450]) { g.beginPath(); g.moveTo(x, 156); g.lineTo(x, 190); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); lantern(g, x, 236, 1.5, LAMPC[x === 150 ? 1 : 2]); }
    }, 1);
  }
  const BEAM0 = "#8e5c3a";
  // a great branch growing out of the trunk right over the road: you drive under it. Leaf clumps along it, vines and
  // lanterns hanging down (well above your head). Seen from the road, the trunk end is on the left.
  function treeBranch(k) {
    return padBake("tbranch" + k, 0, 60, 1600, 900, (g) => {
      const path = () => { g.beginPath(); g.moveTo(-20, 150); g.bezierCurveTo(400, 170 + k * 30, 900, 250, 1560, 200 - k * 40); g.lineTo(1560, 236 - k * 40); g.bezierCurveTo(900, 330, 400, 290 + k * 30, -20, 330); g.closePath(); };
      path(); barkFill(g, -20, 1560, 140, 340, BARK, 9 + k); path(); fs(g, null, 9);
      g.beginPath(); g.moveTo(-20, 176); g.bezierCurveTo(400, 196 + k * 30, 900, 266, 1540, 212 - k * 40); g.strokeStyle = BARKL; g.lineWidth = 7; g.stroke();
      for (const [x, w] of [[260, 160], [780, 140], [1200, 110]]) mossCap(g, x, (k ? 200 : 180) + x * 0.04, w, 28);
      knot(g, 520, 250 + k * 10, 20);
      // vines hanging
      for (let i = 0; i < 9; i++) { const x = 120 + i * 160 + (k * 50), y0 = 250 + (x / 1600) * 40, len = 120 + ((i * 53 + k * 30) % 130);
        g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 10, y0 + len * 0.6, x - 6, y0 + len); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = i % 2 ? LEAF : LEAFL; g.lineWidth = 4; g.stroke();
        leafShape(g, x - 6, y0 + len, 30, 10, 1.8, LEAF, 0); if (i % 3 === 1) { circ(g, x - 6, y0 + len + 14, 10); fs(g, [PINK, YEL, LILAC][i % 3], 4); } }
      for (const [lx, ly] of GLOWS["tbranch" + k]) { g.beginPath(); g.moveTo(lx, 250); g.lineTo(lx, ly - 40); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); lantern(g, lx, ly, 1.7, LAMPC[(lx / 100 | 0) % 4]); }
      // leaf clumps along it and a big one at its tip
      crown(g, [[300, 110, 100], [470, 150, 110], [640, 120, 100], [800, 200, 110], [960, 140, 120], [1130, 210, 110], [1260, 130, 110], [1440, 200, 130], [1380, 80, 100], [560, 250, 80], [1040, 290, 80]], [LEAFD, LEAF, LEAFL, "#c8f0a8"], 8);
      for (const [x, y, a] of [[300, 300, 1.2], [880, 330, 1.9], [1500, 280, 1.4]]) leafShape(g, x, y, 90, 26, a, LEAFD, 1);
    }, 1);
  }
  function shelf() {   // bracket fungi growing out of the trunk
    return bake(260, 200, (g) => {
      for (const [x, y, r, c] of [[100, 150, 80, "#ffcf7a"], [170, 90, 60, "#ffb86b"], [80, 60, 44, "#ffe0a0"]]) {
        g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * 0.9, y - r * 0.6, x, y - r * 0.62); g.quadraticCurveTo(x + r * 0.9, y - r * 0.6, x + r, y); g.quadraticCurveTo(x, y + r * 0.2, x - r, y); g.closePath(); fs(g, c, 5);
        g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.2); g.quadraticCurveTo(x, y - r * 0.4, x + r * 0.7, y - r * 0.2); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 4; g.stroke();
      }
    });
  }
  function jrail() {   // the spiral's railing on the outside: low, so the view down over the treetops stays open
    return bake(300, 110, (g) => {
      for (const x of [24, 150, 276]) { rr(g, x - 10, 18, 20, 90, 6); fs(g, WOODD, 5); circ(g, x, 18, 11); fs(g, WOOD, 4); }
      g.beginPath(); g.moveTo(6, 36); g.quadraticCurveTo(87, 60, 150, 36); g.quadraticCurveTo(213, 60, 294, 36); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 6; g.stroke();
      rr(g, 6, 70, 288, 12, 6); fs(g, WOOD, 4);
      g.beginPath(); g.moveTo(70, 40); g.quadraticCurveTo(110, 70, 160, 44); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = LEAFL; g.lineWidth = 3; g.stroke();   // a vine on it
      leafShape(g, 112, 62, 22, 8, 0.6, LEAF, 0);
    });
  }
  function lampPost() {   // the lookout's lantern posts at the top of the tree
    return padBake("lpost", 0, 16, 160, 420, (g) => {
      shadow(g, 80, 414, 50, 5);
      rr(g, 70, 100, 20, 316, 7); fs(g, WOODD, 5);
      g.beginPath(); g.moveTo(80, 104); g.quadraticCurveTo(60, 200, 84, 300); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = LEAFL; g.lineWidth = 3; g.stroke();
      leafShape(g, 70, 200, 30, 10, -2.6, LEAF, 0); leafShape(g, 84, 280, 30, 10, -0.4, LEAF, 0);
      lantern(g, 80, 70, 1.8, LAMPC[0]);
    });
  }
  function crownGate() {   // THE TOP: two great branches arch over the lookout, leaf clumps, lanterns and a sign
    return padBake("crowngate", 0, 60, 1800, 1200, (g) => {
      for (const sd of [-1, 1]) {
        const cx = 900 + sd * 640;
        const p = () => { g.beginPath(); g.moveTo(cx - 60 * sd, 1200); g.bezierCurveTo(cx - 40 * sd, 900, cx - 10 * sd, 560, 900 + sd * 260, 250); g.lineTo(900 + sd * 140, 240); g.bezierCurveTo(cx - 140 * sd, 560, cx - 150 * sd, 900, cx - 200 * sd, 1200); g.closePath(); };
        p(); barkFill(g, cx - 220, cx + 220, 200, 1200, BARK, 21 + sd); p(); fs(g, null, 10);
        mossCap(g, cx - 110 * sd, 920, 120, 30);
      }
      for (const [lx, ly] of GLOWS.crowngate.slice(0, 2)) { g.beginPath(); g.moveTo(lx, 400); g.lineTo(lx, ly - 40); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      crown(g, [[900, 170, 170], [640, 230, 140], [1160, 230, 140], [420, 330, 120], [1380, 330, 120], [260, 450, 100], [1540, 450, 100], [780, 120, 110], [1020, 120, 110]], [LEAFD, LEAF, LEAFL, "#c8f0a8"], 10);
      for (const [x, y, c] of [[560, 200, PINK], [1240, 200, YEL], [900, 80, LILAC], [360, 380, YEL], [1440, 380, PINK]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; ell(g, x + Math.cos(a) * 16, y + Math.sin(a) * 16, 14, 9, a); fs(g, c, 3.5); } circ(g, x, y, 9); fs(g, CREAM, 3); }
      for (const x of [760, 1040]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 300); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      rr(g, 600, 290, 600, 130, 26); fs(g, WOOD, 9); rr(g, 622, 308, 556, 94, 18); fs(g, "#f3d9a6", 0);
      words(g, "Top of the Great Tree!", 900, 356, 520, 52);
      for (const [lx, ly] of GLOWS.crowngate.slice(0, 2)) lantern(g, lx, ly, 2, LAMPC[lx < 900 ? 1 : 2]);
      lantern(g, 900, 260, 1.5, LAMPC[0]);
    }, 1);
  }
  function rope() {   // the rope bridge's posts and ropes
    return bake(300, 150, (g) => {
      const xs = [24, 150, 276];
      for (let k = 0; k < 2; k++) for (const y0 of [50, 96]) { g.beginPath(); g.moveTo(xs[k], y0); g.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, y0 + 34, xs[k + 1], y0); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#e7c48a"; g.lineWidth = 6; g.stroke(); }
      for (const x of xs) { rr(g, x - 11, 30, 22, 118, 7); fs(g, BARKD, 5); circ(g, x, 30, 12); fs(g, BARKL, 4); }
    });
  }
  function canopy(v) {   // a cloud of leaves: the treetops around you up in the canopy
    return padBake("canopy" + v, 30, 16, 560, 320, (g) => {
      const blobs = v ? [[100, 230, 90], [220, 180, 120], [360, 200, 110], [470, 240, 80], [280, 260, 90]] : [[120, 220, 110], [260, 170, 130], [400, 220, 110], [200, 270, 80], [330, 270, 80]];
      crown(g, blobs, v ? [LEAFD, LEAF, LEAFL, "#c8f0a8"] : ["#2f8a50", "#4fae66", "#86d08a", "#c0ecb4"], 8);
      if (v) for (const [x, y] of [[180, 150], [400, 180]]) { circ(g, x, y, 11); fs(g, PINK, 4); }
    });
  }
  function twig() {
    return padBake("twig", 0, 24, 220, 200, (g) => {
      g.beginPath(); g.moveTo(110, 200); g.quadraticCurveTo(100, 120, 140, 60); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 7; g.stroke();
      for (const [x, y, a] of [[118, 130, -2.4], [128, 100, -0.7], [140, 62, -1.8], [138, 64, -0.5]]) leafShape(g, x, y, 70, 22, a, LEAF, 0);
    });
  }
  function vines(k, f) {   // vines hanging over the road from a branch between two thin trees; three frames so they sway
    return bake(1300, 900, (g) => {   // (baked at 1x: three frames of two kinds at 2x were 150 MB on their own)
      for (const x of [40, 1260]) { shadow(g, x, 894, 30, 5); rr(g, x - 18, 30, 36, 866, 10); fs(g, BARKD, 6); }
      g.beginPath(); g.moveTo(20, 64); g.quadraticCurveTo(650, 120, 1280, 60); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 20; g.stroke();
      for (let i = 0; i < 13; i++) {
        const x0 = 90 + i * 93, y0 = 64 + Math.sin(x0 / 1300 * Math.PI) * 50, len = 180 + ((i * 37 + k * 50) % 160), sw = [0, 14, -12][(f + i) % 3];
        g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + sw, y0 + len * 0.6, x0 + sw * 1.6, y0 + len); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = i % 2 ? LEAF : LEAFL; g.lineWidth = 4; g.stroke();
        for (let n = 1; n < 4; n++) { const p = n / 4; leafShape(g, x0 + sw * 1.6 * p * p, y0 + len * p, 30, 11, (n % 2 ? 0.6 : 2.5), n % 2 ? LEAF : LEAFL, 0); }
        if ((i + k) % 4 === 0) { circ(g, x0 + sw * 1.6, y0 + len + 8, 12); fs(g, [PINK, YEL, LILAC][i % 3], 4); }
      }
      for (const [x, a] of [[300, -0.4], [700, 2.8], [1000, -0.8]]) leafShape(g, x, 80, 80, 24, a, LEAFD, 1);
    }, 1);
  }
  function falls(f) {   // a jungle waterfall off a mossy rock, ferns at its feet; three frames of moving water
    return bake(560, 760, (g) => {
      const shape = () => { g.beginPath(); g.moveTo(10, 700); g.lineTo(26, 220); g.lineTo(100, 120); g.lineTo(200, 100); g.lineTo(260, 40); g.lineTo(360, 50); g.lineTo(430, 100); g.lineTo(520, 170); g.lineTo(550, 700); g.closePath(); };
      shape(); fs(g, ROCK, 8);
      g.save(); shape(); g.clip();
      for (let k = 0; k < 5; k++) { const x = 40 + k * 110; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 700); g.lineTo(x + 56, 700); g.lineTo(x + 20, 0); g.closePath(); g.fillStyle = "rgba(255,255,255,.16)"; g.fill(); }
      g.beginPath(); g.moveTo(10, 230); g.lineTo(100, 140); g.lineTo(200, 120); g.lineTo(260, 60); g.lineTo(360, 70); g.lineTo(430, 120); g.lineTo(550, 190); g.lineTo(550, 0); g.lineTo(10, 0); g.closePath(); g.fillStyle = MOSS; g.fill();
      g.restore();
      for (const [x, y, a] of [[60, 200, -2.2], [120, 130, -1.2], [480, 170, -0.6], [420, 110, -1.9]]) leafShape(g, x, y, 90, 26, a, LEAF, 1);
      const wx0 = 240, wx1 = 330;
      g.beginPath(); g.moveTo(wx0, 60); g.quadraticCurveTo(226, 380, 200, 660); g.lineTo(366, 660); g.quadraticCurveTo(342, 380, wx1, 60); g.closePath(); fs(g, WATER, 6);
      g.save(); g.clip();
      for (let k = 0; k < 14; k++) { const y = 30 + ((k * 50 + f * 17) % 700), x = 204 + (k * 37) % 150; rr(g, x, y, 10, 44 + (k % 3) * 16, 5); g.fillStyle = k % 2 ? CREAM : WATERL; g.fill(); }
      g.restore();
      ell(g, 284, 690, 210, 46); fs(g, WATER, 6);
      ell(g, 284, 668, 120 + f * 6, 26); fs(g, CREAM, 4);
      for (const [x, r] of [[190, 18], [380, 16], [284, 22]]) { circ(g, x, 650 - f * 4, r); fs(g, CREAM, 3.5); }
      for (const [x, a] of [[60, -1.9], [100, -1.2], [470, -1.5], [520, -2.2]]) leafShape(g, x, 720, 110, 30, a, LEAFD, 0);
    }, 1.7);   // (Mr. Picky round 2: a little lighter, to make room for the new props)
  }
  function rootRamp() {   // the mossy root across the road that makes the little hop (seen from behind as you drive at it)
    return bake(1400, 220, (g) => {
      g.beginPath(); g.moveTo(0, 214); g.bezierCurveTo(10, 120, 120, 90, 300, 96); g.lineTo(1100, 96); g.bezierCurveTo(1280, 90, 1390, 120, 1400, 214); g.closePath(); fs(g, BARK, 8);
      for (const y of [130, 168]) { g.beginPath(); g.moveTo(60, y + 20); g.quadraticCurveTo(700, y - 12, 1340, y + 20); g.strokeStyle = BARKL; g.lineWidth = 6; g.stroke(); }
      g.beginPath(); g.moveTo(200, 104); for (let x = 200; x <= 1200; x += 50) g.quadraticCurveTo(x + 25, 76 + (x / 50 % 2) * 10, x + 50, 102); g.lineTo(1200, 112); g.lineTo(200, 112); g.closePath(); fs(g, MOSS, 5);
      for (const x of [520, 700, 880]) { g.beginPath(); g.moveTo(x - 40, 190); g.lineTo(x, 140); g.lineTo(x + 40, 190); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 12; g.stroke(); }   // up arrows
    }, 1);
  }
  function rootGate() {   // the root arch at the foot of the great tree, with its name board
    return padBake("rootgate", 0, 64, 1700, 1100, (g) => {
      for (const sd of [-1, 1]) {
        const cx = 850 + sd * 760;
        g.beginPath(); g.moveTo(cx - 120 * sd, 1096); g.bezierCurveTo(cx - 40 * sd, 800, cx, 500, 850 + sd * 300, 160); g.lineTo(850 + sd * 160, 150);
        g.bezierCurveTo(cx - 140 * sd, 520, cx - 200 * sd, 820, cx - 280 * sd, 1096); g.closePath(); fs(g, BARK, 10);
        g.beginPath(); g.moveTo(cx - 170 * sd, 1060); g.bezierCurveTo(cx - 100 * sd, 800, cx - 70 * sd, 520, 850 + sd * 240, 200); g.strokeStyle = BARKL; g.lineWidth = 9; g.stroke();
        ell(g, cx - 110 * sd, 760, 70, 26, sd * 0.6); fs(g, MOSS, 5);
      }
      g.beginPath(); g.moveTo(560, 200); g.quadraticCurveTo(850, 40, 1140, 200); g.lineTo(1100, 240); g.quadraticCurveTo(850, 110, 600, 240); g.closePath(); fs(g, BARKD, 10);
      for (const [x, y, a] of [[620, 170, -2.4], [760, 100, -1.4], [940, 100, -1.7], [1080, 170, -0.7], [850, 80, -1.57]]) leafShape(g, x, y, 130, 38, a, LEAF, 1);
      for (let i = 0; i < 9; i++) { const x = 640 + i * 52, l = 70 + (i * 29) % 70; g.beginPath(); g.moveTo(x, 200 - Math.sin(i / 8 * Math.PI) * 60); g.lineTo(x + 4, 200 - Math.sin(i / 8 * Math.PI) * 60 + l); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = LEAFL; g.lineWidth = 3.5; g.stroke(); }
      rr(g, 600, 250, 500, 110, 22); fs(g, WOOD, 8);
      rr(g, 622, 268, 456, 74, 16); fs(g, "#f3d9a6", 0);
      words(g, "THE GREAT TREE", 850, 306, 420, 50);
      for (const x of [650, 1050]) { circ(g, x, 306, 9); g.fillStyle = WOODD; g.fill(); }
    }, 1);
  }
  function jsign() {   // the welcome sign on the floor
    return bake(380, 300, (g) => {
      shadow(g, 190, 292, 150, 7);
      rr(g, 70, 150, 18, 146, 5); fs(g, BARKD, 5); rr(g, 292, 150, 18, 146, 5); fs(g, BARKD, 5);
      leafShape(g, 30, 110, 120, 40, -0.7, LEAF, 1); leafShape(g, 350, 110, 120, 40, -2.45, LEAFD, 1);
      rr(g, 24, 40, 332, 128, 20); fs(g, "#f3d9a6", 7);
      words(g, "Beetle Jungle", 190, 84, 290, 40); words(g, "Climb", 190, 130, 200, 40, LEAFD);
    });
  }
  function heightSign(v) {   // on the trunk, part way up: "Halfway up!", "Nearly at the top!"
    return bake(400, 300, (g) => {
      for (const x of [90, 310]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 100); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      rr(g, 20, 90, 360, 130, 22); fs(g, WOOD, 8); rr(g, 38, 106, 324, 98, 16); fs(g, "#f3d9a6", 0);
      g.beginPath(); g.moveTo(200, 120); g.lineTo(226, 146); g.lineTo(212, 146); g.lineTo(212, 164); g.lineTo(188, 164); g.lineTo(188, 146); g.lineTo(174, 146); g.closePath(); fs(g, CORAL, 4);
      words(g, v ? "Nearly at the top!" : "Halfway up!", 200, 188, 300, 34);
      leafShape(g, 62, 100, 52, 18, -2.6, LEAF, 0); leafShape(g, 338, 100, 52, 18, -0.5, LEAFD, 0);
      lantern(g, 200, 260, 1.2, LAMPC[v ? 0 : 3]);
    });
  }
  function jumpSign() {   // "JUMP!" with an up arrow
    return bake(220, 300, (g) => {
      shadow(g, 110, 294, 56, 5);
      rr(g, 100, 130, 20, 168, 5); fs(g, BARKD, 5);
      rr(g, 14, 16, 192, 140, 18); fs(g, YEL, 7);
      g.beginPath(); g.moveTo(110, 36); g.lineTo(150, 78); g.lineTo(126, 78); g.lineTo(126, 104); g.lineTo(94, 104); g.lineTo(94, 78); g.lineTo(70, 78); g.closePath(); fs(g, CORAL, 5);
      words(g, "JUMP!", 110, 130, 160, 34);
    });
  }

  // ---------- the beetles (Beetle Match's real drawings) ----------
  const BEETLE_IDS = ["golden", "stag", "atlas", "jewel", "scarab", "rainbow-stag", "ladybird", "rhino", "hercules", "rosalia", "frog-legged", "tiger", "ladybird-pink", "sun", "glorious", "rainbow-scarab"];
  const BEETLES = [];   // [{ m: mips }] in the order they load
  let LANTI = null, WINGS = null, GLOWF = null, LGLOW = null, MOTE = null, LEAFP = [], SHAFT = null, MISTI = null;
  (function loadBeetles() {
    const base = "../beetle-match/img/beetles/";
    BEETLE_IDS.forEach((id) => {
      fetch(base + id + ".svg").then((r) => (r.ok ? r.text() : "")).then((t) => (t ? A.svgImage(t, 320, 320) : null)).then((img) => {
        if (!img) return; const c = A.toCanvas(img, 160, 160); BEETLES.push({ id, m: A.mips(c) });
      }).catch(() => {});
    });
  })();
  // a stand-in beetle (only until the real ones arrive, or if they can't be read): a round shiny shell
  let STANDIN = null;
  const beetleArt = (n) => (BEETLES.length ? BEETLES[mod(n, BEETLES.length)].m : STANDIN);
  function standIn() {
    return A.mips(bake(160, 160, (g) => {
      for (const sd of [-1, 1]) for (const y of [70, 92, 114]) { g.beginPath(); g.moveTo(80, y); g.lineTo(80 + sd * 58, y + 10); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
      circ(g, 80, 40, 22); fs(g, "#5b4b4f", 5);
      ell(g, 80, 96, 46, 54); fs(g, "#5ec4b6", 6); g.beginPath(); g.moveTo(80, 46); g.lineTo(80, 148); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      ell(g, 62, 78, 12, 18, 0.3); g.fillStyle = "rgba(255,255,255,.5)"; g.fill();
    }));
  }
  // a beetle seen from a low angle: the top-down drawing turned to face where it walks, squashed a little, with wings
  // (wing: 0 folded, else the flap phase) and a waddle
  function drawBeetle(g, m, x, y, w, ang, squash, wing, wob) {
    g.save(); g.translate(x, y); g.scale(1, squash); g.rotate(ang + wob);
    if (wing) {   // two soft rounded wings beating fast behind the shell
      const f = 0.55 + 0.45 * Math.abs(Math.sin(wing));
      for (const sd of [-1, 1]) { g.save(); g.rotate(sd * (0.45 + 0.5 * f)); g.globalAlpha = 0.8; g.drawImage(WINGS, sd > 0 ? 0 : -w * 0.62, -w * 0.5, w * 0.62, w * 0.62); g.restore(); }
      g.globalAlpha = 1;
    }
    const im = A.pick(m, w * 1.5);
    g.drawImage(im, -w / 2, -w / 2, w, w);
    g.restore();
  }

  // ---------- the far view: canopy light over rows of jungle trees fading into the mist ----------
  let sky = null, now = 0, alt = 0, TR = null, zone = "floor";
  // ---------- art pass (2026-12-25): THE GREAT TREE, seen from all over the forest floor ----------
  // A giant: buttress roots, a huge trunk with the wooden road spiralling up round it, a knot-hole waterfall (runs
  // live), gold lanterns, and a vast crown of leaf clouds. It stands far off above the jungle rows for the first part
  // of the lap, drifting with the view; as you near the root gate it slides over to where the road leads and grows
  // until it towers over the gate. 1400 x 1800 (its foot at the bottom).
  const GT = { w: 2000, h: 1800, ox: 300, falls: [560, 980], lamps: [[520, 1360], [870, 1180], [560, 960], [860, 800]] };
  function greatTree() {
    return bake(GT.w, GT.h, (g) => {
      g.translate(GT.ox, 0);
      const tl = (y) => 560 - (y < 1500 ? 0 : (y - 1500) * 0.9), tr = (y) => 840 + (y < 1500 ? 0 : (y - 1500) * 0.9);
      // the trunk, flaring into roots at the foot
      const trunk = () => { g.beginPath(); g.moveTo(240, 1800); g.quadraticCurveTo(420, 1660, 470, 1400); g.lineTo(500, 600); g.lineTo(900, 600); g.lineTo(930, 1400); g.quadraticCurveTo(980, 1660, 1160, 1800); g.closePath(); };
      trunk(); g.save(); g.clip();
      g.fillStyle = BARK; g.fillRect(0, 500, 1400, 1300);
      g.strokeStyle = BARKD; g.lineWidth = 14;
      for (let x = 470; x < 960; x += 54) { g.beginPath(); g.moveTo(x, 600); g.quadraticCurveTo(x + 18, 1100, x - 10 + (x - 700) * 0.6, 1800); g.stroke(); }
      g.strokeStyle = BARKL; g.lineWidth = 6;
      for (let x = 496; x < 940; x += 108) { g.beginPath(); g.moveTo(x, 640); g.quadraticCurveTo(x + 14, 1100, x + (x - 700) * 0.55, 1780); g.stroke(); }
      g.fillStyle = "rgba(60,30,10,.18)"; g.fillRect(830, 500, 140, 1300);
      // the spiral road: plank bands wrapping round the trunk, rising left to right, railings on the outside
      for (let k = 0; k < 6; k++) {
        const y = 1440 - k * 150;
        g.beginPath(); g.moveTo(440, y + 70); g.lineTo(960, y - 40); g.lineTo(960, y - 4); g.lineTo(440, y + 106); g.closePath(); g.fillStyle = "#dcaa70"; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(440, y + 70); g.lineTo(960, y - 40); g.strokeStyle = "#a9784e"; g.lineWidth = 5; g.stroke();
        for (let x = 470; x < 950; x += 46) { const yy = y + 70 - (x - 440) * 110 / 520; g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy - 26); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); }
        g.beginPath(); g.moveTo(440, y + 44); g.lineTo(960, y - 66); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = "#c99560"; g.lineWidth = 3; g.stroke();
      }
      g.restore(); trunk(); fs(g, null, 12);
      // knots and little round beetle doors in the bark, moss on the roots, the knot hole the falls come out of, bracket fungi
      for (const [x, y, r] of [[780, 1230, 26], [620, 860, 20], [820, 700, 18]]) knot(g, x, y, r);
      for (const [x, k] of [[700, 0], [610, 2], [790, 4]]) { const y = 1510 - k * 150 - (x - 440) * 0.2115; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x - 22, y - 34); g.arc(x, y - 34, 22, Math.PI, 0); g.lineTo(x + 22, y); g.closePath(); fs(g, "#ef8a5e", 6); circ(g, x + 12, y - 26, 4); g.fillStyle = YEL; g.fill(); }
      for (const [x, y, r] of [[330, 1760, 70], [1070, 1760, 70], [480, 1610, 46], [920, 1620, 46]]) { ell(g, x, y, r, r * 0.4); fs(g, MOSS, 6); }
      ell(g, GT.falls[0], GT.falls[1] - 30, 40, 54); fs(g, BARKD, 7); ell(g, GT.falls[0], GT.falls[1] - 24, 26, 38); g.fillStyle = "#5c3a26"; g.fill();
      for (const [x, y] of [[900, 1300], [500, 1080], [910, 900]]) { g.beginPath(); g.moveTo(x - 50, y); g.quadraticCurveTo(x, y - 40, x + 50, y); g.closePath(); fs(g, "#f6c27a", 6); }
      // the crown: big clouds of leaves, with a few branches poking out
      for (const [x1, y1, x2, y2] of [[600, 640, 330, 470], [800, 640, 1080, 450], [700, 620, 700, 380]]) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 40, x2, y2); g.strokeStyle = O; g.lineWidth = 46; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 32; g.stroke(); }
      for (const [x1, y1, x2, y2] of [[560, 660, 0, 560], [840, 660, 1400, 560]]) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, y1 - 60, x2, y2); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = BARK; g.lineWidth = 26; g.stroke(); }
      const blobs = [[700, 330, 290], [380, 420, 230], [1020, 420, 230], [190, 560, 170], [1210, 560, 170], [520, 560, 200], [880, 560, 200], [700, 520, 200],
        [-90, 520, 180], [1490, 520, 180], [-160, 620, 110], [1560, 620, 110], [40, 450, 150], [1360, 450, 150]];
      crown(g, blobs, ["#2f8f4e", "#4fc06a", "#8edc84", "#d0f4b0"], 12);
      // glowing flowers and gold beetle charms hanging in the crown
      for (const [x, y, c] of [[300, 520, "#ff9fc0"], [560, 380, LEAFY], [860, 330, "#ff9fc0"], [1120, 520, LEAFY], [700, 160, "#ffd86a"], [460, 620, "#ffd86a"], [960, 620, "#ff9fc0"]]) { circ(g, x, y, 26); g.fillStyle = "rgba(255,255,220,.45)"; g.fill(); circ(g, x, y, 15); fs(g, c, 5); }
    }, 1);
  }
  let SPR = null;
  const GTS = { x: null, h: 0, t: 0, open: 0 };
  function drawGreatTree(g, W, H, horizon, t, skyX) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.greattree) return;
    const st = TR.stretch, N = TR.N, i = TR.at(me.z).i, gate = st.gate + 40, dA = mod(gate - i, N);
    // out of sight while you're up on it (the spiral, the branches, the bridge) and on the way down
    const onTree = i >= st.spiral && i < st.spiral + 30;
    // (behind you after the big jump; it eases back into view over the run home, ready for the next lap)
    let a = i < st.spiral ? 1 : onTree ? clamp(1 - (i - st.spiral) / 24, 0, 1) : clamp((i - (N - 140)) / 120, 0, 1);
    a = clamp(a, 0, 1);
    GTS.open = i < st.spiral + 30 ? clamp((640 - dA) / 300, 0, 1) * (i < st.spiral ? 1 : a) : 0;
    if (a <= 0.01) { GTS.x = null; return; }
    const farX = mod(W * 0.42 - skyX * 0.05, W * 1.6) - W * 0.3;
    const w = clamp((420 - dA) / 220, 0, 1);
    let tx = farX;
    if (w > 0 && dA < 205) { const s = TR.segs[(i + dA) % N]; if (s.p1.camera.z > 1) tx = lerp(farX, clamp(s.p1.screen.x, -W * 0.6, W * 1.6), w); }
    else if (w > 0) tx = lerp(farX, W * 0.5, w * 0.5);
    const th = horizon * (1.2 + 1.2 * clamp((560 - dA) / 560, 0, 1) ** 2);
    const dt = clamp(t - GTS.t, 0, 0.2); GTS.t = t;
    if (GTS.x == null || Math.abs(tx - GTS.x) > W * 0.9 || dt === 0) { GTS.x = tx; GTS.h = th; }
    else { const k = Math.min(1, dt * 4); GTS.x += (tx - GTS.x) * k; GTS.h += (th - GTS.h) * k; }
    const hgt = GTS.h, wid = hgt * GT.w / GT.h, base = horizon + hgt * 0.04, x0 = GTS.x - wid / 2, y0 = base - hgt, u = wid / GT.w;
    g.globalAlpha = a;
    g.drawImage(A.pick(SPR.greattree, wid * 1.5), px(x0, 1), px(y0, 1), wid, hgt);
    // the knot-hole falls: a ribbon of water with light running down it, spray at its foot
    const fx = x0 + (GT.falls[0] + GT.ox) * u, fy = y0 + GT.falls[1] * u, fw = 34 * u, fl = 560 * u;
    g.fillStyle = "rgba(170,232,248,.9)"; g.fillRect(fx - fw / 2, fy, fw, fl);
    g.fillStyle = "rgba(255,255,255,.85)";
    for (let k = 0; k < 4; k++) { const q = mod(t * 1.4 + k / 4, 1); g.fillRect(fx - fw * 0.3, fy + q * fl * 0.9, fw * 0.25, fl * 0.08); g.fillRect(fx + fw * 0.08, fy + mod(q + 0.4, 1) * fl * 0.9, fw * 0.2, fl * 0.06); }
    g.strokeStyle = O; g.lineWidth = Math.max(1, 4 * u); g.strokeRect(fx - fw / 2, fy, fw, fl);
    for (let k = 0; k < 3; k++) { const q = mod(t * 0.8 + k / 3, 1), r = (20 + q * 40) * u; g.globalAlpha = a * (1 - q) * 0.8; g.beginPath(); g.arc(fx + (k - 1) * 30 * u, fy + fl - q * 30 * u, r, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); }
    // lanterns along the spiral, twinkling
    g.globalAlpha = a;
    GT.lamps.forEach(([lx, ly], n) => { const q = 0.6 + 0.4 * Math.sin(t * 3 + n * 1.7), r = 22 * u * q; g.fillStyle = "rgba(255,236,150,.5)"; g.beginPath(); g.arc(x0 + (lx + GT.ox) * u, y0 + ly * u, r * 2, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ffd86a"; g.beginPath(); g.arc(x0 + (lx + GT.ox) * u, y0 + ly * u, r, 0, Math.PI * 2); g.fill(); });
    // little birds round the crown
    g.save(); g.translate(x0 - wid * 0.2, y0); window.SCENE.kit.birds(g, wid * 1.4, hgt * 0.5, hgt * 0.5, t, 0, 2, "rgba(60,70,60,.7)"); g.restore();
    g.globalAlpha = 1;
  }

  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.42);
    const grad = (top, mid, low) => A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, low);
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // a row of jungle trees far off (they wrap, so the tiles join): bark trunks with a shaded side, fluffy colour-blocked
    // crowns (art round 2: no more flat green circles), and a scalloped understory along the bottom
    // (art round 3: LP of headroom over the tiles, so the tallest crowns' tops aren't cut flat when the rows sink)
    const LP = Math.ceil(h * 0.34);
    const layer = (fill, line, trunk, crowns, base, dense, depth) => A.bake(w * DPR, (h + LP) * DPR, (c) => {
      c.scale(DPR, DPR); c.translate(0, LP); c.lineJoin = "round";
      seed = Math.round(base * 100);
      const pal = [tint(fill, -0.16 * depth), fill, tint(fill, 0.22 * depth), depth > 0.6 ? tint(fill, 0.4) : null];
      const trees = [];
      for (let x = 10; x < w; x += dense * (0.7 + rnd() * 0.6)) trees.push([x, dense * 0.12, h * (crowns + rnd() * 0.16), dense * (0.45 + rnd() * 0.3)]);
      for (const [tx, tw, cy, r] of trees) for (const k of [-w, 0, w]) {
        if (tx + k < -r * 2 || tx + k > w + r * 2) continue;
        const x = tx + k;
        c.fillStyle = trunk; c.fillRect(x - tw / 2, cy, tw, h - cy);
        c.fillStyle = "rgba(60,30,10,.22)"; c.fillRect(x + tw * 0.1, cy, tw * 0.4, h - cy);
        if (depth > 0.6) { c.fillStyle = "rgba(255,236,200,.3)"; c.fillRect(x - tw / 2, cy, Math.max(1, tw * 0.16), h - cy); c.strokeStyle = line; c.lineWidth = 1.2; c.strokeRect(x - tw / 2, cy, tw, h - cy); }
        crown(c, [[x, cy, r], [x - 0.6 * r, cy + 0.25 * r, 0.7 * r], [x + 0.6 * r, cy + 0.25 * r, 0.7 * r]], pal, 1.5, depth > 0.6, line);
      }
      // the understory: a scalloped hedge of bushes along the bottom, darker underneath
      const by = h * base;
      c.fillStyle = fill; c.fillRect(0, by + 6, w, h - by);
      for (let x = 0; x <= w; x += 22) { circ(c, x, by + 6, 15); c.fillStyle = pal[0]; c.fill(); }
      for (let x = 11; x <= w + 11; x += 22) { circ(c, x, by + 3, 13); c.fillStyle = fill; c.fill(); }
      for (let x = 0; x <= w; x += 44) { circ(c, x + 6, by - 2, 6); c.fillStyle = pal[2]; c.fill(); }
    }, 1);
    // THE VIEW DOWN (art round 2): from up the great tree, rows of treetops far below, seen from above. Four layers, far
    // (hazy, small) to near (rich, big); they sink away as you climb and sweep past as you circle the trunk.
    // Far below, the crowns are TINY (a few px near the horizon, a little bigger lower down), so they read as far away.
    const DOWN_H = [0.13, 0.22, 0.28, 0.36], DOWN_R = [0.006, 0.011, 0.019, 0.032], DOWN_C = ["#b4dcc6", "#94cc9c", "#74bc78", "#5cae62"];
    const down = DOWN_H.map((dh, k) => { const th = Math.round(H * dh), r0 = H * DOWN_R[k], mid = DOWN_C[k];
      const pal = [tint(mid, -0.2), mid, tint(mid, 0.24), null], back = [tint(mid, -0.14), tint(mid, -0.05), tint(mid, 0.1), null];
      const toHex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""), teal = toHex(mix(hex(mid), hex("#4fb7a8"), 0.45)), lime = toHex(mix(hex(mid), hex("#b8dc6a"), 0.45));
      const PALS = [pal, [tint(teal, -0.2), teal, tint(teal, 0.24), null], [tint(lime, -0.2), lime, tint(lime, 0.24), null]];   // a few teal and lime treetops among the green
      return { h: th, img: A.bake(w * DPR, th * DPR, (c) => {
        c.scale(DPR, DPR); seed = 70 + k * 13;
        c.fillStyle = tint(mid, -0.16); c.fillRect(0, r0 * 1.2, w, th);   // the shade under the treetops
        // a river winding through the jungle far below (the far two layers), with a light glint along it
        const river = (x) => th * (0.45 + 0.22 * Math.sin(x / w * Math.PI * 4 + k)), rw = th * 0.07;
        if (k < 2) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, river(x) - rw); for (let x = w; x >= 0; x -= 8) c.lineTo(x, river(x) + rw); c.closePath(); c.fillStyle = "#7fd0e6"; c.fill();
          c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, river(x) - rw * 0.3); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = Math.max(1, rw * 0.3); c.stroke(); }
        let row = 0;
        for (let y = r0 * 1.5; y < th + r0; row++) {   // (the first row starts low enough that its tops aren't cut)
          const f = y / th, r = r0 * (0.8 + f * 0.7);
          for (let x = -r + (row % 2) * r * 0.7; x < w + r; x += r * (1.2 + rnd() * 0.5)) {
            const yy = y + rnd() * r * 0.35, rr2 = r * (0.8 + rnd() * 0.45);
            if (k < 2 && Math.abs(yy - river(x)) < rw + rr2 * 0.3) continue;   // the river's open
            for (const o of [-w, 0, w]) { if (x + o < -rr2 * 1.3 || x + o > w + rr2 * 1.3) continue; crown(c, [[x + o, yy, rr2]], row % 3 ? PALS[(x * 7 + row * 3 | 0) % 5 < 1 ? 1 : (x * 3 + row | 0) % 7 < 1 ? 2 : 0] : back, k > 2 ? 0.8 : 0, false, "rgba(70,100,60,.35)");
              if (k > 1 && rnd() < 0.05) { circ(c, x + o - rr2 * 0.2, yy - rr2 * 0.4, Math.max(1, rr2 * 0.16)); c.fillStyle = rnd() < 0.5 ? PINK : YEL; c.fill(); } }
          }
          y += r * 0.95;
        }
        if (k < 3) { const gr = c.createLinearGradient(0, th * 0.45, 0, th); gr.addColorStop(0, "rgba(214,238,222,0)"); gr.addColorStop(1, "rgba(214,238,222,.4)"); c.fillStyle = gr; c.fillRect(0, th * 0.45, w, th * 0.55); }   // a little mist between the layers
      }, 1) }; });
    // the canopy roof: a fringe of leaves hanging down from the top, with a few light gaps
    const fh = Math.round(H * 0.3), fringe = A.bake(w * DPR, fh * DPR, (c) => {
      c.scale(DPR, DPR); seed = 5;
      c.fillStyle = "#3f9a52"; c.fillRect(0, 0, w, fh * 0.25);
      for (let x = -20; x < w + 20; x += 26 + rnd() * 30) { const l = fh * (0.25 + rnd() * 0.6), r = 18 + rnd() * 20;
        c.beginPath(); c.moveTo(x - r, 0); c.quadraticCurveTo(x - r * 0.8, l * 0.8, x, l); c.quadraticCurveTo(x + r * 0.8, l * 0.8, x + r, 0); c.closePath();
        c.fillStyle = rnd() < 0.5 ? LEAF : LEAFD; c.fill(); c.strokeStyle = O; c.lineWidth = 1.5; c.stroke(); }
      for (let x = 30; x < w; x += 70 + rnd() * 60) { const l = fh * (0.5 + rnd() * 0.5); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 8, l * 0.5, x + 2, l); c.strokeStyle = O; c.lineWidth = 4; c.stroke(); c.strokeStyle = LEAFL; c.lineWidth = 2; c.stroke(); }
    }, 1);
    const hh = Math.round(H * 0.16), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(220,248,226,0)"); gr.addColorStop(0.45, "rgba(220,248,226,.55)"); gr.addColorStop(1, "rgba(220,248,226,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    // far misty hills on the horizon, only seen from up high (a soft treeline along their tops)
    const hlh = Math.round(H * 0.1), hills = A.bake(w * DPR, hlh * DPR, (c) => {
      c.scale(DPR, DPR); seed = 31;
      const top = (x) => hlh * (0.58 + 0.25 * Math.sin(x / w * Math.PI * 6) + 0.12 * Math.sin(x / w * Math.PI * 14 + 1));
      c.beginPath(); c.moveTo(0, hlh); for (let x = 0; x <= w; x += 6) c.lineTo(x, top(x)); c.lineTo(w, hlh); c.closePath(); c.fillStyle = "#bcdcd6"; c.fill();
      for (let x = 0; x <= w; x += 7) { circ(c, x, top(x) + 1, 4 + rnd() * 2); c.fillStyle = "#b0d4cc"; c.fill(); }
      c.beginPath(); c.moveTo(0, hlh); for (let x = 0; x <= w; x += 6) c.lineTo(x, hlh * 0.75 + 0.12 * hlh * Math.sin(x / w * Math.PI * 10 + 2)); c.lineTo(w, hlh); c.closePath(); c.fillStyle = "#a9d2c4"; c.fill();
    }, 1);
    const SC = window.SCENE.parts;
    sky = { key: W + "x" + H + "x" + DPR, w, h, LP, hh, haze, fringe, fh, down, hills, hlh,
      floor: grad("#d6f0b0", "#b7e4b4", "#e6f6d6"), high: grad("#4fb0ec", "#9fdcf2", "#e8f8ee"),
      layers: [layer("#bfe6c8", "rgba(80,130,90,.35)", "#a9d4b4", 0.18, 0.62, 70, 0.5), layer("#86c98e", "rgba(60,100,60,.5)", "#7ab486", 0.3, 0.76, 90, 0.8), layer("#57ad66", O, "#8e6a4a", 0.42, 0.88, 120, 1)],
      sun: SC.sunArt(H * 0.34 * DPR / 200), clouds: [0, 1].map((k) => { const cw = W * [0.14, 0.2][k]; return { img: SC.cloudArt(k, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); zone = s.zone; alt += (s.alt - alt) * 0.06; }
    const hi = clamp((alt - 0.45) / 0.45, 0, 1);
    if (hi < 0.99) g.drawImage(sky.floor, 0, 0, sky.floor.width, (horizon + 40) * DPR, -20, -20, W + 40, horizon + 40);
    if (hi > 0.01) { g.globalAlpha = hi; g.drawImage(sky.high, 0, 0, sky.high.width, (horizon + 40) * DPR, -20, -20, W + 40, horizon + 40); g.globalAlpha = 1; }
    const sr = H * 0.17, sunX = mod(W * 0.72 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.globalAlpha = 0.5 + hi * 0.5; g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.22 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR); g.globalAlpha = 1;
    if (hi > 0.05) for (let i = 0; i < 3; i++) { const cl = sky.clouds[i % 2], x = mod(i * W * 0.57 + 60 - skyX * 0.05 + t * 4, W + cl.w * 2) - cl.w; g.globalAlpha = hi * 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.08 + i * 0.1), DPR), cl.img.width / DPR, cl.img.height / DPR); }
    g.globalAlpha = 1;
    if (hi > 0.02) { const off = px(mod(-skyX * 0.03, sky.w), DPR); g.globalAlpha = hi; for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.hills, ox, horizon - sky.hlh + 2, sky.w, sky.hlh); } g.globalAlpha = 1; }
    // the tree rows sink as you climb (you're above the far trees in the canopy)
    // (art round 2: right down below the horizon by the top, so up there you look out OVER them)
    const hy = horizon - sky.h + 2, sk = Math.pow(alt, 0.5) * sky.h;   // (sinking fast as soon as you start up the trunk: you're above them in no time)
    [0.08, 0.18, 0.36].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sk * (0.86 + li * 0.08);
      if (hy + dy >= horizon) return;   // sunk right out of sight
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L, ox, hy + dy - sky.LP, sky.w, sky.h + sky.LP); }
    });
    const ground = rgb(mix(hex("#6fb85a"), hex("#cbe8d2"), clamp(alt * 2.5, 0, 1)));
    g.fillStyle = ground; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    // up the tree: the treetops far below you (they show wherever there's only air beside the road), sinking as you climb
    const da = clamp((alt - 0.03) * 6, 0, 1);
    if (da > 0.01) {
      const e = Math.pow(alt, 0.6), END = [0.01, 0.1, 0.27, 0.48], SP_ = [0.04, 0.08, 0.15, 0.26];
      g.globalAlpha = da;
      sky.down.forEach((L, k) => {
        const y = px(horizon + lerp(-H * 0.03 * (k + 1), H * END[k], e), DPR), off = px(mod(-skyX * SP_[k], sky.w), DPR);
        for (let q = -1; q <= 1; q++) { const ox = off + q * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, y, sky.w, L.h); }
        if (k === 1 && alt > 0.45) {   // little clouds drifting BELOW you (you're that high up)
          g.globalAlpha = da * clamp((alt - 0.45) * 2.5, 0, 0.85);
          for (let n = 0; n < 4; n++) { const cl = sky.clouds[n % 2], cw = cl.w * (0.55 + n * 0.12), chh = cw * cl.img.height / cl.img.width, x = mod(n * W * 0.41 + 90 - skyX * (0.1 + n * 0.03) + t * 5, W + cw * 2) - cw;
            g.drawImage(cl.img, px(x, DPR), px(horizon + H * (0.05 + n * 0.07) * e, DPR), cw, chh); }
          g.globalAlpha = da;
        }
      });
      g.globalAlpha = 1;
    }
    // the canopy roof over the forest floor (it lifts away as you climb into the canopy)
    const fa = clamp(1 - alt * 1.6, 0, 1) * (1 - 0.92 * GTS.open);
    if (fa > 0.02) { const off = px(mod(-skyX * 0.5, sky.w), DPR), fy = -sky.fh * (1 - fa) * 0.9; for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.fringe, ox, fy, sky.w, sky.fh); } }
    drawGreatTree(g, W, H, horizon, t, skyX);   // the great tree, towering over the jungle (the canopy opens up as you near it)
    drawTrunk(g, W, H, horizon, t, DPR);   // up the spiral: the great trunk itself, filling the inside of the bend
  }
  // THE GREAT TRUNK, up close (Jaime: "one tree you can't even see the top of that you're driving beside", like the planet
  // you circle filling one side of the screen). While you're on the spiral, one colossal round trunk fills the whole inside
  // of the bend, from below the road to past the top of the screen: deep grooves that bunch up as it curves away round the
  // bend (and slide towards you as you drive), moss streaks, vines, beetles' round windows, and the turns of the spiral
  // road above you wrapping round it, one over another. Its far edge sits where the road ahead disappears round it.
  const LIMB = { cx: 0, cy: 0, cw: 0, n: 0, x: null, y: 0, w: 0, a: 0 };
  function drawTrunk(g, W, H, horizon, t, DPR) {
    const R = window.__racer, me = R && R.player && R.player();
    const seen = LIMB.n > 0; LIMB.n = 0;
    if (!me || !TR) return;
    const st = TR.stretch, i = TR.at(me.z).i;
    const want = i >= st.spiral && i < st.top ? clamp((i - st.spiral - 4) / 22, 0, 1) * clamp((st.top - 4 - i) / 26, 0, 1) : 0;   // (gone by the crown's lookout)
    LIMB.a += (want - LIMB.a) * 0.2; if (want === 0 && LIMB.a < 0.02) LIMB.a = 0;
    if (LIMB.a <= 0) { LIMB.x = null; return; }
    if (seen) { const tx = clamp(LIMB.cx + W * 0.17, W * 0.46, W * 0.6);
      if (LIMB.x == null) { LIMB.x = tx; LIMB.y = LIMB.cy; LIMB.w = LIMB.cw; }
      else { LIMB.x += (tx - LIMB.x) * 0.25; LIMB.y += (LIMB.cy - LIMB.y) * 0.25; LIMB.w += (LIMB.cw - LIMB.w) * 0.25; } }
    if (LIMB.x == null) return;
    const lx = LIMB.x, ly = LIMB.y, sF = Math.max(0.0015, LIMB.w / 1300), hz = ly - 1000 * sF;
    g.globalAlpha = LIMB.a;
    // the bark: a cylinder, its surface angle th (0 right beside you .. PI/2 its far edge), x = lx * sin(th)
    g.fillStyle = BARK; g.fillRect(-2, -2, lx + 2, H + 4);
    const gr = g.createLinearGradient(0, 0, lx, 0);
    gr.addColorStop(0, "rgba(255,226,180,.10)"); gr.addColorStop(0.45, "rgba(90,50,24,0)"); gr.addColorStop(0.82, "rgba(70,36,16,.08)"); gr.addColorStop(1, "rgba(52,26,12,.3)");
    const NG = 30, D = Math.PI / 2 / NG, ph = mod(me.z / 900, 1);   // the grooves slide out from its far edge towards you
    for (let k = -1; k <= NG; k++) {
      const th = (k + 1 - ph) * D; if (th <= 0 || th >= Math.PI / 2) continue;
      const x = lx * Math.sin(th), c = Math.cos(th), id = Math.floor(me.z / 900) - k, hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
      const gw = Math.max(1.5, (26 + hsh(id) * 18) * c * W / 844);
      g.fillStyle = BARKD; g.fillRect(x - gw / 2, -2, gw, H + 4);
      g.fillStyle = "#6e4428"; g.fillRect(x - gw / 2, -2, Math.max(1, gw * 0.3), H + 4);
      g.fillStyle = BARKL; g.fillRect(x + gw * 0.6, -2, Math.max(1, gw * 0.4), H + 4);
      if (hsh(id * 1.7) < 0.22) { const mw = (30 + hsh(id * 3.1) * 40) * c * W / 844; g.fillStyle = MOSS; g.globalAlpha = LIMB.a * 0.6; g.fillRect(x + gw, -2, mw, H + 4); g.fillStyle = LEAFY; g.globalAlpha = LIMB.a * 0.35; g.fillRect(x + gw + mw * 0.2, -2, mw * 0.25, H + 4); g.globalAlpha = LIMB.a; }
      if (hsh(id * 2.3) < 0.14) { const vx = x + gw * 2.5; g.fillStyle = O; g.fillRect(vx - 4 * c, -2, Math.max(1.5, 8 * c), hz + (ly - hz) * 0.2); g.fillStyle = LEAF; g.fillRect(vx - 2 * c, -2, Math.max(1, 4 * c), hz + (ly - hz) * 0.2); }
      if (hsh(id * 4.9) < 0.16) {   // a beetle's round window, lit from inside
        const r = (20 + hsh(id * 5.3) * 10) * W / 844 * (0.6 + 0.4 * c), wy = H * (0.1 + hsh(id * 6.1) * 0.22);
        g.beginPath(); g.ellipse(x + gw * 3, wy, r * c + 1, r, 0, 0, Math.PI * 2); g.fillStyle = "#5c3a26"; g.fill(); g.strokeStyle = O; g.lineWidth = 3 * c + 1; g.stroke();
        g.beginPath(); g.ellipse(x + gw * 3, wy, r * 0.72 * c + 0.5, r * 0.72, 0, 0, Math.PI * 2); g.fillStyle = "#ffe08a"; g.fill();
        g.fillStyle = WOODD; g.fillRect(x + gw * 3 - r * 0.72 * c, wy - 1.5, r * 1.44 * c, 3); g.fillRect(x + gw * 3 - 1.5 * c, wy - r * 0.72, 3 * c, r * 1.44);
        const q = 0.75 + 0.25 * Math.sin(t * 2.4 + id), rad = r * 2.2 * q; g.globalAlpha = LIMB.a * 0.7; g.drawImage(LGLOW, x + gw * 3 - rad, wy - rad, rad * 2, rad * 2); g.globalAlpha = LIMB.a; }
    }
    g.fillStyle = gr; g.fillRect(-2, -2, lx + 2, H + 4);
    // the turns of the spiral above you: each wraps round the trunk, low at its far edge and sweeping up towards you
    const sAt = (x) => sF * (1 + 5 * Math.pow(1 - x / lx, 1.6));
    for (let n = 0; n < 4; n++) {
      if ((TR.at(me.z).climb || 0) > 0.84 - n * 0.16) break;
      const Hw = 1008 + 2280 * n, pts = [];
      for (let q = 0; q <= 16; q++) { const x = lx * (1 - q / 16), sc = sAt(x); pts.push([x, hz + (1000 - Hw) * sc, sc]); }
      if (pts[0][1] < 0) break;
      const deck = (k0, k1, col) => { g.beginPath(); pts.forEach(([x, y, sc], q) => (q ? g.lineTo(x, y + k0 * sc) : g.moveTo(x, y + k0 * sc))); for (let q = pts.length - 1; q >= 0; q--) g.lineTo(pts[q][0], pts[q][1] + k1 * pts[q][2]); g.closePath(); g.fillStyle = col; g.fill(); };
      deck(0, 600, "rgba(52,26,12,.16)");   // its shadow on the bark
      g.beginPath(); pts.forEach(([x, y, sc], q) => (q ? g.lineTo(x, y - 700 * sc) : g.moveTo(x, y - 700 * sc))); g.strokeStyle = O; g.lineWidth = Math.max(2, 18 * pts[8][2]); g.stroke();
      g.strokeStyle = WOOD; g.lineWidth = Math.max(1.5, 12 * pts[8][2]); g.stroke();   // its railing
      for (let q = 1; q < pts.length; q += 2) { const [x, y, sc] = pts[q]; g.fillStyle = WOODD; g.fillRect(x - 30 * sc, y - 720 * sc, 60 * sc, 600 * sc); g.strokeStyle = O; g.lineWidth = Math.max(1, 8 * sc); g.strokeRect(x - 30 * sc, y - 720 * sc, 60 * sc, 600 * sc); }
      deck(-200, 220, "#a5744a"); deck(150, 280, BEAM0);
      for (const k0 of [-200, 280]) { g.beginPath(); pts.forEach(([x, y, sc], q) => (q ? g.lineTo(x, y + k0 * sc) : g.moveTo(x, y + k0 * sc))); g.strokeStyle = O; g.lineWidth = Math.max(1.5, 10 * pts[8][2]); g.stroke(); }
      for (let q = 1; q < pts.length; q += 2) { const [x, y, sc] = pts[q];
        if (q % 4 === 1) { const yy = y + 600 * sc, rr2 = 130 * sc; g.fillStyle = O; g.fillRect(x - 6 * sc, y + 280 * sc, 12 * sc, 220 * sc); g.beginPath(); g.ellipse(x, yy, rr2, rr2 * 0.9, 0, 0, Math.PI * 2); g.fillStyle = LAMPC[(q + n) % 4]; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(1, 10 * sc); g.stroke();
          const qq = 0.8 + 0.2 * Math.sin(t * 2.6 + q + n), rad = rr2 * 3.4 * qq; g.globalAlpha = LIMB.a * 0.75; g.drawImage(LGLOW, x - rad, yy - rad, rad * 2, rad * 2); g.globalAlpha = LIMB.a; } }
    }
    // its far edge: a dark rim where it curves out of sight, a lit line of bark along it
    // (a knobbly edge: bark ridges and burls standing out against the sky, sliding round with the grooves)
    const edge = (y) => lx + W * (0.006 * Math.sin(y / 23 + me.z / 700) + 0.01 * Math.max(0, Math.sin(y / 61 - me.z / 1300)) ** 3);
    g.beginPath(); g.moveTo(lx - W * 0.03, -4); for (let y = -4; y <= H + 4; y += 6) g.lineTo(edge(y), y); g.lineTo(lx - W * 0.03, H + 4); g.closePath();
    g.fillStyle = "#7a4c2e"; g.fill();
    g.beginPath(); for (let y = -4; y <= H + 4; y += 6) (y < 0 ? g.moveTo(edge(y), y) : g.lineTo(edge(y), y)); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
    g.globalAlpha = 1;
  }
  function drawHaze(g, W, H, horizon) { if (sky) { g.globalAlpha = 0.6 + (1 - alt) * 0.4;
    const x0 = LIMB.x == null ? -20 : lerp(-20, LIMB.x - 30, LIMB.a);   // (not over the great trunk: it's right beside you)
    g.drawImage(sky.haze, 0, 0, sky.haze.width, sky.haze.height, x0, horizon - H * 0.07, W + 20 - x0, sky.hh); g.globalAlpha = 1; } }

  // ---------- the road ----------
  const FLOOR = ["#7cc65e", "#72bc56"], ROAD = ["#dcbf8e", "#d3b483"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#5fae4e", PAINT = "#fffaf3",
    PLANK = ["#dcaa70", "#cf9c62"], PLANKT = ["#e8bb80", "#ddb074"], BEAMC = "#9a6a44", BTOP = ["#c08a5a", "#b8814f"], BSIDE = "#8e5c3a", SLOPE = ["#7cbf5a", "#6fb350"];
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
  // ---------- Mr. Picky round 2: textured ground (the floor read as one flat green, the roads as plain tan) ----------
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  // the forest floor: colour-blocked patches of moss, clover and leaf litter, rows three pieces deep, each patch its
  // own shade with a sunlit near lip, and fallen leaves, clover flowers and little pebbles scattered over it
  const MOSSP = ["#8fd466", "#62aa4a", "#9cd870", "#6fb850", "#acdc74", "#58a046", "#95c95a", "#6cbf7c"], LITTER = ["#d9a25a", "#c98a4e", "#e6b86a", "#b8d86a"];
  const FLOWC = ["#fffdf8", "#ffd86a", "#ffb8c8", "#c7a6f0"];
  function floorTex(g, s, x1, y1, w1, x2, y2, w2, W) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    const uL = (x1 + 20) / Math.max(1, w1), uR = (W - x1 + 20) / Math.max(1, w1);
    for (const sd of [-1, 1]) {
      const uMax = Math.min(sd < 0 ? uL : uR, 12);
      let u = 1.2 + hsh(row * 3.7 + sd) * 0.3, k = 0;
      while (u < uMax && k < 14) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 0.9) * (1 + u * 0.12), a = u + 0.06, b = Math.min(u + wid - 0.04, uMax);
        u += wid; k++;
        if (hsh(row * 5.3 + k * 2.1 + sd) < 0.3) continue;   // some of the plain floor shows between the patches
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b;
        quad(g, x1, y1, w1, x2, y2, w2, 0, 1, ua, ub, MOSSP[(h * 97 | 0) % MOSSP.length]);
        if (ri === 0 && dy > 2.2) quad(g, x1, y1, w1, x2, y2, w2, 0, 0.34, ua, ub, "rgba(240,255,200,.22)");   // the sunlit lip
        if (ri === 2 && dy > 2.2) quad(g, x1, y1, w1, x2, y2, w2, 0.66, 1, ua, ub, "rgba(40,90,40,.12)");   // a soft shade behind it
      }
    }
    if (dy < 1.6) return;
    // fallen leaves, clover flowers and pebbles (a few per piece, each in its own place)
    const n = Math.min(10, 3 + (dy / 3 | 0));
    for (let k = 0; k < n; k++) {
      const h = hsh(i * 5.7 + k * 3.1), sd = h < 0.5 ? -1 : 1, u = 1.35 + hsh(i * 2.3 + k * 9.1) * 7, p = hsh(i * 1.9 + k * 4.3) * 0.8;
      const xx = lerp(x1, x2, p) + sd * u * lerp(w1, w2, p), yy = lerp(y1, y2, p);
      if (xx < -10 || xx > W + 10) continue;
      const r = Math.max(0.8, w1 * 0.018 * (0.6 + h));
      if (k % 3 === 0) { g.fillStyle = FLOWC[(k + i) % 4]; g.beginPath(); g.arc(xx, yy, r * 0.7, 0, Math.PI * 2); g.fill(); }
      else if (k % 3 === 1) { g.fillStyle = LITTER[(i + k) % 4]; g.beginPath(); g.ellipse(xx, yy, r * 1.4, r * 0.55, h * 3, 0, Math.PI * 2); g.fill(); }
      else { g.fillStyle = "rgba(60,110,50,.35)"; g.beginPath(); g.ellipse(xx, yy, r * 1.1, r * 0.5, 0, 0, Math.PI * 2); g.fill(); }
    }
  }
  // the packed-earth road: worn darker and paler patches, a few pebbles pressed in (subtle, so the lines still read)
  const mixH = (a, b, p) => rgb(mix(hex(a), hex(b), p));
  const RTEX = {};   // opaque tints of each road colour (see-through ones would show the seams between pieces)
  function roadTex(g, s, x1, y1, w1, x2, y2, w2, base) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const pal = RTEX[base] || (RTEX[base] = [mixH(base, "#a8774a", 0.14), mixH(base, "#fff4d8", 0.2), mixH(base, "#8a6440", 0.28)]);
    const row = Math.floor(s.i / 3), h = hsh(row * 7.3);
    if (h < 0.55) { const c = (hsh(row * 2.9) - 0.5) * 1.2, wd = 0.18 + hsh(row * 4.1) * 0.3; quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - wd, c + wd, pal[0]); }
    if (h > 0.4) { const c = (hsh(row * 6.1) - 0.5) * 1.4, wd = 0.1 + hsh(row * 8.3) * 0.18; quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - wd, c + wd, pal[1]); }
    if (dy > 2.5 && s.i % 2) { const q = hsh(s.i * 3.3), c = (q - 0.5) * 1.7, r = 0.008 + q * 0.01; quad(g, x1, y1, w1, x2, y2, w2, 0.35, 0.6, c - r, c + r, pal[2]); }
  }
  // the top of a branch or root: bark plates with dark cracks between them, a row every four pieces
  const BTEX = {};
  function barkTex(g, s, x1, y1, w1, x2, y2, w2, hw, base) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const BARKR = BTEX[base] || (BTEX[base] = [mixH(base, "#7a4c2c", 0.2), mixH(base, "#f0c890", 0.18), mixH(base, "#5c3a22", 0.5)]);
    const i = s.i, row = Math.floor(i / 4), ri = i % 4;
    let u = -hw; const cuts = [];
    for (let k = 0; k < 3; k++) { u += hw * 2 * (0.24 + hsh(row * 3.1 + k) * 0.16); if (u < hw - 0.1) cuts.push(u); }
    if (hsh(row * 1.7) < 0.5) quad(g, x1, y1, w1, x2, y2, w2, 0, 1, -hw, cuts[0] || hw, BARKR[0]);
    else quad(g, x1, y1, w1, x2, y2, w2, 0, 1, cuts[1] || -hw, hw, BARKR[1]);
    const cw = Math.max(0.012, 0.8 / Math.max(1, w1));
    for (const c of cuts) { const wob = (hsh(row * 9 + c * 5) - 0.5) * 0.06 * (ri - 1.5); quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c + wob - cw, c + wob + cw, BARKR[2]); }
    if (ri === 0) quad(g, x1, y1, w1, x2, y2, w2, 0, Math.min(0.3, 1.4 / dy), -hw, hw, BARKR[2]);   // the crack across, between the rows of plates
  }
  // wood grain on a plank: a pale streak and a dark one part-way across, now and then a knot
  const PTEX = {};
  function plankTex(g, s, x1, y1, w1, x2, y2, w2, hw, base) {
    const dy = y1 - y2; if (dy < 1.6) return;
    const P = PTEX[base] || (PTEX[base] = [mixH(base, "#fff0d0", 0.22), mixH(base, "#7a4c2c", 0.25), mixH(base, "#6a4026", 0.5)]), i = s.i;
    const a = -hw + hsh(i * 1.3) * hw * 0.8, b = a + hw * (0.6 + hsh(i * 2.7) * 0.9), c = hw - hsh(i * 3.9) * hw * 0.9, d = c - hw * (0.5 + hsh(i * 4.4) * 0.6);
    quad(g, x1, y1, w1, x2, y2, w2, 0.22, 0.34, a, Math.min(b, hw), P[0]);
    quad(g, x1, y1, w1, x2, y2, w2, 0.62, 0.7, Math.max(d, -hw), c, P[1]);
    if (hsh(i * 7.1) < 0.3 && dy > 4) { const u = (hsh(i * 5.5) - 0.5) * hw * 1.4, xx = lerp(x1, x2, 0.5) + u * lerp(w1, w2, 0.5), yy = lerp(y1, y2, 0.5); g.fillStyle = P[2]; g.beginPath(); g.ellipse(xx, yy, w1 * 0.035, dy * 0.16, 0, 0, Math.PI * 2); g.fill(); }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "trunk" || z === "top") {   // the spiral: the trunk's foot inside, a plank road, and outside NOTHING but air
      if (w2 > 0.5 && (LIMB.n === 0 || x2 - w2 * 1.2 > LIMB.cx)) { LIMB.cx = x2 - w2 * 1.2; LIMB.cy = y2; LIMB.cw = w2; LIMB.n++; }   // where the road ahead bends out of sight round the trunk (the great trunk's far edge is just past it)
      // (art round 2: the treetops far below show through, js sky; just off the forest floor it's still ground)
      if (s.alt < 0.03) { g.fillStyle = FLOOR[k5]; g.fillRect(0, y2, W, y1 - y2); }
      else poly(g, -20, y1, x1 - w1 * 1.2, y1, x2 - w2 * 1.2, y2, -20, y2, "#7a4e30");
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.05, 2.4, "#8a5a38");
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.05, 1.3, i % 6 < 3 ? MOSS : MOSSD);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.07, BEAMC);
      pair(g, x1, y1, w1, x2, y2, w2, 1.07, 1.07 + o, O);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.07 + o, 1.1 + o, "#6e4628");   // the deck's edge, and below it the drop
      const top = z === "top";
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, (top ? PLANKT : PLANK)[i % 2]);
      plankTex(g, s, x1, y1, w1, x2, y2, w2, 1, (top ? PLANKT : PLANK)[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), top ? "#c9955c" : "#b98455");
      if (top) { pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.95, "#f6c75a"); return; }   // the lookout: gold trim, no lane marks
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      return;
    }
    if (z === "gap") return;   // nothing there but air (you hop it): the treetops far below show through
    if (z === "slope" || z === "drop") {   // the giant mossy root down to the floor: bark with moss, the floor far below
      g.fillStyle = FLOOR[k5]; g.fillRect(0, y2, W, y1 - y2);
      pair(g, x1, y1, w1, x2, y2, w2, 1.05, 1.55, i % 4 < 2 ? BSIDE : "#966240");
      pair(g, x1, y1, w1, x2, y2, w2, 1.55, 1.55 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 1.12, i % 6 < 3 ? MOSS : MOSSD);
      poly(g, x1 - w1 * 0.9, y1, x1 + w1 * 0.9, y1, x2 + w2 * 0.9, y2, x2 - w2 * 0.9, y2, BTOP[Math.floor(i / 4) % 2]);
      barkTex(g, s, x1, y1, w1, x2, y2, w2, 0.9, BTOP[Math.floor(i / 4) % 2]);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.3, 0.34, "rgba(255,240,210,.35)");
      return;
    }
    if (z === "branch") {   // the top of a great branch: bark with moss along its edges, air either side
      pair(g, x1, y1, w1, x2, y2, w2, 1.05, 1.38, BSIDE);
      pair(g, x1, y1, w1, x2, y2, w2, 1.38, 1.38 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 0.92, 1.1, MOSS);
      poly(g, x1 - w1 * 0.92, y1, x1 + w1 * 0.92, y1, x2 + w2 * 0.92, y2, x2 - w2 * 0.92, y2, BTOP[Math.floor(i / 4) % 2]);
      barkTex(g, s, x1, y1, w1, x2, y2, w2, 0.92, BTOP[Math.floor(i / 4) % 2]);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.3, 0.34, "rgba(255,240,210,.35)");
      return;
    }
    if (z === "bridge") {   // a rope bridge: planks with gaps between, treetops far below
      pair(g, x1, y1, w1, x2, y2, w2, 0.98, 1.06, "#e7c48a");
      pair(g, x1, y1, w1, x2, y2, w2, 1.06, 1.06 + o, O);
      if (i % 3 !== 2) { poly(g, x1 - w1 * 0.98, y1, x1 + w1 * 0.98, y1, x2 + w2 * 0.98, y2, x2 - w2 * 0.98, y2, PLANK[i % 2]); plankTex(g, s, x1, y1, w1, x2, y2, w2, 0.98, PLANK[i % 2]); }
      else poly(g, x1 - w1 * 0.98, y1, x1 + w1 * 0.98, y1, x2 + w2 * 0.98, y2, x2 - w2 * 0.98, y2, "#a87a4e");
      return;
    }
    // the forest floor (and the gate, the mossy root slope)
    const slope = z === "slope" || z === "drop";
    g.fillStyle = (slope ? SLOPE : FLOOR)[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (slope) { pair(g, x1, y1, w1, x2, y2, w2, 1.16, 1.75, BARK); pair(g, x1, y1, w1, x2, y2, w2, 1.75, 1.75 + o, O); }
    else { floorTex(g, s, x1, y1, w1, x2, y2, w2, W); if (i % 7 < 2) pair(g, x1, y1, w1, x2, y2, w2, 1.6, 2.3, "rgba(255,250,210,.18)"); }   // dappled light on the ground
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.17, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, "#9a6e50");
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    roadTex(g, s, x1, y1, w1, x2, y2, w2, ROAD[Math.floor(i / 3) % 2]);
    if (i % 9 < 3) poly(g, x1 - w1 * 0.4, y1, x1 + w1 * 0.1, y1, x2 + w2 * 0.1, y2, x2 - w2 * 0.4, y2, "rgba(255,250,215,.2)");   // a dapple of sunlight
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  let PUFF = null;
  // live lantern glows on a baked picture (GLOWS: image px), twinkling softly
  function glows(g, list, sx, sy, ww, iw, ih, clip, t, ph) {
    const hh = ww * ih / iw;
    for (let n = 0; n < list.length; n++) {
      const [lx, ly, r] = list[n], x = sx - ww / 2 + lx / iw * ww, y = sy - hh + ly / ih * hh;
      if (clip != null && y > clip) continue;
      const q = 0.8 + 0.2 * Math.sin(t * 2.6 + n * 1.9 + ph), rad = 95 * r * q / iw * ww;
      if (rad < 1.5) continue;
      g.globalAlpha *= 0.85; g.drawImage(LGLOW, x - rad, y - rad, rad * 2, rad * 2); g.globalAlpha /= 0.85;
    }
  }
  // the big pieces you drive under fade out smoothly just before they'd sweep past the camera (no popping)
  const FADE = { vines0: 1, vines1: 1, rootgate: 1, crowngate: 1, tbranch0: 1, tbranch1: 1 };
  const UP_H = 0.42, TURN = 0.95;   // the next turn of the spiral, overhead on the bark (in bark-panel widths up)
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FADE[k]) {
      const Wv = g.canvas.width / DPR, f = clamp((Wv * 3.2 - ww) / (Wv * 1.4), 0, 1);
      if (f <= 0.01) return true;
      g.globalAlpha = f;
      const m = k[0] === "v" ? SP[k + "_" + mod(Math.floor(t * 2.5 + sp.ph), 3)] : SP[k];
      draw(m, sx, sy, ww, clip);
      if (GLOWS[k]) glows(g, GL(k), sx, sy, ww, m[0].width, m[0].height, clip, t, sp.ph || 0);
      g.globalAlpha = 1;
      return true;
    }
    if (k === "jlant") {   // a bamboo lantern post, its paper lantern swinging a little on the crook, glowing
      draw(SP.jlant, sx, sy, ww, clip);
      const u = ww / 200, hx = sx - ww / 2 + JLANT.x * u, hy = sy - 540 * u + (JLANT.y + 20) * u;
      if (ww < 3 || (clip != null && hy + 60 * u > clip)) return true;
      const lw = 120 * u, a = Math.sin(t * 1.6 + (sp.ph || 0)) * 0.14;
      g.save(); g.translate(hx, hy); g.rotate(a); g.drawImage(LANTI[(sp.c || 0) % 4], -lw / 2, -lw * 4 / 60, lw, lw * 80 / 60); g.restore();
      const q = 0.8 + 0.2 * Math.sin(t * 2.6 + (sp.ph || 0)), rad = lw * 1.25 * q, lx = hx - Math.sin(a) * lw * 0.66, ly = hy + Math.cos(a) * lw * 0.66;
      g.globalAlpha *= 0.8; g.drawImage(LGLOW, lx - rad, ly - rad, rad * 2, rad * 2); g.globalAlpha /= 0.8;
      return true;
    }
    if (k === "lpost") { draw(SP.lpost, sx, sy, ww, clip); glows(g, GL("lpost"), sx, sy, ww, 160, 420 + PADS.lpost[1], clip, t, sp.ph || 0); return true; }
    if (k === "jfalls") {
      draw(SP["jfalls_" + mod(Math.floor(t * 9 + sp.ph), 3)], sx, sy, ww, clip);
      const h = ww * 760 / 560, u = ww / 560;
      if (sy - 120 * u < clip && ww > 20) for (let i = 0; i < 4; i++) {
        const a = mod(t * 0.8 + i * 0.25 + sp.ph, 1), r = (40 + a * 90) * u;
        g.globalAlpha = 0.7 * (1 - a); g.drawImage(PUFF, sx + (i - 1.5) * 70 * u - r, sy - h * 0.12 - a * 120 * u - r, r * 2, r * 1.75);
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "shelf") { if (sy - ww * 2.4 < clip) draw(SP.shelf, sx, sy - ww * 1.3, ww, clip == null ? null : clip); return true; }   // up on the bark
    if (k.length === 5 && k.startsWith("bark")) {
      if (ww < 3) return true;
      const by = sy + ww * 0.02, top = by - ww * 1600 / 600;
      draw(SP[k], sx, by, ww, clip);
      if (top > 0 && (ww > 40 || LIMB.a < 0.9)) { const c = SP["barkcol" + k[4]], im = A.pick(c, ww * DPR); g.drawImage(im, sx - ww / 2, -2, ww, top + 3); }   // and on up, out of sight
      if (GLOWS[k]) glows(g, GLOWS[k], sx, by, ww, 600, 1600, clip, t, sp.ph);
      if (sp.up) for (let n = 0; n < 4; n++) {   // the turns of the spiral above you, one over another, up and up
        if (sp.climb > 0.84 - n * 0.16) break;
        const uy = by - ww * (UP_H + n * TURN); if (uy < -ww * 0.1) break;
        draw(SP.uproad, sx, uy, ww, clip); glows(g, GLOWS.uproad, sx, uy, ww, 600, 300, clip, t, sp.ph + n);
      }
      if (ww < 260) {   // the trunk rounding away from you into shade, further round the bend (its far edge darkest)
        g.fillStyle = "#3e2414"; g.globalAlpha = 0.34 * clamp((260 - ww) / 230, 0, 1) ** 1.4;
        g.fillRect(sx - ww / 2, -2, ww, Math.min(by, clip == null ? by : clip) + 2); g.globalAlpha = 1; }
      return true;
    }
    if (k === "canopy0" || k === "canopy1") {
      if (sp.sunk) { const c2 = clip == null ? sy : Math.min(clip, sy); draw(SP[k], sx, sy + ww * 0.34, ww, c2); return true; }   // a neighbour's treetop, just peeking up beside the branch
      draw(SP[k], sx, sy + ww * 0.18, ww, clip); return true; }   // sunk a little, so they read as treetops
    return false;
  }
  // a beetle on the road (a walker), or one flying up off it
  function obstacle(g, o, sx, sy, s, clip, DPR, SP) {
    if (o.kind !== "beetle" || o.flew) return;
    const m = beetleArt(o.art); if (!m) return;
    const w = 640 * s * o.size; if (w < 2) return;
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, vk = s * (chh - Math.round(chh * 0.42)) / (cw / 2);   // world -> px, up
    const flyH = o.fly > 0 ? Math.pow(o.fly, 1.6) * 2600 * vk : 0;
    const bon = o.bonk > 0 ? Math.sin((1 - o.bonk) * Math.PI) * w * 0.35 : 0;
    if (sy - flyH - bon - w * 0.4 > clip + 2) return;
    if (sy <= clip + 2) { ell(g, sx, sy - w * 0.02, w * 0.42 * (flyH ? Math.max(0.3, 1 - o.fly) : 1), w * 0.07, 0, 0); g.fillStyle = "rgba(40,60,40,.18)"; g.fill(); }
    const walking = o.wait <= 0 && o.fly <= 0;
    const wob = walking ? Math.sin(o.ph) * 0.07 : 0, hop = walking ? Math.abs(Math.sin(o.ph)) * w * 0.03 : 0;
    if (o.fly > 0) drawBeetle(g, m, sx, sy - flyH - w * 0.35, w * (1 + o.fly * 0.3), o.dir * 0.4 - o.dir * o.fly * 0.4, 0.75 + o.fly * 0.2, now * 40, 0);
    else drawBeetle(g, m, sx, sy - w * 0.26 - hop - bon, w, o.dir * Math.PI / 2, 0.68 * (o.bonk > 0 ? 1 - o.bonk * 0.2 : 1), 0, wob);
  }

  // ---------- atmosphere over the view ----------
  let fxSeed = 13; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const leaves = [], flies = [], motes = [], flutters = [];
  let last = 0, nextFlutter = 6, hello = null, helloLap = -1;
  // a beetle that took off from the road ahead (js/track-jungle.js) flutters across in front of you
  function flutter(art, dir) { if (flutters.length < 2) flutters.push({ art, dir: dir || (rand() < 0.5 ? 1 : -1), t: 0, life: 1.3 + rand() * 0.4, y0: 0.18 + rand() * 0.3, arc: 0.1 + rand() * 0.12, s: 0.17 + rand() * 0.06, ph: rand() * 6 }); }
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, hz = o.horizon;
    const R = window.__racer, me = R && R.player && R.player(), floor = zone === "floor" || zone === "gate" || zone === "slope";
    if (o.live) {
      const climbing = zone === "trunk", rise = climbing ? o.speed * H * 0.22 : 0;   // up the spiral: the air drifts DOWN past you as you climb
      // drifting leaves, blown sideways in the bends
      const wantL = 9;
      while (leaves.length < wantL) leaves.push({ x: rand() * W, y: -rand() * H, vy: 26 + rand() * 30, rot: rand() * 6, vr: (rand() - 0.5) * 2.5, ph: rand() * 6, s: H * (0.026 + rand() * 0.016), img: LEAFP[leaves.length % LEAFP.length] });
      for (const p of leaves) { p.ph += dt * 1.6; p.rot += p.vr * dt; p.x += (Math.sin(p.ph) * (climbing ? 90 : 30) - o.curve * o.speed * 90) * dt; p.y += rise * 0.5 * dt; p.y += p.vy * dt * (1 + o.speed * 0.6); if (p.y > H + 20 || p.x < -40 || p.x > W + 40) { p.y = -20; p.x = rand() * W * 1.2 - W * 0.1; } }
      // fireflies (beetles!) twinkling about, mostly down on the shady floor; pollen motes floating up
      const wantF = floor ? 14 : climbing ? 12 : 6;
      while (flies.length < wantF) flies.push({ x: rand() * W, y: hz * 0.3 + rand() * (H - hz * 0.3), ph: rand() * 6, sp: 0.5 + rand() * 0.8, s: H * (0.016 + rand() * 0.01), vx: (rand() - 0.5) * 30 });
      if (flies.length > wantF) flies.length = wantF;
      for (const p of flies) { p.ph += dt * p.sp; p.x += (p.vx + Math.cos(p.ph * 1.3) * 22 - o.curve * o.speed * 70) * dt; p.y += (Math.sin(p.ph) * 18 + rise * (0.6 + p.sp * 0.5)) * dt; if (p.x < -20) p.x += W + 40; if (p.x > W + 20) p.x -= W + 40; if (p.y > H + 20) { p.y = -10; p.x = rand() * W; } }
      while (motes.length < 16) motes.push({ x: rand() * W, y: rand() * H, vy: -(6 + rand() * 12), ph: rand() * 6, s: H * (0.005 + rand() * 0.005) });
      for (const p of motes) { p.ph += dt; p.x += (Math.sin(p.ph) * 8 - o.curve * o.speed * 60) * dt; p.y += (p.vy + rise * 1.3) * dt; if (p.y < -10 || p.x < -10 || p.x > W + 10) { p.y = H + 5; p.x = rand() * W; } else if (p.y > H + 10) { p.y = -5; p.x = rand() * W; } }
      // now and then a beetle flutters by on its own (on the floor and round the tree)
      if (zone !== "drop") { nextFlutter -= dt; if (nextFlutter <= 0) { nextFlutter = 7 + rand() * 6; flutter(Math.floor(rand() * 99)); } }
      for (let i = flutters.length - 1; i >= 0; i--) { flutters[i].t += dt; if (flutters[i].t > flutters[i].life) flutters.splice(i, 1); }
      // once a lap, one zooms right up to say hello (a cute little jump-scare), on the home straight
      if (me && TR) {
        const lap = Math.floor(me.d / TR.LEN), si = Math.floor(mod(me.z, TR.LEN) / TR.SEG), at = TR.stretch;
        if (!hello && lap !== helloLap && si >= at.floor2 + 135 && si < at.floor2 + 150 && o.speed > 0.3) { helloLap = lap; hello = { t: 0, art: Math.floor(rand() * 99), sd: rand() < 0.5 ? -1 : 1 }; if (window.SND && SND.beetle) SND.beetle(); }
      }
      if (hello) { hello.t += dt; if (hello.t > 1.5) hello = null; }
    }
    // light shafts slanting down through the canopy, gently swaying (fewer up high, where it's all bright)
    const shaftA = 0.22 * (1 - alt * 0.7);
    if (SHAFT && shaftA > 0.02) {
      for (let i = 0; i < 3; i++) { const x = mod(i * W * 0.38 + W * 0.12 - (o.skyX || 0) * 0.02 + Math.sin(now * 0.2 + i * 2) * W * 0.03, W * 1.2) - W * 0.1;
        g.globalAlpha = shaftA * (0.7 + 0.3 * Math.sin(now * 0.5 + i)); g.drawImage(SHAFT, x - W * 0.08, -H * 0.05, W * 0.24, H * 0.95); }
      g.globalAlpha = 1;
    }
    for (const p of motes) { g.globalAlpha = 0.6; g.drawImage(MOTE, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    for (const p of flies) {   // a firefly: a soft glow that twinkles on and off, a tiny dark body in it
      const tw = 0.35 + 0.65 * Math.max(0, Math.sin(p.ph * 3)), r = p.s * (1.8 + tw * 1.6);
      g.globalAlpha = 0.25 + tw * 0.75; g.drawImage(GLOWF, p.x - r, p.y - r, r * 2, r * 2);
      g.globalAlpha = 0.85; g.fillStyle = "#5b4b4f"; g.beginPath(); g.arc(p.x - p.s * 0.3, p.y - p.s * 0.25, p.s * 0.2, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    }
    g.globalAlpha = 1;
    for (const p of leaves) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); g.restore(); }
    // the fluttering beetles: across the top two-thirds of the view in a little arc, never in the way for long
    for (const f of flutters) {
      const m = beetleArt(f.art); if (!m) continue;
      const q = f.t / f.life, e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
      const x = f.dir > 0 ? lerp(-W * 0.15, W * 1.15, e) : lerp(W * 1.15, -W * 0.15, e), y = H * (f.y0 - Math.sin(q * Math.PI) * f.arc) + Math.sin(f.t * 9 + f.ph) * H * 0.012;
      const w = H * f.s * (0.9 + Math.sin(q * Math.PI) * 0.25);
      drawBeetle(g, m, x, y, w, f.dir * 1.25 + Math.sin(f.t * 5) * 0.12, 0.95, f.t * 55, 0);
    }
    if (hello) {   // "Boo!": it zooms up from below, wiggles happily right in front of you, then zips away up
      const m = beetleArt(hello.art), t = hello.t;
      if (m) {
        const inn = clamp(t / 0.35, 0, 1), out = clamp((t - 1.05) / 0.45, 0, 1), e = 1 - Math.pow(1 - inn, 3);
        const w = H * (0.08 + 0.42 * e) * (1 - out * 0.4);
        const x = W * (0.5 + hello.sd * (0.12 * (1 - e) + out * 0.5)) + Math.sin(t * 14) * w * 0.04, y = H * (0.95 - 0.55 * e - out * 0.75);
        drawBeetle(g, m, x, y, w, Math.sin(t * 7) * 0.18 + hello.sd * out * 0.6, 1, t * 60, 0);
        if (t > 0.3 && t < 1.15) {   // a little "Boo!" bubble
          const a = clamp((t - 0.3) / 0.1, 0, 1) * clamp((1.15 - t) / 0.12, 0, 1), fz = H * 0.075 * (0.8 + 0.2 * Math.sin(Math.min(1, (t - 0.3) / 0.2) * Math.PI / 2));
          g.globalAlpha = a; g.font = `600 ${fz}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
          g.lineWidth = fz * 0.24; g.strokeStyle = O; const bx = x + hello.sd * w * 0.55, by = y - w * 0.58; g.strokeText("Boo!", bx, by); g.fillStyle = "#ffc2d1"; g.fillText("Boo!", bx, by); g.globalAlpha = 1;
        }
      }
    }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#c7ecb0"); gr.addColorStop(1, "#e6f6d6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#86c98e"; g.fillRect(0, h * 0.42, w, h * 0.1);
      g.fillStyle = "#6fb85a"; g.fillRect(0, h * 0.5, w, h * 0.5);
      // the great tree with the wooden road wound round it
      const tx = w * 0.56, tw = w * 0.16;
      g.fillStyle = BARK; g.fillRect(tx - tw / 2, h * 0.08, tw, h * 0.6); g.strokeStyle = O; g.lineWidth = 1.6; g.strokeRect(tx - tw / 2, h * 0.08, tw, h * 0.6);
      for (let k = 0; k < 4; k++) { const y = h * (0.62 - k * 0.14); g.beginPath(); g.moveTo(tx - tw * 0.7, y + h * 0.05); g.quadraticCurveTo(tx, y - h * 0.03, tx + tw * 0.7, y - h * 0.02); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 3; g.stroke(); }
      for (const [x, y, r] of [[tx, h * 0.08, w * 0.14], [tx - w * 0.14, h * 0.14, w * 0.09], [tx + w * 0.14, h * 0.14, w * 0.09]]) { circ(g, x, y, r); g.fillStyle = LEAF; g.fill(); g.strokeStyle = O; g.lineWidth = 1.6; g.stroke(); }
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.47, h * 0.62); g.lineTo(w * 0.6, h * 0.62); g.lineTo(w * 0.95, h); g.lineTo(w * 0.15, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.49, h * 0.62); g.lineTo(w * 0.585, h * 0.62); g.lineTo(w * 0.9, h); g.lineTo(w * 0.2, h); g.fill();
      if (SP.leaf0) { const p = SP.leaf0[0], pw = w * 0.26; g.drawImage(p, -w * 0.02, h * 1.02 - pw * p.height / p.width, pw, pw * p.height / p.width); }
      if (SP.fern) { const p = SP.fern[0], pw = w * 0.2; g.drawImage(p, w * 0.8, h * 1.0 - pw * p.height / p.width, pw, pw * p.height / p.width); }
      const m = beetleArt(1); if (m) { g.save(); g.translate(w * 0.24, h * 0.3); g.rotate(-0.5); g.drawImage(WINGS, 0, -w * 0.06, w * 0.08, w * 0.08); g.drawImage(WINGS, -w * 0.08, -w * 0.06, w * 0.08, w * 0.08); g.drawImage(A.pick(m, w * 0.2), -w * 0.06, -w * 0.06, w * 0.12, w * 0.12); g.restore(); }
    }, 2);
  }

  function setTrack(T) { TR = T && T.theme === "jungle" ? T : null; alt = 0; zone = "floor"; flutters.length = 0; hello = null; helloLap = -1; nextFlutter = 6; }
  function bakeAll(SP, WORLD_W) {
    SPR = SP; SP.greattree = A.mips(greatTree());
    const M = A.mips;
    for (let v = 0; v < 3; v++) { SP["leaf" + v] = M(bigLeaf(v)); SP["jtree" + v] = M(jungleTree(v)); SP["jfalls_" + v] = M(falls(v)); }
    for (let v = 0; v < 5; v++) { SP["bark" + v] = M(barkPanel(v)); SP["barkcol" + v] = M(barkCol(v)); }
    SP.uproad = M(upRoad()); SP.tbranch0 = M(treeBranch(0)); SP.tbranch1 = M(treeBranch(1)); SP.crowngate = M(crownGate()); SP.lpost = M(lampPost()); SP.hsign0 = M(heightSign(0)); SP.hsign1 = M(heightSign(1));
    for (let k = 0; k < 2; k++) { SP["canopy" + k] = M(canopy(k)); for (let f = 0; f < 3; f++) SP["vines" + k + "_" + f] = M(vines(k, f)); }
    SP.fern = M(fern()); SP.mush0 = M(mushrooms(0)); SP.mush1 = M(mushrooms(1)); SP.glowmush = M(glowMush()); SP.gflower = M(glowFlower()); SP.root = M(rootArt());
    SP.shelf = M(shelf()); SP.jrail = M(jrail()); SP.rope = M(rope()); SP.twig = M(twig());
    SP.rootramp = M(rootRamp()); SP.rootgate = M(rootGate()); SP.jsign = M(jsign()); SP.jumpsign = M(jumpSign());
    SP.jlog = M(jlog()); SP.jstump = M(jstump()); SP.jlant = M(jlant());
    LANTI = LAMPC.map((c) => A.bake(60, 80, (g) => lantern(g, 30, 44, 1, c), 3));
    Object.assign(WORLD_W, { leaf0: 1150, leaf1: 1150, leaf2: 1100, jtree0: 1900, jtree1: 2000, jtree2: 1800, bark0: 2400, bark1: 2400, bark2: 2400, bark3: 2400, bark4: 2400, tbranch0: 3800, tbranch1: 3800, crowngate: 4400, lpost: 420, hsign0: 1500, hsign1: 1500,
      jfalls: 2600, canopy0: 2800, canopy1: 2800, vines0: 3300, vines1: 3300, fern: 640, mush0: 420, mush1: 420, glowmush: 440, gflower: 400, root: 1100,
      shelf: 520, jrail: 1150, rope: 1150, twig: 560, rootramp: 3000, rootgate: 4200, jsign: 950, jumpsign: 560, jlog: 1500, jstump: 760, jlant: 560 });
    for (const k in PADS) { const [pl, , w] = PADS[k]; if (pl && WORLD_W[k]) WORLD_W[k] *= (w + 2 * pl) / w; }   // side margins: same size art
    STANDIN = standIn();
    WINGS = A.bake(100, 100, (g) => { g.beginPath(); g.moveTo(10, 90); g.bezierCurveTo(0, 40, 40, 4, 80, 10); g.bezierCurveTo(100, 30, 70, 80, 10, 90); g.closePath(); g.fillStyle = "rgba(238,243,255,.9)"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(14, 84); g.quadraticCurveTo(40, 40, 74, 18); g.strokeStyle = "rgba(160,170,210,.6)"; g.lineWidth = 3; g.stroke(); });
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOWF = radial(64, [[0, "rgba(255,255,200,1)"], [0.25, "rgba(230,255,140,.85)"], [0.6, "rgba(200,255,120,.25)"], [1, "rgba(200,255,120,0)"]]);
    LGLOW = radial(96, [[0, "rgba(255,246,200,.95)"], [0.3, "rgba(255,226,140,.55)"], [0.65, "rgba(255,214,120,.18)"], [1, "rgba(255,214,120,0)"]]);
    MOTE = radial(24, [[0, "rgba(255,252,220,.95)"], [0.5, "rgba(255,248,200,.5)"], [1, "rgba(255,248,200,0)"]]);
    SHAFT = A.bake(120, 400, (g) => { const gr = g.createLinearGradient(0, 0, 120, 0); gr.addColorStop(0, "rgba(255,250,210,0)"); gr.addColorStop(0.5, "rgba(255,250,210,.9)"); gr.addColorStop(1, "rgba(255,250,210,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(40, 0); g.lineTo(80, 0); g.lineTo(120, 400); g.lineTo(0, 400); g.closePath(); g.fill(); }, 1);
    LEAFP = [LEAF, LEAFL, LEAFY].map((c) => A.bake(40, 40, (g) => leafShape(g, 4, 20, 32, 11, 0, c, 0)));
    PUFF = A.puff();
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, flutter, beetles: () => BEETLES.length, calm() { flutters.length = 0; hello = null; } };
})();
