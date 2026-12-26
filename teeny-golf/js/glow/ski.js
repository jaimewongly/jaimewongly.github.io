// Teeny Golf glow-up for the ski world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// Snowy Ski Lodge: the course is the groomed piste in fresh snow. Round it, where the course leaves room: pines, a snowman,
// skis, cocoa, mittens, a parked sled and snowball heaps, on wind-blown drifts. The icy stream under the lift runs on past
// the course, and the glassy ice fills exactly its patch. Each hole keeps its own layout (seeded by its name).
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

  const C = { snow: '#f7fbff', drift: '#e2edf8', drift2: '#d3e3f2', water: '#a9d2ec', water2: '#cfe7f6', ice: '#eef7fd', red: '#e8694f', blue: '#7fb2e5', green: '#6fae7a', yellow: '#f6c26b', wood: '#c9925e', cream: '#fffaf3' };
  function mittens(ctx, x, y, lw) {   // 36 x 26: a pair of mittens on a string
    ctx.beginPath(); ctx.moveTo(x + 10, y + 4); ctx.quadraticCurveTo(x + 18, y - 2, x + 26, y + 4); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.stroke();
    for (const [mx, c] of [[x + 2, C.red], [x + 20, C.blue]]) {
      rr(ctx, mx, y + 4, 14, 20, 6); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw);
      oval(ctx, mx + (mx === x + 2 ? 14 : 0), y + 12, 3.5, 5, c, lw * 0.8);
      rr(ctx, mx, y + 19, 14, 5, 2); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw * 0.7);
    }
  }
  function sled(ctx, x, y, lw) {   // 30 x 50: a wooden sled parked in the snow, from above
    for (const rx of [x + 4, x + 24]) { ctx.beginPath(); ctx.moveTo(rx, y + 48); ctx.lineTo(rx, y + 8); ctx.quadraticCurveTo(rx, y + 1, rx + (rx === x + 4 ? 4 : -4), y + 1); ctx.lineWidth = lw * 1.8; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.red; ctx.stroke(); }
    for (let i = 0; i < 4; i++) { rr(ctx, x + 2, y + 10 + i * 9, 26, 7, 2); ctx.fillStyle = i % 2 ? C.wood : '#d9a774'; ctx.fill(); ink(ctx, lw * 0.8); }
  }
  function drift(ctx, x, y, lw, r, T, api, w, h) {   // a soft heap of snow with a few sparkles
    oval(ctx, x + w / 2, y + h * 0.6, w / 2, h * 0.38, C.drift2, 0); oval(ctx, x + w / 2 - 2, y + h * 0.5, w / 2 - 3, h * 0.34, C.snow, lw * 0.8);
  }
  function snowballs(ctx, x, y, lw) {   // 40 x 30: a little pyramid of snowballs
    for (const [dx, dy] of [[8, 20], [20, 20], [32, 20], [14, 10], [26, 10], [20, 1]]) disc(ctx, x + dx, y + dy + 4, 6.5, C.snow, lw * 0.8);
  }
  function mug(ctx, x, y, lw, r, T, api) { if (!fit(ctx, T, api, 'cocoa', x, y, 28, 28)) { disc(ctx, x + 14, y + 14, 12, C.cream, lw); disc(ctx, x + 14, y + 14, 8, '#8a5a3c', 0); } }
  function prints(ctx, x, y, lw, r) { ctx.fillStyle = C.drift2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(x + k * 5, y + k * 8, 2, 3, 0.2, 0, TAU); ctx.fill(); } }
  KIT_ART.glow.ski = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // fresh snow all round, soft blue drifts, and the ice-blue stream running on past the course
        ground(c, hh, lw, r) {
          c.fillStyle = C.snow; c.fillRect(0, 0, 360, 600);
          // wind-blown drifts: long soft swells, each with a bright crest
          for (let i = 0; i < 22; i++) {
            const x = r() * 360, y = r() * 600, w = 50 + r() * 90, hh2 = 10 + r() * 10;
            c.beginPath(); c.moveTo(x - w / 2, y + hh2 / 2); c.quadraticCurveTo(x - w / 4, y - hh2, x + w * 0.1, y - hh2 * 0.4); c.quadraticCurveTo(x + w / 3, y - hh2 * 0.1, x + w / 2, y + hh2 / 2); c.closePath();
            c.fillStyle = i % 3 ? C.drift : C.drift2; c.fill();
            c.beginPath(); c.moveTo(x - w / 3, y - hh2 * 0.2); c.quadraticCurveTo(x - w / 6, y - hh2 * 0.8, x + w * 0.05, y - hh2 * 0.45); c.lineWidth = lw; c.strokeStyle = '#ffffff'; c.stroke();
          }
          for (const dr of hh.drops) {
            const a = aisle(dr, { bbox: (p) => ({ x0: Math.min(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), y1: Math.max(...p.map((q) => q[1])) }) });
            c.fillStyle = C.water; c.fillRect(a.x0, a.y0, a.x1 - a.x0, a.y1 - a.y0);
            c.strokeStyle = C.water2; c.lineWidth = lw * 1.2;
            for (let k = 0; k < 14; k++) { const x = a.x0 + r() * (a.x1 - a.x0), y = a.y0 + 6 + r() * (a.y1 - a.y0 - 12); c.beginPath(); if (a.wide) { c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 4, x + 16, y); } else { c.moveTo(x, y); c.quadraticCurveTo(x - 4, y + 8, x, y + 16); } c.stroke(); }
            c.fillStyle = C.ice; c.strokeStyle = OUT; c.lineWidth = lw;
            if (a.wide) { for (const yy of [a.y0, a.y1]) { c.fillRect(0, yy - 4, 360, 8); c.beginPath(); c.moveTo(0, yy); c.lineTo(360, yy); c.stroke(); } }
            else { for (const xx of [a.x0, a.x1]) { c.fillRect(xx - 4, 0, 8, 600); c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, 600); c.stroke(); } }
          }
        },
        taken: (hh) => hh.drops.map((dr) => { const xs = dr.map((q) => q[0]), ys = dr.map((q) => q[1]), wide = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
          return wide ? [0, Math.min(...ys) - 10, 360, Math.max(...ys) + 10] : [Math.min(...xs) - 10, 0, Math.max(...xs) + 10, 600]; }),
        pieces: [[40, 40, 'pine'], [36, 36, 'pine'], [32, 58, 'snowman'], [24, 52, 'skis'], [28, 46, 'mug'], [36, 26, mittens], [30, 50, sled], [40, 30, snowballs], [28, 28, mug]],
        extra: [[44, 44, 'pine', 3], [34, 34, 'pine', 3], [40, 32, snowballs, 1]],
        scatter: (c, x, y, lw, r) => (r() < 0.5 ? prints(c, x, y, lw, r) : (fit(c, T, api, 'flake', x - 4, y - 4, 8, 8))), nScatter: 40,
      });
    },
    // the glassy ice, filling exactly its patch (the artist's blob left the corners bare): a soft rim, a clear middle
    // and two flat shine marks
    slow(ctx, s, px) {
      if (!s.ice || s.r) return false;
      const lw = px(1.8);
      rr(ctx, s.x, s.y, s.w, s.h, 18); ctx.fillStyle = '#bfe0f4'; ctx.fill();
      rr(ctx, s.x + 7, s.y + 7, s.w - 14, s.h - 14, 13); ctx.fillStyle = '#dcf0fb'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s.x + 18, s.y + Math.min(40, s.h * 0.4)); ctx.lineTo(s.x + 40, s.y + 18); ctx.moveTo(s.x + 30, s.y + Math.min(50, s.h * 0.5)); ctx.lineTo(s.x + 46, s.y + Math.min(34, s.h * 0.34)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x + s.w - 44, s.y + s.h - 16); ctx.lineTo(s.x + s.w - 20, s.y + s.h - Math.min(40, s.h * 0.4)); ctx.stroke();
      rr(ctx, s.x, s.y, s.w, s.h, 18); ink(ctx, lw);
      return true;
    },
  };
})();
