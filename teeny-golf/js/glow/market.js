// Teeny Golf glow-up for the market world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Lantern Night Market: the course is the lit market lane. Round it, where the course leaves room, on deep blue night
// cobbles with flat pools of lantern light: big lanterns, sky lanterns, noodles, fans, a sign, a goldfish in a bag, candy
// apples, a pinwheel, a crate of mandarins and skewers. The koi canal runs on past the course. Each hole keeps its own
// layout (seeded by its name).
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

  const C = { night: '#2f3d6c', cob: '#3b4a7c', cob2: '#35446f', cob3: '#425285', seam: '#28345c', pool: '#57679a', pool2: '#6676a6', water: '#3a8a8e', water2: '#4b9797', kerb: '#c68b56', red: '#e8694f', yellow: '#f6c26b', cream: '#fffaf3', pink: '#f4a6bd', green: '#8fcf8a', blue: '#7fb2e5', orange: '#f2a24f', wood: '#b9784a' };
  const bb = (p) => ({ x0: Math.min(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), y1: Math.max(...p.map((q) => q[1])) });
  function fishBag(ctx, x, y, lw) {   // 30 x 40: a goldfish in a bag of water, tied with a ribbon
    ctx.beginPath(); ctx.moveTo(x + 11, y + 8); ctx.quadraticCurveTo(x - 2, y + 22, x + 4, y + 34); ctx.quadraticCurveTo(x + 15, y + 42, x + 26, y + 34); ctx.quadraticCurveTo(x + 32, y + 22, x + 19, y + 8); ctx.closePath();
    ctx.fillStyle = 'rgba(190,230,245,.9)'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 22); ctx.quadraticCurveTo(x + 15, y + 19, x + 26, y + 22); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = '#8cc6dc'; ctx.stroke();
    oval(ctx, x + 14, y + 28, 5, 3.4, C.orange, lw * 0.6); ctx.beginPath(); ctx.moveTo(x + 19, y + 28); ctx.lineTo(x + 23, y + 25); ctx.lineTo(x + 23, y + 31); ctx.closePath(); ctx.fillStyle = C.orange; ctx.fill(); ink(ctx, lw * 0.6);
    ctx.beginPath(); ctx.moveTo(x + 11, y + 8); ctx.lineTo(x + 15, y + 3); ctx.lineTo(x + 19, y + 8); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
    oval(ctx, x + 11, y + 5, 3, 2, C.red, lw * 0.6, -0.5); oval(ctx, x + 19, y + 5, 3, 2, C.red, lw * 0.6, 0.5);
  }
  function apples(ctx, x, y, lw) {   // 34 x 40: three candy apples on sticks, standing in a little crate
    for (const [dx, dy] of [[8, 8], [17, 4], [26, 8]]) { ctx.beginPath(); ctx.moveTo(x + dx, y + dy + 8); ctx.lineTo(x + dx, y + dy - 2); ctx.lineWidth = lw; ctx.strokeStyle = '#e8cfa6'; ctx.stroke(); disc(ctx, x + dx, y + dy + 10, 7, C.red, lw); disc(ctx, x + dx - 2.4, y + dy + 8, 1.8, 'rgba(255,255,255,.7)', 0); }
    rr(ctx, x + 1, y + 22, 32, 17, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 30); ctx.lineTo(x + 31, y + 30); ctx.lineWidth = lw * 0.7; ctx.stroke();
  }
  function pinwheel(ctx, x, y, lw) {   // 30 x 48: a paper pinwheel on a stick
    const cx = x + 15, cy = y + 15;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, y + 47); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = OUT; ctx.stroke();
    [C.pink, C.yellow, C.blue, C.green].forEach((c, i) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate((i * Math.PI) / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13); ctx.quadraticCurveTo(11, -12, 12, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw * 0.8); ctx.restore(); });
    disc(ctx, cx, cy, 2.4, C.cream, lw * 0.6);
  }
  function crate(ctx, x, y, lw) {   // 44 x 34: a crate of mandarins
    rr(ctx, x + 1, y + 12, 42, 21, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    for (const [dx, dy] of [[8, 11], [18, 8], [28, 10], [37, 12], [13, 4], [24, 3]]) disc(ctx, x + dx, y + dy + 2, 5.4, C.orange, lw * 0.7);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 22); ctx.lineTo(x + 41, y + 22); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function skewers(ctx, x, y, lw) {   // 40 x 30: a plate of skewers
    oval(ctx, x + 20, y + 16, 19, 12, C.cream, lw);
    for (let i = 0; i < 3; i++) { const yy = y + 9 + i * 7; ctx.beginPath(); ctx.moveTo(x + 6, yy + 2); ctx.lineTo(x + 34, yy - 2); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#c9a070'; ctx.stroke(); for (let k = 0; k < 3; k++) disc(ctx, x + 13 + k * 7, yy + 1 - k, 3.2, i === 1 ? C.pink : '#c97a4a', lw * 0.6); }
  }
  function twinkle(ctx, x, y, lw, r) { if (r() < 0.4) disc(ctx, x, y, 1.3, 'rgba(255,241,201,.8)', 0); }
  KIT_ART.glow.market = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // the market square at night: deep blue cobbles, flat pools of lantern light, and the canal flowing on past the course
        ground(c, hh, lw, r) {
          c.fillStyle = C.seam; c.fillRect(0, 0, 360, 600);
          for (let y = 0, row = 0; y < 600; y += 16, row++) for (let x = -(row % 2) * 12; x < 360; x += 24) { rr(c, x + 1.2, y + 1.2, 21.6, 13.6, 5); c.fillStyle = [C.cob, C.cob2, C.cob3][Math.floor(r() * 3)]; c.fill(); }
          for (let i = 0; i < 6; i++) { const x = 20 + r() * 320, y = 20 + r() * 560; c.beginPath(); c.ellipse(x, y, 46, 30, 0, 0, TAU); c.fillStyle = 'rgba(246,194,107,.10)'; c.fill(); c.beginPath(); c.ellipse(x, y, 26, 17, 0, 0, TAU); c.fill(); }
          for (const dr of hh.drops) {
            const b = bb(dr), wide = b.x1 - b.x0 >= b.y1 - b.y0, a = wide ? [0, b.y0, 360, b.y1] : [b.x0, 0, b.x1, 600];
            c.fillStyle = C.water; c.fillRect(a[0], a[1], a[2] - a[0], a[3] - a[1]);
            c.strokeStyle = C.water2; c.lineWidth = lw * 1.2;
            for (let k = 0; k < 10; k++) { const x = a[0] + r() * (a[2] - a[0]), y = a[1] + 6 + r() * (a[3] - a[1] - 12); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y - 3, x + 14, y); c.stroke(); }
            for (let k = 0; k < 4; k++) { const x = a[0] + 10 + r() * (a[2] - a[0] - 20), y = a[1] + 10 + r() * (a[3] - a[1] - 20); oval(c, x, y, 6, 5, C.green, lw * 0.6); }
            c.fillStyle = C.kerb; c.strokeStyle = OUT; c.lineWidth = lw;
            if (wide) for (const yy of [b.y0 - 5, b.y1]) { c.fillRect(0, yy, 360, 5); c.strokeRect(-2, yy, 364, 5); }
            else for (const xx of [b.x0 - 5, b.x1]) { c.fillRect(xx, 0, 5, 600); c.strokeRect(xx, -2, 5, 604); }
          }
        },
        taken: (hh) => hh.drops.map((dr) => { const b = bb(dr), wide = b.x1 - b.x0 >= b.y1 - b.y0; return wide ? [0, b.y0 - 12, 360, b.y1 + 12] : [b.x0 - 12, 0, b.x1 + 12, 600]; }),
        pieces: [[44, 50, 'lantern-big'], [36, 44, 'sky-lantern'], [40, 34, 'noodles'], [36, 30, 'fan'], [40, 44, 'sign'], [30, 40, fishBag], [34, 40, apples], [30, 48, pinwheel], [44, 34, crate], [40, 30, skewers]],
        extra: [[30, 40, fishBag, 1], [30, 48, pinwheel, 1], [30, 38, 'sky-lantern', 2], [40, 34, 'noodles', 1]],
        scatter: twinkle, nScatter: 40, upright: true,
      });
    },
  };
})();
