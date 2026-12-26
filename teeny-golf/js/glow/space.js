// Teeny Golf glow-up for Space: its setting and walls (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is a moon-base deck floating in space. Round it: deep space with soft nebula clouds and stars, and,
// placed per hole where the deck leaves room, a ringed planet, little moons, a satellite, a space station pod, a comet,
// asteroids and a telescope on its own little moon rock (it used to lean over the rail).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#2b2f55', INK = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    space: '#1f2a5c', space2: '#263372', neb1: 'rgba(160,120,220,.22)', neb2: 'rgba(90,190,210,.18)', neb3: 'rgba(240,140,180,.15)',
    star: '#fff4dc', gold: '#f6d36b', steel: '#c9d2e6', steelHi: '#eef2fb', steelLo: '#8f9bb8', blue: '#6f8fc4', blueHi: '#8fb0e0',
    teal: '#5ec4b6', tealHi: '#9be3d8', red: '#e8694f', redHi: '#f6a08a', orange: '#f2a03d', orangeHi: '#ffd08a', rock: '#b8b0a2', rockHi: '#d8d1c4', rockLo: '#8f877a',
    panel: '#3c5fa8', panelHi: '#7fa3e0', lilac: '#b9a3e3', lilacHi: '#ddd0f6',
  };
  const ink = (ctx, lw, c = INK) => { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const star4 = (ctx, x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };

  function planet(ctx, x, y, R, col, hi, lw, ringed) {
    if (ringed) { ctx.beginPath(); ctx.ellipse(x, y, R * 1.75, R * 0.45, -0.35, Math.PI, TAU); ctx.lineWidth = lw * 3.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 1.8; ctx.strokeStyle = C.orangeHi; ctx.stroke(); }
    circ(ctx, x, y, R); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.save(); circ(ctx, x, y, R); ctx.clip();
    ctx.fillStyle = hi; for (const [dy, th] of [[-0.35, 0.16], [0.15, 0.12], [0.5, 0.1]]) { ctx.beginPath(); ctx.ellipse(x, y + dy * R, R * 1.1, R * th, -0.35, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(20,20,60,.22)'; circ(ctx, x + R * 0.45, y + R * 0.35, R); ctx.fill();
    ctx.restore();
    circ(ctx, x, y, R); ink(ctx, lw);
    if (ringed) { ctx.beginPath(); ctx.ellipse(x, y, R * 1.75, R * 0.45, -0.35, 0, Math.PI); ctx.lineWidth = lw * 3.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 1.8; ctx.strokeStyle = C.orangeHi; ctx.stroke(); }
  }
  function moon(ctx, x, y, R, lw) {
    circ(ctx, x, y, R); ctx.fillStyle = C.rockHi; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.rock; for (const [u, v, k] of [[-0.3, -0.2, 0.28], [0.3, 0.25, 0.2], [0.05, 0.45, 0.14]]) { circ(ctx, x + u * R, y + v * R, R * k); ctx.fill(); }
  }
  function satellite(ctx, x, y, lw) {   // 58 x 26
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s > 0 ? 9 : -27, -8, 18, 16, 2); ctx.fillStyle = C.panel; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.moveTo(s * 18, -8); ctx.lineTo(s * 18, 8); ctx.moveTo(s * 9, 0); ctx.lineTo(s * 27, 0); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.panelHi; ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(-8, -9, 16, 18, 4); ctx.fillStyle = C.steel; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, -15); ink(ctx, lw); circ(ctx, 0, -16, 2.2); ctx.fillStyle = C.red; ctx.fill();
    circ(ctx, 0, 1, 3.2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, lw * 0.7);
    ctx.restore();
  }
  function pod(ctx, x, y, lw) {   // 50 x 34: a little space station pod with round windows
    ctx.beginPath(); ctx.roundRect(x - 22, y - 12, 44, 24, 12); ctx.fillStyle = C.steel; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x - 10, y - 12); ctx.lineTo(x - 10, y + 12); ctx.moveTo(x + 10, y - 12); ctx.lineTo(x + 10, y + 12); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.steelLo; ctx.stroke();
    for (const dx of [-16, 0, 16]) { circ(ctx, x + dx, y, 3.6); ctx.fillStyle = '#ffe9a6'; ctx.fill(); ink(ctx, lw * 0.7); }
    ctx.beginPath(); ctx.moveTo(x - 6, y - 12); ctx.lineTo(x - 6, y - 17); ctx.lineTo(x + 6, y - 17); ctx.lineTo(x + 6, y - 12); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 8, 2, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
  }
  function comet(ctx, x, y, lw, rot) {   // 60 x 24
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const g = ctx.createLinearGradient(-28, 0, 6, 0); g.addColorStop(0, 'rgba(255,244,220,0)'); g.addColorStop(1, 'rgba(255,244,220,.85)');
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-6, -9, 8, -5); ctx.lineTo(8, 5); ctx.quadraticCurveTo(-6, 9, -30, 0); ctx.fillStyle = g; ctx.fill();
    circ(ctx, 12, 0, 6); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, lw); circ(ctx, 10, -2, 1.8); ctx.fillStyle = '#fff8e0'; ctx.fill();
    ctx.restore();
  }
  function asteroid(ctx, x, y, R, lw, r) {
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, rr = R * (0.8 + r() * 0.3); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = C.rock; ctx.fill(); ink(ctx, lw); circ(ctx, x - R * 0.2, y - R * 0.15, R * 0.25); ctx.fillStyle = C.rockLo; ctx.fill();
  }
  function scopeRock(ctx, x, y, lw, T, api) {   // 52 x 62: the telescope on its own little moon rock
    ctx.beginPath(); ctx.ellipse(x, y + 22, 24, 9, 0, 0, TAU); ctx.fillStyle = C.rockHi; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.rock; circ(ctx, x - 10, y + 22, 3); ctx.fill(); circ(ctx, x + 9, y + 24, 2.2); ctx.fill();
    if (!api.sp(ctx, T, 'telescope', x, y + 18, 0.6)) { ctx.beginPath(); ctx.roundRect(x - 4, y - 14, 8, 30, 3); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw); }
  }

  KIT_ART.glow.space = {
    // the telescope used to lean over the rail; the setting stands it on its own moon rock instead
    props: (h, props) => props.filter((p) => p.k !== 'telescope'),
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.save(); ctx.clip();
      const g = ctx.createLinearGradient(0, 0, 360, 600); g.addColorStop(0, C.space2); g.addColorStop(1, C.space);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 360, 600);
      for (const col of [C.neb1, C.neb2, C.neb3]) for (let i = 0; i < 3; i++) { const x = r() * 360, y = r() * 600; ctx.beginPath(); ctx.ellipse(x, y, 60 + r() * 70, 26 + r() * 30, r() * 3, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
      for (let i = 0; i < 140; i++) { ctx.globalAlpha = 0.35 + r() * 0.6; ctx.fillStyle = r() < 0.15 ? C.gold : C.star; circ(ctx, r() * 360, r() * 600, 0.6 + r() * 1.2); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ink(ctx, px(2.5), '#141a3d');
      // the bigger pieces where they fit
      const pals = [[C.orange, C.orangeHi, true], [C.teal, C.tealHi, false], [C.lilac, C.lilacHi, true], [C.red, C.redHi, false]];
      const p0 = pals[Math.floor(r() * pals.length)];
      if (!L.place(96, 64, (x, y) => planet(ctx, x + 48, y + 32, 22, p0[0], p0[1], lw, p0[2]), 12)) L.place(50, 50, (x, y) => planet(ctx, x + 25, y + 25, 18, p0[0], p0[1], lw, false), 12);
      L.place(54, 66, (x, y) => scopeRock(ctx, x + 27, y + 34, lw, T, api), 12);
      const mid = [[60, 34, (x, y) => satellite(ctx, x + 30, y + 17, lw)], [52, 38, (x, y) => pod(ctx, x + 26, y + 20, lw)], [64, 28, (x, y) => comet(ctx, x + 32, y + 14, lw, -0.3 + r() * 0.6)]];
      for (const [w, hh, f] of mid) if (r() < 0.85) L.place(w, hh, f, 12);
      for (let i = 0; i < 2; i++) { const p = pals[Math.floor(r() * pals.length)]; L.place(30, 30, (x, y) => planet(ctx, x + 15, y + 15, 10, p[0], p[1], lw, false), 10); }
      for (let i = 0; i < 2; i++) L.place(26, 26, (x, y) => moon(ctx, x + 13, y + 13, 9, lw), 10);
      for (let i = 0; i < 4; i++) L.place(18, 18, (x, y) => asteroid(ctx, x + 9, y + 9, 6 + r() * 2, lw, r), 8);
      ctx.fillStyle = C.star; for (let i = 0; i < 10; i++) L.place(14, 14, (x, y) => star4(ctx, x + 7, y + 7, 5 + r() * 2), 6);
      ctx.restore();
    },
    // walls: a steel girder with rivets and little lights
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, along = w >= hh, Lh = along ? w : hh, th = along ? hh : w;
      api.poly(ctx, b); ctx.fillStyle = C.steel; ctx.fill();
      ctx.save(); api.poly(ctx, b); ctx.clip();
      ctx.fillStyle = C.steelHi; if (along) ctx.fillRect(bb.x0, bb.y0, w, th * 0.3); else ctx.fillRect(bb.x0, bb.y0, th * 0.3, hh);
      ctx.fillStyle = C.steelLo; if (along) ctx.fillRect(bb.x0, bb.y1 - th * 0.22, w, th * 0.22); else ctx.fillRect(bb.x1 - th * 0.22, bb.y0, th * 0.22, hh);
      ctx.strokeStyle = C.steelLo; ctx.lineWidth = px(1);
      for (let s = 30; s < Lh - 6; s += 30) { ctx.beginPath(); if (along) { ctx.moveTo(bb.x0 + s, bb.y0); ctx.lineTo(bb.x0 + s, bb.y1); } else { ctx.moveTo(bb.x0, bb.y0 + s); ctx.lineTo(bb.x1, bb.y0 + s); } ctx.stroke(); }
      for (let s = 7, i = 0; s < Lh - 4; s += 15, i++) {
        const x = along ? bb.x0 + s : bb.x0 + w / 2, y = along ? bb.y0 + hh / 2 : bb.y0 + s;
        circ(ctx, x, y, Math.min(2.2, th / 6)); ctx.fillStyle = i % 4 === 1 ? C.gold : i % 4 === 3 ? C.teal : C.steelLo; ctx.fill();
      }
      ctx.restore();
      api.poly(ctx, b); ink(ctx, px(2));
      return true;
    },
  };
})();
