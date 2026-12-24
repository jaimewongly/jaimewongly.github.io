// Teeny Golf drawing: placeholder art in the house style (flat fills, one #7a4e32 outline), drawn on canvas.
// The look follows Jaime's approved mock-up (mockup-clock-v2): carved walnut, honey oak planks, brass, pine cones.
// When the artist's set lands in img/, swap the pieces here; the game code only calls ART.*.
window.ART = (() => {
  'use strict';
  const OUT = '#7a4e32';
  const THEMES = {
    clock: {
      bg: '#8b5a3a', bgDeep: '#74482d', carve: '#a26f4a',
      floor: '#e9c48f', plank: '#dbb075', floor2: '#f3d6a6', slope: '#dfb57c', chevron: '#c7955c',
      rail: '#9c6b45', railHi: '#b98558', block: '#8b5a3a', blockTop: '#a26f4a',
      face: '#fff4dc', faceRing: '#ecd9b4', mark: '#74482d',
      brass: '#efc15a', brassIn: '#fff1c9', cone: '#b87644', coneLine: '#8a5532',
      flag: '#e8694f', cup: '#5a4636', ball: '#fffaf3',
      confetti: ['#efc15a', '#e8694f', '#9bd583', '#fff4dc', '#b98558', '#8fc8ee'],
    },
  };
  let T = THEMES.clock;
  const TAU = Math.PI * 2;
  const P = () => window.TG_PHYS;

  function poly(ctx, p) { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  function cogPath(ctx, r, teeth) {
    const n = teeth * 4; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = (Math.floor(i / 2) % 2) ? r * 0.8 : r; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath();
  }
  function leaf(ctx, x, y, ang, s, fill, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, -9, 22, 0); ctx.quadraticCurveTo(9, 9, 0, 0); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw / s; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(16, 0); ctx.lineWidth = (lw * 0.75) / s; ctx.stroke();
    ctx.restore();
  }
  function starPath(ctx, x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + (i / 10) * TAU - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }

  // ---- the artist's pieces (img/, from manifest.json). Until a piece loads, the drawn stand-in is used. ----
  const SPR = {}, PIECES = {
    ball: ['kit/ball.svg', 12, 12], cup: ['kit/cup.svg', 20, 20], flag: ['kit/flag.svg', 8, 58], tee: ['kit/tee-mat.svg', 26, 15],
    chev: ['kit/slope-chevrons.svg', 24, 15],
    planks: ['clock/floor-planks.svg', 0, 0], face: ['clock/clock-face.svg', 160, 160], gable: ['clock/gable.svg', 180, 110],
    handL: ['clock/hand-long.svg', 20, 132], handS: ['clock/hand-short.svg', 20, 92],
    cogL: ['clock/cog-large.svg', 34, 34], cogM: ['clock/cog-medium.svg', 26, 26], cogS: ['clock/cog-small.svg', 19, 19],
    cone: ['clock/pinecone.svg', 20, 32], pend: ['clock/pendulum.svg', 24, 12], house: ['clock/header-cuckoo-house.svg', 22, 40],
    cuckoo: ['clock/cuckoo.svg', 10, 40],
  };
  let onReady = null;
  const ready = Promise.all(Object.entries(PIECES).map(([k, [src, ax, ay]]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { SPR[k] = { im, ax, ay, w: im.naturalWidth || im.width, h: im.naturalHeight || im.height }; res(); };
    im.onerror = () => res();
    im.src = 'img/' + src + '?v=tg15';
  }))).then(() => { if (onReady) onReady(); });
  // draw a piece with its anchor at (x, y), scaled by s (and sy), turned by rot
  function spr(ctx, k, x, y, s, rot, sy) {
    const p = SPR[k]; if (!p) return false;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, sy || s);
    ctx.drawImage(p.im, -p.ax, -p.ay, p.w, p.h); ctx.restore();
    return true;
  }

  // ---- the still parts of a hole, drawn once into a layer ---------------------------------------
  function drawStatic(ctx, h, px) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const face = h.decor && h.decor.face;
    // the cuckoo-clock roofline behind the top of a clock bowl
    // rails: outline, walnut, then the floor on top, then the inner line
    poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = 26 + px(4); ctx.stroke();
    poly(ctx, h.course); ctx.strokeStyle = T.rail; ctx.lineWidth = 26; ctx.stroke();
    // carved leaves along the rail, spaced by length
    let acc = 0;
    for (let i = 0; i < h.course.length; i++) {
      const [ax, ay] = h.course[i], [bx, by] = h.course[(i + 1) % h.course.length];
      const L = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
      let nx = Math.sin(ang), ny = -Math.cos(ang);
      if (P().inPoly(h.course, (ax + bx) / 2 + nx * 6, (ay + by) / 2 + ny * 6)) { nx = -nx; ny = -ny; }   // point outward
      for (let d = (70 - acc) % 70; d < L; d += 70) {
        const x = ax + ((bx - ax) * d) / L, y = ay + ((by - ay) * d) / L;
        leaf(ctx, x + nx * 7 - Math.cos(ang) * 5, y + ny * 7 - Math.sin(ang) * 5, ang, 0.5, T.railHi, px(1.6));
      }
      acc = (acc + L) % 70;
    }
    poly(ctx, h.course); ctx.fillStyle = T.floor; ctx.fill();
    // honey oak planks: horizontal joins only, clipped to the floor
    ctx.save(); poly(ctx, h.course); ctx.clip();
    if (SPR.planks) {
      for (let y = 0; y < 600; y += 96) for (let x = 0; x < 360; x += 120) ctx.drawImage(SPR.planks.im, x, y, 120, 96);
    } else {
      ctx.strokeStyle = T.plank; ctx.lineWidth = px(2);
      for (let y = 20, row = 0; y < 600; y += 30, row++) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(360, y); ctx.stroke();
        for (let x = 40 + (row % 2) * 70; x < 360; x += 140) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30); ctx.stroke(); }
      }
    }
    // a clock bowl: the cream face fills the bowl, so the rail is its rim
    if (face && face.bowl && SPR.face) spr(ctx, 'face', face.x, face.y, face.bowl / 126);
    for (const s of h.slopes) { ctx.fillStyle = T.slope; ctx.fillRect(s.x, s.y, s.w, s.h); }
    ctx.restore();
    poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();

    if (face && !face.bowl && face.r > 0 && SPR.face) spr(ctx, 'face', face.x, face.y, face.r / 150);
    else if (face && face.r > 0 && !(face.bowl && SPR.face)) {
      ctx.beginPath(); ctx.arc(face.x, face.y, face.r, 0, TAU); ctx.fillStyle = T.face; ctx.fill();
      ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.beginPath(); ctx.arc(face.x, face.y, face.r * 0.8, 0, TAU); ctx.strokeStyle = T.faceRing; ctx.lineWidth = px(3); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2, x = face.x + Math.cos(a) * face.r * 0.9, y = face.y + Math.sin(a) * face.r * 0.9;
        ctx.fillStyle = T.mark;
        if (i % 3 === 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.roundRect(-3.5, -7, 7, 14, 2); ctx.fill(); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
      }
    }
    for (const b of h.blocks) {
      poly(ctx, b); ctx.fillStyle = T.block; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    // tee mat
    if (spr(ctx, 'tee', h.tee[0], h.tee[1], 0.68)) {} else { ctx.beginPath(); ctx.roundRect(h.tee[0] - 17, h.tee[1] - 11, 34, 22, 7); ctx.fillStyle = T.floor2; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = T.plank; ctx.stroke(); }
    // the cup
    if (spr(ctx, 'cup', h.cup[0], h.cup[1], P().PH.CUP / 15)) return;
    ctx.beginPath(); ctx.arc(h.cup[0], h.cup[1], P().PH.CUP, 0, TAU); ctx.fillStyle = T.cup; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
  }

  // ---- moving and lively parts, every frame -------------------------------------------------------
  function drawLive(ctx, S, px, reduced) {
    const h = S.h, t = S.t, PH = P().PH;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // slope chevrons drift gently downhill
    for (const s of h.slopes) {
      const ang = Math.atan2(s.ay, s.ax), o = reduced ? 0 : ((t * 14) % 10) - 5;
      ctx.strokeStyle = T.chevron; ctx.lineWidth = px(3);
      if (SPR.chev) {
        ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();
        for (let gx = s.x + 26; gx < s.x + s.w; gx += 52) for (let gy = s.y + 18; gy < s.y + s.h; gy += 34)
          spr(ctx, 'chev', gx + Math.cos(ang) * o, gy + Math.sin(ang) * o, 0.9, ang);
        ctx.restore(); continue;
      }
      for (let gx = s.x + 22; gx < s.x + s.w; gx += 38) for (let gy = s.y + 24; gy < s.y + s.h; gy += 32) {
        ctx.save(); ctx.translate(gx + Math.cos(ang) * o, gy + Math.sin(ang) * o); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(3, 0); ctx.lineTo(-5, 7); ctx.stroke(); ctx.restore();
      }
    }
    // flag: the caddie lifts it out of the way once the ball is close
    const near = Math.hypot(S.ball.x - h.cup[0], S.ball.y - h.cup[1]) < 70 && S.phase === 'roll';
    const hop = S.flagHop ? Math.abs(Math.sin((1 - S.flagHop) * Math.PI * 6)) * 7 * S.flagHop : 0;
    ctx.globalAlpha = near ? 0.35 : 1;
    const fx = h.cup[0] + 2, fy = h.cup[1] - 2 - hop;
    if (spr(ctx, 'flag', fx, fy + 4, 0.72)) { ctx.globalAlpha = 1; }
    else { ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 36); ctx.strokeStyle = OUT; ctx.lineWidth = px(3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx, fy - 36); ctx.lineTo(fx + 21, fy - 28.5); ctx.lineTo(fx, fy - 21); ctx.closePath();
    ctx.fillStyle = T.flag; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke(); }
    ctx.globalAlpha = 1;

    for (const c of h.bumpers) drawBumper(ctx, c, t, px, reduced);
    for (const m of h.movers) drawMover(ctx, m, t, px, S);
    for (const c of h.bumpers) if (c.kind === 'cap') drawBumper(ctx, c, t, px, reduced);
  }

  function drawBumper(ctx, c, t, px, reduced) {
    const hit = c.hit || 0;
    // the artist's squash on a hit: 1.14 x 0.88, easing back
    if (c.kind !== 'cap' && (c.kind === 'cog' ? SPR.cogL : SPR.cone)) {
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1 + 0.14 * hit, 1 - 0.12 * hit);
      if (c.kind === 'cog') {
        const k = c.r >= 25 ? ['cogL', 30] : c.r >= 18 ? ['cogM', 22] : ['cogS', 15];
        spr(ctx, k[0], 0, 0, c.r / k[1], c.spin ? t * c.spin : reduced ? 0 : t * 0.5);
        if (c.spin) {   // a turning cog shows little arrow marks so you can read its way round
          ctx.rotate(t * c.spin); ctx.strokeStyle = OUT; ctx.lineWidth = px(2.2);
          for (let n = 0; n < 3; n++) { const a = (n / 3) * TAU; ctx.beginPath(); ctx.arc(0, 0, c.r * 0.62, a, a + 0.8 * Math.sign(c.spin)); ctx.stroke(); }
        }
      } else spr(ctx, 'cone', 0, 0, c.r / 13.5, 0.35);
      ctx.restore(); return;
    }
    const s = 1 + 0.12 * hit;
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s);
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    if (c.kind === 'cog') {
      ctx.save(); if (!reduced || c.spin) ctx.rotate(t * (c.spin || 0.5));
      cogPath(ctx, c.r, c.teeth || 7); ctx.fillStyle = T.brass; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, c.r * 0.34, 0, TAU); ctx.fillStyle = T.brassIn; ctx.fill(); ctx.stroke();
      if (c.spin) {   // a turning cog shows little arrow marks so you can read its way round
        ctx.strokeStyle = T.mark; ctx.lineWidth = px(2.2);
        for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; ctx.beginPath(); ctx.arc(0, 0, c.r * 0.6, a, a + 0.9 * Math.sign(c.spin)); ctx.stroke(); }
      }
      ctx.restore();
    } else if (c.kind === 'cone') {
      ctx.rotate(0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, c.r, c.r * 1.35, 0, 0, TAU); ctx.fillStyle = T.cone; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = T.coneLine; ctx.lineWidth = px(1.8);
      for (let i = 0; i < 4; i++) { const yy = -c.r * 0.75 + i * c.r * 0.5; ctx.beginPath(); ctx.moveTo(-c.r * 0.7, yy - 2.5); ctx.quadraticCurveTo(0, yy + 3.5, c.r * 0.7, yy - 2.5); ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(-3, -c.r * 1.35 - 6, 6, 6, 2); ctx.fillStyle = T.brass; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.8); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, c.r, 0, TAU); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(2.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, Math.max(2.5, c.r * 0.36), 0, TAU); ctx.fillStyle = T.mark; ctx.fill();
    }
    ctx.restore();
  }

  function handShape(ctx, len, w, px) {
    ctx.beginPath();
    ctx.moveTo(0, -w); ctx.lineTo(len - 16, -w); ctx.lineTo(len - 16, -w - 4); ctx.lineTo(len, 0);
    ctx.lineTo(len - 16, w + 4); ctx.lineTo(len - 16, w); ctx.lineTo(0, w); ctx.closePath();
    ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.arc(len * 0.45, 0, w + 2.5, 0, TAU); ctx.fill(); ctx.lineWidth = px(2); ctx.stroke();
    ctx.beginPath(); ctx.arc(len * 0.45, 0, 2, 0, TAU); ctx.fillStyle = T.mark; ctx.fill();
  }

  function drawMover(ctx, m, t, px, S) {
    const PHY = P();
    if (m.type === 'hand') {
      const p = PHY.handAt(m, t);
      const k = m.len < 90 ? ['handS', 80] : ['handL', 120];
      if (!spr(ctx, k[0], m.x, m.y, m.len / k[1], p.a + Math.PI / 2, undefined)) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(p.a); handShape(ctx, m.len, m.w, px); ctx.restore(); }
    } else if (m.type === 'pendulum') {
      const p = PHY.pendAt(m, t);
      // the swing path, a soft dashed arc
      ctx.beginPath(); ctx.arc(m.x, m.y, m.len, m.base - m.amp, m.base + m.amp); ctx.setLineDash([2, 10]);
      ctx.strokeStyle = T.plank; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
      if (SPR.pend) {
        const q = SPR.pend, sc = m.bob / 17, ang = Math.atan2(p.by - m.y, p.bx - m.x) - Math.PI / 2;
        ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(ang);
        ctx.drawImage(q.im, 0, 0, 48, 106, -24 * sc, -12 * sc, 48 * sc, m.len - 8 * sc);          // rod, stretched
        ctx.drawImage(q.im, 0, 106, 48, 44, -24 * sc, m.len - 20 * sc, 48 * sc, 44 * sc);        // bob, round
        ctx.restore(); return;
      }
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(p.bx, p.by); ctx.strokeStyle = OUT; ctx.lineWidth = m.rod * 2 + px(4); ctx.stroke();
      ctx.strokeStyle = T.rail; ctx.lineWidth = m.rod * 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.bx, p.by, m.bob, 0, TAU); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      leaf(ctx, p.bx - m.bob * 0.55, p.by + 1, -0.35, m.bob / 26, '#f6d88a', px(1.4));
    } else if (m.type === 'door') {
      const p = PHY.doorAt(m, t);
      // the slot the door slides into
      ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.lineTo(m.bx, m.by); ctx.setLineDash([3, 7]); ctx.strokeStyle = T.plank; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
      if (p.k > 0.01) {
        ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.lineTo(p.ex, p.ey); ctx.strokeStyle = OUT; ctx.lineWidth = m.w * 2 + px(4); ctx.stroke();
        ctx.strokeStyle = T.railHi; ctx.lineWidth = m.w * 2; ctx.stroke();
      }
      if (m.cuckoo) cuckooHouse(ctx, m.ax - 30, m.ay - 6, 1 - p.k, px);
    }
  }

  // a little cuckoo house on the wall beside a door: the bird pops out while the door is open
  function cuckooHouse(ctx, x, y, open, px) {
    if (SPR.house) {
      spr(ctx, 'house', x, y + 14, 0.95);
      if (open > 0.2) bird(ctx, x, y - 8 - 14 * Math.min(1, open), 0.62 * Math.min(1, open + 0.2), px);
      return;
    }
    ctx.save(); ctx.translate(x, y);
    ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.moveTo(-17, -12); ctx.lineTo(0, -27); ctx.lineTo(17, -12); ctx.closePath(); ctx.fillStyle = T.bgDeep; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-13, -13, 26, 24, 3); ctx.fillStyle = T.railHi; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -2, 7, 0, TAU); ctx.fillStyle = T.cup; ctx.fill(); ctx.stroke();
    if (open > 0.2) bird(ctx, 0, -2 - 6 * Math.min(1, open), 0.62 * Math.min(1, open + 0.2), px);
    ctx.restore();
  }
  // the cuckoo: a round little bird, beak closed, eyes open, pink cheek (house bird style)
  function bird(ctx, x, y, s, px) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const lw = px(2) / s;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fillStyle = '#c99560'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 4, 6.5, 0, TAU); ctx.fillStyle = '#f9dfb0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, 1.5); ctx.lineTo(0, 6.5); ctx.lineTo(3, 1.5); ctx.closePath(); ctx.fillStyle = '#ffad5c'; ctx.fill(); ctx.stroke();
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.ellipse(ex, -3, 1.9, 3.2, 0, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); }
    ctx.fillStyle = '#ffb0c0'; for (const ex of [-8.5, 8.5]) { ctx.beginPath(); ctx.ellipse(ex, 2, 2.6, 1.7, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function drawAim(ctx, S, px) {
    const a = S.aim, b = S.ball;
    if (!a || a.power <= 0) return;
    const mix = (c1, c2, k) => { const p = (c) => c.match(/\w\w/g).map((x) => parseInt(x, 16)); const A = p(c1), B = p(c2); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
    const col = a.power < 0.5 ? mix('9bd583', 'f3c75e', a.power * 2) : mix('f3c75e', 'ff9a4d', a.power * 2 - 1);
    const n = 3 + Math.round(a.power * 7);   // a short line only (Jaime)
    ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = px(1.5);
    for (let i = 1; i <= n; i++) {
      const d = P().PH.R + 6 + i * 12, r = 3.6 - (i / n) * 1.4;
      ctx.beginPath(); ctx.arc(b.x + a.dirx * d, b.y + a.diry * d, r, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(b.x, b.y, P().PH.R + 7, -Math.PI / 2, -Math.PI / 2 + TAU * a.power);
    ctx.strokeStyle = OUT; ctx.lineWidth = 5 + px(3); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
  }

  function drawBall(ctx, S, px) {
    const b = S.ball, R = P().PH.R;
    S.trail.forEach(([x, y], i) => { ctx.globalAlpha = 0.08 + i * 0.03; ctx.fillStyle = T.ball; ctx.beginPath(); ctx.arc(x, y, R * (0.4 + i * 0.05), 0, TAU); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (b.s <= 0) return;
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 3, R * b.s, R * 0.8 * b.s, 0, 0, TAU); ctx.fill();
    if (spr(ctx, 'ball', b.x, b.y, (R / 8) * b.s)) return;
    ctx.beginPath(); ctx.arc(b.x, b.y, R * b.s, 0, TAU); ctx.fillStyle = T.ball; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    // golf-ball dimples, three little dots
    ctx.fillStyle = '#e6d9c4';
    [[-2.4, -2], [2.2, -1.2], [-0.2, 2.6]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(b.x + dx * b.s, b.y + dy * b.s, 1 * b.s, 0, TAU); ctx.fill(); });
  }

  function drawFx(ctx, fx, px) {
    ctx.lineWidth = px(1.5); ctx.strokeStyle = OUT;
    for (const f of fx) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.6)); ctx.fillStyle = f.c;
      if (f.kind === 'star') { starPath(ctx, f.x, f.y, f.r * 1.6, f.rot); ctx.fill(); ctx.stroke(); }
      else if (f.kind === 'leaf') leaf(ctx, f.x, f.y, f.rot, f.r / 9, f.c, px(1.4));
      else if (f.kind === 'cog') { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); cogPath(ctx, f.r * 1.3, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }

  const K = () => window.KIT_ART;   // every world but the Cuckoo Workshop draws with the kit (js/kit-art.js)
  return { ready, set onReady(f) { onReady = f; }, SPR, spr, THEMES,
    use(id) { if (K() && K().want) K().want(id); T = THEMES[id] || (K() && K().THEMES[id]) || THEMES.clock; return T; }, get T() { return T; },
    drawStatic: (c, h, p) => (T.kit && K() ? K().drawStatic(c, h, p, T) : drawStatic(c, h, p)),
    drawLive: (c, S, p, r) => (T.kit && K() ? K().drawLive(c, S, p, r, T) : drawLive(c, S, p, r)),
    token: (c, wid, i, r) => (K() ? K().token(c, wid, i, r) : false),
    drawAim, drawBall, drawFx, cogPath, leaf, starPath, bird, cuckooHouse, poly, OUT };
})();
