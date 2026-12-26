// Teeny Golf glow-up for the sea world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Underwater Aquarium: the course is the sandy floor of the tank. Round it, where the course leaves room: the little castle
// ornament, seaweed, starfish, a treasure chest, rocks, coral, goldfish, shells, a conch, sea grass and coloured gravel. The
// reef walls are rock ledges with barnacles and coral. Each hole keeps its own layout (seeded by its name).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  // one of the artist's pieces, fitted (whole, aspect kept) into the box x, y, w, h; false if it isn't there
  function fit(ctx, T, api, k, x, y, w, h) {
    const p = api.SP[T.id] && api.SP[T.id][k]; if (!p) return false;
    const s = Math.min(w / p.w, h / p.h), dw = p.w * s, dh = p.h * s;
    ctx.drawImage(p.im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return true;
  }
  // a gap or water band inside the course, as the strip it belongs to: across the board, or top to bottom
  function aisle(dr, api) {
    const b = api.bbox(dr), wide = b.x1 - b.x0 >= b.y1 - b.y0;
    return wide ? { x0: 0, y0: b.y0, x1: 360, y1: b.y1, wide } : { x0: b.x0, y0: 0, x1: b.x1, y1: 600, wide };
  }
  // The setting: the ground (clipped to the board), then the pieces, each placed only in free space round the course
  // (16 from its edge, so clear of the rails), the bigger ones first; a piece that won't fit lying across may fit turned
  // a quarter along a narrow side. pieces: [w, h, draw] or [w, h, 'sprite-key']; extra: [w, h, draw, count].
  function setting(ctx, h, px, T, api, o) {
    const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]].concat(((h.decor && h.decor.props) || []).map((p) => [p.x, p.y, 34]), o.keep ? o.keep(h) : []);
    const L = api.layout(h, keep), r = L.rnd;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
    o.ground(ctx, h, lw, r, L);
    ctx.restore();
    rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    if (o.taken) for (const q of o.taken(h)) L.taken.push(q);
    const draw = (f) => (typeof f === 'string' ? (c, x, y, w, hh) => fit(c, T, api, f, x, y, w, hh) : (c, x, y, w, hh) => f(c, x, y, lw, r, T, api, w, hh));
    const put = (w, hh, f) => { const d = draw(f); return L.place(w, hh, (x, y) => d(ctx, x, y, w, hh), 16)
      || (w !== hh && typeof f !== 'string' && !o.upright && L.place(hh, w, (x, y) => { ctx.save(); ctx.translate(x + hh, y); ctx.rotate(Math.PI / 2); d(ctx, 0, 0, w, hh); ctx.restore(); }, 16)); };
    const big = o.pieces.slice();
    for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
    for (const [w, hh, f] of big) put(w, hh, f);
    for (const [w, hh, f, n] of o.extra || []) for (let i = 0; i < n; i++) put(w, hh, f);
    if (o.scatter) for (let i = 0; i < (o.nScatter || 30); i++) { const x = 10 + r() * 340, y = 10 + r() * 580; if (L.free(x, y, 16) && !L.taken.some((q) => x > q[0] - 3 && x < q[2] + 3 && y > q[1] - 3 && y < q[3] + 3)) o.scatter(ctx, x, y, lw, r); }
    ctx.restore();
  }

  const C = { sand: '#e6cf9e', sand2: '#ecd3a0', ripple: '#dcbd86', water: 'rgba(120,200,215,.18)', rock: '#a39a90', rockHi: '#c2b9ae', rockLo: '#8a8178', pink: '#f4a6bd', coral: '#f29a7a', yellow: '#f6c26b', teal: '#6fc2b8', blue: '#7fb2e5', cream: '#fffaf3', lilac: '#b9a3e3', grass: '#6fb27a', grassHi: '#93cf8f', castle: '#e7d6c0', castleLo: '#cdb79c' };
  const PEB = ['#f4a6bd', '#9cc9ea', '#f6c26b', '#a6d98c', '#b9a3e3', '#fffaf3'];
  function shell(ctx, x, y, lw, r) {   // 26 x 24: a scallop shell
    const cx = x + 13, by = y + 22;
    ctx.beginPath(); ctx.moveTo(cx, by); ctx.lineTo(x + 1, y + 10); ctx.quadraticCurveTo(cx, y - 6, x + 25, y + 10); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ink(ctx, lw);
    ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OUT; for (const t of [-0.5, -0.17, 0.17, 0.5]) { ctx.beginPath(); ctx.moveTo(cx, by); ctx.lineTo(cx + t * 22, y + 4 + Math.abs(t) * 6); ctx.stroke(); }
    rr(ctx, cx - 4, by - 3, 8, 4, 2); ctx.fillStyle = C.pink; ctx.fill(); ink(ctx, lw * 0.7);
  }
  function conch(ctx, x, y, lw) {   // 34 x 22: a spiral conch
    ctx.beginPath(); ctx.moveTo(x + 2, y + 12); ctx.quadraticCurveTo(x + 10, y + 1, x + 24, y + 3); ctx.quadraticCurveTo(x + 34, y + 8, x + 30, y + 16); ctx.quadraticCurveTo(x + 18, y + 22, x + 2, y + 12); ctx.closePath(); ctx.fillStyle = '#f6d3b0'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.arc(x + 25, y + 10, 4, 0, Math.PI * 1.6); ctx.lineWidth = lw * 0.7; ctx.stroke();
    for (const t of [10, 15]) { ctx.beginPath(); ctx.moveTo(x + t, y + 5); ctx.lineTo(x + t + 2, y + 16); ctx.stroke(); }
  }
  function castle(ctx, x, y, lw) {   // 40 x 52: the little aquarium castle ornament
    rr(ctx, x + 4, y + 20, 32, 30, 2); ctx.fillStyle = C.castle; ctx.fill(); ink(ctx, lw);
    for (const tx of [x + 1, x + 27]) { rr(ctx, tx, y + 8, 12, 42, 2); ctx.fillStyle = C.castle; ctx.fill(); ink(ctx, lw); for (let k = 0; k < 2; k++) { rr(ctx, tx + k * 7, y + 3, 5, 6, 1); ctx.fill(); ink(ctx, lw * 0.8); } }
    ctx.beginPath(); ctx.moveTo(x + 14, y + 50); ctx.lineTo(x + 14, y + 38); ctx.arc(x + 20, y + 38, 6, Math.PI, 0); ctx.lineTo(x + 26, y + 50); ctx.closePath(); ctx.fillStyle = '#6b5a52'; ctx.fill(); ink(ctx, lw * 0.8);
    for (const wx of [x + 5, x + 31]) { rr(ctx, wx, y + 16, 4, 7, 2); ctx.fillStyle = '#6b5a52'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x + 7, y + 3); ctx.lineTo(x + 7, y - 4); ctx.lineTo(x + 13, y - 2); ctx.lineTo(x + 7, y); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.fillStyle = C.coral; ctx.fill(); ctx.stroke();
  }
  function grass(ctx, x, y, lw, r, T, api, w, h) {   // a tuft of sea grass (w x h)
    const n = 4;
    for (let i = 0; i < n; i++) { const bx = x + 4 + (i * (w - 8)) / (n - 1), top = y + 2 + r() * h * 0.3; ctx.beginPath(); ctx.moveTo(bx - 3, y + h); ctx.quadraticCurveTo(bx - 6 + r() * 12, (top + y + h) / 2, bx, top); ctx.quadraticCurveTo(bx + 4, (top + y + h) / 2, bx + 3, y + h); ctx.closePath(); ctx.fillStyle = i % 2 ? C.grass : C.grassHi; ctx.fill(); ink(ctx, lw * 0.8); }
  }
  function pebbles(ctx, x, y, lw, r) { if (r() < 0.6) oval(ctx, x, y, 2.6 + r() * 1.6, 2 + r(), PEB[Math.floor(r() * PEB.length)], lw * 0.5); }
  KIT_ART.glow.sea = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // the tank's bed round the course: soft sand with ripples, and coloured gravel
        ground(c, hh, lw, r) {
          c.fillStyle = C.sand2; c.fillRect(0, 0, 360, 600);
          c.strokeStyle = C.ripple; c.lineWidth = lw;
          for (let y = 14; y < 600; y += 26) for (let x = (y / 26 % 2) * 30 - 20; x < 360; x += 60) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y - 5, x + 30, y); c.quadraticCurveTo(x + 45, y + 5, x + 60, y); c.stroke(); }
        },
        pieces: [[40, 52, castle], [36, 70, 'seaweed'], [30, 60, 'seaweed'], [34, 34, 'starfish'], [44, 36, 'treasure'], [40, 34, 'rock'], [40, 40, 'coral'], [36, 36, 'fish-front-a'], [36, 36, 'fish-front-b'],
          [26, 24, shell], [34, 22, conch], [40, 30, grass]],
        extra: [[26, 24, shell, 2], [40, 28, grass, 3], [30, 30, 'starfish', 1], [36, 36, 'fish-front-c', 1], [30, 54, 'seaweed', 2]],
        scatter: pebbles, nScatter: 60,
        upright: true,
      });
    },
    // the reef walls: a ledge of grey rock with barnacles and little tufts of coral along its top
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, lw = px(2), along = w >= hh;
      const R = ((n) => () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296))((bb.x0 * 13 + bb.y0) | 0);
      rr(ctx, bb.x0, bb.y0, w, hh, Math.min(8, Math.min(w, hh) / 2)); ctx.fillStyle = C.rock; ctx.fill();
      ctx.save(); rr(ctx, bb.x0, bb.y0, w, hh, Math.min(8, Math.min(w, hh) / 2)); ctx.clip();
      ctx.fillStyle = C.rockHi; if (along) ctx.fillRect(bb.x0, bb.y0, w, hh * 0.35); else ctx.fillRect(bb.x0, bb.y0, w * 0.35, hh);
      const L = along ? w : hh;
      for (let s = 8; s < L - 4; s += 9 + R() * 8) { const x = along ? bb.x0 + s : bb.x0 + w * (0.3 + R() * 0.4), y = along ? bb.y0 + hh * (0.35 + R() * 0.4) : bb.y0 + s; oval(ctx, x, y, 2.4 + R() * 1.6, 1.8 + R(), R() < 0.3 ? C.cream : C.rockLo, 0); }
      ctx.restore();
      rr(ctx, bb.x0, bb.y0, w, hh, Math.min(8, Math.min(w, hh) / 2)); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
      // coral nubs along the edge
      for (let s = 12; s < L - 8; s += 22 + R() * 12) {
        const x = along ? bb.x0 + s : bb.x0 + 3, y = along ? bb.y0 + 3 : bb.y0 + s, col = [C.pink, C.coral, C.yellow, C.lilac][Math.floor(R() * 4)];
        disc(ctx, x, y, 3.6, col, lw * 0.6); disc(ctx, x + (along ? 4 : 2), y + (along ? 1 : 4), 2.6, col, lw * 0.6);
      }
      return true;
    },
  };
})();
