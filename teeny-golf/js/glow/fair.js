// Teeny Golf glow-up for the Carousel fairground: its setting and walls (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is a fairground deck on the fair's lawn. Round it: grass with little flowers and dropped popcorn, and,
// placed per hole only where the course leaves room, a popcorn cart, a candy floss stand, a ticket booth, a hook-a-duck
// tub, lamp posts with fairy lights, balloon bunches tied to posts, flower tubs and a bench.
// The balloons that used to sit over the rails are now tied off on the lawn instead.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    grass: '#8fcf8a', grass2: '#7fc27a', grass3: '#a3dba0', tuft: '#5fa86a', red: '#e8554a', redHi: '#f58b7d', teal: '#35b0a6', tealHi: '#6fd0c6',
    cream: '#fff3d9', yellow: '#f6c64f', yellowHi: '#ffe39a', pink: '#f7a8c2', pinkHi: '#ffd3e1', wood: '#b9855a', woodHi: '#d9a774', iron: '#5f6470',
    blue: '#6fa8e0', white: '#fffaf0', glow: 'rgba(255,233,160,.5)',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  // a scalloped awning across (x, y) of width w, alternating two colours by scallop (a canopy edge, not a background)
  function awning(ctx, x, y, w, h, a, b, lw) {
    rr(ctx, x, y, w, h, 3); ctx.fillStyle = a; ctx.fill(); ink(ctx, lw);
    const n = Math.max(3, Math.round(w / 10)), sw = w / n;
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x + i * sw, y + h); ctx.arc(x + i * sw + sw / 2, y + h, sw / 2, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = i % 2 ? a : b; ctx.fill(); ink(ctx, lw * 0.8); }
  }

  // ---- the pieces, each drawn from its top-left corner inside its box ----
  function popcornCart(ctx, x, y, lw) {   // 46 x 58
    awning(ctx, x + 2, y + 4, 42, 9, C.red, C.cream, lw);
    rr(ctx, x + 6, y + 18, 34, 24, 3); ctx.fillStyle = '#fff6df'; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.yellowHi; for (let i = 0; i < 12; i++) { circ(ctx, x + 11 + (i % 6) * 5, y + 34 - Math.floor(i / 6) * 5 + (i % 2), 2.6); ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = '#d9a83f'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x + 6, y + 18); ctx.lineTo(x + 6, y + 13); ctx.moveTo(x + 40, y + 18); ctx.lineTo(x + 40, y + 13); ink(ctx, lw);
    rr(ctx, x + 4, y + 42, 38, 8, 2); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    for (const wx of [x + 12, x + 34]) { circ(ctx, wx, y + 52, 5); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw); circ(ctx, wx, y + 52, 1.5); ctx.fillStyle = OUT; ctx.fill(); }
  }
  function flossStand(ctx, x, y, lw) {   // 40 x 56: a candy floss stand with three clouds on sticks
    for (const [dx, col] of [[8, C.pink], [20, '#c9b7ef'], [32, C.pinkHi]]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y + 30); ctx.lineTo(x + dx, y + 16); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.fillStyle = col; for (const [ox, oy, r] of [[-4, 0, 5], [4, 0, 5], [0, -5, 5.5], [0, 2, 5]]) { circ(ctx, x + dx + ox, y + 10 + oy, r); ctx.fill(); }
      circ(ctx, x + dx, y + 8, 8); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.stroke();
    }
    rr(ctx, x + 2, y + 28, 36, 24, 3); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 2, y + 28, 36, 6, 3); ctx.fillStyle = C.tealHi; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 20, y + 42, 5); ctx.fillStyle = C.pink; ctx.fill(); ink(ctx, lw * 0.8);
  }
  function ticketBooth(ctx, x, y, lw) {   // 44 x 60
    ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x + 22, y + 2); ctx.lineTo(x + 44, y + 18); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 22, y + 3, 3); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 4, y + 18, 36, 40, 3); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 9, y + 23, 26, 14, 3); ctx.fillStyle = '#bfe3f7'; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 6, y + 40, 32, 5, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.save(); ctx.translate(x + 30, y + 48); ctx.rotate(-0.25); rr(ctx, -7, -4, 14, 8, 1.5); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw * 0.7); ctx.restore();   // a ticket
  }
  function duckTub(ctx, x, y, lw) {   // 52 x 34: hook-a-duck, little rubber ducks bobbing
    ctx.beginPath(); ctx.ellipse(x + 26, y + 18, 25, 15, 0, 0, TAU); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(x + 26, y + 18, 20, 11, 0, 0, TAU); ctx.fillStyle = '#9fd8f0'; ctx.fill(); ink(ctx, lw * 0.7);
    for (const [dx, dy] of [[-10, -2], [3, 3], [12, -3]]) {
      const cx = x + 26 + dx, cy = y + 18 + dy;
      ctx.beginPath(); ctx.ellipse(cx, cy + 1, 5, 3.5, 0, 0, TAU); ctx.fillStyle = C.yellow; ctx.fill(); ink(ctx, lw * 0.7);
      circ(ctx, cx + 2.5, cy - 2.5, 2.6); ctx.fill(); ink(ctx, lw * 0.6);
      ctx.beginPath(); ctx.moveTo(cx + 4.6, cy - 2.8); ctx.lineTo(cx + 7, cy - 2); ctx.lineTo(cx + 4.6, cy - 1.4); ctx.fillStyle = '#f2903d'; ctx.fill();
    }
  }
  function lamp(ctx, x, y, lw) {   // 20 x 58: a fair lamp with a round globe
    const cx = x + 10;
    circ(ctx, cx, y + 9, 11); ctx.fillStyle = C.glow; ctx.fill();
    rr(ctx, cx - 2, y + 14, 4, 38, 2); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
    rr(ctx, cx - 6, y + 50, 12, 7, 3); ctx.fill(); ink(ctx, lw);
    circ(ctx, cx, y + 9, 6.5); ctx.fillStyle = '#fff1b8'; ctx.fill(); ink(ctx, lw);
  }
  function balloons(ctx, x, y, lw, r) {   // 36 x 62: a bunch tied to a little post
    const cols = [[C.red, C.redHi], [C.yellow, C.yellowHi], [C.teal, C.tealHi], [C.blue, '#a9cdf0'], [C.pink, C.pinkHi]];
    const px0 = x + 18, py0 = y + 54, pos = [[-9, 12], [9, 10], [0, 4]];
    rr(ctx, px0 - 3, py0 - 4, 6, 10, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw);
    for (const [dx, dy] of pos) { ctx.beginPath(); ctx.moveTo(px0, py0 - 3); ctx.quadraticCurveTo(px0 + dx * 0.3, py0 - 20, px0 + dx, y + dy + 11); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); }
    for (const [dx, dy] of pos) { const [a, b] = cols[Math.floor(r() * cols.length)]; ctx.beginPath(); ctx.ellipse(px0 + dx, y + dy + 2, 8, 9.5, 0, 0, TAU); ctx.fillStyle = a; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.ellipse(px0 + dx - 3, y + dy - 1, 2, 3, -0.4, 0, TAU); ctx.fillStyle = b; ctx.fill(); }
  }
  function tub(ctx, x, y, lw, r) {   // 30 x 30: a flower tub
    const fl = [C.red, C.yellow, C.white, C.pink, C.blue];
    ctx.fillStyle = C.tuft; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + 7 + i * 4, y + 12, 3.5, 6, (i - 2) * 0.35, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const fx = x + 8 + i * 5, fy = y + 6 + (i % 2) * 4; circ(ctx, fx, fy, 3.2); ctx.fillStyle = fl[Math.floor(r() * fl.length)]; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x + 3, y + 15); ctx.lineTo(x + 27, y + 15); ctx.lineTo(x + 24, y + 29); ctx.lineTo(x + 6, y + 29); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 19); ctx.lineTo(x + 26, y + 19); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.cream; ctx.stroke();
  }
  function bench(ctx, x, y, lw) {   // 50 x 26
    ctx.fillStyle = C.iron; for (const lx of [x + 6, x + 40]) { rr(ctx, lx, y + 14, 4, 11, 2); ctx.fill(); ink(ctx, lw); }
    for (let i = 0; i < 2; i++) { rr(ctx, x + 2, y + 2 + i * 6, 46, 4.5, 2); ctx.fillStyle = i ? C.redHi : C.red; ctx.fill(); ink(ctx, lw); }
    rr(ctx, x, y + 13, 50, 4.5, 2); ctx.fillStyle = C.redHi; ctx.fill(); ink(ctx, lw);
  }
  function popcorn(ctx, x, y, lw) { circ(ctx, x, y, 2.2); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = '#d9a83f'; ctx.stroke(); }
  function flower(ctx, x, y, col) { ctx.fillStyle = col; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(ctx, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.6); ctx.fill(); } circ(ctx, x, y, 1.2); ctx.fillStyle = C.yellow; ctx.fill(); }

  KIT_ART.glow.fair = {
    // the old balloon props sat over the rails; the setting ties its own balloon bunches off on the lawn
    props: (h, props) => props.filter((p) => !/^balloon/.test(p.k)),
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      rr(ctx, 3, 3, 354, 594, 16); ctx.fillStyle = C.grass; ctx.fill();
      ctx.save(); ctx.clip();
      for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.ellipse(r() * 360, r() * 600, 10 + r() * 18, 6 + r() * 8, r() * 3, 0, TAU); ctx.fillStyle = i % 2 ? C.grass2 : C.grass3; ctx.fill(); }
      api.poly(ctx, h.course); ctx.lineWidth = px(22); ctx.strokeStyle = 'rgba(95,140,90,.22)'; ctx.stroke();   // soft shade beside the deck
      ctx.restore();
      rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      const big = [[48, 60, popcornCart], [42, 58, flossStand], [46, 62, ticketBooth], [54, 36, duckTub], [52, 28, bench]];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      for (const [w, hh, f] of big) L.place(w, hh, (x, y) => f(ctx, x, y, lw), 12);
      for (let i = 0; i < 2; i++) L.place(38, 64, (x, y) => balloons(ctx, x, y, lw, r), 10);
      for (let i = 0, n = 2 + Math.floor(r() * 2); i < n; i++) L.place(20, 58, (x, y) => lamp(ctx, x, y, lw), 10);
      for (let i = 0; i < 3; i++) L.place(30, 30, (x, y) => tub(ctx, x, y, lw, r), 10);
      const fl = [C.white, C.pink, C.yellow, C.blue];
      for (let i = 0; i < 60; i++) { const x = 8 + r() * 344, y = 8 + r() * 584; if (!L.free(x, y, 8) || L.taken.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3])) continue; if (i % 3) flower(ctx, x, y, fl[i % 4]); else popcorn(ctx, x, y, lw); }
      ctx.restore();
    },
    // walls: a painted fair board, gold trim and a row of little bulbs (like the rails)
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, along = w >= hh, Lh = along ? w : hh, th = along ? hh : w;
      api.poly(ctx, b); ctx.fillStyle = C.red; ctx.fill();
      ctx.save(); api.poly(ctx, b); ctx.clip();
      ctx.fillStyle = C.yellow; if (along) { ctx.fillRect(bb.x0, bb.y0, w, 3); ctx.fillRect(bb.x0, bb.y1 - 3, w, 3); } else { ctx.fillRect(bb.x0, bb.y0, 3, hh); ctx.fillRect(bb.x1 - 3, bb.y0, 3, hh); }
      for (let s = 10; s < Lh - 4; s += 14) { const x = along ? bb.x0 + s : bb.x0 + w / 2, y = along ? bb.y0 + hh / 2 : bb.y0 + s; circ(ctx, x, y, Math.min(2.6, th / 5)); ctx.fillStyle = '#fff1b8'; ctx.fill(); ctx.lineWidth = px(0.8); ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.restore();
      api.poly(ctx, b); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
  };
})();
