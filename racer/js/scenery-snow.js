// Toot Toot Rally: the beauty layer for Snowy Holiday Village (js/track-snow.js), a cozy snowy village at twilight.
// The sky: a twilight gradient (indigo to lilac to a peach glow on the horizon), stars twinkling, a crescent moon, the
// NORTHERN LIGHTS flowing in soft ribbons of green, teal and pink; the far view is the depth ladder: snowy lilac mountains (the grumpy
// YETI stomps along them now and then), snowy hills with a far village of lit windows, then a scalloped line of snowy
// pines. Climbing Yeti Hill, the whole view sinks away below you.
// The ground is snow (sparkling flecks), candy-cane kerbs, a frosty cobble road; the frozen lake is shining ice, the road
// over it a pale ice road between low snowbanks.
// By the road: gingerbread houses (icing piping, gumdrops, candy-cane pillars, snow-laden roofs with icicles, glowing
// windows, eave bulbs twinkling, chimney smoke) and timber cottages, street lamps with wreaths, string lights and paper
// lanterns strung across the road, lit candy canes, snowy pines (some strung with lights), snowmen, sleds, presents, the
// hot cocoa stall (steaming), the holiday market's stalls, lantern poles on the ice, ice-fishing huts, skaters as specks,
// a snowy hillside up the spiral (rock ledges, pines, icicles, a frozen waterfall, a lantern-lit cave), log rails.
// HERO PIECES: THE TOY WORKSHOP CLOCK TOWER over the High Street (brick, gears turning, the clock telling the real time,
// smoke, a star on the spire); THE GIANT HOLIDAY TREE (seen over the rooftops from the start, it slides over and grows as
// you near the square, then towers on your right all the way round: garlands, ornaments, twinkling lights, a gold star
// glowing); THE ICE-CRYSTAL ARCH onto the lake; THE RAILWAY VIADUCT (Choo-Choo Circuit's toy steam train puffing across
// over your head); THE TOY WORKSHOP on the way home; THE YETI on the hilltop by his giant snowballs.
// Moving all the time: snowfall, the aurora, twinkle lights, smoke and steam, gears, the train, skaters, lanterns swaying,
// the Yeti. Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once, texture on
// every big shape (bricks, icing, shingles, stone blocks, facets, scalloped boughs, rock ledges).
window.SNOWY = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", SNOW = "#ffffff", SNOWS = "#dfe6f8", SNOWD = "#c3cdee", ICE = "#bfe6f5", ICEL = "#e9f9ff", ICED = "#8fcbe8",
    GING = "#cf8a52", GINGD = "#a9663a", RED = "#e2524a", REDD = "#b83c36", REDL = "#f57a6a", GREEN = "#3f9a6a", GREEND = "#2e7a55",
    PINE = "#3d8c74", PINED = "#2b6b5c", PINEL = "#5fae8c", GOLD = "#ffcf4d", GOLDD = "#e0a032", WARM = "#ffd27a", WARML = "#fff2b8",
    BRICK = "#c8644a", BRICKD = "#a24c38", STONE = "#b9b4cc", STONED = "#968fae", STONEL = "#d6d2e4", WOOD = "#b98256", WOODD = "#93603c", WOODL = "#d9a676",
    TEAL = "#4fa7a0", PINK = "#ff9fc0", BLUE = "#6fa8e8", PLUM = "#7a5a9a";
  const BULBS = ["#ff6b6b", "#ffd45e", "#7fe0a0", "#7fc4ff", "#ff9fd0"];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const RMS = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const KIT = () => window.SCENE.kit;
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(70,70,130,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

  // ---------- texture helpers ----------
  // a snow cap along a top edge (pts left to right): lumpy on top, rounded drips under, a blue shade band, outlined
  function snowCap(g, pts, th, lw, sd) {
    seed = sd || 5;
    const top = [], bot = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (th * 1.1)));
      for (let j = 0; j < n; j++) { const p = j / n, x = lerp(x0, x1, p), y = lerp(y0, y1, p); top.push([x, y - th * (0.55 + rnd() * 0.25)]); bot.push([x, y + th * (0.35 + rnd() * 0.5)]); }
    }
    const L = pts[pts.length - 1]; top.push([L[0], L[1] - th * 0.5]); bot.push([L[0], L[1] + th * 0.4]);
    const shape = () => {
      g.beginPath(); g.moveTo(top[0][0] - th * 0.3, top[0][1] + th * 0.4);
      for (let k = 0; k < top.length - 1; k++) { const a = top[k], b = top[k + 1]; g.quadraticCurveTo(a[0], a[1] - th * 0.25, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      const e = top[top.length - 1]; g.lineTo(e[0] + th * 0.3, e[1] + th * 0.4);
      for (let k = bot.length - 1; k > 0; k--) { const a = bot[k], b = bot[k - 1]; g.quadraticCurveTo(a[0], a[1] + th * 0.35, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.closePath();
    };
    shape(); g.fillStyle = SNOW; g.fill();
    g.save(); shape(); g.clip(); g.beginPath(); bot.forEach(([x, y], k) => (k ? g.lineTo(x, y - th * 0.28) : g.moveTo(x, y - th * 0.28))); g.lineTo(bot[bot.length - 1][0], bot[bot.length - 1][1] + th * 2); g.lineTo(bot[0][0], bot[0][1] + th * 2); g.closePath(); g.fillStyle = SNOWS; g.fill(); g.restore();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function icicles(g, x0, x1, y, len, lw, sd) {
    seed = sd || 9;
    for (let x = x0 + len * 0.3; x < x1 - len * 0.2; x += len * (0.45 + rnd() * 0.35)) {
      const l = len * (0.4 + rnd() * 0.7), w = len * 0.14;
      g.beginPath(); g.moveTo(x - w, y - 2); g.lineTo(x, y + l); g.lineTo(x + w, y - 2); g.closePath(); g.fillStyle = ICEL; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      g.beginPath(); g.moveTo(x - w * 0.35, y + 2); g.lineTo(x - w * 0.1, y + l * 0.6); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = lw * 0.6; g.stroke();
    }
  }
  // bricks inside the current clip
  function bricks(g, x, y, w, h, bw, bh, base, line, sd) {
    g.fillStyle = base; g.fillRect(x, y, w, h); seed = sd || 3;
    for (let r = 0, yy = y; yy < y + h; yy += bh, r++) for (let xx = x - (r % 2) * bw / 2; xx < x + w; xx += bw) {
      const v = rnd(); if (v < 0.25) { g.fillStyle = v < 0.12 ? "rgba(255,230,210,.18)" : "rgba(80,20,10,.12)"; g.fillRect(xx + 2, yy + 2, bw - 4, bh - 4); }
      g.strokeStyle = line; g.lineWidth = Math.max(2, bh * 0.12); g.strokeRect(xx, yy, bw, bh);
    }
  }
  // stone blocks inside the current clip: uneven courses, a lighter top edge on each
  function stones(g, x, y, w, h, bw, bh, cols, line, sd) {
    seed = sd || 4;
    for (let yy = y; yy < y + h; yy += bh) for (let xx = x - rnd() * bw; xx < x + w; ) {
      const ww = bw * (0.7 + rnd() * 0.6); rr(g, xx + 3, yy + 3, ww - 6, bh - 6, bh * 0.2); g.fillStyle = cols[(rnd() * cols.length) | 0]; g.fill();
      g.strokeStyle = line; g.lineWidth = Math.max(2, bh * 0.08); g.stroke();
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(xx + 8, yy + 6, Math.max(1, ww - 16), Math.max(2, bh * 0.1));
      xx += ww;
    }
  }
  function shingles(g, x0, y0, x1, y1, r, col) {
    g.strokeStyle = col; g.lineWidth = Math.max(3, r * 0.22);
    for (let y = y0 + r, row = 0; y < y1 + r; y += r * 1.4, row++) { g.beginPath(); for (let x = x0 - r * 2 + (row % 2) * r; x < x1 + r * 2; x += r * 2) { g.moveTo(x - r, y); g.arc(x, y, r, Math.PI, 0, true); } g.stroke(); }
  }
  // a glowing window: a warm halo, the frame, the panes, a lighter centre, snow on the sill
  function win(g, x, y, w, h, lw, arch) {
    rr(g, x - w * 0.18, y - h * 0.18, w * 1.36, h * 1.36, w * 0.3); g.fillStyle = "rgba(255,214,120,.22)"; g.fill();
    const shape = () => { if (arch) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); } else rr(g, x, y, w, h, w * 0.08); };
    shape(); g.fillStyle = WARM; g.fill();
    g.save(); shape(); g.clip(); ell(g, x + w * 0.5, y + h * 0.62, w * 0.45, h * 0.4); g.fillStyle = WARML; g.fill(); g.restore();
    g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.5); g.lineTo(x + w, y + h * 0.5);
    g.strokeStyle = CREAM; g.lineWidth = lw * 1.2; g.stroke();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    rr(g, x - w * 0.1, y + h - lw * 0.2, w * 1.2, Math.max(6, h * 0.12), 6); fs(g, SNOW, lw * 0.8);
  }
  function wreath(g, x, y, r, lw) {
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = r * 0.62; g.stroke(); g.strokeStyle = GREEN; g.lineWidth = r * 0.5; g.stroke();
    for (let k = 0; k < 10; k++) { const a = k * 0.628; circ(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.16); g.fillStyle = k % 3 ? GREEND : RED; g.fill(); }
    g.beginPath(); g.moveTo(x, y + r); g.lineTo(x - r * 0.5, y + r * 1.7); g.lineTo(x - r * 0.2, y + r * 1.7); g.lineTo(x, y + r * 1.15); g.lineTo(x + r * 0.2, y + r * 1.7); g.lineTo(x + r * 0.5, y + r * 1.7); g.closePath(); fs(g, RED, lw * 0.6);
    ell(g, x - r * 0.3, y + r, r * 0.3, r * 0.2); fs(g, RED, lw * 0.6); ell(g, x + r * 0.3, y + r, r * 0.3, r * 0.2); fs(g, RED, lw * 0.6);
  }
  // a scalloped bough tier of a pine: a fan of scallops along its hem, darker on the right, lighter tips, snow on top
  function bough(g, cx, top, bot, hw, cols, lw, snow, orn) {
    const [c, d, l] = cols, n = Math.max(3, Math.round(hw / (lw * 3.2)));
    const shape = () => { g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + hw, bot); for (let k = n - 1; k >= 0; k--) { const x = cx - hw + 2 * hw * (k / n); g.quadraticCurveTo(x + hw / n, bot + hw / n * 0.9, x, bot); } g.closePath(); };
    shape(); g.fillStyle = c; g.fill();
    g.save(); shape(); g.clip();
    g.beginPath(); g.moveTo(cx + hw * 0.1, top); g.lineTo(cx + hw * 1.2, bot + hw); g.lineTo(cx + hw * 0.2, bot + hw); g.closePath(); g.fillStyle = d; g.fill();
    g.strokeStyle = d; g.lineWidth = lw * 0.6; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(cx, top + (bot - top) * 0.15); g.lineTo(cx + (k - 2) * hw * 0.6, bot - (bot - top) * 0.1); g.stroke(); }
    g.fillStyle = l; for (let k = 0; k < n; k++) { const x = cx - hw + 2 * hw * ((k + 0.5) / n); ell(g, x - hw / n * 0.3, bot - (bot - top) * 0.1, hw / n * 0.35, Math.max(2, (bot - top) * 0.05)); g.fill(); }
    g.restore();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    if (snow) {   // soft mounds of snow lying along the hem's scallops, every other one, a cap at the tip
      const mound = (x, y, rx, ry) => { g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx, y - ry * 1.3, x + rx, y - ry * 1.3, x + rx, y); g.quadraticCurveTo(x + rx * 0.5, y + ry * 0.5, x, y + ry * 0.2); g.quadraticCurveTo(x - rx * 0.5, y + ry * 0.6, x - rx, y); g.closePath(); fs(g, SNOW, lw * 0.7); };
      let m = orn ? orn[0] : 0;   // (orn: every other mound is a hanging bauble instead, the colours taking turns)
      for (let k = (n % 2 ? 0 : 1); k < n; k += 2) { const q = (k + 0.5) / n, x = cx - hw + 2 * hw * q, y = lerp(top, bot, 0.93) - Math.abs(q - 0.5) * (bot - top) * 0.04;
        if (orn && (m++ % 2)) { const j = ((m >> 1) + orn[0]) % 3; bauble(g, x, y + hw / n * 0.2, hw / n * 0.78, ORN[j], ORND[j], lw * 0.7); } else mound(x, y, hw / n * 0.82, Math.max(3, (bot - top) * 0.07)); }
      mound(cx, top + (bot - top) * 0.16, hw * 0.13, Math.max(3, (bot - top) * 0.07));
    }
  }
  // a glass bauble: a gold cap, a flat darker crescent on its lower right (no gloss)
  const ORN = [RED, GOLD, BLUE], ORND = [REDD, GOLDD, "#4f86c6"];
  function bauble(g, x, y, r, col, dk, lw) {
    rr(g, x - r * 0.36, y - r * 1.3, r * 0.72, r * 0.46, r * 0.14); fs(g, GOLDD, lw * 0.8);
    circ(g, x, y, r); g.fillStyle = dk; g.fill();
    g.save(); circ(g, x, y, r); g.clip(); circ(g, x - r * 0.22, y - r * 0.22, r * 0.92); g.fillStyle = col; g.fill(); g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  const PCOL = [PINE, PINED, PINEL];
  function pine(g, cx, base, h, w, lw, snow, lights, sd, orn) {
    rr(g, cx - w * 0.07, base - h * 0.16, w * 0.14, h * 0.18, w * 0.03); fs(g, WOODD, lw);
    for (let k = 3; k >= 0; k--) {   // the widest tier at the foot first, each narrower one above laid over it
      const top = base - h + h * (k / 4) * 0.62, bot = base - h * 0.1 - h * 0.62 * (1 - (k + 1) / 4);
      bough(g, cx, top, bot, w * (0.2 + 0.28 * (k + 1) / 4), PCOL, lw, snow, orn ? [k] : null);
    }
    if (lights) { seed = sd || 13;
      for (let k = 0; k < 3; k++) { const y0 = base - h * (0.66 - k * 0.18), hw = w * (0.14 + k * 0.08); g.beginPath(); g.moveTo(cx - hw, y0); g.quadraticCurveTo(cx, y0 + h * 0.08, cx + hw, y0 - h * 0.02); g.strokeStyle = GOLDD; g.lineWidth = lw * 0.6; g.stroke();
        for (let j = 0; j <= 5; j++) { const q = j / 5, x = cx - hw + 2 * hw * q, y = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * (y0 + h * 0.08) + q * q * (y0 - h * 0.02); circ(g, x, y, w * 0.022); fs(g, BULBS[(j + k) % 5], lw * 0.5); } }
      A.star(g, cx, base - h + w * 0.02, w * 0.09, w * 0.04); fs(g, GOLD, lw * 0.7);
    }
  }
  function gumdrop(g, x, y, r, col, lw) { g.beginPath(); g.moveTo(x - r, y + r * 0.6); g.quadraticCurveTo(x - r, y - r, x, y - r); g.quadraticCurveTo(x + r, y - r, x + r, y + r * 0.6); g.closePath(); fs(g, col, lw); ell(g, x - r * 0.35, y - r * 0.4, r * 0.2, r * 0.12, -0.5); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); }
  function cane(g, x, y0, y1, r, lw) {   // a candy cane: a hook on top, red twists round it (purposeful stripes)
    const shape = () => { g.beginPath(); g.moveTo(x - r, y1); g.lineTo(x - r, y0 + r * 2.6); g.arc(x + r * 1.6, y0 + r * 2.6, r * 2.6, Math.PI, 0); g.lineTo(x + r * 4.2, y0 + r * 3.6); g.lineTo(x + r * 2.2, y0 + r * 3.6); g.lineTo(x + r * 2.2, y0 + r * 2.6); g.arc(x + r * 1.6, y0 + r * 2.6, r * 0.6, 0, Math.PI, true); g.lineTo(x + r, y1); g.closePath(); };
    shape(); g.fillStyle = CREAM; g.fill();
    g.save(); shape(); g.clip(); g.strokeStyle = RED; g.lineWidth = r * 0.9;
    for (let y = y1 + r * 4; y > y0 - r * 6; y -= r * 2.2) { g.beginPath(); g.moveTo(x - r * 6, y + r * 2); g.lineTo(x + r * 6, y - r * 2); g.stroke(); }
    g.restore(); shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function present(g, x, y, w, h, col, rib, lw) {
    rr(g, x, y, w, h, w * 0.06); fs(g, col, lw);
    g.fillStyle = "rgba(0,0,40,.12)"; g.fillRect(x + w * 0.7, y + lw / 2, w * 0.3 - lw / 2, h - lw);
    g.fillStyle = rib; g.fillRect(x + w * 0.42, y, w * 0.16, h); g.fillRect(x, y + h * 0.4, w, h * 0.16);
    rr(g, x, y, w, h, w * 0.06); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    for (const s of [-1, 1]) { ell(g, x + w * 0.5 + s * w * 0.16, y - h * 0.08, w * 0.17, h * 0.11, s * 0.5); fs(g, rib, lw * 0.7); }
    circ(g, x + w * 0.5, y - h * 0.04, w * 0.06); fs(g, rib, lw * 0.7);
  }
  function lanternPaper(g, x, y, s, col, lw) {   // a round paper lantern: ribs, a cap and a tassel, glowing
    circ(g, x, y, s * 1.45); g.fillStyle = "rgba(255,210,130,.28)"; g.fill();
    ell(g, x, y, s, s * 0.85); fs(g, col, lw);
    g.save(); ell(g, x, y, s, s * 0.85); g.clip(); ell(g, x - s * 0.2, y - s * 0.1, s * 0.5, s * 0.5); g.fillStyle = "rgba(255,240,180,.55)"; g.fill();
    g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = lw * 0.5; for (const k of [0.3, 0.7]) { g.beginPath(); g.ellipse(x, y, k * s, s * 0.85, 0, 0, Math.PI * 2); g.stroke(); } g.restore();
    rr(g, x - s * 0.4, y - s * 1.0, s * 0.8, s * 0.22, s * 0.06); fs(g, GOLDD, lw * 0.6); rr(g, x - s * 0.4, y + s * 0.8, s * 0.8, s * 0.2, s * 0.06); fs(g, GOLDD, lw * 0.6);
    g.beginPath(); g.moveTo(x, y + s); g.lineTo(x, y + s * 1.4); g.strokeStyle = GOLD; g.lineWidth = lw * 0.8; g.stroke();
  }
  function drift(g, x0, x1, G, sd, lw) { seed = sd; g.beginPath(); g.moveTo(x0, G); for (let x = x0; x < x1; x += 60) g.quadraticCurveTo(x + 30, G - 26 - rnd() * 26, Math.min(x1, x + 60), G); g.closePath(); fs(g, SNOW, lw); }

  // ---------- the houses: four gingerbread houses and two timber cottages, 900 x 900 (their foot at the bottom) ----------
  const HB = {};   // each house's chimney and eave bulbs (baked px): the smoke and the near ones' twinkle are live
  const HS = { w: 900, h: 900 };
  function gingerHouse(v) {
    return bake(HS.w, HS.h, (g) => {
      const G = 862, L = 150, R = 750, eave = [560, 520, 580, 540][v], ridge = [180, 250, 210, 170][v], lw = 9;
      const DROP = [[GOLD, RED, "#7fd0a0"], [PINK, "#7fc4ff", GOLD], [RED, GOLD, "#b48ae8"], ["#7fd0a0", PINK, RED]][v];
      shadow(g, 450, G, 380, 20);
      const walls = () => path(g, [[L, G], [L, eave], [R, eave], [R, G]]);
      walls(); g.fillStyle = GING; g.fill();
      g.save(); walls(); g.clip();
      g.fillStyle = GINGD; g.fillRect(R - 110, eave, 110, G - eave); g.fillStyle = "rgba(255,230,190,.2)"; g.fillRect(L, eave, 40, G - eave);
      seed = 30 + v; g.fillStyle = "rgba(120,60,30,.3)"; for (let k = 0; k < 60; k++) { circ(g, L + rnd() * (R - L), eave + rnd() * (G - eave), 3 + rnd() * 3); g.fill(); }   // the gingerbread's speckles
      g.strokeStyle = CREAM; g.lineWidth = 12; g.beginPath(); for (let x = L; x <= R; x += 20) g.lineTo(x, eave + 40 + Math.sin(x / 20 * Math.PI) * 10); g.stroke();   // icing piping
      g.beginPath(); for (let x = L; x <= R; x += 20) g.lineTo(x, G - 60 + Math.sin(x / 20 * Math.PI) * 8); g.stroke();
      g.restore();
      walls(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // candy-cane pillars at the corners
      for (const x of [L - 4, R + 4]) { const pl = () => rr(g, x - 20, eave + 6, 40, G - eave - 6, 16); pl(); g.fillStyle = CREAM; g.fill(); g.save(); pl(); g.clip(); g.strokeStyle = RED; g.lineWidth = 14; for (let y = eave - 40; y < G + 40; y += 44) { g.beginPath(); g.moveTo(x - 30, y + 30); g.lineTo(x + 30, y - 10); g.stroke(); } g.restore(); pl(); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      // the door: an arch with a wreath, a gold knob, icing round it
      const dx = v % 2 ? 300 : 450, dw = 130, dt = G - 250;
      g.beginPath(); g.moveTo(dx - dw / 2, G); g.lineTo(dx - dw / 2, dt + dw / 2); g.arc(dx, dt + dw / 2, dw / 2, Math.PI, 0); g.lineTo(dx + dw / 2, G); g.closePath(); fs(g, [REDD, GREEND, "#6a4aa0", REDD][v], lw);
      g.beginPath(); g.moveTo(dx - dw / 2 - 12, G); g.lineTo(dx - dw / 2 - 12, dt + dw / 2); g.arc(dx, dt + dw / 2, dw / 2 + 12, Math.PI, 0); g.lineTo(dx + dw / 2 + 12, G); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 12; g.stroke();
      wreath(g, dx, dt + 74, 30, 6); circ(g, dx + 40, G - 100, 9); fs(g, GOLD, 4);
      // the windows (glowing), gumdrops over them
      const wins = v === 1 ? [[440, eave + 90], [600, eave + 90]] : [[220, eave + 95], [570, eave + 95]];
      for (const [wx, wy] of wins) { win(g, wx, wy, 110, 120, 7, v === 2); for (let k = 0; k < 3; k++) gumdrop(g, wx + 18 + k * 37, wy - 24, 13, DROP[k], 4); }
      // the roof: gingerbread tiles, a thick snow cap, icicles under the eaves
      const roof = v === 1 ? [[L - 70, eave + 10], [L + 40, ridge + 110], [450, ridge], [R - 40, ridge + 110], [R + 70, eave + 10]] : [[L - 70, eave + 10], [450, ridge], [R + 70, eave + 10]];
      path(g, roof); g.fillStyle = [GINGD, "#9a5a34", GINGD, "#b06a3e"][v]; g.fill();
      g.save(); path(g, roof); g.clip(); shingles(g, 60, ridge, 840, eave + 20, 26, "#7f4a2a"); g.restore();
      path(g, roof); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      if (v === 3) { circ(g, 450, (ridge + eave) / 2 + 30, 54); fs(g, CREAM, 7); circ(g, 450, (ridge + eave) / 2 + 30, 40); fs(g, WARM, 5); }
      const cx = v % 2 ? 610 : 300, ctop = lerp(ridge, eave, Math.abs(cx - 450) / 370) - 80;
      g.save(); rr(g, cx - 40, ctop, 80, 150, 6); g.clip(); bricks(g, cx - 40, ctop, 80, 150, 40, 22, BRICK, BRICKD, v); g.restore(); rr(g, cx - 40, ctop, 80, 150, 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      snowCap(g, [[cx - 50, ctop + 4], [cx + 50, ctop + 4]], 22, 6, v + 1);
      snowCap(g, roof.map(([x, y]) => [x, y - 6]), 38, 8, v * 3 + 2);
      icicles(g, L - 60, R + 60, eave + 30, 46, 4, v + 4);
      const b = []; HB["gh" + v] = { chim: [cx, ctop - 6], bulbs: b };
      for (let k = 0; k <= 12; k++) { const q = k / 12, x = lerp(L - 40, R + 40, q), y = eave + 28 + Math.sin(q * Math.PI * 6) * 6; b.push([x, y, k % 5]); }
      g.beginPath(); b.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = "#5a4a3a"; g.lineWidth = 3; g.stroke();
      for (const [x, y, c] of b) { circ(g, x, y + 6, 8); fs(g, BULBS[c], 3); }
      drift(g, 40, 860, G + 8, 70 + v, 7);
      cane(g, dx + dw / 2 + 40, G - 170, G - 10, 11, 5);
      for (let k = 0; k < 4; k++) gumdrop(g, 80 + k * 34 + (v % 2 ? 580 : 0), G - 16, 14, DROP[k % 3], 4);
    }, 1);
  }
  function cottage(v) {
    return bake(HS.w, HS.h, (g) => {
      const G = 862, L = 140, R = 760, eave = v ? 480 : 520, ridge = v ? 160 : 210, lw = 9;
      const wall = v ? "#f2d6b8" : "#ffe9cf", trim = v ? "#4f7fae" : "#b8483e";
      shadow(g, 450, G, 380, 20);
      g.save(); path(g, [[L, G], [L, eave], [R, eave], [R, G]]); g.clip();
      g.fillStyle = wall; g.fillRect(L, eave, R - L, G - eave);
      stones(g, L, G - 200, R - L, 200, 90, 50, [STONE, STONEL, "#c7c2d8"], O, 6 + v);
      g.strokeStyle = WOODD; g.lineWidth = 22;
      for (const x of [L + 10, 450, R - 10]) { g.beginPath(); g.moveTo(x, eave); g.lineTo(x, G - 200); g.stroke(); }
      g.beginPath(); g.moveTo(L, eave + 14); g.lineTo(R, eave + 14); g.moveTo(L, G - 210); g.lineTo(R, G - 210); g.stroke();
      g.lineWidth = 16; g.beginPath(); g.moveTo(L + 10, G - 210); g.lineTo(L + 150, eave + 14); g.moveTo(R - 10, G - 210); g.lineTo(R - 150, eave + 14); g.stroke();
      g.fillStyle = "rgba(80,60,120,.12)"; g.fillRect(R - 100, eave, 100, G - eave);
      g.restore();
      path(g, [[L, G], [L, eave], [R, eave], [R, G]]); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      for (const wx of [220, 570]) {   // windows with shutters, window boxes of pine sprigs and berries
        win(g, wx, eave + 70, 110, 120, 7, false);
        for (const s of [-1, 1]) { rr(g, wx + (s < 0 ? -48 : 116), eave + 66, 42, 128, 6); fs(g, trim, 6); }
        rr(g, wx - 14, eave + 196, 138, 30, 8); fs(g, WOOD, 6);
        for (let k = 0; k < 6; k++) { ell(g, wx + k * 24, eave + 192, 16, 10, (k - 2.5) * 0.3); fs(g, PINE, 4); }
        for (let k = 0; k < 4; k++) { circ(g, wx + 10 + k * 30, eave + 188, 6); fs(g, RED, 3); }
      }
      rr(g, 390, G - 200, 120, 200, 16); fs(g, trim, lw); rr(g, 404, G - 186, 92, 70, 8); g.fillStyle = WARM; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      wreath(g, 450, G - 90, 26, 5); circ(g, 490, G - 56, 7); fs(g, GOLD, 3);
      const roof = [[L - 70, eave + 10], [450, ridge], [R + 70, eave + 10]];
      path(g, roof); g.fillStyle = v ? "#6f5a8a" : "#7d5248"; g.fill(); g.save(); path(g, roof); g.clip(); shingles(g, 60, ridge, 840, eave + 20, 24, v ? "#55426e" : "#653f37"); g.restore(); path(g, roof); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      const cx = v ? 620 : 290, ctop = lerp(ridge, eave, Math.abs(cx - 450) / 380) - 80;
      g.save(); rr(g, cx - 38, ctop, 76, 160, 6); g.clip(); stones(g, cx - 38, ctop, 76, 160, 40, 26, [STONE, STONEL], O, v); g.restore(); rr(g, cx - 38, ctop, 76, 160, 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      snowCap(g, [[cx - 48, ctop + 4], [cx + 48, ctop + 4]], 22, 6, v + 3);
      if (v) { rr(g, 400, ridge + 130, 100, 110, 10); fs(g, wall, 7); win(g, 418, ridge + 150, 64, 70, 5, true); path(g, [[386, ridge + 140], [450, ridge + 80], [514, ridge + 140]]); fs(g, "#6f5a8a", 7); }
      snowCap(g, roof.map(([x, y]) => [x, y - 6]), 40, 8, v * 5 + 1);
      if (v) snowCap(g, [[380, ridge + 138], [450, ridge + 76], [520, ridge + 138]], 20, 5, 8);
      icicles(g, L - 60, R + 60, eave + 30, 50, 4, v + 7);
      const b = []; HB["cot" + v] = { chim: [cx, ctop - 6], bulbs: b };
      for (let k = 0; k <= 12; k++) { const q = k / 12, x = lerp(L - 30, R + 30, q), y = eave + 28 + Math.sin(q * Math.PI * 6) * 6; b.push([x, y, (k + 2) % 5]); }
      g.beginPath(); b.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = "#5a4a3a"; g.lineWidth = 3; g.stroke();
      for (const [x, y, c] of b) { circ(g, x, y + 6, 8); fs(g, BULBS[c], 3); }
      drift(g, 40, 860, G + 8, 90 + v, 7);
      pine(g, v ? 100 : 810, G - 4, 300, 160, 5, true, false);
    }, 1);
  }

  // ---------- THE TOY WORKSHOP CLOCK TOWER over the High Street: 1800 x 1900 (1 px = 5 world), the road through ----------
  const CG = { w: 1800, h: 1900, clock: [900, 640, 150], gears: [[330, 1330, 110, 0], [1470, 1340, 94, 1], [700, 880, 64, 1], [1100, 880, 64, 0]], chim: [[260, 1000], [1540, 1000]], vane: [900, 130], hw: 360, top: 1440 };
  function clockGate() {
    return bake(CG.w, CG.h, (g) => {
      const C = 900, G = 1900, hw = CG.hw, at = CG.top, lw = 12;
      // the wings: brick, with the archway cut through the middle
      const body = () => { g.beginPath(); g.moveTo(110, G); g.lineTo(110, 1100); g.lineTo(1690, 1100); g.lineTo(1690, G); g.lineTo(C + hw, G); g.lineTo(C + hw, at); g.arc(C, at, hw, 0, Math.PI, true); g.lineTo(C - hw, G); g.closePath(); };
      body(); g.save(); g.clip(); bricks(g, 100, 1090, 1600, 820, 70, 36, BRICK, BRICKD, 2);
      g.fillStyle = "rgba(60,20,40,.16)"; g.fillRect(1500, 1090, 200, 820); g.fillStyle = "rgba(255,230,210,.14)"; g.fillRect(110, 1090, 60, 820); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      // the arch's stone voussoirs and a gold keystone with a star
      for (let k = 0; k < 14; k++) { const a = Math.PI + k * Math.PI / 14, a2 = a + Math.PI / 14; g.beginPath(); g.arc(C, at, hw + 90, a, a2); g.arc(C, at, hw, a2, a, true); g.closePath(); fs(g, k % 2 ? STONE : STONEL, 7); }
      rr(g, C - 56, at - hw - 110, 112, 130, 14); fs(g, GOLD, 8); A.star(g, C, at - hw - 46, 34, 15); fs(g, CREAM, 5);
      // the gear windows on the wings (the gears turn live): dark round openings with gold rims
      for (const [x, y, r] of CG.gears.slice(0, 2)) { circ(g, x, y, r + 30); fs(g, STONEL, 9); circ(g, x, y, r + 8); g.fillStyle = "#3a2e52"; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = 10; g.stroke(); }
      // windows full of toys (a rocking horse, a toy train, drums), glowing
      for (const [x, y, k] of [[330, 1620, 0], [1470, 1620, 1], [400, 1170, 2], [1400, 1170, 2]]) {
        win(g, x - 80, y - 90, 160, 170, 8, true);
        if (k === 0) { g.beginPath(); g.moveTo(x - 50, y + 56); g.quadraticCurveTo(x, y + 76, x + 50, y + 56); g.strokeStyle = WOODD; g.lineWidth = 8; g.stroke(); ell(g, x, y + 20, 36, 22); fs(g, RED, 5); circ(g, x + 34, y - 6, 16); fs(g, RED, 5); }
        else if (k === 1) { rr(g, x - 60, y + 20, 50, 34, 6); fs(g, BLUE, 5); rr(g, x - 4, y + 4, 60, 50, 6); fs(g, RED, 5); circ(g, x - 40, y + 60, 10); g.fillStyle = O; g.fill(); circ(g, x + 30, y + 60, 10); g.fill(); }
        else { rr(g, x - 34, y + 10, 68, 50, 10); fs(g, BLUE, 5); g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 30, y + 14); g.lineTo(x + 30, y + 56); g.moveTo(x + 30, y + 14); g.lineTo(x - 30, y + 56); g.stroke(); }
      }
      rr(g, C - 290, 1135, 580, 90, 26); fs(g, GREEN, 9); words(g, "Toy Workshop", C, 1181, 520, 62, CREAM);
      // the wing roofs: snowy shingles, icicles, chimneys
      for (const [x0, x1] of [[80, 640], [1160, 1720]]) {
        const rf = [[x0, 1110], [x0 + 60, 1020], [x1 - 60, 1020], [x1, 1110]];
        path(g, rf); g.fillStyle = "#6f5a8a"; g.fill(); g.save(); path(g, rf); g.clip(); shingles(g, x0, 1000, x1, 1120, 20, "#55426e"); g.restore(); path(g, rf); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      }
      for (const [x, y] of CG.chim) { g.save(); rr(g, x - 40, y, 80, 110, 6); g.clip(); bricks(g, x - 40, y, 80, 110, 40, 22, BRICK, BRICKD, x); g.restore(); rr(g, x - 40, y, 80, 110, 6); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); snowCap(g, [[x - 50, y + 4], [x + 50, y + 4]], 22, 6, x); }
      snowCap(g, [[70, 1104], [140, 1014], [580, 1014], [650, 1104]], 36, 8, 3); snowCap(g, [[1150, 1104], [1220, 1014], [1660, 1014], [1730, 1104]], 36, 8, 4);
      icicles(g, 90, 640, 1120, 40, 4, 2); icicles(g, 1160, 1710, 1120, 40, 4, 3);
      // the tower: stone with carved bands, the clock's gold surround, little gear windows, a garland
      const tw = () => rr(g, 620, 300, 560, 820, 10);
      tw(); g.save(); g.clip(); stones(g, 620, 300, 560, 820, 110, 60, [STONE, STONEL, "#c4bfd8", STONE], O, 9);
      g.fillStyle = "rgba(60,30,80,.14)"; g.fillRect(1080, 300, 100, 820); g.restore(); tw(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      for (const y of [470, 990]) { rr(g, 600, y, 600, 36, 12); fs(g, STONEL, 8); for (let x = 630; x < 1180; x += 50) { circ(g, x, y + 18, 9); fs(g, GOLD, 4); } }
      circ(g, CG.clock[0], CG.clock[1], CG.clock[2] + 36); fs(g, GOLD, 10); circ(g, CG.clock[0], CG.clock[1], CG.clock[2] + 14); fs(g, GOLDD, 6);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, CG.clock[0] + Math.cos(a) * (CG.clock[2] + 25), CG.clock[1] + Math.sin(a) * (CG.clock[2] + 25), 7); fs(g, CREAM, 3); }
      for (const [x, y, r] of CG.gears.slice(2)) { circ(g, x, y, r + 16); fs(g, STONEL, 7); circ(g, x, y, r + 4); g.fillStyle = "#3a2e52"; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = 7; g.stroke(); }
      g.beginPath(); g.moveTo(640, 1000); for (let k = 1; k <= 10; k++) g.quadraticCurveTo(640 + (k - 0.5) * 52, 1050, 640 + k * 52, 1000); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = GREEN; g.lineWidth = 16; g.stroke();
      for (let k = 0; k < 10; k++) { circ(g, 666 + k * 52, 1030, 10); fs(g, BULBS[k % 5], 4); }
      // the spire: a steep snowy roof, lit dormers, a gold star on top
      const sp = [[580, 320], [900, 180], [1220, 320]];
      path(g, sp); g.fillStyle = "#5a4a86"; g.fill(); g.save(); path(g, sp); g.clip(); shingles(g, 560, 170, 1240, 330, 22, "#463970"); g.restore(); path(g, sp); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      snowCap(g, [[570, 322], [900, 184], [1230, 322]], 34, 8, 6);
      rr(g, C - 8, 150, 16, 50, 6); fs(g, GOLDD, 5);
      A.star(g, CG.vane[0], CG.vane[1], 58, 25); fs(g, GOLD, 9); A.star(g, CG.vane[0], CG.vane[1], 30, 13); g.fillStyle = "#fff3b0"; g.fill();
      for (const x of [C - hw - 130, C + hw + 130]) lanternPaper(g, x, 1300, 40, RED, 6);
      drift(g, 110, C - hw, G, 50, 7); drift(g, C + hw, 1690, G, 51, 7);
      present(g, 150, 1790, 110, 90, RED, GOLD, 6); present(g, 270, 1810, 90, 70, GREEN, CREAM, 6); present(g, 1560, 1800, 100, 80, BLUE, GOLD, 6);
    }, 1);
  }
  function gear(r, teeth, col, dk) {   // a gold gear: teeth, a rim, spokes, a hub
    const S = r * 2 + 20;
    return bake(S, S, (g) => {
      const c = S / 2; g.beginPath();
      for (let k = 0; k < teeth * 2; k++) { const a = k * Math.PI / teeth, a2 = (k + 1) * Math.PI / teeth, rad = k % 2 ? r * 0.84 : r; g.arc(c, c, rad, a, a2); }
      g.closePath(); fs(g, col, 6);
      circ(g, c, c, r * 0.66); fs(g, dk, 5);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * r * 0.66, c + Math.sin(a) * r * 0.66); g.strokeStyle = col; g.lineWidth = r * 0.14; g.stroke(); }
      circ(g, c, c, r * 0.2); fs(g, col, 5); circ(g, c, c, r * 0.07); g.fillStyle = O; g.fill();
    });
  }

  // ---------- THE ICE-CRYSTAL ARCH onto the frozen lake: 1800 x 1500 (1 px = 4.44 world) ----------
  const IA = { w: 1800, h: 1500, sparks: [] };
  function crystal(g, x, y, len, wid, ang, cols, lw) {   // a hexagonal ice prism: a light face, a dark face, a pointed tip
    g.save(); g.translate(x, y); g.rotate(ang);
    const pts = [[-wid, 0], [-wid, -len], [0, -len - wid * 1.4], [wid, -len], [wid, 0]];
    path(g, pts); g.fillStyle = cols[0]; g.fill();
    path(g, [[0, 0], [0, -len - wid * 1.4], [wid, -len], [wid, 0]]); g.fillStyle = cols[1]; g.fill();
    path(g, [[-wid, -len], [0, -len - wid * 1.4], [0, -len * 0.92], [-wid * 0.6, -len * 0.9]]); g.fillStyle = cols[2]; g.fill();
    g.beginPath(); g.moveTo(-wid * 0.55, -len * 0.1); g.lineTo(-wid * 0.55, -len * 0.75); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = Math.max(2, wid * 0.14); g.stroke();
    path(g, pts); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.restore();
  }
  const CCOL = [[ICE, ICED, ICEL], ["#d6ddff", "#a9b2ee", "#f1f3ff"], ["#cdeff6", "#93cfe0", "#effcff"], ["#f0d8f6", "#c9a8e0", "#fdf2ff"]];
  function iceArch() {
    return bake(IA.w, IA.h, (g) => {
      const C = 900, G = 1500, hw = 360, CY = G - 60, lw = 7;
      IA.sparks.length = 0; seed = 21;
      // crystals all along the arch, pointing outwards: a back row, then the front row; the biggest crown the top
      for (const row of [0, 1]) for (let k = 0; k <= 22; k++) {
        const a = Math.PI + k * Math.PI / 22, rx = hw + 110 + row * 30, ry = hw + 320 + row * 20;
        const x = C + Math.cos(a) * rx, y = CY + Math.sin(a) * ry, top = Math.sin(a - Math.PI);   // 0 at the feet, 1 at the top
        for (let j = 0; j < 2; j++) {
          const len = (90 + rnd() * 90) * (1 + top * 0.7 + (k === 11 ? 0.4 : 0)) * (row ? 0.8 : 1), wid = (30 + rnd() * 18) * (row ? 0.9 : 1);
          const ang = a + Math.PI / 2 + (rnd() - 0.5) * 0.7;
          crystal(g, x + (rnd() - 0.5) * 36, y + (rnd() - 0.5) * 26, len, wid, ang, CCOL[(k + j + row) % 4], lw);
          if (j === 0) IA.sparks.push([x + Math.sin(ang) * len * 0.7, y - Math.cos(ang) * len * 0.7]);
        }
      }
      // the inner ring: a frosted band edging the opening
      const ring = () => { g.beginPath(); g.arc(C, CY, hw + 70, Math.PI, 0); g.lineTo(C + hw + 70, G); g.lineTo(C + hw, G); g.lineTo(C + hw, CY); g.arc(C, CY, hw, 0, Math.PI, true); g.lineTo(C - hw, G); g.lineTo(C - hw - 70, G); g.closePath(); };
      ring(); g.fillStyle = "#e4f6ff"; g.fill();
      g.save(); ring(); g.clip(); g.strokeStyle = "rgba(143,203,232,.7)"; g.lineWidth = 6; for (let k = 0; k < 30; k++) { const a = Math.PI + k * Math.PI / 29; g.beginPath(); g.moveTo(C + Math.cos(a) * hw, CY + Math.sin(a) * hw); g.lineTo(C + Math.cos(a) * (hw + 70), CY + Math.sin(a) * (hw + 70)); g.stroke(); } g.restore();
      ring(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // a hanging ice sign at the top of the opening
      const sy = CY - hw + 20;
      g.beginPath(); g.moveTo(C - 130, sy); g.lineTo(C - 110, sy + 60); g.moveTo(C + 130, sy); g.lineTo(C + 110, sy + 60); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, C - 200, sy + 56, 400, 80, 24); fs(g, "#eaf8ff", 8); words(g, "Frozen Lake", C, sy + 96, 350, 50, "#4f7fae");
      drift(g, 60, C - hw, G, 33, 7); drift(g, C + hw, 1740, G, 34, 7);
      for (const [x, s, n] of [[170, 1, 0], [330, 0.7, 1], [1470, 0.8, 2], [1630, 1, 3]]) crystal(g, x, G - 24, 90 * s, 26 * s, (n - 1.5) * 0.3, CCOL[n], 5);
      seed = 7; for (let k = 0; k < 30; k++) { const [x, y] = IA.sparks[(rnd() * IA.sparks.length) | 0]; A.star(g, x, y, 9, 3); g.fillStyle = "#ffffff"; g.fill(); }
    }, 1);
  }

  // ---------- THE RAILWAY VIADUCT: 2000 x 1100 (1 px = 7.5 world), the road through its middle arch ----------
  const VD = { w: 2000, h: 1100, deck: 250, x0: 150, x1: 1850 };
  function viaduct() {
    return bake(VD.w, VD.h, (g) => {
      const G = 1100, D = VD.deck, lw = 10, C = 1000;
      // the stone abutments at both ends, stepping down to the ground, snowy pines tucked by them
      for (const sd of [-1, 1]) {
        const e = sd < 0 ? 10 : VD.w - 10, ab = () => { g.beginPath(); g.moveTo(e, G); g.lineTo(e, D + 160); g.lineTo(e - sd * 60, D + 160); g.lineTo(e - sd * 60, D + 40); g.lineTo(e - sd * VD.x0, D + 40); g.lineTo(e - sd * VD.x0, G); g.closePath(); };
        ab(); g.save(); g.clip(); stones(g, sd < 0 ? 0 : VD.w - VD.x0 - 10, D, VD.x0 + 10, G - D, 80, 50, [STONED, STONE], O, 30 + sd); g.restore(); ab(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        snowCap(g, [[e - sd * 70, D + 40], [e - sd * VD.x0 - sd * 10, D + 40]].sort((p, q) => p[0] - q[0]), 18, 5, 60 + sd);
        pine(g, e - sd * 86, G - 4, 280, 140, 5, true, false);
      }
      // the arches: the wide middle one over the road (760 px = the road and its kerbs), a smaller one each side
      const arches = [[390, 150, 760], [C, 380, 720], [1610, 150, 760]];
      const body = () => { g.beginPath(); g.moveTo(VD.x0, G); g.lineTo(VD.x0, D); g.lineTo(VD.x1, D); g.lineTo(VD.x1, G);
        for (let k = arches.length - 1; k >= 0; k--) { const [x, r, y] = arches[k]; g.lineTo(x + r, G); g.lineTo(x + r, y); g.arc(x, y, r, 0, Math.PI, true); g.lineTo(x - r, G); }
        g.closePath(); };
      body(); g.save(); g.clip(); stones(g, VD.x0 - 10, D, VD.x1 - VD.x0 + 20, G - D, 96, 52, [STONE, STONEL, "#c6c0d8", "#aea8c4"], O, 12);
      g.fillStyle = "rgba(60,40,90,.14)"; for (const [x, r] of arches) { g.fillRect(x + r, D + 60, 34, G - D); } g.restore();
      body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      arches.forEach(([x, r, y]) => { const n = r > 200 ? 15 : 7; for (let j = 0; j < n; j++) { const a = Math.PI + j * Math.PI / n, a2 = a + Math.PI / n; g.beginPath(); g.arc(x, y, r + 46, a, a2); g.arc(x, y, r, a2, a, true); g.closePath(); fs(g, j % 2 ? STONEL : "#e2def0", 6); } });
      rr(g, C - 44, 720 - 380 - 74, 88, 84, 10); fs(g, GOLD, 7); A.star(g, C, 720 - 380 - 32, 24, 11); fs(g, CREAM, 4);
      // pier buttresses with lanterns and wreaths
      for (const x of [570, 1430]) { rr(g, x - 50, 700, 100, G - 700, 8); fs(g, STONEL, 7); lanternPaper(g, x, 640, 30, x < C ? RED : GOLD, 5); }
      for (const x of [255, 1745]) wreath(g, x, 560, 30, 5);
      // the deck: a cornice, iron railings, snow along the top, icicles under the cornice
      rr(g, VD.x0 - 20, D - 30, VD.x1 - VD.x0 + 40, 64, 10); fs(g, STONEL, 9);
      for (let x = VD.x0; x <= VD.x1; x += 40) { g.beginPath(); g.moveTo(x, D - 30); g.lineTo(x, D - 84); g.strokeStyle = "#4f4466"; g.lineWidth = 6; g.stroke(); }
      g.beginPath(); g.moveTo(VD.x0, D - 84); g.lineTo(VD.x1, D - 84); g.strokeStyle = "#4f4466"; g.lineWidth = 10; g.stroke();
      snowCap(g, [[VD.x0 - 20, D - 28], [VD.x1 + 20, D - 28]], 22, 6, 3);
      icicles(g, VD.x0, VD.x1, D + 36, 44, 4, 5);
      g.save(); body(); g.clip(); drift(g, VD.x0, VD.x1, G + 6, 40, 6); g.restore();
    }, 1);
  }
  function standInEngine() {   // the steam train, if Choo-Choo Circuit's engine couldn't be read: facing right (the way it runs over the viaduct)
    return bake(480, 330, (g) => {
      const BLUED = "#4f86c6";
      rr(g, 34, 252, 400, 24, 8); fs(g, IRON, 6);
      // the boiler: red, a lighter top, a darker belly, gold bands with rivets
      const boil = () => rr(g, 166, 140, 236, 114, 26);
      boil(); g.fillStyle = RED; g.fill(); g.save(); boil(); g.clip(); g.fillStyle = REDL; g.fillRect(160, 140, 250, 16); g.fillStyle = REDD; g.fillRect(160, 220, 250, 40);
      for (const x of [232, 318]) { g.fillStyle = GOLD; g.fillRect(x - 7, 140, 14, 114); g.fillStyle = GOLDD; g.fillRect(x + 3, 140, 4, 114); } g.restore();
      boil(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.fillStyle = REDD; for (const x of [210, 276, 356]) for (const y of [168, 196, 224]) { circ(g, x, y, 4.5); g.fill(); }
      // the smokebox front, a headlamp, the cowcatcher
      rr(g, 392, 134, 34, 124, 12); fs(g, IRON, 6); rr(g, 398, 140, 9, 110, 4); g.fillStyle = IRONL; g.fill();
      rr(g, 398, 106, 30, 26, 6); fs(g, GOLD, 5); circ(g, 413, 119, 7); g.fillStyle = WARML; g.fill();
      path(g, [[408, 258], [462, 296], [462, 304], [408, 304]]); fs(g, RED, 5);
      g.beginPath(); for (const x of [424, 440]) { g.moveTo(x, 268); g.lineTo(x, 302); } g.strokeStyle = REDD; g.lineWidth = 4; g.stroke();
      // the chimney (flared, a gold band) and the gold dome
      g.beginPath(); g.moveTo(352, 142); g.lineTo(356, 92); g.lineTo(342, 64); g.lineTo(396, 64); g.lineTo(382, 92); g.lineTo(386, 142); g.closePath(); fs(g, IRON, 6);
      rr(g, 351, 96, 36, 12, 4); fs(g, GOLD, 4); rr(g, 340, 58, 58, 12, 5); fs(g, IROND, 5);
      g.beginPath(); g.moveTo(248, 142); g.quadraticCurveTo(248, 108, 276, 108); g.quadraticCurveTo(304, 108, 304, 142); g.closePath(); fs(g, GOLD, 5); rr(g, 268, 100, 16, 10, 3); fs(g, GOLDD, 4);
      // the cab: blue, a darker side, a warm window, a roof overhang
      const cab = () => rr(g, 44, 92, 132, 162, 12);
      cab(); g.fillStyle = BLUE; g.fill(); g.save(); cab(); g.clip(); g.fillStyle = BLUED; g.fillRect(140, 92, 40, 170); g.fillRect(40, 214, 140, 44); g.restore(); cab(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 64, 112, 78, 62, 10); fs(g, WARM, 6); rr(g, 74, 122, 58, 42, 6); g.fillStyle = WARML; g.fill(); g.beginPath(); g.moveTo(103, 112); g.lineTo(103, 174); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 26, 70, 168, 28, 10); fs(g, IRON, 6); rr(g, 32, 74, 156, 8, 4); g.fillStyle = IRONL; g.fill();
      g.fillStyle = BLUED; for (const x of [56, 160]) for (const y of [190, 232]) { circ(g, x, y, 4.5); g.fill(); }
      // the wheels: spoked, a gold hub, a silver rod between the drivers
      for (const [x, R] of [[104, 40], [236, 46], [352, 46]]) {
        circ(g, x, 280, R); fs(g, IRON, 6);
        g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; g.moveTo(x, 280); g.lineTo(x + Math.cos(a) * R * 0.78, 280 + Math.sin(a) * R * 0.78); } g.strokeStyle = IRONL; g.lineWidth = 6; g.stroke();
        circ(g, x, 280, R * 0.78); g.strokeStyle = IROND; g.lineWidth = 5; g.stroke();
        circ(g, x, 280, 13); fs(g, GOLD, 4);
      }
      rr(g, 228, 290, 132, 12, 6); fs(g, "#c9c2d8", 4); for (const x of [236, 352]) { circ(g, x, 296, 6); fs(g, GOLDD, 3); }
    }, 1);
  }

  // ---------- the giant holiday tree: 1400 x 2000, its foot at the bottom ----------
  const BT = { w: 1400, h: 2000, star: [700, 160], bulbs: [] };
  function bigTree() {
    return bake(BT.w, BT.h, (g) => {
      const C = 700, base = 1900, lw = 10, T = 7;
      BT.bulbs.length = 0;
      rr(g, C - 70, base - 220, 140, 230, 20); fs(g, WOODD, lw);
      for (let k = 0; k < T; k++) {   // the tiers, bottom to top, each overlapping the one below
        const q = k / (T - 1), top = lerp(1180, 230, q), bot = lerp(1840, 520, q), hw = lerp(600, 170, q);
        bough(g, C, top, bot, hw, [k % 2 ? PINE : "#357f69", PINED, PINEL], lw, true);
        const y = bot - (bot - top) * 0.34, sw = hw * 0.8;   // a gold bead garland swag, the bulbs along it
        g.beginPath(); g.moveTo(C - sw, y - 20); g.quadraticCurveTo(C, y + 70, C + sw, y - 40); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke();
        for (let j = 0; j <= 8; j++) { const p = j / 8, x = lerp(C - sw, C + sw, p), yy = (1 - p) * (1 - p) * (y - 20) + 2 * p * (1 - p) * (y + 70) + p * p * (y - 40); BT.bulbs.push([x, yy + 14, (j + k) % 5]); }
        seed = 70 + k;   // ornaments: baubles, candy canes, gold stars
        for (let j = 0; j < 4 + (T - k); j++) {
          const yy = lerp(top + (bot - top) * 0.5, bot - 40, rnd()), span = hw * ((yy - top) / (bot - top)) * 0.8, x = C - span + rnd() * span * 2;
          const kind = (rnd() * 5) | 0, col = [RED, GOLD, BLUE, PINK, "#b48ae8"][(rnd() * 5) | 0];
          if (kind < 3) { circ(g, x, yy, 26); fs(g, col, 6); rr(g, x - 9, yy - 34, 18, 12, 3); fs(g, GOLDD, 4); ell(g, x - 9, yy - 8, 7, 5, -0.6); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
          else if (kind === 3) cane(g, x - 8, yy - 34, yy + 30, 7, 4);
          else { A.star(g, x, yy, 24, 11); fs(g, GOLD, 5); }
        }
      }
      A.star(g, BT.star[0], BT.star[1], 120, 52); fs(g, GOLD, 12); A.star(g, BT.star[0], BT.star[1], 70, 30); g.fillStyle = "#fff3b0"; g.fill();
      drift(g, 130, 1270, 1994, 5, 8);
      for (const [x, w, h, c, r] of [[240, 160, 120, RED, GOLD], [400, 130, 150, BLUE, CREAM], [520, 110, 90, GOLD, RED], [790, 120, 100, GREEN, GOLD], [910, 160, 130, PINK, CREAM], [1070, 120, 110, "#b48ae8", GOLD]]) present(g, x, 1985 - h, w, h, c, r, 7);
      for (const [x, y, c] of BT.bulbs) { circ(g, x, y, 10); fs(g, BULBS[c], 3); }
    }, 1);
  }

  // ---------- by the road ----------
  // (prop audit r4: the lamps, the lantern pole, the snowballs and the sled redrawn; cream snow, flat tones, no glow halos)
  const SNOWC = "#fbf9f4", IRON = "#4f4466", IRONL = "#6d6290", IROND = "#3a3250", TEALD = "#3a857f";
  function snowFoot(g, cx, y, rx, ry, lw) {   // a soft snow mound at a prop's foot: a lumpy cream top, a flat blue band under it
    const shape = () => { g.beginPath(); g.moveTo(cx - rx, y); g.bezierCurveTo(cx - rx * 0.92, y - ry * 1.1, cx - rx * 0.55, y - ry * 1.5, cx - rx * 0.2, y - ry * 1.25);
      g.bezierCurveTo(cx - rx * 0.05, y - ry * 1.7, cx + rx * 0.3, y - ry * 1.6, cx + rx * 0.42, y - ry * 1.2); g.bezierCurveTo(cx + rx * 0.7, y - ry * 1.25, cx + rx * 0.95, y - ry * 0.7, cx + rx, y); g.closePath(); };
    shape(); g.fillStyle = SNOWC; g.fill();
    g.save(); shape(); g.clip(); ell(g, cx + rx * 0.25, y + ry * 0.15, rx * 0.95, ry * 0.55); g.fillStyle = SNOWS; g.fill(); g.restore();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function lampPost(g, cx, y0, y1, w, lw) {   // a tall iron post: a lighter left face, a darker right one
    const shape = () => rr(g, cx - w / 2, y0, w, y1 - y0, w * 0.3);
    shape(); g.fillStyle = IRON; g.fill();
    g.save(); shape(); g.clip(); g.fillStyle = IRONL; g.fillRect(cx - w / 2, y0, w * 0.3, y1 - y0); g.fillStyle = IROND; g.fillRect(cx + w * 0.2, y0, w * 0.3, y1 - y0); g.restore();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function collar(g, cx, y, w, h, col, lw) { rr(g, cx - w / 2, y, w, h, h * 0.4); fs(g, col, lw); }
  function lampHead(g, cx, y0, s, lw) {   // a lantern head: a gold finial, a snowy curved roof, tapering panes (a flat pale gold with a lighter inner pane and a flame), a collar
    circ(g, cx, y0 - 4 * s, 10 * s); fs(g, GOLD, lw * 0.8);
    const roof = () => { g.beginPath(); g.moveTo(cx - 54 * s, y0 + 46 * s); g.quadraticCurveTo(cx - 22 * s, y0 + 30 * s, cx, y0 + 2 * s); g.quadraticCurveTo(cx + 22 * s, y0 + 30 * s, cx + 54 * s, y0 + 46 * s); g.closePath(); };
    roof(); g.fillStyle = IRON; g.fill(); g.save(); roof(); g.clip(); g.fillStyle = IROND; g.fillRect(cx + 8 * s, y0, 60 * s, 50 * s); g.restore(); roof(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    snowCap(g, [[cx - 50 * s, y0 + 40 * s], [cx, y0 + 8 * s], [cx + 50 * s, y0 + 40 * s]], 11 * s, lw * 0.7, 2);
    collar(g, cx, y0 + 46 * s, 92 * s, 13 * s, IRON, lw);
    const glass = [[cx - 40 * s, y0 + 59 * s], [cx + 40 * s, y0 + 59 * s], [cx + 30 * s, y0 + 138 * s], [cx - 30 * s, y0 + 138 * s]];
    path(g, glass); g.fillStyle = WARM; g.fill();
    path(g, [[cx - 26 * s, y0 + 68 * s], [cx + 26 * s, y0 + 68 * s], [cx + 19 * s, y0 + 128 * s], [cx - 19 * s, y0 + 128 * s]]); g.fillStyle = WARML; g.fill();
    g.beginPath(); g.moveTo(cx, y0 + 88 * s); g.quadraticCurveTo(cx - 10 * s, y0 + 106 * s, cx - 7 * s, y0 + 114 * s); g.quadraticCurveTo(cx, y0 + 122 * s, cx + 7 * s, y0 + 114 * s); g.quadraticCurveTo(cx + 10 * s, y0 + 106 * s, cx, y0 + 88 * s); g.closePath(); g.fillStyle = "#ffa94d"; g.fill();
    rr(g, cx - 6 * s, y0 + 116 * s, 12 * s, 14 * s, 2 * s); g.fillStyle = CREAM; g.fill();
    g.beginPath(); g.moveTo(cx - 20 * s, y0 + 60 * s); g.lineTo(cx - 15 * s, y0 + 137 * s); g.moveTo(cx + 20 * s, y0 + 60 * s); g.lineTo(cx + 15 * s, y0 + 137 * s); g.strokeStyle = IRON; g.lineWidth = lw * 0.9; g.stroke();
    path(g, glass); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    path(g, [[cx - 36 * s, y0 + 138 * s], [cx + 36 * s, y0 + 138 * s], [cx + 18 * s, y0 + 158 * s], [cx - 18 * s, y0 + 158 * s]]); fs(g, IRON, lw);
  }
  function lamp() {   // a street lamp: a two-tone iron post with a gold band, a wreath, a lantern head with a snow cap, a stepped base in a drift
    return bake(220, 760, (g) => {
      shadow(g, 110, 748, 92, 10);
      lampPost(g, 110, 212, 690, 38, 6);
      collar(g, 110, 232, 54, 16, GOLD, 5); collar(g, 110, 470, 50, 14, IRON, 5);
      collar(g, 110, 650, 58, 34, IRON, 6); rr(g, 70, 678, 80, 44, 10); fs(g, IRON, 6); rr(g, 76, 684, 20, 32, 6); g.fillStyle = IRONL; g.fill();
      lampHead(g, 110, 62, 1, 6);
      wreath(g, 110, 340, 32, 5);
      snowFoot(g, 110, 756, 92, 22, 5);
    }, 1.5);
  }
  function lightPost() {   // the posts holding the string lights over the road: the lamp's build, a ring on top for the cable
    return bake(160, 720, (g) => {
      shadow(g, 80, 708, 66, 8);
      circ(g, 80, 22, 9); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = IRON; g.lineWidth = 4; g.stroke();
      lampPost(g, 80, 152, 670, 32, 6);
      collar(g, 80, 170, 46, 14, GOLD, 5); collar(g, 80, 440, 42, 12, IRON, 5);
      collar(g, 80, 636, 50, 28, IRON, 6); rr(g, 48, 660, 64, 40, 9); fs(g, IRON, 6); rr(g, 53, 666, 16, 28, 5); g.fillStyle = IRONL; g.fill();
      lampHead(g, 80, 40, 0.74, 5);
      wreath(g, 80, 290, 25, 4);
      snowFoot(g, 80, 716, 72, 20, 5);
    });
  }
  function caneArt() { return bake(220, 640, (g) => { ell(g, 110, 618, 70, 14); fs(g, SNOW, 4); cane(g, 70, 30, 614, 18, 6); ell(g, 52, 230, 26, 16, -0.4); fs(g, GREEN, 4); ell(g, 90, 230, 26, 16, 0.4); fs(g, GREEN, 4); circ(g, 70, 236, 10); fs(g, RED, 4); }, 1.5); }
  function treeArt(v) { return bake(600, 900, (g) => { shadow(g, 300, 880, 230, 14); pine(g, 300, 878, 800, 560, 7, true, v === 1, 13 + v, v === 0); if (!v) { A.star(g, 300, 89, 50, 22); fs(g, GOLD, 5); } ell(g, 300, 880, 240, 16); fs(g, SNOW, 5); }, 1.2); }
  function snowmanArt(v) {
    return bake(420, 600, (g) => {
      shadow(g, 210, 588, 150, 10);
      for (const [y, r] of [[470, 116], [300, 88], [178, 64]]) { circ(g, 210, y, r); g.fillStyle = SNOW; g.fill(); g.save(); circ(g, 210, y, r); g.clip(); ell(g, 250, y + r * 0.4, r, r * 0.7); g.fillStyle = SNOWS; g.fill(); g.restore(); circ(g, 210, y, r); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); }
      g.strokeStyle = WOODD; g.lineWidth = 9; g.beginPath(); g.moveTo(130, 290); g.lineTo(44, v ? 200 : 260); g.moveTo(290, 290); g.lineTo(376, v ? 250 : 196); g.stroke();
      g.fillStyle = "#4f4466"; for (const y of [270, 320, 420, 480]) { circ(g, 210, y, 9); g.fill(); }
      circ(g, 186, 168, 8); g.fill(); circ(g, 234, 168, 8); g.fill();
      for (let k = 0; k < 5; k++) { circ(g, 182 + k * 14, 204 + Math.sin(k / 4 * Math.PI) * 8, 4.5); g.fill(); }
      path(g, [[210, 180], [266, 192], [210, 194]]); fs(g, "#ff9a3a", 4);
      circ(g, 172, 192, 9); circ(g, 248, 192, 9); g.fillStyle = "rgba(255,140,160,.5)"; g.fill();
      const sc = v ? RED : TEAL; rr(g, 140, 230, 140, 32, 16); fs(g, sc, 5); rr(g, 240, 240, 34, 90, 12); fs(g, sc, 5);
      if (v) { ell(g, 210, 122, 84, 18); fs(g, "#4f4466", 5); rr(g, 160, 40, 100, 86, 10); fs(g, "#4f4466", 5); rr(g, 160, 96, 100, 18, 4); fs(g, RED, 4); }
      else { g.beginPath(); g.arc(210, 128, 62, Math.PI, 0); g.closePath(); fs(g, TEAL, 5); circ(g, 210, 58, 20); fs(g, CREAM, 4); rr(g, 148, 118, 124, 22, 10); fs(g, CREAM, 4); }
    }, 1.25);
  }
  function sledArt() {   // a wooden sled: a gold runner curling into a scroll, slatted seat boards, a red side board, a folded blanket, presents, a rope pull
    return bake(460, 260, (g) => {
      shadow(g, 222, 248, 204, 9);
      g.beginPath(); g.moveTo(412, 174); g.bezierCurveTo(446, 182, 452, 214, 428, 228); g.quadraticCurveTo(406, 240, 426, 246); g.quadraticCurveTo(440, 250, 446, 240);
      g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#d9b07a"; g.lineWidth = 5; g.stroke();
      for (const x of [92, 202, 312]) { rr(g, x - 9, 176, 18, 54, 6); fs(g, WOODD, 5); }
      const run = () => { g.beginPath(); g.moveTo(26, 214); g.quadraticCurveTo(28, 230, 48, 230); g.lineTo(350, 230); g.bezierCurveTo(404, 230, 428, 202, 420, 172); g.bezierCurveTo(414, 148, 382, 150, 384, 170); g.bezierCurveTo(386, 186, 406, 186, 405, 170); };
      run(); g.strokeStyle = O; g.lineWidth = 19; g.stroke(); run(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke();
      g.beginPath(); g.moveTo(60, 233); g.lineTo(340, 233); g.strokeStyle = GOLDD; g.lineWidth = 3.5; g.stroke();
      const deck = () => rr(g, 46, 138, 330, 26, 8);   // the seat: one deck of slats in two tones, dark gaps between
      deck(); g.fillStyle = WOODL; g.fill(); g.save(); deck(); g.clip(); g.fillStyle = WOOD; for (let k = 1; k < 7; k += 2) g.fillRect(46 + k * 47, 138, 47, 26);
      g.fillStyle = WOODD; for (let k = 1; k < 7; k++) g.fillRect(44 + k * 47, 138, 4, 26); g.restore(); deck(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const side = () => { g.beginPath(); g.moveTo(52, 158); g.lineTo(356, 158); g.quadraticCurveTo(392, 158, 396, 132); g.lineTo(404, 140); g.quadraticCurveTo(400, 192, 352, 192); g.lineTo(56, 192); g.quadraticCurveTo(40, 192, 40, 176); g.quadraticCurveTo(40, 158, 52, 158); g.closePath(); };
      side(); g.fillStyle = RED; g.fill(); g.save(); side(); g.clip(); g.fillStyle = REDD; g.fillRect(30, 180, 380, 20); g.fillStyle = REDL; g.fillRect(30, 160, 380, 6); g.restore(); side(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (const x of [64, 340]) { circ(g, x, 175, 6); fs(g, GOLD, 3); }
      // the folded blanket on the seat (a cream stitched hem), its end hanging over the side board
      const drape = () => { g.beginPath(); g.moveTo(262, 136); g.lineTo(320, 136); g.lineTo(318, 178); g.quadraticCurveTo(304, 190, 290, 182); g.quadraticCurveTo(276, 190, 264, 180); g.closePath(); };
      drape(); g.fillStyle = TEAL; g.fill(); g.save(); drape(); g.clip(); g.fillStyle = TEALD; g.fillRect(304, 130, 20, 70); g.restore(); drape(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      const top = () => rr(g, 102, 110, 222, 30, 10);
      top(); g.fillStyle = TEAL; g.fill(); g.save(); top(); g.clip(); g.fillStyle = "#74c2b9"; g.fillRect(100, 110, 230, 9); g.fillStyle = TEALD; g.fillRect(100, 132, 230, 10); g.restore(); top(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.strokeStyle = CREAM; g.lineWidth = 4; g.beginPath(); for (let x = 116; x < 312; x += 16) { g.moveTo(x, 127); g.lineTo(x + 8, 127); } for (let y = 150; y < 176; y += 12) { g.moveTo(272, y); g.lineTo(272, y + 6); } g.stroke();
      present(g, 128, 50, 98, 68, GREEN, GOLD, 5); present(g, 234, 74, 76, 44, BLUE, CREAM, 5);
    }, 1.5);
  }
  function presentsArt() { return bake(480, 330, (g) => { shadow(g, 240, 316, 220, 10); present(g, 30, 160, 170, 150, RED, GOLD, 6); present(g, 200, 190, 130, 120, BLUE, CREAM, 6); present(g, 320, 140, 130, 170, GREEN, RED, 6); present(g, 130, 66, 120, 94, PINK, CREAM, 6); ell(g, 240, 316, 226, 12); fs(g, SNOW, 4); }, 1.5); }
  const COC = { w: 820, h: 760, steam: [[290, 290], [520, 290]] };
  function cocoa() {
    return bake(COC.w, COC.h, (g) => {
      const G = 740;
      shadow(g, 410, G, 380, 14);
      const box = () => rr(g, 80, 420, 660, 320, 20);
      box(); g.save(); box(); g.clip(); g.fillStyle = WOOD; g.fillRect(80, 420, 660, 320); g.strokeStyle = WOODD; g.lineWidth = 6; for (let x = 120; x < 740; x += 50) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 740); g.stroke(); } g.restore(); box(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, 60, 410, 700, 60, 16); fs(g, WOODL, 8);
      for (const [x, c] of [[290, RED], [520, TEAL]]) { g.beginPath(); g.arc(x + 74, 350, 34, -Math.PI / 2, Math.PI / 2); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = c; g.lineWidth = 12; g.stroke(); rr(g, x - 70, 290, 140, 130, 22); fs(g, c, 7); ell(g, x, 296, 64, 15); fs(g, "#7a4a2a", 5); for (const dx of [-30, 0, 26]) { rr(g, x + dx - 14, 280, 28, 22, 6); fs(g, CREAM, 4); } }
      for (const x of [100, 720]) { rr(g, x - 12, 210, 24, 210, 6); fs(g, WOODD, 6); }
      path(g, [[40, 210], [410, 90], [780, 210]]); fs(g, REDD, 8);
      g.beginPath(); g.moveTo(40, 200); g.lineTo(780, 200); g.lineTo(780, 210); for (let k = 8; k >= 0; k--) g.arc(80 + k * 82, 210, 41, 0, Math.PI); g.closePath(); fs(g, CREAM, 7);
      for (let k = 0; k < 9; k += 2) { g.beginPath(); g.arc(80 + k * 82, 210, 41, 0, Math.PI); g.closePath(); fs(g, RED, 6); }
      snowCap(g, [[30, 212], [410, 86], [790, 212]], 30, 7, 4);
      rr(g, 220, 470, 380, 80, 22); fs(g, CREAM, 7); words(g, "Hot Cocoa", 410, 511, 340, 56, REDD);
      ell(g, 410, 742, 390, 14); fs(g, SNOW, 5);
    }, 1);
  }
  function stallArt(v) {
    return bake(800, 700, (g) => {
      const G = 680, col = [GREEN, RED, PLUM][v], lt = [PINEL, REDL, "#a88ac8"][v];
      shadow(g, 400, G, 370, 12);
      const box = () => rr(g, 70, 380, 660, 300, 16);
      box(); g.save(); box(); g.clip(); g.fillStyle = WOOD; g.fillRect(70, 380, 660, 300); g.strokeStyle = WOODD; g.lineWidth = 6; for (let y = 420; y < 680; y += 46) { g.beginPath(); g.moveTo(70, y); g.lineTo(730, y); g.stroke(); } g.restore(); box(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      rr(g, 50, 370, 700, 50, 14); fs(g, WOODL, 7);
      for (const x of [90, 710]) { rr(g, x - 12, 210, 24, 170, 6); fs(g, WOODD, 6); }
      if (v === 0) for (const x of [210, 400, 590]) wreath(g, x, 290, 54, 6);
      else if (v === 1) for (let k = 0; k < 5; k++) {   // gingerbread friends (cookies)
        const x = 160 + k * 120, y = 300, man = () => { circ(g, x, y - 44, 22); }, body = () => rr(g, x - 26, y - 26, 52, 58, 18);
        g.strokeStyle = O; g.lineWidth = 30; g.beginPath(); g.moveTo(x - 46, y - 10); g.lineTo(x + 46, y - 10); g.moveTo(x - 16, y + 20); g.lineTo(x - 30, y + 54); g.moveTo(x + 16, y + 20); g.lineTo(x + 30, y + 54); g.stroke();
        g.strokeStyle = GING; g.lineWidth = 20; g.stroke(); body(); fs(g, GING, 5); man(); fs(g, GING, 5);
        g.fillStyle = O; circ(g, x - 8, y - 48, 4); g.fill(); circ(g, x + 8, y - 48, 4); g.fill();
        g.beginPath(); g.arc(x, y - 40, 9, 0.3, Math.PI - 0.3); g.strokeStyle = CREAM; g.lineWidth = 3; g.stroke();
        circ(g, x, y - 12, 5); g.fillStyle = RED; g.fill(); circ(g, x, y + 8, 5); g.fillStyle = "#7fd0a0"; g.fill();
      }
      else for (let k = 0; k < 6; k++) { const x = 140 + k * 104, y = 280 + (k % 2) * 40; g.beginPath(); g.moveTo(x, 220); g.lineTo(x, y - 30); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); circ(g, x, y, 32); fs(g, BULBS[k % 5], 6); rr(g, x - 10, y - 40, 20, 12, 3); fs(g, GOLDD, 4); ell(g, x - 10, y - 10, 8, 5, -0.6); g.fillStyle = "rgba(255,255,255,.7)"; g.fill(); }
      const rf = [[30, 210], [400, 80], [770, 210]];
      path(g, rf); g.fillStyle = col; g.fill(); g.save(); path(g, rf); g.clip(); shingles(g, 30, 80, 770, 220, 22, lt); g.restore(); path(g, rf); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      snowCap(g, [[20, 212], [400, 76], [780, 212]], 28, 7, v + 6);
      g.beginPath(); g.moveTo(80, 224); g.quadraticCurveTo(400, 300, 720, 224); g.strokeStyle = GREEN; g.lineWidth = 16; g.stroke(); for (let k = 0; k < 7; k++) { const q = (k + 0.5) / 7; circ(g, lerp(80, 720, q), 224 + Math.sin(q * Math.PI) * 38 + 8, 9); fs(g, BULBS[k % 5], 3); }
      ell(g, 400, 682, 380, 12); fs(g, SNOW, 5);
    }, 1);
  }
  function ringArt() { return bake(520, 290, (g) => { ell(g, 260, 270, 250, 14); fs(g, SNOW, 4); for (const x of [40, 480]) { rr(g, x - 14, 60, 28, 210, 8); fs(g, CREAM, 5); } g.beginPath(); g.moveTo(40, 90); g.quadraticCurveTo(260, 160, 480, 90); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = GREEN; g.lineWidth = 18; g.stroke(); for (let k = 0; k < 8; k++) { const q = (k + 0.5) / 8, x = lerp(40, 480, q), y = 90 + Math.sin(q * Math.PI) * 36; circ(g, x, y + 14, 10); fs(g, BULBS[k % 5], 3); } for (const x of [40, 480]) { circ(g, x, 50, 18); fs(g, GOLD, 5); } present(g, 200, 196, 80, 64, RED, GOLD, 5); present(g, 290, 212, 70, 48, BLUE, CREAM, 5); }, 1.5); }
  function poleArt() {   // the lantern pole out on the lake: a wooden post with a snow cap and a gold finial, a wrought-iron curl arm (the lantern hangs live from its hook), a wreath, a drift at its foot
    return bake(200, 640, (g) => {
      shadow(g, 100, 630, 82, 9);
      const post = () => rr(g, 82, 112, 36, 510, 10);
      post(); g.fillStyle = WOOD; g.fill(); g.save(); post(); g.clip(); g.fillStyle = WOODL; g.fillRect(82, 112, 11, 510); g.fillStyle = WOODD; g.fillRect(107, 112, 11, 510);
      g.strokeStyle = WOODD; g.lineWidth = 4; for (const [y, l] of [[200, 30], [330, 40], [440, 26], [540, 34]]) { g.beginPath(); g.moveTo(96, y); g.lineTo(96, y + l); g.stroke(); } g.restore();
      post(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      collar(g, 100, 150, 46, 12, GOLD, 4); collar(g, 100, 580, 48, 14, GOLD, 4);
      const arm = () => { g.beginPath(); g.moveTo(116, 138); g.lineTo(152, 138); g.lineTo(152, 156); g.moveTo(116, 196); g.bezierCurveTo(124, 170, 136, 152, 150, 142); g.moveTo(124, 176); g.arc(132, 170, 9, Math.PI * 0.85, Math.PI * 2.6); };
      arm(); g.strokeStyle = O; g.lineWidth = 13; g.stroke(); arm(); g.strokeStyle = IRON; g.lineWidth = 6; g.stroke();
      rr(g, 114, 126, 42, 11, 5); fs(g, SNOWC, 3);
      circ(g, 100, 92, 11); fs(g, GOLD, 4);
      snowCap(g, [[76, 116], [124, 116]], 12, 4, 3);
      wreath(g, 100, 270, 27, 5);
      snowFoot(g, 100, 636, 78, 24, 5);
    }, 1.5);
  }
  function hutArt(v) {
    return bake(520, 480, (g) => {
      const col = v ? "#5f8fbe" : "#c98d55";   // (no red barn boards: a honey-log ice-fishing cabin, or a blue-painted one)
      shadow(g, 260, 462, 220, 10);
      const box = () => rr(g, 90, 200, 340, 260, 10);
      box(); g.save(); box(); g.clip(); g.fillStyle = col; g.fillRect(90, 200, 340, 260);
        for (let y = 200, r = 0; y < 460; y += 36, r++) { rr(g, 84, y + 3, 352, 32, 15); g.fillStyle = r % 2 ? "rgba(255,240,210,.14)" : "rgba(60,30,10,.08)"; g.fill(); g.strokeStyle = "rgba(70,40,20,.4)"; g.lineWidth = 4; g.stroke();
          g.beginPath(); g.moveTo(150 + r * 37 % 200, y + 14); g.lineTo(190 + r * 37 % 200, y + 14); g.strokeStyle = "rgba(70,40,20,.25)"; g.lineWidth = 3; g.stroke(); }
        g.restore(); box(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        for (let y = 218; y < 460; y += 36) for (const x of [92, 428]) { circ(g, x, y, 13); fs(g, v ? "#d9c3a0" : WOODL, 4); circ(g, x, y, 5); g.strokeStyle = WOODD; g.lineWidth = 2; g.stroke(); }   // log ends at the corners
      rr(g, 260, 320, 90, 140, 8); fs(g, WOODL, 6); win(g, 130, 260, 64, 60, 5);
      rr(g, 350, 100, 30, 70, 4); fs(g, "#4f4466", 5);
      path(g, [[60, 210], [260, 80], [460, 210]]); fs(g, "#6f5a8a", 8); snowCap(g, [[50, 212], [260, 76], [470, 212]], 26, 6, v + 2);
      ell(g, 260, 464, 230, 10); fs(g, ICEL, 4);
    }, 1.25);
  }
  const HILL = { w: 500, h: 1200 };   // 200 px of headroom over the slope for the pines on top
  function hillPanel(v) {   // the snowy hillside up the spiral: rock ledges with snow, pines, icicles; a frozen fall; a cave
    return bake(HILL.w, HILL.h, (g) => {
      seed = 17 + v * 11;
      g.translate(0, 200); const HH = 1000;
      const tops = [0, 1, 2, 3, 4, 5].map((k) => [k * 100, 40 + rnd() * 50]); tops[0][1] = tops[5][1] = 70;
      // the sides wander in and out like snowy outcrops (so where one panel overlaps the next it reads as a ridge of the
      // hill, not the edge of a board)
      const edge = (y, d) => (d < 0 ? 4 : HILL.w - 4) - d * (8 + 9 * Math.sin(y * 0.021 + v * 1.7 + d) + 5 * Math.sin(y * 0.057 + v));
      const shape = () => { g.beginPath(); g.moveTo(edge(HH, -1), HH); for (let y = HH; y > tops[0][1] + 20; y -= 30) g.lineTo(edge(y, -1), y); g.lineTo(0, tops[0][1]); for (let k = 0; k < 5; k++) { const [x0, y0] = tops[k], [x1, y1] = tops[k + 1]; g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 26, x1, y1); } for (let y = tops[5][1] + 20; y <= HH; y += 30) g.lineTo(edge(y, 1), y); g.closePath(); };
      g.save(); shape(); g.clip();
      const gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, "#f4f6ff"); gr.addColorStop(1, "#d9def4"); g.fillStyle = gr; g.fillRect(0, -10, HILL.w, HH + 10);
      // the slope in snowy terraces: each ledge a scalloped lip of snow catching the light, a soft blue shadow under it,
      // little rock teeth and tufts peeking out; a shaded side; sparkles; a trail of footprints zigzagging up
      g.fillStyle = "rgba(120,130,200,.12)"; g.fillRect(HILL.w * 0.62, -10, HILL.w * 0.4, HH + 10);
      for (let y = 110 + rnd() * 40, k = 0; y < HH - 60; y += 95 + rnd() * 40, k++) {
        const pts = []; for (let x = -30; x <= HILL.w + 30; x += 46) pts.push([x, y + Math.sin(x * 0.013 + k * 1.9) * 16 + (rnd() - 0.5) * 10]);
        // under each snowy lip, a band of real rock: craggy stone blocks, colour-blocked, a deep shade under the lip,
        // a ragged foot where the snow below drifts up against it (so up close the hill is rock and snow, not a flat slab)
        const band = () => { g.beginPath(); pts.forEach(([x, yy], j) => (j ? g.lineTo(x, yy) : g.moveTo(x, yy))); for (let j = pts.length - 1; j >= 0; j--) g.lineTo(pts[j][0], pts[j][1] + 50 + Math.sin(j * 1.3 + k) * 10 + (j % 2) * 8); g.closePath(); };
        band(); g.fillStyle = STONED; g.fill();
        g.save(); band(); g.clip(); stones(g, -20, y - 30, HILL.w + 40, 100, 62, 24, [STONE, STONEL, "#aaa4c2", "#c1bcd6"], "#7d7598", 50 + k + v * 9);
        g.fillStyle = "rgba(60,40,110,.28)"; g.fillRect(-20, y - 30, HILL.w + 40, 44); g.fillStyle = "rgba(60,40,110,.16)"; g.fillRect(HILL.w * 0.6, y - 30, HILL.w, 110); g.restore();
        band(); g.strokeStyle = "rgba(122,78,50,.6)"; g.lineWidth = 4; g.stroke();
        g.strokeStyle = "rgba(150,160,220,.55)"; g.lineWidth = 4;   // wind ripples in the snow slope below
        for (let j = 0; j < 3; j++) { const x = 30 + rnd() * (HILL.w - 120), yy = y + 74 + rnd() * 34; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 40, yy - 10, x + 90, yy + 2); g.stroke(); }
        for (let j = 0; j < 3; j++) if (rnd() < 0.7) { const x = 30 + rnd() * (HILL.w - 60), yy = y + 26 + Math.sin(x * 0.013 + k * 1.9) * 16, rw = 18 + rnd() * 22;   // rock teeth
          g.beginPath(); g.moveTo(x - rw, yy + 14); g.lineTo(x - rw * 0.5, yy - rw * 0.5); g.lineTo(x + rw * 0.3, yy - rw * 0.6); g.lineTo(x + rw, yy + 14); g.closePath(); fs(g, ["#aaa4c2", STONE, "#c1bcd6"][j], 4); }
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1] + 6);
        for (let j = 0; j < pts.length - 1; j++) { const [xa, ya] = pts[j], [xb, yb] = pts[j + 1]; g.quadraticCurveTo((xa + xb) / 2, Math.min(ya, yb) - 16, xb, yb + 6); }
        for (let j = pts.length - 1; j >= 0; j--) g.lineTo(pts[j][0], pts[j][1] + 12); g.closePath(); g.fillStyle = SNOW; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 4; g.stroke();
        for (let j = 0; j < 2; j++) if (rnd() < 0.6) { const x = 30 + rnd() * (HILL.w - 60); icicles(g, x - 30, x + 30, y + 14 + Math.sin(x * 0.013 + k * 1.9) * 16, 22, 3, k * 3 + j); }
      }
      for (let k = 0; k < 9; k++) { const x = 220 + Math.sin(k * 1.4) * 140 + (k % 2 ? 14 : -14), y = HH - 80 - k * 95; ell(g, x, y, 9, 6); g.fillStyle = "rgba(130,140,210,.5)"; g.fill(); }   // footprints
      g.fillStyle = "#ffffff"; for (let k = 0; k < 26; k++) { const x = rnd() * HILL.w, y = rnd() * HH, r = 4 + rnd() * 6; g.fillRect(x - r, y - 1.2, r * 2, 2.4); g.fillRect(x - 1.2, y - r, 2.4, r * 2); }   // sparkle
      for (let k = 0; k < 4; k++) {   // rock outcrops: rounded boulders, a darker side, cracks, a snow cap, a few icicles
        const cx = 60 + rnd() * 380, cy = 220 + k * 200 + rnd() * 60, rw = 70 + rnd() * 60, rh = 46 + rnd() * 30, pts = [];
        for (let j = 0; j < 9; j++) { const a = Math.PI + j * Math.PI / 8; pts.push([cx + Math.cos(a) * rw * (0.85 + rnd() * 0.25), cy + Math.sin(a) * rh * (0.8 + rnd() * 0.3)]); }
        pts.push([cx + rw, cy + rh * 0.4], [cx - rw, cy + rh * 0.4]);
        path(g, pts); g.fillStyle = [STONE, "#aaa4c2", "#c1bcd6"][k % 3]; g.fill();
        g.save(); path(g, pts); g.clip(); g.fillStyle = "rgba(60,40,100,.2)"; g.fillRect(cx + rw * 0.25, cy - rh * 1.2, rw, rh * 2); g.strokeStyle = STONED; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - rw * 0.3, cy - rh * 0.5); g.lineTo(cx - rw * 0.1, cy + rh * 0.3); g.moveTo(cx + rw * 0.4, cy - rh * 0.6); g.lineTo(cx + rw * 0.3, cy); g.stroke(); g.restore();
        path(g, pts); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        snowCap(g, pts.slice(1, 8), 16, 5, k + v * 7);
        icicles(g, cx - rw * 0.7, cx + rw * 0.7, cy + rh * 0.4, 26, 3, k + v);
        ell(g, cx, cy + rh * 0.5, rw * 1.1, 12); g.fillStyle = "rgba(120,130,190,.25)"; g.fill();
      }
      for (let k = 0; k < 5; k++) { const x = 40 + ((k * 97 + v * 61) % 420), y = 300 + k * 150 + rnd() * 50, h = 110 + rnd() * 70; pine(g, x, y, h, h * 0.6, 4, true, false); }   // little pines dotted up the slope
      if (v === 1 || v === 3) pine(g, v === 1 ? 140 : 380, 560, 300, 200, 5, true, false);
      if (v === 0) pine(g, 380, 930, 260, 180, 5, true, false);
      if (v === 2) {   // a frozen waterfall down the rock
        g.beginPath(); g.moveTo(180, 0); g.quadraticCurveTo(160, 500, 200, 1000); g.lineTo(330, 1000); g.quadraticCurveTo(350, 500, 320, 0); g.closePath(); g.fillStyle = ICE; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.strokeStyle = ICEL; g.lineWidth = 10; for (const x of [210, 260, 300]) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x - 10, 500, x + 10, 1000); g.stroke(); }
      }
      if (v === 3) {   // a little cave with a lantern glowing inside
        g.beginPath(); g.moveTo(120, 990); g.lineTo(120, 800); g.quadraticCurveTo(250, 660, 380, 800); g.lineTo(380, 990); g.closePath(); g.fillStyle = "#3a2e52"; g.fill(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        circ(g, 250, 860, 70); g.fillStyle = "rgba(255,210,120,.35)"; g.fill(); lanternPaper(g, 250, 860, 30, GOLD, 5);
      }
      ell(g, 250, 1000, 300, 34); g.fillStyle = SNOW; g.fill();
      g.restore();
      for (const d of [-1, 1]) { g.beginPath(); for (let y = tops[d < 0 ? 0 : 5][1] + 30; y <= HH; y += 30) g.lineTo(edge(y, d), y); g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = 5; g.stroke(); }
      const cap = []; for (let x = 0; x <= HILL.w; x += 25) { const k = Math.min(4, Math.floor(x / 100)), [x0, y0] = tops[k], [x1, y1] = tops[k + 1], q = (x - x0) / 100, cy = Math.min(y0, y1) - 26; cap.push([x, (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * cy + q * q * y1 + 14]); }
      snowCap(g, cap, 26, 6, v + 40);
      // snowy pines along the top, so the hill reads as a wooded hill from afar
      const at = (x) => cap[Math.max(0, Math.min(cap.length - 1, Math.round(x / 25)))][1];
      for (const [x, h] of [[60 + v * 23, 190], [250 - v * 17, 240], [420 + v * 9, 170]]) pine(g, x, at(x) + 4, h, h * 0.62, 5, true, v === 3 && h > 200, v);
    }, 1.4);
  }
  function railArt() { return bake(540, 220, (g) => { for (const x of [50, 490]) { rr(g, x - 18, 50, 36, 154, 10); fs(g, WOODD, 6); } for (const y of [90, 150]) { rr(g, 30, y, 480, 26, 12); fs(g, WOOD, 6); } snowCap(g, [[24, 92], [516, 92]], 14, 4, 7); for (const x of [50, 490]) snowCap(g, [[x - 26, 54], [x + 26, 54]], 14, 4, x); ell(g, 270, 208, 260, 10); fs(g, SNOW, 4); }, 1.5); }
  // THE YETI: the mountain's grumpy guardian, big enough to be a little scary (Jaime: "a bit mean and scary", still the
  // house style). (r3-d: ONE cohesive shaggy silhouette, eyes angled in and down under the brow, 3 claws a paw and a
  // foot.) (r3-d2, Jaime: "a lot better" but "a little unpolished still": the finish raised. One outline weight for the
  // big shapes; fewer, larger fur clumps in an even rhythm round the edge; soft shading on the fur's form, lit from the
  // upper left, a pale belly, the far side in shade; ridged horns with a darker base where they meet the fur; rounded
  // mitts with three thick claws.) Three looks for Jaime to pick from (YETI_V picks the one in the game):
  //   0 "brute": hulking, curling ram horns, a heavy dark brow
  //   1 "chibi": a big round head on a shorter, rounder body, short curled horns (closest to the cast's proportions)
  //   2 "shaggy": a long fringe of fur hanging over the brow, goat horns sweeping back
  // Frame 0 winds up, a snowball held high; frame 1 has just thrown it (js: hillYeti / fx throw them).
  const YETI_V = 3;   // (r3-d3: Jaime's pick: the ape look with look 0's curling ram horns)
  const YV = [
    { step: 70, tuft: 30, horn: "ram", face: 1, fy: 300, fringe: false,
      body: [[350, 120], [440, 136], [505, 200], [585, 268], [635, 365], [645, 480], [620, 610], [580, 720], [566, 800], [580, 858], [470, 876], [418, 856], [396, 790], [350, 772]] },
    { step: 68, tuft: 28, horn: "nub", face: 1.16, fy: 318, fringe: false,
      body: [[350, 96], [452, 108], [536, 160], [584, 246], [596, 330], [632, 410], [648, 520], [624, 640], [588, 740], [580, 812], [590, 862], [470, 878], [420, 858], [398, 806], [350, 790]] },
    { step: 62, tuft: 34, horn: "goat", face: 1, fy: 300, fringe: true,
      body: [[350, 116], [440, 132], [505, 196], [585, 266], [632, 365], [645, 480], [622, 610], [584, 720], [566, 800], [580, 858], [470, 876], [418, 856], [396, 790], [350, 772]] },
  ];
  const YSC = 0.88, YCX = 350, YCY = 470;   // (all of him is drawn at 0.88 round (350, 470), so horns and paws fit)
  const ymap = (v, x, y) => { const P = YV[v], fx = YCX + (x - YCX) * P.face, fy = P.fy + (y - 300) * P.face; return [YCX + (fx - YCX) * YSC, YCY + (fy - YCY) * YSC]; };
  const yhand = (v) => { const a = 2.75, hx = 190 - Math.sin(a) * 268, hy = 330 + Math.cos(a) * 268; return [YCX + (hx - YCX) * YSC, YCY + (hy - YCY) * YSC]; };
  const YTV = YV.map((P, v) => ({ w: 700, h: 900, eyes: [ymap(v, 298, 294), ymap(v, 402, 294)], hand: yhand(v) }));
  YTV.push({ w: 700, h: 900, eyes: [[310, 262], [390, 262]], hand: [128, 96] });   // look 3 "ape" (yetiApe)
  const YT = YTV[YETI_V];
  const YF = "#eef2ff", YFL = "#fbfcff", YFS = "#cdd5f2", YFD = "#a6afd8", YSK = "#7d80b8", YSKD = "#5e5f98", CLAW = "#4a4466", HORN = "#e9dcc2", HORND = "#b09c7c", HORNB = "#9c8566";
  function claws(g, x, y, ang, len, lw, fat, gap) {   // three thick curved claws fanning out from a paw, pointing along ang
    fat = fat || 0.3; gap = gap || 0.5;
    for (let k = -1; k <= 1; k++) {
      const a = ang + k * 0.28, bx = x + Math.cos(ang + Math.PI / 2) * k * len * gap, by = y + Math.sin(ang + Math.PI / 2) * k * len * gap;
      const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len, nx = Math.cos(a + Math.PI / 2) * len * fat, ny = Math.sin(a + Math.PI / 2) * len * fat;
      g.beginPath(); g.moveTo(bx - nx, by - ny); g.quadraticCurveTo(bx + Math.cos(a) * len * 0.62 - nx * 0.8, by + Math.sin(a) * len * 0.62 - ny * 0.8, tx + nx * 0.4, ty + ny * 0.4);
      g.quadraticCurveTo(bx + Math.cos(a) * len * 0.55 + nx * 0.7, by + Math.sin(a) * len * 0.55 + ny * 0.7, bx + nx, by + ny); g.closePath(); fs(g, CLAW, lw * 0.75);
      g.beginPath(); g.moveTo(bx - nx * 0.35, by - ny * 0.35); g.quadraticCurveTo(bx + Math.cos(a) * len * 0.45 - nx * 0.45, by + Math.sin(a) * len * 0.45 - ny * 0.45, bx + Math.cos(a) * len * 0.8, by + Math.sin(a) * len * 0.8); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = lw * 0.35; g.stroke();
    }
  }
  // a closed smooth outline through control points (Catmull-Rom), resampled evenly, drawn as a run of rounded fur
  // clumps (each a soft lobe with its tip turned down), in an even rhythm: one shaggy edge, no blobs
  function shaggyPath(g, cp, step, tuft, sd, path) {
    const P = [], n = cp.length;
    for (let i = 0; i < n; i++) {
      const p0 = cp[(i - 1 + n) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n];
      for (let k = 0; k < 12; k++) { const t = k / 12, t2 = t * t, t3 = t2 * t;
        P.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
    }
    let L = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const m = Math.max(6, Math.round(L / step)), st = L / m, Q = [P[0]]; let acc = 0;   // (an even number of clumps all round)
    for (let i = 1; i <= P.length && Q.length < m; i++) { const a = P[i - 1], b = P[i % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d; if (acc >= st) { Q.push(b); acc -= st; } }
    let cx = 0, cy = 0; for (const q of Q) { cx += q[0]; cy += q[1]; } cx /= Q.length; cy /= Q.length;
    seed = sd; const G = path || g; if (!path) g.beginPath(); G.moveTo(Q[0][0], Q[0][1]);
    for (let i = 0; i < Q.length; i++) {
      const a = Q[i], b = Q[(i + 1) % Q.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
      const tl = tuft * (0.88 + 0.24 * rnd()), tx = a[0] + (b[0] - a[0]) * 0.72 + nx * tl, ty = a[1] + (b[1] - a[1]) * 0.72 + ny * tl + tl * 0.18;
      G.quadraticCurveTo(a[0] + (b[0] - a[0]) * 0.25 + nx * tl * 1.35, a[1] + (b[1] - a[1]) * 0.25 + ny * tl * 1.35, tx, ty);
      G.quadraticCurveTo(b[0] - (b[0] - a[0]) * 0.05 + nx * tl * 0.2, b[1] - (b[1] - a[1]) * 0.05 + ny * tl * 0.2, b[0], b[1]);
    }
    G.closePath();
  }
  // soft form shading on white fur, inside the current clip: lit from the upper left, the far side and the foot in shade
  function furShade(g, lx, ly, r, x0, y0, w, h) {
    const gr = g.createRadialGradient(lx, ly, r * 0.05, lx, ly, r); gr.addColorStop(0, YFL); gr.addColorStop(0.5, YF); gr.addColorStop(0.85, YFS); gr.addColorStop(1, "#bcc5e8");
    g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  }
  function furCurls(g, pts, col, lw) {   // little C-curls of fur, following the form
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
    for (const [x, y, s, a] of pts) { g.save(); g.translate(x, y); g.rotate(a || 0); g.beginPath(); g.moveTo(-s, -s * 0.2); g.quadraticCurveTo(-s * 0.2, s * 0.9, s, s * 0.1); g.stroke(); g.restore(); }
  }
  // look 3 "ape" (r3-d2 review: the round-wool looks read like a fluffy sheep): a big ape-like build, broad shoulders
  // and a head set low between them, long arms reaching to the knees, short legs; LONG shaggy hair hanging in downward
  // locks from shoulders, arms and hips; a pale-blue face and chest with a heavy brow; the chest showing under the fur.
  // One outline round the whole silhouette, soft shading lit from the upper left.
  function yetiApe(f) {
    return bake(700, 900, (g) => {
      const C = 350, lw = 9, SKIN = "#bcd0f2", SKIND = "#8ea3d6", P = [];
      const lockP = (x, y, len, w, bend) => { const q = new Path2D(); q.moveTo(x - w / 2, y); q.quadraticCurveTo(x - w * 0.45 + bend * 0.3, y + len * 0.6, x + bend, y + len); q.quadraticCurveTo(x + w * 0.45 + bend * 0.4, y + len * 0.55, x + w / 2, y); q.closePath(); return q; };
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, C, 884, 250, 14);
      // (r3-d3) the curling RAM horns of look 0, behind the head: ridged, shaded, darker at the base
      const hT = 138, horn = (s) => { const q = new Path2D();
        q.moveTo(C + s * 50, hT + 60); q.bezierCurveTo(C + s * 80, hT - 40, C + s * 200, hT - 70, C + s * 250, hT - 10); q.bezierCurveTo(C + s * 290, hT + 40, C + s * 270, hT + 110, C + s * 228, hT + 120);
        q.bezierCurveTo(C + s * 216, hT + 100, C + s * 236, hT + 60, C + s * 220, hT + 30); q.bezierCurveTo(C + s * 196, hT - 10, C + s * 160, hT + 10, C + s * 150, hT + 64); q.closePath(); return q; };
      for (const s of [-1, 1]) { const q = horn(s); g.fillStyle = HORN; g.fill(q); g.save(); g.clip(q);
        const hg = g.createLinearGradient(C + s * 60, hT + 50, C + s * 250, hT + 100); hg.addColorStop(0, HORNB); hg.addColorStop(0.3, HORN); hg.addColorStop(0.75, "#f6ecd8"); hg.addColorStop(1, HORN); g.fillStyle = hg; g.fillRect(C - 320, hT - 120, 640, 280);
        g.strokeStyle = HORND; g.lineWidth = 5;
        for (let k = 0; k < 8; k++) { const a = -2.3 + k * 0.42, cx = C + s * 205, cy = hT + 40, x = cx + s * Math.cos(a) * 70, y = cy + Math.sin(a) * 70; g.beginPath(); g.moveTo(x - s * Math.cos(a) * 34, y - Math.sin(a) * 34); g.lineTo(x + s * Math.cos(a) * 34, y + Math.sin(a) * 34); g.stroke(); }
        g.restore(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(q); }
      const body = new Path2D(); body.moveTo(C - 150, 300); body.bezierCurveTo(C - 250, 300, C - 262, 420, C - 220, 520); body.bezierCurveTo(C - 200, 600, C - 190, 680, C - 160, 720);
      body.lineTo(C + 160, 720); body.bezierCurveTo(C + 190, 680, C + 200, 600, C + 220, 520); body.bezierCurveTo(C + 262, 420, C + 250, 300, C + 150, 300); body.bezierCurveTo(C + 90, 250, C - 90, 250, C - 150, 300); body.closePath(); P.push(body);
      const head = new Path2D(); head.ellipse(C, 250, 118, 112, 0, 0, Math.PI * 2); P.push(head);
      for (const x of [C - 92, C + 92]) { const leg = new Path2D(); leg.moveTo(x - 66, 690); leg.lineTo(x - 62, 850); leg.quadraticCurveTo(x, 876, x + 62, 850); leg.lineTo(x + 66, 690); leg.closePath(); P.push(leg); }
      const arm = (sx, sy, ex, ey, w) => { const a = Math.atan2(ey - sy, ex - sx), nx = -Math.sin(a) * w, ny = Math.cos(a) * w, q = new Path2D();
        q.moveTo(sx + nx, sy + ny); q.quadraticCurveTo((sx + ex) / 2 + nx * 1.25, (sy + ey) / 2 + ny * 1.25, ex + nx * 0.8, ey + ny * 0.8); q.lineTo(ex - nx * 0.8, ey - ny * 0.8); q.quadraticCurveTo((sx + ex) / 2 - nx * 1.25, (sy + ey) / 2 - ny * 1.25, sx - nx, sy - ny); q.closePath(); return q; };
      const L = f === 0 ? [C - 205, 335, 128, 150] : [C - 215, 340, 150, 690], R = f === 0 ? [C + 205, 340, 600, 640] : [C + 210, 345, 520, 560];
      P.push(arm(L[0], L[1], L[2], L[3], 62), arm(R[0], R[1], R[2], R[3], 62));
      seed = 23 + f; const locks = [];
      const along = (sx, sy, ex, ey, n, len, side) => { for (let k = 0; k <= n; k++) { const t = 0.15 + 0.8 * k / n, x = lerp(sx, ex, t) + side * 46, y = lerp(sy, ey, t) + 20; locks.push(lockP(x, y, len * (0.8 + 0.4 * rnd()), 46, side * 10)); } };
      if (f === 0) { along(R[0], R[1], R[2], R[3], 5, 90, 1); for (let k = 0; k < 4; k++) { const t = 0.3 + k * 0.18; locks.push(lockP(lerp(L[0], L[2], t) - 50, lerp(L[1], L[3], t), 80 + 20 * rnd(), 44, -6)); } }
      else { along(L[0], L[1], L[2], L[3], 5, 80, -1); along(R[0], R[1], R[2], R[3], 4, 80, 1); }
      for (let k = 0; k < 7; k++) locks.push(lockP(C - 150 + k * 50, 690, 70 + 30 * rnd(), 54, (k - 3) * 4));   // the hip fringe over the legs
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) locks.push(lockP(C + s * (175 + k * 26), 330 + k * 60, 110, 50, s * 14));   // off the shoulders
      for (let k = 0; k < 5; k++) locks.push(lockP(C - 100 + k * 50, 330, 54, 50, 0));   // hair under the chin
      const all = P.concat(locks);
      g.strokeStyle = O; g.lineWidth = lw * 2; for (const q of all) g.stroke(q);
      g.fillStyle = YF; for (const q of all) g.fill(q);
      for (const q of all) { g.save(); g.clip(q); const gr = g.createRadialGradient(C - 170, 220, 30, C - 170, 220, 760); gr.addColorStop(0, YFL); gr.addColorStop(0.5, YF); gr.addColorStop(0.85, YFS); gr.addColorStop(1, YFD); g.fillStyle = gr; g.fillRect(0, 0, 700, 900); g.restore(); }
      g.strokeStyle = "rgba(140,152,205,.55)"; g.lineWidth = 4;   // long wavy strands down the body
      g.save(); g.clip(body); for (let k = 0; k < 26; k++) { const x = C - 210 + rnd() * 420, y = 330 + rnd() * 360, l = 50 + rnd() * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + l * 0.5, x + (x < C ? -6 : 6), y + l); g.stroke(); } g.restore();
      seed = 51 + f; g.strokeStyle = "rgba(140,152,205,.5)"; g.lineWidth = 3.5;   // a strand or two down each lock (not its outline, so the locks merge into one fur)
      for (const q of locks) { g.save(); g.clip(q); g.beginPath(); for (let k = 0; k < 60; k++) { const x = rnd() * 700, y = rnd() * 900; g.moveTo(x, y - 26); g.quadraticCurveTo(x + 5, y, x, y + 26); } g.stroke(); g.restore(); }
      const ch = new Path2D(); ch.moveTo(C - 92, 372); ch.quadraticCurveTo(C, 352, C + 92, 372); ch.bezierCurveTo(C + 104, 450, C + 70, 540, C, 560); ch.bezierCurveTo(C - 70, 540, C - 104, 450, C - 92, 372); ch.closePath();
      g.fillStyle = SKIN; g.fill(ch); g.save(); g.clip(ch); const cg = g.createRadialGradient(C - 60, 380, 10, C - 60, 380, 300); cg.addColorStop(0, "#dbe7fb"); cg.addColorStop(1, SKIND); g.fillStyle = cg; g.fillRect(C - 140, 320, 280, 320);
      g.strokeStyle = "rgba(90,100,160,.55)"; g.lineWidth = 6; g.beginPath(); g.moveTo(C - 96, 450); g.quadraticCurveTo(C - 50, 476, C - 6, 450); g.moveTo(C + 6, 450); g.quadraticCurveTo(C + 50, 476, C + 96, 450); g.moveTo(C, 470); g.lineTo(C, 540); g.stroke(); g.restore();
      g.strokeStyle = SKIND; g.lineWidth = 5; g.stroke(ch);
      seed = 61 + f; for (let k = 0; k < 9; k++) { const x = C - 96 + k * 24, y = 366 + Math.abs(k - 4) * 4; g.beginPath(); g.moveTo(x - 12, y - 4); g.quadraticCurveTo(x - 2, y + 22 + rnd() * 16, x + 4, y + 34 + rnd() * 18); g.quadraticCurveTo(x + 6, y + 16, x + 12, y - 4); g.closePath(); g.fillStyle = YF; g.fill(); }   // fur hanging over the top of the chest
      const fc = new Path2D(); fc.moveTo(C - 92, 220); fc.quadraticCurveTo(C, 190, C + 92, 220); fc.bezierCurveTo(C + 104, 290, C + 80, 340, C, 350); fc.bezierCurveTo(C - 80, 340, C - 104, 290, C - 92, 220); fc.closePath();
      g.fillStyle = SKIN; g.fill(fc); g.save(); g.clip(fc); const fg = g.createRadialGradient(C - 40, 230, 10, C - 40, 230, 180); fg.addColorStop(0, "#e2ecfc"); fg.addColorStop(1, SKIND); g.fillStyle = fg; g.fillRect(C - 110, 180, 220, 180); g.restore();
      g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke(fc);
      for (const s of [-1, 1]) { const ex = C + s * 40, ey = 262, gr = g.createRadialGradient(ex, ey, 0, ex, ey, 40); gr.addColorStop(0, "rgba(150,240,255,.6)"); gr.addColorStop(1, "rgba(150,240,255,0)"); g.fillStyle = gr; g.fillRect(ex - 40, ey - 40, 80, 80);
        g.beginPath(); g.moveTo(ex + s * 26, ey - 8); g.quadraticCurveTo(ex, ey - 6, ex - s * 24, ey + 6); g.quadraticCurveTo(ex, ey + 18, ex + s * 26, ey - 8); g.closePath(); fs(g, "#bff6ff", 5);
        g.save(); g.clip(); circ(g, ex - s * 2, ey + 4, 11); g.fillStyle = "#62d6f5"; g.fill(); circ(g, ex - s * 2, ey + 4, 5); g.fillStyle = "#1f3566"; g.fill(); g.restore(); circ(g, ex - s * 7, ey, 2.5); g.fillStyle = "#fff"; g.fill(); }
      const brow = new Path2D(); brow.moveTo(C - 104, 236); brow.quadraticCurveTo(C - 50, 214, C, 252); brow.quadraticCurveTo(C + 50, 214, C + 104, 236); brow.quadraticCurveTo(C + 96, 200, C + 40, 200); brow.quadraticCurveTo(C, 214, C - 40, 200); brow.quadraticCurveTo(C - 96, 200, C - 104, 236); brow.closePath();
      g.fillStyle = "#5c6aa8"; g.fill(brow); g.strokeStyle = O; g.lineWidth = lw * 0.7; g.stroke(brow);
      g.beginPath(); g.moveTo(C - 80, 212); g.quadraticCurveTo(C - 44, 206, C - 14, 226); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(C - 28, 288); g.quadraticCurveTo(C, 276, C + 28, 288); g.quadraticCurveTo(C + 24, 306, C, 308); g.quadraticCurveTo(C - 24, 306, C - 28, 288); g.closePath(); fs(g, "#3a3458", 5);
      const my = 322, mw = 50, mh = f === 1 ? 26 : 16;
      g.beginPath(); g.moveTo(C - mw, my); g.quadraticCurveTo(C, my - 10, C + mw, my); g.quadraticCurveTo(C + mw * 0.6, my + mh * 1.4, C, my + mh * 1.3); g.quadraticCurveTo(C - mw * 0.6, my + mh * 1.4, C - mw, my); g.closePath(); fs(g, "#3a1e3a", 6);
      for (const s of [-1, 1]) { const x = C + s * 26; g.beginPath(); g.moveTo(x - 8, my - 3); g.quadraticCurveTo(x - 2, my + 14, x + 1, my + 22); g.quadraticCurveTo(x + 5, my + 10, x + 8, my - 3); g.closePath(); fs(g, "#fffdf2", 3.5); }
      const hand = (x, y, ang) => { circ(g, x, y, 44); fs(g, YF, lw); ell(g, x, y + 6, 24, 18); g.fillStyle = SKIN; g.fill(); claws(g, x + Math.cos(ang) * 34, y + Math.sin(ang) * 34, ang, 36, lw); };
      if (f === 0) { hand(L[2], L[3] + 10, -Math.PI / 2); circ(g, 128, 96, 50); g.fillStyle = SNOW; g.fill(); g.save(); circ(g, 128, 96, 50); g.clip(); ell(g, 148, 118, 46, 34); g.fillStyle = SNOWS; g.fill(); g.restore(); circ(g, 128, 96, 50); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
      else hand(L[2], L[3], Math.PI / 2);
      hand(R[2], R[3], Math.PI / 2 - 0.3);
      for (const x of [C - 92, C + 92]) claws(g, x, 862, Math.PI / 2, 30, lw, 0.42, 0.95);
    }, 1.5);
  }
  function yetiArt(f, v) {
    v = v == null ? YETI_V : v; if (v === 3) return yetiApe(f); const V = YV[v];
    return bake(YT.w, YT.h, (g) => {
      const C = 350, lw = 9, sd0 = 3 + v * 11;
      g.lineJoin = "round"; g.lineCap = "round";
      g.translate(YCX, YCY); g.scale(YSC, YSC); g.translate(-YCX, -YCY);
      shadow(g, C, 880, 260, 14);
      const BODY = V.body.concat(V.body.slice(1, -1).reverse().map(([x, y]) => [2 * C - x, y]));
      const headTop = V.body[0][1];
      // THE HORNS (behind the head): ridged, shaded along their length, darker at the base where the fur covers them
      const horn = (s) => {
        g.beginPath();
        if (V.horn === "ram") { g.moveTo(C + s * 50, headTop + 60); g.bezierCurveTo(C + s * 80, headTop - 40, C + s * 200, headTop - 70, C + s * 250, headTop - 10); g.bezierCurveTo(C + s * 290, headTop + 40, C + s * 270, headTop + 110, C + s * 228, headTop + 120);
          g.bezierCurveTo(C + s * 216, headTop + 100, C + s * 236, headTop + 60, C + s * 220, headTop + 30); g.bezierCurveTo(C + s * 196, headTop - 10, C + s * 160, headTop + 10, C + s * 150, headTop + 64); }
        else if (V.horn === "nub") { g.moveTo(C + s * 70, headTop + 50); g.bezierCurveTo(C + s * 90, headTop - 10, C + s * 160, headTop - 40, C + s * 196, headTop - 30); g.bezierCurveTo(C + s * 214, headTop - 24, C + s * 212, headTop - 6, C + s * 196, headTop - 4);
          g.bezierCurveTo(C + s * 170, headTop, C + s * 150, headTop + 20, C + s * 150, headTop + 56); }
        else { g.moveTo(C + s * 60, headTop + 50); g.bezierCurveTo(C + s * 70, headTop - 40, C + s * 150, headTop - 110, C + s * 240, headTop - 120); g.bezierCurveTo(C + s * 200, headTop - 80, C + s * 150, headTop - 20, C + s * 140, headTop + 56); }
        g.closePath();
      };
      for (const s of [-1, 1]) {
        horn(s); fs(g, HORN, lw);
        g.save(); horn(s); g.clip();
        const hg = g.createLinearGradient(C + s * 60, headTop + 50, C + s * 230, headTop - 110); hg.addColorStop(0, HORNB); hg.addColorStop(0.3, HORN); hg.addColorStop(1, "#f6ecd8"); g.fillStyle = hg; g.fillRect(C - 300, headTop - 200, 600, 320);
        g.strokeStyle = HORND; g.lineWidth = 5;
        for (let k = 0; k < 7; k++) { const q = 0.08 + k * 0.13, x = C + s * lerp(70, 220, q), y = lerp(headTop + 40, headTop - 110, q); g.beginPath(); g.moveTo(x - s * 30, y - 24); g.quadraticCurveTo(x - s * 4, y + 4, x + s * 30, y + 26); g.stroke(); }
        g.restore(); horn(s); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      }
      // AN ARM: one shaggy limb from the shoulder, ending in a rounded mitt with a soft pad and three thick claws
      const arm = (sx, sy, ang, ball, sdA) => {
        g.save(); g.translate(sx, sy); g.rotate(ang);
        const ARM = [[-64, -30], [0, -50], [64, -30], [72, 90], [62, 190], [0, 214], [-62, 190], [-72, 90]];
        shaggyPath(g, ARM, V.step * 0.8, V.tuft * 0.7, sdA); fs(g, YF, lw);
        g.save(); shaggyPath(g, ARM, V.step * 0.8, V.tuft * 0.7, sdA); g.clip(); furShade(g, -60, -20, 300, -120, -80, 240, 330); g.restore();
        circ(g, 0, 236, 58); fs(g, YF, lw);   // the mitt
        g.save(); circ(g, 0, 236, 58); g.clip(); furShade(g, -30, 200, 110, -70, 170, 140, 130); g.restore();
        ell(g, 0, 250, 30, 22); g.fillStyle = YSK; g.fill();   // its pad
        claws(g, 0, 282, Math.PI / 2, 44, lw);
        if (ball) { circ(g, 0, 268, 54); g.fillStyle = SNOW; g.fill(); g.save(); circ(g, 0, 268, 54); g.clip(); ell(g, 22, 292, 50, 36); g.fillStyle = SNOWS; g.fill(); g.restore(); circ(g, 0, 268, 54); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
        g.restore();
      };
      if (f === 0) { arm(190, 330, 2.75, true, sd0 + 1); arm(540, 340, -0.42, false, sd0 + 2); }
      else arm(530, 340, -0.5, false, sd0 + 2);
      // THE BODY AND HEAD: one silhouette, shaded on its form
      shaggyPath(g, BODY, V.step, V.tuft, sd0); fs(g, YF, lw);
      g.save(); shaggyPath(g, BODY, V.step, V.tuft, sd0); g.clip();
      furShade(g, C - 170, 230, 700, 0, 0, 700, 900);
      const bl = g.createRadialGradient(C - 30, 610, 10, C - 30, 610, 190); bl.addColorStop(0, "rgba(255,255,255,.95)"); bl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = bl; g.fillRect(C - 240, 400, 420, 420);   // the pale belly
      g.beginPath(); g.moveTo(C, 790); g.quadraticCurveTo(C - 4, 836, C - 16, 880); g.moveTo(C, 790); g.quadraticCurveTo(C + 4, 836, C + 16, 880); g.strokeStyle = YFD; g.lineWidth = 6; g.stroke();   // between the legs
      // fur curls in an even rhythm round the form: across the shoulders, down the chest, round the shaded side
      const curls = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - (r % 2); k++) curls.push([C - 150 + k * 100 + (r % 2) * 50, 480 + r * 80, 18, 0.1]);
      for (let k = 0; k < 6; k++) curls.push([C + 210 + (k % 2) * 30, 420 + k * 60, 16, -0.4]);
      furCurls(g, curls, "rgba(150,160,210,.55)", 5);
      g.restore();
      // the feet's claws: three short heavy ones each
      for (const x of [236, 464]) claws(g, x, 858, Math.PI / 2, 34, lw, 0.42, 0.95);
      if (f === 1) arm(170, 340, -0.62, false, sd0 + 3);   // (just thrown: his arm swung down across in front)
      // THE FACE (drawn at the look's face scale): a dark mask, the scowl, the eyes, the snarl
      g.save(); g.translate(C, V.fy); g.scale(V.face, V.face); g.translate(-C, -300);
      g.beginPath(); g.moveTo(C - 112, 244); g.quadraticCurveTo(C - 60, 252, C, 282); g.quadraticCurveTo(C + 60, 252, C + 112, 244);
      g.bezierCurveTo(C + 150, 300, C + 128, 410, C + 60, 438); g.quadraticCurveTo(C, 458, C - 60, 438); g.bezierCurveTo(C - 128, 410, C - 150, 300, C - 112, 244); g.closePath();
      g.fillStyle = YSK; g.fill(); g.save(); g.clip(); const mg = g.createRadialGradient(C - 50, 300, 10, C - 50, 300, 220); mg.addColorStop(0, "#8f92c8"); mg.addColorStop(1, YSKD); g.fillStyle = mg; g.fillRect(C - 160, 230, 320, 240); g.restore();
      g.strokeStyle = YSKD; g.lineWidth = lw * 0.6; g.stroke();
      for (const s of [-1, 1]) {   // the eyes: under the brow, narrowed, angled in and down at the middle, one ice glow
        const ex = C + s * 52, ey = 294, gr = g.createRadialGradient(ex, ey, 0, ex, ey, 46); gr.addColorStop(0, "rgba(150,240,255,.6)"); gr.addColorStop(1, "rgba(150,240,255,0)"); g.fillStyle = gr; g.fillRect(ex - 46, ey - 46, 92, 92);
        g.beginPath(); g.moveTo(ex + s * 38, ey - 12); g.quadraticCurveTo(ex, ey - 8, ex - s * 34, ey + 10); g.quadraticCurveTo(ex - s * 2, ey + 26, ex + s * 38, ey - 12); g.closePath(); fs(g, "#bff6ff", lw * 0.55);
        g.save(); g.clip(); ell(g, ex - s * 3, ey + 6, 16, 14); g.fillStyle = "#62d6f5"; g.fill(); ell(g, ex - s * 3, ey + 6, 5, 10); g.fillStyle = "#1f3566"; g.fill(); g.restore();
        circ(g, ex - s * 10, ey + 1, 3.5); g.fillStyle = "#ffffff"; g.fill();
      }
      if (!V.fringe) {   // the brow: one heavy shaggy ridge along the scowl
        g.beginPath(); g.moveTo(C - 146, 224);
        for (let k = 1; k <= 6; k++) { const q = k / 6, x = lerp(C - 146, C, q), y = lerp(224, 270, q) + (k % 2 ? 16 : 0); g.quadraticCurveTo(x - 10, y + 6, x, y); }
        for (let k = 1; k <= 6; k++) { const q = k / 6, x = lerp(C, C + 146, q), y = lerp(270, 224, q) + (k % 2 ? 16 : 0); g.quadraticCurveTo(x - 10, y + 6, x, y); }
        g.quadraticCurveTo(C + 120, 196, C + 60, 214); g.quadraticCurveTo(C, 234, C - 60, 214); g.quadraticCurveTo(C - 120, 196, C - 146, 224); g.closePath(); fs(g, "#55528e", lw * 0.7);
        g.beginPath(); g.moveTo(C - 120, 214); g.quadraticCurveTo(C - 60, 206, C - 20, 236); g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 6; g.stroke();
      } else {   // a long fringe of fur hanging over the brow, the eyes glinting under it
        // seven soft locks, the middle ones longest, each a rounded tip curling in; outlined along their tips only
        const FR = new Path2D(), RIM = new Path2D(), n = 7, L0 = C - 168, L1 = C + 168;
        FR.moveTo(L0, 170); FR.lineTo(L0, 236); RIM.moveTo(L0, 236);
        for (let k = 0; k < n; k++) { const x0 = lerp(L0, L1, k / n), x1 = lerp(L0, L1, (k + 1) / n), len = 268 - Math.abs(k - 3) * 9, xm = (x0 + x1) / 2 + (k - 3) * 2;
          for (const P of [FR, RIM]) { P.bezierCurveTo(x0 + 4, len - 6, xm - 18, len + 22, xm, len + 22); P.bezierCurveTo(xm + 18, len + 22, x1 - 4, len - 6, x1, 238 - Math.abs(k - 3) * 2); } }
        FR.lineTo(L1, 170); FR.closePath();
        g.save(); shaggyPath(g, BODY, V.step, V.tuft, sd0); g.clip();   // (inside his own outline: it grows from the head's fur)
        g.fillStyle = YF; g.fill(FR); g.save(); g.clip(FR); furShade(g, C - 170, 230, 700, 0, 0, 700, 900);
        g.strokeStyle = "rgba(150,160,210,.5)"; g.lineWidth = 4; for (let k = 1; k < n; k++) { const x = lerp(L0, L1, k / n); g.beginPath(); g.moveTo(x - 6, 200); g.quadraticCurveTo(x, 232, x + 2, 246); g.stroke(); }
        g.restore(); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke(RIM); g.restore();
      }
      // the snout, a scowl crease, the snarl with its fangs
      g.beginPath(); g.moveTo(C - 36, 336); g.quadraticCurveTo(C, 322, C + 36, 336); g.quadraticCurveTo(C + 32, 362, C, 366); g.quadraticCurveTo(C - 32, 362, C - 36, 336); g.closePath(); fs(g, "#3a3458", lw * 0.6);
      ell(g, C - 12, 334, 8, 4, -0.2); g.fillStyle = "rgba(255,255,255,.4)"; g.fill();
      if (!V.fringe) { g.beginPath(); g.moveTo(C - 10, 286); g.lineTo(C - 4, 308); g.moveTo(C + 10, 286); g.lineTo(C + 4, 308); g.strokeStyle = YSKD; g.lineWidth = 4; g.stroke(); }
      const mo = f === 1 ? 1 : 0.6, my = 392, mw = 70, mh = 34 * mo + 10;
      g.beginPath(); g.moveTo(C - mw, my + 8); g.quadraticCurveTo(C, my - 14, C + mw, my + 8); g.quadraticCurveTo(C + mw * 0.6, my + mh * 1.4, C, my + mh * 1.3); g.quadraticCurveTo(C - mw * 0.6, my + mh * 1.4, C - mw, my + 8); g.closePath(); fs(g, "#3a1e3a", lw * 0.7);
      g.save(); g.clip(); ell(g, C, my + mh * 1.25, mw * 0.5, mh * 0.4); g.fillStyle = "#b8506e"; g.fill(); g.restore();
      const fang = (x, y, l, dir) => { g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x - 3, y + dir * l * 0.6, x + 1, y + dir * l); g.quadraticCurveTo(x + 7, y + dir * l * 0.4, x + 11, y); g.closePath(); fs(g, "#fffdf2", 4); };
      for (const s of [-1, 1]) { fang(C + s * 34, my - 2, 30, 1); fang(C + s * 46, my + mh * 1.22, 16, -1); }
      g.restore();
      // frost on the fur: a few ice crystals caught in it
      seed = 41 + f; for (let k = 0; k < 7; k++) { const x = C - 200 + rnd() * 400, y = 500 + rnd() * 280; g.fillStyle = "rgba(190,240,255,.9)"; g.fillRect(x - 6, y - 1.5, 12, 3); g.fillRect(x - 1.5, y - 6, 3, 12); }
    }, 1.5);
  }
  // a packed snowball: cream, one flat blue-lilac shade crescent at its lower right, packed lumps on its rim (no marks inside)
  function snowball(g, x, y, r, lw, rot) {
    const L = [[-2.5, 0.2], [-1.2, 0.15], [0.3, 0.17], [1.9, 0.13]];
    const shape = () => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); for (const [a, k] of L) { const px = x + Math.cos(a + rot) * r * 0.93, py = y + Math.sin(a + rot) * r * 0.93; g.moveTo(px + r * k, py); g.arc(px, py, r * k, 0, Math.PI * 2); } };
    shape(); g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke();
    shape(); g.fillStyle = "#cfd6f0"; g.fill();
    g.save(); shape(); g.clip(); circ(g, x - r * 0.26, y - r * 0.28, r * 0.94); g.fillStyle = SNOWC; g.fill();
    for (const [a, k] of L) { const px = x + Math.cos(a + rot) * r * 0.93, py = y + Math.sin(a + rot) * r * 0.93; if (Math.hypot(px + r * 0.26 - x, py + r * 0.28 - y) + r * k * 0.5 < r * 0.94) continue; if ((px - x) + (py - y) < -r * 0.4) { circ(g, px, py, r * k); g.fill(); } }
    g.restore();
  }
  function mitten(g, x, y, s, rot, lw) {   // a red knitted mitten with a cream cuff
    g.save(); g.translate(x, y); g.rotate(rot);
    ell(g, -15 * s, 2 * s, 8 * s, 12 * s, -0.5); fs(g, RED, lw);
    rr(g, -14 * s, -22 * s, 30 * s, 40 * s, 14 * s); fs(g, RED, lw);
    g.save(); rr(g, -14 * s, -22 * s, 30 * s, 40 * s, 14 * s); g.clip(); g.fillStyle = REDD; g.fillRect(8 * s, -22 * s, 10 * s, 40 * s); g.restore();
    g.beginPath(); g.moveTo(-14 * s, 4 * s); g.quadraticCurveTo(-8 * s, 2 * s, -6 * s, -6 * s); g.strokeStyle = O; g.lineWidth = lw * 0.8; g.stroke();
    rr(g, -17 * s, 14 * s, 36 * s, 14 * s, 5 * s); fs(g, CREAM, lw);
    g.fillStyle = "#e3d6c2"; for (let k = 0; k < 4; k++) g.fillRect((-11 + k * 8) * s, 17 * s, 3 * s, 8 * s);
    g.restore();
  }
  function ballsArt() {   // the Yeti's snowball pile: a 3-2-1 pyramid in a snow apron, someone's mitten left on top
    return bake(620, 380, (g) => {
      shadow(g, 310, 368, 290, 12);
      const r = 60, dx = 126, dy = 106;
      for (const [x, y, k] of [[310 - dx, 312, 0.4], [310, 312, 2.1], [310 + dx, 312, 3.7], [310 - dx / 2, 312 - dy, 1.2], [310 + dx / 2, 312 - dy, 4.6], [310, 312 - dy * 2, 5.4]]) snowball(g, x, y, r, 6, k);
      mitten(g, 350, 62, 1.6, 0.75, 5);
      snowFoot(g, 310, 376, 292, 24, 6);
    }, 1.25);
  }
  function rollBall() { return bake(240, 240, (g) => snowball(g, 120, 120, 98, 8, 0.6)); }
  const WS = { w: 1400, h: 1200, gear: [930, 600, 110], chim: [[300, 170], [1120, 150]] };
  function workshop() {
    return bake(WS.w, WS.h, (g) => {
      const G = 1170, lw = 11;
      shadow(g, 700, G, 640, 20);
      const body = () => rr(g, 100, 420, 1200, G - 420, 10);
      body(); g.save(); g.clip(); bricks(g, 100, 420, 1200, G - 420, 76, 38, "#b9604a", BRICKD, 5); g.fillStyle = "rgba(60,20,40,.15)"; g.fillRect(1150, 420, 150, G - 420); g.restore(); body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
      for (const [x, y] of WS.chim) { g.save(); rr(g, x - 46, y, 92, 260, 6); g.clip(); bricks(g, x - 46, y, 92, 260, 46, 24, BRICK, BRICKD, x); g.restore(); rr(g, x - 46, y, 92, 260, 6); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); snowCap(g, [[x - 56, y + 4], [x + 56, y + 4]], 22, 6, x); }
      for (let k = 0; k < 3; k++) {   // a sawtooth roof of three bays, snowy, the skylights glowing
        const x0 = 80 + k * 413, p = [[x0, 430], [x0 + 300, 260], [x0 + 300, 430]];
        rr(g, x0 + 300, 270, 113, 160, 6); fs(g, WARM, 8); g.beginPath(); g.moveTo(x0 + 356, 270); g.lineTo(x0 + 356, 430); g.strokeStyle = CREAM; g.lineWidth = 8; g.stroke();
        path(g, p); g.fillStyle = "#5a4a86"; g.fill(); g.save(); path(g, p); g.clip(); shingles(g, x0, 250, x0 + 320, 440, 20, "#463970"); g.restore(); path(g, p); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        snowCap(g, [[x0 - 10, 436], [x0 + 300, 256]], 28, 7, k + 2);
      }
      circ(g, WS.gear[0], WS.gear[1], WS.gear[2] + 40); fs(g, STONEL, 10); circ(g, WS.gear[0], WS.gear[1], WS.gear[2] + 12); g.fillStyle = "#3a2e52"; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = 12; g.stroke();
      for (const x of [200, 1120]) win(g, x, 520, 130, 170, 8, true);
      rr(g, 470, 830, 340, G - 830, 16); fs(g, WARM, lw); ell(g, 640, 1070, 140, 60); g.fillStyle = WARML; g.fill();
      for (const [x, c] of [[560, RED], [690, BLUE]]) present(g, x, 1030, 90, 80, c, GOLD, 6);
      g.beginPath(); g.moveTo(470, G); g.lineTo(470, 830); g.lineTo(810, 830); g.lineTo(810, G); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = GREEN; g.lineWidth = 14; g.stroke();
      rr(g, 380, 730, 520, 74, 24); fs(g, GREEN, 8); words(g, "Toy Workshop", 640, 768, 470, 50, CREAM);
      icicles(g, 100, 1300, 446, 40, 4, 8);
      g.beginPath(); g.moveTo(420, 840); g.quadraticCurveTo(640, 910, 860, 840); g.strokeStyle = GREEN; g.lineWidth = 16; g.stroke();
      for (let k = 0; k < 7; k++) { const q = (k + 0.5) / 7; circ(g, lerp(420, 860, q), 840 + Math.sin(q * Math.PI) * 34 + 8, 9); fs(g, BULBS[k % 5], 3); }
      wreath(g, 1180, 900, 50, 7);
      drift(g, 80, 1320, G + 6, 3, 7);
      present(g, 150, 1080, 110, 80, PINK, CREAM, 6); present(g, 1000, 1070, 120, 90, GOLD, RED, 6);
    }, 1);
  }
  function signBoard(a, b, w, h, col) {
    return bake(w, h, (g) => {
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 10, h * 0.42, 20, h * 0.54, 6); fs(g, WOODD, 5); }
      rr(g, 20, 40, w - 40, h * 0.48, 22); fs(g, col || CREAM, 7);
      snowCap(g, [[14, 44], [w - 14, 44]], 16, 5, w);
      words(g, a, w / 2, 40 + h * 0.2, w - 80, h * 0.15, O); if (b) words(g, b, w / 2, 40 + h * 0.36, w - 90, h * 0.08, "#6a5a8a");
      ell(g, w / 2, h - 10, w * 0.42, 8); fs(g, SNOW, 4);
    }, 1.5);
  }

  // ---------- the far view: twilight, stars, the aurora, the moon, snowy mountains, far hills, the snowy pine line ----------
  let sky = null, now = 0, TR = null, SPR = null, DPRn = 1, GLOWI = null, GLOWC = null, FLAKE = null;
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3), PAD = Math.ceil(h * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#353a82"); gr.addColorStop(0.38, "#6a5fb0"); gr.addColorStop(0.68, "#c98fc4"); gr.addColorStop(0.88, "#ffbfa8"); gr.addColorStop(1, "#ffd8b4");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
      seed = 9; c.fillStyle = "rgba(255,255,240,.85)";   // the stars, thicker up high
      for (let k = 0; k < 140; k++) { const x = rnd() * (W + 40) * DPR, y = Math.pow(rnd(), 1.8) * horizon * 0.62 * DPR, r = (0.6 + rnd() * 1.1) * DPR; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    }, 1);
    const layer = (top, fill, line, extra) => A.bake(w * DPR, (h + PAD) * DPR, (c) => {
      c.scale(DPR, DPR); c.translate(0, PAD); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // far: a range of big snowy mountains in lilac (they wrap, so the tiles join), built like the Rocky Mountain peaks:
    // each a proper mountain with a sunlit face and a shaded face, a ridge line down from the summit, a GENEROUS snow cap
    // reaching far down its slopes in tongues along the gullies, rock ribs poking through the snow, shading on the snow
    const PK = [[0.04, 0.085, 0.86], [0.13, 0.06, 0.62], [0.22, 0.09, 1], [0.33, 0.065, 0.7], [0.43, 0.08, 0.9], [0.53, 0.055, 0.6],
      [0.62, 0.095, 0.96], [0.73, 0.06, 0.66], [0.82, 0.085, 0.84], [0.92, 0.06, 0.64]];
    const pkAt = (x, k) => { const [c, half] = PK[k]; return (mod(x - c * w + w / 2, w) - w / 2) / (half * w); };   // -1..1 across peak k
    const farP = (x) => { let best = 0, bk = 0; for (let k = 0; k < PK.length; k++) { const d = Math.abs(pkAt(x, k)); if (d < 1.15) { const v = PK[k][2] * Math.max(0, 1 - d) * (1 - d * 0.22); if (v > best) { best = v; bk = k; } } } return [best, bk]; };
    const jag = (x) => (Math.abs(Math.sin(x * 0.083)) * 0.5 + Math.abs(Math.sin(x * 0.037 + 1.3)) * 0.5) * h * 0.022;
    const farTop = (x) => h * 0.5 - farP(x)[0] * h * 0.46 + jag(x);
    const snowY = (x) => {   // the snow line: well down every peak, with tongues of snow down the gullies and small teeth
      const [v, k] = farP(x), d = pkAt(x, k), top = h * 0.5 - PK[k][2] * h * 0.46;
      const tongues = Math.max(0, Math.sin(d * 9.5 + k * 1.3)) ** 2 * h * 0.07, teeth = (Math.floor(x / 7) % 2) * h * 0.012;
      return Math.max(farTop(x) + h * 0.03, top + PK[k][2] * h * 0.25 + tongues + teeth + Math.sin(x * 0.05) * h * 0.01);
    };
    const far = layer(farTop, "#8c80bf", "rgba(60,40,110,.6)", (c) => {
      for (let k = 0; k < PK.length; k++) for (const sh of [0, -w, w]) {   // each peak: its sunlit face (left of the summit)
        const cx = PK[k][0] * w + sh, half = PK[k][1] * w, top = h * 0.5 - PK[k][2] * h * 0.46;
        if (cx + half < 0 || cx - half * 1.3 > w) continue;
        c.beginPath(); c.moveTo(cx, top); c.lineTo(cx - half * 0.1, top + (h - top) * 0.35); c.lineTo(cx + half * 0.05, h); c.lineTo(cx - half * 1.2, h); c.closePath(); c.fillStyle = "#a79bd6"; c.fill();
        c.strokeStyle = "rgba(60,40,110,.22)"; c.lineWidth = 2;   // gullies down the rock
        for (let j = -2; j <= 2; j++) { if (!j) continue; c.beginPath(); c.moveTo(cx + j * half * 0.16, top + h * 0.06 * Math.abs(j)); c.lineTo(cx + j * half * 0.42, h); c.stroke(); }
      }
      // the snow: everything above the snow line, white on the sunlit side
      c.beginPath(); c.moveTo(0, -h); for (let x = 0; x <= w; x += 3) c.lineTo(x, snowY(x)); c.lineTo(w, -h); c.closePath(); c.fillStyle = "#f7f5ff"; c.fill();
      c.beginPath(); for (let x = 0; x <= w; x += 3) c.lineTo(x, snowY(x)); c.strokeStyle = "rgba(90,70,150,.45)"; c.lineWidth = 1.6; c.stroke();
      for (let k = 0; k < PK.length; k++) for (const sh of [0, -w, w]) {   // the shaded face: a soft lilac shade over rock and snow right of the summit
        const cx = PK[k][0] * w + sh, half = PK[k][1] * w, top = h * 0.5 - PK[k][2] * h * 0.46;
        if (cx + half * 1.3 < 0 || cx - half > w) continue;
        c.beginPath(); c.moveTo(cx, top); c.lineTo(cx - half * 0.1, top + (h - top) * 0.35); c.lineTo(cx + half * 0.05, h); c.lineTo(cx + half * 1.3, h); c.closePath(); c.fillStyle = "rgba(80,60,150,.2)"; c.fill();
        c.beginPath(); c.moveTo(cx, top); c.lineTo(cx - half * 0.1, top + (h - top) * 0.35); c.lineTo(cx + half * 0.05, h); c.strokeStyle = "rgba(70,50,130,.35)"; c.lineWidth = 1.6; c.stroke();   // the ridge line
        seed = 31 + k; for (let j = 0; j < 4; j++) {   // rock ribs poking through the snow, a shaded side
          const q = 0.25 + rnd() * 0.5, rx = cx + (rnd() - 0.5) * half * 0.9, ry = top + (snowY(rx) - top) * q, rw = half * (0.05 + rnd() * 0.05);
          if (ry > snowY(rx) - 3 || ry < farTop(rx) + 3) continue;
          c.beginPath(); c.moveTo(rx - rw, ry + rw * 1.6); c.lineTo(rx, ry - rw * 0.5); c.lineTo(rx + rw * 0.8, ry + rw * 1.4); c.closePath(); c.fillStyle = "#8c80bf"; c.fill(); c.strokeStyle = "rgba(60,40,110,.4)"; c.lineWidth = 1; c.stroke();
        }
      }
      c.fillStyle = "rgba(255,255,255,.7)";   // sparkle on the snow
      seed = 5; for (let k = 0; k < 40; k++) { const x = rnd() * w, y = farTop(x) + (snowY(x) - farTop(x)) * rnd(); c.fillRect(x - 1, y - 1, 2, 2); }
    });
    // mid: rolling snowy hills, a far village with lit windows and a little church, snowy pines dotted
    const midTop = (x) => h * 0.52 - Math.pow(Math.sin(x / w * TAU * 3 + 1) * 0.5 + 0.5, 1.4) * h * 0.18 - (Math.sin(x / w * TAU * 7) * 0.5 + 0.5) * h * 0.03;
    const mid = layer(midTop, "#dfe2f6", "rgba(90,70,140,.6)", (c) => {
      c.fillStyle = "rgba(150,140,200,.22)"; c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, midTop(x) + h * 0.12); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
    });
    const mc = mid.getContext("2d"); mc.setTransform(DPR, 0, 0, DPR, 0, PAD * DPR); mc.lineJoin = "round";
    seed = 21; let midMin = h;
    for (let x = 20; x < w - 20; x += 14 + rnd() * 24) {
      const y = midTop(x) + h * 0.05, s = h * (0.04 + rnd() * 0.03), r = rnd();
      midMin = Math.min(midMin, y - s * 2.9);
      mc.strokeStyle = "rgba(60,50,100,.7)"; mc.lineWidth = 1;
      if (r < 0.45) { mc.beginPath(); mc.moveTo(x - s * 0.5, y); mc.lineTo(x, y - s * 1.6); mc.lineTo(x + s * 0.5, y); mc.closePath(); mc.fillStyle = "#5f8f86"; mc.fill(); mc.stroke(); mc.beginPath(); mc.moveTo(x - s * 0.2, y - s * 1.0); mc.lineTo(x, y - s * 1.6); mc.lineTo(x + s * 0.2, y - s * 1.0); mc.closePath(); mc.fillStyle = "#fff"; mc.fill(); }
      else if (r < 0.75) { mc.fillStyle = ["#e9a07a", "#c98a6a", "#a88ac8"][(rnd() * 3) | 0]; mc.fillRect(x - s * 0.6, y - s * 0.8, s * 1.2, s * 0.8); mc.strokeRect(x - s * 0.6, y - s * 0.8, s * 1.2, s * 0.8);
        mc.beginPath(); mc.moveTo(x - s * 0.8, y - s * 0.8); mc.lineTo(x, y - s * 1.4); mc.lineTo(x + s * 0.8, y - s * 0.8); mc.closePath(); mc.fillStyle = "#fff"; mc.fill(); mc.stroke();
        mc.fillStyle = "#ffd27a"; mc.fillRect(x - s * 0.3, y - s * 0.55, s * 0.22, s * 0.22); mc.fillRect(x + s * 0.1, y - s * 0.55, s * 0.22, s * 0.22); }
      else if (r < 0.8) { mc.fillStyle = "#c9b8a8"; mc.fillRect(x - s * 0.3, y - s * 2, s * 0.6, s * 2); mc.strokeRect(x - s * 0.3, y - s * 2, s * 0.6, s * 2); mc.beginPath(); mc.moveTo(x - s * 0.4, y - s * 2); mc.lineTo(x, y - s * 2.8); mc.lineTo(x + s * 0.4, y - s * 2); mc.closePath(); mc.fillStyle = "#fff"; mc.fill(); mc.stroke(); mc.fillStyle = "#ffd27a"; mc.beginPath(); mc.arc(x, y - s * 1.5, s * 0.16, 0, TAU); mc.fill(); }
    }
    // near: a scalloped line of snowy pines
    const nearTop = (x) => h * 0.8 + Math.sin(x / w * TAU * 5 + 2) * h * 0.03;
    const near = layer(nearTop, "#eef0fc", "rgba(90,70,140,.7)", null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, PAD * DPR); nc.lineJoin = "round";
    let nearMin = h;
    for (let x = 6; x < w - 6; x += 12 + rnd() * 20) {
      const y = nearTop(x) + 4, s = h * (0.1 + rnd() * 0.1);
      nearMin = Math.min(nearMin, y - s * 1.1);
      for (let k = 2; k >= 0; k--) { const ty = y - s * (1 - k * 0.3), bw = s * (0.22 + k * 0.12);   // the foot tier first, the top laid over nc.beginPath(); nc.moveTo(x, ty - s * 0.05); nc.lineTo(x + bw, ty + s * 0.3); nc.lineTo(x - bw, ty + s * 0.3); nc.closePath(); nc.fillStyle = k % 2 ? "#3d8c74" : "#357f69"; nc.fill(); nc.strokeStyle = "rgba(40,50,80,.8)"; nc.lineWidth = 1.2; nc.stroke();
        nc.beginPath(); nc.moveTo(x - bw * 0.5, ty + s * 0.12); nc.lineTo(x, ty - s * 0.05); nc.lineTo(x + bw * 0.5, ty + s * 0.12); nc.quadraticCurveTo(x, ty + s * 0.2, x - bw * 0.5, ty + s * 0.12); nc.fillStyle = "#fff"; nc.fill(); }
    }
    const hh = Math.round(H * 0.1), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,220,220,0)"); gr.addColorStop(0.45, "rgba(255,226,230,.32)"); gr.addColorStop(1, "rgba(255,226,230,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f) => { let v = 1e9; for (let x = 0; x <= w; x += 3) v = Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {   // keep only the rows with something in them, with a margin over the tops (nothing cut flat)
      y0 = Math.max(-PAD, Math.floor(y0 - 8)); y1 = Math.min(h, Math.ceil(y1));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -(y0 + PAD) * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop), h), crop(mid, Math.min(midMin, span(midTop)), h), crop(near, Math.min(nearMin, span(nearTop)), h)];
    const ms = Math.ceil(H * 0.16 * DPR);
    const moon = A.bake(ms, ms, (c) => {
      const s = ms, r = s * 0.26; c.lineJoin = "round";
      const gr = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, "rgba(255,246,210,.55)"); gr.addColorStop(1, "rgba(255,246,210,0)"); c.fillStyle = gr; c.fillRect(0, 0, s, s);
      c.beginPath(); c.arc(s / 2, s / 2, r, 0, Math.PI * 2); c.arc(s / 2 + r * 0.5, s / 2 - r * 0.25, r * 0.86, 0, Math.PI * 2, true); c.fillStyle = "#fff4c4"; c.fill("evenodd");
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, moon };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  // THE NORTHERN LIGHTS: three soft ribbons of light flowing across the sky (Jaime: no vertical bands). Each ribbon is a
  // long wavy curve, stroked in layers (wide and faint up to narrow and bright, the wide veils lifted so the light fades
  // softly upward from a bright lower hem) and softened, baked once as a seamless strip; in the view the strips drift
  // along, sway up and down and breathe, and a second fainter copy of each slides the other way, so the light ripples
  const AUR = [["90,255,170", "180,255,215"], ["90,200,255", "170,235,255"], ["255,120,210", "255,190,235"]];
  const AURL = [[0.34, 0.045, -0.15], [0.25, 0.06, -0.105], [0.17, 0.08, -0.065], [0.11, 0.1, -0.035], [0.065, 0.14, -0.015], [0.032, 0.22, -0.004], [0.012, 0.42, 0]];
  let AURS = null;
  function bakeAurora(W, horizon) {
    const tw = Math.ceil(W * 1.6), th = horizon * 0.62, S = 0.5;
    AURS = { key: W + "x" + horizon, tw, th, strips: AUR.map(([c, l], r) => A.bake(Math.ceil(tw * S), Math.ceil(th * S), (g) => {
      g.scale(S, S); g.lineCap = "round"; g.lineJoin = "round"; try { g.filter = "blur(2px)"; } catch (e) {}
      const foot = th * 0.62, amp = th * (0.11 + r * 0.02), TAU = Math.PI * 2, path = new Path2D();
      for (let x = -60; x <= tw + 60; x += 12) {   // periodic over the strip, so the tiles join
        const q = x / tw * TAU, y = foot + Math.sin(q * 2 + r * 1.3) * amp + Math.sin(q * 3 - r * 0.7) * amp * 0.45 + Math.sin(q * 7 + r) * amp * 0.1;
        if (x === -60) path.moveTo(x, y); else path.lineTo(x, y);
      }
      const grad = (col) => { const gr = g.createLinearGradient(0, 0, tw, 0); for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, `rgba(${col},${(0.45 + 0.55 * (0.5 + 0.5 * Math.sin(k * TAU / 8 * 3 + r * 1.9))).toFixed(3)})`); return gr; };
      const gc = grad(c), gl = grad(l);
      g.globalCompositeOperation = "lighter";
      AURL.forEach(([w, a, dy], li) => { g.save(); g.translate(0, dy * horizon); g.globalAlpha = Math.min(1, a * [1.7, 1.25, 1.4][r]); g.strokeStyle = li >= AURL.length - 2 ? gl : gc; g.lineWidth = w * horizon; g.stroke(path); g.restore(); });
    }, 1)) };
  }
  function aurora(g, W, horizon, t, skyX) {
    if (!AURS || AURS.key !== W + "x" + horizon) bakeAurora(W, horizon);
    const sp = RMS ? 0.3 : 1, { tw, th, strips } = AURS;
    g.save(); g.globalCompositeOperation = "lighter";
    for (let r = 0; r < 3; r++) {
      const top = horizon * (0.5 - r * 0.12) - th * 0.62 + Math.sin(t * 0.23 * sp + r * 2) * horizon * 0.025, breathe = 1 + 0.06 * Math.sin(t * 0.31 * sp + r);
      for (const [dir, al, sc] of [[1, 1, 1], [-0.6, 0.35, 0.9]]) {
        const off = mod(t * (9 + r * 4) * sp * dir + skyX * 0.03 + r * 300, tw), h = th * breathe * sc, y = top + th * (1 - breathe * sc) * 0.62;
        g.globalAlpha = al * (0.8 + 0.2 * Math.sin(t * 0.5 * sp + r * 1.7 + dir));
        for (let x = -off; x < W; x += tw) g.drawImage(strips[r], x, y, tw, h);
      }
    }
    g.restore();
  }
  // the far Yeti, stomping along the far mountains now and then (behind the near hills, so you see him from the waist up)
  function farYeti(g, W, H, hy, t, off) {
    if (!SPR || !SPR.yeti || !TR) return;
    const R = window.__racer, me = R && R.player && R.player(), i = me ? TR.at(me.z).i : 0, st = TR.stretch;
    if (i >= st.climb - 40 && i < st.home) return;   // he's on the hilltop then (js/track-snow.js puts him there): one Yeti at a time
    const per = 44, q = mod(t + 10, per) / 24; if (q > 1) return;   // (round 2: out a little over half the time, not nearly always)
    const hgt = H * 0.26, wid = hgt * YT.w / YT.h, x = off + lerp(-wid, sky.w + wid, q), stomp = Math.abs(Math.sin(t * 2.6)), y = hy + sky.h * 0.55 - hgt * (0.5 + stomp * 0.04);   // (r3-d2: lower and a little smaller: he wades along BEHIND the nearer hills, not up in the sky)
    for (let k = -1; k <= 1; k++) { const sx = x + k * sky.w; if (sx < -wid || sx > W + wid) continue;
      g.save(); g.translate(sx, y + hgt); g.rotate(Math.sin(t * 2.6) * 0.05); g.drawImage(A.pick(SPR.yeti[Math.floor(t * 1.3) % 4 ? 1 : 0], wid * DPRn), -wid / 2, -hgt, wid, hgt); g.restore();
      snowMound(g, sx, y + hgt * 0.97, wid * 0.62, hgt * 0.13); }   // (r3-d2: he stomps along on a snowdrift, not on air)
    g.globalAlpha = 1;
  }
  // THE YETI ON YETI HILL: as you near the top of the spiral he rises into view over the hill's crest on your right, big
  // and grumpy, looming with his claws up, eyes glowing, now and then pushing a giant snowball; he stays put on the screen (true parallax for
  // something that big and that far), and sinks back behind the hill as you start down the sled run
  const HY = { a: 0, t: 0, ph: null, t0: 0 };
  // (r3-d: Jaime asked "is the Yeti throwing snowballs? ... Oh no, he's just there.") Now he does: every 2.2 s (the first soon after he rises into view) he winds
  // up with a snowball held high, then hurls it; it arcs over and lands with a soft puff on the bank beside the road near
  // the karts (only for show: it never touches anyone). The balls fly in js fx (drawn over everything).
  const THROW = 2.2, RELEASE = 1.2, YBALLS = [], YPUFFS = [];
  function hillYeti(g, W, H, horizon, t, skyX) {
    if (!SPR || !SPR.yeti || !TR) return;
    const R = window.__racer, me = R && R.player && R.player(); if (!me) return;
    const st = TR.stretch, i = TR.at(me.z).i;
    const up = clamp((i - (st.top - 60)) / 40, 0, 1), down = clamp((i - (st.sled + 10)) / 40, 0, 1), want = i >= st.top - 60 && i < st.sled + 50 ? Math.min(up, 1 - down) : 0;
    const dt = clamp(t - HY.t, 0, 0.2); HY.t = t; HY.a += (want - HY.a) * Math.min(1, dt * 4 || 1);
    if (HY.a < 0.01) { HY.ph = null; HY.t0 = t; return; }
    // (r3-d2: grounded: he stands on a snowy knoll that rises with him from behind the horizon, his feet in its drift)
    const q = HY.a * HY.a * (3 - 2 * HY.a), hgt = H * 0.4, wid = hgt * YT.w / YT.h, x = W * 0.68, knoll = hgt * 0.2 * q, base = horizon + H * 0.03 - knoll + (1 - q) * hgt * 0.8;
    const ph = mod(t - HY.t0, THROW), f = ph < RELEASE ? 0 : 1, bob = Math.abs(Math.sin(t * 2.2)) * hgt * 0.02, sq = 1 + Math.sin(t * 4.4) * 0.015;
    const lean = ph < RELEASE ? -0.07 * clamp((ph - 0.6) / (RELEASE - 0.6), 0, 1) : 0.06 * Math.max(0, 1 - (ph - RELEASE) / 0.6);   // rocks back, then lunges
    if (HY.ph != null && HY.ph < RELEASE && ph >= RELEASE && q > 0.6 && YBALLS.length < 3) {   // the throw: the ball leaves his raised paw
      const u = wid / YT.w, hx = x + (-wid / 2 + YT.hand[0] * u) / sq, hy = base + (-hgt - bob + YT.hand[1] * u) * sq;
      YBALLS.push({ x0: hx, y0: hy, x1: W * (0.8 + rand() * 0.12), y1: H * (0.72 + rand() * 0.07), p: 0, dur: 1 + rand() * 0.15, r0: 54 * 0.88 * u, r1: H * 0.05, arc: H * (0.2 + rand() * 0.06) });
    }
    HY.ph = ph;
    g.save(); g.beginPath(); g.rect(-20, -20, W + 40, horizon + 20 + H * 0.015); g.clip();
    // (r3-d2, Jaime: "he kind of fades in and out... we don't want that transparency effect on the Yeti": he is always
    // fully solid; he only rises from behind the hill and sinks back behind it (the clip above is the hill's line))
    g.globalAlpha = Math.min(1, q * 1.4);
    g.drawImage(GLOWC, x - wid * 0.9, base - hgt * 1.05, wid * 1.8, hgt * 1.2);   // a cold blue glow round him (the glow alone may fade)
    g.globalAlpha = 1;
    g.translate(x, base); g.scale(1 / sq, sq); g.rotate(Math.sin(t * 1.1) * 0.03 + lean);
    g.drawImage(A.pick(SPR.yeti[f], wid * DPRn), -wid / 2, -hgt - bob, wid, hgt);
    yetiEyes(g, -wid / 2, -hgt - bob, wid / YT.w, t, 1);
    g.restore(); g.globalAlpha = 1;
    if (knoll > 1) { g.save(); g.beginPath(); g.rect(-20, -20, W + 40, horizon + 20 + H * 0.015); g.clip(); snowMound(g, x, horizon + H * 0.03 + hgt * 0.1 - knoll + hgt * 0.06, wid * 1.05, hgt * 0.16 + knoll * 0.5); g.restore(); }
  }
  function snowMound(g, x, y, rx, ry) {   // a soft snowdrift: a white dome, a blue shade along its foot, an outline over the top
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); g.lineTo(x + rx, y + ry * 0.6); g.lineTo(x - rx, y + ry * 0.6); g.closePath(); g.fillStyle = SNOW; g.fill();
    g.beginPath(); g.ellipse(x + rx * 0.15, y + ry * 0.1, rx * 0.8, ry * 0.4, 0, 0, Math.PI * 2); g.fillStyle = "rgba(170,185,230,.35)"; g.fill();
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); g.strokeStyle = "rgba(122,78,50,.55)"; g.lineWidth = Math.max(1, ry * 0.06); g.stroke();
  }
  // his eyes glow ice-blue: one steady glow, breathing gently (r3-d: no more big flares)
  function yetiEyes(g, x0, y0, u, t, a) {
    const q = 0.5 + 0.5 * Math.sin(t * 1.4), r = 44 * u * (1 + 0.08 * q);
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a * (0.4 + 0.12 * q);
    for (const [ex, ey] of YT.eyes) g.drawImage(GLOWC, x0 + ex * u - r, y0 + ey * u - r, r * 2, r * 2);
    g.restore();
  }
  // THE GIANT HOLIDAY TREE: far off over the rooftops, it slides over and grows as you near the square, then towers on
  // the inside of the loop all the way round (it follows the road's bend, smoothed, so it stays steady), and eases away
  const BTS = { x: null, h: 0, t: 0 };
  function drawBigTree(g, W, H, horizon, t, skyX) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.bigtree) return;
    const st = TR.stretch, N = TR.N, i = TR.at(me.z).i, a0 = st.square, b0 = st.down, inLoop = i >= a0 && i < b0, dA = mod(a0 - i, N);
    let a = inLoop ? 1 : i >= b0 && i < b0 + 50 ? 1 - (i - b0) / 50 : (i < a0 || i >= st.home + 40) ? 1 : 0;
    if (a <= 0.01) { BTS.x = null; return; }
    const farX = mod(W * 0.66 - skyX * 0.05, W * 1.7) - W * 0.35;
    let tx = farX, th = horizon * 1.05;
    const near = inLoop ? 1 : i < a0 ? clamp((320 - dA) / 220, 0, 1) : i >= b0 && i < b0 + 50 ? 1 : 0;
    if (near > 0) {
      const s = TR.segs[(i + (inLoop ? 22 : Math.min(dA + 22, 180))) % N];
      const sx = s.p1.camera.z > 1 ? clamp(s.p1.screen.x, -W * 0.2, W * 1.2) : W * 0.5;
      tx = lerp(farX, clamp(sx + W * 0.16, W * 0.55, W * 0.84), near); th = lerp(horizon * 1.05, horizon * 2.05, near * near);
    }
    const dt = clamp(t - BTS.t, 0, 0.2); BTS.t = t;
    // (bgfix: when the far drift wrapped round, the tree used to sweep right across the view; now it hops while
    // off-screen, and the glide toward the square is speed-limited, like the high castle's)
    if (BTS.x == null || dt === 0 || (near === 0 && Math.abs(tx - BTS.x) > W * 0.9)) { BTS.x = tx; BTS.h = th; }
    else { const lim = W * (near > 0 ? 0.22 : 0.5) * dt; BTS.x += clamp((tx - BTS.x) * Math.min(1, dt * (near > 0 ? 2 : 6)), -lim, lim); BTS.h += (th - BTS.h) * Math.min(1, dt * 3); }
    // (r3-d2, the audit's "ghost tree": it used to fade out as you left the square, half see-through; now it stays solid
    // and sinks away behind the horizon instead)
    const sink = (1 - a) * BTS.h * 1.05, hgt = BTS.h, wid = hgt * BT.w / BT.h, base = horizon + hgt * 0.035 + sink, x0 = BTS.x - wid / 2, y0 = base - hgt, u = wid / BT.w;
    if (x0 > W || x0 + wid < 0) return;
    const cl = sink > 0; if (cl) { g.save(); g.beginPath(); g.rect(-20, -20, W + 40, horizon + 20 + hgt * 0.035); g.clip(); }
    a = 1; g.globalAlpha = a;
    // a warm glow round the whole tree, the star's glow and its slowly turning rays of light
    const sx = x0 + BT.star[0] * u, sy = y0 + BT.star[1] * u, sr = 300 * u * (1 + 0.1 * Math.sin(t * 2.4));
    g.save(); g.globalCompositeOperation = "lighter";
    g.globalAlpha = a * 0.32; g.drawImage(GLOWI, x0 - wid * 0.25, y0 + hgt * 0.1, wid * 1.5, hgt * 0.95);
    g.globalAlpha = a * 0.5; g.translate(sx, sy); g.rotate(RMS ? 0 : t * 0.25);
    for (let k = 0; k < 10; k++) { const L = sr * (k % 2 ? 1.5 : 2.4) * (0.85 + 0.15 * Math.sin(t * 2 + k)); g.rotate(Math.PI / 5); g.fillStyle = "rgba(255,232,150,.55)"; g.beginPath(); g.moveTo(-sr * 0.07, 0); g.lineTo(0, -L); g.lineTo(sr * 0.07, 0); g.closePath(); g.fill(); }
    g.restore(); g.globalAlpha = a;
    g.drawImage(GLOWI, sx - sr, sy - sr, sr * 2, sr * 2);
    g.drawImage(A.pick(SPR.bigtree, wid * DPRn), px(x0, DPRn), px(y0, DPRn), wid, hgt);
    // the lights: waves of colour chasing up the garlands, each lit bulb with its own glow
    if (u > 0.05) { g.save(); g.globalCompositeOperation = "lighter";
      for (let k = 0; k < BT.bulbs.length; k++) { const [bx, by, c] = BT.bulbs[k], q = Math.sin(t * 3 - k * 0.45); if (q < 0.25) continue; const r = 46 * u * (0.7 + 0.5 * q), x = x0 + bx * u, y = y0 + by * u; g.globalAlpha = a * (0.4 + 0.5 * q); g.drawImage(GLOWI, x - r, y - r, r * 2, r * 2); }
      g.restore(); g.globalAlpha = 1;
      for (let k = 0; k < BT.bulbs.length; k++) { const [bx, by, c] = BT.bulbs[k]; if (Math.sin(t * 3 - k * 0.45) < 0.3) continue; g.fillStyle = BULBS[c]; g.beginPath(); g.arc(x0 + bx * u, y0 + by * u, 11 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(x0 + bx * u - 3 * u, y0 + by * u - 3 * u, 4 * u, 0, Math.PI * 2); g.fill(); }
    }
    g.globalAlpha = 1; if (cl) g.restore();
  }
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    for (let k = 0; k < 10; k++) { const tw = Math.sin(t * 2 + k * 2.3); if (tw < 0.4) continue; const x = mod(k * 173 + 40 - skyX * 0.02, W + 40) - 20, y = horizon * (0.06 + (k * 37 % 50) / 100); g.globalAlpha = tw; g.fillStyle = "#fffbe0"; g.fillRect(x - 0.8, y - 3, 1.6, 6); g.fillRect(x - 3, y - 0.8, 6, 1.6); }
    g.globalAlpha = 1;
    aurora(g, W, horizon, t, skyX);
    const mw = sky.moon.width / DPR, mx = mod(W * 0.2 - skyX * 0.04, W * 1.6) - W * 0.3;
    g.drawImage(sky.moon, px(mx, DPR), px(horizon * 0.08, DPR), mw, mw);
    // the layers; climbing Yeti Hill they sink away below you (the near ones most)
    const R = window.__racer, me = R && R.player && R.player(), alt = me && TR ? TR.at(me.z).alt || 0 : 0;
    const hy = horizon - sky.h + 2;
    [0.06, 0.16, 0.34].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), sink = alt * H * [0.05, 0.14, 0.3][li];
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, px(hy + L.y + sink, DPR), sky.w, L.h); }
      if (li === 0) farYeti(g, W, H, hy + sink, t, off);
    });
    g.fillStyle = GROUND[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    drawBigTree(g, W, H, horizon, t, skyX);
    HYT = [t, skyX];   // (r3-d3: the hill Yeti is drawn after the haze (drawHaze), so he's crisp white like the sheet)
  }
  let HYT = null;
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.03, W + 40, sky.hh); if (HYT) { hillYeti(g, W, H, horizon, HYT[0], HYT[1]); HYT = null; } }

  // ---------- the road ----------
  const GROUND = ["#eef1fc", "#e6eafa"], ROAD = ["#cdc6da", "#c5bed4"], KERB = ["#e8513f", "#fffaf3"], PAINT = "#fffaf3",
    LAKE = ["#bfe3f2", "#b6dcee"], IROAD = ["#dcf3fc", "#d3eef9"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function flecks(g, x1, y1, w1, y2, i, W, ice) {   // sparkles and soft blue dips in the snow (a few tiny rects, none far off)
    const dy = y1 - y2; if (dy < 0.7) return;
    for (let k = 0; k < 6; k++) {
      const a = hsh(i * 5 + k), side = a < 0.5 ? -1 : 1, q = hsh(i * 7 + k + 1), off = 1.3 + q * q * 4.5, x = x1 + side * w1 * off;
      if (x < -4 || x > W + 4) continue;
      const rw = Math.max(1, w1 * (k < 2 ? 0.05 : 0.012)), rh = Math.max(1, Math.min(dy * 0.8, rw * 0.35));
      g.fillStyle = k < 2 ? (ice ? "rgba(255,255,255,.7)" : "rgba(170,180,230,.35)") : "rgba(255,255,255,.95)";
      g.fillRect(x - rw / 2, y2 + dy * 0.2, rw, rh);
    }
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  // a thin line along the ground, from u(i) on the near edge to u(i + 1) on the far one, so it curves on over the pieces
  function trail(g, x1, y1, w1, x2, y2, w2, side, ua, ub, hw, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * (ua - hw), y1); g.lineTo(x1 + side * w1 * (ua + hw), y1); g.lineTo(x2 + side * w2 * (ub + hw), y2); g.lineTo(x2 + side * w2 * (ub - hw), y2); g.closePath(); g.fill();
  }
  // the snow by the road: soft drifts (a sunny crest, a blue shadow on the lee side) rolling along both sides, a sled's
  // twin runner tracks curving through, a trail of footprints wandering beside the road, glints twinkling in the snow
  const DRIFTS = [[2.3, 0.5, 0.045, 0, 0.5], [4.6, 1.1, 0.028, 2, 0.9], [8, 1.8, 0.02, 4, 1.4]], DRIFTC = ["rgba(160,168,232,.42)", "rgba(132,140,214,.4)", "#ffffff"], DRIFTO = [0.4, 0.12, -0.1], DRIFTH = [0.4, 0.12, 0.12];
  function snowBits(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, dy = y1 - y2; if (dy < 0.45) return;
    // (each colour is one path for all the drifts both sides: three fills a piece)
    const D = DRIFTS, n = w1 > W * 0.03 ? 3 : dy > 0.8 ? 2 : 1;
    for (let c = 0; c < 3; c++) {
      g.beginPath();
      for (let si = 0; si < 2; si++) for (let d = 0; d < n; d++) {   // (no little arrays each frame: the heat pass, 2026-12-27)
        const sd = si ? 1 : -1, Dd = D[d], b0 = Dd[0], amp = Dd[1], f = Dd[2], ph = Dd[3], wid = Dd[4], ua = b0 + amp * Math.sin(i * f + ph + sd * 1.7), ub = b0 + amp * Math.sin((i + 1) * f + ph + sd * 1.7);
        const o = wid * DRIFTO[c], hw = wid * DRIFTH[c];
        g.moveTo(x1 + sd * w1 * (ua + o - hw), y1); g.lineTo(x1 + sd * w1 * (ua + o + hw), y1); g.lineTo(x2 + sd * w2 * (ub + o + hw), y2); g.lineTo(x2 + sd * w2 * (ub + o - hw), y2); g.closePath();
      }
      g.fillStyle = DRIFTC[c]; g.fill();   // the lee side's soft blue shadow, its deeper edge, the sunny crest
    }
    const sl = mod(i, 130), sd = Math.floor(i / 130) % 2 ? 1 : -1;
    if (sl < 70) {   // a sled's runner tracks
      const u = (j) => 1.55 + 0.9 * (0.5 - 0.5 * Math.cos(mod(j, 130) / 70 * Math.PI * 2)), ua = u(i), ub = u(i + 1);
      for (const o of [0, 0.16]) trail(g, x1, y1, w1, x2, y2, w2, sd, ua + o, ub + o, 0.014, "rgba(130,140,205,.5)");
    }
    if (dy > 1.4 && i % 2 === 0) {   // footprints, left right left, wandering along beside the road
      const fsd = Math.floor(i / 200) % 2 ? -1 : 1, u = 1.42 + 0.22 * Math.sin(i * 0.07) + (i % 4 ? 0.05 : -0.05), x = (x1 + x2) / 2 + fsd * u * (w1 + w2) / 2, cy = (y1 + y2) / 2;
      if (x > -4 && x < W + 4) { ell(g, x, cy, Math.max(0.8, w1 * 0.022), Math.max(0.5, dy * 0.32)); g.fillStyle = "rgba(140,150,215,.45)"; g.fill(); }
    }
    if (dy > 2 && Math.sin(now * 2.6 + i * 1.37) > 0.93) {   // a glint
      const u = 1.4 + hsh(i * 3) * 3, sdd = hsh(i) < 0.5 ? -1 : 1, x = x1 + sdd * w1 * u, y = y1 - dy * 0.5, r = Math.min(9, Math.max(2, w1 * 0.025));
      g.fillStyle = "#ffffff"; g.fillRect(x - r, y - r * 0.12, r * 2, r * 0.24); g.fillRect(x - r * 0.12, y - r, r * 0.24, r * 2);
    }
  }
  // the frozen lake: the sky's glow and the aurora's green shining in the ice far off, long cracks, skaters' looping
  // blade lines, a scatter of frost; the lantern poles' reflections are drawn with the poles
  const SKATE = [[3.0, 1.2, 0.11, 0.5, 0.29], [5.2, 1.6, 0.07, 0.7, 0.19], [7.5, 2.2, 0.05, 1.0, 0.13]];
  function iceBits(g, s, x1, y1, w1, x2, y2, w2, W) {
    const i = s.i, dy = y1 - y2;
    const far = clamp(1 - w1 / (W * 0.45), 0, 1);
    if (far > 0.05) { g.fillStyle = `rgba(255,214,226,${(far * far * 0.55).toFixed(3)})`; g.fillRect(0, y2, W, dy + 0.5); }
    if (far > 0.4 && i % 3 === 0) { g.fillStyle = `rgba(140,255,200,${((far - 0.4) * 0.3).toFixed(3)})`; g.fillRect(0, y2, W, dy + 0.5); }
    if (dy < 0.4) return;
    // clear dark ice in great soft patches (where the snow's blown off), and a sheen of white frost between
    g.beginPath();
    for (const sd of [-1, 1]) for (const [b0, amp, f, wid] of [[2.6, 0.8, 0.05, 0.9], [6.2, 1.6, 0.031, 1.8]]) {
      const ua = b0 + amp * Math.sin(i * f + sd * 2.1), ub = b0 + amp * Math.sin((i + 1) * f + sd * 2.1), hw = wid * (0.6 + 0.4 * Math.sin(i * 0.09 + sd + b0));
      g.moveTo(x1 + sd * w1 * (ua - hw), y1); g.lineTo(x1 + sd * w1 * (ua + hw), y1); g.lineTo(x2 + sd * w2 * (ub + hw), y2); g.lineTo(x2 + sd * w2 * (ub - hw), y2); g.closePath();
    }
    g.fillStyle = "rgba(78,150,212,.36)"; g.fill();
    for (const sd of [-1, 1]) {
      // skate lines: loops and figure-eights out on the ice
      g.beginPath();
      for (const [b0, a1, f1, a2, f2] of SKATE) {
        const u = (j) => b0 + a1 * Math.sin(j * f1 + sd) + a2 * Math.sin(j * f2 + sd * 2), ua = u(i), ub = u(i + 1);
        g.moveTo(x1 + sd * w1 * (ua - 0.012), y1); g.lineTo(x1 + sd * w1 * (ua + 0.012), y1); g.lineTo(x2 + sd * w2 * (ub + 0.012), y2); g.lineTo(x2 + sd * w2 * (ub - 0.012), y2); g.closePath();
      }
      g.fillStyle = "rgba(255,255,255,.92)"; g.fill();
      // a long crack, zigzagging, with a little branch now and then
      const c = mod(i + (sd > 0 ? 17 : 0), 34);
      if (c < 14) { const u = (j) => 1.6 + mod(j + (sd > 0 ? 17 : 0), 34) * 0.12 + (j % 2 ? 0.06 : -0.06) + (sd > 0 ? 0.8 : 0); trail(g, x1, y1, w1, x2, y2, w2, sd, u(i), u(i + 1), 0.012, "rgba(90,150,205,.8)");
        if (c % 5 === 2) trail(g, x1, y1, w1, x2, y2, w2, sd, u(i), u(i) + 0.3, 0.008, "rgba(120,175,215,.6)"); }
    }
    if (mod(i, 11) === 5) for (const sd of [-1, 1]) band(g, x1, y1, w1, x2, y2, w2, sd, 1.3 + hsh(i) * 2, 1.9 + hsh(i) * 2, "rgba(255,255,255,.35)");   // frost
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i; W0 = W;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014), k5 = Math.floor(i / 5) % 2;
    if (s.ice > 0.5) {   // the frozen lake: shining ice all round, the ice road between low snowbanks, skate scratches
      g.fillStyle = LAKE[k5]; g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 6) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 4), 2.3 + mod(i * 0.41, 4), "rgba(255,255,255,.65)");
      if (mod(i, 9) === 4) pair(g, x1, y1, w1, x2, y2, w2, 4.4 + mod(i * 0.7, 3), 4.5 + mod(i * 0.7, 3), "rgba(120,170,210,.4)");
      iceBits(g, s, x1, y1, w1, x2, y2, w2, W);
      flecks(g, x1, y1, w1, y2, i, W, true);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.16, "#ffffff");
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.16, SNOWS);
      pair(g, x1, y1, w1, x2, y2, w2, 1.16, 1.16 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, IROAD[Math.floor(i / 3) % 2]);
      if (mod(i, 4) === 1) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + hsh(i) * 0.5, 0.22 + hsh(i) * 0.5, "rgba(140,190,225,.55)");
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(110,160,210,.5)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    g.fillStyle = GROUND[k5]; g.fillRect(0, y2, W, y1 - y2);
    snowBits(g, s, x1, y1, w1, x2, y2, w2, W);
    flecks(g, x1, y1, w1, y2, i, W, false);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.22, "#ffffff");
    pair(g, x1, y1, w1, x2, y2, w2, 1.18, 1.22, SNOWS);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    if (s.cobble) { cobbleRoad(g, s, x1, y1, w1, x2, y2, w2, o); return; }
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (mod(i, 7) === 2) pair(g, x1, y1, w1, x2, y2, w2, 0.94 - hsh(i) * 0.04, 0.99, "rgba(255,255,255,.7)");   // a little snow drifted in at the edge
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // THE FROSTY COBBLES of the market square: rows of cold slate-blue setts in a running bond, snow packed in every joint,
  // a lit top edge and now and then an icy sheen or a cap of snow on a sett, soft drifts banked up at the kerbs.
  // (r3-d: Jaime: "too much moss now ... more of like frost or snow stuff instead of moss". No moss at all now.)
  const SETT = ["#a9b4cf", "#9eaac8", "#b4bfd8", "#97a3c2", "#a5b0cc"], JOINT = "#eaf0fc";
  function cobbleRoad(g, s, x1, y1, w1, x2, y2, w2, o) {
    const i = s.i, dy = y1 - y2;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, JOINT);
    if (dy < 2.2) { poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, i % 2 ? "#bcc6dc" : "#c4cde1"); pair(g, x1, y1, w1, x2, y2, w2, 0.92, 1, "rgba(255,255,255,.8)"); pads(g, s, x1, y1, w1, x2, y2, w2); return; }
    const rows = dy > 16 ? 3 : dy > 7 ? 2 : 1, n = 9, P = (pc, u) => [lerp(x1, x2, pc) + u * lerp(w1, w2, pc), lerp(y1, y2, pc)];
    const paths = SETT.map(() => new Path2D()), tops = new Path2D(), sheen = new Path2D(), snow = new Path2D();
    const quad = (pt, pa, pb, ua, ub) => { const a = P(pa, ua), b = P(pa, ub), c = P(pb, ub), d = P(pb, ua); pt.moveTo(a[0], a[1]); pt.lineTo(b[0], b[1]); pt.lineTo(c[0], c[1]); pt.lineTo(d[0], d[1]); pt.closePath(); };
    for (let r = 0; r < rows; r++) {
      const pa = r / rows, pb = (r + 1) / rows, gp = (pb - pa) * 0.12, off = ((i * rows + r) % 2) * 0.5, gu = 0.022;
      for (let k = -1; k < n; k++) {
        let ua = -1 + (k + off) * 2 / n, ub = ua + 2 / n; ua = Math.max(-1, ua) + gu * 0.5; ub = Math.min(1, ub) - gu * 0.5; if (ub <= ua) continue;
        const hv = hsh(i * 31 + r * 7 + k);
        quad(paths[(hv * SETT.length) | 0], pa + gp * 0.5, pb - gp * 0.5, ua, ub);
        if (dy > 5) quad(tops, pb - gp * 0.5 - (pb - pa) * 0.22, pb - gp * 0.5, ua + gu * 0.3, ub - gu * 0.3);
        if (dy > 4 && hv > 0.72) quad(sheen, pa + gp, pa + (pb - pa) * 0.45, ua + (ub - ua) * 0.15, ua + (ub - ua) * 0.7);   // an icy sheen
        if (dy > 4 && hv > 0.36 && hv < 0.5) quad(snow, pa + gp * 0.5, pa + (pb - pa) * 0.4, ua, ua + (ub - ua) * 0.55);   // a cap of snow on the sett
      }
    }
    paths.forEach((pt, k) => { g.fillStyle = SETT[k]; g.fill(pt); });
    g.fillStyle = "rgba(255,255,255,.4)"; g.fill(tops);
    g.fillStyle = "rgba(205,242,255,.75)"; g.fill(sheen);
    g.fillStyle = "rgba(255,255,255,.9)"; g.fill(snow);
    // soft drifts banked up at both kerbs, deeper every few pieces
    pair(g, x1, y1, w1, x2, y2, w2, 0.95 - hsh(i * 3) * 0.02, 1, "rgba(255,255,255,.92)");
    if (mod(i, 5) === 2) pair(g, x1, y1, w1, x2, y2, w2, 0.86 - hsh(i) * 0.04, 0.96, "rgba(250,252,255,.85)");
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  const PADC = [GOLD, "#7fe0f0", GOLD, PINK];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#5a4a9a");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  const nearFade = (ww, W, a0, a1) => clamp((W * a1 - ww) / (W * (a1 - a0)), 0, 1);   // big near pieces ease out before they're huge
  function bulbsOn(g, list, x0, top, u, t, ph) {   // eave bulbs twinkling on a near house
    for (let k = 0; k < list.length; k++) { const [bx, by, c] = list[k]; if (Math.sin(t * 3.2 + k * 1.9 + ph) < 0.1) continue; const r = 24 * u, y = top + (by + 6) * u; g.drawImage(GLOWI, x0 + bx * u - r, y - r, r * 2, r * 2); g.fillStyle = BULBS[c]; g.beginPath(); g.arc(x0 + bx * u, y, 7 * u, 0, Math.PI * 2); g.fill(); }
  }
  const HOUSE = { gh0: 1, gh1: 1, gh2: 1, gh3: 1, cot0: 1, cot1: 1 };
  const WWL = 4700;
  let W0 = 800;
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { rail: { kinds: ["rail"], W: 1250, h: 356, pw: 83, post: WOODD, cap: "round", capC: "#ffffff", every: 3, gap: 20, rails: [[233, 60, WOOD, 0], [95, 60, WOOD, 0]] } };
  // (r3-d2 review: the panel art laid along the road stretched the pines painted on it flat; the ice cliff is now DRAWN
  // along the road: tall ice facets catching the light by turns, cracks, a snow cap over a ragged crest, icicles)
  const ih = (n) => { const x = Math.sin(n * 71.3 + 2.9) * 43758.5453; return x - Math.floor(x); };
  const ICEF = ["#cfeefa", "#b4e0f3", "#e2f6fd", "#a6d6ee", "#c4e8f7"];
  const HILLW = { kinds: ["hill0", "hill1", "hill2", "hill3"], W: 2400, h: 1500, d: 300, gap: 8, every: 0, inset: 1000, face: ICE, top: SNOW,
    hf: (sp) => 0.82 + 0.3 * ih(sp._seg) + 0.12 * Math.sin(sp._seg * 0.17),
    crown(g, st, sp, P, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // the snow cap on the crest
      const c1 = Math.min(h1, 260 * u1), c2 = Math.min(h2, 260 * u2);
      g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.lineTo(x2, y2 - h2 + c2 * (0.7 + 0.5 * ih(sp._seg + 1))); g.lineTo(x1, y1 - h1 + c1 * (0.7 + 0.5 * ih(sp._seg))); g.closePath(); g.fillStyle = SNOW; g.fill();
      g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    },
    // (tune-up: the same drawing with nothing new made per stretch but the gradient: the tone's colour strings kept by
    // value, the strata bands' wobble and the facets' corners worked out with plain functions and numbers, no little
    // arrays or closures each frame: the snow's garbage)
    tex(g, st, sp, P, u1, u2, h1, face, dark, h2) {
      const n = sp._seg, e = st._e || 0, H = st.h * 1.5, f1 = st.hf(sp), f2 = st.hf(sp._nx || sp), lw = Math.max(0.8, 4 * u1);
      // the ice's tone drifts smoothly along the road (big soft facets in light and shade, never stripes): a gradient
      // across each piece from its tone at one end to the next's
      const tone = iceTone, mix = iceMix;
      const a = P(-e, 0), b = P(1 + e, 0), tA = P(-e, H), tB = P(1 + e, H), gr = g.createLinearGradient(a[0], 0, b[0] + 0.01, 0);
      gr.addColorStop(0, mix(tone(n - e))); gr.addColorStop(1, mix(tone(n + 1 + e)));
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(tB[0], tB[1]); g.lineTo(tA[0], tA[1]); g.closePath(); g.fillStyle = gr; g.fill();
      const sl = 0.5, mA = P(0.55, 0), mB = P(0.2, H);
      // (r3-d3) strata: soft bands running ALONG the cliff (they read well even edge-on), their heights drifting
      // smoothly from piece to piece so they join; pale frost, lavender shade, a teal vein
      for (let b = 0; b < ICE_SB.length; b++) { const B = ICE_SB[b], hb = B[0], th = B[1], col = B[2];
        const hA = sbY(hb, n - e), hB = sbY(hb, n + 1 + e), pa = P(-e, hA), pb = P(1 + e, hB), pc = P(1 + e, hB + sbT(hb, th, n + 1 + e)), pd = P(-e, hA + sbT(hb, th, n - e));
        g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pb[0], pb[1]); g.lineTo(pc[0], pc[1]); g.lineTo(pd[0], pd[1]); g.closePath(); g.fillStyle = col; g.fill(); }
      const fp = (ta, ha, tb, hb, tc, hc, td, hd, col, ol) => { g.beginPath(); let p = P(ta, ha); g.moveTo(p[0], p[1]); p = P(tb, hb); g.lineTo(p[0], p[1]); p = P(tc, hc); g.lineTo(p[0], p[1]); p = P(td, hd); g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = col; g.fill(); if (ol) { g.strokeStyle = ol; g.lineWidth = lw * 0.7; g.stroke(); } };
      if (h1 > 30) {
        // (r3-d3) facets: slanted ice planes inside the piece (never a whole-piece band), some lit pale, some shaded
        // lavender or deep teal, so the face isn't one flat blue
        const FC = ICE_FC;
        for (let k = 0; k < 3; k++) { const t0 = 0.05 + 0.6 * ih(n * 3 + k), w = 0.18 + 0.2 * ih(n * 5 + k), hb = 120 + ih(n * 13 + k) * 700, ht = hb + 300 + ih(n * 17 + k) * 500, sk = (ih(n + k * 7) - 0.5) * 0.3;
          fp(t0, hb, t0 + w, hb + 120, t0 + w + sk, ht, t0 + w * 0.4 + sk, ht + 200, FC[(n + k) % 4], "rgba(70,110,160,.35)"); }
        // snow ledges: little white shelves where snow caught on the face
        for (let k = 0; k < 2; k++) { if (ih(n * 19 + k) > 0.6) continue; const t0 = 0.1 + 0.55 * ih(n * 23 + k), w = 0.2 + 0.15 * ih(n * 29 + k), h0 = 350 + ih(n * 31 + k) * 700;
          fp(t0, h0, t0 + w, h0 + 30, t0 + w * 0.8, h0 + 110, t0 + w * 0.2, h0 + 120, SNOW, "rgba(90,110,150,.5)"); }
        // a second, branching crack
        if (ih(n * 37) < 0.3) { const t = 0.15 + 0.6 * ih(n * 41), h0 = 200 + ih(n * 43) * 500, p = P(t, h0), q = P(t - 0.06, h0 + 300), r = P(t + 0.03, h0 + 560), s2 = P(t + 0.1, h0 + 380);
          g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.moveTo(q[0], q[1]); g.lineTo(s2[0], s2[1]); g.strokeStyle = ICED; g.lineWidth = lw * 0.9; g.stroke(); }
        if (n % 4 === 1) { g.beginPath(); g.moveTo(mA[0], mA[1]); g.lineTo(mB[0], mB[1]); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = lw * 1.4; g.stroke(); }   // a lit facet edge now and then
        if (ih(n * 7) < 0.35) { const t = 0.2 + 0.6 * ih(n * 5), h0 = 500 + ih(n * 9) * 600, p = P(t, h0), q = P(t + 0.1, h0 - 260), r = P(t + 0.02, h0 - 520);   // a crack
          g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.strokeStyle = ICED; g.lineWidth = lw; g.stroke(); }
        // icicles under the snow cap
        for (let k = 0; k < 4; k++) { const t = (k + 0.3 + 0.4 * ih(n * 47 + k)) / 4, hc = st.h * lerp(f1, f2, t) - 230, len = 120 + 260 * ih(n * 11 + k), p = P(t - 0.06, hc), q = P(t + 0.06, hc), r = P(t, hc - len);
          g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.fillStyle = ICEL; g.fill(); }
      }
      { const p = P(-e, 0), q = P(1 + e, 0), r = P(1 + e, 140), s2 = P(-e, 140); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.lineTo(s2[0], s2[1]); g.closePath(); g.fillStyle = SNOW; g.fill(); }   // a snowdrift along its foot
    } };
  // the ice wall's helpers (tune-up: module-level, made once; see its tex)
  const ICE_SB = [[220, 130, "rgba(150,140,210,.34)"], [560, 90, "rgba(255,255,255,.55)"], [860, 120, "rgba(70,150,190,.26)"], [1110, 80, "rgba(255,255,255,.45)"]];
  const ICE_FC = ["rgba(255,255,255,.6)", "rgba(140,128,210,.42)", "rgba(60,140,190,.34)", "rgba(255,255,255,.45)"];
  const sbY = (hb, x) => hb + 120 * Math.sin(x * 0.37 + hb) + 60 * Math.sin(x * 0.91 + hb * 0.01);
  const sbT = (hb, th, x) => th * (0.7 + 0.5 * (0.5 + 0.5 * Math.sin(x * 0.53 + hb)));
  const iceTone = (x) => 0.5 + 0.3 * Math.sin(x * 0.29) + 0.2 * Math.sin(x * 0.71 + 1.3);
  const ICE_MIX = new Map();
  function iceMix(v) {   // the same "rgb(r,g,b)" as before (from 160,196,230 to 222,242,250), each one made once
    const r = Math.round(lerp(160, 222, v)), gg = Math.round(lerp(196, 242, v)), b = Math.round(lerp(230, 250, v)), key = (r << 16) | (gg << 8) | b;
    let c = ICE_MIX.get(key); if (c === undefined) { c = "rgb(" + r + "," + gg + "," + b + ")"; if (ICE_MIX.size < 4096) ICE_MIX.set(key, c); }
    return c;
  }
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind, W = g.canvas.width / DPR;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    DPRn = DPR;
    if (HOUSE[k]) {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / HS.w, top = sy - ww, x0 = sx - ww / 2, hb = HB[k];
      if (x0 > W || x0 + ww < 0) return true;
      g.globalAlpha = a;
      if (hb && top < clip && ww > 10) KIT().smoke(g, x0 + hb.chim[0] * u, top + hb.chim[1] * u, 40 * u, t, sp.ph || 0);
      draw(SP[k], sx, sy, ww, clip);
      if (hb && ww > 50 && top < clip) { const cl = KIT().clipTo(g, clip); bulbsOn(g, hb.bulbs, x0, top, u, t, sp.ph || 0); if (cl) g.restore(); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "lights") {   // string lights and paper lanterns across the road: the posts baked, the cable and bulbs live
      const a = KIT().fade(sp) * nearFade(ww, W, 2.6, 3.6); if (a <= 0.01) return true;
      const u = ww / WWL, rh = 1300 * u, lx = sx - 1.75 * rh, rx = sx + 1.75 * rh, ty = sy - 2500 * u, sag = 420 * u;
      if (sy - 2700 * u > clip) return true;
      g.globalAlpha = a;
      const pw = 560 * u; draw(SP.lpost, lx, sy, pw, clip); draw(SP.lpost, rx, sy, pw, clip);
      const cl = KIT().clipTo(g, clip);
      g.beginPath(); g.moveTo(lx, ty); g.quadraticCurveTo(sx, ty + sag * 2, rx, ty); g.strokeStyle = "#4f4466"; g.lineWidth = clamp(10 * u, 0.8, 3); g.stroke();
      const n = 14, br = clamp(30 * u, 1, 6);
      for (let j = 1; j < n; j++) {
        const q = j / n, x = lerp(lx, rx, q), y = (1 - q) * (1 - q) * ty + 2 * q * (1 - q) * (ty + sag * 2) + q * q * ty;
        if (j % 4 === 2 && ww > 40) {   // a paper lantern hanging, swaying
          const ls = clamp(110 * u, 3, 40), sw = Math.sin(t * 1.6 + j + (sp.ph || 0)) * 0.12;
          g.save(); g.translate(x, y); g.rotate(sw); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, ls * 0.6); g.strokeStyle = "#4f4466"; g.lineWidth = clamp(6 * u, 0.6, 2); g.stroke();
          g.drawImage(A.pick(SP.plant[j % 3], ls * 2.2 * DPR), -ls * 1.1, ls * 0.4, ls * 2.2, ls * 2.4); g.restore();
          continue;
        }
        const on = Math.sin(t * 3 + j * 1.3 + (sp.ph || 0)) > -0.2, c = BULBS[(j + Math.floor(t * 1.2)) % 5];
        if (on && br > 1.5) { g.globalAlpha = a * 0.7; g.drawImage(GLOWI, x - br * 3, y - br * 2, br * 6, br * 6); g.globalAlpha = a; }
        g.fillStyle = on ? c : "#8a7f9a"; g.beginPath(); g.arc(x, y + br, br, 0, Math.PI * 2); g.fill();
      }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "clockgate") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / CG.w, top = sy - ww * CG.h / CG.w, x0 = sx - ww / 2;
      g.globalAlpha = a;
      if (top + 1000 * u < clip) for (const [cx, cy] of CG.chim) KIT().smoke(g, x0 + cx * u, top + cy * u, 60 * u, t, cx * 0.01);
      draw(SP.clockgate, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      CG.gears.forEach(([gx, gy, r, dir], n) => { const R = r * u; if (R < 1) return; g.save(); g.translate(x0 + gx * u, top + gy * u); g.rotate((dir ? -1 : 1) * t * (n < 2 ? 0.5 : 0.9)); g.drawImage(A.pick(SP.gear[n % 2], R * 2.2 * DPR), -R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore(); });
      KIT().clock(g, SP.sclk, x0 + CG.clock[0] * u, top + CG.clock[1] * u, CG.clock[2] * u);
      const sr = 200 * u * (1 + 0.12 * Math.sin(t * 2)); g.globalAlpha = a * 0.8; g.drawImage(GLOWI, x0 + CG.vane[0] * u - sr, top + CG.vane[1] * u - sr, sr * 2, sr * 2);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "iarch") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / IA.w, top = sy - ww * IA.h / IA.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.iarch, sx, sy, ww, clip);
      if (ww > 60) { const cl = KIT().clipTo(g, clip); g.fillStyle = "#ffffff"; for (let j = 0; j < IA.sparks.length; j += 2) { const q = Math.sin(t * 2.6 + j * 2.1); if (q < 0.6) continue; const [xx, yy] = IA.sparks[j], r = (q - 0.6) * 60 * u + 6 * u; g.globalAlpha = a * (q - 0.5) * 2; A.star(g, x0 + xx * u, top + yy * u, r * 1.6, r * 0.4); g.fill(); } if (cl) g.restore(); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "viaduct") {   // the viaduct, and the steam train puffing across it now and then
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / VD.w, top = sy - ww * VD.h / VD.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.viaduct, sx, sy, ww, clip);
      const q = mod(t + 4, 12) / 7;
      if (q < 1 && top + VD.deck * u < clip && ww > 20) {
        const eng = SP.xeng || SP.vstand, cars = SP.xcar || [SP.vstand, SP.vstand], eh = 150 * u, ew = eh * 480 / 330, cw = eh * 380 / 330;
        const lead = x0 + lerp(VD.x0 - 30, VD.x1 + 30 + ew + cw * 2 + 40, q) * u, dy = top + (VD.deck - 34) * u;
        const cl = KIT().clipTo(g, clip);
        g.save(); g.beginPath(); g.rect(x0 + (VD.x0 - 20) * u, top, (VD.x1 - VD.x0 + 40) * u, (VD.deck + 10) * u); g.clip();
        let x = lead;
        for (const [m, w] of [[eng, ew], [cars[0], cw], [cars[1], cw]]) { g.drawImage(A.pick(m, w * DPR), x - w, dy - eh, w, eh); x -= w + 4 * u; }
        g.restore();
        if (lead > x0 + 200 * u && lead < x0 + 1800 * u) KIT().smoke(g, lead - ew * 0.75, dy - eh * 0.95, 50 * u, t * 2.2, 0);
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "workshop") {
      const a = KIT().fade(sp); if (a <= 0) return true;
      const u = ww / WS.w, top = sy - ww * WS.h / WS.w, x0 = sx - ww / 2;
      g.globalAlpha = a;
      if (top < clip) for (const [cx, cy] of WS.chim) KIT().smoke(g, x0 + cx * u, top + cy * u, 60 * u, t, cx * 0.01);
      draw(SP.workshop, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip), R = WS.gear[2] * u;
      if (R > 1) { g.save(); g.translate(x0 + WS.gear[0] * u, top + WS.gear[1] * u); g.rotate(t * 0.6); g.drawImage(A.pick(SP.gear[0], R * 2.2 * DPR), -R * 1.1, -R * 1.1, R * 2.2, R * 2.2); g.restore(); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "yeti") {   // the grumpy Yeti on the hilltop: bobbing, waving, now and then a push (big: he eases away as you pass)
      const a = KIT().fade(sp) * nearFade(ww, W0, 0.75, 1.15); if (a <= 0) return true;
      const h = ww * YT.h / YT.w; if (sy - h > clip) return true;
      const f = Math.floor(t * 0.8) % 3 === 2 ? 1 : 0, bob = Math.abs(Math.sin(t * 2.2)) * h * 0.02, sq = 1 + Math.sin(t * 4.4) * 0.015;
      // (r3-d2: never see-through: where he used to fade he now sinks down into the snow drift at his feet, solid)
      const cl = KIT().clipTo(g, Math.min(clip, sy + 1)), sink = (1 - a) * h;
      g.save(); g.translate(sx, sy + sink); g.scale(1 / sq, sq); g.rotate(Math.sin(t * 1.1) * 0.03); g.drawImage(A.pick(SP.yeti[f], ww * DPR), -ww / 2, -h - bob, ww, h); yetiEyes(g, -ww / 2, -h - bob, ww / YT.w, t, 1); g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "carolers") {   // carolers: tiny generic specks in coats and bobble hats, song books open, swaying; notes drifting up
      if (ww < 3) return true;
      const u = ww / 1000, cl = KIT().clipTo(g, clip), cols = [RED, TEAL, PLUM, GREEN, BLUE];
      ell(g, sx, sy - 6 * u, 470 * u, 40 * u); g.fillStyle = "rgba(120,130,200,.22)"; g.fill();
      for (let j = 0; j < 5; j++) {
        const x = sx + (j - 2) * 190 * u, sw = Math.sin(t * 2.2 + j * 0.9 + (sp.ph || 0)) * 0.08, s2 = 70 * u * (j % 2 ? 0.92 : 1), y = sy - 10 * u;
        g.save(); g.translate(x, y); g.rotate(sw);
        rr(g, -s2 * 0.5, -s2 * 2.3, s2, s2 * 2.2, s2 * 0.35); g.fillStyle = cols[(j + (sp.ph | 0)) % 5]; g.fill(); if (s2 > 3) { g.strokeStyle = O; g.lineWidth = Math.max(0.6, s2 * 0.08); g.stroke(); }
        circ(g, 0, -s2 * 2.75, s2 * 0.45); g.fillStyle = "#ffe3c4"; g.fill(); if (s2 > 3) g.stroke();
        g.fillStyle = [CREAM, GOLD, PINK, CREAM, GOLD][j]; g.beginPath(); g.arc(0, -s2 * 2.95, s2 * 0.42, Math.PI, 0); g.fill(); circ(g, 0, -s2 * 3.42, s2 * 0.13); g.fill();
        rr(g, -s2 * 0.38, -s2 * 1.85, s2 * 0.76, s2 * 0.42, s2 * 0.06); g.fillStyle = j % 2 ? RED : GREEND; g.fill();
        g.fillStyle = [GOLD, CREAM, RED, GOLD, CREAM][j]; g.fillRect(-s2 * 0.55, -s2 * 2.2, s2 * 1.1, s2 * 0.18);
        g.restore();
      }
      for (let j = 0; j < 3; j++) {   // little notes floating up
        const q = mod(t * 0.35 + j / 3 + (sp.ph || 0) * 0.1, 1), x = sx + (j - 1) * 260 * u + Math.sin(q * 6 + j) * 40 * u, y = sy - 300 * u - q * 360 * u, r = 22 * u;
        if (r < 1) break; g.globalAlpha = Math.sin(q * Math.PI);
        g.fillStyle = "#6a4a8a"; ell(g, x, y, r, r * 0.75, -0.4); g.fill(); g.fillRect(x + r * 0.7, y - r * 3, Math.max(1, r * 0.22), r * 3);
        g.beginPath(); g.moveTo(x + r * 0.9, y - r * 3); g.quadraticCurveTo(x + r * 2, y - r * 2.4, x + r * 1.6, y - r * 1.6); g.strokeStyle = "#6a4a8a"; g.lineWidth = Math.max(1, r * 0.22); g.stroke();
      }
      g.globalAlpha = 1; if (cl) g.restore();
      return true;
    }
    if (k === "skaters") {   // skaters out on the ice: tiny generic specks gliding round in loops, scarves fluttering
      if (ww < 2) return true;
      const u = ww / 1000, cl = KIT().clipTo(g, clip);
      for (let j = 0; j < 3; j++) {
        const ph = t * (0.4 + j * 0.07) + j * 2.1 + (sp.ph || 0), x = sx + Math.cos(ph) * 420 * u, y = sy - 30 * u + Math.sin(ph) * 60 * u, s = 50 * u;
        if (y - s * 3 > clip) continue;
        ell(g, x, y, s * 0.9, s * 0.2); g.fillStyle = "rgba(90,120,180,.25)"; g.fill();
        g.save(); g.translate(x, y); g.rotate(Math.sin(ph) * 0.25);
        rr(g, -s * 0.35, -s * 2.2, s * 0.7, s * 1.6, s * 0.3); g.fillStyle = [RED, TEAL, PLUM][j]; g.fill();
        if (s > 3) { g.strokeStyle = O; g.lineWidth = Math.max(0.6, s * 0.08); g.stroke(); }
        circ(g, 0, -s * 2.5, s * 0.38); g.fillStyle = "#ffe3c4"; g.fill();
        g.fillStyle = [GOLD, CREAM, PINK][j]; g.fillRect(-s * 0.4, -s * 2.05, s * 0.8, s * 0.22); g.fillRect(Math.cos(ph) > 0 ? -s : s * 0.3, -s * 2.05, s * 0.7, s * 0.18);
        g.restore();
      }
      if (cl) g.restore();
      return true;
    }
    if (k === "pole") {   // a lantern pole: its paper lantern swinging gently, glowing (out on the lake, mirrored in the ice)
      const u = ww / 200, top = sy - ww * 640 / 200;
      if (sp.ice && sy < clip + 2 && ww > 2) {   // (the lake is flat, so the mirror image just hangs below the foot)
        const L = (sy - top) * 0.5, wob = Math.sin(t * 2.2 + (sp.ph || 0)) * 3 * u;
        g.globalAlpha = 0.25; g.fillStyle = "#7a6a9a"; g.fillRect(sx - 6 * u + wob, sy + 2 * u, 12 * u, L);
        g.globalAlpha = 0.55 + 0.12 * Math.sin(t * 3 + (sp.ph || 0)); g.drawImage(GLOWI, sx + 52 * u - 80 * u + wob, sy + L * 0.55, 160 * u, L * 0.8);
        g.globalAlpha = 1;
      }
      draw(SP.pole, sx, sy, ww, clip);
      if (top + 160 * u > clip || ww < 3) return true;
      const cl = KIT().clipTo(g, clip), sw = Math.sin(t * 1.5 + (sp.ph || 0)) * 0.15, ls = 44 * u;
      g.save(); g.translate(sx + 52 * u, top + 160 * u); g.rotate(sw);
      g.drawImage(A.pick(SP.plant[Math.abs(sp.ph | 0) % 3], ls * 2.2 * DPR), -ls * 1.1, 0, ls * 2.2, ls * 2.4); g.restore();
      if (cl) g.restore();
      return true;
    }
    if (k === "cocoa") {
      draw(SP.cocoa, sx, sy, ww, clip);
      const u = ww / COC.w, top = sy - ww * COC.h / COC.w;
      if (top < clip && ww > 6) for (const [cx, cy] of COC.steam) KIT().smoke(g, sx + (cx - COC.w / 2) * u, top + cy * u, 34 * u, t * 1.4, cx * 0.01 + (sp.ph || 0));
      return true;
    }
    if (k === "lamp" || k === "post") {
      draw(SP.lamp, sx, sy, ww, clip);   // (prop audit r4: the glow halo went; the lit panes are flat pale gold)
      return true;
    }
    if (k === "tree0" || k === "tree1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.02, draw); return true; }
    if (k === "cane") {   // the candy canes glow in turn down the lane
      draw(SP.cane, sx, sy, ww, clip);
      if (ww < 8) return true;
      const u = ww / 220, top = sy - ww * 640 / 220, q = Math.sin(t * 4 - (sp.ph || 0) * 0.6);
      if (q > 0.5 && top < clip) { const r = 130 * u; g.globalAlpha = (q - 0.5) * 1.4; g.drawImage(GLOWI, sx - 20 * u - r, top + 100 * u - r, r * 2, r * 2); g.globalAlpha = 1; }
      return true;
    }
    // (r3-d2, the audit: the ice-cliff hillside panels up Yeti Hill read as face-on cards stepping side by side; now the
    // same art is laid along the road as ONE hillside (SCENE.kit.wall, picture mode), so no fading needed near you)
    if (k.startsWith("hill") && SCENE.kit.wall(g, sp, sx, sy, ww, clip, HILLW) !== false) return true;
    if (k.startsWith("hill")) {   // the hillside panels: the nearest ease out before they fill the view
      const a = nearFade(ww, W0, 0.9, 1.6); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k], sx, sy, ww, clip); g.globalAlpha = 1;
      if (k !== "hill3") return true;
      if (ww > 30) { const u = ww / HILL.w, top = sy - ww * HILL.h / HILL.w; if (top + 1060 * u < clip) { const r = 140 * u * (1 + 0.1 * Math.sin(t * 3 + (sp.ph || 0))); g.globalAlpha = 0.6 * a; g.drawImage(GLOWI, sx - r, top + 1060 * u - r, r * 2, r * 2); g.globalAlpha = 1; } }
      return true;
    }
    if (k === "snowman0" || k === "snowman1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t * 0.6, sp.ph || 0, 0.012, draw); return true; }
    return false;
  }
  // the snowballs: rolling across (a hop and a burst of snow when they bonk someone), a soft shadow under each
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    const d = 360 * o.size * sc, hop = Math.sin(o.hop * Math.PI) * d * 0.5;
    if (d < 1 || oy - d * 1.5 > clip + 2) return;
    const clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
    g.fillStyle = "rgba(70,70,140,.22)"; g.beginPath(); g.ellipse(ox, oy, d * 0.5, d * 0.09, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(ox, oy - d * 0.5 - hop); g.rotate(o.rot); g.drawImage(A.pick(SP.rball, d * DPR), -d / 2, -d / 2, d, d); g.restore();
    if (d > 6) {   // a little trail of snow kicked up behind it
      g.fillStyle = "rgba(255,255,255,.85)";
      for (let j = 0; j < 3; j++) { const q = mod(now * 3 + j / 3, 1); g.globalAlpha = 1 - q; g.beginPath(); g.arc(ox - Math.sign(o.v) * d * (0.45 + q * 0.4), oy - d * (0.1 + q * 0.2), d * 0.08 * (1 - q * 0.4), 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    }
    if (o.poof > 0) { const q = 1 - o.poof / 0.5; g.globalAlpha = 1 - q; g.fillStyle = "#ffffff"; g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = Math.max(0.6, d * 0.01); for (let j = 0; j < 7; j++) { const aa = j * 0.9; g.beginPath(); g.arc(ox + Math.cos(aa) * d * (0.4 + q * 0.8), oy - d * 0.5 + Math.sin(aa) * d * 0.5 * (0.4 + q), d * 0.12 * (1 - q * 0.3), 0, Math.PI * 2); g.fill(); g.stroke(); } g.globalAlpha = 1; }
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: falling snow (blown past you at speed), glints on the ice ----------
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flakes = [];
  let last = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, R = window.__racer, me = R && R.player && R.player();
    const sIce = me && TR ? TR.at(me.z).ice : 0;
    if (o.live) {
      while (flakes.length < 70) flakes.push({ x: rand() * W, y: rand() * H, v: 18 + rand() * 30, ph: rand() * 6, s: 1 + rand() * 2.4, big: rand() < 0.12 });
      for (const p of flakes) {
        p.ph += dt * 1.2;
        const cx = (p.x - W / 2) / W, cy = (p.y - H * 0.4) / H;
        p.y += (p.v + o.speed * 60 * (0.5 + Math.abs(cy))) * dt; p.x += (Math.sin(p.ph) * 14 - o.curve * o.speed * 90 + cx * o.speed * 160) * dt;
        if (p.y > H + 10 || p.x < -20 || p.x > W + 20) { p.y = -6 - rand() * 30; p.x = rand() * W; }
      }
    }
    g.fillStyle = "#ffffff";
    for (const p of flakes) {
      if (p.big) { const r = p.s * 2.4; g.globalAlpha = 0.85; g.drawImage(FLAKE, p.x - r, p.y - r, r * 2, r * 2); }
      else { g.globalAlpha = 0.9; g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    }
    g.globalAlpha = 1;
    // the Yeti's snowballs: flying in an arc, growing as they come, then a soft puff of snow where they land
    for (let i = YBALLS.length - 1; i >= 0; i--) {
      const b = YBALLS[i]; if (o.live) b.p += dt / b.dur;
      if (b.p >= 1) { YBALLS.splice(i, 1); for (let k = 0; k < 12; k++) { const a = Math.PI * (1.05 + rand() * 0.9), v = H * (0.12 + rand() * 0.2); YPUFFS.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5 + rand() * 0.35, r: b.r1 * (0.3 + rand() * 0.35) }); } YPUFFS.push({ x: b.x1, y: b.y1, mound: true, t: 0, life: 1.4, r: b.r1 * 1.5 }); continue; }
      const p = b.p, x = lerp(b.x0, b.x1, p), y = lerp(b.y0, b.y1, p) - Math.sin(Math.PI * p) * b.arc, r = lerp(b.r0, b.r1, p * p);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = SNOW; g.fill();
      g.save(); g.clip(); g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.45, r, r * 0.7, 0, 0, Math.PI * 2); g.fillStyle = SNOWS; g.fill(); g.restore();
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = Math.max(1, r * 0.13); g.stroke();
    }
    for (let i = YPUFFS.length - 1; i >= 0; i--) {
      const p = YPUFFS[i]; if (o.live) p.t += dt; const q = p.t / p.life; if (q >= 1) { YPUFFS.splice(i, 1); continue; }
      if (p.mound) { g.globalAlpha = 0.9 * (1 - q * q); g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.38, 0, 0, Math.PI * 2); g.fillStyle = SNOW; g.fill(); g.beginPath(); g.ellipse(p.x + p.r * 0.2, p.y + p.r * 0.1, p.r * 0.6, p.r * 0.18, 0, 0, Math.PI * 2); g.fillStyle = SNOWS; g.fill(); continue; }
      const x = p.x + p.vx * p.t, y = p.y + p.vy * p.t + H * 0.5 * p.t * p.t;
      g.globalAlpha = 0.9 * (1 - q); g.beginPath(); g.arc(x, y, p.r * (1 + q), 0, Math.PI * 2); g.fillStyle = SNOW; g.fill();
    }
    g.globalAlpha = 1;
    if (sIce > 0.3) {
      for (let k = 0; k < 6; k++) { const q = Math.sin(now * 3 + k * 1.7); if (q < 0.5) continue; const x = W * (0.15 + mod(k * 0.37 + Math.floor(now * 0.6 + k) * 0.29, 0.7)), y = o.horizon + (H - o.horizon) * (0.15 + (k % 3) * 0.12); g.globalAlpha = (q - 0.5) * 2 * sIce; A.star(g, x, y, 6, 1.6); g.fill(); }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, "#353a82"); gr.addColorStop(0.55, "#a77fbf"); gr.addColorStop(1, "#ffcdb0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(120,255,190,.25)"; g.beginPath(); g.moveTo(0, h * 0.14); g.quadraticCurveTo(w * 0.4, h * 0.02, w, h * 0.18); g.lineTo(w, h * 0.3); g.quadraticCurveTo(w * 0.4, h * 0.16, 0, h * 0.28); g.fill();
      g.fillStyle = "#9b8fc8"; g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w * 0.18, h * 0.3); g.lineTo(w * 0.34, h * 0.46); g.lineTo(w * 0.55, h * 0.26); g.lineTo(w * 0.78, h * 0.44); g.lineTo(w, h * 0.32); g.lineTo(w, h * 0.56); g.lineTo(0, h * 0.56); g.fill();
      g.fillStyle = GROUND[0]; g.fillRect(0, h * 0.54, w, h * 0.46);
      const t0 = SP.bigtree[0], tw = w * 0.3, th = tw * t0.height / t0.width; g.drawImage(t0, w * 0.62, h * 0.74 - th, tw, th);
      const hs = SP.gh0[0], hw = w * 0.32; g.drawImage(hs, -w * 0.04, h * 0.86 - hw, hw, hw);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.6); g.lineTo(w * 0.56, h * 0.6); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.6); g.lineTo(w * 0.545, h * 0.6); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      g.fillStyle = "#fff"; for (let k = 0; k < 26; k++) { const x = (k * 37 % 100) / 100 * w, y = (k * 53 % 100) / 100 * h; g.fillRect(x, y, 1.6, 1.6); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; flakes.length = 0; BTS.x = null; YBALLS.length = 0; YPUFFS.length = 0; HY.ph = null;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    for (let v = 0; v < 4; v++) SP["gh" + v] = M(gingerHouse(v));
    for (let v = 0; v < 2; v++) { SP["cot" + v] = M(cottage(v)); SP["tree" + v] = M(treeArt(v)); SP["snowman" + v] = M(snowmanArt(v)); SP["hut" + v] = M(hutArt(v)); }
    for (let v = 0; v < 3; v++) SP["stall" + v] = M(stallArt(v));
    for (let v = 0; v < 4; v++) SP["hill" + v] = M(hillPanel(v));
    SP.clockgate = M(clockGate()); SP.iarch = M(iceArch()); SP.viaduct = M(viaduct()); SP.vstand = M(standInEngine()); SP.bigtree = M(bigTree()); SP.workshop = M(workshop());
    SP.gear = [M(gear(120, 12, GOLD, GOLDD)), M(gear(100, 10, "#e8c45a", "#c99a2e"))];
    SP.yeti = [M(yetiArt(0)), M(yetiArt(1))];
    SP.lamp = M(lamp()); SP.lpost = M(lightPost()); SP.cane = M(caneArt()); SP.sled = M(sledArt()); SP.presents = M(presentsArt()); SP.cocoa = M(cocoa());
    SP.ring = M(ringArt()); SP.pole = M(poleArt()); SP.rail = M(railArt()); SP.balls = M(ballsArt()); SP.rball = M(rollBall());
    SP.plant = [RED, GOLD, PINK].map((c) => M(bake(60, 66, (g) => lanternPaper(g, 30, 30, 18, c, 3))));
    SP.vsign = M(signBoard("Snowy Holiday Village", "mind the snowballs!", 520, 330, CREAM));
    SP.lsign = M(signBoard("Frozen Lake", "this way to the ice", 420, 310, "#eaf8ff"));
    SP.isign = M(signBoard("Slippery ice!", "steer a little early", 420, 310, "#eaf8ff"));
    SP.hsign0 = M(signBoard("Yeti Hill", "halfway up!", 380, 300, CREAM));
    SP.hsign1 = M(signBoard("Nearly there!", "the top is just ahead", 400, 300, CREAM));
    SP.ysign = M(signBoard("Yeti's Sled Run", "watch for snowballs!", 440, 320, CREAM));
    SP.sclk = M(KIT().clockFace(140));
    GLOWI = A.bake(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,226,150,.9)"); gr.addColorStop(1, "rgba(255,226,150,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }, 1);
    GLOWC = A.bake(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(150,230,255,.9)"); gr.addColorStop(1, "rgba(150,230,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }, 1);
    FLAKE = A.bake(24, 24, (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.lineCap = "round"; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(12 - Math.cos(a) * 9, 12 - Math.sin(a) * 9); c.lineTo(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9); c.stroke(); } }, 1);
    Object.assign(WORLD_W, { gh0: 3000, gh1: 3000, gh2: 3000, gh3: 3000, cot0: 3000, cot1: 3000, lights: WWL, lamp: 520, post: 520, cane: 420,
      tree0: 1600, tree1: 1600, snowman0: 760, snowman1: 760, sled: 720, presents: 820, cocoa: 2300, stall0: 2200, stall1: 2200, stall2: 2200,
      ring: 1200, pole: 460, hut0: 1500, hut1: 1500, skaters: 1000, carolers: 1000, hill0: 2400, hill1: 2400, hill2: 2400, hill3: 2400, rail: 1250,
      clockgate: 9000, iarch: 8000, viaduct: 8000, workshop: 6400, yeti: 5200, balls: 2400,
      vsign: 1300, lsign: 1100, isign: 1100, hsign0: 1050, hsign1: 1100, ysign: 1150 });
    SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, yetiArt };   // (yetiArt(frame, look): for the review sheet of the three looks)
})();
