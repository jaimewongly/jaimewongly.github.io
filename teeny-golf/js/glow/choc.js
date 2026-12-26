// Teeny Golf glow-up for the Chocolate box: its setting and caramel (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is a tray inside a big box of chocolates. Round it: the box's quilted brown liner with a gold foil edge,
// and in the room the tray leaves, chocolates in fluted paper cups, gold foil coins, wrapped bonbons, a heart in red
// foil, a gift tag and chocolate curls. Each hole keeps its own layout (seeded by its name).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    liner: '#6b3f2a', liner2: '#5c3523', linerHi: '#80503a', gold: '#e9b949', goldHi: '#fde49a', goldLo: '#b9862a',
    dark: '#5a3322', darkHi: '#7a4a32', milk: '#9a6240', milkHi: '#b97f58', white: '#f4e6cc', whiteHi: '#fffaf0', pink: '#f2a3b8', pinkHi: '#ffd0dc',
    cupBrown: '#8a5a3c', cupGold: '#d9a83f', cupPink: '#e996ab', cupCream: '#f1dcb8', red: '#d9485a', redHi: '#f07b86', nut: '#d6a465',
    caramel: '#e39a3b', caramelHi: '#ffd38a', caramelLo: '#b8722a',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };

  // ---- the pieces, each drawn round its middle (x, y) ----
  function paperCup(ctx, x, y, r, col, lw) {   // a fluted paper cup seen from above
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, rr = r * (i % 2 ? 0.9 : 1); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = lw * 0.5;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke(); }
  }
  const KINDS = ['drizzle', 'nut', 'heart', 'swirl', 'square', 'dust'];
  function cupped(ctx, x, y, kind, lw, r) {   // 30 x 30: a chocolate in its cup
    const cups = { drizzle: C.cupBrown, nut: C.cupGold, heart: C.cupPink, swirl: C.cupBrown, square: C.cupCream, dust: C.cupGold };
    paperCup(ctx, x, y, 14, cups[kind], lw);
    if (kind === 'heart') {
      ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.bezierCurveTo(x - 14, y - 1, x - 7, y - 12, x, y - 5); ctx.bezierCurveTo(x + 7, y - 12, x + 14, y - 1, x, y + 8); ctx.closePath();
      ctx.fillStyle = C.pink; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.ellipse(x - 4, y - 3, 2.4, 1.4, -0.6, 0, TAU); ctx.fillStyle = C.pinkHi; ctx.fill();
      return;
    }
    if (kind === 'square') {
      ctx.beginPath(); ctx.roundRect(x - 9, y - 9, 18, 18, 4); ctx.fillStyle = C.milk; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(x - 6, y + 4); ctx.lineTo(x + 6, y - 6); ctx.moveTo(x - 6, y - 1); ctx.lineTo(x + 2, y - 7); ctx.moveTo(x - 2, y + 6); ctx.lineTo(x + 6, y - 1); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.white; ctx.stroke();
      return;
    }
    const body = { drizzle: C.dark, nut: C.milk, swirl: C.white, dust: C.dark }[kind];
    circ(ctx, x, y, 10); ctx.fillStyle = body; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(x - 3.5, y - 4, 3.4, 2, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
    if (kind === 'drizzle') { ctx.beginPath(); ctx.moveTo(x - 7, y - 2); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x - 5 + i * 4, y + (i % 2 ? 6 : -6), x - 3 + i * 4, y + 1); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.whiteHi; ctx.stroke(); }
    if (kind === 'nut') { ctx.beginPath(); ctx.ellipse(x + 1, y - 1, 4.5, 3.2, 0.5, 0, TAU); ctx.fillStyle = C.nut; ctx.fill(); ink(ctx, lw * 0.7); }
    if (kind === 'swirl') { ctx.beginPath(); for (let a = 0; a < TAU * 1.7; a += 0.3) { const rr = 1 + a * 1.1; ctx[a ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.lineWidth = lw * 0.8; ctx.strokeStyle = C.milkHi; ctx.stroke(); }
    if (kind === 'dust') { ctx.fillStyle = C.gold; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 7; circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.9); ctx.fill(); } }
  }
  function coin(ctx, x, y, lw) {   // 20 x 20: a gold foil coin
    circ(ctx, x, y, 9); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, lw);
    circ(ctx, x, y, 6.3); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.goldLo; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2, y - 3); ctx.lineTo(x + 2, y - 3); ctx.lineTo(x, y + 3); ctx.closePath(); ctx.fillStyle = C.goldLo; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 7.6, -2.6, -1.6); ctx.lineWidth = lw; ctx.strokeStyle = C.goldHi; ctx.stroke();
  }
  function bonbon(ctx, x, y, col, hi, lw, rot) {   // 40 x 18: a wrapped sweet with twisted ends
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 8, 0); ctx.lineTo(s * 19, -7); ctx.quadraticCurveTo(s * 16, 0, s * 19, 7); ctx.closePath(); ctx.fillStyle = hi; ctx.fill(); ink(ctx, lw * 0.8); ctx.beginPath(); ctx.moveTo(s * 11, -2); ctx.lineTo(s * 16, -4); ctx.moveTo(s * 11, 2); ctx.lineTo(s * 16, 4); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.5, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(-3, -3, 4, 1.8, -0.3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    ctx.restore();
  }
  function foilHeart(ctx, x, y, lw) {   // 30 x 28: a heart wrapped in red foil
    ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.bezierCurveTo(x - 20, y, x - 10, y - 16, x, y - 6); ctx.bezierCurveTo(x + 10, y - 16, x + 20, y, x, y + 12); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = lw * 0.6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 4, y - 6 + Math.abs(i) * -1); ctx.lineTo(x + i * 3, y + 7); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(x - 6, y - 4, 3.5, 2, -0.6, 0, TAU); ctx.fillStyle = C.redHi; ctx.fill();
  }
  function tag(ctx, x, y, lw) {   // 40 x 24: a gift tag on a curl of ribbon, with a drawn heart
    ctx.beginPath(); ctx.moveTo(x - 20, y - 2); ctx.bezierCurveTo(x - 16, y - 12, x - 10, y + 8, x - 6, y - 1); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.red; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 1, y - 9); ctx.lineTo(x + 19, y - 9); ctx.lineTo(x + 19, y + 9); ctx.lineTo(x - 1, y + 9); ctx.closePath(); ctx.fillStyle = '#fdf6ea'; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 2, y, 1.8); ctx.fillStyle = OUT; ctx.fill();
    ctx.beginPath(); const hx = x + 11, hy = y; ctx.moveTo(hx, hy + 4); ctx.bezierCurveTo(hx - 7, hy, hx - 3, hy - 6, hx, hy - 2); ctx.bezierCurveTo(hx + 3, hy - 6, hx + 7, hy, hx, hy + 4); ctx.fillStyle = C.pink; ctx.fill();
  }
  function curl(ctx, x, y, lw, rot, col) {   // 22 x 12: a chocolate shaving
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.bezierCurveTo(-6, -6, 2, -6, 4, 0); ctx.bezierCurveTo(6, 5, 10, 4, 10, 0); ctx.lineWidth = lw * 2.6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = col; ctx.stroke();
    ctx.restore();
  }

  KIT_ART.glow.choc = {
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // the box: a gold foil edge round a quilted brown liner
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 18); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(2.5));
      ctx.beginPath(); ctx.roundRect(10, 10, 340, 580, 13); ctx.fillStyle = C.liner; ctx.fill(); ink(ctx, px(2));
      ctx.save(); ctx.beginPath(); ctx.roundRect(10, 10, 340, 580, 13); ctx.clip();
      const q = 30;
      ctx.lineWidth = px(1.3); ctx.strokeStyle = C.liner2;
      for (let k = -620; k < 980; k += q) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + 600, 600); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k + 600, 0); ctx.lineTo(k, 600); ctx.stroke(); }
      ctx.fillStyle = C.linerHi;
      for (let y = 0, row = 0; y < 610; y += q / 2, row++) for (let x = row % 2 ? q / 2 : 0; x < 370; x += q) { circ(ctx, x, y, 1.5); ctx.fill(); }
      // gold shine along the top edge of the foil
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(26, 6.5); ctx.lineTo(160, 6.5); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.goldHi; ctx.stroke();
      // the chocolates, where the tray leaves room
      const big = [[44, 34, (x, y) => tag(ctx, x + 22, y + 17, lw)], [32, 30, (x, y) => foilHeart(ctx, x + 16, y + 15, lw)]];
      for (const [w, hh, f] of big) if (r() < 0.8) L.place(w, hh, f, 10);
      for (let i = 0; i < 2; i++) { const cols = [[C.pink, C.pinkHi], [C.gold, C.goldHi], ['#7fb8d8', '#b9dcef'], ['#9bd583', '#cbeeb6']][Math.floor(r() * 4)]; L.place(42, 20, (x, y) => bonbon(ctx, x + 21, y + 10, cols[0], cols[1], lw, 0), 10); }
      for (let i = 0; i < 18; i++) L.place(30, 30, (x, y) => cupped(ctx, x + 15, y + 15, KINDS[Math.floor(r() * KINDS.length)], lw, r), 9);
      for (let i = 0; i < 5; i++) L.place(20, 20, (x, y) => coin(ctx, x + 10, y + 10, lw), 9);
      for (let i = 0; i < 10; i++) L.place(22, 14, (x, y) => curl(ctx, x + 11, y + 7, lw, r() * 3, r() < 0.5 ? C.milkHi : C.darkHi), 7);
      ctx.restore();
    },
    // caramel: a glossy pool with a darker rim, shine and a bubble or two, filling the same area that slows the ball
    slow(ctx, s, px, T, api) {
      const lw = px(1.6);
      ctx.save();
      const path = () => {
        ctx.beginPath();
        if (s.r) { for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, rr = s.r * (1 + 0.035 * Math.sin(a * 3 + s.x) + 0.02 * Math.sin(a * 7 + s.y)); ctx[i ? 'lineTo' : 'moveTo'](s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr); } ctx.closePath(); }
        else ctx.roundRect(s.x, s.y, s.w, s.h, Math.min(22, s.h / 3, s.w / 3));
      };
      const cx = s.r ? s.x : s.x + s.w / 2, cy = s.r ? s.y : s.y + s.h / 2, R = s.r || Math.max(s.w, s.h) / 2;
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R * 1.1);
      g.addColorStop(0, '#f3ab45'); g.addColorStop(0.65, '#d9861f'); g.addColorStop(1, '#a95c14');
      path(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); path(); ctx.clip();
      // a soft darker rim inside the edge
      path(); ctx.lineWidth = px(7); ctx.strokeStyle = 'rgba(120,62,12,.4)'; ctx.stroke();
      // ripples
      ctx.strokeStyle = 'rgba(255,222,160,.55)'; ctx.lineWidth = px(1.6);
      if (s.r) { for (const k of [0.55, 0.78]) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r * k, 3.6, 5.2); ctx.stroke(); } }
      else { const n = Math.max(1, Math.round(s.w / 90)); for (let i = 0; i < n; i++) { const x0 = s.x + (s.w * (i + 0.5)) / n, y0 = s.y + s.h * (0.55 + 0.12 * (i % 2)); ctx.beginPath(); ctx.ellipse(x0, y0, Math.min(30, s.w / n / 3), Math.min(10, s.h / 6), 0, 3.5, 5.9); ctx.stroke(); } }
      // shine
      ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - (s.r ? R * 0.45 : s.h * 0.28), Math.min(R * 0.35, 40), Math.min(R * 0.1, 7), -0.25, 0, TAU); ctx.fillStyle = 'rgba(255,240,205,.7)'; ctx.fill();
      // bubbles
      ctx.fillStyle = 'rgba(255,226,170,.8)'; ctx.strokeStyle = 'rgba(160,92,30,.6)'; ctx.lineWidth = px(1);
      const bx = s.r ? [[0.3, 0.25], [-0.2, 0.4]] : [[0.3, 0.2], [-0.25, 0.25], [0.1, -0.2]];
      for (const [u, v] of bx) { circ(ctx, cx + u * R, cy + v * (s.r ? R : s.h), 2.6); ctx.fill(); ctx.stroke(); }
      ctx.restore();
      path(); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(122,78,50,.65)'; ctx.stroke();
      ctx.restore();
      return true;
    },
  };
})();
