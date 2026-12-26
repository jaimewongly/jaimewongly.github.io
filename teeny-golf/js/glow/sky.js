// Teeny Golf glow-up for the sky world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Blimp Skyport: the course is the deck, floating in open sky. Round it, where the course leaves room: flat clouds,
// party balloons, a far-off blimp, parcels and luggage riding little clouds, a kite and a paper plane. Each hole keeps
// its own layout (seeded by its name).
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

  const C = { sky: '#cfe8f6', sky2: '#c3e1f3', wisp: 'rgba(255,255,255,.7)', cloud: '#fffaf3', cloudLo: '#e3eef6', red: '#e8694f', yellow: '#f6c26b', blue: '#7fb2e5', green: '#8fcf8a', pink: '#f4a6bd', cream: '#fffaf3', wood: '#d9a774' };
  // a soft flat cloud, one layered shape (no circles), w x h
  function puff(ctx, x, y, w, h, lw) {
    ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h);
    ctx.bezierCurveTo(x - w * 0.04, y + h * 0.5, x + w * 0.16, y + h * 0.22, x + w * 0.3, y + h * 0.42);
    ctx.bezierCurveTo(x + w * 0.34, y + h * 0.02, x + w * 0.62, y - h * 0.04, x + w * 0.66, y + h * 0.36);
    ctx.bezierCurveTo(x + w * 0.84, y + h * 0.16, x + w * 1.04, y + h * 0.5, x + w * 0.92, y + h);
    ctx.closePath(); ctx.fillStyle = C.cloud; ctx.fill(); if (lw) ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y + h * 0.86); ctx.lineTo(x + w * 0.8, y + h * 0.86); ctx.lineWidth = (lw || 1.6) * 1.6; ctx.strokeStyle = C.cloudLo; ctx.stroke();
  }
  function cloudBig(ctx, x, y, lw, r, T, api, w, h) { if (!fit(ctx, T, api, 'cloud-flat', x, y, w, h)) puff(ctx, x, y, w, h, lw); }
  function cloudSmall(ctx, x, y, lw, r, T, api, w, h) { puff(ctx, x, y, w, h, lw); }
  function crateCloud(ctx, x, y, lw, r, T, api) {   // 54 x 40: a parcel crate riding a little cloud
    if (!fit(ctx, T, api, 'crate', x + 15, y, 24, 24)) { rr(ctx, x + 15, y, 24, 24, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw); }
    puff(ctx, x, y + 16, 54, 24, lw);
  }
  function bagCloud(ctx, x, y, lw, r, T, api) {   // 54 x 40: luggage on a little cloud
    if (!fit(ctx, T, api, 'luggage', x + 12, y + 2, 30, 22)) { rr(ctx, x + 12, y + 4, 30, 20, 4); ctx.fillStyle = '#c9764f'; ctx.fill(); ink(ctx, lw); }
    puff(ctx, x, y + 16, 54, 24, lw);
  }
  function kite(ctx, x, y, lw, r) {   // 34 x 56: a diamond kite with a bowed tail
    const cx = x + 17;
    ctx.beginPath(); ctx.moveTo(cx, y + 26); ctx.bezierCurveTo(cx + 8, y + 34, cx - 8, y + 42, cx, y + 54); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.stroke();
    for (const by of [y + 36, y + 46]) { ctx.beginPath(); ctx.moveTo(cx - 5, by - 3); ctx.lineTo(cx + 5, by + 3); ctx.moveTo(cx - 5, by + 3); ctx.lineTo(cx + 5, by - 3); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.red; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx, y + 1); ctx.lineTo(x + 32, y + 13); ctx.lineTo(cx, y + 28); ctx.lineTo(x + 2, y + 13); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(cx, y + 1); ctx.lineTo(x + 32, y + 13); ctx.lineTo(cx, y + 13); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(cx, y + 13); ctx.lineTo(x + 2, y + 13); ctx.lineTo(cx, y + 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw * 0.8);
  }
  function plane(ctx, x, y, lw) {   // 40 x 22: a paper plane
    ctx.beginPath(); ctx.moveTo(x + 2, y + 12); ctx.lineTo(x + 38, y + 2); ctx.lineTo(x + 16, y + 20); ctx.closePath(); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 16, y + 20); ctx.lineTo(x + 18, y + 12); ctx.lineTo(x + 38, y + 2); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x + 2, y + 12); ctx.quadraticCurveTo(x - 2, y + 18, x + 1, y + 21); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.setLineDash([]);
  }
  KIT_ART.glow.sky = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // open sky all round the deck: a calm blue with thin flat wisps of cloud far below
        ground(c, hh, lw, r) {
          c.fillStyle = C.sky; c.fillRect(0, 0, 360, 600);
          for (let i = 0; i < 16; i++) { const x = r() * 360, y = r() * 600, w = 30 + r() * 60; c.beginPath(); c.ellipse(x, y, w / 2, 3 + r() * 3, 0, 0, TAU); c.fillStyle = C.wisp; c.fill(); }
        },
        pieces: [[70, 30, cloudBig], [56, 24, cloudSmall], [36, 60, 'balloon-a'], [36, 60, 'balloon-b'], [36, 60, 'balloon-c'], [74, 38, 'blimp-big'],
          [54, 40, crateCloud], [54, 40, bagCloud], [34, 56, kite], [40, 22, plane]],
        extra: [[40, 18, cloudSmall, 4], [34, 16, cloudSmall, 3]],
        upright: true,   // clouds and balloons float the right way up
      });
    },
  };
})();
