// Teeny Golf glow-up for the Tea party: its setting (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the tablecloth. Round it: the wooden tea table, and, placed per hole where the cloth leaves room,
// cups on saucers, a milk jug, a sugar bowl, a jam jar, a plate of little sandwiches, scones with cream, a slice of
// cake, a vase of flowers, folded napkins and teaspoons. The teapot by the cup is a little smaller and stands back,
// so the cup is no longer crowded (holes 1, 8 and 9).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    wood: '#c9965f', wood2: '#b8854f', grain: 'rgba(140,92,50,.35)',
    china: '#fffaf0', blue: '#8fcfe0', pink: '#f7b5c8', pinkLo: '#e98aa6', mint: '#a8dcc0', lemon: '#f6d36b',
    tea: '#c98a4a', jam: '#d9485a', cream: '#fff4dc', scone: '#e8b874', bread: '#f6e2b8', cress: '#8fc87a', cake: '#f2d29a', icing: '#ffd3e1',
    leaf: '#6fae55', white: '#fffaf0',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };

  function cupSaucer(ctx, x, y, lw, col) {   // 36 x 30, from above
    ctx.beginPath(); ctx.ellipse(x, y, 17, 14, 0, 0, TAU); ctx.fillStyle = C.china; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(x, y, 13, 10.5, 0, 0, TAU); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 10, y - 1, 4, 3, 0, 0, TAU); ink(ctx, lw * 1.4); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.china; ctx.stroke();
    circ(ctx, x, y - 1, 9); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    circ(ctx, x, y - 1, 6.5); ctx.fillStyle = C.tea; ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 2, y - 3, 2.4, 1.2, -0.4, 0, TAU); ctx.fillStyle = 'rgba(255,240,210,.6)'; ctx.fill();
  }
  function jug(ctx, x, y, lw) {   // 26 x 30: a little milk jug
    ctx.beginPath(); ctx.moveTo(x + 5, y + 6); ctx.lineTo(x + 19, y + 6); ctx.quadraticCurveTo(x + 23, y + 20, x + 19, y + 29); ctx.lineTo(x + 5, y + 29); ctx.quadraticCurveTo(x + 1, y + 20, x + 5, y + 6); ctx.closePath(); ctx.fillStyle = C.china; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 5, y + 6); ctx.lineTo(x + 1, y + 3); ctx.lineTo(x + 7, y + 6); ink(ctx, lw);
    ctx.beginPath(); ctx.arc(x + 21, y + 17, 5, -1.2, 1.2); ink(ctx, lw * 1.2);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 17); ctx.lineTo(x + 20, y + 17); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.pink; ctx.stroke();
  }
  function sugarBowl(ctx, x, y, lw) {   // 30 x 26
    ctx.beginPath(); ctx.ellipse(x + 15, y + 14, 13, 10, 0, 0, TAU); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(x + 15, y + 13, 9, 6.5, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ink(ctx, lw * 0.7);
    ctx.fillStyle = '#f2ece2'; for (const [dx, dy] of [[-4, -1], [2, -2], [-1, 2], [4, 2]]) { ctx.beginPath(); ctx.rect(x + 15 + dx - 2, y + 13 + dy - 2, 4, 4); ctx.fill(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  function jamJar(ctx, x, y, lw) {   // 22 x 28
    ctx.beginPath(); ctx.roundRect(x + 2, y + 8, 18, 19, 5); ctx.fillStyle = C.jam; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 12); ctx.lineTo(x + 6, y + 22); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 9); ctx.quadraticCurveTo(x + 11, y - 1, x + 22, y + 9); ctx.lineTo(x + 18, y + 11); ctx.lineTo(x + 4, y + 11); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.pinkLo; for (const dx of [6, 11, 16]) { circ(ctx, x + dx, y + 7, 1.1); ctx.fill(); }
  }
  function sandwiches(ctx, x, y, lw) {   // 50 x 36: a plate of little triangle sandwiches
    ctx.beginPath(); ctx.ellipse(x + 25, y + 18, 24, 17, 0, 0, TAU); ctx.fillStyle = C.china; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(x + 25, y + 18, 19, 13, 0, 0, TAU); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.blue; ctx.stroke();
    for (const [dx, dy, a] of [[-8, -2, 0.2], [6, -4, -0.4], [0, 6, 2.9]]) {
      ctx.save(); ctx.translate(x + 25 + dx, y + 18 + dy); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-8, 5); ctx.lineTo(8, 5); ctx.lineTo(0, -7); ctx.closePath(); ctx.fillStyle = C.bread; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(7, 5); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.cress; ctx.stroke();
      ctx.restore();
    }
  }
  function scones(ctx, x, y, lw) {   // 46 x 32: scones with cream and jam on a plate
    ctx.beginPath(); ctx.ellipse(x + 23, y + 16, 22, 15, 0, 0, TAU); ctx.fillStyle = C.china; ctx.fill(); ink(ctx, lw);
    for (const dx of [-8, 8]) {
      circ(ctx, x + 23 + dx, y + 16, 8); ctx.fillStyle = C.scone; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.ellipse(x + 23 + dx, y + 14, 5.5, 4, 0, 0, TAU); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw * 0.6);
      circ(ctx, x + 23 + dx, y + 12.5, 2.4); ctx.fillStyle = C.jam; ctx.fill();
    }
  }
  function cakeSlice(ctx, x, y, lw) {   // 34 x 30: a slice of layer cake on a small plate
    ctx.beginPath(); ctx.ellipse(x + 17, y + 17, 16, 12, 0, 0, TAU); ctx.fillStyle = C.china; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 20); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 28, y + 6); ctx.lineTo(x + 6, y + 12); ctx.closePath(); ctx.fillStyle = C.cake; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 16); ctx.lineTo(x + 28, y + 10); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = C.jam; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6, y + 12); ctx.lineTo(x + 28, y + 6); ctx.lineTo(x + 24, y + 3); ctx.lineTo(x + 4, y + 9); ctx.closePath(); ctx.fillStyle = C.icing; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 20, y + 4, 2.4); ctx.fillStyle = C.jam; ctx.fill(); ink(ctx, lw * 0.6);
  }
  function vase(ctx, x, y, lw, r) {   // 30 x 44: a vase of flowers
    const fl = [C.pink, C.lemon, C.white, '#b9a3e3', C.pinkLo];
    ctx.lineWidth = lw; ctx.strokeStyle = C.leaf; for (const dx of [-7, -2, 3, 8]) { ctx.beginPath(); ctx.moveTo(x + 15, y + 26); ctx.lineTo(x + 15 + dx, y + 10); ctx.stroke(); }
    ctx.fillStyle = C.leaf; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + 15 + s * 7, y + 20, 5, 2.4, s * 0.6, 0, TAU); ctx.fill(); }
    for (const [dx, dy] of [[-8, 8], [-2, 4], [4, 6], [9, 9], [1, 11]]) { const c = fl[Math.floor(r() * fl.length)]; ctx.fillStyle = c; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(ctx, x + 15 + dx + Math.cos(a) * 2.6, y + dy + Math.sin(a) * 2.6, 2); ctx.fill(); } circ(ctx, x + 15 + dx, y + dy, 1.4); ctx.fillStyle = C.lemon; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x + 10, y + 24); ctx.lineTo(x + 20, y + 24); ctx.quadraticCurveTo(x + 26, y + 34, x + 21, y + 43); ctx.lineTo(x + 9, y + 43); ctx.quadraticCurveTo(x + 4, y + 34, x + 10, y + 24); ctx.closePath(); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 9, y + 32); ctx.lineTo(x + 21, y + 32); ctx.lineWidth = lw; ctx.strokeStyle = C.white; ctx.stroke();
  }
  function napkin(ctx, x, y, lw, col) {   // 26 x 24: a folded napkin
    ctx.beginPath(); ctx.moveTo(x + 2, y + 4); ctx.lineTo(x + 24, y + 2); ctx.lineTo(x + 22, y + 22); ctx.lineTo(x + 4, y + 22); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 4); ctx.lineTo(x + 22, y + 22); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = 'rgba(122,78,50,.45)'; ctx.stroke();
  }
  function spoon(ctx, x, y, lw, a) {   // 30 x 12
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(5, 0); ctx.lineWidth = lw * 2.6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = '#d9dde6'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(9, 0, 5, 3.5, 0, 0, TAU); ctx.fillStyle = '#d9dde6'; ctx.fill(); ink(ctx, lw);
    ctx.restore();
  }

  KIT_ART.glow.tea = {
    // the teapot by the cup: a touch smaller and set back from the cup, so the cup is not crowded
    props: (h, props) => props.map((p) => p.k === 'teapot' ? { ...p, s: 0.62, x: p.x + (p.flip ? 22 : -24), y: p.y + 4 } : p),
    setting(ctx, h, px, T, api) {
      const lw = px(1.6), L = api.layout(h), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.fillStyle = C.wood; ctx.fill();
      ctx.save(); ctx.clip();
      for (let x = 0, i = 0; x < 360; x += 45, i++) { ctx.fillStyle = i % 2 ? C.wood : C.wood2; ctx.fillRect(x, 0, 45, 600); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.lineWidth = px(1.6); ctx.strokeStyle = 'rgba(122,78,50,.5)'; ctx.stroke(); }
      ctx.strokeStyle = C.grain; ctx.lineWidth = px(1);
      for (let i = 0; i < 40; i++) { const x = r() * 360, y = r() * 600, L0 = 30 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 2, y + L0 * 0.3, x - 2, y + L0 * 0.6, x, y + L0); ctx.stroke(); }
      api.poly(ctx, h.course); ctx.lineWidth = px(16); ctx.strokeStyle = 'rgba(110,70,40,.22)'; ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ink(ctx, px(2.5));
      const cols = [C.blue, C.pink, C.mint, C.lemon];
      // each piece drawn a touch bigger (k) where there is room, then smaller pieces fill what is left, so the table looks set
      const Z = (w, hh, k, f) => L.place(Math.ceil(w * k), Math.ceil(hh * k), (x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f(0, 0); ctx.restore(); }, 6);
      const big = [[52, 38, (x, y) => sandwiches(ctx, x, y, lw)], [48, 34, (x, y) => scones(ctx, x, y, lw)], [32, 46, (x, y) => vase(ctx, x, y, lw, r)], [36, 32, (x, y) => cakeSlice(ctx, x, y, lw)],
        [28, 32, (x, y) => jug(ctx, x, y, lw)], [32, 28, (x, y) => sugarBowl(ctx, x, y, lw)], [24, 30, (x, y) => jamJar(ctx, x, y, lw)]];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      for (const [w, hh, f] of big) Z(w, hh, 1.3, f) || Z(w, hh, 1.05, f);
      for (let i = 0; i < 6; i++) Z(38, 32, 1.25, (x, y) => cupSaucer(ctx, x + 19, y + 16, lw, cols[i % 4])) || Z(38, 32, 1, (x, y) => cupSaucer(ctx, x + 19, y + 16, lw, cols[i % 4]));
      for (const [w, hh, f] of big) Z(w, hh, 1.05, f);   // a second round of the smaller pieces where gaps remain
      for (let i = 0; i < 4; i++) Z(28, 26, 1.15, (x, y) => napkin(ctx, x, y, lw, cols[(i + 1) % 4]));
      for (let i = 0; i < 6; i++) Z(32, 14, 1.1, (x, y) => spoon(ctx, x + 16, y + 7, lw, (r() - 0.5) * 0.8));
      for (let i = 0; i < 8; i++) Z(38, 32, 0.85, (x, y) => cupSaucer(ctx, x + 19, y + 16, lw, cols[(i + 2) % 4]));
      // the narrowest edges: little cups, sugar bowls and spoons tucked in close
      const Zs = (w, hh, k, f) => L.place(Math.ceil(w * k), Math.ceil(hh * k), (x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f(0, 0); ctx.restore(); }, 3);
      for (let i = 0; i < 10; i++) Zs(38, 32, 0.68, (x, y) => (i % 3 === 2 ? sugarBowl(ctx, x + 3, y + 3, lw) : cupSaucer(ctx, x + 19, y + 16, lw, cols[i % 4])));
      for (let i = 0; i < 6; i++) Zs(24, 30, 0.8, (x, y) => (i % 2 ? jamJar(ctx, x, y, lw) : jug(ctx, x, y, lw)));
      ctx.restore();
    },
  };
})();
