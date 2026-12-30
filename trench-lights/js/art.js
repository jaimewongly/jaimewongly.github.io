/* Trench Lights: every drawing, in flat fills with the house brown outline. The light is drawn as flat see-through
 * rings (halos), never a gradient or blur. Drawings take board units; the caller sets the canvas transform.
 * Lanterns are little jellyfish bells (no tentacles): a scalloped dome, a lighter inner bell and a mark of its own
 * on every colour, so the colours still read apart without colour. */
window.TL_ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", PEARL = "#fffaf0";
  const TAU = Math.PI * 2;
  // body, inner tint, mark ink, halo
  const COL = [
    { name: "coral", body: "#ff6a3d", tint: "#ffbf9e", frill: "#ff9470", ink: "#8a2a12", halo: "255,128,80" },
    { name: "gold", body: "#ffc93d", tint: "#ffe9a3", frill: "#ffd970", ink: "#8a5a08", halo: "255,214,90" },
    { name: "green", body: "#7fd65a", tint: "#c8f0ad", frill: "#a4e384", ink: "#2c6a1a", halo: "140,230,110" },
    { name: "blue", body: "#52a6ff", tint: "#b0d7ff", frill: "#81beff", ink: "#164789", halo: "100,180,255" },
    { name: "violet", body: "#9a6cf0", tint: "#cfb8fa", frill: "#b592f5", ink: "#3c1f7a", halo: "160,120,245" },
    { name: "pearl", body: "#e8d7ad", tint: "#f8eed6", frill: "#f0e2c1", ink: "#6a5226", halo: "245,225,180" },
  ];
  const MARKS = ["heart", "star", "diamond", "moon", "triangle", "drop"];
  const ROCK = 6, BURST = 7, RAINBOW = 8;

  // ---------- small shape helpers ----------
  function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
  function fillLine(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = O; c.stroke(); } }
  function star(c, x, y, ro, ri, n = 5, rot = -Math.PI / 2) {
    const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? ri : ro; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    poly(c, p);
  }

  // ---------- the lantern bell ----------
  // the bell's outline, centred on 0,0 at radius r: a round dome with a frill of five soft scallops under its rim
  const TOPY = -0.9, RIM = 0.2, WX = 0.93, DIP = 0.8;
  function domePath(c, r, wx = WX, top = TOPY) {
    c.beginPath(); c.moveTo(-wx * r, RIM * r); c.ellipse(0, RIM * r, wx * r, (RIM - top) * r, 0, Math.PI, 0); c.closePath();
  }
  // the frill: five round lobes hanging under the rim (round, so nothing reads as teeth)
  function frillPath(c, r) {
    const n = 5, w = 1.64 * r, lr = w / n / 2 + 0.03 * r;
    c.beginPath();
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n), y = RIM * r - 0.04 * r, ry = (i === 0 || i === n - 1 ? 0.24 : 0.3) * r;
      c.moveTo(x + lr, y); c.ellipse(x, y, lr, ry, 0, 0, Math.PI); c.closePath(); }
  }
  function bellPath(c, r) {   // the whole lantern's shape (dome and frill), for clipping
    domePath(c, r);
  }
  function mark(c, kind, r, ink) {
    const s = r * 0.25, y = -0.2 * r;
    c.fillStyle = ink; c.strokeStyle = ink; c.lineJoin = "round"; c.lineCap = "round";
    if (kind === "heart") {
      c.beginPath(); c.moveTo(0, y + s * 1.05);
      c.bezierCurveTo(-s * 1.5, y - s * 0.1, -s * 0.9, y - s * 1.25, 0, y - s * 0.45);
      c.bezierCurveTo(s * 0.9, y - s * 1.25, s * 1.5, y - s * 0.1, 0, y + s * 1.05); c.fill();
    } else if (kind === "star") { star(c, 0, y + s * 0.1, s * 1.25, s * 0.55); c.fill(); }
    else if (kind === "diamond") { poly(c, [[0, y - s * 1.2], [s * 0.85, y], [0, y + s * 1.2], [-s * 0.85, y]]); c.fill(); }
    else if (kind === "moon") {
      c.beginPath(); c.arc(0, y, s * 1.05, Math.PI * 0.35, Math.PI * 1.65); c.arc(s * 0.55, y - s * 0.12, s * 0.8, Math.PI * 1.45, Math.PI * 0.55, true); c.closePath(); c.fill();
    } else if (kind === "triangle") { poly(c, [[0, y - s * 1.1], [s * 1.05, y + s * 0.85], [-s * 1.05, y + s * 0.85]]); c.fill(); }
    else if (kind === "drop") { c.beginPath(); c.moveTo(0, y - s * 1.25); c.bezierCurveTo(s * 0.5, y - s * 0.5, s * 0.95, y, s * 0.95, y + s * 0.35); c.arc(0, y + s * 0.35, s * 0.95, 0, Math.PI); c.bezierCurveTo(-s * 0.95, y, -s * 0.5, y - s * 0.5, 0, y - s * 1.25); c.fill(); }
  }
  function lantern(c, k, r, o = {}) {
    const P = COL[k], lw = Math.max(1.2, r * 0.1);
    c.save(); c.translate(0, 0.2 * r);   // the bell sits centred in its cell, so what you see is what a shot hits
    // the frill first (behind the dome's rim), then the dome, then the lit inner bell
    frillPath(c, r); fillLine(c, P.frill, lw * 0.8);
    domePath(c, r); fillLine(c, P.body, lw);
    domePath(c, r, 0.6, -0.58); c.fillStyle = P.tint; c.fill();
    if (!o.noMark) mark(c, MARKS[k], r, P.ink);
    // the shine: one cream crescent high on the dome
    ell(c, -0.5 * r, -0.42 * r, 0.2 * r, 0.1 * r, -0.85); c.fillStyle = PEARL; c.globalAlpha = 0.95; c.fill(); c.globalAlpha = 1;
    c.restore();
  }
  // the light round a lantern: flat see-through rings
  // big: the full two-ring light (the launcher, specials, lanterns being eaten); otherwise a tighter, fainter one, so a
  // full board stays crisp instead of hazy
  function halo(c, rgb, r, a = 1, big = true) {
    if (big) {
      c.fillStyle = `rgba(${rgb},${0.13 * a})`; c.beginPath(); c.arc(0, 0, r * 1.5, 0, TAU); c.fill();
      c.fillStyle = `rgba(${rgb},${0.2 * a})`; c.beginPath(); c.arc(0, 0, r * 1.22, 0, TAU); c.fill();
    } else { c.fillStyle = `rgba(${rgb},${0.17 * a})`; c.beginPath(); c.arc(0, 0, r * 1.16, 0, TAU); c.fill(); }
  }

  // the burst lantern: a round dark lantern holding a gold star of light
  function burst(c, r, t = 0) {
    const lw = Math.max(1.2, r * 0.1);
    c.beginPath(); c.arc(0, 0, r * 0.92, 0, TAU); fillLine(c, "#2d4778", lw);
    c.save(); c.rotate(t * 0.6);
    star(c, 0, 0, r * 0.8, r * 0.36, 8, 0); fillLine(c, "#ffa83a", lw * 0.7);
    c.beginPath(); c.arc(0, 0, r * 0.46, 0, TAU); c.fillStyle = "#ffd25a"; c.fill();
    c.restore();
    c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); fillLine(c, "#fff1b8", lw * 0.6);
    ell(c, -0.4 * r, -0.48 * r, 0.18 * r, 0.09 * r, -0.7); c.fillStyle = PEARL; c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1;
  }
  // the rainbow lantern: a dome in wedges of every colour, with a cream sparkle
  function rainbow(c, r) {
    const lw = Math.max(1.2, r * 0.1);
    c.save(); c.translate(0, 0.2 * r);
    frillPath(c, r); fillLine(c, "#f6e3b8", lw * 0.8);
    c.save(); domePath(c, r); c.clip();
    const ks = [0, 1, 2, 3, 4];
    ks.forEach((k, i) => { c.beginPath(); c.moveTo(0, 0.3 * r); const a0 = Math.PI + (i / ks.length) * Math.PI - 0.01, a1 = Math.PI + ((i + 1) / ks.length) * Math.PI + 0.01;
      c.lineTo(Math.cos(a0) * 2.4 * r, 0.3 * r + Math.sin(a0) * 2.4 * r); c.lineTo(Math.cos(a1) * 2.4 * r, 0.3 * r + Math.sin(a1) * 2.4 * r); c.closePath(); c.fillStyle = COL[k].body; c.fill(); });
    c.restore();
    domePath(c, r); fillLine(c, null, lw);
    star(c, 0, -0.2 * r, r * 0.4, r * 0.13, 4); fillLine(c, PEARL, lw * 0.8);
    ell(c, -0.5 * r, -0.36 * r, 0.2 * r, 0.1 * r, -0.85); c.fillStyle = PEARL; c.globalAlpha = 0.95; c.fill(); c.globalAlpha = 1;
    c.restore();
  }
  // a stone wedged in among the lanterns: it matches nothing, falls if its lanterns go, and a burst breaks it
  function rock(c, r) {
    const lw = Math.max(1.2, r * 0.1);
    poly(c, [[-0.9 * r, -0.2 * r], [-0.55 * r, -0.82 * r], [0.2 * r, -0.92 * r], [0.85 * r, -0.45 * r], [0.94 * r, 0.3 * r], [0.5 * r, 0.8 * r], [-0.35 * r, 0.9 * r], [-0.92 * r, 0.42 * r]]);
    fillLine(c, "#69708a", lw);
    poly(c, [[-0.55 * r, -0.82 * r], [0.2 * r, -0.92 * r], [0.85 * r, -0.45 * r], [0.2 * r, -0.3 * r], [-0.5 * r, -0.35 * r]]); c.fillStyle = "#8a90a8"; c.fill();
    c.beginPath(); c.moveTo(-0.2 * r, 0.1 * r); c.lineTo(0.25 * r, 0.42 * r); c.lineTo(0.15 * r, 0.75 * r); c.strokeStyle = "#4e5470"; c.lineWidth = lw * 0.7; c.lineCap = "round"; c.stroke();
    // a little barnacle and a moss patch
    [[0.55, 0.05, 0.07], [0.38, 0.5, 0.05], [-0.15, -0.55, 0.05]].forEach(([a, b, w]) => { c.beginPath(); c.arc(a * r, b * r, w * r, 0, TAU); c.fillStyle = "#b9bed0"; c.fill(); });
    ell(c, -0.5 * r, 0.5 * r, 0.24 * r, 0.12 * r, 0.4); c.fillStyle = "#5aa58e"; c.fill();
  }
  function cell(c, k, r, t = 0) {
    if (k === ROCK) rock(c, r); else if (k === BURST) burst(c, r, t); else if (k === RAINBOW) rainbow(c, r); else lantern(c, k, r);
  }
  function haloOf(k) { return k === BURST ? "255,210,90" : k === RAINBOW ? "250,240,210" : k === ROCK ? null : COL[k].halo; }

  // sprites: each lantern drawn once per size, so a full board draws fast
  const sprites = new Map();
  function sprite(k, px) {
    const key = k + ":" + px;
    let s = sprites.get(key);
    if (!s) {
      const pad = 2, n = Math.ceil(px * 2 + pad * 2), cv = document.createElement("canvas"); cv.width = cv.height = n;
      const c = cv.getContext("2d"); c.translate(n / 2, n / 2); cell(c, k, px);
      s = { cv, n }; sprites.set(key, s);
      if (sprites.size > 120) sprites.delete(sprites.keys().next().value);
    }
    return s;
  }
  // draw a lantern at board x,y with radius r (board units); scale = screen pixels per board unit
  function drawCell(c, k, x, y, r, scale, o = {}) {
    if (k === BURST || o.live) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); cell(c, k, r, o.t || 0); c.restore(); return; }
    const px = Math.max(4, Math.round(r * scale)), s = sprite(k, px), k2 = r / px;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(k2, k2); c.drawImage(s.cv, -s.n / 2, -s.n / 2); c.restore();
  }
  function drawHalo(c, k, x, y, r, a = 1, big = true) { const h = haloOf(k); if (!h) return; c.save(); c.translate(x, y); halo(c, h, r, a, big || k >= ROCK); c.restore(); }

  // ---------- the deep: water, trench walls, the ceiling, the floor ----------
  const WATER = ["#22406f", "#1e3a67", "#1b345f", "#182f57", "#152a50", "#122548"];
  // a seeded wobble, so the rocks look the same every frame
  function wob(i, s = 1) { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }

  // view = { x0, x1, y0, y1 } the board-unit rectangle the screen shows; B = { W, LINE, LY, FLOOR }
  function water(c, v) {
    const h = (v.y1 - v.y0) / WATER.length;
    WATER.forEach((col, i) => {
      c.fillStyle = col; c.beginPath();
      const y = v.y0 + i * h;
      c.moveTo(v.x0, y + (i ? 0 : -2));
      for (let x = v.x0; x <= v.x1 + 20; x += 20) c.lineTo(x, y + (i ? Math.sin(x * 0.03 + i * 2) * 5 : -2));
      c.lineTo(v.x1, v.y1); c.lineTo(v.x0, v.y1); c.closePath(); c.fill();
    });
  }
  // far rock shelves, no outline: shadows in the dark
  function farRocks(c, v, B) {
    for (let i = 0; i < 40; i++) { const x = v.x0 + wob(i, 71) * (v.x1 - v.x0), y = v.y0 + wob(i, 72) * (v.y1 - v.y0); c.fillStyle = i % 4 === 0 ? "rgba(255,214,120,0.35)" : i % 4 === 1 ? "rgba(255,150,170,0.3)" : "rgba(150,240,220,0.35)"; c.beginPath(); c.arc(x, y, 1 + wob(i, 73) * 1.2, 0, TAU); c.fill(); }
    c.fillStyle = "#132648";
    for (const side of [-1, 1]) {
      c.beginPath();
      const edge = side < 0 ? v.x0 - 10 : v.x1 + 10, inner = side < 0 ? -30 : B.W + 30;
      c.moveTo(edge, v.y0 - 10);
      for (let i = 0, y = v.y0; y < v.y1 + 40; i++, y += 46) c.lineTo(inner + side * (-10 - wob(i, side) * 70) - side * 30, y);
      c.lineTo(edge, v.y1 + 40); c.closePath(); c.fill();
    }
    // a soft far ridge low down
    c.fillStyle = "#14294b"; c.beginPath(); c.moveTo(v.x0, B.FLOOR - 30);
    for (let x = v.x0, i = 0; x <= v.x1 + 30; x += 30, i++) c.lineTo(x, B.FLOOR - 40 - wob(i, 3) * 40);
    c.lineTo(v.x1, v.y1); c.lineTo(v.x0, v.y1); c.closePath(); c.fill();
  }
  // the near trench walls the lanterns bank off: slate rock with cracks and ledges, flush with the board's edges
  function walls(c, v, B) {
    const lw = 2.4;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 0 : B.W, far = side < 0 ? v.x0 - 20 : v.x1 + 20;
      c.beginPath(); c.moveTo(x0, -60);
      // the wall face is straight where shots bounce (from the ceiling to the line), then rough below
      c.lineTo(x0, B.LINE + 6);
      for (let i = 0, y = B.LINE + 6; y < v.y1 + 30; i++, y += 22) c.lineTo(x0 + side * (wob(i, side + 5) * 16 - 4), y + 22);
      c.lineTo(far, v.y1 + 30); c.lineTo(far, -60); c.closePath();
      fillLine(c, "#3a4b73", lw);
      // ledges and cracks, kept off the very edge
      c.save(); c.clip();
      // in bands outward, so a wide screen (landscape, iPad) gets rock all the way to its edges
      const bands = Math.max(1, Math.ceil(Math.abs(far - x0) / 110));
      for (let bnd = 0; bnd < bands; bnd++) for (let i = 0; i < 9; i++) {
        const y = 10 + i * 58 + wob(i + bnd * 9, side) * 20 + (bnd % 2) * 29, w = 18 + wob(i + bnd * 9, side + 2) * 40;
        const xa = x0 + side * (4 + bnd * 110 + wob(i + bnd * 9, 9) * 10);
        c.beginPath(); c.moveTo(xa, y); c.lineTo(xa + side * w, y + 6 + wob(i, 4) * 10); c.lineTo(xa + side * (w + 30), y + 2);
        c.strokeStyle = "#2c3a5e"; c.lineWidth = 2.2; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
        if (i % 3 === 1) { ell(c, x0 + side * (16 + wob(i, 7) * 30), y + 26, 12, 6); c.fillStyle = "#475a85"; c.fill(); }
      }
      c.restore();
      // the edge line the lanterns bounce on, in a lighter slate
      c.beginPath(); c.moveTo(x0 + side * 2.5, -50); c.lineTo(x0 + side * 2.5, B.LINE); c.strokeStyle = "#5a6d98"; c.lineWidth = 2; c.stroke();
    }
  }
  // the rock ceiling the lanterns hang from: slate rock in facets, with stalactite points over the walls
  function ceiling(c, v, B) {
    const pts = [[v.x0 - 30, v.y0 - 30], [v.x0 - 30, -20]];
    for (let x = v.x0 - 30, i = 0; x <= v.x1 + 40; x += 14, i++) {
      const over = x > -6 && x < B.W + 6;
      pts.push([x, over ? -7 - wob(i, 12) * 3 : -10 + (i % 3 === 0 ? 14 + wob(i, 11) * 16 : wob(i, 12) * 6)]);
    }
    pts.push([v.x1 + 30, v.y0 - 30]);
    poly(c, pts); fillLine(c, "#2c3b62", 2.4);
    c.save(); poly(c, pts); c.clip();
    // facets: lighter slabs and dark cracks, so it reads as rock
    for (let i = 0; i < 18; i++) {
      const x = v.x0 + (i / 17) * (v.x1 - v.x0) + wob(i, 13) * 20, y = -16 - wob(i, 14) * Math.max(10, -v.y0 - 24), w = 18 + wob(i, 15) * 26;
      poly(c, [[x - w, y + 6], [x - w * 0.4, y - 9], [x + w * 0.6, y - 7], [x + w, y + 5], [x + w * 0.2, y + 10]]); c.fillStyle = "#36476f"; c.fill();
      c.beginPath(); c.moveTo(x - w * 0.4, y - 9); c.lineTo(x - w * 0.1, y + 2); c.lineTo(x + w * 0.5, y + 4); c.strokeStyle = "#233155"; c.lineWidth = 1.8; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    }
    // tiny lights living in the rock
    for (let i = 0; i < 16; i++) { const x = v.x0 + wob(i, 16) * (v.x1 - v.x0), y = v.y0 + wob(i, 17) * (-v.y0 - 14); c.fillStyle = i % 3 ? "rgba(150,240,220,0.55)" : "rgba(255,214,120,0.55)"; c.beginPath(); c.arc(x, y, 1.4 + wob(i, 18), 0, TAU); c.fill(); }
    c.restore();
  }
  // a feathery sea pen standing on the floor, with tiny lights along its plume
  function seapen(c, x, y, s, col, tip) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -30, 2, -58); c.strokeStyle = O; c.lineWidth = 6; c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
    for (let i = 0; i < 6; i++) { const yy = -22 - i * 7, w = 12 - i * 1.2; [-1, 1].forEach((d) => { ell(c, d * w * 0.55, yy, w * 0.6, 3, d * 0.5); fillLine(c, col, 1.6); }); }
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i % 2 ? 1 : -1) * (8 - i), -22 - i * 7, 1.4, 0, TAU); c.fillStyle = `rgb(${tip})`; c.fill(); }
    c.restore();
  }
  // a glass sponge: a pale vase with a lattice
  function sponge(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-14, -26, -12, -44); c.lineTo(12, -44); c.quadraticCurveTo(14, -26, 9, 0); c.closePath(); fillLine(c, "#c9d8e4", 2.2);
    ell(c, 0, -44, 12, 3.5); fillLine(c, "#8fa7bd", 2);
    c.save(); c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-14, -26, -12, -44); c.lineTo(12, -44); c.quadraticCurveTo(14, -26, 9, 0); c.closePath(); c.clip();
    c.strokeStyle = "#9db3c8"; c.lineWidth = 1.4; for (let i = -24; i < 24; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 24, -48); c.moveTo(i, 0); c.lineTo(i - 24, -48); c.stroke(); }
    c.restore(); c.restore();
  }
  // a pebble
  function pebble(c, x, y, w, col = "#4a5a82") { ell(c, x, y, w, w * 0.55); fillLine(c, col, 2); ell(c, x - w * 0.3, y - w * 0.18, w * 0.35, w * 0.14); c.fillStyle = "#5d6f99"; c.fill(); }
  // coral: a branching flat coral with little glowing tips
  function coral(c, x, y, s, col, tip, seed) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineCap = "round"; c.lineJoin = "round";
    const br = [[0, 0, -4, -30], [-4, -30, -18, -46], [-4, -30, 8, -52], [8, -52, 2, -66], [8, -52, 20, -62], [-18, -46, -24, -60], [0, -12, 16, -26], [16, -26, 24, -40]];
    c.strokeStyle = O; c.lineWidth = 9; br.forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
    c.strokeStyle = col; c.lineWidth = 5; br.forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
    const tips = [[2, -66], [20, -62], [-24, -60], [24, -40]];
    tips.forEach(([a, b]) => { c.fillStyle = `rgba(${tip},0.22)`; c.beginPath(); c.arc(a, b, 9, 0, TAU); c.fill(); });
    tips.forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 4, 0, TAU); fillLine(c, `rgb(${tip})`, 1.8); });
    c.restore();
  }
  // a hydrothermal vent chimney, with tube worms (red tips) at its foot
  function vent(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [[-22, 0], [-14, -40], [-12, -62], [-5, -78], [7, -78], [12, -60], [16, -38], [24, 0]]);
    fillLine(c, "#4a4660", 2.4);
    c.beginPath(); c.moveTo(-10, -30); c.lineTo(12, -32); c.moveTo(-13, -50); c.lineTo(11, -52); c.strokeStyle = "#3a364e"; c.lineWidth = 2; c.stroke();
    ell(c, 1, -78, 7, 3); c.fillStyle = "#ff9a58"; c.fill();
    // tube worms: white tubes with red plumes (worms are welcome in the house)
    [[-28, 0, -32], [-34, 2, -24], [28, 1, -28], [34, 2, -20]].forEach(([wx, wy, h]) => {
      c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 1, wy + h); c.strokeStyle = O; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
      c.strokeStyle = "#e8e0cc"; c.lineWidth = 4; c.stroke();
      ell(c, wx + 1, wy + h - 3, 4.5, 5); fillLine(c, "#e0574b", 1.6);
    });
    c.restore();
  }
  // a sea cucumber: a soft lumpy pink-brown roll on the silt
  function cucumber(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-30, 0); c.bezierCurveTo(-34, -18, -10, -20, 0, -16); c.bezierCurveTo(14, -22, 34, -16, 32, -2); c.closePath();
    fillLine(c, "#c97a6e", 2.2);
    [[-18, -11], [-6, -14], [7, -15], [20, -11]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 2.6, 0, TAU); c.fillStyle = "#e9a596"; c.fill(); });
    [[-28, -4], [-31, -1]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 1.6, 0, TAU); c.fillStyle = "#e9a596"; c.fill(); });
    c.restore();
  }
  // a little sea snail on a stone
  function snail(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-16, -6, -8, -6); c.lineTo(14, -6); c.quadraticCurveTo(20, -4, 18, 0); c.closePath(); fillLine(c, "#e6c3a0", 2);
    c.beginPath(); c.moveTo(-12, -6); c.lineTo(-15, -13); c.moveTo(-8, -6); c.lineTo(-8, -14); c.strokeStyle = O; c.lineWidth = 2; c.lineCap = "round"; c.stroke();
    c.beginPath(); c.arc(4, -12, 10, 0, TAU); fillLine(c, "#e8a24a", 2.2);
    c.beginPath(); c.arc(4, -12, 6, Math.PI * 0.2, Math.PI * 1.9); c.strokeStyle = O; c.lineWidth = 1.8; c.stroke();
    c.beginPath(); c.arc(5, -12, 2.4, 0, TAU); c.fillStyle = "#c9782e"; c.fill();
    c.restore();
  }
  // a sea star on a rock (no legs to count: five soft points)
  function seastar(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); star(c, 0, 0, 12, 5.5, 5, -Math.PI / 2 + 0.3); fillLine(c, "#f08a5d", 2);
    [[0, -6], [5, -1], [-5, -1]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 1.3, 0, TAU); c.fillStyle = "#ffc48f"; c.fill(); });
    c.restore();
  }
  // the silt floor under the launcher, with its critters and lights
  function floor(c, v, B) {
    c.beginPath(); c.moveTo(v.x0 - 20, v.y1 + 20); c.lineTo(v.x0 - 20, B.FLOOR + 6);
    for (let x = v.x0 - 20, i = 0; x <= v.x1 + 40; x += 18, i++) c.lineTo(x, B.FLOOR + Math.sin(x * 0.02) * 6 + wob(i, 21) * 4);
    c.lineTo(v.x1 + 20, v.y1 + 20); c.closePath();
    fillLine(c, "#2d4069", 2.4);
    c.save(); c.clip();
    for (let i = 0; i < 26; i++) { const x = v.x0 + wob(i, 22) * (v.x1 - v.x0), y = B.FLOOR + 14 + wob(i, 23) * (v.y1 - B.FLOOR); ell(c, x, y, 3 + wob(i, 24) * 4, 1.6); c.fillStyle = "#3a5080"; c.fill(); }
    c.restore();
    const mid = B.W / 2, wide = v.x1 - v.x0 > B.W + 120, F = B.FLOOR;
    // left of the launcher: coral, a sea pen and the snail; right: a sponge, the vent and the sea cucumber
    seapen(c, mid - 168, F + 12, 0.7, "#f5c867", "255,240,190");
    coral(c, mid - 140, F + 14, 0.72, "#ff8a7a", "255,170,150", 1);
    pebble(c, mid - 54, F + 22, 9); pebble(c, mid + 58, F + 20, 7);
    snail(c, mid - 64, F + 14, 0.75);
    seastar(c, mid - 104, F + 34, 0.7);
    sponge(c, mid + 82, F + 14, 0.62);
    cucumber(c, mid + 112, F + 38, 0.7);
    vent(c, mid + 150, F + 12, 0.7);
    coral(c, mid + 188, F + 30, 0.55, "#7fdcc8", "150,240,220", 2);
    seapen(c, mid - 20, F + 44, 0.5, "#ff9a7a", "255,220,200");
    coral(c, mid + 30, F + 58, 0.5, "#f5c867", "255,220,140", 3);
    if (wide) {
      coral(c, -60, F + 6, 0.9, "#7fdcc8", "150,240,220", 3);
      sponge(c, -110, F + 10, 0.8);
      vent(c, B.W + 70, F + 8, 0.9);
      cucumber(c, -140, F + 34, 0.8);
      seapen(c, -24, F + 12, 0.8, "#ff9a7a", "255,220,200");
      coral(c, B.W + 140, F + 16, 0.8, "#ff8a7a", "255,170,150", 4);
      snail(c, B.W + 30, F + 20, 0.9);
      seapen(c, B.W + 110, F + 12, 0.8, "#f5c867", "255,240,190");
    }
  }
  // glowing coral and anemones growing on the walls (wide screens show more of them)
  function wallLife(c, v, B) {
    coral(c, -2, B.LINE - 120, 0.42, "#7fdcc8", "150,240,220", 5);
    if (v.x0 < -60) { coral(c, -40, 180, 0.6, "#ff8a7a", "255,170,150", 6); seastar(c, -30, 300, 0.9); coral(c, -70, B.LINE - 10, 0.7, "#f5c867", "255,220,140", 7); }
    if (v.x1 > B.W + 60) { coral(c, B.W + 44, 260, 0.6, "#f5c867", "255,220,140", 8); snail(c, B.W + 30, 120, 0.8); coral(c, B.W + 70, B.LINE - 30, 0.7, "#7fdcc8", "150,240,220", 9); }
  }

  // the whole still scene (the game bakes it into one picture per screen size)
  function scene(c, v, B) {
    water(c, v); farRocks(c, v, B); walls(c, v, B); ceiling(c, v, B); floor(c, v, B); wallLife(c, v, B);
  }
  // the line the lanterns must stay above: a row of tiny pale lights between the walls
  function line(c, B, warn) {
    // a cord of warm amber bulbs across the trench (the aim guide is small cream dots, so the two never mix up)
    c.strokeStyle = "rgba(122,78,50,0.9)"; c.lineWidth = 1.6; c.beginPath();
    for (let x = 6; x <= B.W - 6; x += 6) { const y = B.LINE - 3 + Math.cos(((x - 6) / 36) * TAU) * -2; if (x === 6) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    for (let x = 24; x < B.W - 10; x += 36) {
      c.fillStyle = warn ? "rgba(255,120,90,0.28)" : "rgba(255,190,90,0.16)"; c.beginPath(); c.arc(x, B.LINE + 2, warn ? 9 : 7, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(x, B.LINE + 2, 3.4, 4.2, 0, 0, TAU); c.fillStyle = warn ? "#ff8a66" : "#ffb04a"; c.fill(); c.strokeStyle = O; c.lineWidth = 1.3; c.stroke();
    }
  }
  // marine snow: flecks drifting down
  function snow(c, v, t, n = 40, still = false) {
    c.fillStyle = "rgba(235,240,250,0.42)";
    for (let i = 0; i < n; i++) {
      const sp = 6 + wob(i, 31) * 10, h = v.y1 - v.y0 + 40;
      const y = v.y0 - 20 + ((wob(i, 32) * h + (still ? 0 : t * sp)) % h), x = v.x0 + wob(i, 33) * (v.x1 - v.x0) + (still ? 0 : Math.sin(t * 0.5 + i) * 6);
      c.beginPath(); c.arc(x, y, 0.9 + wob(i, 34) * 1.3, 0, TAU); c.fill();
    }
  }
  // vent shimmer: soft flat rings rising from the chimney
  function ventRings(c, B, t, still) {
    const x = B.W / 2 + 152 + 1 * 0.7, y0 = B.FLOOR + 12 - 78 * 0.7;
    for (let i = 0; i < 3; i++) {
      const p = still ? i / 3 : ((t * 0.35 + i / 3) % 1);
      c.fillStyle = `rgba(255,190,140,${0.22 * (1 - p)})`; ell(c, x + Math.sin(p * 6 + i) * 3, y0 - p * 60, 5 + p * 8, 3 + p * 4); c.fill();
    }
  }

  // ---------- the launcher ----------
  // a brass ring on a stone, its needle pointing where the lantern will go
  function launcher(c, x, y, a, glowRgb) {
    c.save(); c.translate(x, y);
    // the stone
    poly(c, [[-44, 40], [-38, 18], [-22, 8], [22, 8], [38, 18], [44, 40]]); fillLine(c, "#4a5a82", 2.4);
    c.beginPath(); c.moveTo(-26, 22); c.lineTo(-10, 20); c.moveTo(12, 26); c.lineTo(28, 24); c.strokeStyle = "#394870"; c.lineWidth = 2; c.lineCap = "round"; c.stroke();
    // the needle
    c.save(); c.rotate(a + Math.PI / 2);
    poly(c, [[-5, -30], [0, -48], [5, -30]]); fillLine(c, "#f0c45a", 2);
    c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -31); c.strokeStyle = O; c.lineWidth = 6; c.lineCap = "round"; c.stroke(); c.strokeStyle = "#f0c45a"; c.lineWidth = 3; c.stroke();
    c.restore();
    // the ring
    c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.lineWidth = 9; c.strokeStyle = O; c.stroke();
    c.lineWidth = 5; c.strokeStyle = "#e0ae4a"; c.stroke();
    c.beginPath(); c.arc(0, 0, 25, Math.PI * 1.1, Math.PI * 1.55); c.lineWidth = 2; c.strokeStyle = "#ffe08f"; c.stroke();
    [[-25, 0], [25, 0]].forEach(([a2, b]) => { c.beginPath(); c.arc(a2, b, 4, 0, TAU); fillLine(c, "#c48f34", 1.8); });
    c.restore();
  }
  // the little shell cradle for the next lantern, with the swap arrows
  function cradle(c, x, y, lit) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(-22, 4); c.quadraticCurveTo(-24, 22, 0, 24); c.quadraticCurveTo(24, 22, 22, 4); c.closePath(); fillLine(c, lit ? "#f3c9a8" : "#e6b896", 2.2);
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 3, 22); c.lineTo(i * 8.5, 6); c.strokeStyle = "#c98c6a"; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
  }
  function swapArrows(c, x, y, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
    const arc = (a0, a1) => { c.beginPath(); c.arc(0, 0, 9, a0, a1); };
    for (const [a0, a1, tip] of [[Math.PI * 1.1, Math.PI * 1.85, Math.PI * 1.85], [Math.PI * 0.1, Math.PI * 0.85, Math.PI * 0.85]]) {
      arc(a0, a1); c.strokeStyle = O; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = CREAM; c.lineWidth = 2.6; c.stroke();
      const tx = Math.cos(tip) * 9, ty = Math.sin(tip) * 9, d = tip + Math.PI / 2;
      poly(c, [[tx + Math.cos(d) * 5, ty + Math.sin(d) * 5], [tx + Math.cos(d + 2.3) * 5, ty + Math.sin(d + 2.3) * 5], [tx + Math.cos(d - 2.3) * 5, ty + Math.sin(d - 2.3) * 5]]);
      fillLine(c, CREAM, 1.6);
    }
    c.restore();
  }

  // ---------- the three fish of the trench ----------
  // Each faces right at dir 1 (dir -1 draws it facing left: drawn that way, never turned). s: size, t: time,
  // glow 0.. how bright its light is (it grows as it eats lanterns in the clear show).
  function eye(c, x, y, rx, ry, look = 0) {
    ell(c, x, y, rx, ry); fillLine(c, "#fffaf2", 1.6);
    ell(c, x + rx * 0.2 + look, y + ry * 0.1, rx * 0.62, ry * 0.66); c.fillStyle = "#2a2433"; c.fill();
    c.beginPath(); c.arc(x - rx * 0.05 + look, y - ry * 0.25, rx * 0.22, 0, TAU); c.fillStyle = "#fffaf2"; c.fill();
  }
  function glowDot(c, x, y, r, rgb, g) {
    for (let i = 3; i >= 1; i--) { c.fillStyle = `rgba(${rgb},${0.08 + 0.05 * g})`; c.beginPath(); c.arc(x, y, r * (1 + i * (0.55 + g * 0.22)), 0, TAU); c.fill(); }
  }
  // the anglerfish: a round footballfish, soft and smiling, with a lantern lure
  function angler(c, x, y, s, t, dir, glow = 0, gulp = 0) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    const lw = 2.2 / s * 1.0, sw = Math.sin(t * 3) * 0.12;
    c.lineJoin = "round"; c.lineCap = "round";
    // tail
    c.save(); c.translate(-30, 0); c.rotate(sw);
    poly(c, [[2, 0], [-16, -14], [-12, 0], [-16, 14]]); fillLine(c, "#2f5866", lw); c.restore();
    // back fin
    c.beginPath(); c.moveTo(-14, -24); c.quadraticCurveTo(-20, -36, -6, -32); c.quadraticCurveTo(0, -30, 2, -27); fillLine(c, "#2f5866", lw);
    // body
    ell(c, 0, 0, 34, 28); fillLine(c, "#3f6d7c", lw);
    c.save(); ell(c, 0, 0, 34, 28); c.clip(); ell(c, 4, 18, 30, 14); c.fillStyle = "#6c99a6"; c.fill(); c.restore();
    ell(c, 0, 0, 34, 28); fillLine(c, null, lw);
    [[-16, -10], [-6, -18], [-20, 4], [8, -20]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 2.2, 0, TAU); c.fillStyle = "#5f8f9c"; c.fill(); });
    // side fin
    c.save(); c.translate(-4, 6); c.rotate(0.5 + sw * 2); ell(c, -6, 0, 9, 5); fillLine(c, "#2f5866", lw); c.restore();
    // the mouth: a wide, slightly open grin with neat cream needle teeth (it opens wider when it gulps)
    const m = gulp;
    const q = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
    const A = [11, 5], C = [34, 2 - m * 3], UP = [23, 9 - m * 2], LO = [24, 19 + m * 10];
    const mouth = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(UP[0], UP[1], C[0], C[1]); c.quadraticCurveTo(LO[0], LO[1], A[0], A[1]); c.closePath(); };
    mouth(); c.fillStyle = "#2a3440"; c.fill();
    c.save(); mouth(); c.clip();
    const tooth = (p0, p1, p2, u, down, len) => { const [tx, ty] = q(p0, p1, p2, u); c.beginPath(); c.moveTo(tx - 1.7, ty + (down ? -1 : 1)); c.lineTo(tx, ty + (down ? len : -len)); c.lineTo(tx + 1.7, ty + (down ? -1 : 1)); c.closePath();
      c.fillStyle = "#f3e8cc"; c.fill(); c.strokeStyle = O; c.lineWidth = lw * 0.45; c.stroke(); };
    [0.16, 0.34, 0.52, 0.7, 0.86].forEach((u, i) => tooth(A, UP, C, u, true, 4.2 + (i % 2) * 1.3));
    [0.24, 0.44, 0.62, 0.8].forEach((u, i) => tooth(C, LO, A, u, false, 3.8 + (i % 2) * 1.2));
    c.restore();
    mouth(); c.strokeStyle = O; c.lineWidth = lw * 1.1; c.stroke();
    c.beginPath(); c.arc(9, -1, 3, 0, TAU); c.fillStyle = "rgba(255,176,192,0.55)"; c.fill();
    eye(c, 16, -8, 6, 7.5, 0.8);
    // the lure: a stalk from the forehead with the light at its tip
    const lx = 40 + Math.sin(t * 1.4) * 2, ly = -40 + Math.cos(t * 1.7) * 2;
    c.beginPath(); c.moveTo(8, -26); c.quadraticCurveTo(24, -54, lx, ly); c.strokeStyle = O; c.lineWidth = lw * 2.4; c.stroke();
    c.strokeStyle = "#2f5866"; c.lineWidth = lw * 1.1; c.stroke();
    glowDot(c, lx, ly, 5, "255,214,110", glow);
    c.beginPath(); c.arc(lx, ly, 5 + glow * 0.6, 0, TAU); fillLine(c, "#ffd66b", lw);
    c.beginPath(); c.arc(lx - 1.5, ly - 1.8, 1.6, 0, TAU); c.fillStyle = PEARL; c.fill();
    c.restore();
  }
  // the coelacanth: a chunky old blue fish with cream speckles and lobed fins on little stalks
  function coelacanth(c, x, y, s, t, dir, glow = 0, gulp = 0) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    const lw = 2.2 / s, sw = Math.sin(t * 2.2) * 0.1, B = "#4a6fa6", F = "#3a5b8e";
    c.lineJoin = "round"; c.lineCap = "round";
    // lobed fin on a stalk
    const lobe = (fx, fy, ang, len) => { c.save(); c.translate(fx, fy); c.rotate(ang);
      // one fleshy paddle: a narrow stalk swelling into a rounded lobe
      c.beginPath(); c.moveTo(0, -3.5); c.bezierCurveTo(len * 0.4, -3.5, len * 0.6, -8, len * 0.95, -6); c.quadraticCurveTo(len * 1.3, 0, len * 0.95, 6);
      c.bezierCurveTo(len * 0.6, 8, len * 0.4, 3.5, 0, 3.5); c.closePath(); fillLine(c, F, lw);
      ell(c, len * 0.8, 0, len * 0.2, 2.6); c.fillStyle = B; c.fill(); c.restore(); };
    // the three-lobed tail with its little middle tuft
    c.save(); c.translate(-44, 0); c.rotate(sw);
    poly(c, [[4, -4], [-16, -20], [-12, -2]]); fillLine(c, F, lw);
    poly(c, [[4, 4], [-16, 20], [-12, 2]]); fillLine(c, F, lw);
    c.beginPath(); c.moveTo(-6, -3); c.lineTo(-18, -3); c.quadraticCurveTo(-24, 0, -18, 3); c.lineTo(-6, 3); c.closePath(); fillLine(c, B, lw);
    c.restore();
    lobe(-22, -14, -2.3 + sw, 16);   // second dorsal
    lobe(-22, 14, 2.3 - sw, 16);     // anal fin
    lobe(4, 15, 2.0 - sw * 2, 15);   // pelvic
    // first dorsal fan
    c.beginPath(); c.moveTo(-4, -18); c.lineTo(-10, -32); c.quadraticCurveTo(0, -34, 8, -19); fillLine(c, F, lw);
    // body
    c.beginPath(); c.moveTo(42, -2); c.bezierCurveTo(40, -18, 18, -22, -6, -20); c.bezierCurveTo(-30, -18, -44, -8, -46, 0);
    c.bezierCurveTo(-44, 8, -30, 18, -6, 20); c.bezierCurveTo(18, 22, 40, 14, 42, -2); c.closePath(); fillLine(c, B, lw);
    // cream speckles (brighter as it glows)
    const sp = [[-30, -6], [-24, 6], [-16, -12], [-12, 2], [-6, 12], [-2, -8], [6, 4], [10, -14], [16, 10], [-36, 2], [22, -6], [-20, -2]];
    sp.forEach(([a, b], i) => { if (glow > 0.2) { c.fillStyle = `rgba(255,240,200,${Math.min(0.2, 0.05 * glow)})`; c.beginPath(); c.arc(a, b, 3 + glow * 0.6, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(a, b, 1.8 + (i % 3) * 0.5 + (glow > 2 ? 0.5 : 0), 0, TAU); c.fillStyle = glow > 1.2 ? "#ffe9a3" : "#efe6cc"; c.fill(); });
    // gill line and the pectoral lobe
    c.beginPath(); c.moveTo(20, -14); c.quadraticCurveTo(14, 0, 20, 14); c.strokeStyle = O; c.lineWidth = lw * 0.9; c.stroke();
    lobe(8, 9, 2.5 + sw * 2, 13);
    // face
    const m = gulp;
    c.beginPath(); c.moveTo(33, 7); c.quadraticCurveTo(38, 10 + m * 4, 42, 4); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
    if (m > 0.05) { ell(c, 39, 6, 3.5 * m + 0.8, 3.5 * m + 0.5); fillLine(c, "#24344c", lw * 0.8); }
    eye(c, 30, -6, 5.5, 6.5, 0.7);
    c.restore();
  }
  // the oarfish: a long silver ribbon with a red crest along its back and a red plume on its head
  function oarfish(c, x, y, s, t, dir, glow = 0, gulp = 0, len = 300) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    const lw = 2.2 / s, N = 40, top = [], bot = [], crest = [];
    const wave = (u) => Math.sin(u * 0.045 - t * 1.6) * (4 + u * 0.06);
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * len, h = 8 * (1 - (i / N) * 0.78) + 1.2, yy = wave(u) - wave(0);
      top.push([-u, yy - h]); bot.push([-u, yy + h]); crest.push([-u, yy - h]);
    }
    c.lineJoin = "round"; c.lineCap = "round";
    // the crest: a red ribbon riding the back
    c.beginPath(); crest.forEach(([a, b], i) => (i ? c.lineTo(a, b - 5 - (i % 2) * 1.2) : c.moveTo(a, b - 4))); for (let i = crest.length - 1; i >= 0; i--) c.lineTo(crest[i][0], crest[i][1] + 1);
    c.closePath(); fillLine(c, "#e0574b", lw);
    // the body
    c.beginPath(); top.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath(); fillLine(c, "#c9d4e0", lw);
    // soft blue-grey dashes along the side
    for (let i = 3; i < N - 2; i += 3) { const a = top[i][0], b = (top[i][1] + bot[i][1]) / 2; ell(c, a, b, 3.2, 1.4); c.fillStyle = "#8ea4bd"; c.fill();
      if (glow > 0.2) { c.fillStyle = `rgba(220,235,255,${Math.min(0.3, 0.08 * glow)})`; c.beginPath(); c.arc(a, b, 4 + glow * 1.2, 0, TAU); c.fill(); } }
    // the head: a rounded snout and the plume
    ell(c, 2, 0, 12, 9); fillLine(c, "#c9d4e0", lw);
    const pl = [[-0.9, 28], [-1.15, 34], [-1.4, 30], [-1.65, 24]];
    pl.forEach(([a, L], i) => { const ang = a + Math.sin(t * 1.8 + i) * 0.08; c.beginPath(); c.moveTo(-2, -8); c.quadraticCurveTo(-2 + Math.cos(ang + 0.4) * L * 0.6, -8 + Math.sin(ang + 0.4) * L * 0.6, -2 + Math.cos(ang) * L, -8 + Math.sin(ang) * L);
      c.strokeStyle = O; c.lineWidth = lw * 3; c.stroke(); c.strokeStyle = "#e0574b"; c.lineWidth = lw * 1.4; c.stroke(); });
    glowDot(c, -2 + Math.cos(-1.15) * 34, -8 + Math.sin(-1.15) * 34, 3, "255,140,120", glow);
    const m = gulp;
    c.beginPath(); c.moveTo(7, 4); c.quadraticCurveTo(11, 6 + m * 3, 14, 2); c.strokeStyle = O; c.lineWidth = lw; c.stroke();
    if (m > 0.05) { ell(c, 11, 4, 3 * m + 0.6, 3 * m + 0.4); fillLine(c, "#2a3440", lw * 0.8); }
    eye(c, 5, -2.5, 3.6, 4.2, 0.4);
    c.restore();
  }
  const FISH = { angler, coelacanth, oarfish };
  function fish(c, kind, x, y, s, t, dir, glow, gulp) { FISH[kind](c, x, y, s, t, dir, glow, gulp); }

  // a picture of one lantern as an SVG-free data picture (How to play, the end card)
  function pictureURL(kinds, w, h, place) {
    const cv = document.createElement("canvas"), k = 2; cv.width = w * k; cv.height = h * k;
    const c = cv.getContext("2d"); c.scale(k, k); place(c, kinds);
    return cv.toDataURL("image/png");
  }

  return { COL, MARKS, ROCK, BURST, RAINBOW, O, lantern, burst, rainbow, rock, cell, halo, haloOf, drawCell, drawHalo, sprite,
    scene, water, line, snow, ventRings, launcher, cradle, swapArrows, fish, FISH, coral, vent, cucumber, snail, seastar, pictureURL, wob };
})();
