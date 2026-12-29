// Teeny Golf world 22: Rainy Day Attic. Up in the attic on a rainy afternoon, with Blueberry in a knitted scarf.
// The world's own idea is toppling blocks: a run of painted toy blocks stood on end, a wall until you knock its red
// first block, then a wave of blocks toppling one after another, and the fallen run lies flat to roll over. A run can
// knock the next run, a block tower can fall onto a run, and a run's last block can drop the toy chest's front.
// A run's last block can also tip a tall plank down across a gap where the floorboards are up (a plank bridge).
// Round them: spinning tops that fling a ball sideways, a rumpled quilt with the cup on top, Cheese's old hamster
// tubes, and an upturned umbrella drying on the floor.
// The toppling blocks (h.topples), a tower that knocks a run (bumper knocks), plank bridges (a bridge with run) and a
// bumper's own bounce (e) are rules only this world uses; every other piece is the shared kit as it is, so no other
// world changes. Its look, sounds and win are in this file; its
// setting is js/glow/attic.js.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect } = window.TG_SHAPES;
  const PI = Math.PI;

  // ---- pieces ----
  // a run of toppling blocks along a path of points (the first point is the red block). o.then: runs it knocks when its
  // last block falls; o.opens: gates it knocks open; o.trig false: only another run (or a tower) can start it
  const run = (pts, o = {}) => ({ pts, v: o.v || 190, blk: o.blk || 12, w: 6, kind: 'blocks', e: 0.42, keep: o.keep != null ? o.keep : 0.85, ...o });
  // a steamer trunk or a suitcase, seen from above (a wall bar; decor.trunks says how each is painted)
  const trunk = rect;
  // an attic room: a box with its top corners cut away by the sloping roof (t) and, if b, its bottom corners by the
  // eaves' boxed-in corners
  const room = (x0, y0, x1, y1, t = 0, b = 0) => [[x0 + t, y0], [x1 - t, y0], [x1, y0 + t], [x1, y1 - b], [x1 - b, y1], [x0 + b, y1], [x0, y1 - b], [x0, y0 + t]].filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
  // a round hat box: a firm bumper (c: its colour)
  const hatbox = (x, y, r = 16, c = 0) => ({ x, y, r, kind: 'hatbox', feel: 'firm', c });
  // a spinning top: brush past it and it flings the ball along its spin (spin + is clockwise on screen)
  const top = (x, y, r = 17, spin = 9, c = 0, e = 0.2) => ({ x, y, r, kind: 'top', feel: 'firm', spin, c, e });
  // a rumple in the quilt: a gentle hump that turns a rolling ball away from its middle
  const hump = (x, y, r, g = 260) => ({ x, y, r, g: -g, hump: true });
  // an upturned umbrella drying on the floor: its bowl pulls a passing ball in toward the middle
  const brolly = (x, y, r, g = 300, c = 0) => ({ x, y, r, g, brolly: true, c });
  // a tower of toy blocks: firm, but a really hard putt knocks it down (it can fall onto a run's red block: knocks)
  const tower = (x, y, o = {}) => ({ x, y, r: o.r || 15, kind: 'tower', feel: 'firm', brk: o.brk || 600, keep: o.keep || 0.7, knocks: o.knocks, fall: o.fall || 0 });
  // a gap where the floorboards are up, and the tall plank by it: the run's last block knocks the plank down across
  // the gap (a gate standing on the near edge, and a bridge over the gap once it has fallen)
  const plank = (ax, ay, bx, by) => ({ ax, ay, bx, by, w: 4, kind: 'plank', e: 0.4 });
  const plankBridge = (x, y, w, h, run, o = {}) => ({ x, y, w, h, run, fall: o.fall || 0.35, side: o.side || 'n' });
  // a hamster tube (Cheese's old ones, from Hamster Tubes): in at one mouth, out of the other (a tunnel; via: the
  // tube's path between them, for the drawing)
  const tube = (ax, ay, bx, by, out, via, r = 10) => ({ ax, ay, bx, by, r, out, via, kind: 'tube' });
  // the toy chest's drop front: solid until a run's last block knocks it down (a gate)
  const front = (ax, ay, bx, by) => ({ ax, ay, bx, by, w: 5, kind: 'chest', e: 0.4 });

  // ---- the look (all drawn here, flat fills and one brown outline) ----
  const OUT = '#7a4e32', TAU = PI * 2;
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const ink = (ctx, w) => { ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.stroke(); };
  const C = { red: '#e0584c', red2: '#f08a7c', teal: '#4fa79b', teal2: '#7ccabd', mustard: '#e8b443', mustard2: '#f5d47e', sky: '#78a7dc', sky2: '#a6c6ec',
    leaf: '#7cbf6a', leaf2: '#a6d796', plum: '#9b7bb0', cream: '#fff6e4', cream2: '#f1e2c6', wood: '#b9824f', wood2: '#d6a56c', wood3: '#93633a', gold: '#f0c24e', gold2: '#f8dc8c',
    coral: '#f29a78', navy: '#4f5f8a', rose: '#e9a0a8' };
  // the blocks' colours, after the red first block (never two the same side by side)
  const BLK = [C.teal, C.mustard, C.sky, C.leaf, C.coral, C.plum, C.cream2, C.teal2, C.mustard2, C.sky2];
  const blkCol = (i) => (i === 0 ? C.red : BLK[(i - 1) % BLK.length]);
  const dk = { [C.red]: '#b8443a', [C.teal]: '#3d8a80', [C.mustard]: '#c9952f', [C.sky]: '#5a87bf', [C.leaf]: '#5fa252', [C.coral]: '#d67c5c', [C.plum]: '#7d5f93',
    [C.cream2]: '#d9c6a3', [C.teal2]: '#5aa99c', [C.mustard2]: '#ddb85e', [C.sky2]: '#84a7d2' };
  // a painted motif on a fallen block's face (a dot, a star, a heart, a moon, a raindrop), by number
  function motif(ctx, k, s, col) {
    ctx.fillStyle = col; ctx.beginPath();
    const m = k % 5;
    if (m === 0) ctx.arc(0, 0, s * 0.5, 0, TAU);
    else if (m === 1) { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - PI / 2, r = i % 2 ? s * 0.32 : s * 0.75; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
    else if (m === 2) { ctx.moveTo(0, s * 0.62); ctx.bezierCurveTo(-s * 0.9, -s * 0.05, -s * 0.4, -s * 0.75, 0, -s * 0.28); ctx.bezierCurveTo(s * 0.4, -s * 0.75, s * 0.9, -s * 0.05, 0, s * 0.62); }
    else if (m === 3) { ctx.arc(0, 0, s * 0.6, 0.7, TAU - 0.7); ctx.arc(s * 0.28, -s * 0.05, s * 0.46, TAU - 1.0, 1.0, true); ctx.closePath(); }
    else { ctx.moveTo(0, -s * 0.7); ctx.quadraticCurveTo(s * 0.55, 0, s * 0.42, s * 0.25); ctx.arc(0, s * 0.22, s * 0.42, 0, PI); ctx.quadraticCurveTo(-s * 0.55, 0, 0, -s * 0.7); }
    ctx.fill();
  }
  // where block i of a run stands: its middle and the run's direction there
  function along(r, s) {
    let i = 0; while (i < r.pts.length - 2 && r.cum[i + 1] < s) i++;
    const [ax, ay] = r.pts[i], [bx, by] = r.pts[i + 1], L = r.cum[i + 1] - r.cum[i] || 1, f = Math.max(0, Math.min(1, (s - r.cum[i]) / L));
    return [ax + (bx - ax) * f, ay + (by - ay) * f, Math.atan2(by - ay, bx - ax)];
  }
  // one toy block: standing (k 0, seen from above: its narrow top), falling, or lying flat (k 1: its painted face up)
  function blockArt(ctx, r, i, k, t, px, bump) {
    const [x, y, a] = along(r, (i + 0.5) * r.blk), col = blkCol(i), wide = r.w * 2 + 2, ease = k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 2);
    const thin = 5.2, flat = r.blk + 2.5, L = thin + (flat - thin) * ease, off = (L - thin) / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (bump && k <= 0) ctx.rotate(Math.sin(bump * 30) * 0.12 * bump);
    ctx.translate(off - (thin / 2), 0);
    ctx.beginPath(); ctx.roundRect(-L / 2 + thin / 2 - thin / 2, -wide / 2, L, wide, 1.6);
    ctx.fillStyle = k > 0.5 ? col : dk[col] || col; ctx.fill(); ink(ctx, px(1.6));
    if (k <= 0.5) {   // standing: a lighter top edge, and the red one's gold star
      ctx.beginPath(); ctx.roundRect(-L / 2 + 1.2, -wide / 2 + 1.2, L - 2.4, wide - 2.4, 1); ctx.fillStyle = col; ctx.fill();
      if (i === 0 && r.trig !== false) { ctx.save(); ctx.rotate(-a); ctx.translate(0, -wide / 2 - 7); motif(ctx, 1, 6.5, C.gold); ink(ctx, px(1.2)); ctx.restore(); }
    } else motif(ctx, i, Math.min(L, wide) * 0.42, i === 0 ? C.gold2 : 'rgba(255,246,228,.85)');
    ctx.restore();
  }
  function runArt(ctx, r, t, px) {
    const fall = 0.14;   // a block takes this long to go over; each starts as the wave reaches it (a touch early, so the
    // drawing is never behind the rule: the ball can roll on a block the moment it is lying down)
    const bump = r.bumpT != null ? Math.max(0, 1 - (t - r.bumpT) / 0.35) : 0;
    for (let i = r.nb - 1; i >= 0; i--) {   // the far end first, so each fallen block lies over the next one's foot
      let k = 0;
      if (r.t0 != null) { const ti = i === 0 ? -fall * 0.6 : ((i - 1) * r.blk) / r.v - fall * 0.7; k = Math.max(0, Math.min(1, (t - r.t0 - ti) / fall)); }
      blockArt(ctx, r, i, k, t, px, bump);
    }
  }
  // a steamer trunk from above: its canvas lid, two wooden slats across, brass corners and a leather strap (q: its box)
  const TRUNK = [[C.teal, '#3d8a80'], [C.red, '#b8443a'], [C.mustard, '#c9952f'], [C.navy, '#3d4a6e'], [C.coral, '#d67c5c']];
  function trunkArt(ctx, q, px, c = 0, lid = 0) {
    const w = q.x1 - q.x0, h = q.y1 - q.y0, [f, f2] = TRUNK[c % TRUNK.length], hz = w >= h;
    ctx.beginPath(); ctx.roundRect(q.x0, q.y0, w, h, 4); ctx.fillStyle = f2; ctx.fill(); ink(ctx, px(2));
    ctx.save(); ctx.translate(0, -lid * 3);
    ctx.beginPath(); ctx.roundRect(q.x0 + 2.5, q.y0 + 2.5, w - 5, h - 5, 3); ctx.fillStyle = f; ctx.fill(); ink(ctx, px(1.4));
    // the wooden slats across the short way, every 40 or so
    const L = hz ? w : h, n = Math.max(1, Math.round(L / 46));
    for (let k = 1; k <= n; k++) {
      const s = (L * k) / (n + 1) - 3;
      ctx.beginPath(); if (hz) ctx.rect(q.x0 + s, q.y0 + 2.5, 6, h - 5); else ctx.rect(q.x0 + 2.5, q.y0 + s, w - 5, 6);
      ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(1.2));
    }
    // the brass corners and a strap with its buckle across the middle
    for (const [x, y] of [[q.x0 + 3.5, q.y0 + 3.5], [q.x1 - 3.5, q.y0 + 3.5], [q.x0 + 3.5, q.y1 - 3.5], [q.x1 - 3.5, q.y1 - 3.5]]) { circ(ctx, x, y, 2.4); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1)); }
    const mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2;
    ctx.beginPath(); if (hz) ctx.rect(mx - 3, q.y0 + 1, 6, h - 2); else ctx.rect(q.x0 + 1, my - 3, w - 2, 6); ctx.fillStyle = '#8a5a3a'; ctx.fill(); ink(ctx, px(1.1));
    ctx.beginPath(); ctx.roundRect(mx - 3.5, my - 3.5, 7, 7, 1.5); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.restore();
  }
  // a hat box from above: a round lid with a band and a bow (c: its colour)
  const HAT = [[C.rose, '#c97f88', C.cream], [C.sky2, C.sky, C.cream], [C.mustard2, C.mustard, C.red], [C.teal2, C.teal, C.cream]];
  function hatboxArt(ctx, r, c, px, hit) {
    const [f, f2, bow] = HAT[c % HAT.length], s = 1 + 0.08 * (hit || 0);
    ctx.save(); ctx.scale(s, s);
    circ(ctx, 0, 0, r); ctx.fillStyle = f2; ctx.fill(); ink(ctx, px(2));
    circ(ctx, 0, 0, r - 3); ctx.fillStyle = f; ctx.fill(); ink(ctx, px(1.2));
    ctx.beginPath(); ctx.moveTo(-r + 2, 0); ctx.lineTo(r - 2, 0); ctx.lineWidth = 4 + px(2.4); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = bow; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-5, -1, 5, 3.6, -0.4, 0, TAU); ctx.ellipse(5, -1, 5, 3.6, 0.4, 0, TAU); ctx.fillStyle = bow; ctx.fill(); ink(ctx, px(1.3));
    circ(ctx, 0, 0, 2.4); ctx.fillStyle = bow; ctx.fill(); ink(ctx, px(1.2));
    ctx.restore();
  }
  // a spinning top from above: painted rings, a turning band of colour and the knob in the middle
  const TOP = [[C.red, C.mustard, C.cream], [C.sky, C.cream, C.teal], [C.leaf, C.mustard2, C.coral]];
  function topArt(ctx, r, c, spin, t, px) {
    const [a1, a2, a3] = TOP[c % TOP.length];
    circ(ctx, 0, 0, r); ctx.fillStyle = a1; ctx.fill(); ink(ctx, px(2));
    ctx.save(); ctx.rotate(t * spin * 0.5);
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.82, (k / 6) * TAU, ((k + 0.5) / 6) * TAU); ctx.closePath(); ctx.fillStyle = k % 2 ? a2 : a3; ctx.fill(); }
    ctx.restore();
    circ(ctx, 0, 0, r * 0.82); ctx.lineWidth = px(1.3); ctx.strokeStyle = OUT; ctx.stroke();
    circ(ctx, 0, 0, r * 0.32); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(1.6));
    circ(ctx, 0, 0, r * 0.14); ctx.fillStyle = C.wood3; ctx.fill();
    // two little swish marks to show which way it spins
    ctx.save(); ctx.rotate(t * spin * 0.5 * 0.2);
    for (const a of [0, PI]) { ctx.beginPath(); ctx.arc(0, 0, r + 4.5, a + (spin > 0 ? 0.2 : -0.9), a + (spin > 0 ? 0.9 : -0.2)); ctx.lineWidth = px(1.8); ctx.strokeStyle = 'rgba(122,78,50,.45)'; ctx.stroke(); }
    ctx.restore();
  }
  // a tower of toy blocks from above: the top block square on, the ones below turned a little and peeking out
  function towerArt(ctx, r, px, k) {
    // four cubes stacked up, seen a little from the front: each a front face with its star or moon and a lighter top,
    // the stack's shadow on the floor behind it
    const cols = [C.sky, C.mustard, C.leaf, C.red], q = r * 1.2;
    ctx.beginPath(); ctx.ellipse(q * 0.5, q * 0.4, q * 1.3, q * 0.7, 0, 0, TAU); ctx.fillStyle = 'rgba(61,43,32,.22)'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      const sz = q * (1 - i * 0.08), y = q * 0.55 - i * sz * 0.62, x = [0, 2, -2, 1][i];
      ctx.beginPath(); ctx.roundRect(x - sz * 0.62, y - sz * 0.62 - sz * 0.36, sz * 1.24, sz * 0.4, 2); ctx.fillStyle = i === 3 ? C.mustard2 : '#fff1d6'; ctx.fill(); ink(ctx, px(1.4));   // its top
      ctx.beginPath(); ctx.roundRect(x - sz * 0.62, y - sz * 0.62, sz * 1.24, sz * 0.62 * 1.24 - 2, 2); ctx.fillStyle = cols[i]; ctx.fill(); ink(ctx, px(1.8));   // its front
      ctx.save(); ctx.translate(x, y - sz * 0.25); motif(ctx, i === 3 ? 1 : i + 2, sz * 0.36, i === 3 ? C.gold : 'rgba(255,246,228,.9)'); ctx.restore();
    }
  }
  // the scattered blocks of a knocked tower, lying where they fell (a: the way it was knocked)
  function scattered(ctx, c, px, k) {
    const cols = [C.sky, C.mustard, C.red, C.leaf];
    for (let i = 0; i < 4; i++) {
      const aa = c.goneA + (i - 1.5) * 0.45, d = (c.r * 0.6 + i * 6 + 6) * k;
      ctx.save(); ctx.translate(Math.cos(aa) * d, Math.sin(aa) * d); ctx.rotate(aa * 3 + i + k * 4);
      const s = c.r * 0.72; ctx.beginPath(); ctx.roundRect(-s, -s, 2 * s, 2 * s, 2); ctx.fillStyle = cols[i]; ctx.fill(); ink(ctx, px(1.6));
      motif(ctx, i, s * 0.7, 'rgba(255,246,228,.85)'); ctx.restore();
    }
  }
  // a rumple in the quilt (k: which patch colour it starts on)
  function humpArt(ctx, w, px, k) {
    // a bunched-up lump of quilt: a lumpy outline, the patchwork carrying on over it, a soft light on its top left, a
    // shadow along its lower right, and a few curved fold creases
    const R = w.r * 0.92, seed = (w.x * 7 + w.y * 3) % 10;
    const blob = (sc, dx = 0, dy = 0) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, rr = R * sc * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + seed * 2)); const x = w.x + dx + Math.cos(a) * rr, y = w.y + dy + Math.sin(a) * rr * 0.94; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
    blob(1.06, 5, 6); ctx.fillStyle = 'rgba(122,78,50,.3)'; ctx.fill();   // its shadow on the quilt
    ctx.save(); blob(1); ctx.clip();
    patchwork(ctx, w.x - R - 20, w.y - R - 20, w.x + R + 20, w.y + R + 20, px, 1.08);   // the patchwork, a little bigger over the lump
    blob(0.72, -R * 0.2, -R * 0.22); ctx.fillStyle = 'rgba(255,250,240,.42)'; ctx.fill();   // the light on its top
    ctx.beginPath(); ctx.arc(w.x - R * 0.25, w.y - R * 0.25, R * 1.15, 0, TAU); ctx.rect(w.x - R * 2, w.y - R * 2, R * 4, R * 4); ctx.fillStyle = 'rgba(122,78,50,.34)'; ctx.fill('evenodd');   // the shade on its far side
    ctx.lineWidth = px(1.3); ctx.strokeStyle = 'rgba(122,78,50,.42)';
    for (const [a0, a1, f] of [[0.3, 1.5, 0.62], [2.3, 3.3, 0.5], [3.9, 5.0, 0.7]]) { ctx.beginPath(); ctx.arc(w.x - R * 0.1, w.y - R * 0.1, R * f, a0 + seed * 0.1, a1 + seed * 0.1); ctx.stroke(); }   // fold creases
    ctx.restore();
    blob(1); ctx.lineWidth = px(1.6); ctx.strokeStyle = 'rgba(122,78,50,.6)'; ctx.stroke();
  }
  // hand-sewn patchwork: staggered hexagon patches in four pastels, a few with a sewn-on star or heart, stitched seams
  function patchwork(ctx, x0, y0, x1, y1, px, sc) {
    const r = 12 * sc, dx = r * 1.732, dy = r * 1.5;
    for (let j = 0, y = y0; y < y1 + r; y += dy, j++) for (let i = 0, x = x0 + (j % 2) * dx / 2; x < x1 + r; x += dx, i++) {
      const n = (i * 7 + j * 13 + ((i * j) % 5)) % 23;
      ctx.beginPath(); for (let q = 0; q < 6; q++) { const a = q * PI / 3 + PI / 6; q ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath();
      ctx.fillStyle = QUILT[(i + j * 2 + (n % 3)) % QUILT.length]; ctx.fill();
      ctx.setLineDash([px(2), px(2)]); ctx.lineWidth = px(0.9); ctx.strokeStyle = 'rgba(122,78,50,.3)'; ctx.stroke(); ctx.setLineDash([]);
      if (n === 3) { ctx.save(); ctx.translate(x, y); motif(ctx, 1, r * 0.5, 'rgba(255,250,240,.85)'); ctx.restore(); }
      else if (n === 11) { ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, TAU); ctx.fillStyle = 'rgba(255,250,240,.7)'; ctx.fill(); }
    }
  }
  const QUILT = ['#f2c4bb', '#bfdccd', '#f1d9a3', '#c9d0ea'];
  function mixC(a, b, k) {
    const p = (c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  // an upturned umbrella from above: eight panels in two colours round the tip, a scalloped rim, the hooked handle
  const BROLLY = [[C.red, C.cream], [C.navy, C.mustard2], [C.teal, C.cream]];
  function brollyArt(ctx, w, px) {
    const [a, b] = BROLLY[(w.c || 0) % BROLLY.length], R = w.r * 0.86;
    ctx.save(); ctx.translate(w.x, w.y);
    ctx.beginPath(); for (let k = 0; k <= 64; k++) { const q = (k / 64) * TAU, rr = R * (1 - 0.05 * Math.abs(Math.sin(q * 4))); k ? ctx.lineTo(Math.cos(q) * rr, Math.sin(q) * rr) : ctx.moveTo(Math.cos(q) * rr, Math.sin(q) * rr); }
    ctx.closePath(); ctx.fillStyle = a; ctx.fill(); ink(ctx, px(2.2));
    for (let k = 0; k < 8; k += 2) { ctx.beginPath(); ctx.moveTo(0, 0); for (let j = 0; j <= 8; j++) { const q = ((k + j / 8) / 8) * TAU, rr = R * (1 - 0.05 * Math.abs(Math.sin(q * 4))); ctx.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } ctx.closePath(); ctx.fillStyle = b; ctx.fill(); }
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const q = (k / 8) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q) * R * 0.95, Math.sin(q) * R * 0.95); } ctx.lineWidth = px(1.3); ctx.strokeStyle = OUT; ctx.stroke();
    // the bowl: two soft rings toward the middle, so it reads as dipping in
    for (const f of [0.66, 0.36]) { circ(ctx, 0, 0, R * f); ctx.lineWidth = px(1.1); ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.stroke(); }
    circ(ctx, 0, 0, 3.4); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.3));
    ctx.restore();
  }
  // the toy chest's sides from above: red painted boards with a cream edge (q: its box)
  function chestSide(ctx, q, px, back) {
    const w = q.x1 - q.x0, h = q.y1 - q.y0, hz = w >= h;
    ctx.beginPath(); ctx.roundRect(q.x0, q.y0, w, h, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, px(2));
    // the planks along it, and a painted red edge on top
    ctx.beginPath(); if (hz) { ctx.moveTo(q.x0 + 3, (q.y0 + q.y1) / 2); ctx.lineTo(q.x1 - 3, (q.y0 + q.y1) / 2); } else { ctx.moveTo((q.x0 + q.x1) / 2, q.y0 + 3); ctx.lineTo((q.x0 + q.x1) / 2, q.y1 - 3); }
    ctx.lineWidth = px(1.1); ctx.strokeStyle = C.wood3; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(q.x0 + 2, q.y0 + 2, hz ? w - 4 : 4, hz ? 4 : h - 4, 1.5); ctx.fillStyle = C.red; ctx.fill();
    for (const [x, y] of [[q.x0 + 3, q.y0 + 3], [q.x1 - 3, q.y0 + 3], [q.x0 + 3, q.y1 - 3], [q.x1 - 3, q.y1 - 3]]) { circ(ctx, x, y, 2.2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(0.9)); }
    if (back) {   // the lid, swung open behind: its hinges on the back wall
      for (const f of [0.25, 0.75]) { ctx.beginPath(); ctx.roundRect(q.x0 + w * f - 6, q.y0 - 1, 12, h + 2, 2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.2)); }
    }
  }
  // Cheese's hamster tubes: a see-through tube along its path from mouth to mouth (t: its tint), drawn over the floor
  const TUBE = ['rgba(232,180,67,.62)', 'rgba(79,167,155,.62)', 'rgba(233,130,150,.62)'];
  function tubeArt(ctx, tn, k, px) {
    const P = tn.via || [[tn.ax, tn.ay], [tn.bx, tn.by]], w = tn.r * 1.5;
    const path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], i === P.length - 2 ? P[i + 1][0] : mx, i === P.length - 2 ? P[i + 1][1] : my); } if (P.length === 2) ctx.lineTo(P[1][0], P[1][1]); };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.lineWidth = w + px(4.4); ctx.strokeStyle = OUT; ctx.stroke();
    path(); ctx.lineWidth = w; ctx.strokeStyle = '#eef6f8'; ctx.stroke();
    path(); ctx.lineWidth = w; ctx.strokeStyle = TUBE[k % TUBE.length]; ctx.stroke();
    path(); ctx.lineWidth = w * 0.18; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.setLineDash([10, 9]); ctx.stroke(); ctx.setLineDash([]);
    // the ribbed collars at each mouth
    for (const [x, y] of [[tn.ax, tn.ay], [tn.bx, tn.by]]) { circ(ctx, x, y, tn.r + 5); ctx.fillStyle = ['#e8b443', '#4fa79b', '#e9a0a8'][k % 3]; ctx.fill(); ink(ctx, px(2)); }
    ctx.restore();
  }
  // the tall plank, standing on the near edge of its gap, then tipped over it as a bridge (g: its gate, br: its bridge)
  function plankArt(ctx, g, br, t, px) {
    const k = g.open ? Math.min(1, Math.max(0, (t - (g.openT || 0)) / (br.fall || 0.3))) : 0, e = k * k;
    const x0 = Math.min(g.ax, g.bx), x1 = Math.max(g.ax, g.bx), L = x1 - x0, y = g.ay, H = y - br.y, d = 8 + (H - 8) * e;
    ctx.save();
    if (k < 1) { ctx.beginPath(); ctx.roundRect(x0 + 2, y + 2 - d - 5, L, 6, 2); ctx.fillStyle = 'rgba(61,43,32,.35)'; ctx.fill(); }   // its shadow, over the gap
    ctx.beginPath(); ctx.roundRect(x0, y + 4 - d, L, d, 2); ctx.fillStyle = k > 0.5 ? C.wood2 : C.wood; ctx.fill(); ink(ctx, px(2));
    if (k < 0.5) { ctx.beginPath(); ctx.moveTo(x0 + 3, y + 5 - d); ctx.lineTo(x1 - 3, y + 5 - d); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.wood2; ctx.stroke(); for (const nx of [x0 + 6, x1 - 6]) { circ(ctx, nx, y + 1, 1.3); ctx.fillStyle = C.wood3; ctx.fill(); } }
    if (k >= 1) {   // the plank lying across: its grain and a nail at each corner
      for (const f of [0.33, 0.66]) { ctx.beginPath(); ctx.moveTo(x0 + 4, br.y + H * f); ctx.lineTo(x1 - 4, br.y + H * f); ctx.lineWidth = px(1); ctx.strokeStyle = C.wood3; ctx.stroke(); }
      for (const [nx, ny] of [[x0 + 5, br.y + 6], [x1 - 5, br.y + 6], [x0 + 5, y - 3], [x1 - 5, y - 3]]) { circ(ctx, nx, ny, 1.4); ctx.fillStyle = C.wood3; ctx.fill(); }
    }
    ctx.restore();
  }

  const look = {
    // the cup: a ring set in a round woven rag rug (cream, teal and mustard rings)
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, Cc, T, px) {
      for (const [r, c] of [[Cc + 12, C.teal], [Cc + 9, C.cream], [Cc + 6, C.mustard]]) { circ(ctx, x, y, r); ctx.fillStyle = c; ctx.fill(); }
      circ(ctx, x, y, Cc + 12); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke();
      circ(ctx, x, y, Cc + 2); ctx.lineWidth = 3 + px(2); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.wood2; ctx.stroke();
    } },
    bumpers: {
      hatbox: { k: null, d: 32, draw(ctx, c, r, T, px, st) { hatboxArt(ctx, r, c.c || 0, px, st && st.hit); } },
      top: { k: null, d: 34, draw(ctx, c, r, T, px, st) { topArt(ctx, r, c.c || 0, c.spin || 0, (st && st.t) || 0, px); } },
      tower: { k: null, d: 30, draw(ctx, c, r, T, px, st) { if (c.gone) scattered(ctx, c, px, Math.min(1, (st.t - (c.goneT || 0)) / 0.5)); else towerArt(ctx, r, px, 0); } },
    },
    static(ctx, h, px) {
      const d = h.decor || {};
      (h.tunnels || []).forEach((tn, k) => { if (tn.kind === 'tube') tubeArt(ctx, tn, k, px); });
      for (const [x, y] of d.puddle || []) {   // a little puddle under a leak in the roof (just art: it plays like the floor)
        ctx.beginPath(); ctx.ellipse(x, y, 17, 10, 0.2, 0, TAU); ctx.fillStyle = 'rgba(120,167,220,.45)'; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = 'rgba(79,95,138,.45)'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x - 5, y - 3, 5, 2, 0.2, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
      }
      for (const q of d.quilt || []) {   // a patchwork quilt spread flat (just art: it plays like the floor)
        const [x0, y0, x1, y1] = q; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 6); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, px(1.6));
        ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 4); ctx.clip();
        patchwork(ctx, x0, y0, x1, y1, px, 1);
        ctx.restore(); ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 4); ctx.setLineDash([3, 3]); ctx.lineWidth = px(1.1); ctx.strokeStyle = 'rgba(122,78,50,.55)'; ctx.stroke(); ctx.setLineDash([]);
      }
      for (const w of h.wells || []) if (w.hump) humpArt(ctx, w, px, Math.round(w.x + w.y)); else if (w.brolly) brollyArt(ctx, w, px);
    },
    live(ctx, S, px) {
      const h = S.h, t = S.t;
      for (const r of h.topples || []) runArt(ctx, r, t, px);
      for (const [x, y] of (h.decor && h.decor.puddle) || []) {   // a drip falls into the puddle now and then, and its ring spreads
        const c = (t + x * 0.013) % 2.2;
        if (c < 0.25) { circ(ctx, x + 3, y - 40 + c * 160, 2); ctx.fillStyle = 'rgba(120,167,220,.85)'; ctx.fill(); }
        else if (c < 1.2) { const f = (c - 0.25) / 0.95; ctx.beginPath(); ctx.ellipse(x + 3, y, 3 + f * 12, 1.8 + f * 7, 0.2, 0, TAU); ctx.lineWidth = px(1.3); ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - f)})`; ctx.stroke(); }
      }
      for (const g of h.gates || []) if (g.kind === 'plank') { const br = (h.bridges || []).find((q) => q.run != null && Math.abs(q.x - Math.min(g.ax, g.bx)) < 1); if (br) plankArt(ctx, g, br, t, px); }
      for (const g of h.gates || []) if (g.kind === 'chest') {   // the toy chest's front: a plank panel with its latch, then
        // knocked down flat onto the floor, its painted star face up
        const k = g.open ? Math.min(1, (t - (g.openT || 0)) / 0.3) : 0, L = Math.hypot(g.bx - g.ax, g.by - g.ay), a = Math.atan2(g.by - g.ay, g.bx - g.ax);
        ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a);
        const d = 6 + 18 * k * k;   // (it swings down toward the player)
        ctx.beginPath(); ctx.roundRect(0, -4, L, d + 4, 2); ctx.fillStyle = k > 0.5 ? C.wood2 : C.wood; ctx.fill(); ink(ctx, px(2));
        ctx.beginPath(); ctx.roundRect(2, -2, L - 4, 3.5, 1.5); ctx.fillStyle = C.red; ctx.fill();
        if (k > 0.5) { ctx.save(); ctx.translate(L / 2, d / 2 + 1); motif(ctx, 1, 7, C.gold); ink(ctx, px(1)); ctx.restore(); for (const f of [0.18, 0.82]) { ctx.beginPath(); ctx.moveTo(L * f, 2); ctx.lineTo(L * f, d - 1); ctx.lineWidth = px(1); ctx.strokeStyle = C.wood3; ctx.stroke(); } }
        else { ctx.beginPath(); ctx.roundRect(L / 2 - 5, -5, 10, 8, 2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.3)); }   // the latch
        ctx.restore();
      }
    },
  };
  look.trunkArt = trunkArt; look.chestSide = chestSide; look.blockArt = blockArt; look.motif = motif; look.hatboxArt = hatboxArt; look.topArt = topArt; look.blkCol = blkCol; look.C = C;
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('attic', {
    flag: '#e0584c', floor: '#a9d3cb', floor2: '#bfdfd8', plank: '#8fc2b8', rail: '#b9824f', railHi: '#d6a56c', railLo: '#93633a', bolt: '#f0c24e',
    block: '#93633a', blockTop: '#b9824f', slope: '#8fc2b8', chevron: '#7fb3a9', slow: '#e9a0a8', brass: '#f0c24e', brassIn: '#fff1c9',
    confetti: ['#e0584c', '#f0c24e', '#4fa79b', '#78a7dc', '#fff6e4'], floorStyle: 'paper',
  }, look);

  // ---- sounds: rain on the roof, a drip into a bucket; a toy xylophone tune for the sink ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.attic = { k: 1, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 2400, to: 2000, glide: 2, dur: 2.4, vol: 0.012, q: 0.5, attack: 0.8 });   // rain on the roof
      [0.6, 1.7].forEach((t) => v.tone({ at: t, f: 1500, to: 900, dur: 0.06, vol: 0.012, type: 'sine', lp: 3000 }));   // a drip into the bucket
    } };
    SND.EXTRA.tune.attic = (LN, LI) => ({ inst: 'glock', notes: [[LN.C5, 0], [LN.E5, 0.15], [LN.G5, 0.3], [LN.C6, 0.45], [LN.B5, 0.75], [LN.G5, 0.9], [LN.A5, 1.05], [LN.F5, 1.2], [LN.E5, 1.5], [LN.D5, 1.65], [LN.E5, 1.8], [LN.C5, 2.1]],
      chords: [[0, [LN.C4, LN.E4]], [0.75, [LN.G3, LN.D4]], [1.5, [LN.F3, LN.A3]], [2.1, [LN.C4, LN.E4, LN.G4]]],
      extra: (v) => { for (let i = 0; i < 7; i++) v.tone({ at: 2.3 + i * 0.05, f: 900 - i * 40, to: 500, dur: 0.03, vol: 0.025, type: 'triangle', lp: 2400 }); } });   // and a little clatter of blocks
  }

  // ---- the world win: up in the attic, nine big painted blocks drop in one per hole and stand in a row on the floor
  // boards. The red one tips, the whole row topples in a wave and lies flat with every score on top; and with that
  // the rain stops, the sun comes out in the round window and a rainbow fills it ----
  function win() {
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), cl = (x) => Math.min(1, Math.max(0, x));
    const B0 = 1.0, GAP = 0.34, STAND = B0 + 9 * GAP + 0.45, FG = 0.17, DONE = STAND + 9 * FG + 0.35, SUN = DONE + 0.2, END = SUN + 3.8;
    return {
      END, FAN: DONE,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['s' + i, B0 + i * GAP + 0.26, () => { window.SND.hit('knock', 220); window.SND.buzz('light'); }]),
        ...Array.from({ length: 9 }, (_, i) => ['f' + i, STAND + i * FG + 0.12, () => { window.SND.hit('knock', 420 + i * 30); window.SND.buzz(i === 8 ? 'medium' : 'light'); }]),
        ['sun', SUN, () => { window.SND.hit('clink', 600); }],
      ],
      draw(ctx, Wd, H, t, st) {
        const s = Math.min(Wd / 360, 1.5), cx = Wd / 2, fy = H * 0.72, sun = ease((t - SUN) / 1.2);
        // the sloping roof: two big rafters meeting over the middle, the slate-blue wall between
        const peak = H * 0.06, foot = H * 0.5;
        ctx.beginPath(); ctx.moveTo(-10, foot); ctx.lineTo(cx, peak); ctx.lineTo(Wd + 10, foot); ctx.lineTo(Wd + 10, -10); ctx.lineTo(-10, -10); ctx.closePath(); ctx.fillStyle = '#5e7596'; ctx.fill();
        for (const sd of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(cx, peak); ctx.lineTo(cx + sd * (Wd / 2 + 10), foot); ctx.lineWidth = 16 * s + 5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 16 * s; ctx.strokeStyle = C.wood; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + sd * 8 * s, peak + 3 * s); ctx.lineTo(cx + sd * (Wd / 2 + 10), foot + 3 * s - 6 * s); ctx.lineWidth = 3 * s; ctx.strokeStyle = C.wood2; ctx.stroke();
        }
        // the round window under the peak: grey rain, then the sun and a rainbow
        const wr = Math.min(Wd * 0.17, 64 * s), wx = cx, wy = H * 0.3;
        circ(ctx, wx, wy, wr + 8 * s); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, 2.5);
        circ(ctx, wx, wy, wr); ctx.fillStyle = sun > 0 ? mix('#9fb3cf', '#a6d4f2', sun) : '#9fb3cf'; ctx.fill(); ink(ctx, 2);
        ctx.save(); circ(ctx, wx, wy, wr); ctx.clip();
        if (sun > 0) {
          const RB = ['#e0584c', '#f29a78', '#f0c24e', '#7cbf6a', '#78a7dc', '#9b7bb0'];
          RB.forEach((c, k) => { ctx.beginPath(); ctx.arc(wx, wy + wr * 0.9, wr * (1.05 - k * 0.11), PI, PI + PI * sun); ctx.lineWidth = wr * 0.1; ctx.strokeStyle = c; ctx.stroke(); });
          circ(ctx, wx + wr * 0.45, wy - wr * 0.4 + (1 - sun) * wr, wr * 0.22); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, 2);
        }
        if (sun < 1) for (let k = 0; k < 14; k++) {   // the rain, easing off as the sun comes out
          const rx = wx - wr + ((k * 41) % (2 * wr)), ry = wy - wr + ((t * (90 + (k % 3) * 30) * s + k * 37) % (2 * wr + 20)) - 10;
          ctx.globalAlpha = 1 - sun; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 9 * s); ctx.lineWidth = 2; ctx.strokeStyle = '#e8f0fa'; ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(wx, wy - wr); ctx.lineTo(wx, wy + wr); ctx.moveTo(wx - wr, wy); ctx.lineTo(wx + wr, wy); ctx.lineWidth = 5 * s + 2.5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 5 * s; ctx.strokeStyle = C.wood2; ctx.stroke();
        // the floorboards, and the old teal rug the blocks stand on
        ctx.fillStyle = '#e3b77e'; ctx.fillRect(0, foot, Wd, H - foot);
        for (let y = foot, j = 0; y < H; y += 26 * s, j++) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Wd, y); for (let x = ((j * 61) % 140) * s; x < Wd; x += 140 * s) { ctx.moveTo(x, y); ctx.lineTo(x, y + 26 * s); }
          ctx.lineWidth = 1.6; ctx.strokeStyle = '#d3a46b'; ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(0, foot); ctx.lineTo(Wd, foot); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.save(); ctx.translate(cx, fy + 10 * s); ctx.scale(1, 0.3);
        for (const [r, c] of [[1, C.teal], [0.86, '#a9d3cb'], [0.62, C.cream], [0.48, '#a9d3cb']]) { circ(ctx, 0, 0, Math.min(Wd * 0.48, 175 * s) * r); ctx.fillStyle = c; ctx.fill(); }
        circ(ctx, 0, 0, Math.min(Wd * 0.48, 175 * s)); ctx.lineWidth = 2.5 / 0.3; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.restore();
        // a trunk to each side: on the sun, its lid hops and a duckling peeks out (left), a ball (right)
        for (const sd of [-1, 1]) {
          const tw = Math.min(Wd * 0.22, 80 * s), th = tw * 0.62, tx = cx + sd * (Wd * 0.5 - tw * 0.64) - tw / 2, ty = foot + (fy - foot) * 0.25;
          const hop = Math.max(0, Math.sin(cl((t - SUN - 0.2 - (sd > 0 ? 0.25 : 0)) / 0.7) * PI)) * 12 * s;
          if (hop > 0) { ctx.save(); ctx.translate(tx + tw / 2, ty - hop * 0.6); ctx.scale(s * 1.6, s * 1.6); if (sd < 0) { circ(ctx, 0, 0, 6); ctx.fillStyle = C.mustard2; ctx.fill(); ink(ctx, 1.6); circ(ctx, -2, -1, 1); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(8.5, 1); ctx.lineTo(4, 2.5); ctx.closePath(); ctx.fillStyle = '#f2903d'; ctx.fill(); ink(ctx, 1.2); } else { circ(ctx, 0, 0, 6); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, 1.6); circ(ctx, -2, -2, 1.8); ctx.fillStyle = C.cream; ctx.fill(); } ctx.restore(); }
          ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 5); ctx.fillStyle = sd < 0 ? C.teal : C.navy; ctx.fill(); ink(ctx, 2.5);
          ctx.beginPath(); ctx.roundRect(tx - 3, ty - 6 * s - hop, tw + 6, 11 * s, 4); ctx.fillStyle = sd < 0 ? '#3d8a80' : '#3d4a6e'; ctx.fill(); ink(ctx, 2.5);
          for (const f of [0.28, 0.72]) { ctx.beginPath(); ctx.rect(tx + tw * f - 3 * s, ty, 6 * s, th); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, 1.6); }
          ctx.beginPath(); ctx.roundRect(tx + tw / 2 - 5 * s, ty + th * 0.2, 10 * s, 8 * s, 2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, 1.6);
        }
        // toys on the floor in front: a spinning top (it spins faster once the sun is out), a red ball, a stack of blocks
        const gy = H * 0.9;
        { const tx = Wd * 0.2, sc = s * 1.3, wob = Math.sin(t * (6 + sun * 10)) * 0.08;
          ctx.save(); ctx.translate(tx, gy); ctx.rotate(wob); ctx.scale(sc, sc);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, -18); ctx.quadraticCurveTo(0, -30, 20, -18); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, 2 / sc);
          ctx.beginPath(); ctx.moveTo(-14, -12.5); ctx.quadraticCurveTo(0, -20, 14, -12.5); ctx.lineWidth = 4; ctx.strokeStyle = C.mustard; ctx.stroke();
          ctx.beginPath(); ctx.roundRect(-3, -34, 6, 9, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, 2 / sc);
          ctx.restore(); }
        { const r0 = 12 * s, bx = Wd * 0.38 + ease((t - SUN) / 1.6) * Wd * 0.2; circ(ctx, bx, gy - r0, r0); ctx.fillStyle = C.sky; ctx.fill(); ink(ctx, 2.2); circ(ctx, bx - r0 * 0.35, gy - r0 * 1.35, r0 * 0.3); ctx.fillStyle = C.cream; ctx.fill(); }
        { const sx = Wd * 0.78, q = 16 * s;
          for (const [dx, dy, c] of [[-q, 0, C.teal], [0, 0, C.mustard], [-q / 2, -q, C.leaf]]) { ctx.beginPath(); ctx.roundRect(sx + dx - q / 2, gy - q + dy, q, q, 2); ctx.fillStyle = c; ctx.fill(); ink(ctx, 2); ctx.save(); ctx.translate(sx + dx, gy - q / 2 + dy); motif(ctx, Math.round(dx), q * 0.36, 'rgba(255,246,228,.9)'); ctx.restore(); } }
        st.sign(cx, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // the nine big blocks: each drops in and stands on end; then the red one tips and down they all go, in a wave
        const gap = Math.min(Wd * 0.095, 36 * s), bw = gap * 0.55, bh = gap * 1.75, x0 = cx - (8 * gap + bh * 0.7) / 2;
        for (let i = 8; i >= 0; i--) {
          const p = (t - (B0 + i * GAP)) / 0.3; if (p <= 0) continue;
          const x = x0 + gap * i, fall = cl((t - (STAND + i * FG)) / (FG * 1.6)), a = ease(fall) * PI / 2, col = blkCol(i);
          const drop = p < 1 ? (1 - ease(p)) * H * 0.5 : 0, bounce = p >= 1 && p < 1.6 ? Math.sin((p - 1) / 0.6 * PI) * 5 * s : 0;
          ctx.save(); ctx.translate(x + bw / 2, fy - drop - bounce); ctx.rotate(a);
          ctx.beginPath(); ctx.roundRect(-bw, -bh, bw, bh, 3); ctx.fillStyle = dk[col] || col; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.roundRect(-bw + 2.5, -bh + 2.5, bw - 5, bh - 5, 2); ctx.fillStyle = col; ctx.fill();
          ctx.save(); ctx.translate(-bw / 2, -bh / 2); ctx.rotate(-a); motif(ctx, i, bw * 0.5, i === 0 ? C.gold : 'rgba(255,246,228,.9)'); ctx.restore();
          ctx.restore();
          if (fall >= 1) { const ang = a, tx = x + bw / 2 + Math.sin(ang) * bh * 0.55, ty = fy - Math.cos(ang) * bh * 0.55 - bw * 0.9; st.token(tx, ty - bw * 1.2 - 8 * s, i, Math.min(gap * 0.42, 15 * s)); }
        }
      },
    };
  }
  // (two colours mixed, for the window sky as the sun comes out)
  function mix(a, b, k) {
    const p = (c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }

  W.attic = {
    id: 'attic', order: 22, name: 'Rainy Day Attic', mapName: 'Rainy Day Attic', tag: 'toppling blocks and spinning tops', caddie: 'blueberry', caddieLook: 'scarf', sign: 'attic',
    hello: 'Welcome up to the attic! It\'s raining outside, so it\'s a day for toys. Blueberry will hold the flag.',
    ace: 'A hole in one! Down they all go!', finish: 'Finish Rainy Day Attic', sinkVoice: 'clink', rail: 'wood',
    dropLines: ['Oops! Here it is again.'],
    confetti: ['star', 'dot', 'star', 'dot'],
    header: 'img/attic/attic-header.svg',
    wall: { color: '#6f86a8', deep: '#5e7596', img: 'img/attic/attic-wall.svg' },
    sounds: { blocks: 'knock', topple: 'knock', clack: 'knock', hatbox: 'thup', top: 'clink', tower: 'knock', chest: 'knock', break: 'knock' },
    boardSound: 'knock', amb: 'attic',
    win,
    holes: [
      // 1. a run of blocks stands across the attic: knock the red one, and down they all go
      { name: 'The Red Block', par: 2, tee: [190, 532], cup: [206, 136], cadAt: [334, 146],
        tip: 'Knock the red block and the whole row topples! Then roll on over them.',
        course: room(64, 64, 296, 576, 46, 30),
        topples: [run([[78, 392], [128, 350], [182, 366], [236, 320], [288, 300]])],
        decor: { puddle: [[110, 486]] } },

      // 2. the cup is in a side room, round the corner: brush the spinning top's lower side and it flings you in
      { name: 'Spinning Top', par: 2, tee: [236, 540], cup: [100, 176], cadAt: [26, 176],
        tip: 'The top is spinning! Roll into its lower side and it flings the ball along, over the shelf and into the nook.',
        course: [[64, 152], [256, 152], [296, 192], [296, 576], [150, 576], [150, 200], [64, 200]],
        blocks: [trunk(150, 200, 214, 216)],
        bumpers: [top(256, 194, 22, 7, 0)],
        decor: { shelf: [[150, 200, 214, 216]] } },

      // 3. the floorboards are up: knock the red block and the last one tips the plank down across the gap
      { name: 'Plank Bridge', par: 2, tee: [180, 540], cup: [116, 150], cadAt: [26, 150],
        tip: 'Knock the red block! The last block tips the plank over the gap, and that\'s your bridge.',
        course: [[64, 150], [150, 64], [296, 64], [296, 576], [64, 576]],
        drops: [rect(64, 252, 296, 292)],
        gates: [plank(150, 298, 230, 298)],
        bridges: [plankBridge(150, 248, 80, 48, 0, { fall: 0.2 })],
        topples: [run([[250, 470], [250, 340], [226, 306]], { opens: [0], v: 420 })],
        decor: {} },

      // 4. the cup sits on top of a rumple in the quilt: too soft rolls back down, too hard rolls off the far side;
      // a little rumple on the way in nudges a straight putt aside
      { name: 'Rumpled Quilt', par: 2, tee: [180, 540], cup: [180, 228], cadAt: [334, 246],
        tip: 'Two rumples in the quilt! The little one nudges you aside, and the cup sits just over the top of the big one. Too hard rolls off into the gap!',
        course: room(84, 64, 276, 576, 40, 30),
        drops: [[[124, 64], [236, 64], [276, 104], [276, 120], [84, 120], [84, 104]]],
        wells: [hump(180, 236, 96, 560), hump(206, 416, 58, 420)],
        decor: { quilt: [[84, 120, 276, 480]] } },

      // 5. Cheese's old hamster tubes: three mouths, and only one tube comes out facing the cup
      { name: 'Hamster Tubes', par: 2, tee: [180, 540], cup: [150, 126], cadAt: [26, 132],
        tip: 'The floorboards are up behind the trunk! Follow each tube with your eye: only one comes out by the cup.',
        course: room(64, 64, 296, 576, 36, 36),
        blocks: [trunk(64, 300, 296, 324)],
        drops: [rect(64, 150, 296, 300)],
        bumpers: [hatbox(244, 384, 18, 1)],
        tunnels: [tube(100, 342, 100, 226, 1.57, [[100, 342], [74, 300], [100, 226]]),
          tube(180, 342, 112, 452, 2.2, [[180, 342], [150, 400], [112, 452]]),
          tube(262, 342, 268, 106, 3.08, [[262, 342], [286, 300], [286, 160], [268, 106]])],
        decor: {} },

      // 6. a relay: a wall of blocks stands right across the attic, its red block tucked in the corner. Knock the other
      // run's red block instead: that run races up the side and sets the wall toppling, just ahead of the ball
      { name: 'Relay', par: 2, tee: [210, 540], cup: [170, 150], cadAt: [26, 160],
        tip: 'The wall\'s red block is tucked in the corner. Knock the other run\'s red block, and race the wave up to the wall!',
        course: [[64, 118], [118, 64], [296, 64], [296, 360], [254, 360], [254, 440], [296, 440], [296, 576], [64, 576]],
        topples: [run([[92, 470], [80, 420], [80, 250]], { then: [1], v: 640 }), run([[80, 234], [290, 234]], { trig: false, v: 700 })],
        decor: { puddle: [[196, 470]], chimney: [254, 360, 296, 440] } },

      // 7. blast the block tower down onto the red blocks, or go round by the side door and knock them yourself
      { name: 'Block Tower', par: 3, tee: [180, 540], cup: [180, 130], cadAt: [334, 140],
        tip: 'A really hard putt knocks the tower onto the red blocks! Or go round by the side door and knock them yourself.',
        course: room(64, 64, 296, 576, 40, 40),
        blocks: [trunk(64, 330, 160, 352), trunk(200, 330, 250, 352)],
        bumpers: [tower(180, 341, { knocks: [0, 1], r: 17, brk: 520 })],
        topples: [run([[174, 304], [77, 304]]), run([[282, 304], [186, 304]], { keep: 0.3 })],
        decor: { puddle: [[114, 470]] } },

      // 8. the toy chest: the last block knocks its front down. A gentle putt follows the blocks right in
      { name: 'Toy Chest', par: 2, tee: [180, 540], cup: [180, 150], cadAt: [334, 160],
        tip: 'The last block knocks the toy chest open. Tip the red block round the corner, then bank past the hatbox into the chest!',
        course: room(64, 64, 296, 576, 0, 46),
        blocks: [trunk(118, 96, 132, 196), trunk(228, 96, 242, 196), trunk(118, 84, 242, 98)],
        gates: [front(132, 196, 228, 196)],
        topples: [run([[226, 452], [100, 452], [84, 430], [84, 250], [150, 212]], { opens: [0], v: 520 })],
        bumpers: [hatbox(262, 318, 18, 2)],
        decor: { chest: [[118, 84, 242, 196]] } },

      // 9. the grand topple: one red block sets off the lot. Its run tips the plank over the gap and hands on to the
      // second run, which knocks the toy chest open on the far side
      { name: 'Grand Topple', par: 3, tee: [226, 548], cup: [180, 140], cadAt: [334, 150],
        tip: 'One red block sets off the lot! The plank falls over the gap, then the toy chest pops open.',
        course: room(64, 64, 296, 576, 0, 40),
        drops: [rect(64, 228, 296, 262)],
        blocks: [trunk(118, 96, 132, 196), trunk(228, 96, 242, 196), trunk(118, 84, 242, 98)],
        gates: [plank(150, 268, 230, 268), front(132, 196, 228, 196)],
        bridges: [plankBridge(150, 224, 80, 42, 0, { fall: 0.12 })],
        topples: [run([[96, 488], [272, 488], [272, 290], [234, 276]], { opens: [0], then: [1], v: 760 }),
          run([[276, 220], [276, 204], [236, 200]], { opens: [1], trig: false, v: 420 })],
        decor: { chest: [[118, 84, 242, 196]] } },
    ],
  };
})();
