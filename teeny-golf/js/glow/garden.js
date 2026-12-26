// Teeny Golf glow-up for the garden world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Greenhouse Garden: the course is the paved path in the greenhouse. Round it, where the course leaves room, on raked pea
// gravel: a watering can, a trowel, seedlings, potted plants, a seed tray, a compost sack, stepping stones, flowers, fallen
// leaves and the odd beetle. The soft soil beds fill exactly their patch. Each hole keeps its own layout (seeded by its name).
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

  const C = { gravel: '#e7dcc4', gravel2: '#d9ccb0', stone: '#efe6d2', edge: '#c9b796', soil: '#9c7452', soilLo: '#86603f', soilHi: '#b48a64', leaf: '#7cc46a', leafLo: '#5fa65a', pot: '#d98a5f', potHi: '#e8a37a', red: '#e8694f', yellow: '#f6c26b', pink: '#f4a6bd', cream: '#fffaf3', lilac: '#b9a3e3', wood: '#c9925e' };
  function sprout(ctx, x, y, lw, s = 1) {   // a two-leaf seedling at x, y
    ctx.beginPath(); ctx.moveTo(x, y + 3 * s); ctx.lineTo(x, y - 3 * s); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.stroke();
    oval(ctx, x - 3.4 * s, y - 4 * s, 3.6 * s, 2 * s, C.leaf, lw * 0.6, -0.5); oval(ctx, x + 3.4 * s, y - 4 * s, 3.6 * s, 2 * s, C.leaf, lw * 0.6, 0.5);
  }
  function potPlant(ctx, x, y, lw, r) {   // 34 x 40: a terracotta pot with a leafy plant
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; oval(ctx, x + 17 + Math.cos(a) * 9, y + 14 + Math.sin(a) * 9, 7, 4, i % 2 ? C.leaf : C.leafLo, lw * 0.7, a); }
    ctx.beginPath(); ctx.moveTo(x + 5, y + 20); ctx.lineTo(x + 29, y + 20); ctx.lineTo(x + 26, y + 39); ctx.lineTo(x + 8, y + 39); ctx.closePath(); ctx.fillStyle = C.pot; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 3, y + 18, 28, 6, 2); ctx.fillStyle = C.potHi; ctx.fill(); ink(ctx, lw);
  }
  function tray(ctx, x, y, lw) {   // 50 x 34: a seed tray of little sprouts
    rr(ctx, x + 1, y + 1, 48, 32, 4); ctx.fillStyle = '#6b5a52'; ctx.fill(); ink(ctx, lw);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { rr(ctx, x + 4 + i * 15, y + 4 + j * 14, 13, 12, 2); ctx.fillStyle = C.soil; ctx.fill(); sprout(ctx, x + 10.5 + i * 15, y + 12 + j * 14, lw, 0.9); }
  }
  function sack(ctx, x, y, lw) {   // 36 x 44: a sack of compost, flap folded
    ctx.beginPath(); ctx.moveTo(x + 4, y + 10); ctx.quadraticCurveTo(x + 2, y + 30, x + 5, y + 42); ctx.lineTo(x + 31, y + 42); ctx.quadraticCurveTo(x + 34, y + 30, x + 32, y + 10); ctx.closePath(); ctx.fillStyle = '#d9b98a'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 10); ctx.lineTo(x + 9, y + 2); ctx.lineTo(x + 27, y + 2); ctx.lineTo(x + 32, y + 10); ctx.closePath(); ctx.fillStyle = '#e8cfa6'; ctx.fill(); ink(ctx, lw);
    sprout(ctx, x + 18, y + 28, lw, 1.6);
  }
  function stones(ctx, x, y, lw) {   // 40 x 40: two round stepping stones
    oval(ctx, x + 12, y + 12, 11, 9, C.stone, lw); oval(ctx, x + 28, y + 29, 11, 9, C.stone, lw);
  }
  function flowers(ctx, x, y, lw, r, T, api) {   // 40 x 30: a little clump of flowers
    const ks = ['flower-a', 'flower-b', 'flower-c'];
    [[0, 6, 18], [14, 0, 20], [24, 10, 16]].forEach(([dx, dy, s], i) => { if (!fit(ctx, T, api, ks[(i + Math.floor(r() * 3)) % 3], x + dx, y + dy, s, s)) disc(ctx, x + dx + s / 2, y + dy + s / 2, s / 3, C.pink, lw); });
  }
  function gravel(ctx, x, y, lw, r) { if (r() < 0.5) oval(ctx, x, y, 2 + r() * 1.5, 1.5 + r(), r() < 0.5 ? C.gravel2 : C.stone, lw * 0.4); else if (r() < 0.25) sprout(ctx, x, y, lw, 0.8); }
  KIT_ART.glow.garden = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // the greenhouse floor round the paved course: raked pea gravel with a timber edging
        ground(c, hh, lw, r) {
          c.fillStyle = C.gravel; c.fillRect(0, 0, 360, 600);
          for (let i = 0; i < 520; i++) { c.beginPath(); c.ellipse(r() * 360, r() * 600, 1.4 + r() * 1.4, 1 + r(), r() * 3, 0, TAU); c.fillStyle = r() < 0.5 ? C.gravel2 : C.stone; c.fill(); }
          rr(c, 9, 9, 342, 582, 12); c.lineWidth = 5; c.strokeStyle = C.edge; c.stroke();
        },
        pieces: [[42, 46, 'watering-can'], [24, 50, 'trowel'], [50, 40, 'seedlings'], [34, 40, potPlant], [50, 34, tray], [36, 44, sack], [40, 40, stones], [40, 30, flowers], [36, 36, 'pot'], [28, 28, 'beetle-a'], [26, 26, 'beetle-c']],
        extra: [[34, 40, potPlant, 3], [40, 30, flowers, 3], [22, 18, 'leaf', 3], [26, 26, 'mushroom', 1], [40, 40, stones, 1]],
        scatter: gravel, nScatter: 30, upright: true,
      });
    },
    // the soft soil beds, filling exactly their patch: dug earth in a low timber frame, with rows of seedlings
    slow(ctx, s, px) {
      if (s.r) return false;
      const lw = px(1.8);
      rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
      rr(ctx, s.x + 5, s.y + 5, s.w - 10, s.h - 10, 6); ctx.fillStyle = C.soil; ctx.fill(); ink(ctx, lw * 0.7);
      ctx.save(); rr(ctx, s.x + 5, s.y + 5, s.w - 10, s.h - 10, 6); ctx.clip();
      const rows = Math.max(1, Math.round((s.h - 10) / 22));
      for (let k = 0; k < rows; k++) {
        const y = s.y + 5 + ((k + 0.5) * (s.h - 10)) / rows;
        ctx.beginPath(); ctx.moveTo(s.x + 8, y + 4); ctx.lineTo(s.x + s.w - 8, y + 4); ctx.lineWidth = 4; ctx.strokeStyle = C.soilLo; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x + 8, y - 3); ctx.lineTo(s.x + s.w - 8, y - 3); ctx.lineWidth = 2; ctx.strokeStyle = C.soilHi; ctx.stroke();
        for (let x = s.x + 18 + (k % 2) * 10; x < s.x + s.w - 12; x += 22) sprout(ctx, x, y + 1, lw);
      }
      ctx.restore();
      return true;
    },
  };
})();
