// Teeny Golf glow-up for the toys world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the felt play mat on the toy shop's honey floorboards. Round it, where the course leaves room: a boxed train,
// a stack of blocks, a rocking horse, plushies, a beach ball, a stacking-ring toy, a little car, crayons, a spinning top and letter
// blocks. The ball pit fills exactly its own patch. Each hole keeps its own layout (seeded by its name).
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

  const C = { floor: '#e8c48f', floor2: '#e1b980', floor3: '#efcf9c', seam: '#c99a62', red: '#e8694f', yellow: '#f6c26b', blue: '#7fb2e5', green: '#8fcf8a', pink: '#f4a6bd', lilac: '#b9a3e3', cream: '#fffaf3', wood: '#d9a774' };
  const BALLS = [C.red, C.yellow, C.blue, C.green, C.pink, C.lilac];
  function ball(ctx, x, y, lw) {   // 30 x 30: a beach ball, seen from above
    const cx = x + 15, cy = y + 15;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 13, (i / 6) * TAU, ((i + 1) / 6) * TAU); ctx.closePath(); ctx.fillStyle = i % 2 ? C.cream : BALLS[i % 3 * 1 + (i > 2 ? 1 : 0)]; ctx.fill(); }
    disc(ctx, cx, cy, 13, 'transparent', lw); disc(ctx, cx, cy, 3, C.cream, lw * 0.7);
  }
  function rings(ctx, x, y, lw) {   // 34 x 34: a stacking-ring toy from above
    const cx = x + 17, cy = y + 17;
    [[15, C.red], [12, C.yellow], [9, C.green], [6, C.blue]].forEach(([rad, c]) => disc(ctx, cx, cy, rad, c, lw * 0.8));
    disc(ctx, cx, cy, 3, C.wood, lw * 0.8);
  }
  function car(ctx, x, y, lw) {   // 42 x 26: a little toy car from above
    for (const [wx, wy] of [[8, 1], [30, 1], [8, 19], [30, 19]]) { rr(ctx, x + wx, y + wy, 8, 6, 2); ctx.fillStyle = '#6b5a52'; ctx.fill(); ink(ctx, lw * 0.7); }
    rr(ctx, x + 2, y + 4, 38, 18, 8); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 14, y + 7, 14, 12, 4); ctx.fillStyle = '#d8ecf8'; ctx.fill(); ink(ctx, lw * 0.8);
    disc(ctx, x + 37, y + 9, 1.8, C.yellow, 0); disc(ctx, x + 37, y + 17, 1.8, C.yellow, 0);
  }
  function crayons(ctx, x, y, lw) {   // 40 x 32: a box of crayons with two out
    rr(ctx, x + 2, y + 10, 26, 20, 3); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw);
    [C.red, C.blue, C.green, C.lilac].forEach((c, i) => { rr(ctx, x + 5 + i * 5.6, y + 3, 4.6, 10, 2); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw * 0.6); });
    rr(ctx, x + 4, y + 16, 22, 6, 2); ctx.fillStyle = C.green; ctx.fill();
    for (const [dx, dy, c, a] of [[33, 10, C.pink, 0.6], [32, 22, C.red, -0.3]]) { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(a); rr(ctx, -2.5, -8, 5, 16, 2); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw * 0.6); ctx.restore(); }
  }
  function top(ctx, x, y, lw) {   // 28 x 28: a spinning top from above
    const cx = x + 14, cy = y + 14;
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 12, (i / 8) * TAU, ((i + 1) / 8) * TAU); ctx.closePath(); ctx.fillStyle = i % 2 ? C.pink : C.lilac; ctx.fill(); }
    disc(ctx, cx, cy, 12, 'transparent', lw); disc(ctx, cx, cy, 3.5, C.wood, lw * 0.8);
  }
  function abc(ctx, x, y, lw, r) {   // 38 x 34: two letter blocks
    [[0, 4, C.red, 'A', -0.12], [17, 0, C.blue, 'B', 0.1]].forEach(([dx, dy, c, t, a]) => {
      ctx.save(); ctx.translate(x + dx + 10, y + dy + 15); ctx.rotate(a);
      rr(ctx, -10, -10, 20, 20, 3); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw);
      rr(ctx, -6.5, -6.5, 13, 13, 2); ctx.fillStyle = C.cream; ctx.fill();
      ctx.fillStyle = c; ctx.font = '700 11px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 0, 0.5);
      ctx.restore();
    });
  }
  function star(ctx, x, y, lw, r) { if (r() < 0.5) { disc(ctx, x, y, 2.2, BALLS[Math.floor(r() * 6)], lw * 0.5); } }
  KIT_ART.glow.toys = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // the shop floor: honey boards laid in a brick bond, each board a touch lighter or darker
        ground(c, hh, lw, r) {
          for (let y = 0, row = 0; y < 600; y += 22, row++) for (let x = -((row % 2) * 45); x < 360; x += 90) {
            c.fillStyle = [C.floor, C.floor2, C.floor3][Math.floor(r() * 3)]; c.fillRect(x, y, 90, 22);
            c.strokeStyle = C.seam; c.lineWidth = lw * 0.7; c.strokeRect(x, y, 90, 22);
          }
        },
        pieces: [[52, 38, 'boxed-train'], [40, 56, 'block-stack'], [46, 62, 'rocking-horse'], [34, 34, 'plush-a'], [34, 34, 'plush-b'], [34, 34, 'plush-c'],
          [30, 30, ball], [34, 34, rings], [42, 26, car], [40, 32, crayons], [28, 28, top], [38, 34, abc]],
        extra: [[24, 18, 'bow', 2], [30, 30, ball, 1], [28, 28, top, 1]],
        scatter: star, nScatter: 24,
      });
    },
    // the ball pit, filling exactly its patch of floor: a soft padded rim and balls all the way to the corners
    slow(ctx, s, px, T) {
      if (s.r) return false;
      const lw = px(1.8), r = ((n) => () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296))((s.x * 7 + s.y) | 0);
      rr(ctx, s.x, s.y, s.w, s.h, 16); ctx.fillStyle = '#cfe3f2'; ctx.fill();
      ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 16); ctx.clip();
      for (let y = s.y + 8, row = 0; y < s.y + s.h + 8; y += 14, row++) for (let x = s.x + 8 + (row % 2) * 7; x < s.x + s.w + 8; x += 15) {
        const bx = x + (r() - 0.5) * 3, by = y + (r() - 0.5) * 3;
        disc(ctx, bx, by, 7, BALLS[Math.floor(r() * 6)], lw * 0.55);
        ctx.beginPath(); ctx.arc(bx - 2.2, by - 2.2, 1.8, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
      }
      ctx.restore();
      rr(ctx, s.x, s.y, s.w, s.h, 16); ctx.lineWidth = 6; ctx.strokeStyle = C.blue; ctx.stroke(); ink(ctx, lw);
      rr(ctx, s.x + 3, s.y + 3, s.w - 6, s.h - 6, 13); ink(ctx, lw * 0.6);
      return true;
    },
  };
})();
