// Teeny Golf glow-up for the music world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Music Room: the course is the wooden stage floor. Round it, where the course leaves room, on a raspberry carpet with a
// woven diamond motif: the artist's instruments, a gramophone, a music stand, a metronome, a drum, sheet music, a tambourine,
// maracas, a triangle and songbooks. The wall bars are low shelves of songbooks. Each hole keeps its own layout (seeded by its name).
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

  const C = { carpet: '#a9585e', carpet2: '#9e4f56', motif: '#c97a74', motifHi: '#f0c9a0', border: '#7f3c44', cream: '#fffaf3', paper: '#fbf3e2', ink2: '#6b5a52', yellow: '#f6c26b', red: '#e8694f', blue: '#7fb2e5', green: '#8fcf8a', pink: '#f4a6bd', wood: '#c9925e', woodLo: '#8a5638', woodHi: '#d9a774', lilac: '#b9a3e3' };
  const BOOK = [C.red, C.blue, C.green, C.yellow, C.lilac, C.pink, '#e8a37a'];
  function sheet(ctx, x, y, lw, r) {   // 30 x 38: a page of sheet music, a touch askew
    ctx.save(); ctx.translate(x + 15, y + 19); ctx.rotate((r() - 0.5) * 0.4);
    rr(ctx, -13, -17, 26, 34, 2); ctx.fillStyle = C.paper; ctx.fill(); ink(ctx, lw);
    ctx.lineWidth = lw * 0.45; ctx.strokeStyle = C.ink2;
    for (const sy of [-11, 2]) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-9, sy + k * 2.4); ctx.lineTo(9, sy + k * 2.4); ctx.stroke(); }
    for (const [nx, ny] of [[-5, -8], [1, -6], [6, -9], [-3, 5], [4, 7]]) disc(ctx, nx, ny, 1.4, C.ink2, 0);
    ctx.restore();
  }
  function tambourine(ctx, x, y, lw) {   // 34 x 34
    disc(ctx, x + 17, y + 17, 15, C.woodHi, lw); disc(ctx, x + 17, y + 17, 11, C.cream, lw * 0.8);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rr(ctx, x + 17 + Math.cos(a) * 13 - 3, y + 17 + Math.sin(a) * 13 - 2, 6, 4, 1.5); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw * 0.6); }
    ctx.beginPath(); ctx.moveTo(x + 11, y + 13); ctx.lineTo(x + 23, y + 21); ctx.lineWidth = 3; ctx.strokeStyle = C.red; ctx.stroke();
  }
  function maracas(ctx, x, y, lw) {   // 36 x 40: a crossed pair of maracas
    for (const [a, c] of [[-0.45, C.green], [0.45, C.pink]]) {
      ctx.save(); ctx.translate(x + 18, y + 24); ctx.rotate(a);
      rr(ctx, -2.5, 0, 5, 16, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
      oval(ctx, 0, -8, 8, 11, c, lw); ctx.beginPath(); ctx.ellipse(0, -8, 8, 3, 0, 0, TAU); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.yellow; ctx.stroke();
      ctx.restore();
    }
  }
  function triangle(ctx, x, y, lw) {   // 34 x 36: a triangle and its beater
    ctx.beginPath(); ctx.moveTo(x + 15, y + 3); ctx.lineTo(x + 29, y + 31); ctx.lineTo(x + 4, y + 31); ctx.lineTo(x + 12, y + 9); ctx.lineWidth = lw * 2.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = C.yellow; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 20, y + 35); ctx.lineTo(x + 34, y + 22); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function songbooks(ctx, x, y, lw) {   // 40 x 30: a small stack of songbooks
    [[2, 18, 36, C.blue], [5, 10, 32, C.red], [3, 2, 34, C.yellow]].forEach(([dx, dy, w, c]) => { rr(ctx, x + dx, y + dy, w, 9, 2); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw); rr(ctx, x + dx + w - 6, y + dy + 1.5, 4, 6, 1); ctx.fillStyle = C.cream; ctx.fill(); });
  }
  function notes(ctx, x, y, lw, r) { if (r() < 0.35) { const c = [C.motifHi, C.cream][Math.floor(r() * 2)]; disc(ctx, x, y + 4, 2.4, c, 0); ctx.beginPath(); ctx.moveTo(x + 2.2, y + 4); ctx.lineTo(x + 2.2, y - 4); ctx.lineTo(x + 5, y - 2); ctx.lineWidth = 1.4; ctx.strokeStyle = c; ctx.stroke(); } }
  KIT_ART.glow.music = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // a wall-to-wall carpet round the stage floor: warm raspberry with a small woven diamond motif and a deep border
        ground(c, hh, lw, r) {
          c.fillStyle = C.carpet; c.fillRect(0, 0, 360, 600);
          for (let y = 18, row = 0; y < 600; y += 30, row++) for (let x = 18 + (row % 2) * 15; x < 360; x += 30) {
            c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 5, y); c.lineTo(x, y + 5); c.lineTo(x - 5, y); c.closePath(); c.fillStyle = C.motif; c.fill();
            disc(c, x, y, 1.4, C.motifHi, 0);
          }
          rr(c, 7, 7, 346, 586, 12); c.lineWidth = 6; c.strokeStyle = C.border; c.stroke();
          rr(c, 13, 13, 334, 574, 9); c.lineWidth = 1.6; c.strokeStyle = C.motifHi; c.stroke();
        },
        pieces: [[36, 46, 'inst-a'], [36, 46, 'inst-b'], [36, 46, 'inst-c'], [36, 46, 'inst-d'], [36, 46, 'inst-e'], [36, 46, 'inst-f'], [36, 46, 'inst-g'], [36, 46, 'inst-h'], [36, 46, 'inst-i'],
          [34, 44, 'metronome'], [36, 36, 'drum'], [36, 46, 'gramophone'], [30, 46, 'stand'], [30, 38, sheet], [34, 34, tambourine], [36, 40, maracas], [34, 36, triangle], [36, 30, songbooks]],
        extra: [[30, 38, sheet, 1], [26, 26, 'notes', 2]],
        scatter: notes, nScatter: 40, upright: true,
      });
    },
    // the wall bars: low shelves of songbooks, every spine its own colour, on a polished wooden plank
    block(ctx, b, px, T, api) {
      const q = api.bbox(b), w = q.x1 - q.x0, hh = q.y1 - q.y0, lw = px(2), along = w >= hh, L = along ? w : hh, D = along ? hh : w;
      let n = (q.x0 * 31 + q.y0 * 7) | 0; const R = () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296);
      ctx.save(); ctx.translate(q.x0, q.y0); if (!along) { ctx.translate(w, 0); ctx.rotate(Math.PI / 2); }
      rr(ctx, 0, 0, L, D, 4); ctx.fillStyle = C.woodLo; ctx.fill();
      ctx.save(); rr(ctx, 0, 0, L, D, 4); ctx.clip();
      for (let s = 3; s < L - 3;) { const bw = 8 + Math.floor(R() * 5); if (s + bw > L - 3) break; rr(ctx, s, 2.5, bw, D - 5, 1.2); ctx.fillStyle = BOOK[Math.floor(R() * BOOK.length)]; ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = 'rgba(255,250,243,.7)'; ctx.fillRect(s + 1.2, D / 2 - 1, bw - 2.4, 2); s += bw + 0.8; }
      ctx.restore();
      rr(ctx, 0, 0, L, D, 4); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.restore();
      return true;
    },
  };
})();
