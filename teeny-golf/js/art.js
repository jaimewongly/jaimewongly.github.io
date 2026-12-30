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
    im.src = 'img/' + src + '?v=tg81';
  }))).then(() => { if (onReady) onReady(); });
  // draw a piece with its anchor at (x, y), scaled by s (and sy), turned by rot
  function spr(ctx, k, x, y, s, rot, sy) {
    const p = SPR[k]; if (!p) return false;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, sy || s);
    ctx.drawImage(p.im, -p.ax, -p.ay, p.w, p.h); ctx.restore();
    return true;
  }

  // ---- the workshop round the course (glow-up 2026-12-25) --------------------------------------
  // The hole sits on the clock maker's workbench. In the space the course leaves free: sawdust and wood shavings,
  // a cuckoo clock and a tool rack where there is room, a pencil, a ruler, screws and a spring. Nothing here touches
  // the course or its rails, so play is exactly the same.
  const BENCH = { top: '#b9875a', groove: '#a77750', lip: '#9a6a44', dust: '#dcb27c', shaving: '#f6d9a2', shavingIn: '#e2b878',
    steel: '#c9ccd6', steelDark: '#9aa0b0', pencil: '#f3c75e', pink: '#ff9fb8', paper: '#f6e3c0' };
  function segDist(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px0 - ax) * dx + (py0 - ay) * dy) / L));
    return Math.hypot(px0 - ax - dx * t, py0 - ay - dy * t);
  }
  function workshop(ctx, h, px) {
    const C = h.course, inC = (x, y) => P().inPoly(C, x, y);
    const near = (x, y) => { let d = 1e9; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; d = Math.min(d, segDist(x, y, a[0], a[1], b[0], b[1])); } return d; };
    const face = h.decor && h.decor.face, inFace = (x, y) => face && Math.hypot(x - face.x, y - face.y) < (face.bowl || face.r) + 16;
    const taken = [];
    const free = (x, y, m = 20) => x > 4 && y > 4 && x < 356 && y < 596 && !inC(x, y) && near(x, y) >= m && !inFace(x, y);
    const fits = (x0, y0, x1, y1, m = 20) => {
      if (taken.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1])) return false;
      for (let x = x0; x <= x1 + 0.1; x += Math.max(4, (x1 - x0) / 6)) for (let y = y0; y <= y1 + 0.1; y += Math.max(4, (y1 - y0) / 6)) if (!free(x, y, m)) return false;
      taken.push([x0, y0, x1, y1]); return true;
    };
    let seed = 0; for (const ch of h.name || 'x') seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const lw = px(2);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT;
    // the bench top: wide boards with a front lip at the bottom
    ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.fillStyle = BENCH.top; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = BENCH.groove; ctx.lineWidth = px(2);
    for (let x = 60; x < 360; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke(); }
    for (let i = 0; i < 14; i++) { const x = 8 + rnd() * 344, y = 10 + rnd() * 560; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y + 14, x, y + 26); ctx.stroke(); }
    ctx.fillStyle = BENCH.lip; ctx.fillRect(0, 586, 360, 14);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 586); ctx.lineTo(356, 586); ctx.lineWidth = px(2); ctx.stroke();
    // the big pieces first, each only where it fits
    const spots = (w, hh) => { const out = []; for (let y = 8; y + hh < 592; y += 10) for (let x = 8; x + w < 352; x += 10) out.push([x, y]); return out; };
    const place = (w, hh, draw, m) => { const s = spots(w, hh).filter(([x, y]) => fits(x, y, x + w, y + hh, m) && (taken.pop(), true));
      if (!s.length) return null; const [x, y] = s[Math.floor(rnd() * s.length)]; fits(x, y, x + w, y + hh, m); draw(x, y); return [x, y]; };
    // drawn bigger where the space allows (the First Tick's big corner), smaller in a narrow gap
    const scaled = (k, f) => (x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f(0, 0, (n) => px(n) / k); ctx.restore(); };
    for (const k of [1.7, 1.35, 1]) {
      const at = place(58 * k, 104 * k, scaled(k, (x, y, pp) => cuckooClock(ctx, 29, 0, pp)));
      if (at) { h._wallClock = { x: at[0] + 29 * k, y: at[1], k }; break; }
    }
    for (const k of [1.5, 1.2, 1]) if (place(86 * k, 60 * k, scaled(k, (x, y, pp) => toolRack(ctx, 0, 0, pp))) || place(46 * k, 112 * k, scaled(k, (x, y, pp) => toolRackTall(ctx, 0, 0, pp)))) break;
    place(16, 120, (x, y) => ruler(ctx, x, y, px, true)) || place(120, 16, (x, y) => ruler(ctx, x, y, px, false));
    place(10, 70, (x, y) => pencil(ctx, x + 5, y, px, true)) || place(70, 10, (x, y) => pencil(ctx, x, y + 5, px, false));
    for (let k = 0; k < 2; k++) place(22, 14, (x, y) => spring(ctx, x, y, px));
    for (let k = 0; k < 6; k++) place(10, 10, (x, y) => screw(ctx, x + 5, y + 5, px, rnd()), 16);
    for (let k = 0; k < 18; k++) place(16, 12, (x, y) => shaving(ctx, x + 8, y + 6, px, rnd()), 15);
    // sawdust everywhere off the course
    ctx.fillStyle = BENCH.dust;
    for (let k = 0; k < 420; k++) { const x = rnd() * 360, y = rnd() * 600; if (free(x, y, 17)) { ctx.beginPath(); ctx.arc(x, y, 0.8 + rnd() * 1.2, 0, TAU); ctx.fill(); } }
    ctx.restore();
  }
  // on the floor of a hole with no clock face: the clock maker's pencil plan of a cuckoo clock, drawn faintly on the
  // planks where nothing is in play, and a drift of sawdust along the rails. Floor art only: nothing to bump into.
  function floorPlan(ctx, h, px) {
    if (h.decor && h.decor.face) return;
    const C = h.course;
    const near = (x, y) => { let d = 1e9; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; d = Math.min(d, segDist(x, y, a[0], a[1], b[0], b[1])); } return d; };
    const clear = (x, y, R) => P().inPoly(C, x, y) && near(x, y) > R + 14 &&
      Math.hypot(x - h.tee[0], y - h.tee[1]) > R + 34 && Math.hypot(x - h.cup[0], y - h.cup[1]) > R + 46 &&
      (h.bumpers || []).every((c) => Math.hypot(x - c.x, y - c.y) > R + c.r + 22) &&
      (h.slopes || []).every((q) => x + R < q.x || x - R > q.x + q.w || y + R < q.y || y - R > q.y + q.h) &&
      (h.blocks || []).every((b) => { const xs = b.map((p) => p[0]), ys = b.map((p) => p[1]); return x + R < Math.min(...xs) - 10 || x - R > Math.max(...xs) + 10 || y + R < Math.min(...ys) - 10 || y - R > Math.max(...ys) + 10; }) &&
      (h.movers || []).every((m) => m.type !== 'door' || Math.abs(y - m.ay) > R + 18);
    let best = null;
    for (const R of [52, 44, 36]) { for (let y = 80; y < 560 && !best; y += 8) for (let x = 60; x < 300; x += 8) if (clear(x, y, R)) { best = [x, y, R]; break; } if (best) break; }
    ctx.save(); poly(ctx, h.course); ctx.clip();
    // sawdust drifted along the rails
    let seed = 7; for (const ch of h.name || 'x') seed = (seed * 33 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = '#d9b07a';
    for (let k = 0; k < 900; k++) { const x = rnd() * 360, y = rnd() * 600, d = near(x, y); if (P().inPoly(C, x, y) && d < 13 + rnd() * 9 && Math.hypot(x - h.tee[0], y - h.tee[1]) > 24) { ctx.beginPath(); ctx.arc(x, y, 0.7 + rnd(), 0, TAU); ctx.fill(); } }
    if (best) {
      const [x, y, R] = best, k = R / 52;
      ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#c99a62'; ctx.lineWidth = px(1.6) / k; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(-34, -14); ctx.lineTo(-8, -40); ctx.lineTo(18, -14); ctx.closePath(); ctx.stroke();   // roof
      ctx.strokeRect(-28, -14, 40, 36);                                                                              // house
      ctx.beginPath(); ctx.arc(-8, 4, 11, 0, TAU); ctx.stroke();                                                    // face
      ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-8, -3); ctx.moveTo(-8, 4); ctx.lineTo(-2, 7); ctx.stroke();
      ctx.strokeRect(-12, -30, 8, 8);                                                                                // the bird's door
      ctx.beginPath(); ctx.moveTo(-16, 22); ctx.lineTo(-16, 44); ctx.moveTo(0, 22); ctx.lineTo(0, 36); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-16, 48, 3.5, 6, 0, 0, TAU); ctx.ellipse(0, 40, 3.5, 6, 0, 0, TAU); ctx.stroke();
      ctx.save(); ctx.translate(34, 18); cogPath(ctx, 14, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.stroke(); ctx.restore();
      // a measuring line with its little end ticks
      ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(-34, -48); ctx.lineTo(18, -48); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(-34, -52); ctx.lineTo(-34, -44); ctx.moveTo(18, -52); ctx.lineTo(18, -44); ctx.stroke();
    }
    ctx.restore();
  }
  function shaving(ctx, x, y, px, r) {   // a curled wood shaving
    ctx.save(); ctx.translate(x, y); ctx.rotate(r * TAU);
    ctx.beginPath(); ctx.moveTo(-7, 2); ctx.bezierCurveTo(-7, -6, 6, -6, 6, 0); ctx.bezierCurveTo(6, 4, -1, 5, -1, 1); ctx.bezierCurveTo(-1, -1, 2, -1, 2, 0);
    ctx.strokeStyle = OUT; ctx.lineWidth = px(1.4) + 3.2; ctx.stroke(); ctx.strokeStyle = BENCH.shaving; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5.5, 0); ctx.bezierCurveTo(-5, -4, 3, -4.5, 4.5, -1); ctx.strokeStyle = BENCH.shavingIn; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  function screw(ctx, x, y, px, r) {
    ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fillStyle = BENCH.steel; ctx.fill(); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(r * Math.PI); ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.lineTo(2.2, 0); ctx.lineWidth = px(1.3); ctx.stroke(); ctx.restore();
  }
  function spring(ctx, x, y, px) {   // a little clock spring, coiled
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, xx = x + 2 + t * 18, yy = y + 7 + Math.sin(t * TAU * 4) * 5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.strokeStyle = OUT; ctx.lineWidth = px(1.2) + 2.4; ctx.stroke(); ctx.strokeStyle = T.brass; ctx.lineWidth = 2.4; ctx.stroke();
  }
  function pencil(ctx, x, y, px, up) {
    ctx.save(); ctx.translate(x, y); if (!up) ctx.rotate(-Math.PI / 2); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(-4, 8, 8, 52, 1.5); ctx.fillStyle = BENCH.pencil; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(0, 0); ctx.lineTo(4, 8); ctx.closePath(); ctx.fillStyle = '#f6d9a2'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1.3, 2.6); ctx.lineTo(0, 0); ctx.lineTo(1.3, 2.6); ctx.closePath(); ctx.fillStyle = OUT; ctx.fill();
    ctx.beginPath(); ctx.roundRect(-4, 60, 8, 8, 2); ctx.fillStyle = BENCH.pink; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 56); ctx.strokeStyle = '#e0a83e'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }
  function ruler(ctx, x, y, px, up) {
    ctx.save(); ctx.translate(x, y); if (!up) { ctx.rotate(-Math.PI / 2); ctx.translate(-16, 0); }
    ctx.beginPath(); ctx.roundRect(0, 0, 16, 120, 2.5); ctx.fillStyle = BENCH.paper; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.lineWidth = px(1.2);
    for (let i = 1; i < 20; i++) { const yy = i * 6; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(i % 5 === 0 ? 8 : 4.5, yy); ctx.stroke(); }
    ctx.restore();
  }
  // the clock maker's own cuckoo clock, hanging on the bench's back board: roof, carved leaves, a face, the bird's
  // little door, two pine-cone weights on chains. (Its pendulum swings in drawLive.)
  function cuckooClock(ctx, cx, y, px) {
    ctx.save(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    // chains and pine-cone weights
    ctx.beginPath(); ctx.moveTo(cx - 9, y + 52); ctx.lineTo(cx - 9, y + 82); ctx.moveTo(cx + 9, y + 52); ctx.lineTo(cx + 9, y + 74);
    ctx.setLineDash([2, 2]); ctx.lineWidth = px(1.6); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = px(2);
    for (const [wx, wy] of [[cx - 9, y + 92], [cx + 9, y + 84]]) {
      ctx.beginPath(); ctx.ellipse(wx, wy, 5, 9, 0, 0, TAU); ctx.fillStyle = T.cone; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx - 3.5, wy - 3); ctx.quadraticCurveTo(wx, wy, wx + 3.5, wy - 3); ctx.moveTo(wx - 3.5, wy + 2); ctx.quadraticCurveTo(wx, wy + 5, wx + 3.5, wy + 2);
      ctx.strokeStyle = T.coneLine; ctx.lineWidth = px(1.2); ctx.stroke(); ctx.strokeStyle = OUT; ctx.lineWidth = px(2);
    }
    // house
    ctx.beginPath(); ctx.roundRect(cx - 21, y + 18, 42, 38, 4); ctx.fillStyle = T.rail; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 29, y + 22); ctx.lineTo(cx, y + 2); ctx.lineTo(cx + 29, y + 22); ctx.closePath(); ctx.fillStyle = T.bgDeep; ctx.fill(); ctx.stroke();
    leaf(ctx, cx - 22, y + 19, -0.6, 0.42, T.railHi, px(1.3)); leaf(ctx, cx + 22, y + 19, Math.PI + 0.6, 0.42, T.railHi, px(1.3));
    // the bird's door, shut, with a heart
    ctx.beginPath(); ctx.roundRect(cx - 5, y + 9, 10, 10, 2); ctx.fillStyle = T.railHi; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, y + 6, 1.8, 0, TAU); ctx.fillStyle = T.brass; ctx.fill();
    // the face
    ctx.beginPath(); ctx.arc(cx, y + 37, 12, 0, TAU); ctx.fillStyle = T.face; ctx.fill(); ctx.stroke();
    ctx.fillStyle = T.mark; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 9.5, y + 37 + Math.sin(a) * 9.5, i % 3 ? 0.8 : 1.3, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(cx, y + 37); ctx.lineTo(cx, y + 29.5); ctx.moveTo(cx, y + 37); ctx.lineTo(cx + 5.5, y + 39); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.8); ctx.stroke();
    ctx.restore();
  }
  function wallPendulum(ctx, c, t, px, reduced) {
    const a = reduced ? 0 : Math.sin(t * 2.6) * 0.32, k = c.k || 1;
    ctx.save(); ctx.translate(c.x, c.y + 56 * k); ctx.scale(k, k); ctx.rotate(a); px = ((f) => (n) => f(n) / k)(px);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.8) + 2; ctx.stroke(); ctx.strokeStyle = T.brass; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 33, 5.5, 0, TAU); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
  }
  // a pegboard with a hammer, a little saw, a screwdriver and a pair of pliers
  function toolRack(ctx, x, y, px) {
    ctx.save(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x, y, 86, 60, 5); ctx.fillStyle = BENCH.paper; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0c497'; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(x + 9 + i * 11.4, y + 9 + j * 14, 1.3, 0, TAU); ctx.fill(); }
    tools(ctx, x, y, px, false);
    ctx.restore();
  }
  function toolRackTall(ctx, x, y, px) {
    ctx.save(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    ctx.beginPath(); ctx.roundRect(x, y, 46, 112, 5); ctx.fillStyle = BENCH.paper; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0c497'; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { ctx.beginPath(); ctx.arc(x + 8 + i * 10, y + 9 + j * 13.5, 1.3, 0, TAU); ctx.fill(); }
    tools(ctx, x, y, px, true);
    ctx.restore();
  }
  function tools(ctx, x, y, px, tall) {
    const at = tall ? [[x + 13, y + 10], [x + 33, y + 10], [x + 13, y + 62], [x + 33, y + 62]] : [[x + 12, y + 8], [x + 31, y + 8], [x + 51, y + 8], [x + 71, y + 8]];
    const L = tall ? 44 : 44;
    // hammer
    let [hx, hy] = at[0];
    ctx.beginPath(); ctx.roundRect(hx - 2.5, hy + 6, 5, L - 6, 2); ctx.fillStyle = T.railHi; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - 8, hy, 16, 8, 2); ctx.fillStyle = BENCH.steelDark; ctx.fill(); ctx.stroke();
    // saw
    [hx, hy] = at[1];
    ctx.beginPath(); ctx.moveTo(hx - 6, hy + 12); ctx.lineTo(hx + 6, hy + 12); ctx.lineTo(hx + 4, hy + L); ctx.lineTo(hx - 6, hy + L - 6); ctx.closePath(); ctx.fillStyle = BENCH.steel; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - 7, hy, 14, 13, 4); ctx.fillStyle = T.flag; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - 3, hy + 3.5, 6, 5, 2); ctx.fillStyle = BENCH.paper; ctx.fill(); ctx.stroke();
    // screwdriver
    [hx, hy] = at[2];
    ctx.beginPath(); ctx.roundRect(hx - 4, hy, 8, 18, 3); ctx.fillStyle = '#8fc8ee'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy + 18); ctx.lineTo(hx, hy + L - 2); ctx.strokeStyle = OUT; ctx.lineWidth = px(2) + 2.4; ctx.stroke(); ctx.strokeStyle = BENCH.steel; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = OUT; ctx.lineWidth = px(2);
    // pliers
    [hx, hy] = at[3];
    ctx.beginPath(); ctx.moveTo(hx - 2, hy); ctx.lineTo(hx - 1, hy + 14); ctx.lineTo(hx - 6, hy + L); ctx.moveTo(hx + 2, hy); ctx.lineTo(hx + 1, hy + 14); ctx.lineTo(hx + 6, hy + L);
    ctx.lineWidth = px(2) + 3; ctx.stroke(); ctx.strokeStyle = BENCH.pink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx - 1, hy + 18); ctx.lineTo(hx - 6, hy + L); ctx.moveTo(hx + 1, hy + 18); ctx.lineTo(hx + 6, hy + L); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx, hy + 14, 2.2, 0, TAU); ctx.fillStyle = BENCH.steelDark; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.4); ctx.stroke();
  }
  // a block (a wall piece on the course) is drawn as a wooden batten with grain and nails; a long thin one is a ruler
  function block(ctx, b, px) {
    const xs = b.map((p) => p[0]), ys = b.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = x1 - x0, hh = y1 - y0, tall = hh > w;
    poly(ctx, b); ctx.fillStyle = tall && hh > 200 ? BENCH.paper : T.blockTop; ctx.fill();
    ctx.save(); poly(ctx, b); ctx.clip();
    if (tall && hh > 200) {   // the long divider: a wooden ruler, inch marks along one side
      ctx.strokeStyle = OUT; ctx.lineWidth = px(1.3);
      for (let yy = y0 + 8, i = 0; yy < y1 - 4; yy += 8, i++) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + (i % 4 === 0 ? w * 0.55 : w * 0.3), yy); ctx.stroke(); }
    } else {
      ctx.strokeStyle = T.rail; ctx.lineWidth = px(1.6);
      for (let k = 1; k < 3; k++) {
        ctx.beginPath();
        if (tall) { const xx = x0 + (w * k) / 3; ctx.moveTo(xx, y0); ctx.bezierCurveTo(xx + 2, y0 + hh * 0.3, xx - 2, y0 + hh * 0.6, xx, y1); }
        else { const yy = y0 + (hh * k) / 3; ctx.moveTo(x0, yy); ctx.bezierCurveTo(x0 + w * 0.3, yy + 1.6, x0 + w * 0.6, yy - 1.6, x1, yy); }
        ctx.stroke();
      }
      ctx.fillStyle = BENCH.steelDark;
      const nails = tall ? [[x0 + w / 2, y0 + 7], [x0 + w / 2, y1 - 7]] : [[x0 + 7, y0 + hh / 2], [x1 - 7, y0 + hh / 2]];
      for (const [nx, ny] of nails) { ctx.beginPath(); ctx.arc(nx, ny, 1.8, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    poly(ctx, b); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
  }

  // ---- the still parts of a hole, drawn once into a layer ---------------------------------------
  function drawStatic(ctx, h, px) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    workshop(ctx, h, px);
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
    // (only inside the bowl's circle: in the lane below, the sprite's wooden bezel would read as a rail the ball rolls over)
    if (face && face.bowl && SPR.face) { ctx.beginPath(); ctx.arc(face.x, face.y, face.bowl, 0, TAU); ctx.clip(); spr(ctx, 'face', face.x, face.y, face.bowl / 126); }
    ctx.restore(); floorPlan(ctx, h, px); ctx.save(); poly(ctx, h.course); ctx.clip();
    for (const s of h.slopes) { ctx.fillStyle = T.slope; ctx.fillRect(s.x, s.y, s.w, s.h); }
    ctx.restore();
    poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();

    // a flat face painted on the floor: no wooden bezel (that reads as a rail, but the ball rolls over it), just the face
    // and its thin brass ring, with the house outline
    if (face && !face.bowl && face.r > 0 && SPR.face) {
      const fr = (face.r * 140) / 150;
      ctx.save(); ctx.beginPath(); ctx.arc(face.x, face.y, fr, 0, TAU); ctx.clip(); spr(ctx, 'face', face.x, face.y, face.r / 150); ctx.restore();
      ctx.beginPath(); ctx.arc(face.x, face.y, fr, 0, TAU); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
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
    for (const b of h.blocks) block(ctx, b, px);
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
    if (h._wallClock) wallPendulum(ctx, h._wallClock, t, px, reduced);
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
    const PM = P().PH.PMAX || 1, xp = Math.max(0, (a.power - 1) / (PM - 1 || 1));   // xp: how far into the extra-hard putt
    const col = a.power < 0.5 ? mix('9bd583', 'f3c75e', a.power * 2) : a.power <= 1 ? mix('f3c75e', 'ff9a4d', a.power * 2 - 1) : mix('ff9a4d', 'e8504a', xp);
    const n = 3 + Math.round(Math.min(1, a.power) * 7) + Math.round(xp * 2);   // a short line only (Jaime): no bounces shown
    ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = px(1.5);
    for (let i = 1; i <= n; i++) {
      const d = P().PH.R + 6 + i * 12, r = 3.6 - (i / n) * 1.4;
      ctx.beginPath(); ctx.arc(b.x + a.dirx * d, b.y + a.diry * d, r, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(b.x, b.y, P().PH.R + 7, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, a.power));
    ctx.strokeStyle = OUT; ctx.lineWidth = 5 + px(3); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
    // the extra-hard putt: a second, red ring fills round the outside of the full one
    if (xp > 0) {
      ctx.beginPath(); ctx.arc(b.x, b.y, P().PH.R + 14, -Math.PI / 2, -Math.PI / 2 + TAU * xp);
      ctx.strokeStyle = OUT; ctx.lineWidth = 4 + px(3); ctx.stroke();
      ctx.strokeStyle = '#e8504a'; ctx.lineWidth = 4; ctx.stroke();
    }
  }

  function drawBall(ctx, S, px) {
    const b = S.ball, R = P().PH.R;
    S.trail.forEach(([x, y], i) => { ctx.globalAlpha = 0.08 + i * 0.03; ctx.fillStyle = T.ball; ctx.beginPath(); ctx.arc(x, y, R * (0.4 + i * 0.05), 0, TAU); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (b.s <= 0) return;
    // up in the air off a jump ramp: the ball rises and grows a touch, its shadow stays on the floor
    const air = b.air > 0 && b.airT ? Math.sin(Math.PI * (1 - b.air / b.airT)) : 0, lift = air * 12, s = b.s * (1 + 0.3 * air);
    ctx.fillStyle = `rgba(0,0,0,${0.08 + 0.06 * air})`; ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 3, R * b.s * (1 - 0.2 * air), R * 0.8 * b.s * (1 - 0.2 * air), 0, 0, TAU); ctx.fill();
    const by = b.y - lift;
    if (spr(ctx, 'ball', b.x, by, (R / 8) * s)) return;
    ctx.beginPath(); ctx.arc(b.x, by, R * s, 0, TAU); ctx.fillStyle = T.ball; ctx.fill();
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    // golf-ball dimples, three little dots
    ctx.fillStyle = '#e6d9c4';
    [[-2.4, -2], [2.2, -1.2], [-0.2, 2.6]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(b.x + dx * s, by + dy * s, 1 * s, 0, TAU); ctx.fill(); });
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
