// Teeny Golf glow-up for the Bakery: its setting, flour and dough (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is a pastry board on the baker's marble worktop. Round it, placed per hole where the board leaves room
// (the old one-per-hole props are folded into this): a flour sack, the egg bowl, a bread basket, a loaf, a cooling
// rack of cookies, a jar of sprinkles, measuring cups, the oven mitt, a wooden spoon, wheat sprigs and flour dust.
// Flour is a soft dusty heap over exactly the area that slows the ball; the rising dough is a shaded, floured ball.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    marble: '#f1ece6', vein: 'rgba(170,160,150,.45)', flour: '#fffaf1', flourLo: '#efe3cf',
    cookie: '#e0ac66', choc: '#7a4a32', jar: '#d6ecf4', pink: '#f7a8c2', mint: '#9bd5b8',
    yellow: '#f6d36b', red: '#e8694f', steel: '#c9ccd6', steelLo: '#9aa0b0', wheat: '#e2b24f', dough: '#f8e6c4', doughLo: '#e7c99a', doughHi: '#fffaf0',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };

  function rack(ctx, x, y, lw, r) {   // 60 x 44: a cooling rack with cookies
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, 56, 40, 4); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); ink(ctx, lw);
    ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.steelLo; for (let gx = x + 9; gx < x + 58; gx += 7) { ctx.beginPath(); ctx.moveTo(gx, y + 3); ctx.lineTo(gx, y + 41); ctx.stroke(); }
    for (const [dx, dy] of [[15, 13], [36, 11], [24, 30], [46, 30]]) {
      circ(ctx, x + dx, y + dy, 8); ctx.fillStyle = C.cookie; ctx.fill(); ink(ctx, lw);
      ctx.fillStyle = C.choc; for (let i = 0; i < 4; i++) { circ(ctx, x + dx - 4 + r() * 8, y + dy - 4 + r() * 8, 1.3); ctx.fill(); }
    }
  }
  function jar(ctx, x, y, lw, r) {   // 26 x 36: a jar of sprinkles
    ctx.beginPath(); ctx.roundRect(x + 3, y + 8, 20, 27, 5); ctx.fillStyle = C.jar; ctx.fill(); ink(ctx, lw);
    const cols = [C.pink, C.mint, C.yellow, C.red, '#8fc8ee'];
    for (let i = 0; i < 22; i++) { const sx = x + 7 + r() * 12, sy = y + 18 + r() * 14; ctx.beginPath(); const a = r() * 3; ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 2.4, sy + Math.sin(a) * 2.4); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = cols[i % cols.length]; ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(x + 1, y + 2, 24, 8, 3); ctx.fillStyle = C.pink; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 7, y + 13); ctx.lineTo(x + 7, y + 28); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
  }
  function cups(ctx, x, y, lw) {   // 46 x 24: nested measuring cups seen from above
    for (const [dx, R] of [[11, 10], [27, 8], [39, 5.5]]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y + 12 - R + 1); ctx.lineTo(x + dx, y + 12 - R - 5); ctx.lineWidth = lw * 2.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = C.steel; ctx.stroke();
      circ(ctx, x + dx, y + 12, R); ctx.fillStyle = C.steel; ctx.fill(); ink(ctx, lw); circ(ctx, x + dx, y + 12, R * 0.68); ctx.fillStyle = '#eef1f6'; ctx.fill();
    }
  }
  function wheat(ctx, x, y, lw, rot) {   // 36 x 14: a wheat sprig
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(10, 0); ctx.lineWidth = lw; ctx.strokeStyle = '#c4923a'; ctx.stroke();
    ctx.fillStyle = C.wheat; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(2 + i * 4, s * 3, 3, 1.6, s * 0.5, 0, TAU); ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.restore();
  }
  function basket(ctx, x, y, lw) {   // 44 x 36: a bread basket, drawn whole (the sprite's baguette tops are cut off by its own frame)
    for (const [dx, a] of [[15, -0.38], [29, 0.42]]) { ctx.save(); ctx.translate(x + dx, y + 22); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-4, -20, 8, 23, 4); ctx.fillStyle = '#e3a452'; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(2, -17); ctx.moveTo(-2, -10); ctx.lineTo(2, -12); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#fff6e0'; ctx.stroke(); ctx.restore(); }
    circ(ctx, x + 22, y + 13, 7.5); ctx.fillStyle = '#f4c67e'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 18); ctx.lineTo(x + 42, y + 18); ctx.lineTo(x + 37, y + 34); ctx.quadraticCurveTo(x + 22, y + 37, x + 7, y + 34); ctx.closePath(); ctx.fillStyle = '#d9a05c'; ctx.fill(); ink(ctx, lw);
    ctx.strokeStyle = '#b97f3e'; ctx.lineWidth = lw * 0.7; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 8 + i * 8, y + 25); ctx.quadraticCurveTo(x + 11 + i * 8, y + 22, x + 14 + i * 8, y + 25); ctx.stroke(); }
  }
  function dust(ctx, x, y, r, n) { ctx.fillStyle = 'rgba(255,250,241,.9)'; for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 14; circ(ctx, x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d, 0.8 + r() * 1.8); ctx.fill(); } }

  KIT_ART.glow.bakery = {
    props: () => [],   // the setting places the kitchen things itself, all off the board
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.fillStyle = C.marble; ctx.fill();
      ctx.save(); ctx.clip();
      for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(r() * 360, r() * 600, 30 + r() * 50, 12 + r() * 20, r() * 3, 0, TAU); ctx.fillStyle = 'rgba(228,221,212,.55)'; ctx.fill(); }
      ctx.strokeStyle = C.vein; ctx.lineWidth = px(1.1);
      for (let i = 0; i < 9; i++) { let x = r() * 360, y = r() * 600; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 5; k++) { const nx = x + 20 + r() * 40, ny = y + (r() - 0.3) * 50; ctx.quadraticCurveTo((x + nx) / 2 + (r() - 0.5) * 20, (y + ny) / 2, nx, ny); x = nx; y = ny; } ctx.stroke(); }
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ink(ctx, px(2.5));
      // the kitchen things, biggest first, each where it fits; order varies per hole
      const S = (k, s, ax, ay) => (x, y) => api.sp(ctx, T, k, x + ax * s, y + ay * s, s);
      const big = [
        [57, 31, S('loaf', 0.62, 45, 48)], [34, 40, S('flour-sack', 0.7, 24, 52)], [44, 36, (x, y) => basket(ctx, x, y, lw)],
        [33, 27, S('egg-bowl', 0.75, 22, 18)], [60, 44, (x, y) => rack(ctx, x, y, lw, r)], [28, 31, S('mitt', 0.7, 20, 22)],
      ];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      for (const [w, hh, f] of big) L.place(w, hh, f, 12);
      L.place(26, 36, (x, y) => jar(ctx, x, y, lw, r), 10);
      L.place(46, 24, (x, y) => cups(ctx, x, y, lw), 10);
      L.place(14, 44, (x, y) => api.sp(ctx, T, 'spoon', x + 7, y + 21, 0.6, Math.PI / 2), 10);
      for (let i = 0; i < 4; i++) L.place(36, 16, (x, y) => wheat(ctx, x + 18, y + 8, lw, (r() - 0.5) * 1.2), 8);
      for (let i = 0; i < 14; i++) { const x = 10 + r() * 340, y = 10 + r() * 580; if (L.free(x, y, 12)) dust(ctx, x, y, r, 12); }
      ctx.restore();
    },
    // flour: a soft heap, dusty at its edge, over exactly the area that slows the ball
    slow(ctx, s, px, T, api) {
      let seed = (s.x * 5 + s.y * 3) | 0; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      const cx = s.r ? s.x : s.x + s.w / 2, cy = s.r ? s.y : s.y + s.h / 2, rx = s.r || s.w / 2, ry = s.r || s.h / 2;
      ctx.save();
      const path = (k) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, w = 1 - 0.05 * (0.5 + 0.5 * Math.sin(a * 6 + s.x)); ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * w * k, cy + Math.sin(a) * ry * w * k); } ctx.closePath(); };
      if (!s.r) { ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip(); }
      path(1.04); ctx.fillStyle = 'rgba(255,250,241,.55)'; ctx.fill();   // the dusty edge
      const g = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, 2, cx, cy, Math.max(rx, ry)); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, C.flour); g.addColorStop(1, '#f3e8d6');
      path(0.94); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = px(1); ctx.strokeStyle = 'rgba(200,170,130,.3)'; ctx.stroke();
      ctx.fillStyle = 'rgba(214,190,150,.45)'; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.85; circ(ctx, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 0.6 + r() * 0.8); ctx.fill(); }   // tiny specks
      ctx.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 0.98 + r() * 0.1; circ(ctx, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 0.8 + r() * 1.4); ctx.fill(); }
      ctx.restore();
      return true;
    },
    // the rising dough: a shaded, floured ball with a scored top; it squashes a little on a hit
    bumper(ctx, c, t, px, T, api) {
      if (c.kind !== 'dough') return false;
      const R = c.pulse ? c.r0 * (0.95 + 0.2 * Math.sin((t / c.pulse + (c.phase || 0)) * TAU)) : c.r, hit = c.hit || 0;
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1 + 0.12 * hit, 1 - 0.1 * hit);
      ctx.beginPath(); ctx.ellipse(0, R * 0.25, R * 1.05, R * 0.85, 0, 0, TAU); ctx.fillStyle = 'rgba(122,78,50,.16)'; ctx.fill();
      const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05); g.addColorStop(0, C.doughHi); g.addColorStop(0.6, C.dough); g.addColorStop(1, C.doughLo);
      circ(ctx, 0, 0, R); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.strokeStyle = 'rgba(200,150,95,.75)'; ctx.lineWidth = px(1.6);
      for (const o of [-0.32, 0, 0.32]) { ctx.beginPath(); ctx.moveTo(-R * 0.35 + o * R, -R * 0.45); ctx.quadraticCurveTo(o * R, -R * 0.05, R * 0.35 + o * R, R * 0.35); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.85)'; for (const [u, v, k] of [[-0.45, -0.5, 0.11], [0.3, -0.55, 0.08], [0.5, 0.1, 0.07], [-0.1, 0.55, 0.06]]) { circ(ctx, u * R, v * R, R * k); ctx.fill(); }
      ctx.restore();
      return true;
    },
  };
})();
