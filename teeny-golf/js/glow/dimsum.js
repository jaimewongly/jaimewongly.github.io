// Teeny Golf glow-up for the dimsum world: its setting, walls and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is Leelee's bamboo mat on a teak worktop. Round it, where the course leaves room: a tray of tea, steamer
// baskets, a plate of har gow, custard buns, a rice bowl with chopsticks, a bowl of mandarins, bok choy, spring rolls,
// a sauce dish and a rolling pin. A gap between two counters shows the kitchen's tiled floor down below, and the
// aisle runs on past the course. Each hole keeps its own layout (seeded by its name).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    teak: '#c48a5a', teak2: '#bb8152', teak3: '#cd966a', grain: '#a96f45', tile: '#efe2cc', tile2: '#e6d4b8', grout: '#d2bb98',
    shade: 'rgba(122,78,50,.22)', plate: '#fffaf3', rim: '#8fb36a', jade: '#8fc4a4', jadeHi: '#b6dcc4', red: '#e8694f', redLo: '#c9533e',
    tea: '#d9a45a', bamboo: '#e2c08a', leaf: '#7cbf6a', leafHi: '#a6d98c', stem: '#eef3d8', orange: '#f4a245', rice: '#fffdf6',
    roll: '#e9b36b', rollHi: '#f6cf8a', wood: '#d9a774', woodLo: '#b9855a',
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };

  // ---- the pieces, all seen from above, each drawn from the top-left corner (x, y) of its box ----
  function cupTop(ctx, x, y, lw) {   // a little tea cup, radius 9, centred on (x, y)
    disc(ctx, x, y, 9, C.plate, lw); disc(ctx, x, y, 6, C.tea, lw * 0.6);
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 2, 0, TAU); ctx.fillStyle = 'rgba(255,250,240,.7)'; ctx.fill();
  }
  function teaTray(ctx, x, y, lw, T, api) {   // 72 x 50: a lacquer tray with the teapot and two cups
    rr(ctx, x, y, 72, 50, 8); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 5, y + 5, 62, 40, 5); ctx.fillStyle = C.redLo; ctx.fill();
    if (!api.sp(ctx, T, 'teapot', x + 26, y + 25, 0.8)) { disc(ctx, x + 26, y + 25, 15, C.jade, lw); disc(ctx, x + 26, y + 25, 5, C.jadeHi, lw); }
    cupTop(ctx, x + 57, y + 15, lw); cupTop(ctx, x + 57, y + 36, lw);
  }
  function steamers(ctx, x, y, lw, T, api) {   // 50 x 50: a closed steamer basket
    if (api.sp(ctx, T, 'steamer', x + 25, y + 25, 50 / 56)) return;
    disc(ctx, x + 25, y + 25, 23, C.bamboo, lw);
  }
  function harGow(ctx, x, y, lw, T, api) {   // 54 x 40: an oval plate of three har gow
    oval(ctx, x + 27, y + 20, 26, 19, C.plate, lw); ctx.beginPath(); ctx.ellipse(x + 27, y + 20, 21, 14.5, 0, 0, TAU); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.rim; ctx.stroke();
    for (const [dx, dy] of [[-10, -4], [9, -5], [0, 7]]) if (!api.sp(ctx, T, 'dumpling', x + 27 + dx, y + 20 + dy, 0.55)) oval(ctx, x + 27 + dx, y + 20 + dy, 9, 8, '#f7f0e4', lw);
  }
  function buns(ctx, x, y, lw, T, api) {   // 44 x 36: a small plate of custard buns
    oval(ctx, x + 22, y + 18, 21, 17, C.plate, lw); ctx.beginPath(); ctx.ellipse(x + 22, y + 18, 16.5, 13, 0, 0, TAU); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.red; ctx.stroke();
    for (const dx of [-7, 7]) if (!api.sp(ctx, T, 'bun', x + 22 + dx, y + 18, 0.5)) { disc(ctx, x + 22 + dx, y + 18, 8, '#fbf3e3', lw); disc(ctx, x + 22 + dx, y + 18, 1.8, C.red, 0); }
  }
  function riceBowl(ctx, x, y, lw) {   // 44 x 40: a bowl of rice with chopsticks laid across
    disc(ctx, x + 18, y + 22, 17, '#dfeef5', lw); disc(ctx, x + 18, y + 22, 13, C.rice, lw * 0.6);
    ctx.fillStyle = '#efe7d6'; for (const [dx, dy] of [[-5, -3], [3, -6], [5, 3], [-3, 5], [0, 0]]) { ctx.beginPath(); ctx.ellipse(x + 18 + dx, y + 22 + dy, 2, 1.2, dx, 0, TAU); ctx.fill(); }
    for (const o of [-2.5, 2.5]) { ctx.beginPath(); ctx.moveTo(x + 4, y + 8 + o); ctx.lineTo(x + 40, y + 4 + o); ctx.lineWidth = lw + 2.6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.wood; ctx.stroke(); }
  }
  function mandarins(ctx, x, y, lw) {   // 46 x 40: a blue-and-white bowl of mandarins
    disc(ctx, x + 23, y + 21, 19, '#e6f0f6', lw);
    ctx.beginPath(); ctx.arc(x + 23, y + 21, 15.5, 0, TAU); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#7fa6cf'; ctx.stroke();
    for (const [dx, dy] of [[-6, 3], [6, 4], [0, -6]]) {
      disc(ctx, x + 23 + dx, y + 21 + dy, 7.5, C.orange, lw);
      ctx.beginPath(); ctx.arc(x + 21 + dx, y + 19 + dy, 1.8, 0, TAU); ctx.fillStyle = '#fbc77d'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 26 + dx, y + 16 + dy, 4, 2, -0.6, 0, TAU); ctx.fillStyle = C.leaf; ctx.fill(); ink(ctx, lw * 0.6);
    }
  }
  function bokChoy(ctx, x, y, lw) {   // 52 x 30: two heads of bok choy
    for (const [oy, a] of [[9, -0.08], [21, 0.08]]) {
      ctx.save(); ctx.translate(x + 26, y + oy); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-8, -6, 4, -4); ctx.lineTo(4, 4); ctx.quadraticCurveTo(-8, 6, -24, 0); ctx.closePath(); ctx.fillStyle = C.stem; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(12, -11, 24, -7, 23, 0); ctx.bezierCurveTo(24, 7, 12, 11, 0, 4); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(19, 0); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.leafHi; ctx.stroke();
      ctx.restore();
    }
  }
  function springRolls(ctx, x, y, lw) {   // 56 x 34: a long plate of three spring rolls
    rr(ctx, x + 1, y + 2, 54, 30, 10); ctx.fillStyle = C.plate; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 5, y + 6, 46, 22, 7); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = C.rim; ctx.stroke();
    for (let i = 0; i < 3; i++) { rr(ctx, x + 10, y + 7 + i * 7, 36, 7, 3.5); ctx.fillStyle = i % 2 ? C.rollHi : C.roll; ctx.fill(); ink(ctx, lw * 0.8); }
  }
  function sauceDish(ctx, x, y, lw, T, api) {   // 40 x 30: the sauce dish and a porcelain spoon
    if (!api.sp(ctx, T, 'sauce', x + 14, y + 15, 1)) { disc(ctx, x + 14, y + 15, 12, C.plate, lw); disc(ctx, x + 14, y + 15, 8, '#7b4a3c', 0); }
    ctx.beginPath(); ctx.ellipse(x + 32, y + 10, 6, 4.5, 0.4, 0, TAU); ctx.fillStyle = C.plate; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 32, y + 13, 4, 14, 2); ctx.fillStyle = C.plate; ctx.fill(); ink(ctx, lw * 0.8);
  }
  function rollingPin(ctx, x, y, lw) {   // 64 x 22: a rolling pin and three round wrappers
    for (let i = 0; i < 3; i++) disc(ctx, x + 10 + i * 9, y + 13, 8, '#fbf3df', lw * 0.7);
    rr(ctx, x + 30, y + 2, 28, 9, 4.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    for (const hx of [x + 28, x + 59]) { rr(ctx, hx - 3, y + 4, 6, 5, 2.5); ctx.fillStyle = C.woodLo; ctx.fill(); ink(ctx, lw * 0.8); }
  }
  function lone(ctx, x, y, lw) { cupTop(ctx, x + 11, y + 11, lw); }   // 22 x 22: a single cup of tea

  // a gap's aisle: the kitchen's tiled floor far below, the counter's shadow along its edges
  function floorTiles(ctx, b, lw) {
    ctx.save(); ctx.beginPath(); ctx.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); ctx.clip();
    ctx.fillStyle = C.tile; ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    const s = 30;
    for (let y = Math.floor(b.y0 / s) * s; y < b.y1; y += s) for (let x = Math.floor(b.x0 / s) * s; x < b.x1; x += s)
      if (((x / s) + (y / s)) % 3 === 0) { ctx.fillStyle = C.tile2; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); }
    ctx.strokeStyle = C.grout; ctx.lineWidth = lw * 0.8;
    for (let y = Math.floor(b.y0 / s) * s; y <= b.y1; y += s) { ctx.beginPath(); ctx.moveTo(b.x0, y); ctx.lineTo(b.x1, y); ctx.stroke(); }
    for (let x = Math.floor(b.x0 / s) * s; x <= b.x1; x += s) { ctx.beginPath(); ctx.moveTo(x, b.y0); ctx.lineTo(x, b.y1); ctx.stroke(); }
    ctx.restore();
  }
  // the aisle a gap belongs to: across the board for a band, top to bottom for a channel
  function aisle(dr, api) {
    const b = api.bbox(dr), wide = b.x1 - b.x0 >= b.y1 - b.y0;
    return wide ? { x0: 0, y0: b.y0, x1: 360, y1: b.y1, wide } : { x0: b.x0, y0: 0, x1: b.x1, y1: 600, wide };
  }
  function shadows(ctx, a) {
    ctx.fillStyle = C.shade;
    if (a.wide) { ctx.fillRect(a.x0, a.y0, a.x1 - a.x0, 9); ctx.fillRect(a.x0, a.y1 - 4, a.x1 - a.x0, 4); }
    else { ctx.fillRect(a.x0, a.y0, 9, a.y1 - a.y0); ctx.fillRect(a.x1 - 4, a.y0, 4, a.y1 - a.y0); }
  }

  KIT_ART.glow.dimsum = {
    setting(ctx, h, px, T, api) {
      const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]];
      for (const pr of (h.decor && h.decor.props) || []) keep.push([pr.x, pr.y, 40]);   // the hole's own teapot, sauce or lantern stays
      const L = api.layout(h, keep), r = L.rnd;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // the worktop: teak planks with a soft grain
      rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
      for (let y = 0, i = 0; y < 600; y += 44, i++) {
        ctx.fillStyle = [C.teak, C.teak2, C.teak3][i % 3]; ctx.fillRect(0, y, 360, 44);
        ctx.strokeStyle = C.grain; ctx.lineWidth = lw * 0.6;
        for (let k = 0; k < 3; k++) { const gy = y + 10 + k * 12 + r() * 4, gx = r() * 200; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.bezierCurveTo(gx + 40, gy - 2, gx + 80, gy + 2, gx + 120 + r() * 60, gy); ctx.stroke(); }
        const jx = 60 + r() * 240; ctx.beginPath(); ctx.moveTo(jx, y + 2); ctx.lineTo(jx, y + 42); ctx.lineWidth = lw * 0.8; ctx.stroke();
        ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(360, y); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = OUT; ctx.stroke(); ctx.globalAlpha = 1;
      }
      // the aisles between counters, running on past the course
      for (const dr of h.drops) {
        const a = aisle(dr, api); floorTiles(ctx, a, lw); shadows(ctx, a);
        ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.beginPath();
        if (a.wide) { ctx.moveTo(0, a.y0); ctx.lineTo(360, a.y0); ctx.moveTo(0, a.y1); ctx.lineTo(360, a.y1); }
        else { ctx.moveTo(a.x0, 0); ctx.lineTo(a.x0, 600); ctx.moveTo(a.x1, 0); ctx.lineTo(a.x1, 600); }
        ctx.stroke();
        L.taken.push([a.x0 - 6, a.y0 - 6, a.x1 + 6, a.y1 + 6]);
      }
      ctx.restore();
      rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      // the kitchen's things, bigger first, each only where it fits; the choice and order vary per hole
      const big = [[72, 50, teaTray], [54, 40, harGow], [56, 34, springRolls], [46, 40, mandarins], [44, 40, riceBowl], [52, 30, bokChoy], [44, 36, buns], [40, 30, sauceDish], [64, 22, rollingPin], [50, 50, steamers]];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      // (a piece that won't fit lying across may fit turned a quarter, along a narrow side of the worktop)
      const put = (w, hh, f, m) => L.place(w, hh, (x, y) => f(ctx, x, y, lw, T, api), m)
        || (w !== hh && L.place(hh, w, (x, y) => { ctx.save(); ctx.translate(x + hh, y); ctx.rotate(Math.PI / 2); f(ctx, 0, 0, lw, T, api); ctx.restore(); }, m));
      for (const [w, hh, f] of big) put(w, hh, f, 16);
      for (let i = 0; i < 2; i++) put(40, 40, (c, x, y) => { c.save(); c.translate(x, y); c.scale(0.8, 0.8); steamers(c, 0, 0, lw / 0.8, T, api); c.restore(); }, 16);
      for (let i = 0; i < 4; i++) put(22, 22, lone, 16);
      // a few crumbs of flour and sesame
      for (let i = 0; i < 30; i++) { const x = 10 + r() * 340, y = 10 + r() * 580; if (L.free(x, y, 16) && !L.taken.some((q) => x > q[0] - 3 && x < q[2] + 3 && y > q[1] - 3 && y < q[3] + 3)) { ctx.beginPath(); ctx.ellipse(x, y, 1.6, 1, r() * 3, 0, TAU); ctx.fillStyle = i % 2 ? '#f6ead0' : '#fff6e0'; ctx.fill(); } }
      ctx.restore();
    },
    // the gap between counters: the same tiled floor, seen far below, exactly where the ball drops
    drop(ctx, dr, px, T, api) {
      const a = aisle(dr, api);
      ctx.save(); api.poly(ctx, dr); ctx.clip(); floorTiles(ctx, a, px(1.8)); shadows(ctx, a); ctx.restore();
      api.poly(ctx, dr); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
  };
})();
