// Teeny Golf glow-up for the Harbour: its setting, water, shallows and walls (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the dock. Round it: the harbour sea with ripples and foam where it meets the dock, wooden pilings
// along the dock's sides, and, where the water leaves room, a moored rowboat, a little sailboat, buoys, a rock with
// seaweed, a floating crate, gulls on posts and, when a corner is big enough, the lighthouse on its rock.
// The gaps in the dock show the same sea. Each hole keeps its own layout (seeded by its name).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    sea: '#5aa9d6', sea2: '#4b9bcb', ripple: '#8fcaeb', foam: '#e9f6fd', deep: '#3f8cbd',
    wood: '#a8794f', woodHi: '#c99a6c', woodLo: '#7f5a3a', rope: '#e3c58f', red: '#e0694f', white: '#fffaf0', yellow: '#f2c75c',
    rock: '#9aa3ad', rockHi: '#bcc4cc', rockLo: '#7b848f', weed: '#5fa86a', weedHi: '#86c487', sail: '#fff6e3', blue: '#5b8fd9',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const ring = (ctx, x, y, rx, ry, lw) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(233,246,253,.75)'; ctx.stroke(); };

  // sea with soft ripples over the area already set as the clip / path
  function water(ctx, x0, y0, x1, y1, r, px) {
    ctx.fillStyle = C.sea; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = C.sea2;
    for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 2600; i++) { ctx.beginPath(); ctx.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 18 + r() * 26, 5 + r() * 5, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = C.ripple; ctx.lineWidth = px(1.8);
    for (let y = y0 + 10, row = 0; y < y1; y += 26, row++) for (let x = x0 + (row % 2) * 28 + r() * 10; x < x1; x += 56) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y - 4, x + 12, y); ctx.quadraticCurveTo(x + 18, y + 4, x + 24, y); ctx.stroke();
    }
  }
  // ---- the pieces ----
  function piling(ctx, x, y, lw) {   // a post top seen from above, with a wet ring
    ring(ctx, x, y + 2, 11, 6, lw * 0.8);
    circ(ctx, x, y, 7); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    circ(ctx, x, y, 4); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.woodLo; ctx.stroke();
    circ(ctx, x - 2, y - 2, 1.4); ctx.fillStyle = C.woodHi; ctx.fill();
  }
  function rowboat(ctx, x, y, lw, rot, col) {   // 60 x 30, moored, from above
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ring(ctx, 0, 0, 32, 16, lw);
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.bezierCurveTo(-24, -12, 14, -13, 26, 0); ctx.bezierCurveTo(14, 13, -24, 12, -26, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(-21, 0); ctx.bezierCurveTo(-19, -8, 11, -9, 21, 0); ctx.bezierCurveTo(11, 9, -19, 8, -21, 0); ctx.closePath(); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw * 0.7);
    for (const bx of [-9, 5]) { ctx.beginPath(); ctx.roundRect(bx - 2.5, -8, 5, 16, 1.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.6); }
    ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-6, -20); ctx.moveTo(-2, 6); ctx.lineTo(-6, 20); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.woodHi; ctx.stroke();
    ctx.restore();
  }
  function sailboat(ctx, x, y, lw) {   // 44 x 56: a little sailboat, side view, bobbing on a ripple
    ring(ctx, x, y + 22, 22, 5, lw);
    ctx.beginPath(); ctx.moveTo(x - 20, y + 12); ctx.lineTo(x + 20, y + 12); ctx.lineTo(x + 14, y + 22); ctx.lineTo(x - 14, y + 22); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x - 18, y + 16); ctx.lineTo(x + 18, y + 16); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = C.white; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, y - 26); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y - 24); ctx.quadraticCurveTo(x + 18, y - 4, x + 17, y + 8); ctx.lineTo(x + 2, y + 8); ctx.closePath(); ctx.fillStyle = C.sail; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x - 2, y - 18); ctx.lineTo(x - 2, y + 8); ctx.lineTo(x - 13, y + 8); ctx.closePath(); ctx.fillStyle = '#ffe3a8'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x + 7, y - 23); ctx.lineTo(x, y - 20); ctx.closePath(); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw * 0.7);
  }
  function buoy(ctx, x, y, lw, col) {   // 22 x 22: a little float buoy
    ring(ctx, x, y + 3, 11, 5, lw * 0.8);
    circ(ctx, x, y, 7); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = C.white; ctx.stroke(); circ(ctx, x, y, 7); ink(ctx, lw);
  }
  function rock(ctx, x, y, lw, r) {   // 50 x 34: a rock with seaweed
    ring(ctx, x, y + 6, 25, 9, lw);
    ctx.beginPath(); ctx.moveTo(x - 22, y + 8); ctx.bezierCurveTo(x - 24, y - 6, x - 10, y - 14, x - 2, y - 10); ctx.bezierCurveTo(x + 6, y - 16, x + 22, y - 8, x + 22, y + 8); ctx.closePath();
    ctx.fillStyle = C.rock; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.quadraticCurveTo(x - 8, y - 10, x - 2, y - 7); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.rockHi; ctx.stroke();
    ctx.fillStyle = C.weed;
    for (let i = 0; i < 4; i++) { const wx = x - 16 + i * 10 + r() * 4; ctx.beginPath(); ctx.moveTo(wx - 3, y + 8); ctx.quadraticCurveTo(wx - 4, y + 1, wx, y - 2 - r() * 4); ctx.quadraticCurveTo(wx + 3, y + 2, wx + 3, y + 8); ctx.closePath(); ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  function crate(ctx, x, y, lw) {   // 26 x 26: a crate bobbing, turned a little
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.3);
    ring(ctx, 0, 3, 15, 9, lw);
    ctx.beginPath(); ctx.roundRect(-9, -9, 18, 18, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, 9); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.woodLo; ctx.stroke();
    ctx.restore();
  }

  // the dock's sides that face the sea: sample points just outside the course edges
  function dockSides(h, api, gap) {
    const P = h.course, out = [];
    for (let i = 0; i < P.length; i++) {
      const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, by - ay); if (L < 30) continue;
      let nx = (by - ay) / L, ny = -(bx - ax) / L;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (api.inPoly(P, mx + nx * 4, my + ny * 4)) { nx = -nx; ny = -ny; }
      for (let d = 22; d < L - 10; d += gap) out.push([ax + ((bx - ax) * d) / L + nx * 17, ay + ((by - ay) * d) / L + ny * 17]);
    }
    return out;
  }

  KIT_ART.glow.harbour = {
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.save(); ctx.clip();
      water(ctx, 0, 0, 360, 600, r, px);
      // a darker, deeper band in the shade beside the dock, and foam where the water laps it
      api.poly(ctx, h.course); ctx.lineWidth = px(30); ctx.strokeStyle = 'rgba(63,140,189,.35)'; ctx.stroke();
      api.poly(ctx, h.course); ctx.lineWidth = px(14); ctx.strokeStyle = 'rgba(233,246,253,.35)'; ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      // pilings along the dock sides
      for (const [x, y] of dockSides(h, api, 64)) if (x > 10 && x < 350 && y > 10 && y < 590 && L.fits(x - 9, y - 9, x + 9, y + 9, 6)) piling(ctx, x, y, lw);
      // the lighthouse on its rock, if a tall corner is free
      if (api.has(T, 'lighthouse')) L.place(70, 118, (x, y) => { rock(ctx, x + 35, y + 104, lw, r); api.sp(ctx, T, 'lighthouse', x + 35, y + 102, 0.9); }, 12);
      L.place(66, 36, (x, y) => rowboat(ctx, x + 33, y + 18, lw, r() < 0.5 ? 0 : Math.PI, r() < 0.5 ? C.blue : '#5aa88f'), 12);
      if (r() < 0.75) L.place(48, 60, (x, y) => sailboat(ctx, x + 24, y + 30, lw), 12);
      for (let i = 0; i < 2; i++) L.place(54, 36, (x, y) => rock(ctx, x + 27, y + 18, lw, r), 12);
      for (let i = 0; i < 4; i++) L.place(24, 24, (x, y) => buoy(ctx, x + 12, y + 12, lw, i % 2 ? C.yellow : C.red), 10);
      for (let i = 0; i < 2; i++) L.place(28, 28, (x, y) => crate(ctx, x + 14, y + 14, lw), 10);
      if (api.has(T, 'gull')) for (let i = 0; i < 2; i++) L.place(30, 40, (x, y) => { piling(ctx, x + 15, y + 34, lw); api.sp(ctx, T, 'gull', x + 15, y + 34, 0.7); }, 10);
      ctx.restore();
    },
    // the gaps in the dock: the same sea, with foam at the dock's edge
    drop(ctx, dr, px, T, api) {
      const b = api.bbox(dr);
      let seed = (b.x0 * 7 + b.y0 * 13) | 0; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      ctx.save(); api.poly(ctx, dr); ctx.clip();
      water(ctx, b.x0, b.y0, b.x1, b.y1, r, px);
      ctx.fillStyle = 'rgba(63,140,189,.35)'; ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, 8);   // the dock's shadow on the water
      ctx.strokeStyle = 'rgba(233,246,253,.8)'; ctx.lineWidth = px(2.2);
      for (const yy of [b.y0 + 3, b.y1 - 3]) { ctx.beginPath(); for (let x = b.x0; x <= b.x1; x += 10) ctx.lineTo(x, yy + Math.sin(x * 0.4) * 1.6); ctx.stroke(); }
      ctx.restore();
      api.poly(ctx, dr); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
    // the shallows: clear water over sand, edge to edge (the live layer adds the drifting waves)
    slope(ctx, s, px, T, api) {
      ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();
      const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h); g.addColorStop(0, '#9fd3ee'); g.addColorStop(0.5, '#b9e1f2'); g.addColorStop(1, '#9fd3ee');
      ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);
      let seed = (s.x * 3 + s.y) | 0; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      ctx.fillStyle = 'rgba(230,201,159,.55)';   // sand ripples under the water
      for (let i = 0; i < (s.w * s.h) / 500; i++) { ctx.beginPath(); ctx.ellipse(s.x + r() * s.w, s.y + r() * s.h, 6 + r() * 8, 1.6, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = px(2);   // foam where it meets the boards
      for (const yy of (s.w >= s.h ? [s.y + 2, s.y + s.h - 2] : [])) { ctx.beginPath(); for (let x = s.x; x <= s.x + s.w; x += 8) ctx.lineTo(x, yy + Math.sin(x * 0.5) * 1.4); ctx.stroke(); }
      for (const xx of (s.w < s.h ? [s.x + 2, s.x + s.w - 2] : [])) { ctx.beginPath(); for (let y = s.y; y <= s.y + s.h; y += 8) ctx.lineTo(xx + Math.sin(y * 0.5) * 1.4, y); ctx.stroke(); }
      ctx.restore();
      return true;
    },
    // walls: a heavy dock timber with rope lashings
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, along = w >= hh, Lh = along ? w : hh;
      api.poly(ctx, b); ctx.fillStyle = C.wood; ctx.fill();
      ctx.save(); api.poly(ctx, b); ctx.clip();
      ctx.fillStyle = 'rgba(255,225,180,.3)'; if (along) ctx.fillRect(bb.x0, bb.y0, w, hh * 0.3); else ctx.fillRect(bb.x0, bb.y0, w * 0.3, hh);
      ctx.strokeStyle = C.woodLo; ctx.lineWidth = px(1.1);
      ctx.beginPath(); if (along) { ctx.moveTo(bb.x0 + 4, bb.y0 + hh * 0.55); ctx.bezierCurveTo(bb.x0 + w * 0.3, bb.y0 + hh * 0.4, bb.x0 + w * 0.6, bb.y0 + hh * 0.7, bb.x1 - 4, bb.y0 + hh * 0.55); } else { ctx.moveTo(bb.x0 + w * 0.55, bb.y0 + 4); ctx.bezierCurveTo(bb.x0 + w * 0.4, bb.y0 + hh * 0.3, bb.x0 + w * 0.7, bb.y0 + hh * 0.6, bb.x0 + w * 0.55, bb.y1 - 4); } ctx.stroke();
      for (let s = 26; s < Lh - 12; s += 52) {   // rope lashings
        for (let k = -2; k <= 2; k += 2) { ctx.beginPath(); if (along) { ctx.moveTo(bb.x0 + s + k - 2, bb.y0); ctx.lineTo(bb.x0 + s + k + 2, bb.y1); } else { ctx.moveTo(bb.x0, bb.y0 + s + k - 2); ctx.lineTo(bb.x1, bb.y0 + s + k + 2); } ctx.lineWidth = px(2.6); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.rope; ctx.stroke(); }
      }
      ctx.restore();
      api.poly(ctx, b); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
  };
})();
