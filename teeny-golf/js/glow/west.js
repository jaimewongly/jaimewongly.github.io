// Teeny Golf glow-up for Tumbleweed Town: its setting, fences, mud and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the dusty main street. Round it, on warm desert sand with soft ripples and little sagebrush tufts, where
// the course leaves room: saguaro cacti in flower, water barrels, square hay bales, a leaning wagon wheel, a water
// trough, a lantern on a post, a boot-shop sign, and pairs of cowboy boots (every pair its own colours: the boot shop is
// the world's flair). Now and then a tumbleweed bounces down the street beside the course. The wall bars are ranch
// fences; the round corral is one curved fence with its posts; the big block in One Way Round is the boot shop's roof.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2, PI = Math.PI;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const C = { sand: '#ebb582', sand2: '#dca06c', sand3: '#f3c899', wood: '#b77a4a', wood2: '#d29a66', wood3: '#93603a', iron: '#8f98a3', green: '#7cbf6a', green2: '#5fa252',
    green3: '#a3d48f', pink: '#f4a6bd', straw: '#f0c860', straw2: '#d9a845', cream: '#fff8e8', gold: '#f5c84c', red: '#e8694f', sage: '#a9b98a', sage2: '#8fa171', mud: '#c69a70', mud2: '#b98c63', mud3: '#d9b48c', water: '#8fc8ee' };
  const BOOTS = [['#5fb3a6', '#86cdbf', '#c98a5a'], ['#e8694f', '#f39a84', '#a8683f'], ['#fff3dc', '#f6d9a8', '#b77a4a'], ['#5a4a52', '#7d6b74', '#c98a5a'],
    ['#f4a6bd', '#f9c8d6', '#c98a5a'], ['#e8b04a', '#f5cf7a', '#93603a'], ['#7fa6e0', '#a9c4ee', '#b77a4a'], ['#9b6b4a', '#c08e66', '#5a4a52'], ['#8fcf8a', '#b5e0ae', '#a8683f']];
  const PATH = { shaft: 'M6 6H26Q28 6 28 9L29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51V9Q2 6 6 6Z', foot: 'M2 33Q16 31 29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51Z',
    heel: 'M2 47H12V54H4Q2 54 2 51Z', band: 'M3 6H27Q28 6 28 9V11H2V9Q2 6 3 6Z', curl: 'M15 15Q9 19 15 23Q21 27 15 30' };
  const PP = {}; const pp = (k) => PP[k] || (PP[k] = new Path2D(PATH[k]));
  function boot(ctx, x, y, s, k, lw) {   // one boot, its heel's foot at x, y (art box 40 x 56)
    const c = BOOTS[k % BOOTS.length];
    ctx.save(); ctx.translate(x - 8 * s, y - 54 * s); ctx.scale(s, s); ctx.lineWidth = lw / s; ctx.strokeStyle = OUT;
    ctx.fillStyle = c[0]; ctx.fill(pp('shaft')); ctx.stroke(pp('shaft'));
    ctx.fillStyle = c[2]; ctx.fill(pp('foot')); ctx.stroke(pp('foot'));
    ctx.fillStyle = C.wood3; ctx.fill(pp('heel')); ctx.stroke(pp('heel'));
    ctx.fillStyle = c[1]; ctx.fill(pp('band'));
    ctx.lineWidth = 1.4; ctx.strokeStyle = k % 9 === 2 ? '#c98a5a' : '#fff1d6'; ctx.stroke(pp('curl'));
    ctx.restore();
  }
  // one of the artist's pieces, fitted into a box, or false
  function fit(ctx, T, api, k, x, y, w, h) {
    const p = api.SP[T.id] && api.SP[T.id][k]; if (!p) return false;
    const s = Math.min(w / p.w, h / p.h), dw = p.w * s, dh = p.h * s;
    ctx.drawImage(p.im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return true;
  }
  // the setting: the ground (clipped to the board), then the pieces, each only in free space round the course
  let curH = null;   // the hole being drawn (the block hook reads its decor)
  function setting(ctx, h, px, T, api, o) {
    curH = h;
    const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]].concat(((h.decor && h.decor.props) || []).map((p) => [p.x, p.y, 34]));
    const L = api.layout(h, keep), r = L.rnd;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
    o.ground(ctx, h, lw, r, L);
    if (o.band) o.band(ctx, h, px);
    ctx.restore();
    rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    const draw = (f) => (typeof f === 'string' ? (c, x, y, w, hh) => fit(c, T, api, f, x, y, w, hh) : (c, x, y, w, hh) => f(c, x, y, lw, r, w, hh));
    const put = (w, hh, f) => { const d = draw(f); return L.place(w, hh, (x, y) => d(ctx, x, y, w, hh), 16); };
    const big = o.pieces.slice();
    for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
    for (const [w, hh, f] of o.first || []) put(w, hh, f);   // the big set pieces get first pick of the space
    for (const [w, hh, f] of big) put(w, hh, f);
    for (const [w, hh, f, n] of o.extra || []) for (let i = 0; i < n; i++) put(w, hh, f);
    if (o.scatter) for (let i = 0; i < (o.nScatter || 30); i++) { const x = 10 + r() * 340, y = 10 + r() * 580; if (L.free(x, y, 14) && !L.taken.some((q) => x > q[0] - 3 && x < q[2] + 3 && y > q[1] - 3 && y < q[3] + 3)) o.scatter(ctx, x, y, lw, r); }
    ctx.restore();
  }

  // ---- the pieces, upright, each in its box (x, y top left; w x h) ----
  function saguaro(ctx, x, y, lw, r) {   // 30 x 46: a saguaro in flower
    const cx = x + 15, by = y + 44;
    const arm = (sx, top) => { ctx.beginPath(); ctx.moveTo(cx + sx * 4, by - 18); ctx.lineTo(cx + sx * 10, by - 18); ctx.quadraticCurveTo(cx + sx * 13, by - 18, cx + sx * 13, by - 21); ctx.lineTo(cx + sx * 13, top); ctx.lineWidth = 7 + lw * 1.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = C.green; ctx.stroke(); };
    arm(-1, by - 32); arm(1, by - 27);
    rr(ctx, cx - 6, y + 4, 12, 40, 6); ctx.fillStyle = C.green; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(cx - 1.5, y + 10); ctx.lineTo(cx - 1.5, by - 4); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = C.green2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 2.5, y + 12); ctx.lineTo(cx + 2.5, by - 6); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.green3; ctx.stroke();
    for (const [fx, fy] of [[cx, y + 4], [cx + 13, by - 27]]) { for (let k = 0; k < 4; k++) disc(ctx, fx + Math.cos(k * 1.57 + 0.78) * 2.6, fy - 1 + Math.sin(k * 1.57 + 0.78) * 2.2, 2.2, C.pink, lw * 0.5); disc(ctx, fx, fy - 1, 1.3, C.gold, 0); }
    oval(ctx, cx, by + 0.5, 11, 2.2, 'rgba(122,78,50,.12)', 0);
  }
  function barrel(ctx, x, y, lw) {   // 28 x 34: a water barrel, front on
    oval(ctx, x + 14, y + 32, 12, 2.4, 'rgba(122,78,50,.12)', 0);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.quadraticCurveTo(x, y + 18, x + 4, y + 31); ctx.lineTo(x + 24, y + 31); ctx.quadraticCurveTo(x + 28, y + 18, x + 24, y + 6); ctx.closePath(); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    for (const yy of [y + 11, y + 25]) { ctx.beginPath(); ctx.moveTo(x + 2.4, yy); ctx.lineTo(x + 25.6, yy); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = C.iron; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x + 10, y + 7); ctx.lineTo(x + 9, y + 30); ctx.moveTo(x + 18, y + 7); ctx.lineTo(x + 19, y + 30); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.wood3; ctx.stroke();
    oval(ctx, x + 14, y + 6, 10, 3.2, C.water, lw);
  }
  function hay(ctx, x, y, lw) {   // 40 x 30: a square hay bale with its twine
    oval(ctx, x + 20, y + 28, 18, 2.4, 'rgba(122,78,50,.12)', 0);
    rr(ctx, x + 2, y + 6, 36, 22, 4); ctx.fillStyle = C.straw; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 2, y + 6, 36, 6, 3); ctx.fillStyle = '#fbe39a'; ctx.fill(); ink(ctx, lw * 0.6);
    ctx.beginPath(); for (const xx of [x + 13, x + 27]) { ctx.moveTo(xx, y + 6); ctx.lineTo(xx, y + 28); } ctx.lineWidth = lw * 1.1; ctx.strokeStyle = C.wood3; ctx.stroke();
    ctx.beginPath(); for (const [a, b] of [[6, 18], [19, 22], [31, 16], [8, 24]]) { ctx.moveTo(x + a, y + b); ctx.lineTo(x + a + 4, y + b + 1); } ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.straw2; ctx.stroke();
  }
  function wheel(ctx, x, y, lw) {   // 36 x 38: a wagon wheel leaning on its edge
    const cx = x + 18, cy = y + 19;
    oval(ctx, cx, y + 36, 14, 2.2, 'rgba(122,78,50,.12)', 0);
    ctx.beginPath(); ctx.arc(cx, cy, 15.5, 0, TAU); ctx.lineWidth = 5 + lw * 1.6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = C.wood; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 15.5, 0, TAU); ctx.lineWidth = 1.6; ctx.strokeStyle = C.iron; ctx.stroke();
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * PI; ctx.moveTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13); ctx.lineTo(cx - Math.cos(a) * 13, cy - Math.sin(a) * 13); } ctx.lineWidth = 2.6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.wood2; ctx.stroke();
    disc(ctx, cx, cy, 4, C.wood3, lw);
  }
  function trough(ctx, x, y, lw) {   // 46 x 26: a water trough on two legs
    oval(ctx, x + 23, y + 24, 21, 2.2, 'rgba(122,78,50,.12)', 0);
    for (const lx of [x + 8, x + 34]) { rr(ctx, lx, y + 14, 4, 10, 1); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.8); }
    ctx.beginPath(); ctx.moveTo(x + 2, y + 6); ctx.lineTo(x + 44, y + 6); ctx.lineTo(x + 40, y + 17); ctx.lineTo(x + 6, y + 17); ctx.closePath(); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 4, y + 5, 38, 4, 2); ctx.fillStyle = C.water; ctx.fill(); ink(ctx, lw * 0.7);
    ctx.beginPath(); ctx.moveTo(x + 14, y + 11); ctx.lineTo(x + 32, y + 11); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.wood3; ctx.stroke();
  }
  function lantern(ctx, x, y, lw) {   // 22 x 40: a lantern hung on a little post
    rr(ctx, x + 2, y + 2, 4, 37, 1.5); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 5); ctx.lineTo(x + 15, y + 5); ctx.lineTo(x + 15, y + 9); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
    rr(ctx, x + 10, y + 10, 10, 13, 3); ctx.fillStyle = '#ffe19a'; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 9, y + 8, 12, 3, 1.5); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw * 0.7);
    rr(ctx, x + 9, y + 22, 12, 3, 1.5); ctx.fillStyle = C.iron; ctx.fill(); ink(ctx, lw * 0.7);
    disc(ctx, x + 15, y + 17, 2, C.red, 0);
  }
  function bootSign(ctx, x, y, lw) {   // 34 x 46: the boot shop's sign on a post
    rr(ctx, x + 15, y + 22, 4, 23, 1.5); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 2, y + 2, 30, 22, 4); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    boot(ctx, x + 13, y + 21.5, 0.34, 0, lw);
  }
  function bigBoot(ctx, x, y, lw, r) {   // 50 x 66: one big boot on a little crate plinth, the town's boot-shop sign
    rr(ctx, x + 4, y + 54, 42, 11, 3); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    boot(ctx, x + 12, y + 55, 1.05, Math.floor(r() * 9), lw * 1.1);
  }
  function shopFront(ctx, x, y, lw, r) {   // 60 x 52: a little false-front shop (side view), its door and window
    const c = ['#5fb3a6', '#e8694f', '#f2c27c', '#7fa6e0'][Math.floor(r() * 4)];
    ctx.beginPath(); ctx.moveTo(x + 4, y + 50); ctx.lineTo(x + 4, y + 12); ctx.lineTo(x + 14, y + 12); ctx.lineTo(x + 14, y + 4); ctx.quadraticCurveTo(x + 30, y - 2, x + 46, y + 4); ctx.lineTo(x + 46, y + 12); ctx.lineTo(x + 56, y + 12); ctx.lineTo(x + 56, y + 50); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 16, y + 9, 28, 9, 3); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw * 0.7);
    rr(ctx, x + 10, y + 24, 14, 12, 2); ctx.fillStyle = C.water; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 32, y + 26, 16, 24, 2); ctx.fillStyle = '#7a5a48'; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 2, y + 50); ctx.lineTo(x + 58, y + 50); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = OUT; ctx.stroke();
  }
  function bootPair(ctx, x, y, lw, r) {   // 34 x 32: a pair of cowboy boots standing together
    const k = Math.floor(r() * 9);
    oval(ctx, x + 17, y + 31, 15, 2.2, 'rgba(122,78,50,.12)', 0);
    boot(ctx, x + 4, y + 30, 0.5, k, lw);
    boot(ctx, x + 14, y + 31, 0.5, k, lw);
  }
  function hat(ctx, x, y, lw, r) {   // 36 x 22: a cowboy hat on the ground
    const c = ['#c98a4b', '#5a4a52', '#fff3dc'][Math.floor(r() * 3)];
    oval(ctx, x + 18, y + 17, 17, 4.5, c, lw);
    ctx.beginPath(); ctx.moveTo(x + 9, y + 16); ctx.quadraticCurveTo(x + 8, y + 3, x + 13, y + 1); ctx.quadraticCurveTo(x + 18, y + 4, x + 23, y + 1); ctx.quadraticCurveTo(x + 28, y + 3, x + 27, y + 16); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 9.2, y + 12); ctx.quadraticCurveTo(x + 18, y + 10, x + 26.8, y + 12); ctx.lineTo(x + 26.9, y + 15); ctx.quadraticCurveTo(x + 18, y + 13, x + 9.1, y + 15); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  }
  function crate(ctx, x, y, lw) {   // 28 x 28
    rr(ctx, x + 2, y + 4, 24, 22, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + 24, y + 24); ctx.moveTo(x + 2, y + 15); ctx.lineTo(x + 26, y + 15); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = C.wood3; ctx.stroke();
  }
  function rocks(ctx, x, y, lw) {   // 30 x 18
    oval(ctx, x + 10, y + 11, 9, 6, '#d6b48c', lw); oval(ctx, x + 21, y + 13, 7, 4.6, '#c9a57c', lw); oval(ctx, x + 8, y + 9, 3, 1.6, '#ead0ad', 0);
  }
  function sage(ctx, x, y, lw) {   // 30 x 20: a clump of sagebrush
    for (const [dx, dy, rx] of [[9, 12, 7], [20, 11, 8], [15, 7, 7]]) oval(ctx, x + dx, y + dy, rx, rx * 0.75, C.sage, lw);
    ctx.beginPath(); ctx.moveTo(x + 12, y + 8); ctx.lineTo(x + 14, y + 12); ctx.moveTo(x + 19, y + 9); ctx.lineTo(x + 21, y + 13); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = C.sage2; ctx.stroke();
  }
  function horseshoe(ctx, x, y, lw) {   // 18 x 18
    ctx.beginPath(); ctx.arc(x + 9, y + 9, 6, PI * 0.75, PI * 2.25); ctx.lineWidth = 4 + lw * 1.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#b9c0c9'; ctx.stroke();
  }
  function tuft(ctx, x, y, lw, r) { if (r() < 0.5) { ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x - 1, y - 3); ctx.moveTo(x, y + 2); ctx.lineTo(x + 1, y - 4); ctx.moveTo(x + 3, y + 2); ctx.lineTo(x + 4, y - 2); ctx.lineWidth = 1.4; ctx.strokeStyle = r() < 0.5 ? C.sage2 : '#c9a06a'; ctx.stroke(); } else disc(ctx, x, y, 1.2 + r(), C.sand2, 0); }

  // a sandy blob (mud wallows): a wobbly round outline filling the box
  function blob(ctx, x, y, w, h, seed) {   // a smooth wobbly oval filling the box (curves through the midpoints)
    const P = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, k = 0.92 + 0.08 * Math.sin(i * 2.3 + seed); P.push([x + w / 2 + Math.cos(a) * (w / 2) * k, y + h / 2 + Math.sin(a) * (h / 2) * k]); }
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const p = P[i % 12], q = P[(i + 1) % 12], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); }
    ctx.closePath();
  }

  // tumbleweeds bouncing down the sand beside the course, now and then (the world's flair)
  const strips = new WeakMap();
  function freeStrip(h, api) {
    let s = strips.get(h); if (s) return s;
    const L = api.layout(h, []); s = [];
    for (const x of [24, 336]) { let ok = 0; for (let y = 20; y < 580; y += 20) if (L.free(x, y, 10)) ok++; if (ok >= 26) s.push(x); }
    strips.set(h, s); return s;
  }

  KIT_ART.glow.west = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // warm desert sand round the street, with soft wind ripples (curved, never straight stripes)
        ground(c, hh, lw, r) {
          c.fillStyle = C.sand; c.fillRect(0, 0, 360, 600);
          c.lineWidth = 2; c.strokeStyle = C.sand2;
          for (let i = 0; i < 26; i++) { const x = r() * 360, y = r() * 600, L = 26 + r() * 40; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 6, x + L, y); c.stroke(); }
          c.strokeStyle = C.sand3; c.lineWidth = 1.6;
          for (let i = 0; i < 14; i++) { const x = r() * 360, y = r() * 600, L = 18 + r() * 24; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 4, x + L, y); c.stroke(); }
        },
        // the boardwalk round the street: a band of planks hugging the course (the course floor covers its inner half)
        band(c, hh, px) {
          const C0 = hh.course, n = C0.length; c.save(); c.lineJoin = 'round';
          const path = () => { c.beginPath(); C0.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
          path(); c.lineWidth = 92; c.strokeStyle = OUT; c.stroke();
          path(); c.lineWidth = 88; c.strokeStyle = '#d6a777'; c.stroke();
          // the planks: a seam across the walk every 15 units, two nail heads at its outer end (the floor hides the inner half)
          let cw = 0; for (let i = 0; i < n; i++) { const a = C0[i], b = C0[(i + 1) % n]; cw += (b[0] - a[0]) * (b[1] + a[1]); }
          const out = cw > 0 ? 1 : -1;   // which side of each edge is outside
          for (let i = 0; i < n; i++) {
            const a = C0[i], b = C0[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 20) continue;
            const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * out, ny = ux * out;
            for (let k = 10; k < L - 6; k += 15) {
              const x = a[0] + ux * k, y = a[1] + uy * k;
              c.beginPath(); c.moveTo(x + nx * 8, y + ny * 8); c.lineTo(x + nx * 43, y + ny * 43); c.lineWidth = 1.8; c.strokeStyle = '#a8784e'; c.stroke();
              c.fillStyle = '#8f6440'; for (const d of [14, 37]) { c.beginPath(); c.arc(x + nx * d + ux * 4, y + ny * d + uy * 4, 1.3, 0, TAU); c.fill(); }
            }
          }
          c.restore();
        },
        pieces: [[30, 46, saguaro], [30, 46, saguaro], [28, 34, barrel], [40, 30, hay], [36, 38, wheel], [46, 26, trough], [22, 40, lantern], [34, 46, bootSign],
          [34, 32, bootPair], [34, 32, bootPair], [34, 32, bootPair], [36, 22, hat], [28, 28, crate], [30, 18, rocks], [30, 20, sage], [18, 18, horseshoe]],
        extra: [[34, 32, bootPair, 1], [30, 20, sage, 2], [30, 46, saguaro, 1]],
        scatter: tuft, nScatter: 50,
      });
    },
    // the wall bars: ranch fences (two rails on posts) seen from above; the round corral is one curved run with its
    // posts; a big block is the boot shop's roof (shingles, a ridge, and the shop's boot sign)
    block(ctx, b, px, T, api) {
      const lw = px(2), q = api.bbox(b), w = q.x1 - q.x0, hh = q.y1 - q.y0;
      const box = (L) => ((curH && curH.decor && curH.decor[L]) || []).some((r) => Math.abs(r[0] - q.x0) < 1 && Math.abs(r[1] - q.y0) < 1 && Math.abs(r[2] - q.x1) < 1 && Math.abs(r[3] - q.y1) < 1);
      if (box('counters')) {   // the saloon's bar counter: a polished top with a lip, a brass foot rail, tumblers and a bottle
        ctx.beginPath(); ctx.moveTo(q.x1 + 4, q.y0 + 4); ctx.lineTo(q.x1 + 4, q.y1 - 4); ctx.lineWidth = px(3.4) + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = px(3.4); ctx.strokeStyle = C.gold; ctx.stroke();
        rr(ctx, q.x0, q.y0, w, hh, 4); ctx.fillStyle = '#93603a'; ctx.fill(); ink(ctx, lw);
        rr(ctx, q.x0 + 3, q.y0 + 3, w - 6, hh - 6, 3); ctx.fillStyle = '#b77a4a'; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = '#d29a66'; ctx.stroke();
        const mx = (q.x0 + q.x1) / 2;
        for (const f of [0.18, 0.7]) { const y = q.y0 + hh * f; rr(ctx, mx - 4, y - 4, 8, 8, 2); ctx.fillStyle = '#d8eefa'; ctx.fill(); ink(ctx, lw * 0.7); ctx.beginPath(); ctx.moveTo(mx - 2, y - 1); ctx.lineTo(mx + 2, y - 1); ctx.lineWidth = px(1.2); ctx.strokeStyle = C.cream; ctx.stroke(); }
        const by0 = q.y0 + hh * 0.44; rr(ctx, mx - 4, by0 - 9, 8, 18, 3); ctx.fillStyle = '#8fcf8a'; ctx.fill(); ink(ctx, lw * 0.7);
        return true;
      }
      if (box('shop')) {   // the boot shop from above: a plank roof with a ridge board, and its boot sign
        rr(ctx, q.x0, q.y0, w, hh, 4); ctx.fillStyle = '#c98a5a'; ctx.fill(); ink(ctx, lw);
        ctx.save(); rr(ctx, q.x0, q.y0, w, hh, 4); ctx.clip(); ctx.beginPath(); for (let x = q.x0 + 12; x < q.x1; x += 12) { ctx.moveTo(x, q.y0); ctx.lineTo(x, q.y1); } ctx.lineWidth = px(1.4); ctx.strokeStyle = '#a8683f'; ctx.stroke(); ctx.restore();
        const mx = (q.x0 + q.x1) / 2, sy = q.y0 + Math.min(hh / 2, 120);
        rr(ctx, mx - 34, sy - 28, 68, 56, 8); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
        rr(ctx, mx - 29, sy - 23, 58, 46, 5); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.gold; ctx.stroke();
        boot(ctx, mx - 8, sy + 19, 0.72, 4, lw);
        return true;
      }
      if (box('troughs')) {   // a water trough: a plank box full of water
        rr(ctx, q.x0, q.y0, w, hh, 4); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
        rr(ctx, q.x0 + 5, q.y0 + 5, w - 10, hh - 10, 3); ctx.fillStyle = C.water; ctx.fill(); ink(ctx, lw * 0.7);
        ctx.beginPath(); ctx.moveTo(q.x0 + 10, q.y0 + hh * 0.42); ctx.quadraticCurveTo(q.x0 + w * 0.3, q.y0 + hh * 0.3, q.x0 + w * 0.5, q.y0 + hh * 0.42); ctx.lineWidth = px(2); ctx.strokeStyle = '#d8eefa'; ctx.stroke();
        for (const x of [q.x0 + w * 0.33, q.x0 + w * 0.66]) { ctx.beginPath(); ctx.moveTo(x, q.y0 + 1); ctx.lineTo(x, q.y0 + 5); ctx.moveTo(x, q.y1 - 1); ctx.lineTo(x, q.y1 - 5); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke(); }
        return true;
      }
      if (box('saloon')) {   // one half of the saloon, its roof from above (shingles), with its lantern
        rr(ctx, q.x0, q.y0, w, hh, 4); ctx.fillStyle = '#c98a5a'; ctx.fill(); ink(ctx, lw);
        ctx.save(); rr(ctx, q.x0, q.y0, w, hh, 4); ctx.clip(); ctx.beginPath(); for (let y = q.y0 + 12; y < q.y1; y += 12) { ctx.moveTo(q.x0, y); ctx.lineTo(q.x1, y); } ctx.lineWidth = px(1.4); ctx.strokeStyle = '#a8683f'; ctx.stroke(); ctx.restore();
        const left = q.x0 < 180, ex = left ? q.x1 - 3 : q.x0 + 3;   // the eave along the doorway side
        ctx.beginPath(); ctx.moveTo(ex, q.y0 + 2); ctx.lineTo(ex, q.y1 - 2); ctx.lineWidth = 6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = C.wood2; ctx.stroke();
        const cx = (q.x0 + q.x1) / 2; rr(ctx, cx - 14, q.y0 + hh / 2 - 18, 28, 36, 6); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
        boot(ctx, cx - 5, q.y0 + hh / 2 + 14, 0.46, left ? 1 : 0, lw);
        return true;
      }
      if (b.length > 4) {   // the corral: a curved band (outer edge points first, then the inner ones back)
        ctx.beginPath(); b.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
        const n = b.length / 2;
        ctx.beginPath(); for (let i = 0; i < n; i++) { const o = b[i], ii = b[b.length - 1 - i], mx = o[0] * 0.5 + ii[0] * 0.5, my = o[1] * 0.5 + ii[1] * 0.5; i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); } ctx.lineWidth = px(1.4); ctx.strokeStyle = C.wood2; ctx.stroke();
        for (let i = 0; i < n; i += 3) { const o = b[i], ii = b[b.length - 1 - i]; const mx = o[0] * 0.5 + ii[0] * 0.5, my = o[1] * 0.5 + ii[1] * 0.5; rr(ctx, mx - 5, my - 5, 10, 10, 2.5); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.9); }
        return true;
      }
      if (w > 60 && hh > 60) {   // the boot shop: its roof from above
        rr(ctx, q.x0, q.y0, w, hh, 4); ctx.fillStyle = '#c9785a'; ctx.fill(); ink(ctx, lw);
        ctx.save(); rr(ctx, q.x0, q.y0, w, hh, 4); ctx.clip();
        for (let y = q.y0 + 12, row = 0; y < q.y1; y += 12, row++) { ctx.beginPath(); ctx.moveTo(q.x0, y); ctx.lineTo(q.x1, y); ctx.lineWidth = px(1.3); ctx.strokeStyle = '#a8603f'; ctx.stroke();
          ctx.beginPath(); for (let x = q.x0 + (row % 2 ? 8 : 16); x < q.x1; x += 16) { ctx.moveTo(x, y - 12); ctx.lineTo(x, y); } ctx.lineWidth = px(1); ctx.stroke(); }
        ctx.restore();
        const mx = (q.x0 + q.x1) / 2; ctx.beginPath(); ctx.moveTo(mx, q.y0 + 2); ctx.lineTo(mx, q.y1 - 2); ctx.lineWidth = 8 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#a8603f'; ctx.stroke();
        // the shop's sign across the roof: a cream board with a big cowboy boot
        const sy = (q.y0 + q.y1) / 2;
        rr(ctx, mx - 34, sy - 28, 68, 56, 8); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
        rr(ctx, mx - 29, sy - 23, 58, 46, 5); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.gold; ctx.stroke();
        boot(ctx, mx - 8, sy + 19, 0.72, 0, lw);
        return true;
      }
      // a ranch fence: a plank rail with its nail heads, and a square post at each end and along it
      const along = w >= hh, L = along ? w : hh;
      ctx.save(); ctx.translate(q.x0, q.y0); if (!along) { ctx.translate(w, 0); ctx.rotate(PI / 2); }
      const D = along ? hh : w;
      rr(ctx, 0, D * 0.18, L, D * 0.64, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
      ctx.beginPath(); ctx.moveTo(4, D * 0.5); ctx.lineTo(L - 4, D * 0.5); ctx.lineWidth = px(1.2); ctx.strokeStyle = C.wood3; ctx.stroke();
      const n = Math.max(1, Math.round(L / 44));
      for (let k = 0; k <= n; k++) { const x = Math.min(L - D / 2 - 1, Math.max(D / 2 + 1, (L * k) / n)); rr(ctx, x - D / 2, -1, D, D + 2, 3); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw); disc(ctx, x, D / 2, 1.6, '#efe2c4', 0); }
      ctx.restore();
      return true;
    },
    // a mud wallow: a dark wet puddle with a few bubbles
    slow(ctx, s, px) {
      if (!s.mud) return false;
      const puddle = (k, col) => {   // an irregular puddle: a wobbly loop round the patch (it still covers the patch)
        const cx = s.x + s.w / 2, cy = s.y + s.h / 2, n = 18; ctx.beginPath();
        for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, wob = 1 + 0.07 * Math.sin(a * 3 + s.x) + 0.05 * Math.sin(a * 5 + s.y);
          const x = cx + Math.cos(a) * (s.w / 2 + 6 - k) * 1.04 * wob, y = cy + Math.sin(a) * (s.h / 2 + 6 - k) * 1.04 * wob; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
      puddle(0, C.mud); puddle(8, C.mud2);
      ctx.lineWidth = px(1.6); ctx.strokeStyle = C.mud3;
      for (const [fx, fy] of [[0.42, 0.3], [0.58, 0.68]]) for (const k of [5, 10]) { ctx.beginPath(); ctx.ellipse(s.x + s.w * fx, s.y + s.h * fy, k * 1.4, k * 0.8, 0, 0, TAU); ctx.stroke(); }   // ripple rings
      for (const [fx, fy, rot] of [[0.74, 0.14, 0.4], [0.26, 0.88, -0.3]]) { ctx.save(); ctx.translate(s.x + s.w * fx, s.y + s.h * fy); ctx.rotate(rot); oval(ctx, 0, -3, 2.6, 4.2, C.mud3, 0); oval(ctx, 0, 4.4, 2, 2.2, C.mud3, 0); ctx.restore(); }
      return true;
    },
    // now and then a tumbleweed bounces down the sand beside the course
    live(ctx, S, px, reduced, T, api) {
      if (reduced) return;
      const sx = freeStrip(S.h, api); if (!sx.length) return;
      const per = 11, q = ((S.t + 3) % per) / 3.2; if (q > 1) return;
      const k = Math.floor((S.t + 3) / per), x = sx[k % sx.length] + Math.sin(q * 9) * 3, y = -20 + q * 640, hop = Math.abs(Math.sin(q * 12)) * 6;
      oval(ctx, x, y + 9, 9, 2.6, 'rgba(122,78,50,.14)', 0);   // its shadow stays on the ground as it hops
      ctx.save(); ctx.translate(x, y - hop); ctx.rotate(q * 14);
      if (T.look && T.look.tumble) T.look.tumble(ctx, 11, px); else disc(ctx, 0, 0, 11, '#e6c48e', px(1.8));
      ctx.restore();
    },
  };
})();
