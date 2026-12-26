// Teeny Golf glow-up for the Castle: its setting and walls (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here. Gentle and friendly: no weapons anywhere.
// The course is the castle's great hall floor. Round it: the courtyard, cobbles with moss and grass between, and,
// placed per hole where the hall leaves room, a stone well, a little fountain, banner poles, topiary in tubs, flower
// beds, lantern posts, barrels, flower pots and the suit of armour on its stand (it used to hang over hole 1's rail).
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const C = {
    cob: '#b9bfca', cob2: '#a9b0bc', cobHi: '#cdd2db', moss: '#8fbf7a', grass: '#7fb36b',
    stone: '#c6ccd8', stoneHi: '#dde1e9', stoneLo: '#9aa2b0', water: '#8fc8ee', waterHi: '#c8e7f8',
    leaf: '#6fae55', leafHi: '#93cc74', leafLo: '#558f45', wood: '#a8794f', woodHi: '#c99a6c', iron: '#5f6470',
    red: '#c4574a', blue: '#5b7fc4', gold: '#e7bd55', pink: '#f29bb5', white: '#fffaf0', yellow: '#f6d36b', glow: 'rgba(255,233,160,.5)',
  };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  function well(ctx, x, y, lw) {   // 52 x 58: a stone well with a little roof
    ctx.beginPath(); ctx.moveTo(x + 4, y + 18); ctx.lineTo(x + 26, y + 2); ctx.lineTo(x + 48, y + 18); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    for (const px0 of [x + 9, x + 41]) { rr(ctx, px0 - 2, y + 17, 4, 20, 1.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw); }
    ctx.beginPath(); ctx.moveTo(x + 9, y + 24); ctx.lineTo(x + 43, y + 24); ink(ctx, lw); ctx.beginPath(); ctx.moveTo(x + 26, y + 24); ctx.lineTo(x + 26, y + 32); ink(ctx, lw * 0.7);
    rr(ctx, x + 21, y + 31, 10, 7, 2); ctx.fillStyle = C.woodHi; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 4, y + 36, 44, 20, 5); ctx.fillStyle = C.stone; ctx.fill(); ink(ctx, lw);
    ctx.strokeStyle = C.stoneLo; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(x + 4, y + 46); ctx.lineTo(x + 48, y + 46); for (const sx of [14, 26, 38]) { ctx.moveTo(x + sx, y + 36); ctx.lineTo(x + sx, y + 46); ctx.moveTo(x + sx - 6, y + 46); ctx.lineTo(x + sx - 6, y + 56); } ctx.stroke();
  }
  function fountain(ctx, x, y, lw) {   // 54 x 40: a round fountain from above
    const cx = x + 27, cy = y + 20;
    ctx.beginPath(); ctx.ellipse(cx, cy, 26, 19, 0, 0, TAU); ctx.fillStyle = C.stone; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.ellipse(cx, cy, 20, 14, 0, 0, TAU); ctx.fillStyle = C.water; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.strokeStyle = C.waterHi; ctx.lineWidth = lw; for (const k of [0.45, 0.75]) { ctx.beginPath(); ctx.ellipse(cx, cy, 20 * k, 14 * k, 0, 0, TAU); ctx.stroke(); }
    circ(ctx, cx, cy, 5); ctx.fillStyle = C.stoneHi; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.white; for (const [dx, dy] of [[-4, -8], [5, -7], [0, -11]]) { circ(ctx, cx + dx, cy + dy, 1.6); ctx.fill(); }
  }
  function bannerPole(ctx, x, y, lw, col) {   // 26 x 64: a pole with a swallow-tail banner and a gold star
    rr(ctx, x + 11, y + 4, 4, 58, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    circ(ctx, x + 13, y + 4, 3.2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 9); ctx.lineTo(x + 23, y + 9); ctx.lineTo(x + 23, y + 40); ctx.lineTo(x + 13, y + 34); ctx.lineTo(x + 3, y + 40); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 3, y + 13); ctx.lineTo(x + 23, y + 13); ctx.lineWidth = lw; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr0 = i % 2 ? 2.2 : 5; ctx.lineTo(x + 13 + Math.cos(a) * rr0, y + 23 + Math.sin(a) * rr0); } ctx.closePath(); ctx.fill();
  }
  function topiary(ctx, x, y, lw) {   // 30 x 52: a clipped tree in a tub, layered and shaded
    rr(ctx, x + 13, y + 30, 4, 10, 1.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
    for (const [cy, r] of [[28, 10], [17, 12], [8, 8]]) {
      circ(ctx, x + 15, y + cy, r); ctx.fillStyle = C.leaf; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.arc(x + 15, y + cy, r - 1.5, Math.PI * 0.15, Math.PI * 0.85); ctx.lineWidth = lw * 1.8; ctx.strokeStyle = C.leafLo; ctx.stroke();
      circ(ctx, x + 11, y + cy - r * 0.35, r * 0.35); ctx.fillStyle = C.leafHi; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(x + 5, y + 39); ctx.lineTo(x + 25, y + 39); ctx.lineTo(x + 22, y + 51); ctx.lineTo(x + 8, y + 51); ctx.closePath(); ctx.fillStyle = C.blue; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 43); ctx.lineTo(x + 24, y + 43); ctx.lineWidth = lw; ctx.strokeStyle = C.gold; ctx.stroke();
  }
  function bed(ctx, x, y, lw, r) {   // 54 x 26: a flower bed with a stone edge
    rr(ctx, x + 1, y + 6, 52, 19, 8); ctx.fillStyle = '#8a6a4a'; ctx.fill(); ink(ctx, lw);
    ctx.fillStyle = C.leaf; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(x + 7 + i * 6.6, y + 12, 3.6, 5.5, (i % 2 ? 0.4 : -0.4), 0, TAU); ctx.fill(); }
    const fl = [C.pink, C.yellow, C.white, C.red, C.blue];
    for (let i = 0; i < 7; i++) { const fx = x + 7 + i * 6.6, fy = y + 6 + (i % 2) * 4; circ(ctx, fx, fy, 3.2); ctx.fillStyle = fl[Math.floor(r() * fl.length)]; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, fx, fy, 1); ctx.fillStyle = C.yellow; ctx.fill(); }
  }
  function pot(ctx, x, y, lw, r) {   // 22 x 24: a small flower pot
    const fl = [C.pink, C.yellow, C.white, C.red];
    ctx.fillStyle = C.leaf; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + 6 + i * 5, y + 9, 3, 5, (i - 1) * 0.4, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 3; i++) { circ(ctx, x + 6 + i * 5, y + 5 + (i % 2) * 3, 2.8); ctx.fillStyle = fl[Math.floor(r() * fl.length)]; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x + 2, y + 12); ctx.lineTo(x + 20, y + 12); ctx.lineTo(x + 17, y + 23); ctx.lineTo(x + 5, y + 23); ctx.closePath(); ctx.fillStyle = '#d98a5e'; ctx.fill(); ink(ctx, lw);
  }
  function lantern(ctx, x, y, lw) {   // 18 x 54
    const cx = x + 9; circ(ctx, cx, y + 10, 11); ctx.fillStyle = C.glow; ctx.fill();
    rr(ctx, cx - 2, y + 16, 4, 32, 2); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
    rr(ctx, cx - 6, y + 46, 12, 7, 3); ctx.fill(); ink(ctx, lw);
    rr(ctx, cx - 6, y + 4, 12, 13, 2); ctx.fillStyle = '#ffe9a6'; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(cx - 8, y + 4); ctx.lineTo(cx, y - 2); ctx.lineTo(cx + 8, y + 4); ctx.closePath(); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw);
  }
  function barrels(ctx, x, y, lw) {   // 40 x 26: two barrels from above
    for (const [dx, r] of [[12, 11], [30, 9]]) {
      circ(ctx, x + dx, y + 13, r); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
      circ(ctx, x + dx, y + 13, r * 0.72); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = C.iron; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dx - r * 0.5, y + 13); ctx.lineTo(x + dx + r * 0.5, y + 13); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.woodHi; ctx.stroke();
    }
  }
  function tufts(ctx, x, y, lw) { ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 4, y - 5); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.moveTo(x + 3, y); ctx.lineTo(x + 4, y - 5); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = C.grass; ctx.stroke(); }

  KIT_ART.glow.castle = {
    // the armour used to hang over hole 1's rail; the setting stands it in the courtyard instead
    props: (h, props) => props.filter((p) => p.k !== 'armour'),
    setting(ctx, h, px, T, api) {
      const lw = px(1.7), L = api.layout(h), r = L.rnd;
      for (const b of (h.decor && h.decor.back) || []) if (b.k === 'battlement') L.taken.push([0, 0, 360, 48]); else if (b.k === 'window') L.taken.push([b.x - 22, b.y - 66, b.x + 22, b.y + 4]);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      rr(ctx, 3, 3, 354, 594, 16); ctx.fillStyle = C.cob2; ctx.fill();
      ctx.save(); ctx.clip();
      for (let y = 0, row = 0; y < 600; y += 15, row++) for (let x = (row % 2) * 9 - 4; x < 364; x += 18) {   // cobbles
        ctx.beginPath(); ctx.ellipse(x + r() * 2, y + 7, 8 + r() * 1.5, 6, 0, 0, TAU); ctx.fillStyle = r() < 0.25 ? C.cobHi : C.cob; ctx.fill();
        if (r() < 0.08) { circ(ctx, x + 9, y + 13, 2.4); ctx.fillStyle = C.moss; ctx.fill(); }
      }
      api.poly(ctx, h.course); ctx.lineWidth = px(18); ctx.strokeStyle = 'rgba(90,96,110,.25)'; ctx.stroke();
      ctx.restore();
      rr(ctx, 3, 3, 354, 594, 16); ink(ctx, px(2.5));
      const big = [[54, 60, (x, y) => well(ctx, x, y, lw)], [56, 42, (x, y) => fountain(ctx, x, y, lw)], [56, 28, (x, y) => bed(ctx, x, y, lw, r)],
        [34, 60, (x, y) => api.sp(ctx, T, 'armour', x + 17, y + 58, 0.62) || barrels(ctx, x, y, lw)], [42, 28, (x, y) => barrels(ctx, x, y, lw)]];
      for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
      for (const [w, hh, f] of big) L.place(w, hh, f, 10);
      for (let i = 0; i < 2; i++) L.place(26, 64, (x, y) => bannerPole(ctx, x, y, lw, i ? C.blue : C.red), 8);
      for (let i = 0; i < 3; i++) L.place(30, 54, (x, y) => topiary(ctx, x, y, lw), 8);
      for (let i = 0; i < 2; i++) L.place(18, 56, (x, y) => lantern(ctx, x, y, lw), 8);
      L.place(56, 28, (x, y) => bed(ctx, x, y, lw, r), 10);
      for (let i = 0; i < 8; i++) L.place(22, 24, (x, y) => pot(ctx, x, y, lw, r), 7);   // small pots fill the narrow sides
      for (let i = 0; i < 40; i++) { const x = 10 + r() * 340, y = 10 + r() * 580; if (L.free(x, y, 8) && !L.taken.some((q) => x > q[0] && x < q[2] && y > q[1] - 8 && y < q[3])) tufts(ctx, x, y, lw); }
      ctx.restore();
    },
    // walls: a low stone wall, blocks and mortar, with a lighter cap
    block(ctx, b, px, T, api) {
      const bb = api.bbox(b), w = bb.x1 - bb.x0, hh = bb.y1 - bb.y0, along = w >= hh, Lh = along ? w : hh, th = along ? hh : w;
      api.poly(ctx, b); ctx.fillStyle = C.stone; ctx.fill();
      ctx.save(); api.poly(ctx, b); ctx.clip();
      ctx.fillStyle = C.stoneHi; if (along) ctx.fillRect(bb.x0, bb.y0, w, th * 0.3); else ctx.fillRect(bb.x0, bb.y0, th * 0.3, hh);
      ctx.strokeStyle = C.stoneLo; ctx.lineWidth = px(1.2);
      ctx.beginPath(); if (along) { ctx.moveTo(bb.x0, bb.y0 + th / 2); ctx.lineTo(bb.x1, bb.y0 + th / 2); } else { ctx.moveTo(bb.x0 + th / 2, bb.y0); ctx.lineTo(bb.x0 + th / 2, bb.y1); } ctx.stroke();
      for (let row = 0; row < 2; row++) for (let s = (row ? 13 : 0) + 26; s < Lh; s += 26) {
        ctx.beginPath(); if (along) { ctx.moveTo(bb.x0 + s, bb.y0 + row * th / 2); ctx.lineTo(bb.x0 + s, bb.y0 + (row + 1) * th / 2); } else { ctx.moveTo(bb.x0 + row * th / 2, bb.y0 + s); ctx.lineTo(bb.x0 + (row + 1) * th / 2, bb.y0 + s); } ctx.stroke();
      }
      ctx.restore();
      api.poly(ctx, b); ink(ctx, px(2));
      return true;
    },
  };
})();
