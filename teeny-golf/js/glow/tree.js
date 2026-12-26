// Teeny Golf glow-up for the Treetop: its setting, gaps, moss and slope (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is a branch high in the tree. Round it: the canopy, layered sprays of pointed leaves in three greens with
// shade beneath, side branches growing out of the main branch, dapples of sunlight, and, placed per hole where the
// branch leaves room, a little birdhouse, shelf mushrooms, acorn clusters, a pinecone, a hanging lantern, a ladybird
// on a leaf and fireflies. The gaps look down through the leaves (no more see-through holes), moss is a soft
// tufted cushion, and the tipping slope is shaded bark leaning the way it pushes.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    deep: '#3f8a4a', deep2: '#4a9a52', mid: '#5fae5c', light: '#7cc46a', bright: '#9bd583', vein: 'rgba(40,90,45,.55)',
    bark: '#9a6846', barkHi: '#b98560', barkLo: '#7f5236', wood: '#dcae78', moss: '#8cc96a', mossHi: '#b4e08c', mossLo: '#5f9e4c',
    cap: '#c9874a', acorn: '#c98a4a', red: '#e8694f', yellow: '#f7c948', glow: 'rgba(255,240,160,.55)', cream: '#fff6e3', blue: '#8fc8ee',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };

  function leaf(ctx, x, y, L, a, col, lw) {   // one pointed leaf with a midrib
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.32, L, 0); ctx.quadraticCurveTo(L * 0.5, L * 0.32, 0, 0); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(46,90,50,.8)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L * 0.1, 0); ctx.lineTo(L * 0.85, 0); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.vein; ctx.stroke();
    ctx.restore();
  }
  function spray(ctx, x, y, R, r, lw, cols) {   // a spray of leaves fanning out from one point, with shade beneath
    ctx.beginPath(); ctx.ellipse(x + 4, y + 6, R * 1.05, R * 0.8, 0, 0, TAU); ctx.fillStyle = 'rgba(30,70,40,.22)'; ctx.fill();
    const n = 7 + Math.floor(r() * 4), a0 = r() * TAU;
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU + (r() - 0.5) * 0.4; leaf(ctx, x, y, R * (0.8 + r() * 0.35), a, cols[Math.floor(r() * cols.length)], lw); }
    for (let i = 0; i < 4; i++) { const a = r() * TAU; leaf(ctx, x, y, R * 0.6, a, cols[cols.length - 1], lw); }
  }
  function limb(ctx, x0, y0, x1, y1, w, lw) {   // a side branch, bark with a highlight
    const mx = (x0 + x1) / 2 + (y1 - y0) * 0.12, my = (y0 + y1) / 2 - (x1 - x0) * 0.12;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.lineCap = 'round';
    ctx.lineWidth = w + lw * 2; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = C.bark; ctx.stroke();
    ctx.lineWidth = w * 0.3; ctx.strokeStyle = C.barkHi; ctx.beginPath(); ctx.moveTo(x0, y0 - w * 0.2); ctx.quadraticCurveTo(mx, my - w * 0.2, x1, y1 - w * 0.2); ctx.stroke();
  }
  function birdhouse(ctx, x, y, lw) {   // 34 x 46
    ctx.beginPath(); ctx.moveTo(x + 17, y + 46); ctx.lineTo(x + 17, y + 38); ink(ctx, lw * 1.6);
    ctx.beginPath(); ctx.roundRect(x + 5, y + 14, 24, 25, 3); ctx.fillStyle = '#f2c77e'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 1, y + 16); ctx.lineTo(x + 17, y + 2); ctx.lineTo(x + 33, y + 16); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 17, y + 25, 4.5); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 17, y + 32); ctx.lineTo(x + 17, y + 35); ink(ctx, lw * 1.4);
  }
  function mushrooms(ctx, x, y, lw) {   // 30 x 24: shelf mushrooms
    for (const [dx, dy, w] of [[6, 4, 22], [3, 12, 26], [8, 19, 18]]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y + dy + 5); ctx.quadraticCurveTo(x + dx + w / 2, y + dy - 4, x + dx + w, y + dy + 5); ctx.closePath(); ctx.fillStyle = '#e9b27a'; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(x + dx + 3, y + dy + 4); ctx.quadraticCurveTo(x + dx + w / 2, y + dy - 1, x + dx + w - 3, y + dy + 4); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.cream; ctx.stroke();
    }
  }
  function acorns(ctx, x, y, lw) {   // 30 x 24: two acorns on a twig with a leaf
    leaf(ctx, x + 15, y + 6, 14, -0.4, C.light, lw * 0.7);
    for (const [dx, dy] of [[9, 12], [21, 13]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy + 4, 5, 6.5, 0, 0, TAU); ctx.fillStyle = C.acorn; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy - 1, 6, 3.6, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = C.barkLo; ctx.fill(); ink(ctx, lw);
    }
  }
  function pinecone(ctx, x, y, lw) {   // 18 x 26
    ctx.beginPath(); ctx.ellipse(x + 9, y + 14, 8, 12, 0, 0, TAU); ctx.fillStyle = C.barkHi; ctx.fill(); ink(ctx, lw);
    ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.barkLo; for (let i = 0; i < 4; i++) { const yy = y + 6 + i * 5; ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.quadraticCurveTo(x + 9, yy + 4, x + 16, yy); ctx.stroke(); }
  }
  function lantern(ctx, x, y, lw) {   // 20 x 44: a lantern hanging on a string
    circ(ctx, x + 10, y + 30, 13); ctx.fillStyle = C.glow; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 10, y + 20); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + 3, y + 21, 14, 18, 4); ctx.fillStyle = '#ffe39a'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 25); ctx.lineTo(x + 17, y + 25); ctx.moveTo(x + 3, y + 35); ctx.lineTo(x + 17, y + 35); ink(ctx, lw * 0.7);
  }
  function ladybird(ctx, x, y, lw) {   // 28 x 22: a ladybird on a leaf
    leaf(ctx, x + 2, y + 12, 26, -0.2, C.bright, lw * 0.8);
    circ(ctx, x + 15, y + 10, 5); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 15, y + 5); ctx.lineTo(x + 15, y + 15); ink(ctx, lw * 0.6);
    circ(ctx, x + 19, y + 8, 2.4); ctx.fillStyle = OUT; ctx.fill(); for (const [dx, dy] of [[-2.5, -1], [2.5, 2], [-2, 3]]) { circ(ctx, x + 15 + dx, y + 10 + dy, 1); ctx.fill(); }
  }
  function firefly(ctx, x, y) { circ(ctx, x, y, 6); ctx.fillStyle = 'rgba(255,240,150,.35)'; ctx.fill(); circ(ctx, x, y, 2); ctx.fillStyle = '#fff2a0'; ctx.fill(); }

  function canopy(ctx, x0, y0, x1, y1, r, lw, n) {   // leaves filling an area (the setting, and the view down through a gap)
    ctx.fillStyle = C.deep; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const cols = [[C.deep2, C.mid], [C.mid, C.light], [C.light, C.bright]];
    for (const layer of cols) for (let i = 0; i < n; i++) spray(ctx, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 14 + r() * 12, r, lw * 0.7, layer);
  }

  KIT_ART.glow.tree = {
    setting(ctx, h, px, T, api) {
      const lw = px(1.6), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.save(); ctx.clip();
      canopy(ctx, 0, 0, 360, 600, r, lw, 26);
      // side branches growing out from the main branch into the leaves
      const C0 = h.course; let tries = 0, made = 0;
      while (made < 3 && tries++ < 40) {
        const i = Math.floor(r() * C0.length), [ax, ay] = C0[i], [bx, by] = C0[(i + 1) % C0.length], t = 0.2 + r() * 0.6;
        const sx = ax + (bx - ax) * t, sy = ay + (by - ay) * t, side = sx < 180 ? -1 : 1, ex = sx + side * (50 + r() * 60), ey = sy - 30 - r() * 50;
        if (ex < 12 || ex > 348 || ey < 12 || !L.free(ex, ey, 10)) continue;
        limb(ctx, sx - side * 6, sy, ex, ey, 8, lw); for (let k = 0; k < 2; k++) spray(ctx, ex + (r() - 0.5) * 10, ey + (r() - 0.5) * 10, 16, r, lw * 0.7, [C.mid, C.light, C.bright]); made++;
      }
      // dapples of sunlight
      for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(r() * 360, r() * 600, 8 + r() * 14, 4 + r() * 7, r() * 3, 0, TAU); ctx.fillStyle = 'rgba(255,250,200,.13)'; ctx.fill(); }
      api.poly(ctx, h.course); ctx.lineWidth = px(16); ctx.strokeStyle = 'rgba(25,60,35,.25)'; ctx.stroke();   // the branch's shade on the leaves
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ink(ctx, px(2.5));
      L.place(36, 48, (x, y) => birdhouse(ctx, x, y, lw), 10);
      L.place(22, 46, (x, y) => lantern(ctx, x, y, lw), 10);
      for (let i = 0; i < 2; i++) L.place(32, 26, (x, y) => mushrooms(ctx, x, y, lw), 8);
      for (let i = 0; i < 2; i++) L.place(32, 26, (x, y) => acorns(ctx, x, y, lw), 8);
      L.place(20, 28, (x, y) => pinecone(ctx, x, y, lw), 8);
      L.place(30, 24, (x, y) => ladybird(ctx, x, y, lw), 8);
      if (api.has(T, 'blossom')) for (let i = 0; i < 4; i++) L.place(20, 20, (x, y) => api.sp(ctx, T, 'blossom', x + 10, y + 10, 0.8), 6);
      for (let i = 0; i < 7; i++) L.place(14, 14, (x, y) => firefly(ctx, x + 7, y + 7), 6);
      ctx.restore();
    },
    // the gaps: looking down through the leaves, with the cut ends of the branch either side
    drop(ctx, dr, px, T, api) {
      const b = api.bbox(dr), lw = px(1.6);
      let seed = (b.x0 * 7 + b.y0 * 13) | 0; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      ctx.save(); api.poly(ctx, dr); ctx.clip();
      canopy(ctx, b.x0, b.y0, b.x1, b.y1, r, lw, Math.max(3, Math.round((b.x1 - b.x0) / 40)));
      ctx.fillStyle = 'rgba(20,50,30,.28)'; ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);   // it is further down, so a little darker
      ctx.restore();
      // bark ends where the branch breaks off
      for (const yy of [b.y0, b.y1]) { ctx.beginPath(); ctx.moveTo(b.x0, yy); ctx.lineTo(b.x1, yy); ctx.lineWidth = px(5); ctx.strokeStyle = C.barkLo; ctx.stroke(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke(); }
      return true;
    },
    // moss: a soft cushion with tufts, over exactly the area that slows the ball
    slow(ctx, s, px, T, api) {
      let seed = (s.x * 5 + s.y * 3) | 0; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      const cx = s.r ? s.x : s.x + s.w / 2, cy = s.r ? s.y : s.y + s.h / 2, rx = s.r || s.w / 2, ry = s.r || s.h / 2;
      ctx.save();
      ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, w = 0.95 + 0.05 * Math.sin(a * 7 + s.x); ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w); } ctx.closePath();
      const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, 2, cx, cy, Math.max(rx, ry)); g.addColorStop(0, C.mossHi); g.addColorStop(0.7, C.moss); g.addColorStop(1, C.mossLo);
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = 'rgba(60,110,50,.8)'; ctx.stroke();
      ctx.clip();
      for (let i = 0; i < (rx * ry) / 22; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.9, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; ctx.beginPath(); ctx.moveTo(x - 2, y + 1.5); ctx.lineTo(x, y - 2.5); ctx.lineTo(x + 2, y + 1.5); ctx.lineWidth = px(1); ctx.strokeStyle = r() < 0.5 ? C.mossLo : C.mossHi; ctx.stroke(); }
      ctx.restore();
      return true;
    },
    // the tipping slope: the bark shaded darker toward the side it leans to (the live layer keeps its moving arrows)
    slope(ctx, s, px, T, api) {
      const ang = Math.atan2(s.ay, s.ax), ux = Math.cos(ang), uy = Math.sin(ang), cx = s.x + s.w / 2, cy = s.y + s.h / 2, R = Math.max(s.w, s.h) / 2;
      const g = ctx.createLinearGradient(cx - ux * R, cy - uy * R, cx + ux * R, cy + uy * R);
      g.addColorStop(0, 'rgba(255,240,210,.16)'); g.addColorStop(1, 'rgba(110,70,40,.26)');
      ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = 'rgba(110,70,40,.3)'; ctx.lineWidth = px(1.2);
      for (const e of [0, 1]) { ctx.beginPath(); ctx.moveTo(s.x, s.y + e * s.h); ctx.lineTo(s.x + s.w, s.y + e * s.h); ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]); }
      return true;
    },
  };
})();
