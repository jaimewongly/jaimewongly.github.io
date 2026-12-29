// Teeny Golf glow-up for Rainy Day Attic: its setting, trunks and rain (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the attic's old teal rug. Round it, on wide pine floorboards, where the course leaves room: a round
// attic window with the rain running down it, cardboard boxes, a stack of hat boxes, a bucket catching a drip, an old
// suitcase, a toy sailboat, a basket of yarn, a toy drum, a leaning picture and little stacks of blocks. The wall bars
// are steamer trunks; the world's flair: knock a trunk and its lid hops up, and a toy peeks out (a duckling, a ball,
// a block) before the lid drops shut again. The gaps where the floorboards are up show the joists below.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2, PI = Math.PI;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const C = { pine: '#e3b77e', pine2: '#d3a46b', pine3: '#eec894', knot: '#c08c55', card: '#d9aa6e', card2: '#c4925a', card3: '#ecc58c', red: '#e0584c', red2: '#f08a7c',
    teal: '#4fa79b', teal2: '#7ccabd', mustard: '#e8b443', mustard2: '#f5d47e', sky: '#78a7dc', sky2: '#a6c6ec', rain: '#8eaed6', rain2: '#b9cfec', cream: '#fff6e4',
    cream2: '#f1e2c6', wood: '#b9824f', wood2: '#d6a56c', wood3: '#93633a', rose: '#e9a0a8', leaf: '#7cbf6a', plum: '#9b7bb0', navy: '#4f5f8a', tin: '#a9b4bf', tin2: '#c9d2da' };
  const YARN = [C.rose, C.sky, C.mustard, C.leaf, C.plum];
  let curH = null;
  const spots = new WeakMap();   // where each hole's attic window went (for the rain)

  // ---- the pieces, upright, each in its box (x, y top left; w x h) ----
  function window0(ctx, x, y, lw, r, w, hh) {   // 46 x 46: a round attic window, four panes, grey rain sky
    const cx = x + w / 2, cy = y + hh / 2, R = w / 2 - 2;
    disc(ctx, cx, cy, R, C.wood2, lw);
    disc(ctx, cx, cy, R - 5, '#9fb3cf', lw * 0.8);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, TAU); ctx.clip();
    oval(ctx, cx - 9, cy - 6, 14, 7, '#c3d0e2', 0); oval(ctx, cx + 8, cy - 9, 11, 6, '#c3d0e2', 0);   // two grey clouds
    oval(ctx, cx - 2, cy + 16, 30, 9, '#7f9cbf', 0);                                                   // the wet rooftops beyond
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx, cy - R + 4); ctx.lineTo(cx, cy + R - 4); ctx.moveTo(cx - R + 4, cy); ctx.lineTo(cx + R - 4, cy);
    ctx.lineWidth = 3.4 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3.4; ctx.strokeStyle = C.wood2; ctx.stroke();
    rr(ctx, cx - R + 2, cy + R - 5, 2 * R - 4, 6, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);   // the sill
  }
  function box(ctx, x, y, lw, r, w, hh) {   // 40 x 34: a cardboard box, flaps open, tape down the middle
    rr(ctx, x + 2, y + 10, w - 4, hh - 10, 2); ctx.fillStyle = C.card; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 10); ctx.lineTo(x - 2, y + 2); ctx.lineTo(x + w / 2 - 2, y + 4); ctx.lineTo(x + w / 2, y + 10); ctx.closePath(); ctx.fillStyle = C.card3; ctx.fill(); ink(ctx, lw * 0.9);
    ctx.beginPath(); ctx.moveTo(x + w - 2, y + 10); ctx.lineTo(x + w + 2, y + 2); ctx.lineTo(x + w / 2 + 2, y + 4); ctx.lineTo(x + w / 2, y + 10); ctx.closePath(); ctx.fillStyle = C.card3; ctx.fill(); ink(ctx, lw * 0.9);
    ctx.beginPath(); ctx.rect(x + w / 2 - 3, y + 10, 6, hh - 10); ctx.fillStyle = C.card2; ctx.fill();
    rr(ctx, x + 7, y + 16, 12, 7, 1); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw * 0.6);   // a label, no letters
  }
  function hatStack(ctx, x, y, lw) {   // 32 x 40: three hat boxes stacked, each with its band
    const L = [[x + 1, y + 26, 30, 13, C.rose, C.cream], [x + 4, y + 14, 24, 12, C.sky2, C.red], [x + 7, y + 3, 18, 11, C.mustard2, C.teal]];
    for (const [bx, by, bw, bh, f, band] of L) {
      rr(ctx, bx, by, bw, bh, 3); ctx.fillStyle = f; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.rect(bx + 1, by + bh * 0.42, bw - 2, 3.4); ctx.fillStyle = band; ctx.fill();
      rr(ctx, bx - 1, by - 1.5, bw + 2, 4, 2); ctx.fillStyle = f; ctx.fill(); ink(ctx, lw * 0.8);
    }
    oval(ctx, x + 16, y + 2, 3.4, 2.2, C.teal, lw * 0.6);
  }
  function bucket(ctx, x, y, lw) {   // 28 x 30: a tin bucket catching the drip from the roof
    ctx.beginPath(); ctx.moveTo(x + 2, y + 9); ctx.lineTo(x + 26, y + 9); ctx.lineTo(x + 23, y + 29); ctx.lineTo(x + 5, y + 29); ctx.closePath(); ctx.fillStyle = C.tin; ctx.fill(); ink(ctx, lw);
    oval(ctx, x + 14, y + 9, 12, 3.6, C.tin2, lw); oval(ctx, x + 14, y + 9.5, 9, 2.2, C.rain, 0);
    ctx.beginPath(); ctx.moveTo(x + 7, y + 15); ctx.lineTo(x + 8, y + 26); ctx.lineWidth = 2; ctx.strokeStyle = C.tin2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 14, y + 9, 13, PI * 1.08, PI * 1.92); ctx.lineWidth = 1.6; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function suitcase(ctx, x, y, lw) {   // 42 x 30: an old suitcase stood on its end, two buckles and a handle
    rr(ctx, x + 15, y + 1, 12, 6, 3); ctx.lineWidth = 2.6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.wood3; ctx.stroke();
    rr(ctx, x + 1, y + 5, 40, 24, 4); ctx.fillStyle = C.navy; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 8, 34, 18, 3); ctx.lineWidth = 1.2; ctx.strokeStyle = '#6b7db0'; ctx.stroke();
    for (const bx of [x + 9, x + 29]) { ctx.beginPath(); ctx.rect(bx, y + 5, 4, 24); ctx.fillStyle = C.wood3; ctx.fill(); rr(ctx, bx - 1, y + 13, 6, 5, 1); ctx.fillStyle = C.mustard; ctx.fill(); ink(ctx, lw * 0.7); }
    disc(ctx, x + 21, y + 17, 3.2, C.red, lw * 0.7);   // a travel sticker
  }
  function sailboat(ctx, x, y, lw) {   // 30 x 34: a toy sailboat on a little stand
    ctx.beginPath(); ctx.moveTo(x + 15, y + 2); ctx.lineTo(x + 15, y + 22); ctx.lineWidth = 2 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = C.wood; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 17, y + 4); ctx.lineTo(x + 28, y + 19); ctx.lineTo(x + 17, y + 19); ctx.closePath(); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 13, y + 7); ctx.lineTo(x + 4, y + 19); ctx.lineTo(x + 13, y + 19); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 1, y + 21); ctx.lineTo(x + 29, y + 21); ctx.lineTo(x + 24, y + 28); ctx.lineTo(x + 6, y + 28); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 9, y + 29, 12, 4, 1.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
  }
  function yarn(ctx, x, y, lw, r) {   // 36 x 28: a wicker basket of yarn balls, one with its knitting needles
    const n = Math.floor(r() * 5);
    for (const [bx, by, br, k] of [[x + 10, y + 12, 7, 0], [x + 20, y + 9, 7.5, 1], [x + 28, y + 13, 6.5, 2]]) {
      disc(ctx, bx, by, br, YARN[(n + k) % YARN.length], lw);
      ctx.beginPath(); ctx.arc(bx - 2, by + 1, br * 0.6, -1.2, 0.8); ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,246,228,.6)'; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x + 16, y + 2); ctx.lineTo(x + 24, y + 16); ctx.moveTo(x + 26, y + 1); ctx.lineTo(x + 21, y + 16); ctx.lineWidth = 1.8 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = C.wood2; ctx.stroke();
    rr(ctx, x + 1, y + 14, 34, 13, 4); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + 6 + k * 6, y + 15); ctx.lineTo(x + 6 + k * 6, y + 26); ctx.lineWidth = 1; ctx.strokeStyle = C.wood; ctx.stroke(); }
  }
  function drum(ctx, x, y, lw) {   // 28 x 28: a toy drum with its zig-zag cord and two sticks
    rr(ctx, x + 2, y + 8, 24, 18, 3); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 10); for (let k = 0; k < 6; k++) ctx.lineTo(x + 5 + k * 4, k % 2 ? y + 10 : y + 23); ctx.lineWidth = 1.4; ctx.strokeStyle = C.cream; ctx.stroke();
    oval(ctx, x + 14, y + 8, 12, 3.8, C.cream2, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 1); ctx.lineTo(x + 13, y + 7); ctx.moveTo(x + 24, y + 2); ctx.lineTo(x + 17, y + 7); ctx.lineWidth = 2 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = C.wood2; ctx.stroke();
    disc(ctx, x + 6, y + 1, 2.2, C.mustard, lw * 0.6); disc(ctx, x + 24, y + 2, 2.2, C.mustard, lw * 0.6);
  }
  function picture(ctx, x, y, lw) {   // 30 x 38: a picture leaning on the wall: green hills and a sun
    ctx.save(); ctx.translate(x + 15, y + 38); ctx.rotate(-0.06);
    rr(ctx, -14, -37, 28, 36, 2); ctx.fillStyle = C.mustard; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.rect(-10, -33, 20, 28); ctx.fillStyle = C.sky2; ctx.fill(); ink(ctx, lw * 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(-10, -33, 20, 28); ctx.clip();
    oval(ctx, -5, -7, 13, 8, C.leaf, 0); oval(ctx, 8, -5, 11, 7, '#5fa252', 0); disc(ctx, 4, -25, 3.4, C.mustard2, 0);
    ctx.restore(); ctx.restore();
  }
  function stack(ctx, x, y, lw, r) {   // 26 x 30: a little stack of toy blocks
    const cols = [C.teal, C.mustard, C.red, C.sky, C.leaf], n = Math.floor(r() * 5);
    rr(ctx, x + 1, y + 18, 12, 12, 2); ctx.fillStyle = cols[n % 5]; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 13, y + 18, 12, 12, 2); ctx.fillStyle = cols[(n + 1) % 5]; ctx.fill(); ink(ctx, lw);
    ctx.save(); ctx.translate(x + 13, y + 12); ctx.rotate(0.12); rr(ctx, -6, -6, 12, 12, 2); ctx.fillStyle = cols[(n + 2) % 5]; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = 'rgba(255,246,228,.85)'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill(); ctx.restore();
  }

  function lamp(ctx, x, y, lw) {   // 26 x 50: an old standard lamp with a fringed shade
    ctx.beginPath(); ctx.moveTo(x + 13, y + 16); ctx.lineTo(x + 13, y + 46); ctx.lineWidth = 2.6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.wood3; ctx.stroke();
    oval(ctx, x + 13, y + 47, 9, 2.6, C.wood3, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 2); ctx.lineTo(x + 20, y + 2); ctx.lineTo(x + 25, y + 16); ctx.lineTo(x + 1, y + 16); ctx.closePath(); ctx.fillStyle = C.rose; ctx.fill(); ink(ctx, lw);
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x + 3 + k * 4, y + 16); ctx.lineTo(x + 3 + k * 4, y + 19); ctx.lineWidth = 1.4; ctx.strokeStyle = C.mustard; ctx.stroke(); }
  }
  function books(ctx, x, y, lw) {   // 30 x 30: a pile of old books
    const L = [[x + 1, y + 21, 28, 8, C.navy], [x + 4, y + 13, 23, 8, C.red], [x + 2, y + 5, 25, 8, C.teal]];
    for (const [bx, by, bw, bh, f] of L) { rr(ctx, bx, by, bw, bh, 1.5); ctx.fillStyle = f; ctx.fill(); ink(ctx, lw); ctx.beginPath(); ctx.rect(bx + bw - 5, by + 1.5, 3, bh - 3); ctx.fillStyle = C.cream; ctx.fill(); }
  }
  function kite(ctx, x, y, lw) {   // 34 x 40: a diamond kite leaning on the wall, its tail of bows
    ctx.beginPath(); ctx.moveTo(x + 17, y + 1); ctx.lineTo(x + 31, y + 14); ctx.lineTo(x + 17, y + 30); ctx.lineTo(x + 3, y + 14); ctx.closePath(); ctx.fillStyle = C.mustard2; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 17, y + 1); ctx.lineTo(x + 17, y + 30); ctx.lineTo(x + 3, y + 14); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 17, y + 30); ctx.quadraticCurveTo(x + 24, y + 34, x + 20, y + 39); ctx.lineWidth = 1.4; ctx.strokeStyle = OUT; ctx.stroke();
    for (const [bx, by, c] of [[x + 21, y + 33, C.red], [x + 20, y + 38, C.teal]]) { ctx.beginPath(); ctx.moveTo(bx - 3, by - 2); ctx.lineTo(bx + 3, by + 2); ctx.lineTo(bx + 3, by - 2); ctx.lineTo(bx - 3, by + 2); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw * 0.6); }
  }
  function rocker(ctx, x, y, lw) {   // 36 x 34: a little wooden rocking chair with a cushion
    ctx.beginPath(); ctx.moveTo(x + 1, y + 30); ctx.quadraticCurveTo(x + 18, y + 37, x + 35, y + 28); ctx.lineWidth = 3 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.wood; ctx.stroke();
    for (const lx of [x + 8, x + 26]) { ctx.beginPath(); ctx.moveTo(lx, y + 20); ctx.lineTo(lx, y + 31); ctx.lineWidth = 2.4 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = C.wood; ctx.stroke(); }
    rr(ctx, x + 23, y + 1, 9, 21, 3); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 16, 28, 6, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 6, y + 11, 18, 6, 3); ctx.fillStyle = C.teal2; ctx.fill(); ink(ctx, lw * 0.8);
  }
  function setting(ctx, h, px, T, api) {
    curH = h;
    const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]].concat(h.cadAt ? [[h.cadAt[0], h.cadAt[1] - 22, 34]] : []);
    const L = api.layout(h, keep), r = L.rnd;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
    // wide pine floorboards across the attic, their ends staggered, a nail at each end and the odd knot
    ctx.fillStyle = C.pine; ctx.fillRect(0, 0, 360, 600);
    for (let j = 0; j < 20; j++) {
      const y = j * 30, off = ((j * 7) % 5) * 37;
      if (j % 3 === 1) { ctx.fillStyle = C.pine3; ctx.fillRect(0, y + 3, 360, 10); }
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(360, y + 0.5); ctx.lineWidth = 1.6; ctx.strokeStyle = C.pine2; ctx.stroke();
      for (let x = off - 180; x < 400; x += 180) {
        if (x < 0) continue;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30); ctx.lineWidth = 1.4; ctx.strokeStyle = C.pine2; ctx.stroke();
        disc(ctx, x - 5, y + 8, 1.2, C.knot, 0); disc(ctx, x - 5, y + 22, 1.2, C.knot, 0); disc(ctx, x + 5, y + 8, 1.2, C.knot, 0); disc(ctx, x + 5, y + 22, 1.2, C.knot, 0);
      }
      if (j % 4 === 2) { const kx = ((j * 131) % 300) + 30; oval(ctx, kx, y + 15, 5, 2.6, C.knot, 0); oval(ctx, kx, y + 15, 2, 1, C.pine2, 0); }
    }
    ctx.restore();
    rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    if (h.decor && h.decor.chimney) {   // the chimney breast the room is built round: brick, with its mantel ledge
      const [x0, y0, x1, y1] = h.decor.chimney, w = 360 - 3 - x0;
      rr(ctx, x0, y0, w, y1 - y0, 3); ctx.fillStyle = '#c9785e'; ctx.fill(); ink(ctx, lw);
      ctx.save(); rr(ctx, x0, y0, w, y1 - y0, 3); ctx.clip();
      for (let j = 0, y = y0; y < y1; y += 10, j++) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); for (let x = x0 + (j % 2) * 11; x < x0 + w; x += 22) { ctx.moveTo(x, y); ctx.lineTo(x, y + 10); } ctx.lineWidth = 1.4; ctx.strokeStyle = '#a95f48'; ctx.stroke(); }
      ctx.restore();
      L.taken.push([x0 - 4, y0 - 4, 360, y1 + 4]);
    }
    const put = (w, hh, f) => L.place(w, hh, (x, y) => f(ctx, x, y, lw, r, w, hh), 14);
    // the round window first (the rain runs down it, live); then everything else in a shuffled order
    let win = null;
    L.place(46, 46, (x, y) => { window0(ctx, x, y, lw, r, 46, 46); win = [x + 23, y + 23, 18]; }, 10);
    spots.set(h, win);
    const big = [[40, 34, box], [32, 40, hatStack], [28, 30, bucket], [42, 30, suitcase], [30, 34, sailboat], [36, 28, yarn], [28, 28, drum], [30, 38, picture], [26, 30, stack],
      [26, 50, lamp], [30, 30, books], [34, 40, kite], [36, 34, rocker]];
    for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
    for (const [w, hh, f] of big.slice(0, 9)) put(w, hh, f);
    for (const [w, hh, f] of [[40, 34, box], [26, 30, stack]]) put(w, hh, f);
    ctx.restore();
  }

  // a trunk lid hops up where the ball knocks it, and a toy peeks out (the flair), per hole
  const pops = new WeakMap();
  function popsOf(h) { let p = pops.get(h); if (!p) { p = { list: [], last: new Map() }; pops.set(h, p); } return p; }
  const isChest = (h, q) => ((h && h.decor && h.decor.chest) || []).some((c) => q.x0 >= c[0] - 1 && q.y0 >= c[1] - 1 && q.x1 <= c[2] + 1 && q.y1 <= c[3] + 1);
  function peeker(ctx, k, px) {   // the toy that peeks out: a yellow duckling, a spotted ball or a little block
    const lw = px(1.4);
    if (k === 0) { disc(ctx, 0, 0, 6, C.mustard2, lw); disc(ctx, -2, -1, 1, OUT, 0); ctx.beginPath(); ctx.moveTo(3.5, 0); ctx.lineTo(8, 1); ctx.lineTo(3.5, 2.5); ctx.closePath(); ctx.fillStyle = '#f2903d'; ctx.fill(); ink(ctx, px(1)); }
    else if (k === 1) { disc(ctx, 0, 0, 6, C.red, lw); disc(ctx, -2, -2, 1.8, C.cream, 0); disc(ctx, 2.6, 1.6, 1.4, C.cream, 0); }
    else { rr(ctx, -5.5, -5.5, 11, 11, 2); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, lw); disc(ctx, 0, 0, 2, C.cream, 0); }
  }

  KIT_ART.glow.attic = {
    setting(ctx, h, px, T, api) { setting(ctx, h, px, T, api); },
    // the wall bars are steamer trunks (the toy chest's sides are painted red wood)
    block(ctx, b, px, T, api) {
      const q = api.bbox(b), h = curH, look = T.look;
      if (!look || !look.trunkArt) return false;
      if (((h && h.decor && h.decor.shelf) || []).some((c) => Math.abs(c[0] - q.x0) < 1 && Math.abs(c[1] - q.y0) < 1)) {   // a low shelf, a row of little books on it
        const w = q.x1 - q.x0, hh = q.y1 - q.y0, lw = px(1.4);
        rr(ctx, q.x0, q.y0, w, hh, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, px(2));
        let x = q.x0 + 3, n = 0; const BK = [C.red, C.teal, C.mustard, C.navy, C.rose, C.leaf];
        while (x < q.x1 - 6) { const bw = 5 + (n % 3); rr(ctx, x, q.y0 + 2, bw, hh - 6, 1); ctx.fillStyle = BK[n % BK.length]; ctx.fill(); ink(ctx, lw * 0.7); x += bw + 1; n++; }
        ctx.beginPath(); ctx.rect(q.x0 + 1, q.y1 - 4, w - 2, 3); ctx.fillStyle = C.wood2; ctx.fill();
        return true;
      }
      if (isChest(h, q)) { const c = h.decor.chest.find((c) => q.x0 >= c[0] - 1 && q.y0 >= c[1] - 1 && q.x1 <= c[2] + 1 && q.y1 <= c[3] + 1); const back = Math.abs(q.y0 - c[1]) < 1 && q.x1 - q.x0 > q.y1 - q.y0;
        if (back) {   // the inside of the chest: its plank floor, a shade darker, and a toy or two in the corners
          const ix0 = c[0] + 14, ix1 = c[2] - 14, iy0 = q.y1, iy1 = c[3];
          ctx.beginPath(); ctx.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); ctx.fillStyle = '#c99561'; ctx.fill();
          for (let x = ix0 + 16; x < ix1; x += 16) { ctx.beginPath(); ctx.moveTo(x, iy0); ctx.lineTo(x, iy1); ctx.lineWidth = px(1); ctx.strokeStyle = '#b07f4e'; ctx.stroke(); }
          ctx.beginPath(); ctx.rect(ix0, iy0, ix1 - ix0, 7); ctx.fillStyle = 'rgba(61,43,32,.25)'; ctx.fill();
          disc(ctx, ix0 + 10, iy0 + 15, 6, C.red, px(1.4)); disc(ctx, ix0 + 8, iy0 + 13, 1.8, C.cream, 0);
          rr(ctx, ix1 - 18, iy0 + 8, 11, 11, 2); ctx.fillStyle = C.teal; ctx.fill(); ink(ctx, px(1.4));
        }
        look.chestSide(ctx, q, px, back); return true; }
      look.trunkArt(ctx, q, px, Math.floor(q.x0 * 0.37 + q.y0 * 0.21), 0);   // (a hopping lid is drawn over it, live)
      return true;
    },
    // where the floorboards are up: the dark space under the floor and two joists across it
    drop(ctx, dr, px, T, api) {
      const q = api.bbox(dr), w = q.x1 - q.x0, hh = q.y1 - q.y0, hz = w >= hh;
      api.poly(ctx, dr); ctx.fillStyle = '#3d2b20'; ctx.fill();
      ctx.save(); api.poly(ctx, dr); ctx.clip();
      // the joists below, running across the gap, lit a little toward the middle
      const n = Math.max(2, Math.round((hz ? w : hh) / 46));
      for (let k = 0; k < n; k++) {
        const f = (k + 0.5) / n;
        ctx.beginPath(); if (hz) ctx.rect(q.x0 + w * f - 5, q.y0, 10, hh); else ctx.rect(q.x0, q.y0 + hh * f - 5, w, 10);
        ctx.fillStyle = '#6b4a35'; ctx.fill(); ctx.lineWidth = px(1); ctx.strokeStyle = '#2e2018'; ctx.stroke();
      }
      ctx.beginPath(); if (hz) ctx.rect(q.x0, q.y0, w, 8); else ctx.rect(q.x0, q.y0, 8, hh); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();   // the deep shadow under the near edge
      ctx.restore();
      // the sawn board ends along both edges: short tongues of floorboard poking out, uneven
      ctx.save(); api.poly(ctx, dr); ctx.clip();
      for (let k = 0, p = hz ? q.x0 : q.y0; p < (hz ? q.x1 : q.y1); k++) {
        const L = 18 + ((k * 7) % 4) * 6, o = 2 + ((k * 5) % 3) * 2.5;
        for (const side of [0, 1]) {
          ctx.beginPath();
          if (hz) ctx.rect(p, side ? q.y1 - o : q.y0, L - 1.5, o); else ctx.rect(side ? q.x1 - o : q.x0, p, o, L - 1.5);
          ctx.fillStyle = '#e3b77e'; ctx.fill(); ctx.lineWidth = px(1); ctx.strokeStyle = OUT; ctx.stroke();
        }
        p += L;
      }
      ctx.restore();
      api.poly(ctx, dr); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
      return true;
    },
    live(ctx, S, px, reduced, T, api) {
      const h = S.h, b = S.ball, P = popsOf(h), sp = Math.hypot(b.vx || 0, b.vy || 0), look = T.look;
      // the rain running down the round window
      const win = spots.get(h);
      if (win) {
        const [wx, wy, R] = win;
        ctx.save(); ctx.beginPath(); ctx.arc(wx, wy, R, 0, TAU); ctx.clip();
        for (let k = 0; k < 9; k++) {
          const sx = wx - R + ((k * 37) % (2 * R)), speed = 26 + (k % 3) * 9, y0 = wy - R + (((reduced ? 0.5 : S.t) * speed + k * 19) % (2 * R + 12)) - 6;
          ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx - 1, y0 + 5 + (k % 2) * 3); ctx.lineWidth = px(1.4); ctx.strokeStyle = 'rgba(232,240,250,.85)'; ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(wx, wy - R); ctx.lineTo(wx, wy + R); ctx.moveTo(wx - R, wy); ctx.lineTo(wx + R, wy);
        ctx.lineWidth = 3.4 + px(1.8); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3.4; ctx.strokeStyle = C.wood2; ctx.stroke();
      }
      if (!look || !look.trunkArt) return;
      // the trunks: a knock lifts the lid where it was hit
      if (sp > 30) for (const bl of h.blocks || []) {
        const q = api.bbox(bl);
        if (isChest(h, q)) continue;
        const nx = Math.max(q.x0, Math.min(q.x1, b.x)), ny = Math.max(q.y0, Math.min(q.y1, b.y));
        if (Math.hypot(b.x - nx, b.y - ny) > 9 + sp / 60) continue;   // (a fast ball moves several px a frame)
        const key = q.x0 * 1000 + q.y0, last = P.last.get(key);
        if (last != null && S.t - last < 0.6) continue;
        P.last.set(key, S.t);
        P.list.push({ q, key, t: S.t, toy: P.list.length % 3, x: nx, y: ny });
        if (P.list.length > 6) P.list.shift();
      }
      for (const p of P.list) {
        const k = (S.t - p.t) / 0.7; if (k < 0 || k > 1) continue;
        const up = reduced ? 0.3 : Math.sin(k * PI), q = p.q, along = q.x1 - q.x0 >= q.y1 - q.y0;
        // the toy peeks out from under the lid, just where the ball hit
        const tx = along ? Math.max(q.x0 + 8, Math.min(q.x1 - 8, p.x)) : (q.x0 + q.x1) / 2, ty = along ? q.y0 : Math.max(q.y0 + 8, Math.min(q.y1 - 8, p.y));
        look.trunkArt(ctx, q, px, Math.floor(q.x0 * 0.37 + q.y0 * 0.21), up * 2.6);
        ctx.save(); ctx.translate(tx, ty - up * 12); ctx.scale(0.6 + up * 0.5, 0.6 + up * 0.5); peeker(ctx, p.toy, px); ctx.restore();
      }
    },
  };
})();
