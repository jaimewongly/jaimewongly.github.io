// Teeny Golf glow-up for the Train station: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the platform. Round it: the station yard, gravel and a siding track, and, where the course leaves
// room, the station's things: a bench, lamp posts, a flower planter, a luggage trolley, milk churns, a timetable
// board, a station clock and a little signal box. Each hole keeps its own layout (seeded by its name).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    gravel: '#d8c4a0', gravel2: '#c7b08a', gravel3: '#e6d6b8', sleeper: '#9b7656', rail: '#8f96a3', railHi: '#c3c8d2',
    wood: '#b9855a', woodHi: '#d9a774', woodLo: '#8f6342', iron: '#5f6470', ironHi: '#878d9a', cream: '#fff6e3',
    green: '#5fa86a', greenHi: '#86c487', teal: '#4f9a92', tealHi: '#76bdb4', red: '#e0694f', yellow: '#f2c75c', glow: 'rgba(255,233,160,.45)',
    leaf: '#7cc46a', blue: '#5b8fd9', pink: '#f29bb5', white: '#fffaf0', paint: '#f2c75c',
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };

  // ---- the pieces, each drawn from its top-left corner (x, y) inside its box ----
  function bench(ctx, x, y, lw) {   // 56 x 30, front view
    ctx.fillStyle = C.iron; rr(ctx, x + 6, y + 16, 5, 13, 2); ctx.fill(); ink(ctx, lw); rr(ctx, x + 45, y + 16, 5, 13, 2); ctx.fill(); ink(ctx, lw);
    for (let i = 0; i < 2; i++) { rr(ctx, x + 2, y + 2 + i * 7, 52, 5, 2); ctx.fillStyle = i ? C.woodHi : C.wood; ctx.fill(); ink(ctx, lw); }
    rr(ctx, x, y + 15, 56, 5, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.iron; rr(ctx, x - 1, y + 1, 4, 19, 2); ctx.fill(); ink(ctx, lw); rr(ctx, x + 53, y + 1, 4, 19, 2); ctx.fill(); ink(ctx, lw);
  }
  function lamp(ctx, x, y, lw) {   // 18 x 56: a station lamp post with a warm glow
    const cx = x + 9;
    ctx.beginPath(); ctx.arc(cx, y + 10, 11, 0, TAU); ctx.fillStyle = C.glow; ctx.fill();
    rr(ctx, cx - 2, y + 16, 4, 34, 2); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
    rr(ctx, cx - 6, y + 48, 12, 7, 3); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(cx - 7, y + 6); ctx.lineTo(cx + 7, y + 6); ctx.lineTo(cx + 5, y + 16); ctx.lineTo(cx - 5, y + 16); ctx.closePath(); ctx.fillStyle = '#ffe9a6'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(cx - 9, y + 6); ctx.lineTo(cx, y); ctx.lineTo(cx + 9, y + 6); ctx.closePath(); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
  }
  function planter(ctx, x, y, lw, r) {   // 50 x 28: a wooden planter of flowers
    ctx.fillStyle = C.leaf;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x + 7 + i * 7.4, y + 12, 4, 6, (i % 2 ? 0.4 : -0.4), 0, TAU); ctx.fill(); }
    const fl = [C.pink, C.yellow, C.white, C.red, C.blue];
    for (let i = 0; i < 6; i++) { const fx = x + 6 + i * 7.6, fy = y + 6 + (i % 2) * 4; ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, TAU); ctx.fillStyle = fl[Math.floor(r() * fl.length)]; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.arc(fx, fy, 1.1, 0, TAU); ctx.fillStyle = C.yellow; ctx.fill(); }
    rr(ctx, x, y + 14, 50, 13, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 20.5); ctx.lineTo(x + 48, y + 20.5); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.woodLo; ctx.stroke();
  }
  function trolley(ctx, x, y, lw) {   // 54 x 34: a luggage trolley with two cases
    rr(ctx, x + 6, y + 2, 20, 16, 3); ctx.fillStyle = '#c9764f'; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 12, y - 1, 8, 4, 2); ctx.fillStyle = 'transparent'; ink(ctx, lw);
    rr(ctx, x + 28, y + 6, 22, 12, 3); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 39, y + 6); ctx.lineTo(x + 39, y + 18); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = C.tealHi; ctx.stroke();
    rr(ctx, x + 2, y + 18, 52, 6, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 21); ctx.lineTo(x - 2, y + 4); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = OUT; ctx.stroke();
    for (const wx of [x + 11, x + 45]) { ctx.beginPath(); ctx.arc(wx, y + 28, 5, 0, TAU); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.arc(wx, y + 28, 1.6, 0, TAU); ctx.fillStyle = C.ironHi; ctx.fill(); }
  }
  function churns(ctx, x, y, lw) {   // 36 x 30: two milk churns
    for (const [cx, h] of [[x + 9, 26], [x + 27, 22]]) {
      const top = y + 30 - h;
      ctx.beginPath(); ctx.moveTo(cx - 8, y + 30); ctx.lineTo(cx - 8, top + 10); ctx.quadraticCurveTo(cx - 8, top + 5, cx - 4, top + 4); ctx.lineTo(cx + 4, top + 4); ctx.quadraticCurveTo(cx + 8, top + 5, cx + 8, top + 10); ctx.lineTo(cx + 8, y + 30); ctx.closePath();
      ctx.fillStyle = '#d6dbe3'; ctx.fill(); ink(ctx, lw);
      rr(ctx, cx - 5, top, 10, 5, 2); ctx.fillStyle = '#b8bfcb'; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(cx - 8, top + 16); ctx.lineTo(cx + 8, top + 16); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#a9b0bd'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 4, top + 8); ctx.lineTo(cx - 4, y + 26); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
    }
  }
  function timetable(ctx, x, y, lw) {   // 40 x 50: the departures board on two legs
    rr(ctx, x + 6, y + 26, 4, 24, 2); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw); rr(ctx, x + 30, y + 26, 4, 24, 2); ctx.fill(); ink(ctx, lw);
    rr(ctx, x, y, 40, 30, 4); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 4, 32, 22, 2); ctx.fillStyle = C.cream; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.lineWidth = lw * 0.9; ctx.strokeStyle = '#c3a98a';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 8, y + 9 + i * 5); ctx.lineTo(x + 22 - (i % 2) * 4, y + 9 + i * 5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 26, y + 9 + i * 5); ctx.lineTo(x + 32, y + 9 + i * 5); ctx.stroke(); }
  }
  function stationClock(ctx, x, y, lw) {   // 30 x 58: a round clock on a post
    rr(ctx, x + 13, y + 26, 4, 28, 2); ctx.fillStyle = C.green; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 8, y + 52, 14, 6, 3); ctx.fillStyle = C.green; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.arc(x + 15, y + 14, 14, 0, TAU); ctx.fillStyle = C.green; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.arc(x + 15, y + 14, 10.5, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = OUT; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.arc(x + 15 + Math.cos(a) * 8, y + 14 + Math.sin(a) * 8, i % 3 ? 0.6 : 1.1, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x + 15, y + 14); ctx.lineTo(x + 15, y + 7.5); ctx.moveTo(x + 15, y + 14); ctx.lineTo(x + 20, y + 15); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function signalBox(ctx, x, y, lw) {   // 54 x 50: a little signal box with a teal roof and a window row
    rr(ctx, x + 4, y + 18, 46, 30, 3); ctx.fillStyle = '#efe0c4'; ctx.fill(); ink(ctx, lw);
    ctx.strokeStyle = '#dcc7a2'; ctx.lineWidth = lw * 0.6; for (let yy = y + 24; yy < y + 46; yy += 6) { ctx.beginPath(); ctx.moveTo(x + 6, yy); ctx.lineTo(x + 48, yy); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { rr(ctx, x + 9 + i * 13, y + 22, 10, 9, 2); ctx.fillStyle = '#bfe3f7'; ctx.fill(); ink(ctx, lw * 0.8); }
    rr(ctx, x + 22, y + 34, 10, 14, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x, y + 19); ctx.lineTo(x + 10, y + 3); ctx.lineTo(x + 44, y + 3); ctx.lineTo(x + 54, y + 19); ctx.closePath(); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw);
    ctx.strokeStyle = C.tealHi; ctx.lineWidth = lw * 0.8; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 3 + i * 8, y + 17); ctx.lineTo(x + 9 + i * 6.3, y + 5); ctx.stroke(); }
  }
  function tuft(ctx, x, y, lw) { ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 4, y - 5); ctx.moveTo(x, y); ctx.lineTo(x, y - 7); ctx.moveTo(x + 3, y); ctx.lineTo(x + 4, y - 5); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = '#7fae5c'; ctx.stroke(); }

  // a siding track along a side of the yard, where a whole strip is clear of the course
  function siding(ctx, L, x, lw) {
    ctx.save(); ctx.lineCap = 'butt';
    for (let y = 10; y < 592; y += 14) { rr(ctx, x - 13, y, 26, 6, 1.5); ctx.fillStyle = C.sleeper; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); }
    for (const o of [-7, 7]) { ctx.beginPath(); ctx.moveTo(x + o, 6); ctx.lineTo(x + o, 594); ctx.lineWidth = 3.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = C.railHi; ctx.stroke(); }
    ctx.restore();
  }

  KIT_ART.glow.train = {
    setting(ctx, h, px, T, api) {
      const lw = px(1.8), L = api.layout(h, [[h.cup[0], h.cup[1], 40]]), r = L.rnd;
      for (const tr of (h.decor && h.decor.tracks) || []) { const ys = tr.map((q) => q[1]); L.taken.push([0, Math.min(...ys) - 22, 360, Math.max(...ys) + 22]); }   // the tracks run on across the yard
      for (const sg of (h.decor && h.decor.signals) || []) L.taken.push([sg.x - 16, sg.y - 50, sg.x + 16, sg.y + 12]);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // the yard: fine gravel
      rr(ctx, 3, 3, 354, 594, 16); ctx.fillStyle = C.gravel; ctx.fill();
      ctx.save(); ctx.clip();
      for (let i = 0; i < 520; i++) { const gx = r() * 360, gy = r() * 600; ctx.beginPath(); ctx.ellipse(gx, gy, 1.2 + r() * 2.2, 1 + r() * 1.5, r() * 3, 0, TAU); ctx.fillStyle = i % 3 ? C.gravel2 : C.gravel3; ctx.fill(); }
      // a siding where a full-height strip is free (left first, then right)
      for (const sx of [24, 336]) { let ok = true; for (let y = 10; y < 592; y += 12) if (!L.free(sx - 14, y, 4) || !L.free(sx + 14, y, 4)) { ok = false; break; } if (ok) { siding(ctx, L, sx, lw); L.taken.push([sx - 16, 0, sx + 16, 600]); break; } }
      ctx.restore();
      rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      // the station's things, the bigger ones first, each only where it fits; the order and choice vary per hole
      const big = [[54, 50, signalBox], [56, 30, bench], [54, 34, trolley], [40, 50, timetable], [50, 28, (c, x, y, w) => planter(c, x, y, w, r)], [30, 58, stationClock], [36, 30, churns]];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      let n = 0;
      for (const [w, hh, f] of big) if (L.place(w, hh, (x, y) => f(ctx, x, y, lw))) n++;
      for (let i = 0, nL = 2 + Math.floor(r() * 2); i < nL; i++) L.place(18, 56, (x, y) => lamp(ctx, x, y, lw));
      L.place(50, 28, (x, y) => planter(ctx, x, y, lw, r));
      for (let i = 0; i < 26; i++) { const x = 10 + r() * 340, y = 12 + r() * 580; if (L.free(x, y, 10) && L.free(x, y - 7, 10)) tuft(ctx, x, y, lw); }
      ctx.restore();
    },
    // the old flat "platform" box inside the course becomes paint on the platform: a safety line and the number
    prop(ctx, pr, px) {
      if (pr.k !== 'platform') return false;
      ctx.save(); ctx.translate(pr.x, pr.y);
      ctx.globalAlpha = 0.9;
      ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.moveTo(-96, 16); ctx.lineTo(96, 16); ctx.lineWidth = 4; ctx.strokeStyle = C.paint; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, -4, 15, 0, TAU); ctx.fillStyle = '#e9dcc3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = C.paint; ctx.stroke();
      ctx.fillStyle = '#c9a15a'; ctx.font = '600 18px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 0, -3);
      ctx.restore();
      return true;
    },
    // walls: old railway sleepers, with grain and a bolt at each end
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, lw = px(2);
      api.poly(ctx, b); ctx.fillStyle = '#9b7154'; ctx.fill();
      ctx.save(); api.poly(ctx, b); ctx.clip();
      const along = w >= hh, L = along ? w : hh, Th = along ? hh : w;
      ctx.lineWidth = px(1.2); ctx.strokeStyle = '#7f5a40';
      for (let k = 1; k < 3; k++) { const o = (Th * k) / 3; ctx.beginPath(); if (along) { ctx.moveTo(bb.x0 + 6, bb.y0 + o); ctx.bezierCurveTo(bb.x0 + L * 0.3, bb.y0 + o - 1.5, bb.x0 + L * 0.6, bb.y0 + o + 1.5, bb.x1 - 6, bb.y0 + o); } else { ctx.moveTo(bb.x0 + o, bb.y0 + 6); ctx.bezierCurveTo(bb.x0 + o - 1.5, bb.y0 + L * 0.3, bb.x0 + o + 1.5, bb.y0 + L * 0.6, bb.x0 + o, bb.y1 - 6); } ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,230,190,.35)'; if (along) ctx.fillRect(bb.x0, bb.y0, w, Math.max(2, hh * 0.22)); else ctx.fillRect(bb.x0, bb.y0, Math.max(2, w * 0.22), hh);
      ctx.fillStyle = '#c3c8d2';
      const bolts = along ? [[bb.x0 + 7, bb.y0 + hh / 2], [bb.x1 - 7, bb.y0 + hh / 2]] : [[bb.x0 + w / 2, bb.y0 + 7], [bb.x0 + w / 2, bb.y1 - 7]];
      for (let s = 60; s < L - 30; s += 60) bolts.push(along ? [bb.x0 + s, bb.y0 + hh / 2] : [bb.x0 + w / 2, bb.y0 + s]);
      for (const [x, y] of bolts) { ctx.beginPath(); ctx.arc(x, y, Math.min(2.6, Th / 4), 0, TAU); ctx.fill(); ctx.lineWidth = px(1); ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.restore();
      api.poly(ctx, b); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
  };
})();
