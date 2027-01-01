/* Chain Reaction: ALL the drawing lives here (placeholder art, to be swapped for the real art later).
 * game.js only calls these functions, so a new art.js with the same names can drop in. See ART-API.md.
 * Everything draws flat colour in CSS pixels onto a canvas context (game.js scales for the screen); no gradients,
 * no glow or gleam strokes. Shell types: 0 ring, 1 cross, 2 willow, 3 spinner.
 */
window.ART = (() => {
  "use strict";
  const INK = "#7a4e32", CREAM = "#fffaf3";
  const TYPE_COL = ["#e0574b", "#27b5a6", "#f3b33d", "#9468d8"];     // ring red, cross teal, willow gold, spinner purple
  const TYPE_NAME = ["Ring", "Cross", "Willow", "Spinner"];
  const FIRE = ["#e8554b", "#ffcf4a", "#27c0ae", "#f27aac", "#9b6ee0"];   // the bloom colours: red, gold, teal, pink, purple
  const GOLD = "#ffd95a";
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const mul = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0.6, r), 0, 6.2832); c.fill(); };

  // ---- the page: dusk sky in flat bands, a few stars, and the Sunville strip along the bottom ----
  const SKY = ["#1f2050", "#262860", "#2e2f6c", "#383577", "#443c80", "#524388", "#644a8c", "#7a5390", "#8f5e93", "#a56c96"];
  function backdrop(c, W, H) {
    const townH = Math.round(Math.min(H * 0.2, 150)), top = H - townH;
    const bh = top / SKY.length;
    SKY.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); });
    const r = mul(7);
    for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * top * 0.85, s = r() < 0.2 ? 2 : 1.2; dot(c, x, y, s, r() < 0.3 ? "#ffe3a3" : "#fff6d8"); }
    // Sunville: muted roofs and walls (so the strip stays calm), lit windows
    const walls = ["#4a3f72", "#54457a", "#3f3a6a", "#5a4a7c"], roofs = ["#7a4f74", "#6a5a86", "#8a5a6a", "#5f5080", "#7b5d88"];
    c.fillStyle = "#2c2a55"; c.fillRect(0, top + townH * 0.55, W, townH);
    let x = -10; const rt = mul(21);
    while (x < W + 10) {
      const w = 34 + rt() * 30, h = townH * (0.42 + rt() * 0.4), y = H - h - townH * 0.1, wall = walls[Math.floor(rt() * walls.length)], roof = roofs[Math.floor(rt() * roofs.length)];
      c.fillStyle = wall; c.fillRect(x, y, w, h + townH * 0.1);
      c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + w / 2, y - w * 0.38); c.lineTo(x + w + 4, y); c.closePath(); c.fill();
      c.fillStyle = "#5a4a7c"; c.fillRect(x + w * 0.7, y - w * 0.3, w * 0.1, w * 0.2);
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) if (rt() < 0.7) { c.fillStyle = "#ffd95a"; c.fillRect(x + w * (0.2 + k * 0.38), y + h * (0.18 + j * 0.34), w * 0.16, w * 0.16); }
      x += w + 3 + rt() * 6;
    }
    c.fillStyle = "#1f1e44"; c.fillRect(0, H - townH * 0.1, W, townH * 0.1 + 1);
    return top;
  }

  // ---- the board ----
  function plate(c, x, y, w, h) {
    rr(c, x + 1.5, y + 1.5, w - 3, h - 3, 16); c.fillStyle = "#1c2156"; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  }
  function cell(c, x, y, s) { rr(c, x + 1.5, y + 1.5, s - 3, s - 3, s * 0.16); c.fillStyle = "#2b3273"; c.fill(); c.lineWidth = 1.2; c.strokeStyle = "#3b43a0"; c.stroke(); }
  function wash(c, x, y, s, col, a) { c.globalAlpha = a; rr(c, x + 1.5, y + 1.5, s - 3, s - 3, s * 0.16); c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
  // faint dots for every other shell's reach: one dot per shell colour, side by side in a tiny row, never blended
  function dots(c, x, y, s, cols, a) {
    const r = s * 0.075, gap = r * 2.7, w0 = (cols.length - 1) * gap;
    c.globalAlpha = a;
    cols.forEach((col, i) => dot(c, x + s / 2 - w0 / 2 + i * gap, y + s / 2, r, col));
    c.globalAlpha = 1;
  }
  function cloud(c, cx, cy, s) {
    c.fillStyle = "#e9e4f6"; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = "round";
    c.beginPath();
    c.arc(cx - s * 0.2, cy + s * 0.05, s * 0.17, Math.PI * 0.5, Math.PI * 1.5); c.arc(cx - s * 0.02, cy - s * 0.1, s * 0.2, Math.PI, 0);
    c.arc(cx + s * 0.22, cy + s * 0.04, s * 0.16, Math.PI * 1.5, Math.PI * 2.5); c.closePath(); c.fill(); c.stroke();
  }
  function shellIcon(c, t, cx, cy, r) {
    c.fillStyle = TYPE_COL[t]; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, r * 0.14);
    c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.fill(); c.stroke();
    c.strokeStyle = CREAM; c.fillStyle = "none"; c.lineWidth = Math.max(1.6, r * 0.2); c.lineCap = "round";
    const k = r * 0.5;
    c.beginPath();
    if (t === 0) c.arc(cx, cy, k * 0.85, 0, 6.2832);
    else if (t === 1) { c.moveTo(cx - k, cy); c.lineTo(cx + k, cy); c.moveTo(cx, cy - k); c.lineTo(cx, cy + k); }
    else if (t === 2) { for (const dx of [-k * 0.8, 0, k * 0.8]) { c.moveTo(cx + dx, cy - k * 0.8); c.quadraticCurveTo(cx + dx * 1.3, cy, cx + dx * 1.1, cy + k); } }
    else { c.moveTo(cx - k * 0.85, cy - k * 0.85); c.lineTo(cx + k * 0.85, cy + k * 0.85); c.moveTo(cx + k * 0.85, cy - k * 0.85); c.lineTo(cx - k * 0.85, cy + k * 0.85); }
    c.stroke();
  }
  // a mortar: the SAME tube whether empty or loaded (empty: an open dark mouth, no mark inside).
  // o: {type (-1 empty), lit (will light: bright gold outline), fizz (not reached: small fizzled mark), pulse (hint)}
  function mortar(c, x, y, s, o) {
    const cx = x + s / 2, cy = y + s / 2;
    if (o.lit) { rr(c, x + 2.5, y + 2.5, s - 5, s - 5, s * 0.16); c.lineWidth = Math.max(2.6, s * 0.08); c.strokeStyle = GOLD; c.stroke(); }
    if (o.pulse) { rr(c, x + 1, y + 1, s - 2, s - 2, s * 0.18); c.lineWidth = 3.2; c.strokeStyle = "#ff8fb1"; c.setLineDash([s * 0.12, s * 0.09]); c.stroke(); c.setLineDash([]); }
    const tw = s * 0.27, top = cy - s * 0.06, bot = cy + s * 0.3;
    c.lineJoin = "round"; c.lineWidth = Math.max(1.8, s * 0.055); c.strokeStyle = INK;
    rr(c, cx - tw, top, tw * 2, bot - top, s * 0.07); c.fillStyle = "#e39a55"; c.fill(); c.stroke();
    c.fillStyle = "#c27a3c"; c.fillRect(cx - tw + 2, top + (bot - top) * 0.55, tw * 2 - 4, (bot - top) * 0.16);
    c.beginPath(); c.ellipse(cx, top, tw, s * 0.095, 0, 0, 6.2832); c.fillStyle = "#120d2e"; c.fill(); c.stroke();
    if (o.type >= 0) shellIcon(c, o.type, cx, top - s * 0.07, s * 0.205);
    if (o.fizz) {   // not reached: a tiny spent spark with a curl of smoke
      const fx = x + s * 0.8, fy = y + s * 0.2, q = s * 0.07;
      c.strokeStyle = "#b4b9e6"; c.lineWidth = Math.max(1.5, s * 0.04); c.lineCap = "round";
      c.beginPath(); c.moveTo(fx - q, fy); c.lineTo(fx + q, fy); c.moveTo(fx, fy - q); c.lineTo(fx, fy + q); c.moveTo(fx - q * 0.7, fy - q * 0.7); c.lineTo(fx + q * 0.7, fy + q * 0.7); c.stroke();
      c.beginPath(); c.moveTo(fx - q * 0.4, fy - q * 1.6); c.quadraticCurveTo(fx + q, fy - q * 2.2, fx, fy - q * 3); c.stroke();
    }
  }
  // the match post under the board, its Start tag, and the fuse running up into the first mortar
  function matchPost(c, x, y, s, lit) {
    const cx = x + s / 2;
    c.lineJoin = "round"; c.lineWidth = 2.4; c.strokeStyle = INK;
    rr(c, cx - s * 0.32, y + s * 0.62, s * 0.64, s * 0.2, s * 0.08); c.fillStyle = "#8b5a36"; c.fill(); c.stroke();
    rr(c, cx - s * 0.06, y + s * 0.18, s * 0.12, s * 0.5, s * 0.05); c.fillStyle = "#f0d49a"; c.fill(); c.stroke();
    c.beginPath(); c.arc(cx, y + s * 0.15, s * 0.14, 0, 6.2832); c.fillStyle = lit ? "#ff6a3d" : "#d84a3a"; c.fill(); c.stroke();
    const tw = s * 1.2, tx = cx + s * 0.42;
    c.font = "600 " + Math.round(s * 0.3) + "px Fredoka, system-ui, sans-serif"; c.textBaseline = "middle"; c.textAlign = "left";
    rr(c, tx, y + s * 0.02, tw * 0.78, s * 0.34, s * 0.17); c.fillStyle = CREAM; c.fill(); c.lineWidth = 2; c.stroke();
    c.fillStyle = INK; c.fillText("Start", tx + s * 0.16, y + s * 0.2);
  }
  function fuse(c, x0, y0, x1, y1, s, on) {
    c.lineCap = "round"; c.setLineDash([]);
    c.strokeStyle = on ? GOLD : "#e8c27a"; c.lineWidth = Math.max(3, s * 0.1); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = on ? "#fff4c4" : "#b98a4e"; c.lineWidth = Math.max(1.4, s * 0.04); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }
  function link(c, x0, y0, x1, y1, s) {
    c.strokeStyle = "#ffd95a"; c.globalAlpha = 0.7; c.lineWidth = Math.max(1.4, s * 0.04); c.lineCap = "round"; c.setLineDash([s * 0.02, s * 0.1]);
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  }

  // ---- fireworks: flat blooms (pure functions of p, 0..1 through the bloom's life) ----
  // kind 0 ring, 1 cross, 2 willow, 3 spinner, 4 peony (the finale's all-round bloom)
  function bloom(c, x, y, R, p, kind, seed, pal) {
    if (p <= 0 || p >= 1) return;
    pal = pal || FIRE;
    const e = 1 - Math.pow(1 - Math.min(1, p / 0.5), 3), r = R * e, fade = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45), rn = mul(seed);
    const ds = R * 0.05 * (1 - p * 0.5);
    c.globalAlpha = fade; c.lineCap = "round";
    if (kind === 0) {
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, ds * 1.3, pal[i % pal.length]); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + 0.3; dot(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, ds, pal[(i + 2) % pal.length]); }
    } else if (kind === 1) {
      c.lineWidth = Math.max(2, R * 0.07);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.7854, len = i % 2 ? 0.6 : 1; c.strokeStyle = pal[i % pal.length];
        c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); c.lineTo(x + Math.cos(a) * r * len, y + Math.sin(a) * r * len); c.stroke();
        dot(c, x + Math.cos(a) * r * len, y + Math.sin(a) * r * len, ds * 1.2, pal[(i + 1) % pal.length]);
      }
    } else if (kind === 2) {
      c.lineWidth = Math.max(1.8, R * 0.05);
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * 6.2832 + rn() * 0.1, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r + R * 0.55 * p * p;
        c.strokeStyle = i % 4 === 0 ? "#fff0b0" : "#f3b33d"; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
        c.quadraticCurveTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, ex, ey); c.stroke(); dot(c, ex, ey, ds, "#ffe9a0");
      }
    } else if (kind === 3) {
      for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 9; k++) {
        const a = arm * 2.0944 + k * 0.36 + p * 2.4, rad = r * (k + 1) / 9;
        dot(c, x + Math.cos(a) * rad, y + Math.sin(a) * rad, ds * (0.7 + k * 0.08), pal[(arm * 2 + (k > 4 ? 1 : 0)) % pal.length]);
      }
    } else {
      c.lineWidth = Math.max(2, Math.min(R * 0.04, 6));
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * 6.2832 + rn() * 0.12, rad = r * (0.82 + rn() * 0.2); c.strokeStyle = pal[i % pal.length];
        c.beginPath(); c.moveTo(x + Math.cos(a) * rad * 0.62, y + Math.sin(a) * rad * 0.62); c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); c.stroke();
        dot(c, x + Math.cos(a) * rad * 1.04, y + Math.sin(a) * rad * 1.04 + R * 0.12 * p * p, ds, pal[(i + 2) % pal.length]);
      }
    }
    c.globalAlpha = 1;
  }
  // a spark flying from one point to another: p 0..1; a short tail behind its head
  function comet(c, x0, y0, x1, y1, p, col, w) {
    if (p <= 0 || p >= 1) return;
    const hx = x0 + (x1 - x0) * p, hy = y0 + (y1 - y0) * p, q = Math.max(0, p - 0.22), tx = x0 + (x1 - x0) * q, ty = y0 + (y1 - y0) * q;
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke();
    dot(c, hx, hy, w * 0.9, col);
  }

  // ---- little pictures for the buttons (SVG strings) ----
  function shellSvg(t, px) {
    const col = TYPE_COL[t], sym = ["<circle cx='20' cy='22' r='7' fill='none' stroke='#fffaf3' stroke-width='3'/>", "<path d='M12 22h16M20 14v16' stroke='#fffaf3' stroke-width='3.4' stroke-linecap='round'/>",
      "<path d='M13 14q-1 8 0 15M20 13v17M27 14q1 8 0 15' stroke='#fffaf3' stroke-width='3' stroke-linecap='round' fill='none'/>", "<path d='M13 15l14 14M27 15L13 29' stroke='#fffaf3' stroke-width='3.4' stroke-linecap='round'/>"][t];
    return `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true"><path d="M20 7q3-5 8-4" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="22" r="15" fill="${col}" stroke="${INK}" stroke-width="2.6"/>${sym}</svg>`;
  }
  // the spread pattern: a 5x5 map, the shell's own square marked, the squares it reaches coloured
  function patternSvg(t, px) {
    const col = TYPE_COL[t], cx = 2, cy = t === 2 ? 0 : 2, on = new Set();
    const add = (x, y) => { if (x >= 0 && y >= 0 && x < 5 && y < 5) on.add(y * 5 + x); };
    if (t === 0) [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [2, -2], [-2, 2], [-2, -2]].forEach(([dx, dy]) => add(cx + dx, cy + dy));
    else if (t === 1) for (let i = 1; i < 5; i++) [[i, 0], [-i, 0], [0, i], [0, -i]].forEach(([dx, dy]) => add(cx + dx, cy + dy));
    else if (t === 2) for (let i = 1; i < 5; i++) add(cx, cy + i);
    else for (let i = 1; i < 5; i++) [[i, i], [-i, i], [i, -i], [-i, -i]].forEach(([dx, dy]) => add(cx + dx, cy + dy));
    let g = "";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const me = x === cx && y === cy, lit = on.has(y * 5 + x);
      g += `<rect x="${x * 8 + 1}" y="${y * 8 + 1}" width="7" height="7" rx="1.6" fill="${lit ? col : me ? "#7a4e32" : "#e8dcc9"}"/>`;
    }
    return `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true">${g}</svg>`;
  }

  return { INK, CREAM, GOLD, TYPE_COL, TYPE_NAME, FIRE, rr, dot, backdrop, plate, cell, wash, dots, cloud, shellIcon, mortar, matchPost, fuse, link, bloom, comet, shellSvg, patternSvg };
})();
