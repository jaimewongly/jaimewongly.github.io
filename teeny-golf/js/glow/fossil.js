// Teeny Golf glow-up for Fossil Hall: its setting, rope rails, display cases and art (hooks: see the GLOW notes in
// js/kit-art.js). Art only: no collision shape, hole, tip or win changes here.
// The course is the hall's pale sandstone floor. Round it, on a polished wooden parquet, where the course leaves room:
// skeletons on their plinths (Hoodoo Digs' own drawings), an ammonite on a stand, a dinosaur egg nest, amber on a
// stand, potted ferns, a bench, an info sign, a dig tray with its brush and trowel. A velvet rope on brass posts runs
// round the whole course, like a real exhibit (the world's flair), and now and then a little beetle wanders by.
// The wall bars are rope rails; the cases are glass with a fossil inside; the ammonite's coils are shell.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2, PI = Math.PI;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const C = { wood: '#c08a5a', wood2: '#b07a4c', wood3: '#93603a', wood4: '#d29a66', stone: '#efe2c8', stone2: '#e4d3b3', stone3: '#d9c7a4', bone: '#f6ead2', bone2: '#e0cfb2',
    green: '#7cbf6a', green2: '#5fa252', brass: '#f5c84c', brass2: '#d9a845', velvet: '#c8506a', velvet2: '#e07a90', glass: '#d6eef0', glass2: '#bfe0e4', cream: '#fff8e8',
    amber: '#f0a640', amber2: '#f7c36a', shell: '#ecd6a8', shell3: '#c9a26a', teal: '#5fb3a6', pot: '#c9785a', plum: '#8f7aa8' };
  const LK = () => (KIT_ART.worlds && KIT_ART.worlds.fossil && KIT_ART.worlds.fossil.look) || (window.TG_LOOKS && TG_LOOKS.fossil) || null;
  let LOOKF = null;   // the world's look (its drawing helpers), found on first use
  const look = (T) => LOOKF || (LOOKF = (T && T.look) || LK());
  function fit(ctx, T, api, k, x, y, w, h) {
    const p = api.SP[T.id] && api.SP[T.id][k]; if (!p) return false;
    const s = Math.min(w / p.w, h / p.h), dw = p.w * s, dh = p.h * s;
    ctx.drawImage(p.im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return true;
  }
  let curH = null, curT = null, curApi = null;
  function setting(ctx, h, px, T, api, o) {
    curH = h; curT = T; curApi = api; look(T);
    const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]].concat(h.cadAt ? [[h.cadAt[0], h.cadAt[1] - 22, 34]] : []);   // (props stay clear of the caddie's spot)
    const L = api.layout(h, keep), r = L.rnd;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
    o.ground(ctx, h, lw, r, L);
    if (o.band) o.band(ctx, h, px);
    ctx.restore();
    rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    const draw = (f) => (c, x, y, w, hh) => f(c, x, y, lw, r, w, hh);
    const put = (w, hh, f) => { const d = draw(f); return L.place(w, hh, (x, y) => d(ctx, x, y, w, hh), 16); };
    const big = o.pieces.slice();
    for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
    for (const [w, hh, f] of o.first(h, r)) put(w, hh, f);
    for (const [w, hh, f] of big) put(w, hh, f);
    for (const [w, hh, f, n] of o.extra || []) for (let i = 0; i < n; i++) put(w, hh, f);
    ctx.restore();
  }

  // ---- the pieces, upright, each in its box (x, y top left; w x h) ----
  // a skeleton on its plinth (the drawing fills the top, a stone plinth with a brass label below)
  const skel = (id) => function (ctx, x, y, lw, r, w, hh) {
    const ph = 12; rr(ctx, x + 2, y + hh - ph, w - 4, ph, 3); ctx.fillStyle = C.stone3; ctx.fill(); ink(ctx, lw);
    rr(ctx, x, y + hh - ph - 4, w, 5, 2); ctx.fillStyle = C.stone2; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + w / 2 - 9, y + hh - ph + 3, 18, 6, 2); ctx.fillStyle = C.brass; ctx.fill(); ink(ctx, lw * 0.7);
    fit(ctx, curT, curApi, 'skel-' + id, x, y, w, hh - ph - 4);
  };
  function ammoStand(ctx, x, y, lw) {   // 30 x 40: an ammonite on a little wooden stand
    rr(ctx, x + 8, y + 32, 14, 7, 2); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 15, y + 32); ctx.lineTo(x + 15, y + 26); ctx.lineWidth = 3 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.wood3; ctx.stroke();
    look().ammo(ctx, x + 15, y + 14, 12, () => lw);
  }
  function amberStand(ctx, x, y, lw) {   // 26 x 36: a drop of amber with a little beetle inside, on a stand
    rr(ctx, x + 6, y + 29, 14, 6, 2); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 13, y + 2); ctx.quadraticCurveTo(x + 24, y + 16, x + 22, y + 22); ctx.quadraticCurveTo(x + 19, y + 29, x + 13, y + 29); ctx.quadraticCurveTo(x + 7, y + 29, x + 4, y + 22); ctx.quadraticCurveTo(x + 2, y + 16, x + 13, y + 2);
    ctx.fillStyle = C.amber; ctx.fill(); ink(ctx, lw);
    oval(ctx, x + 13, y + 20, 3.4, 4.4, '#8a5a2e', 0); disc(ctx, x + 13, y + 14.6, 2, '#8a5a2e', 0);
    ctx.beginPath(); ctx.moveTo(x + 8, y + 12); ctx.quadraticCurveTo(x + 9, y + 9, x + 11, y + 7); ctx.lineWidth = 2; ctx.strokeStyle = C.amber2; ctx.stroke();
  }
  function nest(ctx, x, y, lw) {   // 40 x 26: a nest of three dinosaur eggs
    oval(ctx, x + 20, y + 19, 19, 6.5, '#c9a87c', lw);
    for (const [dx, dy, c] of [[-8, 0, '#e9f0e4'], [8, 0, '#f3e6d0'], [0, -4, '#e4eef0']]) { oval(ctx, x + 20 + dx, y + 12 + dy, 7, 9, c, lw); disc(ctx, x + 18 + dx, y + 9 + dy, 1.2, '#c9b48e', 0); disc(ctx, x + 22 + dx, y + 14 + dy, 1, '#c9b48e', 0); }
    ctx.beginPath(); for (let k = 0; k < 7; k++) { const xx = x + 4 + k * 5.4; ctx.moveTo(xx, y + 22); ctx.lineTo(xx + 4, y + 16); } ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#a8865a'; ctx.stroke();
  }
  function fern(ctx, x, y, lw) {   // 30 x 40: a potted fern
    for (const [a, L] of [[-1.1, 18], [-0.5, 22], [0, 24], [0.5, 22], [1.1, 18]]) {
      const ex = x + 15 + Math.sin(a) * L, ey = y + 26 - Math.cos(a) * L;
      ctx.beginPath(); ctx.moveTo(x + 15, y + 26); ctx.quadraticCurveTo(x + 15 + Math.sin(a) * L * 0.4, ey + 4, ex, ey); ctx.lineWidth = 2.4; ctx.strokeStyle = C.green2; ctx.stroke();
      for (let k = 0.3; k < 1; k += 0.18) { const qx = x + 15 + (ex - x - 15) * k, qy = y + 26 + (ey - y - 26) * k; oval(ctx, qx, qy, 3.4, 1.6, C.green, 0, a + 1.2); }
    }
    ctx.beginPath(); ctx.moveTo(x + 6, y + 26); ctx.lineTo(x + 24, y + 26); ctx.lineTo(x + 21, y + 39); ctx.lineTo(x + 9, y + 39); ctx.closePath(); ctx.fillStyle = C.pot; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 24, 22, 5, 2); ctx.fillStyle = '#d98a6a'; ctx.fill(); ink(ctx, lw);
  }
  function bench(ctx, x, y, lw) {   // 46 x 22: a gallery bench
    rr(ctx, x + 2, y + 4, 42, 10, 3); ctx.fillStyle = C.plum; ctx.fill(); ink(ctx, lw);
    for (const xx of [x + 6, x + 36]) { rr(ctx, xx, y + 14, 4, 7, 1); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.8); }
    ctx.beginPath(); ctx.moveTo(x + 6, y + 7); ctx.lineTo(x + 40, y + 7); ctx.lineWidth = 1.4; ctx.strokeStyle = '#a996c0'; ctx.stroke();
  }
  function infoSign(ctx, x, y, lw) {   // 26 x 38: an info sign on a post, with a little dinosaur on it
    ctx.beginPath(); ctx.moveTo(x + 13, y + 20); ctx.lineTo(x + 13, y + 37); ctx.lineWidth = 3 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.brass2; ctx.stroke();
    rr(ctx, x + 1, y + 1, 24, 20, 3); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    look().footprint(ctx, x + 13, y + 11, 0.4, C.teal);
  }
  function tray(ctx, x, y, lw) {   // 40 x 26: a dig tray of sand with a bone in it, a brush and a trowel
    rr(ctx, x + 1, y + 3, 30, 20, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 6, 24, 14, 2); ctx.fillStyle = '#e9cf9f'; ctx.fill();
    ctx.save(); ctx.translate(x + 16, y + 13); ctx.rotate(-0.3); look().boneArt(ctx, 14, 4.4, () => lw * 0.8); ctx.restore();
    ctx.save(); ctx.translate(x + 35, y + 13); ctx.rotate(0.3);
    rr(ctx, -2, -10, 4, 12, 1.5); ctx.fillStyle = C.wood4; ctx.fill(); ink(ctx, lw * 0.8); rr(ctx, -3.4, 2, 6.8, 7, 1.5); ctx.fillStyle = '#e0c088'; ctx.fill(); ink(ctx, lw * 0.8); ctx.restore();
  }
  function rockFind(ctx, x, y, lw) {   // 32 x 24: a slab with a trilobite in it
    ctx.beginPath(); ctx.moveTo(x + 3, y + 6); ctx.lineTo(x + 26, y + 2); ctx.lineTo(x + 31, y + 18); ctx.lineTo(x + 6, y + 23); ctx.closePath(); ctx.fillStyle = '#c9b79a'; ctx.fill(); ink(ctx, lw);
    look().trilo(ctx, x + 17, y + 12, 7, () => lw * 0.8);
  }

  // a little beetle that wanders down a free strip beside the course now and then (beetles are welcome here)
  const strips = new WeakMap();
  function freeStrip(h, api) {
    let s = strips.get(h); if (s) return s;
    const L = api.layout(h, []); s = [];
    for (const x of [22, 338]) { if (h.cadAt && Math.abs(h.cadAt[0] - x) < 40) continue; let ok = 0; for (let y = 20; y < 580; y += 20) if (L.free(x, y, 8)) ok++; if (ok >= 26) s.push(x); }
    strips.set(h, s); return s;
  }

  KIT_ART.glow.fossil = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // a polished parquet round the hall floor: herringbone blocks of warm wood
        ground(c) {
          c.fillStyle = C.wood; c.fillRect(0, 0, 360, 600);
          c.lineWidth = 1.4; c.strokeStyle = C.wood2;
          for (let y = -20; y < 620; y += 24) for (let x = -20; x < 380; x += 48) {
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + 24, y + 12); c.lineTo(x + 24, y + 24); c.moveTo(x + 24, y + 12); c.lineTo(x + 48, y); c.stroke();
          }
          c.fillStyle = 'rgba(210,154,102,.35)'; for (let k = 0; k < 18; k++) { const x = (k * 97) % 360, y = (k * 173) % 600; c.fillRect(x, y, 22, 3); }
        },
        first(hh, r) {
          const d = hh.decor || {}, show = d.show || ['trex', 'stego', 'trike', 'ankylo', 'para'][(Math.floor(hh.tee[0] + hh.cup[1]) >> 2) % 5];
          return [[92, 66, skel(show)], [76, 56, skel(['stego', 'trike', 'ankylo', 'para', 'trex'][(Math.floor(hh.cup[0]) >> 3) % 5])]];
        },
        pieces: [[30, 40, ammoStand], [26, 36, amberStand], [40, 26, nest], [30, 40, fern], [30, 40, fern], [46, 22, bench], [26, 38, infoSign], [40, 26, tray], [32, 24, rockFind]],
        extra: [[30, 40, fern, 1], [32, 24, rockFind, 1]],
      });
    },
    // the wall bars: rope rails (posts and velvet), glass cases with a fossil inside, the ammonite's shell coils, the
    // rib cage's ribs and spine, and the rest as sandstone plinth blocks
    block(ctx, b, px, T, api) {
      const lw = px(2), q = api.bbox(b), w = q.x1 - q.x0, hh = q.y1 - q.y0, L = look(T), d = (curH && curH.decor) || {};
      const box = (k) => (d[k] || []).find((r) => Math.abs(r[0] - q.x0) < 1 && Math.abs(r[1] - q.y0) < 1 && Math.abs(r[2] - q.x1) < 1 && Math.abs(r[3] - q.y1) < 1);
      if (box('ropes')) {   // a rope rail: brass posts at each end (and along it), the rope between
        const along = w >= hh, n = Math.max(1, Math.round((along ? w : hh) / 50)), my = (q.y0 + q.y1) / 2, mx = (q.x0 + q.x1) / 2, P = [];
        for (let k = 0; k <= n; k++) P.push(along ? [q.x0 + 4 + ((w - 8) * k) / n, my] : [mx, q.y0 + 4 + ((hh - 8) * k) / n]);
        for (let k = 0; k < n; k++) L.velvet(ctx, P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], 3, px);
        for (const p of P) L.post(ctx, p[0], p[1], px);
        return true;
      }
      const ex = box('exhibits');
      if (ex) {   // an exhibit on a low stone plinth: the skeleton standing on it, a brass label on its front
        rr(ctx, q.x0, q.y0, w, hh, 5); ctx.fillStyle = C.stone3; ctx.fill(); ink(ctx, lw);
        rr(ctx, q.x0 + 4, q.y0 + 4, w - 8, hh - 8, 3); ctx.fillStyle = '#efe0c2'; ctx.fill();
        rr(ctx, (q.x0 + q.x1) / 2 - 12, q.y1 - 9, 24, 6, 2); ctx.fillStyle = C.brass; ctx.fill(); ink(ctx, lw * 0.6);
        fit(ctx, T, api, 'skel-' + ex[4], q.x0 + 4, q.y0 - 6, w - 8, hh - 8);
        return true;
      }
      if (box('panes')) {   // a glass case's wall: a wooden frame with glass in it
        rr(ctx, q.x0 - 1, q.y0 - 1, w + 2, hh + 2, 2); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw);
        if (w > 4 && hh > 4) { rr(ctx, q.x0 + 2, q.y0 + 2, w - 4, hh - 4, 1); ctx.fillStyle = C.glass; ctx.fill(); }
        return true;
      }
      const cs = (d.cases || []).find((r) => Math.abs(r[0] - (q.x0 + q.x1) / 2) < 1 && Math.abs(r[1] - (q.y0 + q.y1) / 2) < 1);
      if (cs) {   // a glass display case (turned at its angle): a wooden frame, the glass top with a shine, a fossil on a cushion
        const [cx0, cy0, cw, ch, ca] = cs; ctx.save(); ctx.translate(cx0, cy0); ctx.rotate(ca);
        rr(ctx, -cw / 2 - 3, -ch / 2 - 3, cw + 6, ch + 6, 5); ctx.fillStyle = C.stone2; ctx.fill(); ink(ctx, lw * 0.7);   // its plinth, a step wider
        rr(ctx, -cw / 2, -ch / 2, cw, ch, 4); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw);
        rr(ctx, -cw / 2 + 4, -ch / 2 + 4, cw - 8, ch - 8, 2); ctx.fillStyle = C.glass; ctx.fill(); ink(ctx, lw * 0.6);
        const cx = 0, cy = 0, k = cs[5] || 0, pl = () => lw * 0.8, x0 = -cw / 2, y0 = -ch / 2, y1 = ch / 2;
        rr(ctx, cx - 16, cy - 9, 32, 18, 4); ctx.fillStyle = '#c8506a'; ctx.fill(); ink(ctx, lw * 0.6);
        if (k === 0) L.ammo(ctx, cx, cy, 8, pl); else if (k === 1) L.trilo(ctx, cx, cy, 8, pl);
        else if (k === 2) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.2); L.boneArt(ctx, 22, 6, pl); ctx.restore(); }
        else { ctx.beginPath(); ctx.ellipse(cx, cy, 7, 8, 0, 0, TAU); ctx.fillStyle = C.amber; ctx.fill(); ink(ctx, lw * 0.7); disc(ctx, cx - 2, cy - 3, 1.6, C.amber2, 0); }
        ctx.beginPath(); ctx.moveTo(x0 + 10, y1 - 8); ctx.lineTo(x0 + 18, y0 + 8); ctx.moveTo(x0 + 16, y1 - 8); ctx.lineTo(x0 + 22, y0 + 12); ctx.lineWidth = 2; ctx.strokeStyle = C.cream; ctx.stroke();
        ctx.restore(); return true;
      }
      if (b.length > 4 && d.coil) {   // one coil of the giant ammonite: shell with ribs across it
        ctx.beginPath(); b.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = C.shell; ctx.fill(); ink(ctx, lw);
        const n = b.length / 2; ctx.beginPath();
        for (let i = 1; i < n - 1; i++) { const o = b[i], inr = b[b.length - 1 - i]; ctx.moveTo(o[0] + (inr[0] - o[0]) * 0.15, o[1] + (inr[1] - o[1]) * 0.15); ctx.lineTo(o[0] + (inr[0] - o[0]) * 0.85, o[1] + (inr[1] - o[1]) * 0.85); }
        ctx.lineWidth = px(1.4); ctx.strokeStyle = C.shell3; ctx.stroke();
        return true;
      }
      if (box('plinth')) {   // the T. rex's plinth: a big stone block with a brass plaque
        rr(ctx, q.x0, q.y0 - 6, w, hh + 6, 6); ctx.fillStyle = C.stone3; ctx.fill(); ink(ctx, lw);
        rr(ctx, q.x0 + 6, q.y1 - 14, w - 12, 8, 3); ctx.fillStyle = C.stone2; ctx.fill();
        rr(ctx, (q.x0 + q.x1) / 2 - 18, q.y1 - 13, 36, 9, 2); ctx.fillStyle = C.brass; ctx.fill(); ink(ctx, lw * 0.7);
        return true;
      }
      if (box('spine')) {   // the backbone: a column of vertebrae
        ctx.save(); for (let y = q.y0 + 2; y < q.y1 - 4; y += 14) { rr(ctx, q.x0 - 3, y, w + 6, 11, 4); ctx.fillStyle = C.bone; ctx.fill(); ink(ctx, lw * 0.9); } ctx.restore();
        return true;
      }
      if (b.length === 4 && d.ribs) {   // one rib: a long curved bone
        const mx = (b[0][0] + b[2][0]) / 2, my = (b[0][1] + b[2][1]) / 2;
        const rib = d.ribs.find(([ax, ay, bx, by]) => Math.abs((ax + bx) / 2 - mx) < 2 && Math.abs((ay + by) / 2 - my) < 2);
        if (rib) {
          const [ax, ay, bx, by] = rib, ox = (bx - ax) * 0.1, oy = -(by - ay) * 0.4;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + ox, (ay + by) / 2 + oy * 0.2, bx, by); ctx.lineCap = 'round';
          ctx.lineWidth = 9 + lw * 2; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.bone; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * 0.15, ay + (by - ay) * 0.15 - 1.5); ctx.lineTo(ax + (bx - ax) * 0.7, ay + (by - ay) * 0.7 - 1.5); ctx.lineWidth = 2; ctx.strokeStyle = '#fffaf0'; ctx.stroke();
          return true;
        }
      }
      // a sandstone plinth block: a pale top with a darker edge
      ctx.beginPath(); b.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = C.stone3; ctx.fill(); ink(ctx, lw);
      return true;
    },
    slow(ctx, s) { return !!(s.pit || s.septum); },
    live(ctx, S, px, reduced, T, api) {
      if (reduced) return;
      const sx = freeStrip(S.h, api); if (!sx.length) return;
      const per = 14, q = ((S.t + 5) % per) / 8; if (q > 1) return;
      const k = Math.floor((S.t + 5) / per), x = sx[k % sx.length] + Math.sin(q * 20) * 2, y = 610 - q * 640;
      ctx.save(); ctx.translate(x, y);
      for (const s of [-1, 1]) for (const dy of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(s * 3, dy); ctx.lineTo(s * (7 + Math.sin(S.t * 18 + dy) * 1.2), dy + 2); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke(); }
      oval(ctx, 0, 1, 4.6, 6.4, C.teal, px(1.6)); disc(ctx, 0, -6, 2.8, '#5a4a52', px(1.4));
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 7); ctx.lineWidth = px(1.2); ctx.strokeStyle = OUT; ctx.stroke();
      disc(ctx, -1.8, -1, 1, '#a9ded4', 0);
      ctx.restore();
    },
  };
})();
