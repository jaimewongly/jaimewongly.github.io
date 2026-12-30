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
  // deep-sea palettes (Jaime, 2026-12-29): ?pal=now / a / b / c / d previews one; DEFAULT_PAL picks the live one ("now" = the set above)
  const DEFAULT_PAL = "b0";   // Jaime: Moon jelly & coral, the FIRST try (2026-12-30: the tuned "b" drifted back toward the old set)
  const PALETTES = {
    a: { name: "Bioluminescence", body: ["#3fd9ef", "#2fc28f", "#8a6cf2", "#ec5fb4", "#c8ec58", "#e4efff"] },
    b: { name: "Moon jelly & coral", body: ["#fa6a4e", "#ffbb33", "#9fe06a", "#3eb6ea", "#9a80ee", "#f9d4f2"] },   // Jaime's pick, tuned apart
    b0: { name: "Moon jelly & coral (first try)", body: ["#ff8a66", "#ffb43d", "#86d6a8", "#4fc9e0", "#7f93f2", "#f6c9d0"] },
    c: { name: "Abyss glow", body: ["#5a63e6", "#3fd3cd", "#5fae3a", "#df5f9c", "#f2d36a", "#efe3c6"] },
    d: { name: "Abyss glow + lime", body: ["#6a5ce8", "#3fd3cd", "#c8ec58", "#df5f9c", "#f2d36a", "#efe2c2"] },
  };
  (() => {
    let pick = DEFAULT_PAL;
    try { const q = new URLSearchParams(location.search).get("pal"); if (q && (PALETTES[q.toLowerCase()] || q.toLowerCase() === "now")) pick = q.toLowerCase(); } catch (e) { /* no location */ }
    const P = PALETTES[pick]; if (!P) return;
    const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (h, to, k) => hx(h).map((v) => Math.round(v + (to - v) * k));
    const css = (v) => "#" + v.map((x) => x.toString(16).padStart(2, "0")).join("");
    P.body.forEach((h, k) => { Object.assign(COL[k], { body: h, tint: css(mix(h, 255, 0.55)), frill: css(mix(h, 255, 0.3)), ink: css(mix(h, 0, 0.62)), halo: mix(h, 255, 0.15).join(",") }); });
  })();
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
  // the colour-blind marks are a hidden option (one key for the whole arcade): "on" shows them, anything else hides them
  const cb = { marks: false };
  try { cb.marks = localStorage.getItem("cozy.colour-marks") === "on"; } catch (e) { /* private mode */ }
  function setMarks(on) { cb.marks = !!on; try { localStorage.setItem("cozy.colour-marks", on ? "on" : "off"); } catch (e) { /* ignore */ } sprites.clear(); }
  function lantern(c, k, r, o = {}) {
    const P = COL[k], lw = Math.max(1.2, r * 0.1);
    c.save(); c.translate(0, 0.2 * r);   // the bell sits centred in its cell, so what you see is what a shot hits
    // the frill first (behind the dome's rim), then the dome, then the lit inner bell
    frillPath(c, r); fillLine(c, P.frill, lw * 0.8);
    domePath(c, r); fillLine(c, P.body, lw);
    domePath(c, r, 0.6, -0.58); c.fillStyle = P.tint; c.fill();
    if (!o.noMark && cb.marks) mark(c, MARKS[k], r, P.ink);
    else if (!o.noMark) {   // no mark: the bell's soft inner canals, like a real jellyfish's, in its own light colour
      c.strokeStyle = P.frill; c.lineWidth = Math.max(1, r * 0.075); c.lineCap = "round";
      [-0.42, 0, 0.42].forEach((a) => { c.beginPath(); c.moveTo(a * 0.25 * r, -0.62 * r); c.quadraticCurveTo(a * 0.85 * r, -0.25 * r, a * 1.05 * r, 0.08 * r); c.stroke(); });
    }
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
  // ---------- the fish of the trench, drawn like the arcade's sea friends (Two by Two): chunky outline, flat fills,
  // a pale belly clipped inside the body, fins with soft rays, and the house face (dot eyes, pink cheeks, a smile) ----------
  const FW = 2.5;   // the fish outline, in fish units (about the sea friends' weight)
  const CHEEK = "#ffb0c0", GLINT = "#fffaf2";
  // the body with things clipped inside it, and its outline drawn once more on top
  function inside(c, path, fill, content) {
    path(); c.fillStyle = fill; c.fill();
    c.save(); path(); c.clip(); content(); c.restore();
    path(); c.lineWidth = FW; c.strokeStyle = O; c.stroke();
  }
  // the house face, seen from the side: two dot eyes with a glint, pink cheeks, and a mouth
  function houseFace(c, cx, y, gap, k, mouth, m = 0) {
    const r = 3.6 * k;
    [[cx - gap, y], [cx + gap, y]].forEach(([ex, ey]) => { c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.fillStyle = O; c.fill();
      c.beginPath(); c.arc(ex + r * 0.32, ey - r * 0.38, r * 0.32, 0, TAU); c.fillStyle = GLINT; c.fill(); });
    ell(c, cx - gap - 4 * k, y + 5.2 * k, 3.6 * k, 2.4 * k); c.fillStyle = CHEEK; c.fill();
    ell(c, cx + gap + 4 * k, y + 5.2 * k, 3.6 * k, 2.4 * k); c.fillStyle = CHEEK; c.fill();
    if (mouth === "smile") {
      if (m > 0.08) { ell(c, cx, y + 5.6 * k, (1.3 + 0.9 * m) * k, (1.5 + 1.1 * m) * k); c.fillStyle = "#c9675f"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = O; c.stroke(); }
      else { c.beginPath(); c.moveTo(cx - 2.8 * k, y + 3.4 * k); c.quadraticCurveTo(cx, y + 6.6 * k, cx + 2.8 * k, y + 3.4 * k); c.lineWidth = 2; c.strokeStyle = O; c.lineCap = "round"; c.stroke(); }
    }
  }
  // a fin with soft rays: a closed shape, a few lighter lines fanning from its root, then its outline
  function rayFin(c, path, fill, ray, root, tips) {
    inside(c, path, fill, () => { c.strokeStyle = ray; c.lineWidth = 1.5; c.lineCap = "round"; tips.forEach(([x, y]) => { c.beginPath(); c.moveTo(root[0], root[1]); c.lineTo(x, y); c.stroke(); }); });
  }

  function angler(c, x, y, s, t, dir, glow = 0, gulp = 0) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.lineJoin = "round"; c.lineCap = "round";
    const sw = Math.sin(t * 3) * 0.12, BODY = "#4f8fa6", DEEP = "#3b7489", RAY = "#7fb6c8", BELLY = "#a9dbe0";
    // tail, with rays
    c.save(); c.translate(-31, 0); c.rotate(sw);
    rayFin(c, () => { c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(-8, -6, -19, -17); c.quadraticCurveTo(-14, 0, -19, 17); c.quadraticCurveTo(-8, 6, 3, 0); c.closePath(); }, DEEP, RAY, [2, 0], [[-16, -12], [-15, 0], [-16, 12]]);
    c.restore();
    // the back fin and a little belly fin
    rayFin(c, () => { c.beginPath(); c.moveTo(-18, -22); c.quadraticCurveTo(-24, -36, -10, -35); c.quadraticCurveTo(-1, -33, 2, -27); c.closePath(); }, DEEP, RAY, [-6, -24], [[-18, -32], [-10, -33]]);
    rayFin(c, () => { c.beginPath(); c.moveTo(-4, 24); c.quadraticCurveTo(-10, 34, -20, 32); c.quadraticCurveTo(-16, 26, -14, 21); c.closePath(); }, DEEP, RAY, [-8, 23], [[-17, 30]]);
    // the round body, a pale belly and soft spots clipped inside it
    const body = () => ell(c, 0, 0, 34, 28);
    inside(c, body, BODY, () => {
      ell(c, 6, 22, 34, 14); c.fillStyle = BELLY; c.fill();
      [[-18, -12, 2.6], [-8, -19, 2.2], [-22, 2, 2.2], [4, -22, 1.8], [-13, -4, 1.6]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fillStyle = "#7db7c7"; c.fill(); });
    });
    // side fin, swaying
    c.save(); c.translate(-6, 8); c.rotate(0.5 + sw * 2);
    rayFin(c, () => ell(c, -6, 0, 9, 5.5), DEEP, RAY, [2, 0], [[-12, -2], [-12, 3]]); c.restore();
    // the lure: a stalk from the forehead with the light at its tip
    const lx = 40 + Math.sin(t * 1.4) * 2, ly = -42 + Math.cos(t * 1.7) * 2;
    c.beginPath(); c.moveTo(6, -27); c.quadraticCurveTo(22, -56, lx, ly); c.strokeStyle = O; c.lineWidth = FW * 2 + 2.4; c.stroke(); c.strokeStyle = DEEP; c.lineWidth = 2.4; c.stroke();
    glowDot(c, lx, ly, 5, "255,214,110", glow);
    c.beginPath(); c.arc(lx, ly, 5.5 + glow * 0.6, 0, TAU); c.fillStyle = "#ffd66b"; c.fill(); c.lineWidth = FW * 0.9; c.strokeStyle = O; c.stroke();
    c.beginPath(); c.arc(lx - 1.8, ly - 2, 1.7, 0, TAU); c.fillStyle = GLINT; c.fill();
    // the face, and the grin: a few big cream needle teeth; it opens rounder (still smiling) as it gulps
    houseFace(c, 17, -9, 7.5, 1.12, "none");
    const m = gulp;
    const q = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
    const A = [12, 4 - m * 1.5], C = [34, 1 - m * 2.5], UP = [23, 7 - m * 1.5], LO = [24, 15 + m * 6];
    const mouth = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(UP[0], UP[1], C[0], C[1]); c.quadraticCurveTo(LO[0], LO[1], A[0], A[1]); c.closePath(); };
    mouth(); c.fillStyle = "#2a3440"; c.fill();
    c.save(); mouth(); c.clip();
    const tooth = (p0, p1, p2, u, down, len, wd) => { const [tx, ty] = q(p0, p1, p2, u); c.beginPath(); c.moveTo(tx - wd, ty + (down ? -1.5 : 1.5)); c.lineTo(tx, ty + (down ? len : -len)); c.lineTo(tx + wd, ty + (down ? -1.5 : 1.5)); c.closePath();
      c.fillStyle = "#f3e8cc"; c.fill(); c.strokeStyle = O; c.lineWidth = 1.1; c.stroke(); };
    [0.2, 0.42, 0.63, 0.84].forEach((u) => tooth(A, UP, C, u, true, 5.2, 2.3));
    [0.3, 0.55, 0.78].forEach((u) => tooth(C, LO, A, u, false, 3.4, 2.1));
    c.restore();
    mouth(); c.strokeStyle = O; c.lineWidth = FW * 0.9; c.stroke();
    c.restore();
  }

  function coelacanth(c, x, y, s, t, dir, glow = 0, gulp = 0) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.lineJoin = "round"; c.lineCap = "round";
    const sw = Math.sin(t * 2.2) * 0.1, BODY = "#4f6aa8", FIN = "#3f5893", PATCH = "#6b86c2", BELLY = "#7f9cd4";
    // a lobed fin: a fleshy stalk swelling into a rounded paddle with a soft fringe of rays
    const lobe = (fx, fy, ang, L) => { c.save(); c.translate(fx, fy); c.rotate(ang);
      const path = () => { c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(L * 0.35, -4.5, L * 0.55, -9, L * 0.9, -8); c.quadraticCurveTo(L * 1.35, 0, L * 0.9, 8); c.bezierCurveTo(L * 0.55, 9, L * 0.35, 4.5, 0, 4); c.closePath(); };
      inside(c, path, FIN, () => { ell(c, L * 0.85, 0, L * 0.24, 4.2); c.fillStyle = PATCH; c.fill(); });
      c.restore(); };
    // the three-lobed tail: two big lobes and the little middle tuft
    c.save(); c.translate(-44, 0); c.rotate(sw);
    rayFin(c, () => { c.beginPath(); c.moveTo(4, -5); c.quadraticCurveTo(-6, -10, -18, -22); c.quadraticCurveTo(-16, -9, -10, -2); c.closePath(); }, FIN, PATCH, [2, -4], []);
    rayFin(c, () => { c.beginPath(); c.moveTo(4, 5); c.quadraticCurveTo(-6, 10, -18, 22); c.quadraticCurveTo(-16, 9, -10, 2); c.closePath(); }, FIN, PATCH, [2, 4], []);
    inside(c, () => { c.beginPath(); c.moveTo(-6, -3.5); c.lineTo(-17, -3.5); c.quadraticCurveTo(-25, 0, -17, 3.5); c.lineTo(-6, 3.5); c.closePath(); }, BODY, () => { ell(c, -17, 0, 4, 1.6); c.fillStyle = PATCH; c.fill(); });
    c.restore();
    lobe(-22, -15, -2.3 + sw, 16);   // second dorsal
    lobe(-22, 15, 2.3 - sw, 16);     // anal fin
    lobe(4, 17, 2.0 - sw * 2, 15);   // pelvic
    lobe(14, 14, 2.2 + sw * 2, 13);   // pectoral, tucked behind the body
    // first dorsal: a fan with rays
    rayFin(c, () => { c.beginPath(); c.moveTo(-6, -19); c.lineTo(-12, -34); c.quadraticCurveTo(0, -37, 9, -20); c.closePath(); }, FIN, PATCH, [0, -20], [[-3, -32]]);
    // the chunky body with a lighter belly and pale speckles (gold when it glows)
    const body = () => { c.beginPath(); c.moveTo(43, 0); c.bezierCurveTo(44, -22, 20, -25, -6, -22); c.bezierCurveTo(-30, -19, -45, -8, -47, 0);
      c.bezierCurveTo(-45, 8, -30, 19, -6, 22); c.bezierCurveTo(20, 25, 44, 20, 43, 0); c.closePath(); };
    inside(c, body, BODY, () => {
      c.beginPath(); c.moveTo(-50, 9); c.quadraticCurveTo(0, 15, 46, 4); c.lineTo(46, 30); c.lineTo(-50, 30); c.closePath(); c.fillStyle = BELLY; c.fill();
      const sp = [[-33, -4, 3], [-24, 7, 2.8], [-18, -12, 3.4], [-8, 0, 3], [-4, -15, 2.6], [0, 13, 2.6], [5, -5, 2.4], [-14, 13, 2.2], [-38, 5, 2.2]];
      const lit = glow > 1.2;
      sp.forEach(([a, b, r]) => { if (glow > 0.2) { c.beginPath(); c.arc(a, b, r + 1.5 + glow * 0.5, 0, TAU); c.fillStyle = `rgba(255,240,200,${Math.min(0.22, 0.06 * glow)})`; c.fill(); }
        c.beginPath(); c.arc(a, b, r + (glow > 2 ? 0.4 : 0), 0, TAU); c.fillStyle = lit ? "#ffe9a3" : "#e3ebf8"; c.fill(); });
      // the gill line, soft and short, behind the face
      c.beginPath(); c.moveTo(9, -15); c.quadraticCurveTo(5, -4, 8, 6); c.strokeStyle = PATCH; c.lineWidth = 2.2; c.stroke();
    });
    houseFace(c, 21, -4, 8.5, 1.45, "smile", gulp);
    c.restore();
  }

  function oarfish(c, x, y, s, t, dir, glow = 0, gulp = 0, len = 300) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.lineJoin = "round"; c.lineCap = "round";
    const N = 44, top = [], bot = [], mid = [], SILVER = "#d3dce7", PALE = "#eef2f6", DASH = "#9fb3ca", RED = "#ef5a5a", RED2 = "#ff8a7a";
    const wave = (u) => Math.sin(u * 0.045 - t * 1.6) * (4 + u * 0.06);
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * len, h = 8.5 * (1 - (i / N) * 0.8) + 1.4, yy = wave(u) - wave(0);
      top.push([-u, yy - h]); bot.push([-u, yy + h]); mid.push([-u, yy, h]);
    }
    // the red crest riding the whole back, in soft scallops
    c.beginPath(); top.forEach(([a, b], i) => { const hh = 5.5 * (1 - (i / N) * 0.5) + (i % 2) * 1.3; if (i) c.lineTo(a, b - hh); else c.moveTo(a, b - hh); });
    for (let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0], top[i][1] + 1.5);
    c.closePath(); c.fillStyle = RED; c.fill(); c.lineWidth = FW; c.strokeStyle = O; c.stroke();
    // the long silver ribbon, with a pale belly band and blue-grey dashes clipped inside it
    const body = () => { c.beginPath(); top.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); };
    inside(c, body, SILVER, () => {
      c.beginPath(); mid.forEach(([a, b, h], i) => (i ? c.lineTo(a, b + h * 0.3) : c.moveTo(a, b + h * 0.3))); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1] + 2); c.closePath(); c.fillStyle = PALE; c.fill();
      for (let i = 3; i < N - 2; i += 3) { const [a, b, h] = mid[i]; ell(c, a, b - h * 0.2, 3.4, 1.4); c.fillStyle = DASH; c.fill();
        if (glow > 0.2) { c.fillStyle = `rgba(220,235,255,${Math.min(0.3, 0.08 * glow)})`; c.beginPath(); c.arc(a, b, 4 + glow * 1.2, 0, TAU); c.fill(); } }
    });
    // the head: a rounded snout, its pale cheek, and the tall red plume
    const pl = [[-0.95, 26], [-1.2, 33], [-1.45, 29], [-1.7, 22]], PX = 0, PY = -14;
    pl.forEach(([a, L], i) => { const ang = a + Math.sin(t * 1.8 + i) * 0.08, ex = PX + Math.cos(ang) * L, ey = PY + Math.sin(ang) * L;
      c.beginPath(); c.moveTo(PX, PY); c.quadraticCurveTo(PX + Math.cos(ang + 0.4) * L * 0.6, PY + Math.sin(ang + 0.4) * L * 0.6, ex, ey);
      c.strokeStyle = O; c.lineWidth = 3.2 + FW * 2; c.stroke(); c.strokeStyle = i % 2 ? RED2 : RED; c.lineWidth = 3.2; c.stroke(); });
    glowDot(c, PX + Math.cos(-1.2) * 33, PY + Math.sin(-1.2) * 33, 3, "255,140,120", glow);
    inside(c, () => ell(c, 7, -1, 21, 17), "#bfcde0", () => { ell(c, 9, 12, 20, 8); c.fillStyle = PALE; c.fill(); });
    houseFace(c, 10, -2, 7.5, 1.15, "smile", gulp);
    c.restore();
  }
  const FISH = { angler, coelacanth, oarfish };
  // ---------- the fish as the museum's specimen plates (2026-12-30, Jaime: "the very pretty side-profile ones") ----------
  // The trench's three fish are the very same drawings as the museum's and the book's: js/creatures.js (MUSEUM_DEEP)
  // draws each as SVG once; it is baked to a canvas and drawn here in thin upright slices, each nudged up or down a
  // little, so the body swims in a wave (the oarfish ripples all along, the others wag their back halves). The mouth
  // sits on game.js's MOUTH point, so the eating sweep lines up; gulp opens it, glow lights the lure or the spots.
  // Until the picture is ready (the first frame or two) the older drawings above stand in.
  const SPEC = {
    angler: { id: "anglerfish", w: 112, mouth: [24, 54], at: [24, 8], wave: [2.2, 3, 3.2], lights: [[19.5, 7.5, 4.4]], rgb: "255,214,110" },
    coelacanth: { id: "coelacanth", w: 152, mouth: [11, 55], at: [21, 4], wave: [2.6, 3.4, 2.4], lights: [[56, 44, 4], [90, 40, 4], [120, 46, 3.6], [74, 58, 3.4]], rgb: "220,235,255" },
    oarfish: { id: "oarfish", w: 290, mouth: [15, 65], at: [10, 4], wave: [5, 7.5, 1.7], lights: [], rgb: "255,150,130" },
  };
  const baked = {};
  function bake(kind) {
    if (baked[kind] !== undefined) return baked[kind];
    const sp = SPEC[kind], DP = window.MUSEUM_DEEP;
    if (!DP || !DP.has(sp.id)) return null;   // no kit yet: try again next frame
    baked[kind] = null;
    const [bw, bh] = DP.box(sp.id), m = DP.MARGIN, k = sp.w / (bw + 2 * m), R = 4.2;
    const im = new Image();
    im.onload = () => { const cv = document.createElement("canvas"); cv.width = Math.ceil((bw + 2 * m) * k * R); cv.height = Math.ceil((bh + 2 * m) * k * R);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); baked[kind] = { cv, k, bw, bh, m }; };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DP.draw(sp.id).replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"'));
    return null;
  }
  // Drawn see-through (the faint fish far behind the play), the overlapping slices would double up into flickering
  // stripes as the wave moves (Jaime, 12-30: "like he was being redrawn"), so then it is drawn solid on a scratch canvas
  // and laid down once at the wanted opacity.
  let scratch = null;
  function fish(c, kind, x, y, s, t, dir, glow = 0, gulp = 0) {
    const b = SPEC[kind] && bake(kind);
    if (!b) { if (SPEC[kind] && window.MUSEUM_DEEP && window.MUSEUM_DEEP.has(SPEC[kind].id)) return; FISH[kind](c, x, y, s, t, dir, glow, gulp); return; }
    const a = c.globalAlpha;
    if (a < 0.999 && c.canvas && c.getTransform) {
      const cw = c.canvas.width, ch = c.canvas.height;
      if (!scratch) scratch = document.createElement("canvas");
      if (scratch.width !== cw || scratch.height !== ch) { scratch.width = cw; scratch.height = ch; }
      // only the fish's own patch of the canvas is cleared and copied (its box, plus room for the wave and the gulp)
      const sp = SPEC[kind], fw = (b.bw + 2 * b.m) * b.k, fh = (b.bh + 2 * b.m) * b.k, X0 = -sp.at[0] - (sp.mouth[0] + b.m) * b.k, Y0 = sp.at[1] - (sp.mouth[1] + b.m) * b.k, pad = sp.wave[0] + 8;
      const M = c.getTransform().translate(x, y).scale(-s * dir, s), xs = [], ys = [];
      [[X0 - pad, Y0 - pad], [X0 + fw + pad, Y0 - pad], [X0 - pad, Y0 + fh + pad], [X0 + fw + pad, Y0 + fh + pad]].forEach(([px, py]) => { xs.push(M.a * px + M.c * py + M.e); ys.push(M.b * px + M.d * py + M.f); });
      const rx = Math.max(0, Math.floor(Math.min(...xs))), ry = Math.max(0, Math.floor(Math.min(...ys))), rw = Math.min(cw, Math.ceil(Math.max(...xs))) - rx, rh = Math.min(ch, Math.ceil(Math.max(...ys))) - ry;
      if (rw <= 0 || rh <= 0) return;
      const sc = scratch.getContext("2d"); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(rx, ry, rw, rh);
      sc.setTransform(c.getTransform()); sc.globalAlpha = 1;
      fishSolid(sc, b, kind, x, y, s, t, dir, glow, gulp);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(scratch, rx, ry, rw, rh, rx, ry, rw, rh); c.restore();
      return;
    }
    fishSolid(c, b, kind, x, y, s, t, dir, glow, gulp);
  }
  function fishSolid(c, b, kind, x, y, s, t, dir, glow, gulp) {
    const sp = SPEC[kind], { cv, k, bw, bh, m } = b, [A, ph, sp2] = sp.wave;
    const fw = (bw + 2 * m) * k, fh = (bh + 2 * m) * k;
    // in the flipped frame the picture faces left as drawn; its mouth goes on (-at.x, at.y)
    const X0 = -sp.at[0] - (sp.mouth[0] + m) * k, Y0 = sp.at[1] - (sp.mouth[1] + m) * k;
    const sx = (px) => X0 + (px + m) * k, sy = (py) => Y0 + (py + m) * k;
    c.save(); c.translate(x, y); c.scale(-s * dir, s);
    const g = 1 + gulp * 0.05; if (g !== 1) { c.translate(-sp.at[0], sp.at[1]); c.scale(g, g); c.translate(sp.at[0], -sp.at[1]); }
    // a slice every two or three device pixels, so the wave bends smoothly with no steps along the outline
    // (Jaime, 12-30: the oarfish looked "chopped up into a bunch of tiny pieces" with 96 fixed slices)
    const tf = c.getTransform ? c.getTransform() : { a: s, b: 0 }, pxW = fw * Math.hypot(tf.a, tf.b);
    const N = Math.max(40, Math.min(kind === "oarfish" ? 220 : 110, Math.round(pxW / 2.5))), head = (sp.mouth[0] + m) / (bw + 2 * m);
    for (let j = 0; j < N; j++) {
      const u0 = j / N, u = (j + 0.5) / N, d = Math.max(0, (u - head) / (1 - head));
      const dy = A * Math.pow(d, kind === "oarfish" ? 0.9 : 1.6) * Math.sin(t * sp2 * 2 - d * ph);
      const sx0 = Math.floor(u0 * cv.width), sw = Math.ceil(cv.width / N) + 1;
      c.drawImage(cv, sx0, 0, Math.min(sw, cv.width - sx0), cv.height, X0 + (sx0 / cv.width) * fw, Y0 + dy, (Math.min(sw, cv.width - sx0) / cv.width) * fw, fh);
    }
    // its mouth opening as it gulps (the anglerfish's toothy grin is already open)
    if (gulp > 0.08 && kind !== "angler") { const mk = kind === "oarfish" ? 0.55 : 1;   /* the oarfish's little head: a smaller gulp (Jaime 2026-12-30) */ ell(c, sx(sp.mouth[0]) + 1, sy(sp.mouth[1]), (1.6 + 1.6 * gulp) * mk, (1.4 + 2 * gulp) * mk); c.fillStyle = "#8a4048"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = O; c.stroke(); }
    if (glow > 0.05) sp.lights.forEach(([lx, ly, r]) => glowDot(c, sx(lx), sy(ly), r * k, sp.rgb, glow));
    c.restore();
  }

  // a picture of one lantern as an SVG-free data picture (How to play, the end card)
  function pictureURL(kinds, w, h, place) {
    const cv = document.createElement("canvas"), k = 2; cv.width = w * k; cv.height = h * k;
    const c = cv.getContext("2d"); c.scale(k, k); place(c, kinds);
    return cv.toDataURL("image/png");
  }

  return { COL, PALETTES, MARKS, ROCK, BURST, RAINBOW, O, cb, setMarks, lantern, burst, rainbow, rock, cell, halo, haloOf, drawCell, drawHalo, sprite,
    scene, water, line, snow, ventRings, launcher, cradle, swapArrows, fish, FISH, coral, vent, cucumber, snail, seastar, pictureURL, wob };
})();
