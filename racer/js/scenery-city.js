// Toot Toot Rally: the beauty layer for Twinkle City Rooftops (js/track-city.js), a sparkling city at night.
// Its colours: a deep navy night sky warming to plum and rose at the horizon, warm golden windows by the thousand,
// honey and rose brick, cream stone, copper-green domes, gold trims, and the fireworks in every colour.
// THE HERO: THE FIREWORKS (Jaime's idea, "extreme"): a huge non-stop show over the river and the skyline, drawn live
// and cheaply (one baked glow sprite per colour, reused for every spark, added up so they light each other), bursts of
// every shape (peonies, chrysanthemums, willows, hearts, stars, rings, crossettes that split, spirals, palms), the sky
// flashing softly with each big one, their colours reflected in the river, a bigger show each lap, salvo finales on the
// final lap and a GIANT burst over the finish as you cross the line.
// THE HERO PIECES you drive through or round: THE TWINKLE GATE, THE GLASS SKYBRIDGE between two towers, THE CLOCK TOWER
// (lit from inside, the real time on its faces) you drive right round, THE SPIRAL RAMP, THE SUSPENSION BRIDGE (lights
// strung along its cables, through its tower arches), THE ELEVATED RAILWAY's bridge over the road (a little train
// rattling across), and the hotel roof's big jump.
// Points of interest: THE FERRIS WHEEL on the waterfront (turning, its lights chasing round), water towers, chimneys
// with smoke, glowing skylights, fairy-lit trees and pergolas, the bakery, tea house and bookshop on the roof gardens
// (warm painted signs, no neon), the Grand Hotel's bulb sign, paper lanterns strung over the waterfront, the fireworks
// barges on the river, the moon, twinkling stars and the odd shooting star, the train on its viaduct.
// Moving all the time: fireworks, twinkling fairy lights, windows lighting up and going dark, smoke curling, lanterns
// swinging, the wheel turning, aircraft-warning lights blinking on the spires, searchlights sweeping, water rippling.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px). Big near pieces fade out smoothly rather than popping. Reduced motion (the system setting) keeps
// the show gentler: fewer bursts and no sky flashes.
window.TWINKLE = (() => {
  "use strict";
  const A = window.ART, O = A.O, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf0", GOLD = "#f2c14e", GOLDL = "#ffd86a", GOLDD = "#d99a2e",
    NIGHT = "#1d2352", NIGHTD = "#161b42", NIGHTL = "#2b3470", INK = "#262c5c",
    WIN = "#ffd77a", WINL = "#fff0b8", WIND = "#f0b04e", WOFF = "#4a5288", WOFFL = "#5a63a0",
    BRICK = "#c76f5a", BRICKL = "#d98a6e", BRICKD = "#a65a4c", ROSEB = "#d98a86", ROSEBD = "#b96e70",
    HONEY = "#d9a066", HONEYD = "#b9824e", STONE = "#e4d3bc", STONED = "#c4b096", STONEK = "#a8957c",
    SLATE = "#6a72a8", SLATED = "#525a90", COPPER = "#6cc0a6", COPPERD = "#4c9e8a", PLUM = "#8a6aa8", PLUMD = "#6e548c",
    WOOD = "#c98f58", WOODD = "#9c673a", WOODL = "#e0b47a", IRON = "#4a4f7a", IRONL = "#6a70a0",
    LEAF = "#4fae6a", LEAFL = "#78c97e", LEAFD = "#3a8a58", CORAL = "#f07a6a", ROSE = "#ff9fb2", MINT = "#9fe6cf", SKYB = "#9fd6f2",
    BULB = ["#ffe58a", "#fff6d8", "#ff9fb2", "#9fe6cf", "#ffc27a"];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const KIT = () => window.SCENE.kit;
  // every piece is baked at the detail it needs (bakeAll sets RESK per piece: the big ones far less than 1x)
  let RESK = 1;
  const bake = (w, h, fn, res) => A.bake(w, h, fn, (res || 2) * RESK);
  const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  function words(g, text, cx, cy, maxW, size, col, font) {
    g.font = `600 ${size}px ${font || "Fredoka, Nunito, system-ui, sans-serif"}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(20,20,50,.25)"; g.fill(); };

  // ---------- little drawing helpers ----------
  // brick courses (call inside a clip): staggered joints, a few bricks a shade lighter or darker, mortar lines
  function bricks(g, x, y, w, h, bh, c, cl, cd, lw, sd) {
    seed = sd || 3; g.fillStyle = c; g.fillRect(x, y, w, h);
    const bw = bh * 2.3;
    for (let r = 0, py = y; py < y + h; r++, py += bh) {
      for (let px = x - (r % 2) * bw / 2; px < x + w; px += bw) {
        const q = rnd(); if (q < 0.16) { g.fillStyle = cl; g.fillRect(px + 1, py + 1, bw - 2, bh - 2); } else if (q < 0.28) { g.fillStyle = cd; g.fillRect(px + 1, py + 1, bw - 2, bh - 2); }
        g.fillStyle = "rgba(90,50,60,.38)"; g.fillRect(px, py, Math.max(1, lw * 0.5), bh);
      }
      g.fillStyle = "rgba(90,50,60,.38)"; g.fillRect(x, py, w, Math.max(1, lw * 0.5));
    }
  }
  // cut stone courses (call inside a clip): long blocks with soft joints and a lighter top edge
  function stones(g, x, y, w, h, bh, c, cd, lw, sd) {
    seed = sd || 5; g.fillStyle = c; g.fillRect(x, y, w, h);
    for (let r = 0, py = y; py < y + h; r++, py += bh) {
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x, py + lw * 0.4, w, Math.max(1, lw * 0.5));
      let px = x - rnd() * bh * 2;
      while (px < x + w) { const bw = bh * (2.2 + rnd() * 1.6); if (rnd() < 0.2) { g.fillStyle = cd; g.globalAlpha = 0.35; g.fillRect(px, py, bw, bh); g.globalAlpha = 1; } g.fillStyle = "rgba(120,90,70,.4)"; g.fillRect(px, py, Math.max(1, lw * 0.45), bh); px += bw; }
      g.fillStyle = "rgba(120,90,70,.45)"; g.fillRect(x, py, w, Math.max(1, lw * 0.45));
    }
  }
  // a window: a frame, panes (lit warm, or dark), a sill; lit ones may have curtains, a lamp or a plant
  // style: 0 square, 1 arched top, 2 round. Returns true when it's lit.
  function win(g, x, y, w, h, lit, lw, style, deco) {
    const path = () => { if (style === 2) ell(g, x + w / 2, y + h / 2, w / 2, h / 2); else if (style === 1) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); } else rr(g, x, y, w, h, Math.min(w, h) * 0.12); };
    path(); g.fillStyle = lit ? (lit > 1 ? WINL : WIN) : WOFF; g.fill();
    g.save(); path(); g.clip();
    if (lit) {
      if (deco === 1) { g.fillStyle = ROSE; g.fillRect(x, y, w * 0.28, h); g.fillRect(x + w * 0.72, y, w * 0.28, h); }   // curtains
      else if (deco === 2) { g.fillStyle = MINT; g.fillRect(x, y, w * 0.25, h); g.fillRect(x + w * 0.75, y, w * 0.25, h); }
      else if (deco === 3) { g.fillStyle = "rgba(240,150,70,.55)"; g.beginPath(); g.moveTo(x + w * 0.35, y + h * 0.55); g.lineTo(x + w * 0.65, y + h * 0.55); g.lineTo(x + w * 0.58, y + h * 0.35); g.lineTo(x + w * 0.42, y + h * 0.35); g.closePath(); g.fill(); g.fillRect(x + w * 0.48, y + h * 0.55, w * 0.04, h * 0.3); }   // a lamp
      g.fillStyle = "rgba(240,160,70,.35)"; g.fillRect(x, y + h * 0.72, w, h * 0.28);
    } else { g.fillStyle = WOFFL; g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.6, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.35, y + h); g.closePath(); g.fill(); }
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    if (style !== 2 && w > 10) { g.beginPath(); g.moveTo(x + w / 2, y + (style === 1 ? w * 0.2 : 0)); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.55); g.lineTo(x + w, y + h * 0.55); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke(); }
    if (style !== 2) { rr(g, x - w * 0.1, y + h, w * 1.2, Math.max(3, h * 0.09), 2); fs(g, STONE, lw * 0.7); }
    if (deco === 4 && w > 10) {   // a window box with flowers
      rr(g, x - w * 0.05, y + h + h * 0.06, w * 1.1, h * 0.16, 3); fs(g, WOOD, lw * 0.7);
      for (let k = 0; k < 4; k++) { circ(g, x + w * (0.1 + k * 0.27), y + h + h * 0.04, w * 0.1); fs(g, k % 2 ? ROSE : LEAFL, lw * 0.5); }
    }
    return !!lit;
  }
  // a grid of windows; returns the lit ones' rectangles (a few twinkle live)
  function winGrid(g, x, y, cols, rows, w, h, gx, gy, lw, o) {
    o = o || {}; const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const px = x + c * (w + gx), py = y + r * (h + gy), q = rnd();
      const lit = q < (o.lit == null ? 0.72 : o.lit) ? (q < 0.12 ? 2 : 1) : 0;
      const deco = lit ? (rnd() < 0.3 ? 1 + ((rnd() * 3) | 0) : rnd() < (o.boxes || 0) ? 4 : 0) : 0;
      win(g, px, py, w, h, lit, lw, typeof o.style === "function" ? o.style(r, c) : o.style || 0, deco);
      if (rnd() < 0.18) out.push([px, py, w, h, lit]);
    }
    return out;
  }
  // a fairy-light string: a dark cord sagging from a to b with little bulbs in warm colours; returns the bulbs
  function lights(g, x1, y1, x2, y2, sag, n, r, lw, out) {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    for (let k = 1; k < n; k++) {
      const t = k / n, px = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * cx + t * t * x2, py = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * cy + t * t * y2;
      const col = BULB[k % BULB.length];
      rr(g, px - r * 0.35, py, r * 0.7, r * 0.5, 1); g.fillStyle = O; g.fill();
      ell(g, px, py + r * 1.1, r * 0.75, r); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 0.6; g.stroke();
      ell(g, px - r * 0.25, py + r * 0.8, r * 0.22, r * 0.3); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
      if (out) out.push([px, py + r * 1.1, k % BULB.length]);
    }
  }
  // the house paper lantern, one design everywhere (in colours): a round paper globe with ribs, a gold cap and base,
  // a tassel; (x, y) is the top of its cap
  function paperLantern(g, x, y, s, col, lw) {
    const cy = y + s * 0.52, rx = s * 0.44, ry = s * 0.4, body = () => ell(g, x, cy, rx, ry);
    // the paper globe: a lit crescent upper-left, a shade crescent lower-right, ribs and two light bands
    body(); g.fillStyle = col; g.fill();
    g.save(); body(); g.clip();
    ell(g, x - rx * 0.3, cy - ry * 0.05, rx * 0.95, ry * 1.1); g.rect(x - s, y - s, s * 2, s * 3); g.fillStyle = tone(col, -0.2); g.fill("evenodd");
    ell(g, x + rx * 0.32, cy + ry * 0.05, rx * 0.95, ry * 1.1); g.rect(x - s, y - s, s * 2, s * 3); g.fillStyle = tone(col, 0.3); g.fill("evenodd");
    g.strokeStyle = tone(col, -0.38); g.lineWidth = Math.max(2, lw * 0.6);
    for (const k of [0.34, 0.7]) { g.beginPath(); g.ellipse(x, cy, rx * k, ry * 1.02, 0, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(x, cy - ry); g.lineTo(x, cy + ry); g.stroke();
    g.strokeStyle = tone(col, 0.45); g.lineWidth = Math.max(1.5, lw * 0.45);
    for (const d of [-0.36, 0.36]) { g.beginPath(); g.moveTo(x - rx, cy + d * ry); g.quadraticCurveTo(x, cy + d * ry * (d < 0 ? 0.7 : 1.3), x + rx, cy + d * ry); g.stroke(); }
    g.restore();
    body(); fs(g, null, lw);
    // the brass caps, a lighter top and a darker lower edge
    for (const [cx0, cw, ch] of [[y, s * 0.42, s * 0.13], [y + s * 0.86, s * 0.36, s * 0.11]]) {
      rr(g, x - cw / 2, cx0, cw, ch, s * 0.04); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); g.fillStyle = GOLDD; g.fillRect(x - cw, cx0 + ch * 0.6, cw * 2, ch); g.restore(); fs(g, null, lw);
    }
    // a short cord and a fringed tassel
    g.beginPath(); g.moveTo(x, y + s * 0.97); g.lineTo(x, y + s * 1.03); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(x - s * 0.05, y + s * 1.02); g.lineTo(x + s * 0.05, y + s * 1.02); g.lineTo(x + s * 0.11, y + s * 1.25); g.quadraticCurveTo(x, y + s * 1.28, x - s * 0.11, y + s * 1.25); g.closePath(); fs(g, "#f0a83a", lw * 0.8);
    g.beginPath(); for (const d of [-0.05, 0, 0.05]) { g.moveTo(x + d * s * 0.6, y + s * 1.08); g.lineTo(x + d * s * 1.4, y + s * 1.23); } g.strokeStyle = "#b8742a"; g.lineWidth = Math.max(1.5, lw * 0.45); g.stroke();
    rr(g, x - s * 0.07, y + s * 1.03, s * 0.14, s * 0.05, s * 0.02); fs(g, CORAL, lw * 0.6);
  }
  const LANT_COLS = ["#ff8a7a", "#ffc65a", "#ff9fc8", "#8fe0c0", "#c6a8ff", "#ffb07a"];
  // an iron railing panel: a top and bottom rail, bars with little gold finials
  function railing(g, x, y, w, h, n, lw, col) {
    for (let k = 0; k <= n; k++) { const px = x + w * k / n; g.beginPath(); g.moveTo(px, y + h); g.lineTo(px, y); g.strokeStyle = O; g.lineWidth = lw * 1.8; g.stroke(); g.strokeStyle = col || IRONL; g.lineWidth = lw; g.stroke(); circ(g, px, y - lw, lw * 1.1); fs(g, GOLD, lw * 0.5); }
    for (const py of [y, y + h]) { rr(g, x - lw, py - lw, w + lw * 2, lw * 2, lw); fs(g, col || IRONL, lw * 0.7); }
  }
  // a cornice with dentils across a facade top
  function cornice(g, x, y, w, h, c, lw) {
    rr(g, x, y, w, h, h * 0.2); fs(g, c, lw);
    rr(g, x + h * 0.15, y + h, w - h * 0.3, h * 0.45, 2); fs(g, STONED, lw * 0.7);
    for (let px = x + h * 0.4; px < x + w - h * 0.4; px += h * 0.6) { g.fillStyle = "rgba(120,90,70,.5)"; g.fillRect(px, y + h * 1.05, h * 0.25, h * 0.3); }
  }
  // a little chimney stack with its pots (x, y: the stack's foot, centre)
  function chimney(g, x, y, w, h, lw, sd) {
    g.save(); rr(g, x - w / 2, y - h, w, h, 4); g.clip(); bricks(g, x - w / 2, y - h, w, h, Math.max(6, h * 0.12), BRICK, BRICKL, BRICKD, lw, sd);
    g.fillStyle = "rgba(70,30,50,.28)"; g.fillRect(x + w * 0.24, y - h, w * 0.26, h); g.fillRect(x - w / 2, y - h, w, h * 0.08); g.restore();
    rr(g, x - w / 2, y - h, w, h, 4); fs(g, null, lw);
    // the stone cap: a lighter top, a darker drip edge under it
    const cy = y - h - h * 0.1, ch = h * 0.14;
    rr(g, x - w * 0.6, cy, w * 1.2, ch, 3); g.fillStyle = STONE; g.fill();
    g.save(); g.clip(); g.fillStyle = STONED; g.fillRect(x - w, cy + ch * 0.6, w * 2, ch); g.fillRect(x + w * 0.42, cy, w, ch); g.restore();
    rr(g, x - w * 0.6, cy, w * 1.2, ch, 3); fs(g, null, lw);
    // two clay chimney pots: tapered, a rolled lip, sooty mouths
    for (const d of [-0.22, 0.22]) {
      const px = x + d * w, pw = w * 0.3, top = y - h * 1.32, bot = cy + 2, lip = Math.max(5, h * 0.06);
      g.beginPath(); g.moveTo(px - pw * 0.36, top + lip); g.lineTo(px - pw * 0.5, bot); g.lineTo(px + pw * 0.5, bot); g.lineTo(px + pw * 0.36, top + lip); g.closePath();
      g.fillStyle = CORAL; g.fill(); g.save(); g.clip(); g.fillStyle = "#d0604f"; g.fillRect(px + pw * 0.1, top, pw, bot - top); g.restore(); fs(g, null, lw * 0.8);
      rr(g, px - pw * 0.52, top, pw * 1.04, lip, lip * 0.45); fs(g, "#f59a86", lw * 0.8);
      ell(g, px, top + lip * 0.3, pw * 0.34, lip * 0.32); g.fillStyle = "#4a3448"; g.fill();
    }
  }
  // bake-time colour helper: a hex colour mixed towards cream (f > 0) or towards a deep plum-brown (f < 0)
  function tone(hex, f) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, t = f > 0 ? [255, 250, 240] : [58, 34, 52], p = Math.abs(f);
    const h = (v) => Math.round(v).toString(16).padStart(2, "0");
    return "#" + h(r + (t[0] - r) * p) + h(gg + (t[1] - gg) * p) + h(b + (t[2] - b) * p);
  }
  // a pointed leaf from its base (x, y) along angle a (0 = right), l long, w half-wide; adds to the current path
  function leafP(g, x, y, l, w, a) {
    const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const b1 = P(l * 0.25, w * 1.25), b2 = P(l * 0.78, w * 0.9), tp = P(l, 0), b3 = P(l * 0.78, -w * 0.9), b4 = P(l * 0.25, -w * 1.25);
    g.moveTo(x, y); g.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], tp[0], tp[1]); g.bezierCurveTo(b3[0], b3[1], b4[0], b4[1], x, y); g.closePath();
  }
  // a leaf mass: ONE outline under every leaf (so no line between its own leaves), the flat fills on top, darker midribs.
  // leaves: [x, y, len, halfWidth, angle, colour]; body: an optional [cx, cy, rx, ry, colour] filled under them
  function leafMass(g, leaves, lw, body, rib) {
    g.beginPath(); if (body) g.ellipse(body[0], body[1], body[2], body[3], 0, 0, Math.PI * 2);
    for (const L of leaves) leafP(g, L[0], L[1], L[2], L[3], L[4]);
    g.fillStyle = O; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
    if (body) { ell(g, body[0], body[1], body[2], body[3]); g.fillStyle = body[4]; g.fill(); }
    for (const L of leaves) { g.beginPath(); leafP(g, L[0], L[1], L[2], L[3], L[4]); g.fillStyle = L[5]; g.fill(); }
    if (rib) { g.beginPath(); for (const L of leaves) { const c = Math.cos(L[4]), s = Math.sin(L[4]); g.moveTo(L[0] + c * L[2] * 0.22, L[1] + s * L[2] * 0.22); g.lineTo(L[0] + c * L[2] * 0.72, L[1] + s * L[2] * 0.72); } g.strokeStyle = rib; g.lineWidth = Math.max(2, lw * 0.5); g.stroke(); }
  }
  // a round clipped crown built of pointed leaves: a ring pointing outwards (lit upper-left, shaded lower-right), then
  // clusters of leaves over its face, the lower ones drawn last so they sit in front
  function crown(cx, cy, rx, ry, L, sd, C) {   // C: [deep, mid, light]
    let s = sd; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const out = [], n = Math.round((rx + ry) * Math.PI / (L * 0.5));
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + r() * 0.12, lit = Math.cos(a + Math.PI * 0.75);
      out.push([cx + Math.cos(a) * rx * 0.84, cy + Math.sin(a) * ry * 0.84, L * (0.85 + r() * 0.3), L * 0.3, a + (r() - 0.5) * 0.35, lit > 0.25 ? C[1] : C[0]]);
    }
    const cl = [];
    for (let k = 0; k < 40 && cl.length < 9; k++) { const qx = (r() - 0.5) * 1.5, qy = (r() - 0.5) * 1.5; if (qx * qx + qy * qy < 0.42 && cl.every(([x, y]) => (x - qx) ** 2 + (y - qy) ** 2 > 0.12)) cl.push([qx, qy]); }
    cl.sort((p, q) => p[1] - q[1]);
    for (const [qx, qy] of cl) {
      const x = cx + qx * rx, y = cy + qy * ry, a0 = Math.atan2(qy - 0.25, qx) * 0.5 - Math.PI / 2 * 0.5 + (qx < 0 ? -0.4 : 0.4) * 0, lit = -qx - qy;
      const col = lit > 0.15 ? C[2] : qy > 0.35 ? C[0] : C[1];
      for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.62 + qx * 0.5 + (r() - 0.5) * 0.2; out.push([x, y + L * 0.2, L * (0.62 + r() * 0.12) * (j === 2 ? 1.1 : 1), L * 0.24, a, col]); }
    }
    return out;
  }
  // a five-petal flower (the house posy's blossoms): rounded petals with one outline, a gold centre with a darker dot
  function blossom(g, x, y, r, col, lw) {
    const P = () => { g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; g.moveTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.4, a, 0, Math.PI * 2); } };
    P(); g.fillStyle = O; g.fill(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); P(); g.fillStyle = col; g.fill();
    g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5 + Math.PI / 5; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75); } g.strokeStyle = tone(col, -0.22); g.lineWidth = Math.max(1.5, lw * 0.5); g.stroke();
    circ(g, x, y, r * 0.3); fs(g, "#ffc23a", lw * 0.7); circ(g, x + r * 0.07, y + r * 0.07, r * 0.12); g.fillStyle = "#d9862a"; g.fill();
  }

  // ---------- THE BUILDINGS past the parapet: the tops of the city's buildings, six of them ----------
  // 1000 x 1400 each (1 px = 5.2 world units), their lower floors sinking into the night (the city goes on down below).
  // Each keeps a few spots that move: windows that light up and go dark, smoke from its chimneys, a light blinking on a
  // spire, fairy lights twinkling.
  const BLD = { w: 1000, h: 1400 };
  const BINFO = [];
  function building(v) {
    const info = { wins: [], smoke: [], blink: [], bulbs: [] };
    const c = bake(BLD.w, BLD.h, (g) => {
      const lw = 8, base = BLD.h;
      // the body: a facade with its texture, its windows and trims; the roof on top
      const body = (x, y, w, h, tex, col, cl, cd, sd) => {
        g.save(); rr(g, x, y, w, h + 20, 10); g.clip();
        if (tex === "brick") bricks(g, x, y, w, h + 20, 22, col, cl, cd, lw, sd); else stones(g, x, y, w, h + 20, 46, col, cd, lw, sd);
        g.restore(); rr(g, x, y, w, h + 20, 10); fs(g, null, lw);
      };
      const nightFoot = () => {   // the lower floors in the night's shadow: a flat darker tone of the building's own bricks
        // and windows (laid only over the building, never over the sky round it), then the street-dark foot
        g.save(); g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgba(29,35,82,.5)"; g.fillRect(0, base - 250, BLD.w, 250);
        g.fillStyle = NIGHT; g.fillRect(0, base - 80, BLD.w, 80);
        g.restore();
      };
      if (v === 0) {   // a brick apartment block with a slate mansard roof, dormers, chimneys and a fire escape
        body(120, 520, 760, 900, "brick", BRICK, BRICKL, BRICKD, 11);
        info.wins = winGrid(g, 170, 640, 5, 5, 90, 120, 52, 70, 5, { lit: 0.7, boxes: 0.4 });
        // the fire escape: platforms and zig-zag stairs down the right side
        for (let k = 0; k < 4; k++) {
          const py = 790 + k * 190; rr(g, 690, py, 170, 14, 4); fs(g, IRON, 5); railing(g, 690, py - 50, 170, 50, 6, 3, IRONL);
          g.beginPath(); g.moveTo(k % 2 ? 700 : 850, py + 14); g.lineTo(k % 2 ? 850 : 700, py + 190); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 5; g.stroke();
        }
        cornice(g, 100, 480, 800, 44, STONE, lw);
        // the mansard: slate scales, three dormers with lit windows, chimneys
        g.beginPath(); g.moveTo(130, 482); g.lineTo(210, 250); g.lineTo(790, 250); g.lineTo(870, 482); g.closePath(); g.fillStyle = SLATE; g.fill();
        g.save(); g.clip(); for (let r = 0; r < 12; r++) for (let x = 120 + (r % 2) * 22; x < 880; x += 44) { g.beginPath(); g.arc(x, 260 + r * 20, 22, 0, Math.PI); g.strokeStyle = SLATED; g.lineWidth = 3; g.stroke(); } g.restore();
        g.beginPath(); g.moveTo(130, 482); g.lineTo(210, 250); g.lineTo(790, 250); g.lineTo(870, 482); g.closePath(); fs(g, null, lw);
        rr(g, 196, 236, 608, 26, 8); fs(g, COPPER, lw);
        for (const dx of [290, 500, 710]) {
          g.beginPath(); g.moveTo(dx - 62, 440); g.lineTo(dx - 62, 340); g.lineTo(dx, 290); g.lineTo(dx + 62, 340); g.lineTo(dx + 62, 440); g.closePath(); fs(g, STONE, lw);
          win(g, dx - 34, 345, 68, 82, 1, 5, 1, dx === 500 ? 3 : 1);
          info.wins.push([dx - 34, 345, 68, 82, 1]);
        }
        chimney(g, 300, 250, 70, 110, 6, 3); chimney(g, 690, 250, 80, 140, 6, 4);
        info.smoke.push([300, 110], [690, 80]);
      } else if (v === 1) {   // an art-deco stone tower: a stepped crown with gold fins, a spire with a blinking light
        body(250, 560, 500, 860, "stone", STONE, null, STONED, 21);
        for (let x = 280; x < 740; x += 70) { g.fillStyle = "rgba(160,130,100,.35)"; g.fillRect(x + 50, 560, 10, 860); }   // the deco piers
        info.wins = winGrid(g, 285, 620, 7, 6, 40, 92, 30, 44, 4, { lit: 0.75 });
        // the stepped crown
        const steps = [[300, 460, 400, 100], [350, 360, 300, 100], [400, 270, 200, 90]];
        steps.forEach(([x, y, w, h], n) => {
          g.save(); rr(g, x, y, w, h + 6, 6); g.clip(); stones(g, x, y, w, h + 6, 34, n % 2 ? STONE : "#efe1cc", STONED, 5, 30 + n); g.restore();
          rr(g, x, y, w, h + 6, 6); fs(g, null, lw);
          for (let k = 0; k < 5; k++) { const fx = x + w * (0.1 + k * 0.2); g.beginPath(); g.moveTo(fx - 9, y + h); g.lineTo(fx, y + 14); g.lineTo(fx + 9, y + h); g.closePath(); fs(g, GOLD, 3.5); }
          rr(g, x - 8, y - 8, w + 16, 16, 6); fs(g, GOLDL, 5);
        });
        // the spire: gold, with a light on top
        g.beginPath(); g.moveTo(470, 272); g.lineTo(500, 70); g.lineTo(530, 272); g.closePath(); fs(g, GOLD, lw);
        for (const y of [130, 190, 240]) { rr(g, 492 - (y - 70) * 0.13, y, 16 + (y - 70) * 0.26, 10, 4); fs(g, GOLDD, 3); }
        circ(g, 500, 64, 14); fs(g, "#ff7a6a", 5);
        info.blink.push([500, 64]);
        // a rooftop sign frame with bulbs: the night's star shape
        g.save(); g.translate(500, 410); A.star(g, 0, 0, 34, 15); fs(g, GOLDL, 5); g.restore();
      } else if (v === 2) {   // a stone bank with a great copper dome, columns, a lantern on top
        body(110, 700, 780, 720, "stone", "#ecdcc6", null, STONED, 31);
        for (let k = 0; k < 7; k++) { const x = 160 + k * 112; rr(g, x, 760, 40, 330, 8); fs(g, CREAM, 5); rr(g, x - 10, 750, 60, 20, 4); fs(g, STONE, 4); rr(g, x - 10, 1086, 60, 20, 4); fs(g, STONE, 4); }
        info.wins = winGrid(g, 214, 790, 6, 2, 42, 110, 70, 60, 4, { lit: 0.8, style: 1 });
        info.wins.push(...winGrid(g, 170, 1140, 7, 1, 60, 80, 52, 0, 4, { lit: 0.7 }));
        // the pediment
        g.beginPath(); g.moveTo(90, 702); g.lineTo(500, 560); g.lineTo(910, 702); g.closePath(); fs(g, STONE, lw);
        g.beginPath(); g.moveTo(170, 690); g.lineTo(500, 590); g.lineTo(830, 690); g.closePath(); fs(g, "#efe1cc", 5);
        circ(g, 500, 648, 30); fs(g, GOLD, 5); A.star(g, 500, 648, 18, 8); fs(g, CREAM, 3);
        // the drum and the dome: copper ribs, round windows, a gold lantern and finial
        rr(g, 300, 470, 400, 110, 10); fs(g, STONE, lw);
        for (let k = 0; k < 5; k++) { win(g, 330 + k * 76, 495, 44, 58, k % 2 ? 2 : 1, 4, 1, 0); info.wins.push([330 + k * 76, 495, 44, 58, 1]); }
        g.beginPath(); g.moveTo(290, 476); g.bezierCurveTo(290, 260, 410, 200, 500, 200); g.bezierCurveTo(590, 200, 710, 260, 710, 476); g.closePath(); g.fillStyle = COPPER; g.fill();
        g.save(); g.clip(); g.strokeStyle = COPPERD; g.lineWidth = 6; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(500 + k * 60, 480); g.quadraticCurveTo(500 + k * 36, 260, 500, 200); g.stroke(); }
        ell(g, 420, 300, 50, 80, 0.4); g.fillStyle = "rgba(255,255,255,.18)"; g.fill(); g.restore();
        g.beginPath(); g.moveTo(290, 476); g.bezierCurveTo(290, 260, 410, 200, 500, 200); g.bezierCurveTo(590, 200, 710, 260, 710, 476); g.closePath(); fs(g, null, lw);
        rr(g, 465, 130, 70, 80, 10); fs(g, GOLD, lw); win(g, 482, 146, 36, 46, 2, 4, 1, 0); rr(g, 455, 120, 90, 18, 6); fs(g, GOLDL, 5);
        g.beginPath(); g.moveTo(500, 120); g.lineTo(500, 60); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); circ(g, 500, 56, 14); fs(g, GOLDL, 5);
        info.blink.push([500, 56]);
      } else if (v === 3) {   // a tall narrow rose-brick house with a steep gable, a round window, a roof garden in fairy lights
        body(260, 440, 480, 980, "brick", ROSEB, "#e8a29c", ROSEBD, 41);
        info.wins = winGrid(g, 300, 600, 3, 6, 96, 110, 52, 50, 5, { lit: 0.75, boxes: 0.6, style: 1 });
        g.beginPath(); g.moveTo(230, 450); g.lineTo(500, 170); g.lineTo(770, 450); g.closePath(); fs(g, PLUM, lw);
        g.save(); g.beginPath(); g.moveTo(230, 450); g.lineTo(500, 170); g.lineTo(770, 450); g.closePath(); g.clip();
        for (let r = 0; r < 14; r++) { g.fillStyle = r % 2 ? PLUMD : PLUM; g.fillRect(0, 170 + r * 22, 1000, 11); } g.restore();
        g.beginPath(); g.moveTo(230, 450); g.lineTo(500, 170); g.lineTo(770, 450); g.closePath(); fs(g, null, lw);
        g.beginPath(); g.moveTo(330, 446); g.lineTo(500, 270); g.lineTo(670, 446); g.closePath(); fs(g, CREAM, 6);
        win(g, 450, 320, 100, 100, 2, 6, 2, 0); info.wins.push([450, 320, 100, 100, 2]);
        // a little roof terrace on the left with pots and a fairy-light string to the gable
        rr(g, 60, 560, 200, 22, 6); fs(g, STONE, 6); railing(g, 66, 500, 188, 60, 6, 4, IRONL);
        for (const x of [100, 160, 220]) { rr(g, x - 22, 520, 44, 40, 6); fs(g, CORAL, 5); circ(g, x, 506, 30); fs(g, x === 160 ? LEAFL : LEAF, 5); circ(g, x + 8, 494, 8); fs(g, ROSE, 3); }
        lights(g, 70, 470, 360, 330, 40, 9, 10, 4, info.bulbs);
        chimney(g, 640, 300, 60, 120, 6, 6); info.smoke.push([640, 180]);
        // a weathervane star on the gable's tip
        g.beginPath(); g.moveTo(500, 172); g.lineTo(500, 100); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); A.star(g, 500, 92, 22, 10); fs(g, GOLDL, 5);
      } else if (v === 4) {   // a honey-brick block with its own water tower and a warm painted Hot Cocoa sign
        body(140, 600, 720, 820, "brick", HONEY, "#e6b47e", HONEYD, 51);
        info.wins = winGrid(g, 180, 760, 6, 4, 70, 104, 46, 64, 5, { lit: 0.72 });
        cornice(g, 120, 570, 760, 40, STONE, lw);
        // the sign: a painted board on a lattice frame, lit by little lamps along its top
        g.strokeStyle = O; g.lineWidth = 7; for (const x of [250, 450, 650]) { g.beginPath(); g.moveTo(x, 572); g.lineTo(x, 420); g.stroke(); }
        g.beginPath(); g.moveTo(250, 520); g.lineTo(450, 440); g.lineTo(650, 520); g.stroke();
        rr(g, 200, 330, 500, 130, 18); fs(g, "#8f4a5a", lw); rr(g, 214, 344, 472, 102, 12); fs(g, null, 3);
        words(g, "Hot Cocoa", 470, 392, 330, 56, CREAM);
        rr(g, 236, 360, 70, 60, 10); fs(g, CREAM, 5); g.beginPath(); g.arc(306, 390, 16, -Math.PI / 2, Math.PI / 2); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        ell(g, 271, 362, 30, 8); fs(g, "#a8684a", 3);
        for (let k = 0; k < 8; k++) { circ(g, 220 + k * 66, 322, 9); fs(g, BULB[k % 5], 3); info.bulbs.push([220 + k * 66, 322, k % 5]); }
        // the water tower on its stilts on the right
        for (const x of [760, 850]) { g.beginPath(); g.moveTo(x, 572); g.lineTo(x + (x < 800 ? 8 : -8), 380); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke(); }
        rr(g, 735, 230, 140, 160, 14); g.save(); rr(g, 735, 230, 140, 160, 14); g.clip(); for (let x = 735; x < 880; x += 20) { g.fillStyle = (x / 20) % 2 ? WOOD : WOODL; g.fillRect(x, 230, 20, 160); } g.restore(); rr(g, 735, 230, 140, 160, 14); fs(g, null, 6);
        for (const y of [270, 340]) { g.fillStyle = IRON; g.fillRect(735, y, 140, 8); }
        g.beginPath(); g.moveTo(725, 236); g.lineTo(805, 170); g.lineTo(885, 236); g.closePath(); fs(g, SLATE, 6);
      } else {   // a brownstone with an ornate cornice, arched windows, balconies with plants, and a cupola
        body(120, 560, 760, 860, "stone", "#b98a74", null, "#9a6e5c", 61);
        info.wins = winGrid(g, 170, 660, 6, 5, 72, 116, 52, 62, 5, { lit: 0.7, style: 1, boxes: 0.5 });
        for (let k = 0; k < 3; k++) { const py = 800 + k * 178; rr(g, 160, py, 300, 14, 4); fs(g, STONE, 4); railing(g, 166, py - 46, 288, 46, 7, 3, IRONL); }
        cornice(g, 96, 520, 808, 52, STONE, lw);
        for (let x = 120; x < 880; x += 76) { rr(g, x, 498, 30, 26, 6); fs(g, STONED, 4); }
        // the cupola: an octagon of arched lit windows, a copper cap, a gold star
        rr(g, 400, 380, 200, 130, 10); fs(g, CREAM, lw);
        for (let k = 0; k < 3; k++) { win(g, 420 + k * 58, 400, 40, 90, 2, 4, 1, 0); info.wins.push([420 + k * 58, 400, 40, 90, 2]); }
        g.beginPath(); g.moveTo(380, 384); g.quadraticCurveTo(500, 220, 620, 384); g.closePath(); fs(g, COPPER, lw);
        g.beginPath(); g.moveTo(500, 262); g.lineTo(500, 200); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); A.star(g, 500, 190, 24, 11); fs(g, GOLDL, 5);
        chimney(g, 220, 500, 60, 100, 6, 8); chimney(g, 790, 500, 60, 120, 6, 9); info.smoke.push([220, 400], [790, 380]);
        lights(g, 250, 446, 400, 420, 30, 6, 9, 4, info.bulbs); lights(g, 600, 420, 760, 446, 30, 6, 9, 4, info.bulbs);
      }
      nightFoot();
    }, 1);
    BINFO[v] = info;
    return c;
  }

  // ---------- rooftop things ----------
  // a wooden water tower on its steel stilts: staves and hoops, a conical cap, a ladder, a lantern on its catwalk
  const WT = { w: 520, h: 760, lamp: [400, 404] };
  function waterTower() {
    return bake(WT.w, WT.h, (g) => {
      shadow(g, 260, 752, 200, 10);
      for (const [x0, x1] of [[110, 140], [410, 380], [210, 220], [310, 300]]) { g.beginPath(); g.moveTo(x0, 752); g.lineTo(x1, 470); g.strokeStyle = O; g.lineWidth = 18; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 10; g.stroke(); }
      g.strokeStyle = O; g.lineWidth = 9; g.beginPath(); g.moveTo(125, 610); g.lineTo(395, 610); g.moveTo(118, 700); g.lineTo(402, 700); g.moveTo(130, 610); g.lineTo(400, 700); g.moveTo(390, 610); g.lineTo(120, 700); g.stroke();
      g.strokeStyle = IRON; g.lineWidth = 4; g.stroke();
      rr(g, 90, 455, 340, 22, 6); fs(g, IRON, 6); railing(g, 96, 410, 328, 44, 9, 3.5, IRONL);
      // the tank
      rr(g, 120, 230, 280, 232, 22); g.save(); rr(g, 120, 230, 280, 232, 22); g.clip();
      for (let x = 120, k = 0; x < 400; x += 28, k++) { g.fillStyle = k % 2 ? WOOD : WOODL; g.fillRect(x, 230, 28, 232); g.fillStyle = "rgba(122,78,50,.25)"; g.fillRect(x + 24, 230, 4, 232); }
      g.fillStyle = "rgba(40,40,90,.22)"; g.fillRect(300, 230, 100, 232); g.restore();
      rr(g, 120, 230, 280, 232, 22); fs(g, null, 8);
      for (const y of [270, 340, 410]) { rr(g, 114, y, 292, 12, 5); fs(g, IRONL, 4); }
      // the cap and its finial
      g.beginPath(); g.moveTo(100, 240); g.quadraticCurveTo(260, 90, 420, 240); g.closePath(); fs(g, SLATE, 8);
      g.save(); g.beginPath(); g.moveTo(100, 240); g.quadraticCurveTo(260, 90, 420, 240); g.closePath(); g.clip(); for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(140 + k * 36, 240); g.lineTo(260, 120); g.strokeStyle = SLATED; g.lineWidth = 4; g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(100, 240); g.quadraticCurveTo(260, 90, 420, 240); g.closePath(); fs(g, null, 8);
      circ(g, 260, 140, 14); fs(g, GOLDL, 6);
      // the ladder up the side
      g.strokeStyle = O; g.lineWidth = 6; g.beginPath(); g.moveTo(170, 752); g.lineTo(170, 240); g.moveTo(206, 752); g.lineTo(206, 240); g.stroke();
      for (let y = 270; y < 750; y += 34) { g.beginPath(); g.moveTo(170, y); g.lineTo(206, y); g.stroke(); }
      // its catwalk lantern
      rr(g, 380, 330, 8, 80, 3); fs(g, IRON, 4); paperLantern(g, 400, 404 - 60, 70, "#ffc65a", 4);
    }, 1);
  }
  const CHIM = { w: 360, h: 460, smoke: [[110, 146], [240, 67]] };
  function chimneys() {
    return bake(CHIM.w, CHIM.h, (g) => { shadow(g, 180, 452, 150, 8); chimney(g, 110, 450, 90, 230, 7, 13); chimney(g, 240, 450, 110, 290, 7, 14); });
  }
  // a rooftop ventilator: a round cowl on a pipe, its vanes turning (three baked frames)
  function vent(f) {
    return bake(260, 320, (g) => {
      const DL = "#a9b2da", DD = "#7c86ba", DK = "#5d6699";
      shadow(g, 130, 312, 96, 8);
      // the square flashing on the roof, the neck and its collar band
      g.beginPath(); g.moveTo(40, 314); g.lineTo(62, 280); g.lineTo(198, 280); g.lineTo(220, 314); g.closePath(); g.fillStyle = "#8f98c4"; g.fill(); g.save(); g.clip(); g.fillStyle = "#737cb0"; g.fillRect(0, 300, 260, 20); g.fillRect(170, 270, 60, 60); g.restore(); fs(g, null, 6);
      rr(g, 86, 200, 88, 88, 6); g.fillStyle = DL; g.fill(); g.save(); g.clip(); g.fillStyle = DD; g.fillRect(146, 190, 40, 100); g.restore(); fs(g, null, 6);
      // the turbine dome: curved vanes twisting round, light and dark in turn (each frame turns them a third of a vane)
      const CX = 130, CY = 130, RX = 94, RY = 78;
      ell(g, CX, CY, RX, RY); g.fillStyle = DL; g.fill();
      g.save(); ell(g, CX, CY, RX, RY); g.clip();
      const P = Math.PI / 7, TW = 0.9, X = (th, v) => { const y = CY - RY + v * RY * 2, w = RX * Math.sqrt(Math.max(0, 1 - ((y - CY) / RY) ** 2)); return [CX + w * Math.sin(Math.max(-1.5708, Math.min(1.5708, th + TW * (v - 0.5)))), y]; };
      for (let k = -6; k <= 6; k++) {
        const t0 = k * P + f * P / 3, t1 = t0 + P / 2;
        g.beginPath(); for (let j = 0; j <= 14; j++) g.lineTo(...X(t0, j / 14)); for (let j = 14; j >= 0; j--) g.lineTo(...X(t1, j / 14)); g.closePath();
        g.fillStyle = DD; g.fill(); g.strokeStyle = DK; g.lineWidth = 3; g.stroke();
      }
      g.fillStyle = "rgba(60,50,110,.22)"; ell(g, CX + 40, CY + 30, RX, RY); g.fill();
      g.restore();
      ell(g, CX, CY, RX, RY); fs(g, null, 7);
      rr(g, 70, 194, 120, 24, 8); g.fillStyle = "#c3c9e6"; g.fill(); g.save(); g.clip(); g.fillStyle = DL; g.fillRect(70, 207, 120, 12); g.restore(); fs(g, null, 6);
      // the cap and its knob
      ell(g, CX, 56, 34, 14); fs(g, "#c3c9e6", 6); circ(g, CX, 40, 13); fs(g, GOLD, 5); circ(g, CX + 4, 44, 6); g.fillStyle = GOLDD; g.fill();
    });
  }
  // a glass pyramid skylight, glowing warm from the room below
  function skylight() {
    return bake(460, 300, (g) => {
      shadow(g, 230, 292, 210, 10);
      rr(g, 40, 220, 380, 70, 10); fs(g, STONE, 7);
      g.beginPath(); g.moveTo(60, 222); g.lineTo(230, 50); g.lineTo(400, 222); g.closePath(); g.fillStyle = WIN; g.fill();
      g.save(); g.clip(); g.fillStyle = WINL; g.beginPath(); g.moveTo(230, 50); g.lineTo(300, 222); g.lineTo(230, 222); g.closePath(); g.fill();
      g.strokeStyle = IRON; g.lineWidth = 6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(60 + k * 68, 222); g.lineTo(230, 50); g.stroke(); } for (const y of [110, 170]) { g.beginPath(); g.moveTo(0, y); g.lineTo(460, y); g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(60, 222); g.lineTo(230, 50); g.lineTo(400, 222); g.closePath(); fs(g, null, 8);
      circ(g, 230, 46, 12); fs(g, GOLD, 5);
    });
  }
  // a wooden planter box: flowers and a little clipped shrub
  function planter() {
    return bake(420, 300, (g) => {
      shadow(g, 210, 292, 190, 9);
      // a clipped shrub of pointed leaves, flowers peeping out of it
      leafMass(g, crown(210, 130, 150, 66, 46, 71, [LEAFD, LEAF, LEAFL]), 5, [210, 132, 140, 62, LEAFD], "#2f6e48");
      seed = 71; for (const [x, y, c] of [[110, 120, ROSE], [168, 84, CREAM], [236, 104, "#ffd45e"], [300, 86, ROSE], [322, 140, CORAL], [178, 152, CORAL], [262, 158, CREAM], [74, 156, "#ffd45e"]]) blossom(g, x, y, 17, c, 3.5);
      // the wooden box: a rim board, corner posts, plank joints, a shaded right end, little feet
      rr(g, 64, 280, 46, 18, 5); fs(g, WOODD, 5); rr(g, 310, 280, 46, 18, 5); fs(g, WOODD, 5);
      rr(g, 44, 206, 332, 80, 10); g.fillStyle = WOOD; g.fill();
      g.save(); g.clip(); g.fillStyle = WOODD; g.fillRect(40, 240, 340, 5); g.fillRect(40, 264, 340, 5); g.fillStyle = "#b47c48"; g.fillRect(330, 200, 60, 100); g.restore();
      rr(g, 44, 206, 332, 80, 10); fs(g, null, 7);
      for (const x of [48, 344]) { rr(g, x, 214, 28, 72, 6); fs(g, WOODL, 5); circ(g, x + 14, 232, 4); g.fillStyle = WOODD; g.fill(); circ(g, x + 14, 266, 4); g.fill(); }
      rr(g, 32, 192, 356, 24, 8); g.fillStyle = WOODL; g.fill(); g.save(); g.clip(); g.fillStyle = WOOD; g.fillRect(30, 207, 360, 10); g.restore(); fs(g, null, 7);
    });
  }
  // a little tree in a big pot, wound with fairy lights (the bulbs twinkle live)
  const TREEI = [{ bulbs: [] }, { bulbs: [] }];
  function potTree(v) {
    const info = TREEI[v]; info.bulbs = [];
    return bake(440, 700, (g) => {
      shadow(g, 220, 692, 150, 10);
      const pc = v ? "#e48c6e" : "#7f8fd0";
      rr(g, 130, 560, 180, 130, 20); g.save(); rr(g, 130, 560, 180, 130, 20); g.clip(); g.fillStyle = pc; g.fillRect(130, 560, 180, 130); g.fillStyle = tone(pc, -0.18); g.fillRect(262, 560, 60, 130); g.fillStyle = tone(pc, 0.25); g.fillRect(130, 580, 180, 16); g.restore(); rr(g, 130, 560, 180, 130, 20); fs(g, null, 8);
      rr(g, 120, 548, 200, 30, 10); fs(g, v ? "#f2a486" : "#9aa8e0", 7);
      rr(g, 206, 380, 28, 176, 10); fs(g, WOODD, 7); g.fillStyle = "#7f532e"; g.fillRect(222, 392, 6, 150);
      if (v === 0) {   // a round clipped tree, built of pointed leaves in three greens
        leafMass(g, crown(220, 236, 150, 146, 54, 33, [LEAFD, LEAF, LEAFL]), 6, [220, 238, 140, 136, LEAFD], "#2f6e48");
      } else {   // a tall cone (a little fir), in tiers
        for (let k = 0; k < 4; k++) { const y = 490 - k * 100, w = 190 - k * 38; g.beginPath(); g.moveTo(220 - w, y); g.quadraticCurveTo(220, y + 40, 220 + w, y); g.lineTo(220, y - 150); g.closePath(); fs(g, k % 2 ? LEAFD : LEAF, 9); }
        A.star(g, 220, 66, 32, 14); fs(g, GOLDL, 6);
      }
      // the fairy lights wound round it
      for (let k = 0; k < 4; k++) { const y = (v ? 420 : 380) - k * (v ? 80 : 70), w = v ? 150 - k * 30 : 170 - k * 20; lights(g, 220 - w, y, 220 + w, y - 40, 40, 6, 9, 4, info.bulbs); }
    });
  }
  function bench() {
    return bake(400, 260, (g) => {
      shadow(g, 200, 252, 180, 8);
      for (const x of [70, 330]) { rr(g, x - 12, 150, 24, 100, 6); fs(g, IRON, 6); }
      for (let k = 0; k < 2; k++) { rr(g, 40, 130 + k * 26, 320, 20, 6); fs(g, k ? WOOD : WOODL, 6); }
      for (let k = 0; k < 3; k++) { rr(g, 40, 50 + k * 26, 320, 20, 6); fs(g, k % 2 ? WOOD : WOODL, 6); }
      for (const x of [60, 340]) { g.beginPath(); g.moveTo(x, 50); g.quadraticCurveTo(x + (x < 200 ? -30 : 30), 110, x, 140); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 6; g.stroke(); }
    });
  }
  // a street lamp: a fluted iron post, a curly crossbar, two globes (their glow is live)
  const LAMP = { w: 340, h: 900, globes: [[90, 190], [250, 190]] };
  function lampPost() {
    return bake(LAMP.w, LAMP.h, (g) => {
      shadow(g, 170, 892, 96, 8);
      // the plinth: a stepped iron base
      rr(g, 106, 836, 128, 58, 10); g.fillStyle = IRONL; g.fill(); g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(190, 830, 60, 70); g.restore(); fs(g, null, 8);
      rr(g, 124, 800, 92, 42, 10); g.fillStyle = IRONL; g.fill(); g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(186, 790, 40, 60); g.restore(); fs(g, null, 7);
      // the fluted post, a lit side and a shade side, gold collars
      g.beginPath(); g.moveTo(144, 806); g.lineTo(152, 262); g.lineTo(188, 262); g.lineTo(196, 806); g.closePath(); g.fillStyle = IRONL; g.fill();
      g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(176, 250, 30, 570); g.fillStyle = "#565c8c"; g.fillRect(160, 270, 5, 520); g.restore(); fs(g, null, 8);
      for (const y of [400, 600]) { rr(g, 136, y, 68, 24, 8); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); g.fillStyle = GOLDD; g.fillRect(136, y + 14, 68, 12); g.restore(); fs(g, null, 6); }
      rr(g, 132, 238, 76, 30, 8); fs(g, GOLD, 7);
      // the scroll bracket: an arm out to each globe, a curl under each
      g.beginPath(); g.moveTo(90, 214); g.quadraticCurveTo(170, 300, 250, 214); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 12; g.stroke();
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(170 + d * 18, 262); g.quadraticCurveTo(170 + d * 64, 268, 170 + d * 58, 236); g.quadraticCurveTo(170 + d * 52, 222, 170 + d * 40, 234); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 7; g.stroke(); }
      // the globes: flat cream with a soft shade, a gold cup under and a cap with a finial on top
      for (const [x, y] of LAMP.globes) {
        circ(g, x, y - 34, 50); g.fillStyle = CREAM; g.fill(); g.save(); g.clip(); circ(g, x - 18, y - 52, 52); g.rect(x - 80, y - 110, 160, 160); g.fillStyle = "#f4e2b2"; g.fill("evenodd"); g.restore(); circ(g, x, y - 34, 50); fs(g, null, 7);
        rr(g, x - 26, y + 2, 52, 26, 8); fs(g, GOLD, 6); rr(g, x - 18, y - 94, 36, 18, 6); fs(g, GOLD, 6); circ(g, x, y - 102, 9); fs(g, GOLDL, 5);
      }
      g.beginPath(); g.moveTo(170, 238); g.lineTo(170, 170); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); circ(g, 170, 158, 18); fs(g, GOLDL, 6);
    });
  }
  // a garden lantern post: a little iron crook, its paper lantern swings live
  const GLAMP = { w: 220, h: 560, arm: [168, 112] };
  function gardenPost() {
    return bake(GLAMP.w, GLAMP.h, (g) => {
      shadow(g, 72, 552, 56, 6);
      rr(g, 34, 512, 76, 42, 8); g.fillStyle = IRONL; g.fill(); g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(82, 500, 40, 60); g.restore(); fs(g, null, 6);
      rr(g, 46, 494, 52, 24, 6); fs(g, IRONL, 5);
      rr(g, 56, 108, 30, 392, 10); g.fillStyle = IRONL; g.fill(); g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(74, 100, 20, 400); g.restore(); fs(g, null, 6);
      rr(g, 50, 300, 42, 16, 6); fs(g, GOLD, 4);
      // the crook, with a curl tucked inside it and a little hook at its tip for the lantern
      g.beginPath(); g.moveTo(71, 124); g.quadraticCurveTo(74, 62, 124, 64); g.quadraticCurveTo(170, 68, 168, 108); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(84, 104); g.quadraticCurveTo(96, 80, 118, 86); g.quadraticCurveTo(128, 96, 116, 104); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 5; g.stroke();
      circ(g, 71, 106, 14); fs(g, GOLD, 5);
      // a flowering vine twisting up the post
      g.beginPath(); for (let y = 490; y >= 150; y -= 6) g.lineTo(71 + Math.sin(y * 0.045) * 20, y); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = LEAFD; g.lineWidth = 4; g.stroke();
      const lv = []; for (let y = 470; y >= 170; y -= 34) { const x = 71 + Math.sin(y * 0.045) * 20, d = Math.cos(y * 0.045) > 0 ? 1 : -1; lv.push([x, y, 38, 11, d > 0 ? -0.5 : Math.PI + 0.5, (y / 34 | 0) % 2 ? LEAF : LEAFL]); }
      leafMass(g, lv, 3, null, "#2f6e48");
      for (const y of [420, 300, 200]) blossom(g, 71 + Math.sin(y * 0.045) * 20, y, 13, y === 300 ? CREAM : ROSE, 3);
    });
  }
  const lanternArt = (col) => bake(120, 160, (g) => paperLantern(g, 60, 4, 120, col, 5));
  // the parapet: a low brick wall with a stone coping and a string of fairy lights along the top (the bulbs glow live)
  // the parapet: a low brick wall with a stone coping, three looks taking turns along the roof edge (the bulbs glow live):
  // 0 fairy lights strung between iron posts, a little pot on the coping; 1 a lower wall with a fairy-lit iron railing
  // on top and a lantern; 2 a flower box along the coping, ivy trailing down the bricks. Every one: bricks of mixed
  // shades, soot low down, coping stones with their joints, a drip shadow under the coping.
  const PAR = { w: 1300, h: 420, bulbs: [] }, PARB = [[], [], []];
  function brickWall(g, y0, sd) {
    g.save(); rr(g, 0, y0, PAR.w, PAR.h - y0, 0); g.clip();
    bricks(g, 0, y0, PAR.w, PAR.h - y0, 34, BRICK, BRICKL, BRICKD, 7, sd);
    seed = sd + 5;   // a few rose and honey bricks, a patched one, soot towards the foot, a drip shadow under the coping
    for (let k = 0; k < 16; k++) { const r = Math.floor(rnd() * 8), px = Math.floor(rnd() * 16) * 78 - (r % 2) * 39; g.fillStyle = [ROSEB, HONEY, "#b8604e", BRICKL][k % 4]; g.fillRect(px + 4, y0 + r * 34 + 4, 70, 26); }
    const gr = g.createLinearGradient(0, PAR.h - 110, 0, PAR.h); gr.addColorStop(0, "rgba(40,30,80,0)"); gr.addColorStop(1, "rgba(40,30,80,.32)"); g.fillStyle = gr; g.fillRect(0, PAR.h - 110, PAR.w, 110);
    g.fillStyle = "rgba(40,30,80,.22)"; g.fillRect(0, y0, PAR.w, 16);
    g.restore();
    g.strokeStyle = O; g.lineWidth = 8; g.beginPath(); g.moveTo(0, y0); g.lineTo(0, PAR.h); g.moveTo(PAR.w, y0); g.lineTo(PAR.w, PAR.h); g.stroke();
  }
  function coping(g, y, sd) {   // the stone coping: blocks with joints, a light top edge, a few weathered ones
    rr(g, -10, y, PAR.w + 20, 52, 10); fs(g, STONE, 8);
    g.save(); rr(g, -10, y, PAR.w + 20, 52, 10); g.clip(); seed = sd;
    for (let x = 0; x < PAR.w; x += 162) { if (rnd() < 0.35) { g.fillStyle = "rgba(168,149,124,.4)"; g.fillRect(x, y, 162, 52); } g.fillStyle = STONEK; g.fillRect(x + 160, y, 5, 52); }
    g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(0, y + 8, PAR.w, 8); g.fillStyle = "rgba(120,90,70,.28)"; g.fillRect(0, y + 38, PAR.w, 14);
    g.restore(); rr(g, -10, y, PAR.w + 20, 52, 10); fs(g, null, 8);
  }
  function parapet(v) {
    v = v || 0; const B = PARB[v]; B.length = 0;
    return bake(PAR.w, PAR.h, (g) => {
      if (v === 1) {   // a lower wall, a fairy-lit iron railing on top, a lantern hanging off the middle post
        brickWall(g, 262, 91); coping(g, 226, 92);
        railing(g, 20, 86, 1260, 140, 18, 6, IRONL);
        for (const x of [20, 650, 1280]) { rr(g, x - 18, 60, 36, 170, 8); fs(g, IRON, 6); circ(g, x, 54, 16); fs(g, GOLD, 5); }
        lights(g, 20, 92, 650, 92, 46, 10, 15, 5, B); lights(g, 650, 92, 1280, 92, 46, 10, 15, 5, B);
        rr(g, 300, 236, 120, 12, 4); fs(g, IRON, 4); paperLantern(g, 360, 150, 80, LANT_COLS[(v * 3) % 6], 4);
        g.beginPath(); g.moveTo(360, 92); g.lineTo(360, 150); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      } else {
        brickWall(g, 170, 81 + v * 7); coping(g, 130, 82 + v);
        if (v === 2) {   // a flower box along the coping, ivy trailing down the bricks
          for (const [x0, x1] of [[60, 600], [700, 1240]]) {
            seed = 30 + x0; for (let x = x0 + 20; x < x1 - 10; x += 34) { circ(g, x, 96 - rnd() * 16, 26); fs(g, rnd() < 0.5 ? LEAF : LEAFD, 5); }
            for (let x = x0 + 30; x < x1 - 20; x += 46) { const c = [ROSE, CREAM, "#ffd45e", CORAL, "#c6a8ff"][(x / 46 | 0) % 5]; circ(g, x + rnd() * 12, 74 + rnd() * 16, 14); fs(g, c, 4); circ(g, x + 6, 82, 5); g.fillStyle = "#ffb21a"; g.fill(); }
            rr(g, x0, 100, x1 - x0, 44, 8); g.save(); rr(g, x0, 100, x1 - x0, 44, 8); g.clip(); g.fillStyle = WOOD; g.fillRect(x0, 100, x1 - x0, 44); g.fillStyle = WOODL; g.fillRect(x0, 100, x1 - x0, 12); for (let x = x0; x < x1; x += 90) { g.fillStyle = WOODD; g.fillRect(x, 100, 4, 44); } g.restore(); rr(g, x0, 100, x1 - x0, 44, 8); fs(g, null, 6);
          }
          seed = 44; for (const x0 of [180, 520, 930, 1150]) {   // the ivy: little scalloped leaves down a curling stem
            const len = 110 + rnd() * 120; g.beginPath(); g.moveTo(x0, 180); g.quadraticCurveTo(x0 + 40, 180 + len * 0.5, x0 - 10, 180 + len); g.strokeStyle = LEAFD; g.lineWidth = 6; g.stroke();
            for (let k = 0; k < 6; k++) { const q = k / 5, x = x0 + Math.sin(q * 3) * 26 - q * 10, y = 182 + q * len; ell(g, x + (k % 2 ? 14 : -14), y, 16, 11, k % 2 ? 0.5 : -0.5); fs(g, k % 2 ? LEAFL : LEAF, 4); }
          }
        } else {   // a little potted plant on the coping
          rr(g, 400, 92, 70, 44, 8); fs(g, "#e48c6e", 6); for (const [x, y, r] of [[420, 78, 24], [450, 72, 22], [436, 58, 20]]) { circ(g, x, y, r); fs(g, LEAF, 5); } circ(g, 446, 62, 7); fs(g, ROSE, 3);
          // a cast-iron rain hopper and downpipe
          rr(g, 960, 182, 60, 40, 6); fs(g, IRON, 6); rr(g, 978, 220, 24, 200, 6); fs(g, IRONL, 6); for (const y of [280, 360]) { rr(g, 970, y, 40, 14, 4); fs(g, IRON, 4); }
        }
        for (const x of [200, 650, 1100]) { rr(g, x - 16, 30, 32, 104, 8); fs(g, IRON, 6); circ(g, x, 26, 12); fs(g, GOLD, 4); }
        lights(g, 184, 40, 666, 40, 52, 8, 16, 6, B); lights(g, 634, 40, 1116, 40, 52, 8, 16, 6, B);
        lights(g, -30, 40, 216, 40, 30, 4, 16, 6, B); lights(g, 1084, 40, 1330, 40, 30, 4, 16, 6, B);
      }
      if (!v) PAR.bulbs = B;
    }, 1);
  }
  // ---------- rooftop clutter just inside the parapet ----------
  // a cluster of terracotta pots: a fern, a flowering geranium, a little lemon tree
  function roofPots() {
    return bake(600, 420, (g) => {
      shadow(g, 290, 410, 250, 12);
      g.beginPath(); g.moveTo(130, 200); for (let k = 0; k < 9; k++) { const a = Math.PI * (1.05 + k * 0.11); g.quadraticCurveTo(130 + Math.cos(a - 0.05) * 150, 230 + Math.sin(a - 0.05) * 150, 130 + Math.cos(a) * 120, 250 + Math.sin(a) * 120); } g.strokeStyle = LEAFD; g.lineWidth = 6; g.stroke();
      for (let k = 0; k < 9; k++) { const a = Math.PI * (1.05 + k * 0.11); ell(g, 130 + Math.cos(a) * 90, 250 + Math.sin(a) * 95, 34, 14, a); fs(g, k % 2 ? LEAF : LEAFL, 5); }
      rr(g, 470 - 14, 120, 28, 200, 8); fs(g, WOODD, 5);
      for (const [x, y, r] of [[470, 120, 74], [420, 150, 46], [520, 150, 46], [470, 70, 46]]) { circ(g, x, y, r); fs(g, LEAF, 6); }
      for (const [x, y] of [[440, 110], [500, 130], [470, 80], [520, 168], [430, 170]]) { ell(g, x, y, 14, 12); fs(g, "#ffd84e", 4); }
      for (const [x, w, h, c] of [[130, 170, 120, "#e48c6e"], [300, 150, 100, "#d97a5e"], [470, 150, 110, "#e8a07a"]]) {
        g.beginPath(); g.moveTo(x - w / 2, 410 - h); g.lineTo(x + w / 2, 410 - h); g.lineTo(x + w * 0.38, 404); g.lineTo(x - w * 0.38, 404); g.closePath(); fs(g, c, 7);
        rr(g, x - w / 2 - 8, 410 - h - 6, w + 16, 30, 8); fs(g, c, 6); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x - w / 2, 410 - h + 34, w, 10);
      }
      for (const [x, y] of [[270, 280], [300, 260], [330, 282], [285, 250], [318, 246]]) { circ(g, x, y, 22); fs(g, LEAFD, 5); }
      for (const [x, y] of [[282, 240], [312, 236], [300, 220]]) { circ(g, x, y, 16); fs(g, CORAL, 4); circ(g, x, y, 5); g.fillStyle = "#ffd45e"; g.fill(); }
    });
  }
  // a run of old pipes: an elbow up, a red valve wheel, a brass gauge, little feet
  function roofPipe() {
    return bake(900, 340, (g) => {
      const PL = "#8f99cc", PD = "#6a72a8", FL = "#7a83ba";
      shadow(g, 420, 330, 400, 10);
      // the saddle stands
      for (const x of [150, 470]) { rr(g, x - 16, 262, 32, 62, 5); fs(g, IRON, 6); rr(g, x - 38, 316, 76, 14, 5); fs(g, IRONL, 5); rr(g, x - 40, 250, 80, 18, 6); fs(g, IRONL, 5); }
      // the pipe, fat, a lit top and a shaded underside; its riser up into a cowl
      const pipe = (x, y, w, h, r) => { rr(g, x, y, w, h, r); g.fillStyle = PL; g.fill(); g.save(); g.clip(); g.fillStyle = PD; if (w > h) g.fillRect(x, y + h * 0.62, w, h); else g.fillRect(x + w * 0.62, y, w, h); g.fillStyle = "#a9b2de"; if (w > h) g.fillRect(x, y + h * 0.16, w, h * 0.12); else g.fillRect(x + w * 0.16, y, w * 0.12, h); g.restore(); fs(g, null, 8); };
      pipe(40, 186, 700, 76, 30); pipe(672, 70, 76, 192, 30);
      rr(g, 650, 40, 120, 44, 14); g.fillStyle = PL; g.fill(); g.save(); g.clip(); g.fillStyle = PD; g.fillRect(650, 66, 120, 30); g.restore(); fs(g, null, 7);
      ell(g, 710, 44, 48, 10); g.fillStyle = "#3a3a62"; g.fill();
      // flange collars with their bolts (the elbow has one too)
      const flange = (x, y, w, h) => { rr(g, x, y, w, h, 8); g.fillStyle = FL; g.fill(); g.save(); g.clip(); g.fillStyle = "#5c649a"; if (h > w) g.fillRect(x, y + h * 0.65, w, h); else g.fillRect(x + w * 0.65, y, w, h); g.restore(); fs(g, null, 7);
        for (let k = 0; k < 3; k++) { const bx = h > w ? x + w / 2 : x + w * (0.22 + k * 0.28), by = h > w ? y + h * (0.22 + k * 0.28) : y + h / 2; circ(g, bx, by, 6); fs(g, GOLD, 3); } };
      flange(26, 174, 34, 100); flange(270, 174, 34, 100); flange(560, 174, 34, 100); flange(660, 110, 100, 32);
      // the pressure gauge on its stem, the red valve wheel
      rr(g, 140, 168, 20, 24, 4); fs(g, IRON, 5);
      circ(g, 150, 128, 46); fs(g, GOLD, 8); circ(g, 150, 128, 32); fs(g, CREAM, 5);
      g.beginPath(); for (let k = 0; k < 5; k++) { const a = Math.PI * (0.8 + k * 0.35); g.moveTo(150 + Math.cos(a) * 24, 128 + Math.sin(a) * 24); g.lineTo(150 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); } g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(150, 128); g.lineTo(168, 110); g.strokeStyle = "#e0564a"; g.lineWidth = 6; g.stroke(); circ(g, 150, 128, 6); fs(g, O, 0);
      rr(g, 388, 140, 24, 52, 5); fs(g, IRON, 5);
      circ(g, 400, 128, 58); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = "#e0564a"; g.lineWidth = 14; g.stroke();
      g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(400 - Math.cos(a) * 54, 128 - Math.sin(a) * 54); g.lineTo(400 + Math.cos(a) * 54, 128 + Math.sin(a) * 54); } g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = "#e0564a"; g.lineWidth = 8; g.stroke();
      circ(g, 400, 128, 18); fs(g, GOLD, 6);
    });
  }
  // a boxy rooftop fan unit: a slatted grille, a round fan (its blades turn live), a fairy-light string over it
  const ACU = { w: 620, h: 460, fan: [400, 250, 120], bulbs: [] };
  function roofFan() {
    ACU.bulbs = [];
    return bake(ACU.w, ACU.h, (g) => {
      const BL = "#d3cee6", BD = "#aaa3c6";
      shadow(g, 310, 450, 290, 12);
      // a duct out of the lid, its elbow turned down
      rr(g, 120, 54, 70, 80, 10); g.fillStyle = BL; g.fill(); g.save(); g.clip(); g.fillStyle = BD; g.fillRect(162, 50, 40, 90); g.restore(); fs(g, null, 7);
      rr(g, 104, 40, 102, 30, 10); fs(g, "#bdb7d6", 7);
      // the cabinet: a lid, a shaded right end, rubber feet
      for (const x of [96, 524]) { rr(g, x - 30, 420, 60, 36, 8); fs(g, "#4a4458", 6); }
      rr(g, 40, 128, 540, 304, 22); g.fillStyle = "#c9c4dc"; g.fill(); g.save(); g.clip(); g.fillStyle = BD; g.fillRect(546, 120, 60, 320); g.fillRect(40, 404, 560, 40); g.restore(); fs(g, null, 8);
      rr(g, 30, 116, 560, 36, 14); g.fillStyle = "#e4e0f0"; g.fill(); g.save(); g.clip(); g.fillStyle = BL; g.fillRect(30, 138, 560, 20); g.restore(); fs(g, null, 7);
      // the louvred side panel: slats with a lit top and a dark slot under each
      rr(g, 70, 176, 188, 216, 12); fs(g, "#9d96bb", 6);
      for (let y = 190; y < 376; y += 30) { rr(g, 82, y, 164, 18, 5); g.fillStyle = "#e0dcef"; g.fill(); g.fillStyle = "#6e6890"; g.fillRect(84, y + 18, 160, 7); }
      rr(g, 70, 176, 188, 216, 12); fs(g, null, 6);
      // the fan: a guard ring, the dark well, a grille of radial bars and rings (the blades turn over it live)
      const [fx, fy, fr] = ACU.fan;
      circ(g, fx, fy, fr + 26); fs(g, "#8a84a8", 8); circ(g, fx, fy, fr + 4); fs(g, "#34345c", 6);
      g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.moveTo(fx + Math.cos(a) * 34, fy + Math.sin(a) * 34); g.lineTo(fx + Math.cos(a) * (fr + 4), fy + Math.sin(a) * (fr + 4)); }
      g.strokeStyle = "#5c5a86"; g.lineWidth = 7; g.stroke();
      for (const r of [fr * 0.55, fr * 0.88]) { circ(g, fx, fy, r); g.strokeStyle = "#5c5a86"; g.lineWidth = 6; g.stroke(); }
      circ(g, fx, fy, 34); fs(g, IRON, 6);
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; circ(g, fx + Math.cos(a) * (fr + 15), fy + Math.sin(a) * (fr + 15), 6); fs(g, GOLD, 3); }
      lights(g, 30, 110, 590, 110, 40, 9, 14, 5, ACU.bulbs);
    });
  }
  function fanBlades() { return bake(260, 260, (g) => { for (let k = 0; k < 4; k++) { g.save(); g.translate(130, 130); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -60, 112, -14); g.quadraticCurveTo(70, 20, 0, 0); g.closePath(); g.fillStyle = "#cdc8e6"; g.fill(); g.save(); g.clip(); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(80, -20, 112, -14); g.lineTo(130, 40); g.lineTo(0, 40); g.closePath(); g.fillStyle = "#a39dc4"; g.fill(); g.restore(); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -60, 112, -14); g.quadraticCurveTo(70, 20, 0, 0); g.closePath(); fs(g, null, 6); g.restore(); } circ(g, 130, 130, 26); fs(g, GOLD, 6); circ(g, 130, 130, 10); g.fillStyle = GOLDD; g.fill(); }); }
  function fanBlades() { return bake(260, 260, (g) => { for (let k = 0; k < 4; k++) { g.save(); g.translate(130, 130); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -60, 112, -14); g.quadraticCurveTo(70, 20, 0, 0); g.closePath(); fs(g, "#b9b4d6", 6); g.restore(); } circ(g, 130, 130, 22); fs(g, GOLD, 6); }); }
  // the clock ring's inner rail: a low iron railing on a stone kerb, so the tower shows over it
  function ringRail() {
    return bake(1300, 300, (g) => {
      rr(g, -10, 220, 1320, 80, 10); fs(g, STONE, 8); g.fillStyle = "rgba(160,130,100,.35)"; g.fillRect(0, 262, 1300, 10);
      railing(g, 0, 80, 1300, 140, 16, 7, IRONL);
      for (let k = 0; k <= 4; k++) { const x = k * 325; rr(g, x - 26, 50, 52, 176, 10); fs(g, STONE, 7); circ(g, x, 40, 22); fs(g, GOLD, 6); }
    }, 1);
  }
  // the spiral ramp's core: brick with tall arched lit windows and stone bands (panels side by side make one wall)
  const CORE = { w: 2300, h: 2600 };
  function corePanel(v) {
    return bake(CORE.w / 2, CORE.h / 2, (g) => {
      const w = CORE.w / 2, h = CORE.h / 2;
      g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      bricks(g, 0, 0, w, h, 26, v ? ROSEB : BRICK, v ? "#e8a29c" : BRICKL, v ? ROSEBD : BRICKD, 6, 90 + v);
      for (const y of [300, 760]) { g.fillStyle = STONE; g.fillRect(0, y, w, 34); g.fillStyle = "rgba(160,130,100,.5)"; g.fillRect(0, y + 28, w, 6); }
      seed = 95 + v;
      for (const x of [140, 560, 980]) for (const y of [380, 840]) win(g, x - 70, y, 140, 300, rnd() < 0.85 ? (rnd() < 0.3 ? 2 : 1) : 0, 6, 1, rnd() < 0.3 ? 1 : 0);
      if (v) { rr(g, 380, 100, 380, 140, 20); fs(g, "#3f6a9a", 8); words(g, "Spiral Ramp", 570, 172, 330, 64, CREAM); }
      else lights(g, 20, 90, w - 20, 90, 70, 12, 18, 6, null);
      g.fillStyle = "rgba(29,35,82,.4)"; g.fillRect(0, h - 140, w, 140);
      g.restore();
    }, 1);
  }
  // the spiral's outer rail: a steel rail on posts with string lights; the city far below past it
  function spiralRail() {
    return bake(1300, 420, (g) => {
      for (const x of [60, 650, 1240]) { rr(g, x - 20, 100, 40, 320, 8); fs(g, IRONL, 7); circ(g, x, 96, 20); fs(g, GOLD, 6); }
      for (const y of [150, 270]) { rr(g, -10, y - 14, 1320, 28, 12); fs(g, "#8a92c8", 7); }
      lights(g, 60, 120, 650, 120, 60, 9, 16, 6, null); lights(g, 650, 120, 1240, 120, 60, 9, 16, 6, null);
    }, 1);
  }
  // the waterfront promenade's railing: cast iron with scrolls, a stone post
  function promRail() {
    return bake(1300, 380, (g) => {
      rr(g, -10, 320, 1320, 60, 8); fs(g, STONE, 7);
      railing(g, 0, 150, 1300, 170, 18, 6, IRON);
      for (let k = 0; k < 6; k++) { const x = 108 + k * 216; g.beginPath(); g.arc(x - 26, 240, 26, -Math.PI / 2, Math.PI); g.arc(x + 26, 240, 26, 0, Math.PI * 1.5, true); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); }
      for (const x of [0, 1300]) { rr(g, x - 34, 110, 68, 220, 10); fs(g, STONE, 7); rr(g, x - 44, 96, 88, 26, 8); fs(g, STONED, 6); }
    }, 1);
  }
  // a painted signboard on two iron posts, lit by a little lamp
  function signBoard(a, b, w, h, col, deco) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 8, w * 0.38, 8);
      for (const x of [w * 0.2, w * 0.8]) { rr(g, x - 9, h * 0.4, 18, h * 0.58, 6); fs(g, IRON, 5); }
      rr(g, 12, 18, w - 24, h * 0.56, 22); fs(g, col || "#3f6a9a", 7); rr(g, 24, 30, w - 48, h * 0.56 - 24, 14); fs(g, null, 2.5);
      g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, 30, 36, w - 60, h * 0.56 - 36, 10); g.stroke();
      words(g, a, w / 2, h * 0.24, w - 90, h * 0.15, CREAM); if (b) words(g, b, w / 2, h * 0.43, w - 100, h * 0.1, GOLDL);
      if (deco) deco(g);
    });
  }

  // ---------- THE TWINKLE GATE (1600 x 1500, for 6400 world: 1 px = 4 units): brick piers with stone caps and lanterns,
  // a wrought-iron arch over the road lit with fairy lights, the city's sign with its stars ----------
  const GATE = { w: 1600, h: 1500, bulbs: [], lamps: [[150, 560], [1450, 560]] };
  function gate() {
    GATE.bulbs = [];
    return bake(GATE.w, GATE.h, (g) => {
      const pier = (x) => {
        g.save(); rr(g, x - 110, 640, 220, 860, 14); g.clip(); bricks(g, x - 110, 640, 220, 860, 30, BRICK, BRICKL, BRICKD, 7, x); g.fillStyle = "rgba(40,30,80,.2)"; g.fillRect(x + 40, 640, 70, 860); g.restore();
        rr(g, x - 110, 640, 220, 860, 14); fs(g, null, 9);
        for (const y of [900, 1180]) { rr(g, x - 122, y, 244, 34, 8); fs(g, STONE, 7); }
        rr(g, x - 136, 600, 272, 60, 12); fs(g, STONE, 8); rr(g, x - 100, 540, 200, 70, 12); fs(g, STONED, 8);
        circ(g, x, 500, 54); fs(g, GOLD, 8); A.star(g, x, 500, 32, 14); fs(g, CREAM, 4);
        g.save(); rr(g, x - 60, 1000, 120, 150, 50); g.clip(); g.fillStyle = WIN; g.fillRect(x - 60, 1000, 120, 150); g.restore(); rr(g, x - 60, 1000, 120, 150, 50); fs(g, null, 6);
      };
      pier(150); pier(1450);
      // the iron arch: two curved ribs with scrollwork between, fairy lights along the lower rib
      const arc = (r, lw, col) => { g.beginPath(); g.arc(800, 1080, r, Math.PI * 1.03, Math.PI * 1.97); g.strokeStyle = O; g.lineWidth = lw + 8; g.stroke(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
      arc(700, 26, IRONL); arc(800, 30, IRONL);
      for (let k = 0; k <= 14; k++) { const a = Math.PI * (1.06 + k * 0.064), x1 = 800 + Math.cos(a) * 700, y1 = 1080 + Math.sin(a) * 700, x2 = 800 + Math.cos(a) * 800, y2 = 1080 + Math.sin(a) * 800;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 6; g.stroke();
        if (k % 2) { circ(g, (x1 + x2) / 2, (y1 + y2) / 2, 18); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); } }
      for (let k = 0; k <= 30; k++) { const a = Math.PI * (1.05 + k * 0.03), x = 800 + Math.cos(a) * 690, y = 1080 + Math.sin(a) * 690 + 14; circ(g, x, y, 13); fs(g, BULB[k % 5], 4); GATE.bulbs.push([x, y, k % 5]); }
      // the sign: a scalloped navy board with gold letters, stars and a little crescent moon
      g.beginPath(); g.moveTo(420, 210); for (let k = 0; k <= 8; k++) g.quadraticCurveTo(420 + k * 95 - 47, k % 2 ? 160 : 190, 420 + k * 95, 210); g.lineTo(1180, 410); g.lineTo(420, 410); g.closePath(); fs(g, "#2f4a8a", 10);
      rr(g, 450, 230, 700, 160, 20); fs(g, null, 4); g.strokeStyle = GOLD; g.lineWidth = 5; rr(g, 466, 244, 668, 132, 14); g.stroke();
      words(g, "Twinkle City", 800, 312, 560, 104, GOLDL);
      for (const [x, y, r] of [[500, 190, 26], [1100, 190, 26], [800, 130, 34]]) { A.star(g, x, y, r, r * 0.45); fs(g, GOLDL, 5); }
      g.beginPath(); g.arc(560, 120, 40, 0.6, Math.PI * 1.6); g.arc(578, 108, 32, Math.PI * 1.55, 0.7, true); g.closePath(); fs(g, CREAM, 5);
      for (const x of [480, 1120]) { g.beginPath(); g.moveTo(x, 410); g.lineTo(x, 470); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); }
      for (const [x, y] of GATE.lamps) { g.beginPath(); g.moveTo(x, 640); g.lineTo(x, 600); g.stroke(); }
    }, 1);
  }
  // a pergola over the garden road (1300 x 1100, 5200 world): timber posts and beams, climbing roses, fairy lights
  const PERG = { w: 1300, h: 1100, bulbs: [] };
  function pergola() {
    PERG.bulbs = [];
    return bake(PERG.w, PERG.h, (g) => {
      for (const x of [70, 1230]) {
        rr(g, x - 40, 300, 80, 800, 12); fs(g, WOOD, 8); g.fillStyle = WOODD; g.fillRect(x + 12, 306, 20, 790);
        rr(g, x - 60, 1040, 120, 60, 10); fs(g, STONE, 7);
        // roses climbing the post
        g.beginPath(); g.moveTo(x, 1040); for (let k = 0; k < 9; k++) g.quadraticCurveTo(x + (k % 2 ? 46 : -46), 1000 - k * 80, x + (k % 2 ? -10 : 10), 960 - k * 80); g.strokeStyle = LEAFD; g.lineWidth = 8; g.stroke();
        for (let k = 0; k < 10; k++) { const ly = 1000 - k * 72, lx = x + (k % 2 ? 30 : -30); ell(g, lx, ly, 26, 15, k % 2 ? 0.5 : -0.5); fs(g, k % 3 ? LEAF : LEAFL, 4); if (k % 2) { circ(g, lx + 8, ly - 14, 14); fs(g, k % 4 === 1 ? ROSE : CORAL, 4); circ(g, lx + 8, ly - 14, 5); g.fillStyle = "#fff0b8"; g.fill(); } }
      }
      // the beams: a big cross beam, little rafters poking out, a wreath of leaves and roses along it
      rr(g, 0, 260, 1300, 60, 12); fs(g, WOODL, 8);
      for (let x = 30; x < 1300; x += 104) { rr(g, x - 14, 230, 28, 110, 8); fs(g, WOOD, 6); }
      rr(g, 20, 330, 1260, 40, 10); fs(g, WOOD, 7);
      seed = 61; for (let x = 40; x < 1270; x += 46) { ell(g, x, 380 + rnd() * 20, 34, 20, rnd() - 0.5); fs(g, rnd() < 0.5 ? LEAF : LEAFL, 4); if (rnd() < 0.35) { circ(g, x + 8, 372, 13); fs(g, rnd() < 0.5 ? ROSE : CORAL, 4); } }
      lights(g, 110, 400, 650, 400, 110, 11, 15, 5, PERG.bulbs); lights(g, 650, 400, 1190, 400, 110, 11, 15, 5, PERG.bulbs);
      // a hanging paper lantern in the middle
      g.beginPath(); g.moveTo(650, 370); g.lineTo(650, 470); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); paperLantern(g, 650, 470, 110, "#ff8a7a", 5);
    }, 1);
  }
  // the roof-garden cafes, each a little pavilion with its warm painted sign (no neon), windows lit, an awning, tables
  // with lanterns (1200 x 1000, for 3600 world)
  const SHOP = { w: 1200, h: 1000, bulbs: [[], [], []], lamps: [] };
  function shop(v) {
    const NAMES = [["Moonbeam Bakery", "#c46a5a"], ["Starlight Tea House", "#3f8a7a"], ["Lantern Books", "#3f5a9a"]];
    const [name, col] = NAMES[v];
    SHOP.bulbs[v] = [];
    return bake(SHOP.w, SHOP.h, (g) => {
      shadow(g, 600, 990, 520, 14);
      // the pavilion: a stone-and-timber cabin, big lit windows with their shapes, a door
      g.save(); rr(g, 150, 430, 900, 560, 12); g.clip();
      if (v === 1) { g.fillStyle = "#f3e3c8"; g.fillRect(150, 430, 900, 560); for (let x = 150; x < 1050; x += 150) { g.fillStyle = WOODD; g.fillRect(x, 430, 22, 560); } }
      else bricks(g, 150, 430, 900, 560, 30, v ? "#b9a0d0" : HONEY, v ? "#cbb4e0" : "#e6b47e", v ? "#9a82b8" : HONEYD, 6, 120 + v);
      g.restore(); rr(g, 150, 430, 900, 560, 12); fs(g, null, 8);
      for (const x of [200, 760]) { win(g, x, 600, 240, 260, 1, 7, v === 2 ? 1 : 0, 0); }
      g.save(); rr(g, 200, 600, 240, 260, 10); g.clip();
      if (v === 0) { for (let k = 0; k < 3; k++) { rr(g, 220 + k * 72, 780, 56, 40, 14); fs(g, "#e0a060", 4); } ell(g, 320, 720, 50, 30); fs(g, "#f0c08a", 4); }   // loaves and a cake
      else if (v === 1) { for (let k = 0; k < 3; k++) { rr(g, 230 + k * 70, 780, 46, 40, 10); fs(g, CREAM, 4); g.beginPath(); g.arc(276 + k * 70, 800, 10, -1.4, 1.4); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); } }   // teacups
      else { for (let k = 0; k < 8; k++) { rr(g, 214 + k * 27, 700 + (k % 3) * 6, 22, 100 - (k % 3) * 6, 3); fs(g, LANT_COLS[k % 6], 3); } }   // books on a shelf
      g.restore();
      rr(g, 520, 640, 160, 350, 70); fs(g, WOODD, 7); circ(g, 650, 820, 9); fs(g, GOLD, 3);
      g.save(); rr(g, 540, 660, 120, 120, 60); g.clip(); g.fillStyle = WINL; g.fillRect(540, 660, 120, 120); g.restore(); rr(g, 540, 660, 120, 120, 60); fs(g, null, 5);
      // the awning: scalloped, in the shop's colour and cream (a purposeful stripe)
      g.beginPath(); g.moveTo(130, 540); g.lineTo(190, 430); g.lineTo(1010, 430); g.lineTo(1070, 540); for (let k = 12; k >= 0; k--) g.quadraticCurveTo(130 + k * 78.3 + 39, 580, 130 + k * 78.3, 540); g.closePath(); g.fillStyle = CREAM; g.fill();
      g.save(); g.clip(); for (let k = 0; k < 13; k += 2) { g.beginPath(); g.moveTo(190 + k * 63, 430); g.lineTo(130 + k * 78.3, 560); g.lineTo(130 + (k + 1) * 78.3, 560); g.lineTo(190 + (k + 1) * 63, 430); g.closePath(); g.fillStyle = col; g.fill(); } g.restore();
      g.beginPath(); g.moveTo(130, 540); g.lineTo(190, 430); g.lineTo(1010, 430); g.lineTo(1070, 540); for (let k = 12; k >= 0; k--) g.quadraticCurveTo(130 + k * 78.3 + 39, 580, 130 + k * 78.3, 540); g.closePath(); fs(g, null, 7);
      // the roof and the sign board: painted letters with a picture, gold edges, lamps on little arms over it
      g.beginPath(); g.moveTo(110, 434); g.lineTo(600, 250); g.lineTo(1090, 434); g.closePath(); fs(g, v === 1 ? "#3f8a7a" : SLATE, 8);
      rr(g, 260, 120, 680, 190, 28); fs(g, col, 9); rr(g, 280, 140, 640, 150, 18); fs(g, null, 3); g.strokeStyle = GOLDL; g.lineWidth = 5; rr(g, 292, 152, 616, 126, 12); g.stroke();
      words(g, name, 650, 215, 470, 66, CREAM);
      const ix = 345, iy = 215;   // the picture: a loaf, a teacup, a book
      if (v === 0) { g.beginPath(); g.moveTo(ix - 40, iy + 24); g.quadraticCurveTo(ix - 46, iy - 34, ix, iy - 34); g.quadraticCurveTo(ix + 46, iy - 34, ix + 40, iy + 24); g.closePath(); fs(g, "#f0b46a", 5); for (const d of [-16, 0, 16]) { g.beginPath(); g.moveTo(ix + d - 8, iy - 14); g.lineTo(ix + d + 8, iy - 24); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); } }
      else if (v === 1) { rr(g, ix - 34, iy - 20, 60, 44, 14); fs(g, CREAM, 5); g.beginPath(); g.arc(ix + 30, iy, 13, -1.4, 1.4); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); ell(g, ix - 4, iy + 28, 46, 9); fs(g, CREAM, 4); for (const d of [-12, 4]) { g.beginPath(); g.moveTo(ix + d, iy - 28); g.quadraticCurveTo(ix + d + 10, iy - 40, ix + d, iy - 54); g.strokeStyle = CREAM; g.lineWidth = 4; g.stroke(); } }
      else { g.beginPath(); g.moveTo(ix - 44, iy - 26); g.quadraticCurveTo(ix - 20, iy - 34, ix, iy - 22); g.quadraticCurveTo(ix + 20, iy - 34, ix + 44, iy - 26); g.lineTo(ix + 44, iy + 26); g.quadraticCurveTo(ix + 20, iy + 16, ix, iy + 28); g.quadraticCurveTo(ix - 20, iy + 16, ix - 44, iy + 26); g.closePath(); fs(g, CREAM, 5); g.beginPath(); g.moveTo(ix, iy - 22); g.lineTo(ix, iy + 28); g.stroke(); }
      for (const x of [360, 600, 840]) { g.beginPath(); g.moveTo(x, 120); g.quadraticCurveTo(x, 80, x + 30, 80); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); rr(g, x + 16, 80, 30, 20, 6); fs(g, GOLD, 4); }
      SHOP.lamps = [[391, 104], [631, 104], [871, 104]];
      // fairy lights along the eaves
      lights(g, 150, 440, 600, 440, 46, 9, 12, 4, SHOP.bulbs[v]); lights(g, 600, 440, 1050, 440, 46, 9, 12, 4, SHOP.bulbs[v]);
      // two cafe tables out front, each with a little lantern
      for (const x of [70, 1130]) { rr(g, x - 60, 860, 120, 18, 6); fs(g, WOODL, 5); rr(g, x - 8, 876, 16, 110, 4); fs(g, IRON, 4); rr(g, x - 40, 980, 80, 12, 4); fs(g, IRON, 4); paperLantern(g, x, 790, 70, LANT_COLS[(x / 70 + v) % 6 | 0], 4); }
    }, 1);
  }
  // the Grand Hotel's sign: big letters on a steel lattice frame, bulbs all round (a warm marquee, no neon)
  const HOTEL = { w: 1400, h: 700, bulbs: [] };
  function hotelSign() {
    HOTEL.bulbs = [];
    return bake(HOTEL.w, HOTEL.h, (g) => {
      shadow(g, 700, 692, 520, 8);
      // the stand: two stout posts with a lattice panel between them, in two woods
      rr(g, 330, 396, 740, 214, 12); fs(g, "#5a3a5a", 8);
      g.save(); rr(g, 330, 396, 740, 214, 12); g.clip();
      for (const [d, c] of [[1, WOODD], [-1, WOOD]]) { g.beginPath(); for (let x = -200; x < 1600; x += 70) { g.moveTo(x, 396); g.lineTo(x + d * 214, 610); } g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = c; g.lineWidth = 14; g.stroke(); }
      g.restore();
      rr(g, 330, 396, 740, 214, 12); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 12; g.stroke();
      for (const x of [290, 1110]) {
        rr(g, x - 44, 380, 88, 300, 10); g.fillStyle = WOODL; g.fill(); g.save(); g.clip(); g.fillStyle = WOOD; g.fillRect(x + 6, 370, 60, 320); g.restore(); fs(g, null, 9);
        rr(g, x - 60, 660, 120, 36, 8); fs(g, STONED, 8); rr(g, x - 52, 470, 104, 24, 6); fs(g, GOLD, 6);
      }
      rr(g, 60, 80, 1280, 320, 40); fs(g, "#8a3a5a", 10); rr(g, 86, 106, 1228, 268, 28); fs(g, null, 4);
      for (let k = 0; k < 32; k++) { const t = k / 32, p = t < 0.5 ? [86 + t * 2 * 1228, 106] : [86 + (1 - (t - 0.5) * 2) * 1228, 374]; circ(g, p[0], p[1], 14); fs(g, BULB[k % 2 ? 0 : 1], 4); HOTEL.bulbs.push([p[0], p[1], k % 2 ? 0 : 1]); }
      words(g, "GRAND HOTEL", 700, 230, 1060, 150, GOLDL);
      for (const x of [140, 1260]) { A.star(g, x, 240, 40, 18); fs(g, GOLDL, 5); }
    }, 1);
  }
  // bunting strung across an alley: little flags in warm colours on a sagging cord between two posts
  function bunting() {
    return bake(1800, 700, (g) => {
      for (const x of [60, 1740]) { rr(g, x - 16, 60, 32, 640, 8); fs(g, IRON, 6); circ(g, x, 54, 18); fs(g, GOLD, 5); }
      for (const [y, s] of [[110, 120], [230, 90]]) {
        g.beginPath(); g.moveTo(60, y); g.quadraticCurveTo(900, y + s * 2, 1740, y); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        for (let k = 1; k < 22; k++) { const t = k / 22, x = (1 - t) * (1 - t) * 60 + 2 * t * (1 - t) * 900 + t * t * 1740, yy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + s * 2) + t * t * y;
          g.beginPath(); g.moveTo(x - 30, yy); g.lineTo(x + 30, yy); g.lineTo(x, yy + 66); g.closePath(); fs(g, LANT_COLS[k % 6], 5); }
      }
    }, 1);
  }

  // ---------- THE GLASS SKYBRIDGE ----------
  // a tower's face with the round portal the bridge runs into (1800 x 1900, for 9000 world: 1 px = 5 units); v 1 is
  // the far tower, seen as you leave
  const PORT = { w: 1800, h: 1900, hw: 380, spring: 1300 };
  const PINFO = [{ wins: [] }, { wins: [] }];
  function portal(v) {
    return bake(PORT.w, PORT.h, (g) => {
      const C = PORT.w / 2, hw = PORT.hw, sp = PORT.spring, base = PORT.h;
      const face = () => { g.beginPath(); g.rect(0, 0, PORT.w, base); g.moveTo(C + hw, base); g.lineTo(C + hw, sp); g.arc(C, sp, hw, 0, Math.PI, true); g.lineTo(C - hw, base); g.closePath(); };
      g.save(); face(); g.clip("evenodd");
      stones(g, 0, 0, PORT.w, base, 60, v ? "#d9c6e0" : STONE, v ? "#b9a6c8" : STONED, 8, 140 + v);
      // tall piers with deco fins, and a grid of lit windows all the way up
      for (let x = 60; x < PORT.w; x += 240) { g.fillStyle = "rgba(160,130,110,.25)"; g.fillRect(x, 0, 40, base); }
      seed = 150 + v;
      PINFO[v].wins = [];
      for (let y = 80; y < base - 60; y += 150) for (let x = 120; x < PORT.w - 100; x += 120) {
        if (Math.abs(x + 30 - C) < hw + 110 && y + 110 > sp - hw - 80) continue;
        const lit = rnd() < 0.7 ? (rnd() < 0.2 ? 2 : 1) : 0; win(g, x, y, 60, 100, lit, 5, 0, lit && rnd() < 0.25 ? 1 + ((rnd() * 3) | 0) : 0);
        if (rnd() < 0.12) PINFO[v].wins.push([x, y, 60, 100, lit]);
      }
      g.fillStyle = "rgba(29,35,82,.25)"; g.fillRect(0, base - 300, PORT.w, 300);
      g.restore();
      // the portal's deep reveal and its gold ring of lights, a clock-like roundel over it
      g.beginPath(); g.arc(C, sp, hw, Math.PI, 0); g.lineTo(C + hw, base); g.lineTo(C + hw - 50, base); g.lineTo(C + hw - 50, sp); g.arc(C, sp, hw - 50, 0, Math.PI, true); g.lineTo(C - hw + 50, base); g.lineTo(C - hw, base); g.closePath(); fs(g, "#8a92c8", 8);
      g.beginPath(); g.arc(C, sp, hw + 60, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 64; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 50; g.stroke();
      for (let k = 0; k <= 16; k++) { const a = Math.PI + k * Math.PI / 16; circ(g, C + Math.cos(a) * (hw + 60), sp + Math.sin(a) * (hw + 60), 13); fs(g, BULB[k % 2 ? 0 : 1], 4); }
      rr(g, C - 260, sp - hw - 290, 520, 150, 26); fs(g, "#2f4a8a", 9); words(g, v ? "Twinkle Tower" : "Skybridge", C, sp - hw - 214, 440, 86, GOLDL);
      // the roof: a stepped top with gold, a little flag mast
      g.strokeStyle = O; g.lineWidth = 10; g.strokeRect(5, 5, PORT.w - 10, base);
      for (let x = 0; x < PORT.w; x += 150) { rr(g, x + 10, -6, 130, 40, 8); fs(g, GOLD, 6); }
    }, 1);
  }
  // a rib of the glass tube (1000 x 860, for 4000 world: 1 px = 4 units): a steel arch with gold rivets, a band of glass
  // either side (see-through), lights along its foot; v 1 has a hanging lantern
  const RIB = { w: 1000, h: 860, hw: 440, spring: 620 };
  function rib(v) {
    return bake(RIB.w, RIB.h, (g) => {
      const C = RIB.w / 2, hw = RIB.hw, sp = RIB.spring, b = RIB.h;
      // the glass: a pale blue band with a shine (see-through)
      g.beginPath(); g.moveTo(C - hw - 40, b); g.lineTo(C - hw - 40, sp); g.arc(C, sp, hw + 40, Math.PI, 0); g.lineTo(C + hw + 40, b); g.lineTo(C + hw + 6, b); g.lineTo(C + hw + 6, sp); g.arc(C, sp, hw + 6, 0, Math.PI, true); g.lineTo(C - hw - 6, b); g.closePath();
      g.fillStyle = "rgba(170,225,255,.28)"; g.fill();
      g.beginPath(); g.arc(C, sp, hw + 24, Math.PI * 1.15, Math.PI * 1.38); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 10; g.stroke();
      // the steel arch
      g.beginPath(); g.moveTo(C - hw - 60, b); g.lineTo(C - hw - 60, sp); g.arc(C, sp, hw + 60, Math.PI, 0); g.lineTo(C + hw + 60, b); g.lineTo(C + hw + 40, b); g.lineTo(C + hw + 40, sp); g.arc(C, sp, hw + 40, 0, Math.PI, true); g.lineTo(C - hw - 40, b); g.closePath(); fs(g, "#8a92c8", 6);
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k * Math.PI / 12; circ(g, C + Math.cos(a) * (hw + 50), sp + Math.sin(a) * (hw + 50), 4.5); g.fillStyle = GOLDL; g.fill(); }
      for (const d of [-1, 1]) { for (let y = sp + 20; y < b; y += 60) { circ(g, C + d * (hw + 50), y, 4.5); g.fillStyle = GOLDL; g.fill(); } rr(g, C + d * (hw + 50) - 34, b - 40, 68, 40, 6); fs(g, IRON, 5); }
      // the little lights along the foot of the glass, both sides
      for (const d of [-1, 1]) { circ(g, C + d * (hw + 20), b - 60, 9); fs(g, d < 0 ? "#ffe58a" : "#9fe6cf", 3); }
      if (v) { g.beginPath(); g.moveTo(C, sp - hw - 40); g.lineTo(C, sp - hw + 50); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); paperLantern(g, C, sp - hw + 50, 70, LANT_COLS[1], 4); }
    }, 1);
  }

  // ---------- THE CLOCK TOWER: drawn beside you all the way round its ring (and seen from the skybridge as you come) ----
  // 760 x 1960 (drawn at screen size): brick with stone quoins, a tall lit window band, a belfry with its bell, the big
  // clock faces lit from inside (the real time: hands drawn live), a copper spire with a gold star
  const CT = { w: 760, h: 1960, clock: [380, 760, 190], bell: [380, 470], wins: [] };
  function clockTower() {
    return bake(CT.w, CT.h, (g) => {
      const C = CT.w / 2;
      // the shaft
      g.save(); rr(g, 150, 900, 460, 1060, 10); g.clip(); bricks(g, 150, 900, 460, 1060, 30, BRICK, BRICKL, BRICKD, 7, 201);
      g.fillStyle = "rgba(40,30,80,.18)"; g.fillRect(470, 900, 140, 1060); g.restore();
      rr(g, 150, 900, 460, 1060, 10); fs(g, null, 10);
      for (const x of [150, 560]) for (let y = 920; y < 1960; y += 90) { rr(g, x - 10, y, 60, 46, 6); fs(g, STONE, 5); }   // quoins
      CT.wins = [];
      for (let y = 1000; y < 1880; y += 220) for (const x of [250, 450]) { win(g, x - 40, y, 80, 150, 2, 6, 1, 0); CT.wins.push([x, y]); }
      // the clock stage: a wider stone block with the big face (the face itself is drawn live, lit)
      rr(g, 90, 540, 580, 380, 18); g.save(); rr(g, 90, 540, 580, 380, 18); g.clip(); stones(g, 90, 540, 580, 380, 48, STONE, STONED, 7, 202); g.restore(); rr(g, 90, 540, 580, 380, 18); fs(g, null, 10);
      rr(g, 70, 900, 620, 40, 12); fs(g, STONED, 8); rr(g, 70, 520, 620, 40, 12); fs(g, STONED, 8);
      circ(g, C, CT.clock[1], CT.clock[2] + 30); fs(g, GOLD, 10);
      for (const d of [-1, 1]) { circ(g, C + d * 250, 860, 20); fs(g, GOLDL, 5); }
      // the belfry: arches, the bell inside (it swings live), little lamps
      rr(g, 140, 330, 480, 200, 14); fs(g, STONE, 9);
      for (const x of [215, 380, 545]) { g.beginPath(); g.moveTo(x - 55, 520); g.lineTo(x - 55, 410); g.arc(x, 410, 55, Math.PI, 0); g.lineTo(x + 55, 520); g.closePath(); fs(g, x === 380 ? WIN : "#5a4a7a", 7); }
      railing(g, 150, 470, 460, 50, 12, 4, IRONL);
      // the spire: copper, ribbed, a gold ball and star
      g.beginPath(); g.moveTo(110, 340); g.lineTo(C, 60); g.lineTo(650, 340); g.closePath(); g.fillStyle = COPPER; g.fill();
      g.save(); g.clip(); g.strokeStyle = COPPERD; g.lineWidth = 7; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(C + k * 66, 340); g.lineTo(C, 60); g.stroke(); } for (let y = 120; y < 340; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(CT.w, y); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(110, 340); g.lineTo(C, 60); g.lineTo(650, 340); g.closePath(); fs(g, null, 10);
      rr(g, 90, 324, 580, 30, 10); fs(g, GOLD, 8);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(C + d * 150, 330); g.lineTo(C + d * 150, 230); g.lineTo(C + d * 190, 330); g.closePath(); fs(g, COPPER, 6); }
      circ(g, C, 56, 22); fs(g, GOLDL, 7); g.beginPath(); g.moveTo(C, 36); g.lineTo(C, 16); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
    }, 1);
  }
  // the clock face, lit from inside (cream glowing, gold numerals)
  function litDial(r) {
    return bake(r * 2 + 20, r * 2 + 20, (g) => {
      const c = r + 10;
      circ(g, c, c, r); g.fillStyle = "#fff3c4"; g.fill(); g.strokeStyle = O; g.lineWidth = Math.max(4, r * 0.06); g.stroke();
      circ(g, c, c, r * 0.86); g.strokeStyle = "rgba(230,170,70,.6)"; g.lineWidth = r * 0.03; g.stroke();
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.save(); g.translate(c + Math.sin(a) * r * 0.74, c - Math.cos(a) * r * 0.74); g.rotate(a); rr(g, -r * (k % 3 ? 0.025 : 0.045), -r * 0.08, r * (k % 3 ? 0.05 : 0.09), r * 0.16, r * 0.02); g.fillStyle = k % 3 ? GOLDD : O; g.fill(); g.restore(); }
      for (let k = 0; k < 60; k++) { if (k % 5 === 0) continue; const a = k * Math.PI / 30; circ(g, c + Math.sin(a) * r * 0.9, c - Math.cos(a) * r * 0.9, r * 0.012); g.fillStyle = O; g.fill(); }
    }, 1);
  }

  // ---------- the waterfront ----------
  // THE FERRIS WHEEL (1500 x 1650 for 9000 world: 1 px = 6 units): a white steel wheel on a gold A-frame on its own pier;
  // the rim and spokes turn live, the gondolas hang level, the bulbs round the rim chase in colours
  const WH = { w: 1500, h: 1650, hub: [750, 760], r: 620, n: 16 };
  // a tapered two-tone girder from (x1, y1) to (x2, y2), w1 to w2 wide: lit left half, shaded right half, rivets
  function girder(g, x1, y1, x2, y2, w1, w2, cl, cd, lw) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const poly = (a, b) => { g.beginPath(); g.moveTo(x1 + nx * w1 * a, y1 + ny * w1 * a); g.lineTo(x2 + nx * w2 * a, y2 + ny * w2 * a); g.lineTo(x2 + nx * w2 * b, y2 + ny * w2 * b); g.lineTo(x1 + nx * w1 * b, y1 + ny * w1 * b); g.closePath(); };
    poly(-0.5, 0.5); g.fillStyle = cl; g.fill(); poly(nx > 0 ? 0 : -0.5, nx > 0 ? 0.5 : 0); g.fillStyle = cd; g.fill(); poly(-0.5, 0.5); fs(g, null, lw);
    for (let t = 0.1; t < 0.95; t += 0.12) { circ(g, x1 + dx * t, y1 + dy * t, Math.max(3, lw * 0.45)); g.fillStyle = tone(cd, -0.25); g.fill(); }
  }
  function wheelBase() {
    return bake(WH.w, WH.h, (g) => {
      const [HX, HY] = WH.hub;
      // the pier: timber piles in the water, a cross beam, a boarded deck
      for (let x = 150; x < 1380; x += 130) { rr(g, x - 20, 1550, 40, 100, 6); g.fillStyle = WOODD; g.fill(); g.save(); g.clip(); g.fillStyle = "#7f532e"; g.fillRect(x + 4, 1550, 20, 100); g.fillStyle = "#3a3f70"; g.fillRect(x - 20, 1618, 40, 8); g.restore(); fs(g, null, 7); }
      rr(g, 110, 1548, 1280, 26, 6); fs(g, WOODD, 7);
      rr(g, 100, 1488, 1300, 66, 10); g.fillStyle = WOOD; g.fill(); g.save(); g.clip(); g.fillStyle = WOODL; g.fillRect(100, 1488, 1300, 18);
      for (let r = 0; r < 2; r++) for (let x = 100 + r * 60; x < 1400; x += 120 + (r * 37 % 40)) { g.fillStyle = WOODD; g.fillRect(x, 1506 + r * 24, 6, 24); }
      g.fillStyle = WOODD; g.fillRect(100, 1529, 1300, 5); g.restore();
      rr(g, 100, 1488, 1300, 66, 10); fs(g, null, 8);
      // the stone footings and the A-frame: outer and inner girder legs each side, cross braces between them, a tie beam
      for (const d of [-1, 1]) for (const fx of [HX + d * 420, HX + d * 210]) { rr(g, fx - 74, 1450, 148, 44, 8); g.fillStyle = STONE; g.fill(); g.save(); g.clip(); g.fillStyle = STONED; g.fillRect(fx - 74, 1476, 148, 20); g.restore(); fs(g, null, 7); }
      for (const d of [-1, 1]) {
        for (let k = 0; k < 4; k++) {   // the braces: zig-zags between the two legs
          const t0 = 0.22 + k * 0.19, t1 = t0 + 0.19, P = (t, o) => [HX + d * 24 + (d * (o ? 420 : 210)) * t, HY + (1460 - HY) * t];
          const a = P(t0, k % 2), b = P(t1, 1 - k % 2);
          girder(g, a[0], a[1], b[0], b[1], 34, 34, GOLD, GOLDD, 8);
        }
        girder(g, HX + d * 30, HY, HX + d * 420, 1460, 70, 110, GOLD, GOLDD, 10);
        girder(g, HX + d * 30, HY, HX + d * 210, 1460, 54, 84, GOLDL, GOLD, 9);
      }
      girder(g, HX - 330, 1250, HX + 330, 1250, 46, 46, GOLD, GOLDD, 9);
      // the ticket booth: a peaked roof, a scalloped awning over its window, a painted board
      const bx = 1236, bw = 156;
      rr(g, bx, 1330, bw, 160, 12); g.fillStyle = "#d96a7a"; g.fill(); g.save(); g.clip(); g.fillStyle = "#bf5468"; g.fillRect(bx + bw - 36, 1320, 50, 180); g.restore(); fs(g, null, 8);
      rr(g, bx + 22, 1374, bw - 44, 66, 8); fs(g, WIN, 6); g.beginPath(); g.moveTo(bx + bw / 2, 1374); g.lineTo(bx + bw / 2, 1440); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, bx + 12, 1440, bw - 24, 16, 5); fs(g, WOODL, 6);
      g.beginPath(); g.moveTo(bx + 4, 1350); for (let k = 0; k < 5; k++) { const x0 = bx + 4 + k * (bw - 8) / 5; g.quadraticCurveTo(x0 + (bw - 8) / 10, 1384, x0 + (bw - 8) / 5, 1350); } g.lineTo(bx + bw - 4, 1336); g.lineTo(bx + 4, 1336); g.closePath(); fs(g, CREAM, 6);
      g.beginPath(); g.moveTo(bx - 14, 1340); g.lineTo(bx + bw / 2, 1266); g.lineTo(bx + bw + 14, 1340); g.closePath(); g.fillStyle = CORAL; g.fill(); g.save(); g.clip(); g.fillStyle = "#d9604f"; g.fillRect(bx + bw / 2, 1250, 120, 100); g.restore(); fs(g, null, 8);
      circ(g, bx + bw / 2, 1262, 11); fs(g, GOLD, 5);
      rr(g, bx + 18, 1460, bw - 36, 26, 6); fs(g, "#2f4a8a", 5); words(g, "Tickets", bx + bw / 2, 1473, bw - 50, 22, GOLDL);
      // the gold hub cap where the rim turns, with its bolts
      circ(g, HX, HY, 58); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); circ(g, HX + 16, HY + 16, 58); g.fillStyle = GOLDD; g.fill(); g.restore(); fs(g, null, 9);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; circ(g, HX + Math.cos(a) * 38, HY + Math.sin(a) * 38, 7); fs(g, GOLDL, 3); }
      circ(g, HX, HY, 18); fs(g, GOLDL, 5);
    }, 1);
  }
  function wheelRim() {
    const R = WH.r, s = R * 2 + 80, RI = R * 0.86, LL = "#c9b4ec", LD = "#9d86cc";
    return bake(s, s, (g) => {
      const c = s / 2, ring = (r, w, col) => { circ(g, c, c, r); g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
      // chunky spokes, each a lit and a shaded stroke
      for (let k = 0; k < WH.n; k++) { const a = k * Math.PI * 2 / WH.n, ex = c + Math.cos(a) * RI, ey = c + Math.sin(a) * RI;
        g.beginPath(); g.moveTo(c, c); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = LD; g.lineWidth = 18; g.stroke(); g.strokeStyle = LL; g.lineWidth = 8; g.stroke(); }
      // the lattice between the two rims
      g.beginPath(); for (let k = 0; k < WH.n * 2; k++) { const a = k * Math.PI / WH.n, b = a + Math.PI / WH.n; g.moveTo(c + Math.cos(a) * (k % 2 ? RI : R), c + Math.sin(a) * (k % 2 ? RI : R)); g.lineTo(c + Math.cos(b) * (k % 2 ? R : RI), c + Math.sin(b) * (k % 2 ? R : RI)); }
      g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = LD; g.lineWidth = 11; g.stroke();
      // the double rim, two lilacs
      ring(RI, 26, LL); circ(g, c, c, RI + 6); g.strokeStyle = LD; g.lineWidth = 10; g.stroke();
      ring(R, 40, LL); circ(g, c, c, R + 9); g.strokeStyle = LD; g.lineWidth = 16; g.stroke();
      // flat gold bulbs all round the rim (the chasing lights glow over them live)
      for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16; circ(g, c + Math.cos(a) * R, c + Math.sin(a) * R, 12); fs(g, k % 2 ? GOLDL : GOLD, 5); }
      // the hub: a gold drum with a ring of bolts
      circ(g, c, c, 112); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); circ(g, c + 26, c + 26, 112); g.fillStyle = GOLDD; g.fill(); g.restore(); fs(g, null, 12);
      for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; circ(g, c + Math.cos(a) * 86, c + Math.sin(a) * 86, 9); fs(g, GOLDL, 4); }
      circ(g, c, c, 66); fs(g, GOLDD, 8);
    }, 1);
  }
  function gondola(col) {
    return bake(160, 190, (g) => {
      const cd = tone(col, -0.2), lw = 5;
      // the hanger: a ring on the rim, an arm down to the roof
      rr(g, 75, 18, 10, 30, 3); fs(g, IRONL, 4); circ(g, 80, 14, 8); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      // the domed roof with its eave and a finial
      g.beginPath(); g.moveTo(20, 80); g.quadraticCurveTo(26, 42, 80, 40); g.quadraticCurveTo(134, 42, 140, 80); g.closePath(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = cd; g.fillRect(96, 30, 60, 60); g.restore(); fs(g, null, lw);
      circ(g, 80, 42, 8); fs(g, GOLD, 4);
      rr(g, 12, 76, 136, 13, 6); fs(g, CREAM, lw);
      // the open cabin: posts, the dark inside, a seat back showing
      rr(g, 30, 89, 100, 42, 4); g.fillStyle = "#3a3f70"; g.fill();
      rr(g, 44, 104, 72, 28, 8); fs(g, CORAL, 4); g.fillStyle = "#d9604f"; g.fillRect(48, 118, 64, 4);
      for (const x of [20, 124]) { rr(g, x, 87, 16, 46, 4); fs(g, col, 4); }
      // the lower body: a gold trim band, a shaded underside
      rr(g, 16, 128, 128, 48, 16); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = cd; g.fillRect(10, 158, 140, 30); g.fillStyle = GOLD; g.fillRect(10, 134, 140, 11); g.fillStyle = GOLDD; g.fillRect(10, 142, 140, 3); g.restore(); fs(g, null, lw);
    });
  }
  // an old brick warehouse on the quay (1100 x 1000, for 4400 world): big arched loading doors, a gable with a pulley,
  // lit windows, its painted name
  const WARE = { w: 1100, h: 1000 };
  function warehouse(v) {
    return bake(WARE.w, WARE.h, (g) => {
      const body = () => { g.beginPath(); g.moveTo(80, 1000); g.lineTo(80, 380); g.lineTo(550, 120); g.lineTo(1020, 380); g.lineTo(1020, 1000); g.closePath(); };
      body(); g.save(); g.clip(); bricks(g, 60, 100, 980, 900, 28, v ? HONEY : BRICK, v ? "#e6b47e" : BRICKL, v ? HONEYD : BRICKD, 7, 230 + v); g.fillStyle = "rgba(40,30,80,.15)"; g.fillRect(760, 100, 300, 900); g.restore();
      body(); fs(g, null, 10);
      g.beginPath(); g.moveTo(60, 392); g.lineTo(550, 110); g.lineTo(1040, 392); g.strokeStyle = O; g.lineWidth = 40; g.stroke(); g.strokeStyle = STONE; g.lineWidth = 26; g.stroke();
      seed = 240 + v;
      for (const x of [140, 290, 740, 890]) for (const y of [420, 620]) win(g, x, y, 80, 120, rnd() < 0.75 ? 1 : 0, 6, 1, rnd() < 0.3 ? 1 : 0);
      for (const x of [330, 560, 790]) { g.beginPath(); g.moveTo(x - 90, 1000); g.lineTo(x - 90, 860); g.arc(x, 860, 90, Math.PI, 0); g.lineTo(x + 90, 1000); g.closePath(); fs(g, x === 560 ? WIN : WOODD, 8); if (x !== 560) for (let k = -2; k <= 2; k++) { g.fillStyle = "rgba(60,30,20,.3)"; g.fillRect(x + k * 34 - 2, 780, 4, 220); } }
      win(g, 500, 240, 100, 100, 2, 6, 2, 0);
      rr(g, 300, 330, 500, 74, 14); fs(g, "#3f5a7a", 7); words(g, v ? "Riverside Market" : "Toy Works", 550, 368, 440, 44, CREAM);
      g.beginPath(); g.moveTo(550, 130); g.lineTo(550, 60); g.lineTo(680, 60); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); circ(g, 680, 80, 22); fs(g, IRONL, 6); g.beginPath(); g.moveTo(680, 100); g.lineTo(680, 200); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.fillStyle = "rgba(29,35,82,.3)"; g.fillRect(0, 930, WARE.w, 70);
    }, 1);
  }
  // a little cart on the promenade: hot cocoa (v 0) or roasted chestnuts (v 1), a scalloped canopy, a lantern
  function kiosk(v) {
    return bake(520, 560, (g) => {
      shadow(g, 260, 552, 220, 10);
      for (const x of [110, 410]) { circ(g, x, 500, 46); fs(g, IRON, 7); circ(g, x, 500, 16); fs(g, GOLD, 5); }
      rr(g, 60, 280, 400, 220, 22); fs(g, v ? "#3f8a7a" : "#c46a5a", 8); rr(g, 90, 310, 340, 90, 14); fs(g, WIN, 6);
      words(g, v ? "Chestnuts" : "Hot Cocoa", 260, 450, 330, 52, CREAM);
      if (v) for (let k = 0; k < 6; k++) { ell(g, 130 + k * 50, 370, 22, 16); fs(g, "#a8684a", 4); }
      else for (let k = 0; k < 4; k++) { rr(g, 120 + k * 76, 340, 50, 46, 12); fs(g, CREAM, 4); }
      for (const x of [80, 440]) { rr(g, x - 9, 130, 18, 160, 5); fs(g, IRON, 5); }
      g.beginPath(); g.moveTo(40, 160); g.quadraticCurveTo(260, 40, 480, 160); for (let k = 6; k >= 0; k--) g.quadraticCurveTo(40 + k * 73 + 36, 196, 40 + k * 73, 160); g.closePath(); g.fillStyle = CREAM; g.fill();
      g.save(); g.clip(); for (let k = 0; k < 7; k += 2) { g.fillStyle = v ? "#3f8a7a" : "#c46a5a"; g.fillRect(40 + k * 73, 0, 73, 220); } g.restore();
      g.beginPath(); g.moveTo(40, 160); g.quadraticCurveTo(260, 40, 480, 160); for (let k = 6; k >= 0; k--) g.quadraticCurveTo(40 + k * 73 + 36, 196, 40 + k * 73, 160); g.closePath(); fs(g, null, 7);
      paperLantern(g, 260, 190, 70, LANT_COLS[v ? 3 : 1], 4);
    });
  }
  // a fireworks barge on the river: a flat barge with racks of launch tubes, little flags, a lantern
  function barge() {
    return bake(900, 420, (g) => {
      const HL = "#5a6aa8";
      // the hull: a lit top band, a darker waterline, a life ring on its side
      g.beginPath(); g.moveTo(40, 300); g.lineTo(860, 300); g.lineTo(800, 380); g.lineTo(100, 380); g.closePath(); g.fillStyle = HL; g.fill();
      g.save(); g.clip(); g.fillStyle = "#7484c0"; g.fillRect(0, 300, 900, 18); g.fillStyle = "#46538c"; g.fillRect(0, 356, 900, 30); g.fillStyle = GOLD; g.fillRect(0, 322, 900, 8); g.restore(); fs(g, null, 8);
      circ(g, 214, 346, 22); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 11; g.stroke();
      g.save(); circ(g, 214, 346, 30); g.clip(); g.strokeStyle = CORAL; g.lineWidth = 11; for (const a of [0, Math.PI]) { g.beginPath(); g.arc(214, 346, 22, a + 0.3, a + 1.25); g.stroke(); } g.restore();
      // the deck boards
      rr(g, 80, 250, 740, 54, 10); g.fillStyle = WOODL; g.fill(); g.save(); g.clip(); g.fillStyle = WOOD; g.fillRect(80, 284, 740, 20); for (let x = 150; x < 820; x += 110) { g.fillStyle = WOODD; g.fillRect(x, 252, 5, 32); } g.restore(); fs(g, null, 7);
      // the wheelhouse at the stern: a lit window, a red roof, a pennant on its mast
      g.beginPath(); g.moveTo(762, 126); g.lineTo(762, 40); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(764, 44); g.lineTo(830, 60); g.lineTo(764, 78); g.closePath(); fs(g, CORAL, 5);
      rr(g, 644, 140, 142, 112, 10); g.fillStyle = STONE; g.fill(); g.save(); g.clip(); g.fillStyle = STONED; g.fillRect(748, 130, 50, 130); g.restore(); fs(g, null, 7);
      rr(g, 664, 158, 98, 50, 8); fs(g, WIN, 6); g.beginPath(); g.moveTo(713, 158); g.lineTo(713, 208); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 628, 122, 174, 26, 8); g.fillStyle = CORAL; g.fill(); g.save(); g.clip(); g.fillStyle = "#d9604f"; g.fillRect(628, 138, 180, 14); g.restore(); fs(g, null, 7);
      // a coil of rope on the deck
      ell(g, 590, 248, 36, 12); fs(g, "#d9b27a", 6); ell(g, 590, 246, 22, 7); g.strokeStyle = "#a8803e"; g.lineWidth = 4; g.stroke(); ell(g, 590, 245, 9, 3); g.fillStyle = "#a8803e"; g.fill();
      // the fireworks: stout mortar barrels with iron hoops, dark mouths
      for (const [x, h, c] of [[140, 120, "#e9574a"], [236, 96, "#3f6a9a"], [332, 120, "#f2c14e"], [528, 104, "#3fa69b"]]) {
        const top = 254 - h, bw = 70;
        g.beginPath(); g.moveTo(x - bw * 0.42, top); g.quadraticCurveTo(x - bw * 0.56, top + h / 2, x - bw * 0.42, 254); g.lineTo(x + bw * 0.42, 254); g.quadraticCurveTo(x + bw * 0.56, top + h / 2, x + bw * 0.42, top); g.closePath();
        g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = tone(c, -0.22); g.fillRect(x + bw * 0.12, top, bw, h); g.fillStyle = IRON; g.fillRect(x - bw, top + h * 0.18, bw * 2, 9); g.fillRect(x - bw, top + h * 0.74, bw * 2, 9); g.restore(); fs(g, null, 6);
        ell(g, x, top, bw * 0.42, 10); fs(g, tone(c, 0.2), 5); ell(g, x, top + 1, bw * 0.26, 5); g.fillStyle = "#2e2a4a"; g.fill();
      }
      // the lantern pole amidships
      g.beginPath(); g.moveTo(450, 252); g.lineTo(450, 100); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 6; g.stroke();
      paperLantern(g, 450, 30, 70, "#ffc65a", 4);
      for (const x of [90]) { g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 80); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(x + 2, 84); g.lineTo(x + 72, 104); g.lineTo(x + 2, 124); g.closePath(); fs(g, CORAL, 5); circ(g, x, 78, 7); fs(g, GOLD, 3); }
    });
  }
  // paper lanterns strung over the waterfront road (1600 x 700, for 6400 world): two sagging cords between lamp masts,
  // a dozen round lanterns in every colour (they glow and sway live)
  const STR = { w: 1600, h: 700, lants: [] };
  function lanternString() {
    STR.lants = [];
    return bake(STR.w, STR.h, (g) => {
      // the masts: a stone plinth, a lit and a shaded side, gold collars and a finial
      for (const x of [40, 1560]) {
        rr(g, x - 20, 48, 40, 616, 8); g.fillStyle = IRONL; g.fill(); g.save(); g.clip(); g.fillStyle = IRON; g.fillRect(x + 2, 40, 30, 640); g.restore(); fs(g, null, 7);
        for (const y of [200, 420]) { rr(g, x - 26, y, 52, 20, 6); fs(g, GOLD, 5); }
        rr(g, x - 32, 652, 64, 46, 8); g.fillStyle = STONE; g.fill(); g.save(); g.clip(); g.fillStyle = STONED; g.fillRect(x + 6, 650, 40, 50); g.restore(); fs(g, null, 7);
        rr(g, x - 26, 40, 52, 18, 6); fs(g, GOLD, 5); g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); circ(g, x, 18, 12); fs(g, GOLDL, 5);
      }
      // a string of big bulbs strung above, in red, gold, teal and pink, each with its cap
      const by = 44, bs = 34, BC = ["#ff7a6a", "#ffd45e", "#5fd0b8", "#ff9fc8"];
      g.beginPath(); g.moveTo(40, by); g.quadraticCurveTo(800, by + bs * 2, 1560, by); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#5a4a6a"; g.lineWidth = 5; g.stroke();
      for (let k = 1; k < 10; k++) { const t = k / 10, x = (1 - t) * (1 - t) * 40 + 2 * t * (1 - t) * 800 + t * t * 1560, yy = (1 - t) * (1 - t) * by + 2 * t * (1 - t) * (by + bs * 2) + t * t * by;
        rr(g, x - 14, yy - 4, 28, 24, 6); fs(g, IRON, 5);
        ell(g, x, yy + 52, 26, 34); g.fillStyle = BC[k % 4]; g.fill(); g.save(); g.clip(); ell(g, x + 12, yy + 58, 22, 34); g.fillStyle = tone(BC[k % 4], -0.18); g.fill(); ell(g, x - 9, yy + 40, 6, 10); g.fillStyle = tone(BC[k % 4], 0.4); g.fill(); g.restore(); ell(g, x, yy + 52, 26, 34); fs(g, null, 6); }
      // the lantern cord: thick, sagging, a hook at every lantern
      const y = 70, s = 160;
      g.beginPath(); g.moveTo(40, y); g.quadraticCurveTo(800, y + s * 2, 1560, y); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#6a5a7a"; g.lineWidth = 6; g.stroke();
      for (let k = 1; k < 12; k++) { const t = k / 12, x = (1 - t) * (1 - t) * 40 + 2 * t * (1 - t) * 800 + t * t * 1560, yy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + s * 2) + t * t * y;
        g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + 26); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); circ(g, x, yy + 2, 7); fs(g, GOLD, 3);
        STR.lants.push([x, yy + 26, k % LANT_COLS.length]); }
    }, 1);
  }

  // ---------- THE SUSPENSION BRIDGE ----------
  // a tower (1300 x 1650, for 5200 world: 1 px = 4 units): two stone-and-steel legs at the road's edges, joined by deco
  // arches you drive through, lamps on them; the main cables rest on gold saddles at the top (6200 world up)
  const BT = { w: 1300, h: 1650 };
  function bTower() {
    return bake(BT.w, BT.h, (g) => {
      const TL = "#dccfe9", TD = "#c3b2da", TJ = "#ab99c6";
      for (const x of [221, 1079]) {
        // the leg: big flat blocks, a shaded side, gold bands between the floors, lit windows
        rr(g, x - 60, 100, 120, 1550, 16); g.save(); rr(g, x - 60, 100, 120, 1550, 16); g.clip();
        g.fillStyle = TL; g.fillRect(x - 60, 100, 120, 1550); g.fillStyle = TD; g.fillRect(x + 22, 100, 40, 1550);
        g.fillStyle = TJ; for (let y = 210; y < 1650; y += 110) g.fillRect(x - 60, y, 120, 6);
        for (let y = 210, r = 0; y < 1650; y += 110, r++) g.fillRect(x + (r % 2 ? -20 : 10), y, 6, 110);
        g.restore();
        rr(g, x - 60, 100, 120, 1550, 16); fs(g, null, 10);
        for (let y = 240; y < 1600; y += 220) { win(g, x - 22, y, 44, 80, 1, 5, 1, 0); rr(g, x - 66, y + 120, 132, 20, 6); fs(g, GOLD, 6); }
        // the crown: stepped caps over the cable saddle, a gold finial
        rr(g, x - 52, 46, 104, 32, 8); g.fillStyle = PLUM; g.fill(); g.save(); g.clip(); g.fillStyle = PLUMD; g.fillRect(x + 14, 40, 50, 40); g.restore(); fs(g, null, 8);
        rr(g, x - 32, 24, 64, 26, 8); fs(g, PLUM, 7); g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 12); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); circ(g, x, 12, 9); fs(g, GOLDL, 4);
        rr(g, x - 80, 78, 160, 42, 12); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); g.fillStyle = GOLDD; g.fillRect(x - 80, 104, 160, 20); g.restore(); fs(g, null, 9);
        g.beginPath(); g.moveTo(x - 50, 96); g.quadraticCurveTo(x, 86, x + 50, 96); g.strokeStyle = GOLDD; g.lineWidth = 6; g.stroke();
        for (const d of [-60, 60]) { circ(g, x + d, 98, 6); fs(g, GOLDL, 3); }
      }
      // the portals: chunky girder arches with recessed panels, gold top beams with rivets
      for (const [y, h] of [[150, 200], [700, 160]]) {
        const arch = () => { g.beginPath(); g.moveTo(281, y); g.lineTo(1019, y); g.lineTo(1019, y + h); g.quadraticCurveTo(650, y + h * 0.15, 281, y + h); g.closePath(); };
        arch(); g.fillStyle = "#cbbde2"; g.fill(); g.save(); arch(); g.clip();
        g.fillStyle = "#b3a3d0"; g.fillRect(270, y + h * 0.55, 760, h); for (let x = 320; x < 990; x += 86) { rr(g, x, y + 22, 52, h * 0.34, 8); g.fill(); }
        g.restore(); arch(); fs(g, null, 10);
        rr(g, 270, y - 22, 760, 38, 10); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); g.fillStyle = GOLDD; g.fillRect(270, y + 2, 760, 20); g.restore(); fs(g, null, 8);
        for (let x = 300; x < 1010; x += 40) { circ(g, x, y - 8, 5); g.fillStyle = GOLDD; g.fill(); }
      }
      rr(g, 470, 210, 360, 90, 20); fs(g, "#2f4a8a", 8); words(g, "Twinkle Bridge", 650, 256, 320, 50, GOLDL);
      for (const x of [380, 920]) { g.beginPath(); g.moveTo(x, 860); g.lineTo(x, 920); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); paperLantern(g, x, 920, 90, LANT_COLS[x > 650 ? 2 : 4], 5); }
    }, 1);
  }
  // the cable's anchor pier: a squat stone block with a plinth and cap, a gold saddle where the cable comes to rest
  // (160 world up = y 180 here), a riveted iron ring on a bolt plate, a little lamp on each corner
  function anchorPost() {
    return bake(420, 340, (g) => {
      const SL = "#ddd0ea", SD = "#c2b2d8", SJ = "#a996c2";
      shadow(g, 210, 332, 176, 10);
      rr(g, 64, 294, 292, 44, 10); g.fillStyle = SD; g.fill(); g.save(); g.clip(); g.fillStyle = SJ; g.fillRect(270, 290, 100, 50); g.restore(); fs(g, null, 7);
      rr(g, 92, 196, 236, 104, 10); g.fillStyle = SL; g.fill(); g.save(); g.clip(); g.fillStyle = SD; g.fillRect(270, 190, 70, 120);
      g.fillStyle = SJ; g.fillRect(92, 246, 236, 5); g.fillRect(170, 196, 5, 50); g.fillRect(250, 196, 5, 50); g.fillRect(130, 251, 5, 50); g.fillRect(212, 251, 5, 50); g.fillRect(292, 251, 5, 50); g.restore(); fs(g, null, 7);
      rr(g, 80, 182, 260, 24, 8); g.fillStyle = SL; g.fill(); g.save(); g.clip(); g.fillStyle = SD; g.fillRect(80, 196, 260, 12); g.restore(); fs(g, null, 7);
      // the bolt plate and its big ring
      rr(g, 176, 222, 68, 50, 8); fs(g, IRONL, 6); for (const [bx, by] of [[188, 232], [232, 232], [188, 262], [232, 262]]) { circ(g, bx, by, 5); fs(g, GOLD, 2.5); }
      circ(g, 210, 272, 32); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 11; g.stroke();
      for (let k = 0; k < 6; k++) { const a = Math.PI * (0.2 + k * 0.32); circ(g, 210 + Math.cos(a) * 32, 272 + Math.sin(a) * 32, 4); g.fillStyle = GOLDL; g.fill(); }
      circ(g, 210, 242, 10); fs(g, GOLD, 4);
      // the gold saddle the cable rests on
      g.beginPath(); g.moveTo(146, 184); g.lineTo(156, 156); g.quadraticCurveTo(210, 182, 264, 156); g.lineTo(274, 184); g.closePath(); g.fillStyle = GOLD; g.fill(); g.save(); g.clip(); g.fillStyle = GOLDD; g.fillRect(140, 172, 140, 20); g.restore(); fs(g, null, 7);
      for (const x of [170, 250]) { circ(g, x, 176, 5); g.fillStyle = GOLDL; g.fill(); }
      // the corner lamps
      for (const x of [104, 316]) {
        rr(g, x - 7, 104, 14, 80, 4); fs(g, IRON, 5);
        rr(g, x - 20, 96, 40, 12, 4); fs(g, GOLD, 5);
        rr(g, x - 16, 56, 32, 40, 6); fs(g, WINL, 5); g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 96); g.strokeStyle = GOLDD; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.moveTo(x - 24, 58); g.lineTo(x, 36); g.lineTo(x + 24, 58); g.closePath(); fs(g, GOLD, 5); circ(g, x, 32, 7); fs(g, GOLDL, 4);
      }
    });
  }

  // ---------- THE ELEVATED RAILWAY ----------
  // a viaduct panel (1000 x 1000, for 2600 world): brick arches under a steel girder deck with the rails on top; a lamp
  const VIA = { w: 1000, h: 1000, deck: 430 };
  function viaduct() {
    return bake(VIA.w, VIA.h, (g) => {
      const body = () => { g.beginPath(); g.moveTo(0, 1000); g.lineTo(0, 470); g.lineTo(1000, 470); g.lineTo(1000, 1000); g.lineTo(880, 1000); g.lineTo(880, 820); g.arc(500, 820, 380, 0, Math.PI, true); g.lineTo(120, 1000); g.closePath(); };
      body(); g.save(); g.clip(); bricks(g, 0, 460, 1000, 540, 30, BRICK, BRICKL, BRICKD, 7, 300); g.restore(); body(); fs(g, null, 9);
      g.beginPath(); g.arc(500, 820, 380, Math.PI, 0); g.strokeStyle = STONE; g.lineWidth = 26; g.stroke();
      rr(g, -10, 400, 1020, 80, 6); fs(g, "#5a6aa8", 8);
      for (let x = 20; x < 1000; x += 60) { circ(g, x, 440, 6); g.fillStyle = GOLDL; g.fill(); }
      for (let x = 0; x < 1000; x += 100) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x + 50, 330); g.lineTo(x + 100, 400); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = IRONL; g.lineWidth = 5; g.stroke(); }
      rr(g, -10, 320, 1020, 22, 6); fs(g, IRONL, 6);
      g.fillStyle = "rgba(29,35,82,.4)"; g.fillRect(0, 900, 1000, 100);
    }, 1);
  }
  // the railway's steel truss bridge over the road (1600 x 900, for 6400 world: 1 px = 4 units); a little train slides
  // across it now and then (drawn live, clipped to the deck)
  const RX = { w: 1600, h: 900, deck: 420 };
  function railCross() {
    return bake(RX.w, RX.h, (g) => {
      for (const x of [110, 1490]) {
        g.save(); rr(g, x - 90, 380, 180, 520, 12); g.clip(); bricks(g, x - 90, 380, 180, 520, 30, BRICK, BRICKL, BRICKD, 7, x); g.restore(); rr(g, x - 90, 380, 180, 520, 12); fs(g, null, 9);
        rr(g, x - 100, 360, 200, 40, 8); fs(g, STONE, 7);
      }
      // the truss: top chord, bottom chord, diagonals, rivets, a painted name board
      rr(g, 0, 420, 1600, 70, 8); fs(g, "#5a6aa8", 9);
      rr(g, 30, 170, 1540, 46, 10); fs(g, "#6a7ab8", 8);
      for (let x = 30; x < 1570; x += 140) { for (const [a, b] of [[[x, 216], [x + 140, 420]], [[x + 140, 216], [x, 420]], [[x, 216], [x, 420]]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = "#7a8ac8"; g.lineWidth = 11; g.stroke(); } }
      for (let x = 20; x < 1600; x += 50) { circ(g, x, 455, 6); g.fillStyle = GOLDL; g.fill(); }
      rr(g, 560, 450, 480, 60, 14); fs(g, "#2f4a8a", 7); words(g, "Twinkle Line", 800, 480, 420, 40, GOLDL);
      for (const x of [300, 1300]) { circ(g, x, 520, 16); fs(g, "#ffe58a", 5); }
    }, 1);
  }
  // the train: a carriage's end (720 x 620) as you come up behind it on its viaduct; c 0 is the engine's back
  function trainEnd(c) {
    return bake(720, 620, (g) => {
      const col = c ? (c % 2 ? "#3f6a9a" : "#c46a5a") : "#2f4a8a", trim = [GOLD, CORAL, CREAM][c], up = tone(col, 0.16), lo = tone(col, -0.2);
      // the buffers either side, the chassis bar
      for (const x of [22, 698]) { rr(g, x < 360 ? 26 : 664, 496, 30, 22, 5); fs(g, IRON, 5); ell(g, x, 507, 13, 30); fs(g, IRONL, 6); }
      // the body: a lighter upper half, a darker skirt, the trim band between
      rr(g, 60, 92, 600, 458, 56); g.fillStyle = col; g.fill(); g.save(); g.clip();
      g.fillStyle = up; g.fillRect(60, 92, 600, 236); g.fillStyle = lo; g.fillRect(60, 446, 600, 120); g.fillStyle = trim; g.fillRect(60, 330, 600, 36); g.fillStyle = tone(trim, -0.2); g.fillRect(60, 358, 600, 8);
      g.restore(); rr(g, 60, 92, 600, 458, 56); fs(g, null, 10);
      // the roof: a curved cap with two vents
      g.beginPath(); g.moveTo(70, 132); g.quadraticCurveTo(360, 20, 650, 132); g.quadraticCurveTo(360, 92, 70, 132); g.closePath(); fs(g, "#5a5f8a", 8);
      for (const x of [250, 470]) { rr(g, x - 36, 52, 72, 26, 8); fs(g, IRONL, 6); g.fillStyle = IRON; g.fillRect(x - 26, 64, 52, 5); }
      if (!c) { rr(g, 310, 18, 100, 40, 12); fs(g, IRONL, 6); circ(g, 360, 30, 12); fs(g, GOLD, 4); }
      // the window: a frame, two panes, a divider
      rr(g, 186, 140, 348, 172, 28); fs(g, trim, 8);
      rr(g, 204, 156, 312, 140, 18); fs(g, WIN, 6); g.fillStyle = WINL; g.fillRect(214, 166, 60, 20);
      rr(g, 350, 156, 20, 140, 4); fs(g, trim, 5);
      // the door: panel lines and a little window, a handle
      rr(g, 290, 376, 140, 160, 12); g.fillStyle = tone(col, -0.08); g.fill(); fs(g, null, 7);
      rr(g, 316, 392, 88, 50, 10); fs(g, WIN, 5); rr(g, 316, 458, 88, 60, 8); g.strokeStyle = lo; g.lineWidth = 6; g.stroke();
      circ(g, 412, 470, 8); fs(g, GOLD, 4);
      // the tail lamps (they glow live), flat with a lighter ring
      for (const x of [140, 580]) { circ(g, x, 452, 36); fs(g, GOLD, 7); circ(g, x, 452, 25); fs(g, "#ff6a5a", 5); circ(g, x - 6, 446, 9); g.fillStyle = "#ff9a86"; g.fill(); }
      // the bogie: a bar and two wheels
      rr(g, 40, 528, 640, 32, 8); fs(g, IRON, 7);
      for (const x of [150, 570]) { circ(g, x, 570, 42); fs(g, IRON, 7); circ(g, x, 570, 26); fs(g, IRONL, 5); circ(g, x, 570, 10); fs(g, GOLD, 4); }
    });
  }
  // a rain barrel's round end (it turns as it rolls): staves in blue paint, iron hoops, a little star
  function barrelEnd(c) {
    return bake(200, 200, (g) => {
      const col = ["#5a8ad0", "#3fa69b", "#c46a5a"][c], dk = tone(col, -0.28);
      circ(g, 100, 100, 92); g.fillStyle = col; g.fill();
      g.save(); circ(g, 100, 100, 92); g.clip();
      g.fillStyle = tone(col, -0.12); g.fillRect(100, 0, 100, 200);
      g.beginPath(); for (let x = 32; x < 190; x += 34) { g.moveTo(x, 0); g.lineTo(x, 200); } g.strokeStyle = dk; g.lineWidth = 5; g.stroke();
      g.beginPath(); for (const [x, y] of [[48, 60], [82, 130], [116, 50], [150, 120]]) { g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 8, x, y + 16); } g.strokeStyle = dk; g.lineWidth = 3; g.stroke();
      g.restore();
      // the iron hoop with its rivets
      circ(g, 100, 100, 84); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = "#6a6f9a"; g.lineWidth = 13; g.stroke();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; circ(g, 100 + Math.cos(a) * 84, 100 + Math.sin(a) * 84, 4.5); g.fillStyle = GOLDL; g.fill(); }
      circ(g, 100, 100, 92); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // the painted star
      A.star(g, 100, 100, 32, 14); fs(g, GOLD, 4);
      A.star(g, 100, 100, 18, 8); g.fillStyle = GOLDL; g.fill();
    });
  }
  // =====================================================================================================================
  // THE FIREWORKS: live, cheap and huge. Every spark is one baked glow sprite (per colour) drawn with additive blending,
  // so where they cross they light each other up. Shells rise from the river with a sparkling trail and break into a
  // shape; the sky flashes softly; the colours are reflected in the river (segment() reads F.lights).
  // =====================================================================================================================
  const FCOL = ["#ffd86a", "#ff7fa8", "#7ff0c8", "#7fc8ff", "#c79bff", "#ff9a5c", "#fff6d8", "#c8ff7a", "#ff5f6e"];
  const GOLDI = 0, ROSEI = 1, MINTI = 2, BLUEI = 3, VIOI = 4, ORAI = 5, WHITEI = 6, LIMEI = 7, REDI = 8;
  let FG = null, FV = null, FLARE = null, FSTAR = null;
  // the show's own sparks: deeper, richer colours than the fairy bulbs (added up on the night sky, pale ones go white)
  const FVC = ["#ffc21a", "#ff3d7a", "#1fe0a0", "#2f9bff", "#a35cff", "#ff7a1f", "#fff0c8", "#9cff2a", "#ff2f45"];
  // Two layers of show: FAR bursts over the distant skyline (small, the towers in front of them, slow parallax) and NEAR
  // bursts (huge, in front of the skyline, framing the road ahead left and right, quicker parallax). Spark positions are
  // in each layer's own sky units (x: px across the sky strip, y: px up from the horizon).
  const PF = [0.07, 0.13];
  const F = { parts: [], shells: [], flashes: [], lights: [], next: 0.6, salvo: 5, lastT: 0, lastRace: -1, state: null, big: 0, lap: 0, prog: 0, crown: 0, side: 1, hz: 160, sky: 0, skyCol: 0 };
  function fwBake() {
    FG = FCOL.map((c) => A.bake(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.1, "rgba(255,255,255,.85)"); gr.addColorStop(0.24, c); gr.addColorStop(0.5, c + "80"); gr.addColorStop(0.75, c + "26"); gr.addColorStop(1, c + "00"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, 1));
    FV = FVC.map((c) => A.bake(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.08, "rgba(255,250,240,.8)"); gr.addColorStop(0.2, c); gr.addColorStop(0.45, c + "99"); gr.addColorStop(0.72, c + "2a"); gr.addColorStop(1, c + "00"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, 1));
    FLARE = A.bake(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,235,.95)"); gr.addColorStop(0.18, "rgba(255,240,210,.55)"); gr.addColorStop(0.5, "rgba(255,230,200,.16)"); gr.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, 1);
    // a four-point glint for the glitter (drawn at a few px, it twinkles)
    FSTAR = A.bake(32, 32, (g) => { g.fillStyle = "#fffbe8"; g.beginPath(); g.moveTo(16, 0); g.quadraticCurveTo(18, 14, 32, 16); g.quadraticCurveTo(18, 18, 16, 32); g.quadraticCurveTo(14, 18, 0, 16); g.quadraticCurveTo(14, 14, 16, 0); g.fill(); }, 1);
  }
  const frnd = () => Math.random();
  const pick = (a) => a[(frnd() * a.length) | 0];
  const CAP = RM ? 400 : 880;   // (round 2: was 1150; the frame cost was up and a full sky reads the same)
  let CUR = 0;   // the layer the sparks being made now belong to
  // one spark: x, y in px (y up from the horizon), velocities in px a second
  function spark(x, y, vx, vy, col, max, o) {
    const p = { x, y, vx, vy, col, max, life: 0, sz: (o && o.sz) || 1, drag: (o && o.drag) || 1.6, grav: (o && o.grav) || 1, kind: (o && o.kind) || 0, spin: (o && o.spin) || 0, split: (o && o.split) || 0, tx: x, ty: y, L: CUR, gl: (o && o.gl) || 0 };
    F.parts.push(p); return p;
  }
  // a burst of a shape at (x, y): r is its size (px); col and c2 its two colours; L its layer
  function burst(type, x, y, r, col, c2, H, L) {
    CUR = L || 0;
    const room = CAP - F.parts.length; if (room < 40) return;
    const dens = clamp(room / 380, 0.45, 1) * (CUR ? 1 : 0.65);   // fewer sparks per burst when the sky is already full
    const N = (n) => Math.max(10, Math.round(n * dens));
    const gr = H * 0.11, gl = RM ? 0 : CUR ? 0.005 : 0.002;
    const ring = (n, sp, cl, o) => { n = N(n); const a0 = frnd() * 6; for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI * 2 / n, v = sp * (0.92 + frnd() * 0.16); spark(x, y, Math.cos(a) * v, Math.sin(a) * v, k % 3 === 2 && c2 != null ? c2 : cl, (o && o.max) || 1.7 + frnd() * 0.5, Object.assign({ gl }, o)); } };
    const sp = r * 2.1;
    if (type === "peony") { ring(70, sp, col, { grav: gr, drag: 1.5 }); ring(22, sp * 0.55, c2, { grav: gr, drag: 1.5, max: 1.3 }); }
    else if (type === "chrys") { ring(60, sp, col, { grav: gr, drag: 1.6, kind: 1, max: 2.1 }); ring(22, sp * 0.45, c2, { grav: gr, drag: 1.4, kind: 3, max: 1.9 }); }
    else if (type === "willow") ring(56, sp * 0.95, GOLDI, { grav: gr * 1.5, drag: 1.9, kind: 1, max: 3.4, sz: 0.85, gl: gl * 2.5 });
    else if (type === "palm") { const a0 = frnd(), arms = CUR ? 10 : 8; for (let k = 0; k < arms; k++) { const a = a0 + k * Math.PI * 2 / arms; for (let j = 0; j < 6; j++) { const v = sp * (0.5 + j * 0.11); spark(x, y, Math.cos(a) * v, Math.sin(a) * v, j === 5 ? col : GOLDI, 2.3, { grav: gr * 1.3, drag: 1.7, kind: 1, sz: 1.25 - j * 0.09, gl }); } } }
    else if (type === "ring") { const tilt = (frnd() - 0.5) * 1.2, n = N(54); for (let k = 0; k < n; k++) { const a = k * Math.PI * 2 / n, cx = Math.cos(a) * sp, cy = Math.sin(a) * sp * 0.45; spark(x, y, cx * Math.cos(tilt) - cy * Math.sin(tilt), cx * Math.sin(tilt) + cy * Math.cos(tilt), col, 1.8, { grav: gr * 0.6, drag: 1.4 }); } ring(14, sp * 0.15, c2, { grav: gr, drag: 1.2, max: 1.2 }); }
    else if (type === "heart") { const n = N(64); for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); spark(x, y, hx * sp / 16, hy * sp / 16, k % 4 ? col : c2, 1.9, { grav: gr * 0.5, drag: 1.5 }); } }
    else if (type === "star") { const n = N(70), R0 = 1, R1 = 0.42; for (let k = 0; k < n; k++) { const q = k / n * 10, seg = Math.floor(q), f = q - seg, a0 = -Math.PI / 2 + seg * Math.PI / 5, a1 = a0 + Math.PI / 5, r0 = seg % 2 ? R1 : R0, r1 = seg % 2 ? R0 : R1;
      const px = lerp(Math.cos(a0) * r0, Math.cos(a1) * r1, f), py = lerp(Math.sin(a0) * r0, Math.sin(a1) * r1, f); spark(x, y, px * sp, -py * sp, k % 5 ? col : WHITEI, 1.9, { grav: gr * 0.5, drag: 1.5 }); } }
    else if (type === "cross") { const a0 = frnd(), n = CUR ? 18 : 12; for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI * 2 / n; spark(x, y, Math.cos(a) * sp * 0.8, Math.sin(a) * sp * 0.8, col, 0.6, { grav: gr * 0.5, drag: 1.2, sz: 1.5, split: c2 == null ? col : c2 }); } }
    else if (type === "spiral") { for (let arm = 0; arm < 6; arm++) for (let j = 0; j < (CUR ? 11 : 8); j++) { const a = arm * Math.PI / 3 + j * 0.18, v = sp * (0.3 + j * 0.075); spark(x, y, Math.cos(a) * v, Math.sin(a) * v, arm % 2 ? col : c2, 2.0, { grav: gr * 0.4, drag: 1.3, spin: 2.4, kind: 1, gl }); } }
    else if (type === "crown") { ring(96, sp * 1.1, GOLDI, { grav: gr * 1.4, drag: 1.8, kind: 1, max: 3.8, sz: 1.1, gl: gl * 3 }); ring(36, sp * 0.55, c2 === WHITEI ? ROSEI : c2, { grav: gr, drag: 1.5, kind: 3, max: 2.5 }); }
    else if (type === "double") { ring(64, sp, col, { grav: gr, drag: 1.5 }); ring(36, sp * 0.5, c2, { grav: gr, drag: 1.5, max: 1.5 }); }
    else if (type === "brocade") ring(64, sp * 1.02, pick([GOLDI, WHITEI, GOLDI]), { grav: gr * 1.2, drag: 1.7, kind: 1, max: 2.8, sz: 0.95, gl: gl * 3 });
    const big = type === "crown" ? 1.6 : 1;
    // the glowing halo round it: a white flash, then the colour hanging in the smoke a while
    F.flashes.push({ x, y, r: r * (type === "crown" ? 4.6 : 3.2), col, t: 0, max: type === "crown" ? 0.9 : 0.55, L: CUR, glow: CUR ? 1.5 : 1.1 });
    F.lights.push({ x, col, b: big * (CUR ? 1.2 : 0.8), fill: FCOL[col], k: PF[CUR] });
    if (F.lights.length > 10) F.lights.shift();
    if (CUR && !RM) { F.sky = Math.min(0.8, F.sky + 0.35 * big); F.skyCol = col; }   // the whole sky lights up a moment
  }
  const TYPES = [["peony", "chrys", "willow", "ring", "heart", "star", "brocade", "palm"], ["peony", "chrys", "willow", "ring", "heart", "star", "cross", "spiral", "palm", "brocade"],
    ["peony", "chrys", "willow", "ring", "heart", "star", "cross", "spiral", "palm", "double", "double", "cross", "brocade"]];
  // a shell for layer L: near ones frame the road (left or right of the middle, now and then right over it), far ones anywhere
  function launch(L, W, H, type, big, frac) {
    type = type || pick(TYPES[Math.min(2, F.lap)]);
    let col = pick([GOLDI, ROSEI, MINTI, BLUEI, VIOI, ORAI, LIMEI, REDI]), c2 = pick([GOLDI, ROSEI, MINTI, BLUEI, VIOI, ORAI, WHITEI, LIMEI, REDI].filter((c) => c !== col));
    if (type === "heart") { col = pick([ROSEI, REDI, ROSEI]); c2 = WHITEI; } else if (type === "star") { col = pick([GOLDI, WHITEI, BLUEI]); c2 = WHITEI; }
    if (frac == null) {
      if (L) { F.side = -F.side; frac = frnd() < 0.22 ? 0.4 + frnd() * 0.2 : F.side < 0 ? 0.14 + frnd() * 0.22 : 0.64 + frnd() * 0.22; }
      else frac = 0.04 + frnd() * 0.92;
    }
    const x = lastSkyX * PF[L] + W * frac, hz = F.hz;
    // where it bursts (px from the top of the view): near ones high and big, far ones lower, over the towers
    const yb = L ? H * (0.16 + frnd() * 0.15) : H * (0.2 + frnd() * 0.14);
    const ht = Math.max(H * 0.06, hz - yb) * (big ? 1.08 : 1);
    const r = (L ? H * (0.12 + frnd() * 0.07) : H * (0.055 + frnd() * 0.04)) * (big ? 1.45 : 1) * (F.lap >= 2 ? 1.1 : 1);
    F.shells.push({ x, y: -H * 0.02, vx: (frnd() - 0.5) * W * 0.03, ht, T: 0.85 + frnd() * 0.4, t: 0, type, col, c2, r, big, L });
  }
  function fwStep(dt, W, H) {
    // the show: busy from the start, busier each lap, salvos all the way, a non-stop FINALE over the last stretch of the
    // last lap, the finish line's giant burst and its encore after
    const fin = F.state === "finish", finale = (F.lap >= 2 && F.prog > 0.72) || fin;
    F.next -= dt; F.salvo -= dt; F.sky = Math.max(0, F.sky - dt * 2.4);
    const every = (RM ? 2.6 : 1) * (finale ? 0.13 : [0.22, 0.19, 0.16][Math.min(2, F.lap)]);
    if (F.next <= 0) {
      F.next = every * (0.6 + frnd() * 0.8);
      launch(frnd() < 0.5 ? 1 : 0, W, H);
      if (!RM && (F.lap >= 1 || finale) && frnd() < 0.35) launch(0, W, H);
    }
    if (F.salvo <= 0 && !RM) {   // a salvo: a fan of shells right across the sky (near ones on the last lap), then a golden crown
      F.salvo = finale ? 2.6 + frnd() : [9, 7.5, 6][Math.min(2, F.lap)] + frnd() * 2;
      const n = (F.lap >= 2 ? 6 : 4) + ((frnd() * 3) | 0), ty = pick(["peony", "heart", "star", "ring", "chrys", "brocade"]), L = F.lap >= 1 || finale ? 1 : 0;
      for (let k = 0; k < n; k++) launch(L, W, H, ty, false, 0.06 + 0.88 * k / (n - 1));
      if (F.lap >= 1 || finale) F.crown = 0.7;
    }
    if (F.crown > 0) { F.crown -= dt; if (F.crown <= 0) launch(1, W, H, "crown", true, 0.5); }
    if (F.big > 0) {   // the finish line: a giant burst over the road, ringed by more
      F.big = 0; const cx = lastSkyX * PF[1] + W * 0.5, cy = F.hz - H * 0.22;
      burst("crown", cx, cy, H * 0.2, GOLDI, ROSEI, H, 1); burst("heart", cx, cy, H * 0.12, ROSEI, WHITEI, H, 1); burst("ring", cx, cy, H * 0.17, WHITEI, MINTI, H, 1);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; burst(k % 2 ? "peony" : "star", cx + Math.cos(a) * W * 0.32, cy + Math.sin(a) * H * 0.14, H * 0.09, (k * 2 + 1) % FCOL.length, WHITEI, H, 1); }
    }
    for (let i = F.shells.length - 1; i >= 0; i--) {
      const s = F.shells[i]; s.t += dt; const q = Math.min(1, s.t / s.T);
      const ny = s.ht * (1 - (1 - q) * (1 - q)); s.x += s.vx * dt;
      CUR = s.L;
      if (frnd() < (s.L ? 0.9 : 0.5)) spark(s.x + (frnd() - 0.5) * 2, ny - 3, (frnd() - 0.5) * 20, -20 - frnd() * 30, GOLDI, 0.5, { grav: H * 0.05, drag: 2, sz: 0.6 });
      s.y = ny;
      if (q >= 1) { F.shells.splice(i, 1); burst(s.type, s.x, s.y, s.r, s.col, s.c2, H, s.L); }
    }
    const P = F.parts, room = F.parts.length < CAP * 0.5;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt;
      if (p.life >= p.max) { P[i] = P[P.length - 1]; P.pop(); continue; }
      const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.vy -= p.grav * dt;
      if (p.spin) { const c = Math.cos(p.spin * dt), s = Math.sin(p.spin * dt), vx = p.vx * c - p.vy * s; p.vy = p.vx * s + p.vy * c; p.vx = vx; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const f = Math.min(1, dt * 6); p.tx += (p.x - p.tx) * f; p.ty += (p.y - p.ty) * f;
      if (p.gl && room && frnd() < p.gl) {   // glitter shed along its path: tiny glints that hang, twinkle and drift down
        CUR = p.L; spark(p.x, p.y, p.vx * 0.05, p.vy * 0.05, frnd() < 0.5 ? WHITEI : p.col, 0.7 + frnd() * 0.7, { grav: H * 0.04, drag: 3, sz: 0.5, kind: 4 });
      }
      if (p.split !== 0 && p.life > p.max * 0.95) {   // a crossette: it splits into a little cross of four
        const sp = Math.hypot(p.vx, p.vy) * 0.9 + H * 0.04, a0 = Math.atan2(p.vy, p.vx) + Math.PI / 4;
        CUR = p.L; for (let j = 0; j < 4; j++) { const a = a0 + j * Math.PI / 2; spark(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, p.split, 1.1, { grav: H * 0.06, drag: 1.4, sz: 0.85 }); }
        p.split = 0; p.life = p.max;
      }
    }
    for (let i = F.flashes.length - 1; i >= 0; i--) { const fl = F.flashes[i]; fl.t += dt; if (fl.t > fl.max * 2.6) F.flashes.splice(i, 1); }
    F.lit = 0; for (const l of F.lights) { l.b = Math.max(0, l.b - dt * 0.6); if (l.b > 0.06) F.lit++; }
  }
  // draw one layer of the show (additive, so where sparks cross they light each other up)
  function fwDraw(g, W, H, horizon, L) {
    const SK = lastSkyX * PF[L], base = horizon;
    g.save(); g.globalCompositeOperation = "lighter";
    let budget = L ? 1.1 : 0.7;   // (newest first, and only so much glow in all, so a busy sky never washes out white)
    let halos = L ? 7 : 5;   // (round 2: only the newest few glow, the big ones were most of the frame's fill)
    for (let i = F.flashes.length - 1; i >= 0 && budget > 0 && halos > 0; i--) {   // the halo: a bright flash, then the burst's colour glowing softly in its smoke
      const fl = F.flashes[i]; if (fl.L !== L) continue; halos--;
      const q = fl.t / fl.max, x = fl.x - SK, y = base - fl.y;
      if (q < 1 && !RM) { const a = Math.min(budget, (1 - q) * (L ? 0.5 : 0.32)), r = fl.r * (0.45 + q * 0.3); g.globalAlpha = a * 0.7; g.drawImage(FLARE, x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2); g.globalAlpha = a * 0.7; g.drawImage(FV[fl.col], x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4); budget -= a * 0.6; }
      const q2 = fl.t / (fl.max * 2.6), a2 = Math.sin(Math.PI * Math.min(1, q2 * 1.6 + 0.1)) * (RM ? 0.12 : 0.19) * fl.glow, r2 = fl.r * 1.02;   // (round 2: a tighter smoke glow, a little brighter: the same look for far less fill)
      if (a2 > 0.01) { g.globalAlpha = Math.min(1, a2); g.drawImage(FV[fl.col], x - r2, y - r2, r2 * 2, r2 * 2); budget -= a2 * 0.5; }
    }
    const S = H * (L ? 0.026 : 0.017), many = F.parts.length > 520;
    for (const p of F.parts) {
      if (p.L !== L) continue;
      const q = p.life / p.max; let a = 1 - q * q;
      if (p.kind === 3 && q > 0.5 && !RM) a *= frnd() < 0.5 ? 1 : 0.15;   // crackle
      if (a < 0.1) continue;
      const x = p.x - SK, y = base - p.y;
      if (p.kind === 4) {   // glitter: a little twinkling four-point glint
        const tw = RM ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(p.life * 17 + p.tx)), s = S * 0.55 * tw;
        if (x < -s || x > W + s || y < -s || y > H) continue;
        g.globalAlpha = a * tw; g.drawImage(FSTAR, x - s, y - s, s * 2, s * 2); continue;
      }
      const s = S * p.sz * (0.55 + 0.45 * a), img = FV[p.col];
      if (x < -s * 3 || x > W + s * 3 || y < -s * 3 || y > H) continue;
      if (p.kind === 1 && !many) {   // a glowing tail behind it (willows, chrysanthemums, palms, brocades)
        const tx = p.tx - SK, ty = base - p.ty;
        g.globalAlpha = a * 0.45; g.drawImage(img, (x + tx) / 2 - s * 0.75, (y + ty) / 2 - s * 0.75, s * 1.5, s * 1.5);
      }
      g.globalAlpha = a * 0.9; g.drawImage(img, x - s, y - s, s * 2, s * 2);
    }
    for (const sh of F.shells) { if (sh.L !== L) continue; const x = sh.x - SK, y = base - sh.y, s = S * 1.2; g.globalAlpha = 1; g.drawImage(FV[GOLDI], x - s, y - s, s * 2, s * 2); }
    g.restore();
  }
  // the whole sky glowing a moment in a big near burst's colour
  function fwSkyFlash(g, W, horizon) {
    if (F.sky < 0.02 || RM) return;
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = F.sky * 0.06; g.fillStyle = FVC[F.skyCol]; g.fillRect(-20, -20, W + 40, horizon + 20); g.restore();
  }

  // ---------- the far view: the night sky, the moon, the skyline in three layers, the city or the river below ----------
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 1, riv = 0, ctP = 0, ctIn = 0, ctOut = 0, lastNow = 0;
  const STARS = []; for (let k = 0; k < 46; k++) STARS.push([((k * 0.618) % 1), 0.04 + ((k * 0.377) % 1) * 0.62, (k * 1.7) % 6, 0.6 + ((k * 0.29) % 1) * 0.8]);
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.36), DW = Math.min(DPR, 1990 / w);   // no canvas over ~2000 px
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const HH = (horizon + 40) * DPR, gr = c.createLinearGradient(0, 0, 0, HH);
      gr.addColorStop(0, "#10153a"); gr.addColorStop(0.42, "#1f2760"); gr.addColorStop(0.72, "#3d3a80"); gr.addColorStop(0.88, "#7a5490"); gr.addColorStop(0.97, "#c97a8c"); gr.addColorStop(1, "#e89a86");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, HH);
      seed = 3; for (let k = 0; k < 160; k++) { const x = rnd() * (W + 40) * DPR, y = rnd() * HH * 0.7, r = (0.4 + rnd() * 0.9) * DPR; c.globalAlpha = 0.35 + rnd() * 0.5; c.fillStyle = rnd() < 0.2 ? "#ffe9b0" : "#fff"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
    }, 1);
    // the moon: a big cream moon, flat: a shaded side and craters in two tones, the house outline (no halo)
    const mr = Math.round(H * 0.085), ms = mr * 4;
    const moon = A.bake(ms * DPR, ms * DPR, (c) => {
      c.scale(DPR, DPR); const m = ms / 2;
      c.beginPath(); c.arc(m, m, mr, 0, Math.PI * 2); c.fillStyle = "#fff4d0"; c.fill();
      c.save(); c.beginPath(); c.arc(m, m, mr, 0, Math.PI * 2); c.clip();
      c.beginPath(); c.arc(m + mr * 0.35, m + mr * 0.2, mr * 0.95, 0, Math.PI * 2); c.fillStyle = "#f6e3b4"; c.fill();
      for (const [dx, dy, r] of [[-0.35, -0.25, 0.22], [0.2, 0.35, 0.16], [0.35, -0.3, 0.12], [-0.1, 0.1, 0.09], [-0.45, 0.35, 0.1]]) { c.beginPath(); c.arc(m + dx * mr, m + dy * mr, r * mr, 0, Math.PI * 2); c.fillStyle = "#e6cc98"; c.fill(); c.beginPath(); c.arc(m + dx * mr + r * mr * 0.25, m + dy * mr + r * mr * 0.25, r * mr * 0.7, 0, Math.PI * 2); c.fillStyle = "#dcbd86"; c.fill(); }
      c.restore(); c.beginPath(); c.arc(m, m, mr, 0, Math.PI * 2); c.strokeStyle = O; c.lineWidth = Math.max(1.5, mr * 0.06); c.stroke();
    }, 1);
    // the skyline: buildings of every shape with their windows lit by the thousand, wrapping round seamlessly
    const city = (sd, col, edge, ws, hMin, hMax, bwMin, bwMax, lit, clockAt) => {
      seed = sd; const list = [], blinks = [];
      for (let x = 0; x < w;) { const bw = bwMin + rnd() * (bwMax - bwMin), kind = rnd(), tall = kind < 0.18 ? 1.4 : kind > 0.64 && kind < 0.72 ? 1.32 : kind < 0.56 && kind >= 0.32 ? 1.24 : 1.02, bh = Math.min(hMin + rnd() * (hMax - hMin), h * 0.95 / tall, h * 0.95 - bw * 0.46); list.push({ x, bw, bh, kind, s: rnd() * 1000 | 0 }); x += bw + (rnd() - 0.3) * ws * 3; }
      for (const b of list) if (b.kind < 0.18 || (b.kind > 0.64 && b.kind < 0.72)) blinks.push([b.x + b.bw / 2, h - b.bh - b.bh * (b.kind < 0.18 ? 0.36 : 0.3)]);
      const img = A.bake(w * DW, h * DW, (c) => {
        c.scale(DW, DW); c.lineJoin = "round";
        const draw = (b, ox) => {
          const x = b.x + ox, top = h - b.bh, bw = b.bw, bh = b.bh, k = b.kind;
          c.fillStyle = col; c.beginPath(); c.rect(x, top, bw, bh + 2);
          if (k < 0.18) { c.moveTo(x + bw * 0.32, top); c.lineTo(x + bw / 2, top - bh * 0.36); c.lineTo(x + bw * 0.68, top); }
          else if (k < 0.32) { c.moveTo(x + bw * 0.1, top); c.arc(x + bw / 2, top, bw * 0.4, Math.PI, 0); }
          else if (k < 0.46) { c.rect(x + bw * 0.15, top - bh * 0.12, bw * 0.7, bh * 0.12 + 1); c.rect(x + bw * 0.3, top - bh * 0.22, bw * 0.4, bh * 0.1 + 1); }
          else if (k < 0.56) { c.moveTo(x - 1, top); c.lineTo(x + bw / 2, top - bw * 0.45); c.lineTo(x + bw + 1, top); }
          else if (k < 0.64) { c.rect(x + bw * 0.55, top - bh * 0.16, bw * 0.3, bh * 0.1); c.rect(x + bw * 0.58, top - bh * 0.06, bw * 0.03, bh * 0.06); c.rect(x + bw * 0.79, top - bh * 0.06, bw * 0.03, bh * 0.06); }
          c.fill();
          if (k > 0.64 && k < 0.72) { c.strokeStyle = col; c.lineWidth = Math.max(1, ws * 0.4); c.beginPath(); c.moveTo(x + bw / 2, top); c.lineTo(x + bw / 2, top - bh * 0.3); c.stroke(); }
          if (edge) { c.strokeStyle = edge; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, top + bh); c.lineTo(x, top); c.lineTo(x + bw, top); c.lineTo(x + bw, top + bh); c.stroke(); }
          // the windows: rows of little lit squares (some dark), a band of shade down one side
          let s = b.s; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
          for (let wy = top + ws * 1.6; wy < h - ws * 0.5; wy += ws * 2.1) for (let wx = x + ws * 0.9; wx < x + bw - ws * 1.4; wx += ws * 1.75) {
            if (r() > lit) continue; const q = r(); c.fillStyle = q < 0.14 ? WINL : q < 0.7 ? WIN : WIND; c.fillRect(wx, wy, ws, ws * 1.25);
          }
          c.fillStyle = "rgba(10,10,40,.16)"; c.fillRect(x + bw * 0.72, top, bw * 0.28, bh + 2);
        };
        for (const b of list) for (const o of [0, -w, w]) draw(b, o);
        if (clockAt) {   // the clock tower, far off in the skyline: you can find it from anywhere in the city
          const x = w * clockAt, tw = ws * 9, th = Math.min(h * 0.92, h * 0.95 - tw * 1.4);
          c.fillStyle = col; c.fillRect(x - tw / 2, h - th, tw, th); c.beginPath(); c.moveTo(x - tw * 0.6, h - th); c.lineTo(x, h - th - tw * 1.4); c.lineTo(x + tw * 0.6, h - th); c.fill();
          c.beginPath(); c.arc(x, h - th + tw * 0.9, tw * 0.36, 0, Math.PI * 2); c.fillStyle = "#fff3c4"; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.5; c.stroke();
          c.strokeStyle = O; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, h - th + tw * 0.9); c.lineTo(x, h - th + tw * 0.65); c.moveTo(x, h - th + tw * 0.9); c.lineTo(x + tw * 0.2, h - th + tw * 0.95); c.stroke();
          for (let wy = h - th + tw * 1.6; wy < h - 4; wy += ws * 2.4) { c.fillStyle = WIN; c.fillRect(x - ws * 0.6, wy, ws * 1.2, ws * 1.6); }
        }
      }, 1);
      return { img, blinks };
    };
    const layers = [city(11, "#3a3f80", null, 2, h * 0.25, h * 0.62, 14, 34, 0.55, 0), city(23, "#2a2f6a", "rgba(140,150,220,.35)", 2.6, h * 0.2, h * 0.78, 22, 56, 0.62, 0.32), city(37, "#1f2456", "rgba(150,160,230,.45)", 3.4, h * 0.12, h * 0.5, 34, 80, 0.66, 0)];
    // below the horizon: the city far below (street lights in rows, car lights), or the river with the skyline in it
    const hb = Math.round(H * 0.3);
    const below = A.bake(w * DW, hb * DW, (c) => {
      c.scale(DW, DW); c.fillStyle = NIGHT; c.fillRect(0, 0, w, hb);
      seed = 51;
      for (let r = 0; r < 9; r++) { const y = hb * Math.pow((r + 1) / 10, 1.6), sz = 0.8 + r * 0.35; c.fillStyle = "rgba(60,70,140,.5)"; c.fillRect(0, y - sz * 0.5, w, Math.max(1, sz * 0.6));
        for (let x = rnd() * 20; x < w; x += 10 + rnd() * 26 * (1 + r * 0.2)) { c.fillStyle = rnd() < 0.7 ? WIN : rnd() < 0.5 ? "#fff6d8" : "#ff7a6a"; c.globalAlpha = 0.6 + rnd() * 0.4; c.beginPath(); c.arc(x, y + (rnd() - 0.5) * sz * 3, sz, 0, Math.PI * 2); c.fill(); } }
      c.globalAlpha = 1;
    }, 1);
    // the river: the skyline upside down as ONE flat darker silhouette, a few solid ripple bands breaking it, the window
    // lights as short flat dashes (no blurred copy of the windows)
    const refl = A.bake(w * DW, hb * DW, (c) => {
      c.scale(DW, DW); c.save(); c.scale(1, -0.55); c.drawImage(layers[1].img, 0, -h, w, h); c.restore();
      c.globalCompositeOperation = "source-in"; c.fillStyle = "#2b3676"; c.fillRect(0, 0, w, hb);
      c.globalCompositeOperation = "destination-over"; c.fillStyle = "#1c2860"; c.fillRect(0, 0, w, hb);
      c.globalCompositeOperation = "source-over";
      seed = 61; for (let k = 0; k < 140; k++) { const x = rnd() * w, y = rnd() * hb * 0.8, l = 4 + rnd() * 18; c.fillStyle = rnd() < 0.6 ? "#a8915e" : "#8f8a86"; c.fillRect(x, y, l, Math.max(1.5, hb * 0.012)); }
      for (const [f, t] of [[0.12, 0.022], [0.26, 0.03], [0.42, 0.04], [0.6, 0.05], [0.8, 0.06]]) { c.fillStyle = "#1c2860"; c.fillRect(0, hb * f, w, hb * t); }
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, moon, ms, layers, w, h, below, refl, hb };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const smooth = (p) => { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); };
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR; lastSkyX = skyX;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player(), st = R && R.state;
    // the show's clock: the race's own time while racing (so a pause holds it), the real time in the countdown
    let dt = lastNow ? clamp(now - lastNow, 0, 0.05) : 0; lastNow = now;
    if (st === "race" || st === "finish") { dt = F.lastRace >= 0 && t >= F.lastRace ? clamp(t - F.lastRace, 0, 0.1) : 0; F.lastRace = t; } else F.lastRace = -1;
    let si = 0;
    if (me && TR) {
      const s = TR.at(me.z); si = s.i; alt += (s.alt - alt) * 0.05;
      const wantR = s.seaL < 9 || s.seaR < 9 || s.zone === "quay" || s.zone === "bridge" ? 1 : 0; riv += (wantR - riv) * 0.04;
      F.lap = clamp(Math.floor(Math.max(0, me.d) / TR.LEN), 0, 2); F.prog = clamp(Math.max(0, me.d) / TR.LEN - F.lap, 0, 1);
      const at = TR.stretch;
      ctP = smooth((si - (at.clock - 80)) / 70) * (1 - smooth((si - at.spiral) / 34));   // the clock tower: there as you come, gone down the spiral
      ctIn = smooth((si - at.clock) / 40); ctOut = smooth((si - at.spiral + 6) / 34);
      if (si > at.spiral + 60 || si < at.clock - 90) ctP = 0;
    }
    if (st !== F.state) { if (st === "finish" && F.state === "race") F.big = 1; F.state = st; }
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    // twinkling stars, a shooting star now and then
    for (const [fx, fy, ph, sz] of STARS) { const q = 0.5 + 0.5 * Math.sin(now * (1.3 + sz) + ph); if (q < 0.25) continue; const x = mod(fx * W * 1.3 - skyX * 0.02, W * 1.3) - W * 0.15, y = fy * horizon, r = H * 0.006 * sz * q; g.globalAlpha = q; g.drawImage(TWK, x - r, y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
    const sq = mod(now * 0.11, 1);
    if (sq < 0.08 && !RM) { const q = sq / 0.08, x0 = W * (0.15 + mod(Math.floor(now * 0.11) * 0.37, 0.6)), y0 = horizon * 0.12, x = x0 + q * W * 0.25, y = y0 + q * horizon * 0.18;
      g.strokeStyle = `rgba(255,250,230,${(1 - q) * 0.9})`; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - W * 0.05, y - horizon * 0.035); g.stroke(); }
    const mx = mod(W * 0.78 - skyX * 0.025, W * 1.5) - W * 0.25, my = horizon * 0.26, ms = sky.ms;
    g.drawImage(sky.moon, px(mx - ms / 2, DPR), px(my - ms / 2, DPR), ms, ms);
    sky.moonX = mx;
    const sink = alt * sky.h * 0.42, hy = horizon - sky.h + 2;
    const SK = skyX * 0.07;
    const layer = (li, sp) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.55 + li * 0.3);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + dy, sky.w, sky.h); }
      if (li) { g.fillStyle = "#ff6a5a"; for (const [bx, by] of L.blinks) {   // the red lights on the spires and masts, blinking
        const q = Math.sin(now * 2.4 + bx * 0.07); if (q < 0.3) continue;
        for (let k = -1; k <= 1; k++) { const xx = off + bx + k * sky.w; if (xx < -6 || xx > W + 6) continue; g.globalAlpha = q; g.beginPath(); g.arc(xx, hy + dy + by, 1.6 + li * 0.4, 0, Math.PI * 2); g.fill(); }
      } }
      g.globalAlpha = 1;
    };
    layer(0, 0.04);
    F.hz = horizon;
    if (st === "race" || st === "finish" || st === "count" || st === "results") fwStep(dt, W, H);
    fwSkyFlash(g, W, horizon);
    fwDraw(g, W, H, horizon, 0);
    layer(1, 0.1); layer(2, 0.2);
    fwDraw(g, W, H, horizon, 1);
    // below the horizon: the city far below, or the river (with the skyline in it) when you're down by the water
    const off = px(mod(-skyX * 0.3, sky.w), DPR);
    for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(sky.below, ox, horizon - 1, sky.w, sky.hb); if (riv > 0.02) { g.globalAlpha = riv; g.drawImage(sky.refl, ox, horizon - 1, sky.w, sky.hb); g.globalAlpha = 1; } }
    g.fillStyle = riv > 0.5 ? "#1c2860" : NIGHT; g.fillRect(-20, horizon + sky.hb - 2, W + 40, H);
    if (riv > 0.05) reflections(g, W, H, horizon, SK);
    if (ctP > 0.01) drawClockTower(g, W, H, horizon, t);
  }
  // the fireworks and the moon in the far river, below the horizon (the near water gets them in segment())
  function reflections(g, W, H, horizon, SK) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (const l of F.lights) {
      if (l.b < 0.05) continue; const x = l.x - lastSkyX * l.k; if (x < -40 || x > W + 40) continue;
      for (let k = 0; k < 6; k++) { const y = horizon + 2 + k * sky.hb * 0.12, w = (6 + k * 3) * (l.k > 0.1 ? 1.8 : 1); g.globalAlpha = riv * Math.min(1, l.b) * 0.5 * (1 - k / 7); g.fillStyle = l.fill; g.fillRect(x - w / 2 + Math.sin(now * 3 + k * 1.7) * 4, y, w, sky.hb * 0.07); }
    }
    g.globalAlpha = riv * 0.35; g.fillStyle = "#fff4d0";
    for (let k = 0; k < 6; k++) { const w = 10 + k * 4; g.fillRect(sky.moonX - w / 2 + Math.sin(now * 2 + k) * 3, horizon + 3 + k * sky.hb * 0.13, w, sky.hb * 0.05); }
    g.restore();
  }
  // THE CLOCK TOWER, beside you all the way round its ring: ahead as you leave the skybridge, growing, then off to your
  // left as you circle it (it stays put while the skyline turns behind it), then gone as you start down the spiral
  function drawClockTower(g, W, H, horizon, t) {
    // (bgfix: going down the spiral it used to slide half the view away in about half a second; now it just drifts a
    // little as it fades out)
    // (the whole tower reads: its star just inside the top of the view, between the HUD's corners; the clock face well
    // below the HUD, its feet down behind the ring's rail)
    const sc = lerp(0.5, 1, ctIn), x = lerp(W * 0.36, W * 0.31, ctIn) - ctOut * W * 0.12, Ht = H * 0.88 * sc, Wt = Ht * CT.w / CT.h;
    const top = lerp(horizon - H * 0.02, Math.min(horizon - H * 0.03, H * 0.38), ctIn) - Ht * CT.clock[1] / CT.h, u = Wt / CT.w;
    g.globalAlpha = ctP;
    g.drawImage(A.pick(SPR.cytowerC, Wt * DPRn), x - Wt / 2, top, Wt, Ht);
    // the clock face: lit from inside, the real time
    const fr = CT.clock[2] * u, fx = x, fy = top + CT.clock[1] * u;
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = ctP * (0.45 + 0.08 * Math.sin(t * 2)); g.drawImage(GLOW, fx - fr * 1.8, fy - fr * 1.8, fr * 3.6, fr * 3.6); g.restore();
    g.globalAlpha = ctP;
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    g.drawImage(A.pick(SPR.cydial, fr * 2.2 * DPRn), fx - fr - 10 * u, fy - fr - 10 * u, fr * 2 + 20 * u, fr * 2 + 20 * u);
    const hand = (a, len, w, col) => { g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.sin(a) * len, fy - Math.cos(a) * len); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
    hand(h / 12 * Math.PI * 2, fr * 0.48, Math.max(2, fr * 0.09), O); hand(m / 60 * Math.PI * 2, fr * 0.68, Math.max(1.6, fr * 0.06), O); hand(s / 60 * Math.PI * 2, fr * 0.72, Math.max(1, fr * 0.025), "#e0564a");
    circ(g, fx, fy, Math.max(2, fr * 0.07)); g.fillStyle = GOLD; g.fill();
    // the bell swinging in the belfry, the windows glowing
    const bw = 110 * u; g.save(); g.translate(x, top + (CT.bell[1] - 60) * u); g.rotate(Math.sin(t * 1.6) * 0.35); g.drawImage(A.pick(SPR.cybell, bw * DPRn), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
    g.save(); g.globalCompositeOperation = "lighter";
    for (const [wx, wy] of CT.wins) { const q = 0.35 + 0.15 * Math.sin(t * 1.3 + wx + wy * 0.01); g.globalAlpha = ctP * q; g.drawImage(GLOW, x + (wx - CT.w / 2) * u - 90 * u, top + (wy + 75) * u - 110 * u, 180 * u, 220 * u); }
    g.restore();
    g.globalAlpha = 1;
  }
  function drawHaze(g, W, H, horizon) {
    if (!sky) return;
    g.drawImage(HAZE, -20, horizon - H * 0.05, W + 40, H * 0.1);
  }

  // ---------- the road ----------
  const ROAD = ["#8a85a6", "#837e9f"], PAINT = "#fffaf0", KERB = ["#ef6a5e", "#fff4e6"], ROOFC = ["#7d7699", "#766f92"],
    PAVE = ["#a08ea6", "#98869e"], COBB = ["#857a9a", "#7e7393"], RIV = ["#25316e", "#2a3776"], STEEL = "#6a7ab8", GLASSB = "#121840";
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
  // the city far below past the edge: a couple of street lights twinkling down there on some rows
  function farLights(g, s, x1, y1, w1, side, from, W) {
    const i = s.i; if (i % 3 || y1 - (s.p2.screen.y) < 0.3) return;
    for (let k = 0; k < 2; k++) {
      const u = from + 0.6 + ((i * 7 + k * 13) % 17) * 0.45, x = x1 + side * w1 * u; if (x < -4 || x > W + 4) continue;
      const r = clamp(w1 * 0.006, 0.8, 2.4); g.fillStyle = (i + k) % 5 ? WIN : "#fff6d8"; g.fillRect(x - r, y1 - r * 2, r * 2, r * 1.6);
    }
  }
  // the river one side: rippling water, lamp reflections, the fireworks' colours in it
  function water(g, s, x1, y1, w1, x2, y2, w2, side, sea, W) {
    const i = s.i, far = side < 0 ? (x1 + 20) / Math.max(1, w1) + 2 : (W - x1 + 20) / Math.max(1, w1) + 2, wave = Math.floor(i / 4 + now * 2) % 2;
    if (sea >= far) return;
    band(g, x1, y1, w1, x2, y2, w2, side, sea, Math.max(sea + 0.1, far + 4), RIV[wave]);
    if (i % 5 === 0) band(g, x1, y1, w1, x2, y2, w2, side, sea + 1.0 + (i % 3) * 1.1, sea + 1.25 + (i % 3) * 1.1, "rgba(150,170,255,.25)");
    const h = y1 - y2; if (h < 0.4 || (!F.lit && i % 2)) return;
    g.save(); g.globalCompositeOperation = "lighter";
    for (const l of F.lights) {
      if (l.b < 0.06) continue;
      const x = l.x - lastSkyX * l.k + Math.sin(i * 1.3 + now * 4) * w1 * 0.05; if (side > 0 ? x < x1 + w1 * sea : x > x1 - w1 * sea) continue; if (x < -10 || x > W + 10) continue;
      const ww = Math.max(2, w1 * 0.1) * (0.6 + Math.min(1, l.b)); g.globalAlpha = Math.min(1, l.b) * 0.38; g.fillStyle = l.fill; g.fillRect(x - ww / 2, y2, ww, h + 0.6);
    }
    if (sky && i % 2 === 0) { const x = sky.moonX + Math.sin(i * 0.9 + now * 2.5) * w1 * 0.06; if (side > 0 ? x > x1 + w1 * sea : x < x1 - w1 * sea) { g.globalAlpha = 0.22; g.fillStyle = "#fff4d0"; g.fillRect(x - Math.max(2, w1 * 0.07), y2, Math.max(4, w1 * 0.14), h + 0.6); } }
    g.restore();
  }
  let padAt = new Map(), lastSkyX = 0;
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "gap") {   // an alley between two buildings: far down there, the street's lights
      g.fillStyle = GLASSB; g.fillRect(0, y2, W, y1 - y2);
      if (i % 2 === 0) { const r = clamp(w1 * 0.006, 0.8, 2.4); g.fillStyle = WIN; for (const u of [-0.7, 0.1, 0.8]) g.fillRect(x1 + u * w1 - r, y1 - r * 2, r * 2, r * 1.6); }
      if (i % 2 === 1 && w1 > 6) {   // fairy lights strung across the alley, sagging, twinkling
        const a = x1 - w1 * 1.7, b = x1 + w1 * 1.7, yy = y1 - (y1 - y2) * 0.5, sag = w1 * 0.08;
        g.beginPath(); g.moveTo(a, yy); g.quadraticCurveTo(x1, yy + sag * 2, b, yy); g.strokeStyle = "#3a3060"; g.lineWidth = Math.min(3, Math.max(1, w1 * 0.006)); g.stroke();
        g.save(); g.globalCompositeOperation = "lighter";
        for (let k = 0; k <= 16; k++) { const q = k / 16, x = lerp(a, b, q), y = yy + sag * 4 * q * (1 - q), tw = Math.sin(now * 3 + k * 1.7 + i), r = Math.min(16, w1 * 0.035) * (0.8 + 0.25 * tw);
          g.globalAlpha = 0.7 + 0.3 * tw; g.drawImage(FG[[GOLDI, ROSEI, MINTI, WHITEI, ORAI][k % 5]], x - r, y - r, r * 2, r * 2); }
        g.restore();
      }
      return;
    }
    if (s.glass) {   // the skybridge: a glass floor over the city far below, steel beams across it, the tube's edges
      g.fillStyle = GLASSB; g.fillRect(0, y2, W, y1 - y2);
      if (i % 2 === 0) { const r = clamp(w1 * 0.006, 0.8, 2.4); for (let k = 0; k < 5; k++) { const u = -2.6 + ((i * 3 + k * 7) % 13) * 0.42; g.fillStyle = (i + k) % 4 ? WIN : "#fff6d8"; g.fillRect(x1 + u * w1 - r, y1 - r * 1.6, r * 2, r * 1.4); } }
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.32, i % 2 ? "#7a86c0" : "#727eb8");
      pair(g, x1, y1, w1, x2, y2, w2, 1.32, 1.32 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, "rgba(150,205,255,.30)");
      if (i % 3 === 0) poly(g, x1 - w1 * 1.32, y1, x1 + w1 * 1.32, y1, x1 + w1 * 1.32, y1 - Math.max(0.7, (y1 - y2) * 0.22), x1 - w1 * 1.32, y1 - Math.max(0.7, (y1 - y2) * 0.22), STEEL);
      pair(g, x1, y1, w1, x2, y2, w2, 0.96, 1.0, "rgba(255,250,240,.7)");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.02, 2 / 3 + 0.02, "rgba(255,216,106,.85)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    const roof = s.roof;
    if (z === "clock") {   // the clock ring's terrace: the drop to the tower on your left (the tower shows there), the terrace on your right
      const xl = x1 - w1 * (roof + 0.08), xl2 = x2 - w2 * (roof + 0.08);
      g.fillStyle = ROOFC[k5]; g.beginPath(); g.moveTo(xl, y1); g.lineTo(W + 10, y1); g.lineTo(W + 10, y2); g.lineTo(xl2, y2); g.closePath(); g.fill();
      band(g, x1, y1, w1, x2, y2, w2, -1, roof + 0.02, roof + 0.08, STONE); band(g, x1, y1, w1, x2, y2, w2, -1, roof + 0.08, roof + 0.08 + o, O);
      farLights(g, s, x1, y1, w1, 1, roof + 0.3, W);
    } else if (z === "spiral") {   // down the spiral: the drop on your left (the city far below), the core's foot on your right
      g.fillStyle = NIGHT; g.fillRect(0, y2, W, y1 - y2);
      farLights(g, s, x1, y1, w1, -1, 1.6, W);
      if (s.seaR < 50) water(g, s, x1, y1, w1, x2, y2, w2, 1, Math.max(s.seaR, 3.2), W);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.12, 2.4, ["#a08ea6", "#98869e"][k5]);
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 1.5, "#9a92b8"); band(g, x1, y1, w1, x2, y2, w2, -1, 1.5, 1.5 + o, O);
    } else if (z === "bridge") {   // the bridge deck: the river both sides, a steel edge with rivets
      g.fillStyle = RIV[Math.floor(i / 4 + now * 2) % 2]; g.fillRect(0, y2, W, y1 - y2);
      water(g, s, x1, y1, w1, x2, y2, w2, 1, 1.25, W); water(g, s, x1, y1, w1, x2, y2, w2, -1, 1.25, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.25, i % 2 ? STEEL : "#6272b0");
      if (i % 2 === 0) { const r = Math.max(0.6, w1 * 0.012); g.fillStyle = GOLDL; for (const d of [-1, 1]) g.fillRect(x1 + d * w1 * 1.13 - r, y1 - r * 2, r * 2, r * 2); }
      pair(g, x1, y1, w1, x2, y2, w2, 1.25, 1.25 + o, O);
    } else if (z === "ramp") {   // the ramp up between the buildings: the drop both sides
      g.fillStyle = NIGHT; g.fillRect(0, y2, W, y1 - y2);
      farLights(g, s, x1, y1, w1, -1, 1.5, W); farLights(g, s, x1, y1, w1, 1, 1.5, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.45, ["#a59ab8", "#9d92b0"][k5]); pair(g, x1, y1, w1, x2, y2, w2, 1.45, 1.45 + o, O);
    } else if (roof) {   // a rooftop: gravel to the parapet, the city far below past it
      g.fillStyle = NIGHT; g.fillRect(0, y2, W, y1 - y2);
      farLights(g, s, x1, y1, w1, -1, roof + 0.4, W); farLights(g, s, x1, y1, w1, 1, roof + 0.4, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, roof + 0.1, ROOFC[k5]);
      if (i % 6 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.11, roof + 0.1, "rgba(60,50,100,.18)");
      roofBits(g, s, x1, y1, w1, x2, y2, w2, roof, W);
      pair(g, x1, y1, w1, x2, y2, w2, roof + 0.1, roof + 0.1 + o, O);
    } else {   // the waterfront and the far bank's streets: paving (or cobbles), the river one side
      const base = z === "quay" ? PAVE : COBB;
      g.fillStyle = base[k5]; g.fillRect(0, y2, W, y1 - y2);
      if (i % 2 === 0 && y1 - y2 > 1) pair(g, x1, y1, w1, x2, y2, w2, 1.3, 9, "rgba(60,40,90,.08)");
      if (s.seaR < 50) water(g, s, x1, y1, w1, x2, y2, w2, 1, s.seaR, W);
      if (s.seaL < 50) water(g, s, x1, y1, w1, x2, y2, w2, -1, s.seaL, W);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.32, "#b8a8c0");
      if (z === "quay") promenade(g, s, x1, y1, w1, x2, y2, w2);
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    if (s.cobble) { cobbleRoad(g, s, x1, y1, w1, x2, y2, w2); return; }
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (TR && i === TR.stretch.lip) { poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, GOLD); return; }
    roadBits(g, s, x1, y1, w1, x2, y2, w2, W);
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  // the roof between the kerb and the parapet: gravel, a seam of tar, now and then a glass skylight glowing from below
  // (a few tiny rects a piece, and only where the piece is tall enough on screen to show them)
  function roofBits(g, s, x1, y1, w1, x2, y2, w2, roof, W) {
    const i = s.i, dy = y1 - y2; if (dy < 0.6) return;
    const L = mod(i, 46), side = Math.floor(i / 46) % 2 ? 1 : -1;
    if (L >= 8 && L <= 13) {   // a long skylight: a dark frame, warm glass panes, a glazing bar down the middle
      const a = 1.2, b = roof - 0.12;
      band(g, x1, y1, w1, x2, y2, w2, side, a - 0.03, b + 0.03, STONED);
      if (L > 8 && L < 13) { band(g, x1, y1, w1, x2, y2, w2, side, a, b, WIN); band(g, x1, y1, w1, x2, y2, w2, side, a + 0.04, a + 0.1, WINL);
        band(g, x1, y1, w1, x2, y2, w2, side, (a + b) / 2 - 0.01, (a + b) / 2 + 0.01, IRON); }
    }
    if (dy < 1.4) return;
    for (let k = 0; k < 7; k++) {   // gravel: light and dark chips
      const q = hsh(i * 11 + k), sd = q < 0.5 ? -1 : 1, u = 1.14 + hsh(i * 13 + k) * (roof - 0.08 - 1.14), x = x1 + sd * w1 * u;
      if (x < -3 || x > W + 3) continue;
      const rw = Math.max(1, w1 * 0.012), rh = Math.max(1, Math.min(dy * 0.5, rw * 0.5));
      g.fillStyle = k % 3 ? "rgba(60,50,100,.35)" : "rgba(220,215,240,.45)"; g.fillRect(x - rw / 2, y2 + dy * hsh(i + k * 3), rw, rh);
    }
    if (mod(i, 23) === 7) { const sd = i % 2 ? 1 : -1; band(g, x1, y1, w1, x2, y2, w2, sd, 1.3, 1.34, "rgba(40,36,80,.5)"); }   // a tar patch
  }
  // the road: asphalt flecks, a sealed crack wandering along, now and then a manhole cover
  // (round 2) THE WATERFRONT PROMENADE: big flagstones laid in courses (joints across and along), lantern light warming
  // the stone, a darker granite edging by the kerb, and a lit band where the lantern posts stand
  function promenade(g, s, x1, y1, w1, x2, y2, w2) {
    const i = s.i, dy = y1 - y2; if (dy < 0.8) return;
    const lim = Math.min(s.seaR || 9, 9) - 0.05;
    pair(g, x1, y1, w1, x2, y2, w2, 1.32, 1.5, i % 2 ? "#8f7f98" : "#887891");   // granite edging
    if (i % 3 === 0) pair(g, x1, y1, w1, x2, y2, w2, 1.5, lim, "rgba(50,35,80,.22)");   // the joint between courses
    for (const u of (i % 6 < 3 ? [1.9, 2.5] : [2.2])) if (u < lim) pair(g, x1, y1, w1, x2, y2, w2, u - 0.02, u + 0.02, "rgba(50,35,80,.2)");   // flags staggered course by course
    if (mod(i, 12) < 4) pair(g, x1, y1, w1, x2, y2, w2, 1.5, Math.min(lim, 2.1), "rgba(255,200,130,.14)");   // lantern light pooling on the stone
    if (lim < 6) {   // the town side runs on past the river's edge: more flags out to the buildings
      if (i % 3 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, lim, 7, "rgba(50,35,80,.22)");
      for (const u of (i % 6 < 3 ? [3.1, 3.7, 4.3, 4.9] : [2.8, 3.4, 4.0, 4.6, 5.2])) if (u > lim) band(g, x1, y1, w1, x2, y2, w2, -1, u - 0.02, u + 0.02, "rgba(50,35,80,.2)");
    }
  }
  // (round 2) THE MOSSY COBBLES of the old-town waterfront: dusky granite setts in a running bond under the night sky,
  // their tops warmed by the lanterns, moss in the joints (the house fancy brick road, night-time edition)
  const SETT = ["#9c8fae", "#9184a6", "#a89bba", "#8a7d9f", "#a093b3"], JOINT = "#5f5478", MOSSC = ["#6f9a72", "#5f8a66", "#82ab80"];
  function cobbleRoad(g, s, x1, y1, w1, x2, y2, w2) {
    const i = s.i, dy = y1 - y2;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, JOINT);
    if (dy < 2.2) { poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, i % 2 ? "#958aa8" : "#9a8fae"); pads(g, s, x1, y1, w1, x2, y2, w2); return; }
    const rows = dy > 16 ? 3 : dy > 7 ? 2 : 1, n = 9, P = (pc, u) => [lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)];
    const paths = SETT.map(() => new Path2D()), tops = new Path2D(), moss = new Path2D();
    const quad = (pt, pa, pb, ua, ub) => { const a = P(pa, ua), b = P(pa, ub), c = P(pb, ub), d = P(pb, ua); pt.moveTo(a[0], a[1]); pt.lineTo(b[0], b[1]); pt.lineTo(c[0], c[1]); pt.lineTo(d[0], d[1]); pt.closePath(); };
    for (let r = 0; r < rows; r++) {
      const pa = r / rows, pb = (r + 1) / rows, gp = (pb - pa) * 0.12, off = ((i * rows + r) % 2) * 0.5, gu = 0.022;
      for (let k = -1; k < n; k++) {
        let ua = -1 + (k + off) * 2 / n, ub = ua + 2 / n; ua = Math.max(-1, ua) + gu * 0.5; ub = Math.min(1, ub) - gu * 0.5; if (ub <= ua) continue;
        const hv = hsh(i * 31 + r * 7 + k);
        quad(paths[(hv * SETT.length) | 0], pa + gp * 0.5, pb - gp * 0.5, ua, ub);
        if (dy > 5) quad(tops, pb - gp * 0.5 - (pb - pa) * 0.22, pb - gp * 0.5, ua + gu * 0.3, ub - gu * 0.3);
        if (dy > 4 && hv > 0.74) quad(moss, pa, pb, ub - gu * 0.2, ub + gu * 1.4);
        if (dy > 4 && hv < 0.14) quad(moss, pb - gp * 1.2, pb + gp * 0.4, ua, ua + (ub - ua) * 0.6);
      }
    }
    paths.forEach((pt, k) => { g.fillStyle = SETT[k]; g.fill(pt); });
    g.fillStyle = mod(i, 12) < 4 ? "rgba(255,214,150,.45)" : "rgba(255,236,210,.28)"; g.fill(tops);   // brighter under the lanterns
    g.fillStyle = MOSSC[i % 3]; g.fill(moss);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  function roadBits(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, dy = y1 - y2; if (dy < 1.2) return;
    for (let k = 0; k < 6; k++) {
      const u = (hsh(i * 7 + k) * 2 - 1) * 0.86, x = x1 + u * w1, rw = Math.max(1, w1 * 0.01), rh = Math.max(1, Math.min(dy * 0.45, rw * 0.45));
      g.fillStyle = k % 2 ? "rgba(60,55,100,.28)" : "rgba(235,230,250,.22)"; g.fillRect(x - rw / 2, y2 + dy * hsh(i * 3 + k), rw, rh);
    }
    const c = mod(i, 90);
    if (c < 18) { const u0 = 0.3 + 0.12 * Math.sin(i * 0.31), u1 = 0.3 + 0.12 * Math.sin((i + 1) * 0.31), sd = Math.floor(i / 90) % 2 ? 1 : -1, w = 0.008;
      g.fillStyle = "rgba(50,44,90,.22)"; g.beginPath(); g.moveTo(x1 + sd * w1 * (u0 - w), y1); g.lineTo(x1 + sd * w1 * (u0 + w), y1); g.lineTo(x2 + sd * w2 * (u1 + w), y2); g.lineTo(x2 + sd * w2 * (u1 - w), y2); g.closePath(); g.fill(); }
    if (mod(i, 37) === 18 && dy > 2) {   // a manhole cover (iron, a ring and a cross-hatch)
      const u = i % 2 ? 0.42 : -0.42, cx = (x1 + x2) / 2 + u * (w1 + w2) / 2, cy = (y1 + y2) / 2, rx = (w1 + w2) / 2 * 0.13, ry = Math.max(1, dy * 0.42);
      ell(g, cx, cy, rx, ry); g.fillStyle = "#5f5a85"; g.fill(); ell(g, cx, cy, rx * 0.78, ry * 0.78); g.fillStyle = "#6e6894"; g.fill();
      g.fillStyle = "#5a5480"; for (let k = -2; k <= 2; k++) g.fillRect(cx + k * rx * 0.28 - Math.max(0.5, rx * 0.04), cy - ry * 0.6, Math.max(1, rx * 0.08), ry * 1.2);
    }
  }
  // the boost pads: a navy pad, gold chevrons lighting up one after another
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#2f4a8a");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : GOLDL; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the suspension bridge's cables, with their lights (drawn from the sprite pass, far to near) ----------
  // Line widths are capped, so a cable right by the camera never becomes a giant slab.
  let cT = -1; const prev = [];
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    if (t !== cT) { cT = t; prev.length = 0; }
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) { const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a > 0) { g.globalAlpha = a; draw(SP.cytower, sx, sy, ww, clip); for (const d of [-1, 1]) glowAt(g, sx + d * 0.8 * rw, sy - 3200 * vk, 700 * vk, t, sp.n + d); g.globalAlpha = 1; } }
    const off = B.cx * rw, yT = sy - sp.h * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round";
    const cap = (v) => Math.min(v, 7);
    if (!sp.tower && !sp.anchor && rw > 2.5) { g.beginPath(); g.moveTo(xl, yR); g.lineTo(xl, yT); g.moveTo(xr, yR); g.lineTo(xr, yT); g.strokeStyle = "#c9cfee"; g.lineWidth = cap(Math.max(0.7, rw * 0.018)); g.stroke(); }
    if (P) {
      const lw = cap(Math.max(1.2, (rw + P.rw) / 2 * 0.05));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = lw + Math.max(1, lw * 0.6); g.stroke(); g.strokeStyle = "#e8ecff"; g.lineWidth = lw; g.stroke();
      if (!sp.tower && !P.tower) {   // the railing along the deck
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = cap(Math.max(1.2, rw * 0.04)); g.stroke(); g.strokeStyle = STEEL; g.lineWidth = cap(Math.max(0.8, rw * 0.026)); g.stroke();
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = IRON; g.lineWidth = cap(Math.max(0.8, rw * 0.03)); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.cyanchor, x, sy, rw * 420 / 1300, clip);
    // the lights strung along the main cables: a bulb at every hanger, chasing in warm colours
    if (!sp.anchor && yT < clip) {
      const r = Math.max(1.2, Math.min(rw * 0.07, 14)), q = mod(Math.floor(now * 6) - sp.n / 2, 4);
      g.save(); g.globalCompositeOperation = "lighter";
      for (const x of [xl, xr]) { g.globalAlpha = q === 0 ? 1 : 0.65; g.drawImage(FG[sp.n % 4 === 1 ? GOLDI : sp.n % 4 === 3 ? ROSEI : WHITEI], x - r * 1.6, yT - r * 1.6, r * 3.2, r * 3.2); }
      g.restore();
    }
    if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  // a soft warm glow (a lamp lit): pulses a touch
  function glowAt(g, x, y, r, t, ph) {
    if (r < 2) return; const a = g.globalAlpha, p = 0.75 + 0.25 * Math.sin(t * 3.3 + ph * 1.7);
    g.globalAlpha = a * 0.6 * p; g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); g.globalAlpha = a;
  }
  // fairy-light bulbs twinkling: a glow on some of them, the rest resting (cheap: only near pieces get them)
  function twinkleBulbs(g, list, x0, top, u, t, ph, size) {
    if (!list || u * size < 2.4) return;
    const a = g.globalAlpha; g.save(); g.globalCompositeOperation = "lighter";
    for (let k = 0; k < list.length; k++) {
      const [bx, by, c] = list[k], q = Math.sin(t * 2.6 + k * 1.9 + ph); if (q < 0.1) continue;
      const r = size * u * (0.8 + 0.5 * q); g.globalAlpha = a * (0.35 + 0.5 * q);
      g.drawImage(FG[[GOLDI, WHITEI, ROSEI, MINTI, ORAI][c]], x0 + bx * u - r, top + by * u - r, r * 2, r * 2);
    }
    g.restore(); g.globalAlpha = a;
  }
  // windows lighting up and going dark now and then (a dark pane drawn over a lit one, or a warm one over a dark one)
  function winBlink(g, list, x0, top, u, t, ph) {
    if (!list || u < 0.05) return;
    for (let k = 0; k < list.length; k++) {
      const [wx, wy, w, h, lit] = list[k], q = mod(t * 0.07 + k * 0.37 + ph, 1); if (q > 0.22) continue;
      g.fillStyle = lit ? WOFF : WIN; g.fillRect(x0 + (wx + w * 0.12) * u, top + (wy + h * 0.1) * u, w * 0.76 * u, h * 0.8 * u);
    }
  }
  function puffAt(g, x, y, r, a) { if (r < 0.5) return; g.globalAlpha = a; g.drawImage(PUFF, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { cyrail: { kinds: ["cyrail"], W: 1300, h: 320, pw: 40, post: IRONL, cap: "ball", capC: GOLD, every: 3, rails: [[270, 28, "#8a92c8", 0], [150, 28, "#8a92c8", 0]] } };
  // (r3-d3: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["cypar"], W: 1300, gap: 5, inset: 0, crop: [0.01, 0.99] }, { kinds: ["cycore0", "cycore1"], W: 2300, gap: 4, inset: 0 }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the roof parapets
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (k === "cyhang" || k === "cyanchor" || k === "cytower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k.startsWith("cybldg")) {   // a building past the parapet: windows coming and going, smoke, a blinking spire
      const a = sp.seg != null ? KIT().fade(sp) : 1; if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      const v = +k[6], I = BINFO[v], u = ww / BLD.w, top = sy - ww * BLD.h / BLD.w, x0 = sx - ww / 2;
      if (ww > 24 && top < clip) {
        const cl = KIT().clipTo(g, clip);
        winBlink(g, I.wins, x0, top, u, t, sp.ph || v);
        for (const [x, y] of I.smoke) KIT().smoke(g, x0 + x * u, top + y * u, 34 * u, t, (sp.ph || 0) + x);
        for (const [x, y] of I.blink) if (Math.sin(t * 2.4 + v) > 0.2) { g.save(); g.globalCompositeOperation = "lighter"; g.drawImage(FG[REDI], x0 + x * u - 40 * u, top + y * u - 40 * u, 80 * u, 80 * u); g.restore(); }
        twinkleBulbs(g, I.bulbs, x0, top, u, t, sp.ph || 0, 22);
        if (cl) g.restore();
      }
      g.globalAlpha = 1; return true;
    }
    if (k === "cywtower") {
      const a = sp.seg != null ? KIT().fade(sp) : 1; if (a <= 0) return true;
      g.globalAlpha = a; draw(SP.cywtower, sx, sy, ww, clip);
      const u = ww / WT.w, top = sy - ww * WT.h / WT.w; if (top + WT.lamp[1] * u < clip) glowAt(g, sx + (WT.lamp[0] - WT.w / 2) * u, top + (WT.lamp[1] - 20) * u, 70 * u, t, sp.seg || 0);
      g.globalAlpha = 1; return true;
    }
    if (k === "cychim") {
      draw(SP.cychim, sx, sy, ww, clip);
      const u = ww / CHIM.w, top = sy - ww * CHIM.h / CHIM.w;
      if (ww > 16 && top < clip) { const cl = KIT().clipTo(g, clip); for (const [x, y] of CHIM.smoke) KIT().smoke(g, sx + (x - CHIM.w / 2) * u, top + y * u, 40 * u, t, (sp.ph || 0) + x * 0.01); if (cl) g.restore(); }
      return true;
    }
    if (k === "cyvent") { draw(SP["cyvent_" + mod(Math.floor(t * 8 + (sp.ph || 0)), 3)], sx, sy, ww, clip); return true; }
    if (k === "cyskylight") { draw(SP.cyskylight, sx, sy, ww, clip); const top = sy - ww * 300 / 460; if (top < clip) glowAt(g, sx, top + ww * 0.25, ww * 0.45, t, sp.ph || 0); return true; }
    if (k === "cytree0" || k === "cytree1") {
      const v = +k[6], u = ww / 440, top = sy - ww * 700 / 440;
      KIT().sway(g, SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.025, draw);
      if (ww > 20 && top < clip) { const cl = KIT().clipTo(g, clip); twinkleBulbs(g, TREEI[v].bulbs, sx - ww / 2, top, u, t, sp.ph || 0, 20); if (cl) g.restore(); }
      return true;
    }
    if (k === "cylamp") {   // a street lamp, its two globes glowing
      draw(SP.cylamp, sx, sy, ww, clip);
      const u = ww / LAMP.w, top = sy - ww * LAMP.h / LAMP.w;
      if (top < clip && ww > 3) for (const [x, y] of LAMP.globes) glowAt(g, sx + (x - LAMP.w / 2) * u, top + (y - 34) * u, 130 * u, t, (sp.ph || 0) + x);
      return true;
    }
    if (k === "cylampg") {   // a garden post, its paper lantern swinging and glowing
      draw(SP.cylpost, sx, sy, ww, clip);
      const u = ww / GLAMP.w, top = sy - ww * GLAMP.h / GLAMP.w, ax = sx + (GLAMP.arm[0] - GLAMP.w / 2) * u, ay = top + GLAMP.arm[1] * u;
      if (ay > clip || ww < 4) return true;
      const sw = Math.sin(t * 1.9 + (sp.ph || 0)) * 0.22, lw = 100 * u, im = SP["cylant" + (Math.abs(Math.round(sp.ph || 0)) % 6)];
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(ax, ay); g.rotate(sw); g.drawImage(A.pick(im, lw * DPR), -lw / 2, 0, lw, lw * 160 / 120); g.restore();
      glowAt(g, ax - Math.sin(sw) * lw * 0.6, ay + Math.cos(sw) * lw * 0.6, lw * 1.5, t, sp.ph || 0);
      if (cl) g.restore();
      return true;
    }
    if (k === "cypar") {   // the parapet: its fairy lights twinkling (only close by, where you can see them)
      const v = sp.v || 0; draw(SP[v ? "cypar" + v : "cypar"], sx, sy, ww, clip);
      if (ww > 60) { const u = ww / PAR.w, top = sy - ww * PAR.h / PAR.w; if (top < clip) { const cl = KIT().clipTo(g, clip); twinkleBulbs(g, PARB[v], sx - ww / 2, top, u, t, sx * 0.01, 26); if (cl) g.restore(); } }
      return true;
    }
    if (k === "cyfan") {   // the rooftop fan unit: its blades turning, its little string of lights twinkling
      draw(SP.cyfan, sx, sy, ww, clip);
      const u = ww / ACU.w, top = sy - ww * ACU.h / ACU.w; if (top >= clip || ww < 8) return true;
      const cl = KIT().clipTo(g, clip), fr = ACU.fan[2] * u, fx = sx + (ACU.fan[0] - ACU.w / 2) * u, fy = top + ACU.fan[1] * u;
      g.save(); g.translate(fx, fy); g.rotate(RM ? 0.3 : t * 5 + (sp.ph || 0)); g.drawImage(A.pick(SP.cyblades, fr * 2.1 * DPR), -fr * 1.05, -fr * 1.05, fr * 2.1, fr * 2.1); g.restore();
      if (ww > 40) twinkleBulbs(g, ACU.bulbs, sx - ww / 2, top, u, t, sp.ph || 0, 22);
      if (cl) g.restore();
      return true;
    }
    if (k === "cystring") {   // paper lanterns strung over the road: swaying, glowing; easing out overhead
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const u = ww / STR.w, top = sy - ww * STR.h / STR.w;
      g.globalAlpha = a; draw(SP.cystring, sx, sy, ww, clip);
      if (top < clip && ww > 30) {
        const cl = KIT().clipTo(g, clip), lw = 110 * u;
        STR.lants.forEach(([x, y, c], n) => {
          const sw = Math.sin(t * 1.5 + n * 0.8 + sp.ph) * 0.16, lx = sx + (x - STR.w / 2) * u, ly = top + y * u;
          g.save(); g.translate(lx, ly); g.rotate(sw); g.drawImage(A.pick(SP["cylant" + c], lw * DPR), -lw / 2, 0, lw, lw * 160 / 120); g.restore();
          glowAt(g, lx - Math.sin(sw) * lw * 0.6, ly + lw * 0.65, lw * 1.3, t, n + sp.ph);
        });
        if (cl) g.restore();
      }
      g.globalAlpha = 1; return true;
    }
    if (k === "cywheel") {   // THE FERRIS WHEEL: turning, gondolas hanging level, bulbs chasing round the rim
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / WH.w, top = sy - ww * WH.h / WH.w, hx = sx + (WH.hub[0] - WH.w / 2) * u, hy = top + WH.hub[1] * u, R = WH.r * u, rot = t * 0.12;
      g.globalAlpha = a;
      const cl = KIT().clipTo(g, clip);
      const rs = (WH.r * 2 + 80) * u; g.save(); g.translate(hx, hy); g.rotate(rot); g.drawImage(A.pick(SP.cywrim, rs * DPR), -rs / 2, -rs / 2, rs, rs); g.restore();
      if (ww > 30) {
        g.save(); g.globalCompositeOperation = "lighter";
        for (let n = 0; n < 32; n++) { const an = rot + n * Math.PI / 16, lit = mod(n - Math.floor(t * 10), 8) < 3, r = (lit ? 26 : 16) * u; g.globalAlpha = a * (lit ? 0.95 : 0.5); g.drawImage(FG[lit ? [ROSEI, GOLDI, MINTI, BLUEI][Math.floor(t * 0.5) % 4] : WHITEI], hx + Math.cos(an) * R - r, hy + Math.sin(an) * R - r, r * 2, r * 2); }
        g.restore(); g.globalAlpha = a;
      }
      const gw = 150 * u;
      for (let n = 0; n < WH.n; n++) { const an = rot + n * Math.PI * 2 / WH.n, gx = hx + Math.cos(an) * R, gy = hy + Math.sin(an) * R; g.drawImage(A.pick(SP["cygond" + (n % 4)], gw * DPR), gx - gw / 2, gy - 10 * u, gw, gw * 190 / 160); }
      if (cl) g.restore();
      draw(SP.cywbase, sx, sy, ww, clip);
      g.globalAlpha = 1; return true;
    }
    if (k === "cyware0" || k === "cyware1") { const a = KIT().fade(sp); if (a <= 0) return true; g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    if (k === "cykiosk") {
      const m = SP["cykiosk" + (sp.v || 0)]; draw(m, sx, sy, ww, clip);
      const top = sy - ww * 560 / 520; if (top < clip) glowAt(g, sx, top + ww * 0.42, ww * 0.25, t, sp.ph || 0);
      return true;
    }
    if (k === "cybarge") {   // a fireworks barge bobbing, its lantern glowing
      const a = KIT().fade(sp); if (a <= 0) return true;
      const b = Math.sin(t * 1.4 + (sp.ph || 0)) * ww * 0.012;
      g.globalAlpha = a; draw(SP.cybarge, sx, sy + b, ww, clip);
      const top = sy + b - ww * 420 / 900; if (top < clip) glowAt(g, sx, top + ww * 0.1, ww * 0.12, t, sp.ph || 0);
      g.globalAlpha = 1; return true;
    }
    if (k === "cygate") {   // THE TWINKLE GATE: its lights twinkling, the pier lanterns glowing; easing out as you go under
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 6)); if (a <= 0) return true;
      const u = ww / GATE.w, top = sy - ww * GATE.h / GATE.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.cygate, sx, sy, ww, clip);
      if (top < clip) { const cl = KIT().clipTo(g, clip); twinkleBulbs(g, GATE.bulbs, x0, top, u, t, 0, 30); for (const [x, y] of GATE.lamps) glowAt(g, x0 + x * u, top + y * u - 80 * u, 150 * u, t, x); if (cl) g.restore(); }
      g.globalAlpha = 1; return true;
    }
    if (k === "cypergola") {
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const u = ww / PERG.w, top = sy - ww * PERG.h / PERG.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.cypergola, sx, sy, ww, clip);
      if (top < clip) { const cl = KIT().clipTo(g, clip); twinkleBulbs(g, PERG.bulbs, x0, top, u, t, sp.ph || 0, 26); glowAt(g, sx, top + 530 * u, 120 * u, t, sp.ph || 0); if (cl) g.restore(); }
      g.globalAlpha = 1; return true;
    }
    if (k === "cyshop0" || k === "cyshop1" || k === "cyshop2") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const v = +k[6], u = ww / SHOP.w, top = sy - ww * SHOP.h / SHOP.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip);
      if (top < clip && ww > 20) { const cl = KIT().clipTo(g, clip); twinkleBulbs(g, SHOP.bulbs[v], x0, top, u, t, v, 22); for (const [x, y] of SHOP.lamps) glowAt(g, x0 + x * u, top + (y + 30) * u, 90 * u, t, x); for (const x of [70, 1130]) glowAt(g, x0 + x * u, top + 830 * u, 70 * u, t, x); if (cl) g.restore(); }
      g.globalAlpha = 1; return true;
    }
    if (k === "cyhotel") {   // the Grand Hotel's marquee: its bulbs chasing round
      const a = sp.seg != null ? KIT().fade(sp) : 1; if (a <= 0) return true;
      const u = ww / HOTEL.w, top = sy - ww * HOTEL.h / HOTEL.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.cyhotel, sx, sy, ww, clip);
      if (top < clip && ww > 20) {
        const cl = KIT().clipTo(g, clip); g.save(); g.globalCompositeOperation = "lighter";
        HOTEL.bulbs.forEach(([x, y], n) => { if (mod(n - Math.floor(t * 8), 4) !== 0) return; const r = 30 * u; g.globalAlpha = a; g.drawImage(FG[GOLDI], x0 + x * u - r, top + y * u - r, r * 2, r * 2); });
        g.restore(); if (cl) g.restore();
      }
      g.globalAlpha = 1; return true;
    }
    if (k === "cybunting") { const a = nearFade(sp, 1, 5); if (a <= 0) return true; g.globalAlpha = a; g.save(); g.translate(sx, sy); g.transform(1, 0, Math.sin(t * 1.4 + (sp.ph || 0)) * 0.01, 1, 0, 0); draw(SP.cybunting, 0, 0, ww, clip == null ? null : clip - sy); g.restore(); g.globalAlpha = 1; return true; }
    if (k === "cyportal") {   // a skybridge tower's face: its windows coming and going; easing out as you drive in
      const v = sp.v || 0, a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const u = ww / PORT.w, top = sy - ww * PORT.h / PORT.w;
      g.globalAlpha = a; draw(SP["cyportal" + v], sx, sy, ww, clip);
      if (top < clip && ww > 30) { const cl = KIT().clipTo(g, clip); winBlink(g, PINFO[v].wins, sx - ww / 2, top, u, t, v); if (cl) g.restore(); }
      g.globalAlpha = 1; return true;
    }
    if (k === "cyrib") {   // a rib of the glass tube: easing out as it reaches you; its lantern glowing
      const a = nearFade(sp, 0, 3); if (a <= 0 || ww < 3) return true;
      g.globalAlpha = a; draw(SP["cyrib" + (sp.v || 0)], sx, sy, ww, clip);
      if (sp.v) { const u = ww / RIB.w, top = sy - ww * RIB.h / RIB.w, ly = top + (RIB.spring - RIB.hw + 100) * u; if (ly < clip) glowAt(g, sx, ly, 140 * u, t, sp.seg); }
      g.globalAlpha = 1; return true;
    }
    if (k === "cyrailx") {   // the railway bridge over the road: a little train rattling across it now and then
      const a = Math.min(KIT().fade(sp), nearFade(sp, 1, 5)); if (a <= 0) return true;
      const u = ww / RX.w, top = sy - ww * RX.h / RX.w, x0 = sx - ww / 2;
      g.globalAlpha = a;
      const q = mod(t * 0.16, 1);
      if (q < 0.55 && top < clip) {   // the train, sliding across on the deck (behind the truss)
        const cl = KIT().clipTo(g, Math.min(clip, top + 420 * u)), p = q / 0.55, cw = 300 * u, chh = 230 * u;
        for (let c = 0; c < 4; c++) { const x = x0 + lerp(-1300, RX.w + 300, p) * u - c * (cw + 12 * u); rr(g, x - cw / 2, top + 420 * u - chh, cw, chh - 20 * u, 30 * u); fs(g, c ? (c % 2 ? "#3f6a9a" : "#c46a5a") : "#2f4a8a", Math.max(1, 6 * u)); for (let w = 0; w < 3; w++) { rr(g, x - cw * 0.4 + w * cw * 0.28, top + (420 - 200) * u, cw * 0.2, 70 * u, 8 * u); g.fillStyle = WIN; g.fill(); } }
        if (cl) g.restore();
      }
      draw(SP.cyrailx, sx, sy, ww, clip);
      if (top < clip) for (const x of [300, 1300]) glowAt(g, x0 + x * u, top + 520 * u, 80 * u, t, x);
      g.globalAlpha = 1; return true;
    }
    return false;
  }

  // ---------- the obstacles: a rain barrel rolling across, a searchlight's warm pool, the train on its viaduct ----------
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, vk = sc * (chh - Math.round(chh * 0.42)) / (cw / 2);
    const clipIt = clip < oy + 2;
    if (o.kind === "barrel") {
      const r = 1300 * 0.3 * sc, hy = o.bounce * r * 0.3;
      if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.fillStyle = "rgba(20,20,60,.3)"; g.beginPath(); g.ellipse(ox, oy, r * 0.95, r * 0.2, 0, 0, Math.PI * 2); g.fill();
      const d = r * 2, im = A.pick(SP["cybarrel" + o.c], d * DPR);
      g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(im, -r, -r, d, d); g.restore();
      if (clipIt) g.restore();
      return;
    }
    if (o.kind === "spot") {   // a soft warm pool sweeping across the road, and its beam reaching up to the lamp on high
      const rx = 1300 * 0.4 * sc, ry = rx * 0.24; if (rx < 1 || oy - ry > clip) return;
      g.save(); if (clipIt) { g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
      g.globalCompositeOperation = "lighter";
      const hx = ox + (o.ph > 2 ? -1 : 1) * cw * 0.2 * Math.min(1, sc * 30), hyy = oy - 9000 * vk;
      g.globalAlpha = 0.13; g.fillStyle = "#fff0b8"; g.beginPath(); g.moveTo(hx - 3, hyy); g.lineTo(ox - rx * 0.9, oy); g.lineTo(ox + rx * 0.9, oy); g.lineTo(hx + 3, hyy); g.closePath(); g.fill();
      g.globalAlpha = 0.85; g.drawImage(SPOT, ox - rx * 1.3, oy - ry * 1.3, rx * 2.6, ry * 2.6);
      g.globalAlpha = 0.5; g.drawImage(GLOW, hx - 6 - rx * 0.1, hyy - 6 - rx * 0.1, 12 + rx * 0.2, 12 + rx * 0.2);
      g.restore();
      return;
    }
    if (o.kind === "train") {   // a carriage on the viaduct beside you
      if (!o.vis) return;
      const w = 1500 * sc, lift = 1770 * vk, h = w * 620 / 720; if (w < 2 || oy - lift - h > clip) return;
      g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, Math.min(clip, oy - lift + 2) + 20); g.clip();
      g.drawImage(A.pick(SP["cytrain" + Math.min(2, o.car)], w * DPR), ox - w / 2, oy - lift - h, w, h);
      g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.6; for (const d of [-1, 1]) g.drawImage(FG[REDI], ox + d * w * 0.3 - w * 0.08, oy - lift - h * 0.27 - w * 0.08, w * 0.16, w * 0.16);
      g.restore();
    }
  }

  // ---------- atmosphere over the view: fireflies in the roof gardens, a soft night vignette, the finish's glow ----------
  let fxSeed = 5; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flies = [];
  let last = 0, garden = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player(), ps = me && TR ? TR.at(me.z) : null;
    const inG = !!(ps && (ps.zone === "garden" || ps.zone === "gate"));
    if (o.live) {
      garden = clamp(garden + (inG ? dt : -dt) * 1.5, 0, 1);
      const want = garden > 0.05 ? 18 : 0;
      while (flies.length < want) flies.push({ x: rand() * W, y: H * (0.3 + rand() * 0.6), ph: rand() * 6, s: H * (0.006 + rand() * 0.006), vy: -(4 + rand() * 8) });
      if (flies.length > want) flies.length = want;
      for (const p of flies) { p.ph += dt * 2; p.y += (p.vy + Math.sin(p.ph * 0.7) * 8) * dt; p.x += (Math.sin(p.ph) * 14 - o.curve * o.speed * 90) * dt; if (p.y < H * 0.2 || p.x < -10 || p.x > W + 10) { p.y = H * (0.5 + rand() * 0.4); p.x = rand() * W; } }
    }
    if (garden > 0.01) {   // fireflies drifting over the roof gardens
      g.save(); g.globalCompositeOperation = "lighter";
      for (const p of flies) { const q = 0.5 + 0.5 * Math.sin(p.ph * 2.3); g.globalAlpha = garden * (0.3 + 0.7 * q); g.drawImage(FG[LIMEI], p.x - p.s * 2, p.y - p.s * 2, p.s * 4, p.s * 4); }
      g.restore();
    }
    g.globalAlpha = 0.55; g.drawImage(VIGN, -2, -2, W + 4, H + 4); g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#151b48"); gr.addColorStop(0.7, "#3d3a80"); gr.addColorStop(1, "#c97a8c"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const [cx, cy, r, c] of [[w * 0.25, h * 0.22, h * 0.16, 1], [w * 0.7, h * 0.18, h * 0.2, 0], [w * 0.5, h * 0.12, h * 0.1, 2]]) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; g.drawImage(FG[c], cx + Math.cos(a) * r - 4, cy + Math.sin(a) * r - 4, 8, 8); }
      g.globalCompositeOperation = "source-over";
      seed = 9; let x = 0; while (x < w) { const bw = 8 + rnd() * 16, bh = h * (0.12 + rnd() * 0.22); g.fillStyle = "#262c66"; g.fillRect(x, h * 0.52 - bh, bw, bh); g.fillStyle = WIN; for (let yy = h * 0.52 - bh + 3; yy < h * 0.5; yy += 4) for (let xx = x + 2; xx < x + bw - 2; xx += 3) if (rnd() < 0.5) g.fillRect(xx, yy, 1.4, 1.8); x += bw + 1; }
      g.fillStyle = NIGHT; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = ROOFC[0]; g.beginPath(); g.moveTo(w * 0.4, h * 0.5); g.lineTo(w * 0.62, h * 0.5); g.lineTo(w * 1.1, h); g.lineTo(w * -0.1, h); g.fill();
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.5); g.lineTo(w * 0.57, h * 0.5); g.lineTo(w * 0.92, h); g.lineTo(w * 0.18, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.5); g.lineTo(w * 0.555, h * 0.5); g.lineTo(w * 0.87, h); g.lineTo(w * 0.23, h); g.fill();
      const m = SP.cytowerC[0], mh = h * 0.72, mw = mh * m.width / m.height; g.drawImage(m, w * 0.12 - mw / 2, h * 0.62 - mh, mw, mh);
      const gt = SP.cygate[0], gw = w * 0.42; g.drawImage(gt, w * 0.51 - gw / 2, h * 0.58 - gw * gt.height / gt.width, gw, gw * gt.height / gt.width);
      const wt = SP.cywtower[0], tw = w * 0.13; g.drawImage(wt, w * 0.84, h * 0.66 - tw * wt.height / wt.width, tw, tw * wt.height / wt.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; alt = 1; riv = 0; ctP = ctIn = ctOut = 0; flies.length = 0; garden = 0;
    F.parts.length = 0; F.shells.length = 0; F.flashes.length = 0; F.lights.length = 0; F.next = 0.6; F.salvo = 5; F.lap = 0; F.prog = 0; F.big = 0; F.crown = 0; F.state = null; F.lastRace = -1; F.sky = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  let GLOW = null, TWK = null, PUFF = null, VIGN = null, HAZE = null, SPOT = null;
  function bakeAll(SP, WORLD_W) {
    const K = KIT(), M = (c) => A.mips(c), at = (k, f) => { RESK = k; const r = A.mips(f()); RESK = 1; return r; };
    for (let v = 0; v < 6; v++) SP["cybldg" + v] = at(0.72, () => building(v));
    for (let v = 0; v < 2; v++) { SP["cytree" + v] = at(0.6, () => potTree(v)); SP["cyware" + v] = at(0.72, () => warehouse(v)); SP["cycore" + v] = at(0.8, () => corePanel(v)); SP["cyportal" + v] = at(0.62, () => portal(v)); SP["cyrib" + v] = at(0.6, () => rib(v)); SP["cykiosk" + v] = at(0.6, () => kiosk(v)); }
    for (let v = 0; v < 3; v++) { SP["cyshop" + v] = at(0.75, () => shop(v)); SP["cyvent_" + v] = at(0.6, () => vent(v)); SP["cybarrel" + v] = at(0.7, () => barrelEnd(v)); SP["cytrain" + v] = at(0.5, () => trainEnd(v)); }
    for (let c = 0; c < 6; c++) SP["cylant" + c] = at(0.7, () => lanternArt(LANT_COLS[c]));
    for (let c = 0; c < 4; c++) SP["cygond" + c] = at(0.7, () => gondola(["#ff8a9a", "#7fc8ff", "#ffd86a", "#8fe0c0"][c]));
    SP.cywtower = at(0.8, waterTower); SP.cychim = at(0.6, chimneys); SP.cyskylight = at(0.6, skylight); SP.cyplanter = at(0.6, planter); SP.cybench = at(0.6, bench);
    SP.cylamp = at(0.6, lampPost); SP.cylpost = at(0.6, gardenPost); SP.cypar = at(0.76, () => parapet(0)); SP.cypar1 = at(0.76, () => parapet(1)); SP.cypar2 = at(0.76, () => parapet(2));
    SP.cypots = at(0.6, roofPots); SP.cypipe = at(0.55, roofPipe); SP.cyfan = at(0.6, roofFan); SP.cyblades = at(0.6, fanBlades); SP.cyring = at(0.6, ringRail); SP.cyrail = at(0.6, spiralRail); SP.cyprom = at(0.6, promRail);
    SP.cygate = at(0.75, gate); SP.cypergola = at(0.75, pergola); SP.cyhotel = at(0.75, hotelSign); SP.cybunting = at(0.7, bunting);
    SP.cytowerC = at(0.42, clockTower); SP.cydial = at(0.5, () => litDial(CT.clock[2])); SP.cybell = M(K.bellArt());
    SP.cywbase = at(0.7, wheelBase); SP.cywrim = at(0.7, wheelRim); SP.cystring = at(0.7, lanternString); SP.cybarge = at(0.55, barge);
    SP.cytower = at(0.75, bTower); SP.cyanchor = at(0.6, anchorPost); SP.cyviad = at(0.7, viaduct); SP.cyrailx = at(0.75, railCross);
    RESK = 0.7;
    SP.cyhopsign = M(signBoard("Hop the alley!", "keep your speed up", 420, 320, "#3f6a9a"));
    SP.cybsign = M(signBoard("Rolling barrels!", "steer round them", 420, 320, "#8a3a5a"));
    SP.cytsign = M(signBoard("Rooftop Gardens", "bakery, tea and books", 440, 320, "#3f8a7a"));
    SP.cylsign = M(signBoard("Searchlights!", "dodge the bright glow", 420, 320, "#8a3a5a"));
    SP.cycsign = M(signBoard("Round the Clock", "the tower on your left", 420, 320, "#2f4a8a"));
    SP.cyssign = M(signBoard("Spiral Ramp", "down to the river", 380, 300, "#3f6a9a"));
    SP.cyfsign = M(signBoard("Waterfront", "fireworks on the river!", 420, 320, "#3f8a7a"));
    SP.cyjsign = M(signBoard("Big jump!", "back to the hotel", 380, 300, "#8a3a5a"));
    RESK = 1;
    Object.assign(WORLD_W, { cybldg0: 5200, cybldg1: 5200, cybldg2: 5200, cybldg3: 5200, cybldg4: 5200, cybldg5: 5200,
      cywtower: 1700, cychim: 760, cyvent: 520, cyskylight: 1000, cyplanter: 900, cytree0: 1100, cytree1: 1100, cybench: 900,
      cylamp: 720, cylampg: 520, cypar: 1300, cypots: 660, cypipe: 900, cyfan: 680, cyring: 1300, cycore0: 2300, cycore1: 2300, cyrail: 1300, cyprom: 1300,
      cygate: 6400, cypergola: 5200, cyshop0: 3600, cyshop1: 3600, cyshop2: 3600, cyhotel: 3400, cybunting: 5400,
      cyportal: 9000, cyrib: 4000, cystring: 6400, cywheel: 9000, cyware0: 4400, cyware1: 4400, cykiosk: 1300, cybarge: 3000,
      cytower: 5200, cyanchor: 1300, cyhang: 1300, cyviad: 2600, cyrailx: 6400,
      cyhopsign: 1100, cybsign: 1100, cytsign: 1150, cylsign: 1100, cycsign: 1100, cyssign: 1000, cyfsign: 1100, cyjsign: 1000 });
    WW = WORLD_W; SPR = SP;
    GLOW = A.bake(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,226,140,.95)"); gr.addColorStop(0.4, "rgba(255,200,110,.45)"); gr.addColorStop(1, "rgba(255,190,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, 1);
    TWK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    PUFF = A.puff();
    VIGN = A.bake(160, 100, (g) => { const gr = g.createRadialGradient(80, 46, 30, 80, 50, 100); gr.addColorStop(0, "rgba(16,20,60,0)"); gr.addColorStop(0.65, "rgba(16,20,60,.12)"); gr.addColorStop(1, "rgba(10,12,40,.55)"); g.fillStyle = gr; g.fillRect(0, 0, 160, 100); }, 1);
    HAZE = A.bake(200, 40, (g) => { const gr = g.createLinearGradient(0, 0, 0, 40); gr.addColorStop(0, "rgba(232,154,134,0)"); gr.addColorStop(0.5, "rgba(232,154,134,.28)"); gr.addColorStop(1, "rgba(120,100,170,0)"); g.fillStyle = gr; g.fillRect(0, 0, 200, 40); }, 1);
    SPOT = A.bake(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,248,215,.95)"); gr.addColorStop(0.55, "rgba(255,226,150,.6)"); gr.addColorStop(0.8, "rgba(255,210,120,.25)"); gr.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, 1);
    fwBake();
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
