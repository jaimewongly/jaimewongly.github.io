/* Pyrotechnics: the finale's fireworks drawing, on its own so it can be swapped for the finale art without touching
 * anything else. game.js calls FINALE.bloom / FINALE.comet for every burst and rocket, in CSS pixels on the fx canvas.
 *   FINALE.bloom(ctx, x, y, R, p, kind, seed, palette)   p 0..1 through the bloom's life; kind 0 ring, 1 cross,
 *                                                        2 willow, 3 spinner, 4 all-round (the sky's bloom)
 *   FINALE.comet(ctx, x0, y0, x1, y1, p, colour, width)  a spark or rocket flying between two points
 *   FINALE.COL                                           shell colours (ring, cross, willow, spinner)
 * Flat colour only: no gradients, no gleam streaks.
 */
window.FINALE = (() => {
  "use strict";
  const FIRE = ["#e8554b", "#ffcf4a", "#27c0ae", "#f27aac", "#9b6ee0"];
  const COL = ["#ef4b5b", "#1fb5a5", "#f7b733", "#9a6bff"];
  const mul = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0.6, r), 0, 6.2832); c.fill(); };
  // flat blooms (pure functions of p, 0..1 through the bloom's life)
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


  return { bloom, comet, COL, FIRE };
})();
