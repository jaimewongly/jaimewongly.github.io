// Tumbleweed Town (world 19): Pepper's Western main street, in her cowboy hat. Nine holes, one idea each: saloon swing
// doors that only swing one way (once you're through, you can't roll back out), round hay bales that a really hard putt
// knocks out of the way, tumbleweeds blowing across, a round corral whose curved fence carries the ball round, a hole
// shaped like a cowboy boot with a spur at the heel, a dust devil that curls the ball round a corner, a one-way pocket
// behind the boot shop, a rodeo barrel race, and High Noon: blast through the saloon itself, or take the long way round.
// This world brings its own look (KIT_ART.addWorld), sounds and win, in this file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, arc } = window.TG_SHAPES;
  const PI = Math.PI;

  // ---- pieces ----
  // saloon swing doors across a gap from (ax, ay) to (bx, by); ang is the way they swing open (the ball's way through)
  const doors = (ax, ay, bx, by, ang) => ({ ax, ay, bx, by, ang, kind: 'saloon' });
  // a round hay bale: a firm knock bounces the ball back, a really hard putt (the red ring) knocks it out of the way
  const bale = (x, y, r = 21, o = {}) => ({ x, y, r, kind: 'bale', feel: 'soft', brk: o.brk || 640, keep: o.keep || 0.6 });
  const barrel = (x, y, r = 13) => ({ x, y, r, kind: 'barrel', feel: 'firm' });
  const cactus = (x, y, r = 14) => ({ x, y, r, kind: 'cactus', feel: 'soft' });
  // a rodeo barrel: a big painted barrel, bouncy (c: its colour)
  const rodeo = (x, y, c = 0) => ({ x, y, r: 19, kind: 'rodeo', feel: 'bouncy', c });
  // a tumbleweed rolling across the street and back
  const weed = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'tumbleweed', ax, ay: y, bx, by: y, r: o.r || 15, len: 0, period: o.period || 4.6, hold: o.hold != null ? o.hold : 0.08, phase: o.phase || 0, e: 0.3 });
  // a dust devil drifting from A to B and back, turning the ball round as it rolls through (dir 1: clockwise)
  const devil = (ax, ay, bx, by, o = {}) => ({ ax, ay, bx, by, r: o.r || 46, k: o.k || 300, dir: o.dir || 1, period: o.period || 6, hold: o.hold || 0.1, phase: o.phase || 0 });
  // a tumbleweed blowing from A to B and back on any slant
  const weedAt = (ax, ay, bx, by, o = {}) => ({ type: 'shuttle', kind: 'tumbleweed', ax, ay, bx, by, r: o.r || 15, len: 0, period: o.period || 4.6, hold: o.hold != null ? o.hold : 0.08, phase: o.phase || 0, e: 0.3 });
  // a water trough and the saloon's two halves: plain solid blocks; the hole's decor says how the glow-up draws them
  // (decor.troughs / decor.saloon: [x0, y0, x1, y1] boxes)
  const trough = rect, saloon = rect;
  // the fence bars: a run of ranch fence (the glow-up draws rails and posts)
  const fence = (x0, y0, x1, y1) => rect(x0, y0, x1, y1);
  // a mud wallow: much stickier than a sandy patch, so a ball that takes the long way round stops in it
  const mud = (x, y, w, h) => ({ x, y, w, h, mud: true, fric: 1500, drag: 7 });

  // ---- the look (all drawn here, flat fills and one brown outline) ----
  const OUT = '#7a4e32', TAU = PI * 2;
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const C = { straw: '#f0c860', straw2: '#d9a845', straw3: '#fbe39a', wood: '#b77a4a', wood2: '#d29a66', wood3: '#93603a', iron: '#8f98a3', iron2: '#b9c0c9',
    green: '#7cbf6a', green2: '#5fa252', pink: '#f4a6bd', sand: '#e3c08a', sand2: '#c99a5e', mud: '#a8784e', mud2: '#8f6440', mud3: '#c0946a', cream: '#fff8e8', gold: '#f5c84c', red: '#e8694f' };
  // the cowboy boot (side view, toe to the right, heel foot at 8, 54 of a 40 x 56 box), as in the art's header and sign
  const BOOT = {
    shaft: 'M6 6H26Q28 6 28 9L29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51V9Q2 6 6 6Z',
    foot: 'M2 33Q16 31 29 33Q31 37 36 39Q41 41 40 47Q40 51 35 51H12L8 54H4Q2 54 2 51Z', heel: 'M2 47H12V54H4Q2 54 2 51Z',
    band: 'M3 6H27Q28 6 28 9V11H2V9Q2 6 3 6Z', curl: 'M15 15Q9 19 15 23Q21 27 15 30', heart: 'M15 27.5C13.5 26 12 26.8 12.6 28.4L15 30.6L17.4 28.4C18 26.8 16.5 26 15 27.5Z',
  };
  const BP = {};   // their Path2Ds, made once
  const bp = (k) => BP[k] || (BP[k] = new Path2D(BOOT[k]));
  // nine boot colours: shaft, band, foot (Jaime's ~20 pairs: turquoise, red, cream, black and tan, pink...)
  const BOOTS = [['#5fb3a6', '#86cdbf', '#c98a5a'], ['#e8694f', '#f39a84', '#a8683f'], ['#fff3dc', '#f6d9a8', '#b77a4a'], ['#5a4a52', '#7d6b74', '#c98a5a'],
    ['#f4a6bd', '#f9c8d6', '#c98a5a'], ['#e8b04a', '#f5cf7a', '#93603a'], ['#7fa6e0', '#a9c4ee', '#b77a4a'], ['#9b6b4a', '#c08e66', '#5a4a52'], ['#8fcf8a', '#b5e0ae', '#a8683f']];
  // one boot, drawn with its heel's foot at (0, 0), s = units per art unit (the art box is 40 x 56)
  function drawBoot(ctx, x, y, s, k = 0, lw = 2) {
    const c = BOOTS[k % BOOTS.length];
    ctx.save(); ctx.translate(x - 8 * s, y - 54 * s); ctx.scale(s, s); ctx.lineWidth = lw / s; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = c[0]; ctx.fill(bp('shaft')); ctx.stroke(bp('shaft'));
    ctx.fillStyle = c[2]; ctx.fill(bp('foot')); ctx.stroke(bp('foot'));
    ctx.fillStyle = '#93603a'; ctx.fill(bp('heel')); ctx.stroke(bp('heel'));
    ctx.fillStyle = c[1]; ctx.fill(bp('band')); ctx.beginPath(); ctx.moveTo(2, 11); ctx.lineTo(28, 11); ctx.lineWidth = (lw * 0.6) / s; ctx.stroke();
    ctx.lineWidth = 1.3; ctx.strokeStyle = k === 2 ? '#c98a5a' : '#fff1d6'; ctx.stroke(bp('curl'));
    ctx.fillStyle = k === 1 ? '#fff1d6' : C.red; ctx.fill(bp('heart'));
    ctx.restore();
  }
  // a round hay bale from above: a golden coil, the twine round it; knocked away, it leaves a little scatter of straw
  function baleArt(ctx, c, r, px, st) {
    if (c.gone) {
      const k = Math.min(1, (st.t - (c.goneT || 0)) / 0.5);
      ctx.lineWidth = px(2.2); ctx.strokeStyle = C.straw2;
      for (let i = 0; i < 9; i++) { const a = (c.goneA || 0) + (i - 4) * 0.35, d = r * (0.3 + 0.9 * k) * (0.6 + ((i * 37) % 10) / 20); ctx.beginPath(); ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); ctx.lineTo(Math.cos(a) * d + Math.cos(a + 1.2) * 6, Math.sin(a) * d + Math.sin(a + 1.2) * 6); ctx.stroke(); }
      return;
    }
    circ(ctx, 0, 0, r); ctx.fillStyle = C.straw; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.36, d = r * 0.08 + (r * 0.8 * i) / 60; i ? ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d) : ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
    ctx.lineWidth = px(1.6); ctx.strokeStyle = C.straw2; ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.2, r * 0.62, PI * 1.05, PI * 1.5); ctx.strokeStyle = C.straw3; ctx.lineWidth = px(2.4); ctx.stroke();
    for (const a of [0.5, 2.6, 4.4]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); ctx.lineTo(Math.cos(a + 0.12) * (r + 4), Math.sin(a + 0.12) * (r + 4)); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.straw2; ctx.stroke(); }
  }
  function swing(dr, t) {   // how far a pair of saloon doors stands open (0 shut .. ~1.15 rad): a swing that settles; pushed from behind they only rattle
    const q = t - (dr.hitT == null ? -9 : dr.hitT);
    if (q < 0 || q > 2.2) return 0;
    if (dr.back) return q < 0.4 ? Math.sin(q * 40) * 0.05 * (1 - q / 0.4) : 0;
    return Math.max(0, 1.15 * Math.exp(-1.6 * q) * Math.cos(5.2 * q));
  }
  function doorsArt(ctx, dr, t, px) {
    const L = Math.hypot(dr.bx - dr.ax, dr.by - dr.ay), a = Math.atan2(dr.by - dr.ay, dr.bx - dr.ax), th = swing(dr, t);
    // which way the leaves open (toward n): +1 if n is the left-hand normal of A to B
    const sd = (-Math.sin(a) * dr.nx + Math.cos(a) * dr.ny) > 0 ? 1 : -1, leaf = L / 2 - 2;
    ctx.save(); ctx.translate(dr.ax, dr.ay); ctx.rotate(a);
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    for (const [hx, dir] of [[0, 1], [L, -1]]) {   // two painted batwing leaves, turquoise with a cream panel, swinging on their posts
      ctx.save(); ctx.translate(hx, 0); ctx.rotate(dir * sd * th); ctx.scale(dir, 1);
      // a leaf seen from above: a thick painted board whose free end is a scalloped batwing curve
      ctx.beginPath(); ctx.moveTo(3, -7); ctx.lineTo(leaf - 10, -7); ctx.quadraticCurveTo(leaf - 4, -9, leaf - 1, -4); ctx.quadraticCurveTo(leaf + 3, 0, leaf - 1, 4); ctx.quadraticCurveTo(leaf - 4, 9, leaf - 10, 7); ctx.lineTo(3, 7); ctx.closePath();
      ctx.fillStyle = '#5fb3a6'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(8, -3, leaf - 22, 6, 3); ctx.fillStyle = '#fff3dc'; ctx.fill(); ctx.lineWidth = px(1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(leaf - 9, -4.5); ctx.quadraticCurveTo(leaf - 5, 0, leaf - 9, 4.5); ctx.lineWidth = px(1.4); ctx.strokeStyle = '#3f8c80'; ctx.stroke();
      ctx.restore();
    }
    for (const hx of [0, L]) { ctx.beginPath(); ctx.roundRect(hx - 8, -8, 16, 16, 4); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, hx, 0, 3.6); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = px(1.2); ctx.stroke(); }
    ctx.restore();
    // a little arrow scuffed in the dust shows the way they swing
    const mx = (dr.ax + dr.bx) / 2, my = (dr.ay + dr.by) / 2;
    ctx.save(); ctx.translate(mx - dr.nx * 22, my - dr.ny * 22); ctx.rotate(Math.atan2(dr.ny, dr.nx));
    ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(3, 0); ctx.lineTo(-6, 7); ctx.lineWidth = px(3); ctx.strokeStyle = 'rgba(147,96,58,.55)'; ctx.stroke(); ctx.restore();
  }
  // a tumbleweed: a lumpy ball of tangled twigs with bits of sky (floor) showing through
  function tumble(ctx, r, px) {
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, k = r * (0.92 + 0.1 * Math.sin(i * 2.6) + 0.05 * Math.sin(i * 5.3)); i ? ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k) : ctx.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
    ctx.closePath(); ctx.fillStyle = '#d9ae72'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
    circ(ctx, 0, 0, r * 0.5); ctx.fillStyle = '#b8874f'; ctx.fill();   // the dense twiggy core
    for (const [x, y, rr] of [[-0.42, -0.36, 0.14], [0.46, 0.22, 0.12], [-0.12, 0.6, 0.1], [0.5, -0.42, 0.09]]) { circ(ctx, x * r, y * r, rr * r); ctx.fillStyle = '#f0d3a0'; ctx.fill(); }
    ctx.lineWidth = px(1.6); ctx.strokeStyle = '#8f6440';
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, r * 0.66, r * 0.34, a + 0.9, 0.2, PI * 1.7); ctx.stroke(); }
    ctx.beginPath(); for (const a of [0.6, 2.2, 3.9, 5.3]) { ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.lineTo(Math.cos(a + 0.25) * (r + 4), Math.sin(a + 0.25) * (r + 4)); } ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke();
  }
  function devilArt(ctx, w, t, px, reduced) {
    const g = window.TG_PHYS.glide(w, t), r = w.r, spin = reduced ? 0 : t * 4.2 * (w.dir || 1), hot = w.hitT != null && t - w.hitT < 0.6;
    ctx.save(); ctx.translate(g.x, g.y);
    ctx.rotate(spin);
    for (let k = 0; k < 3; k++) {
      const rr = r * (0.3 + k * 0.24); ctx.beginPath(); ctx.arc(0, 0, rr, k * 2.1, k * 2.1 + 3.6);
      ctx.lineWidth = px(4.6 - k * 0.7); ctx.strokeStyle = `rgba(143,100,64,${hot ? 0.9 : 0.75})`; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rr + 3, k * 2.1 + 0.3, k * 2.1 + 2.4); ctx.lineWidth = px(2.2); ctx.strokeStyle = 'rgba(255,243,220,.7)'; ctx.stroke();
    }
    for (let k = 0; k < 10; k++) { const a = k * 0.63, d = r * (0.4 + 0.5 * ((k * 3) % 5) / 5); circ(ctx, Math.cos(a) * d, Math.sin(a) * d, 1.6 + (k % 3) * 0.5); ctx.fillStyle = 'rgba(122,78,50,.6)'; ctx.fill(); }   // flying grit
    // a tiny leaf caught in the whirl
    ctx.rotate(spin * 0.4); ctx.beginPath(); ctx.ellipse(r * 0.5, 0, 4, 2.2, 0.6, 0, TAU); ctx.fillStyle = '#9bc46a'; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
  }
  const look = {
    // the cup: a lucky horseshoe laid round the hole, open end up
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, Cc, T, px) {
      circ(ctx, x, y, Cc + 8); ctx.fillStyle = '#e4bd80'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, Cc + 9, -PI * 0.27, PI * 1.27); ctx.lineWidth = 7 + px(4); ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = C.iron2; ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = -PI * 0.15 + (k / 5) * PI * 1.3; circ(ctx, x + Math.cos(a) * (Cc + 9), y + Math.sin(a) * (Cc + 9), 1.3); ctx.fillStyle = '#6f7883'; ctx.fill(); }
    } },
    bumpers: {
      bale: { k: null, d: 42, draw(ctx, c, r, T, px, st) { baleArt(ctx, c, r, px, st); } },
      barrel: { k: null, d: 28, draw(ctx, c, r, T, px) {
        circ(ctx, 0, 0, r); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, 0, 0, r - 2.6); ctx.lineWidth = px(2.2); ctx.strokeStyle = C.iron; ctx.stroke();
        circ(ctx, 0, 0, r * 0.7); ctx.fillStyle = C.wood2; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke();   // the lid
        ctx.save(); circ(ctx, 0, 0, r * 0.7); ctx.clip(); ctx.beginPath(); for (const x of [-r * 0.24, r * 0.24]) { ctx.moveTo(x, -r); ctx.lineTo(x, r); } ctx.lineWidth = px(1.3); ctx.strokeStyle = C.wood3; ctx.stroke(); ctx.restore();
        circ(ctx, r * 0.36, 0, 1.6); ctx.fillStyle = C.iron; ctx.fill();
      } },
      cactus: { k: null, d: 28, draw(ctx, c, r, T, px) {   // a round barrel cactus from above, with a pink flower on top
        circ(ctx, 0, 0, r); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; ctx.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35); ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); } ctx.lineWidth = px(1.5); ctx.strokeStyle = C.green2; ctx.stroke();
        for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; circ(ctx, Math.cos(a) * 3.6, Math.sin(a) * 3.6, 3); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = OUT; ctx.stroke(); }
        circ(ctx, 0, 0, 2.2); ctx.fillStyle = C.gold; ctx.fill();
      } },
      rodeo: { k: null, d: 38, draw(ctx, c, r, T, px) {   // a rodeo barrel from above: a painted drum, a white band and a star on the lid
        const col = ['#e8694f', '#5fb3a6', '#f5c84c'][c.c || 0];
        circ(ctx, 0, 0, r); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, 0, 0, r - 4); ctx.lineWidth = 3; ctx.strokeStyle = '#fff3dc'; ctx.stroke();
        circ(ctx, 0, 0, r * 0.62); ctx.fillStyle = C.wood2; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, d = k % 2 ? r * 0.2 : r * 0.44; k ? ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d) : ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath();
        ctx.fillStyle = '#fff3dc'; ctx.fill(); ctx.lineWidth = px(1.4); ctx.stroke();
      } },
      spur: { k: null, d: 26, draw(ctx, c, r, T, px, st) {   // a big spur rowel: a silver star wheel that spins when you hit it
        ctx.rotate((st.t || 0) * 0 + (c.hit || 0) * 2);
        ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, d = k % 2 ? r * 0.55 : r; k ? ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d) : ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath();
        ctx.fillStyle = C.iron2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, 0, 0, r * 0.34); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = px(1.6); ctx.stroke();
      } },
    },
    movers: {
      // a tumbleweed: a loose ball of curly twigs that turns as it rolls
      tumbleweed: { k: null, draw(ctx, m, len, T, px, o) {
        const r = m.r, roll = (Math.hypot(o.p.x - m.ax, o.p.y - m.ay) / r) * (o.dir || 1);
        ctx.rotate(-o.p.a); ctx.rotate(roll);
        tumble(ctx, r, px);
      } },
    },
    tumble,   // (the glow-up's tumbleweeds beside the course use it too)
    static(ctx, h, px) {
      const d = h.decor || {};
      for (const key of ['stitch', 'stitch2']) if (d[key]) {   // the boot's stitching: a solid line of brown thread hugging the wall
        ctx.beginPath(); d[key].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.lineWidth = px(2); ctx.strokeStyle = 'rgba(122,78,50,.45)'; ctx.stroke();
      }
      if (d.room) {   // inside the saloon: floorboards wall to wall (the doors are its front)
        const [x0, y0, x1, y1] = d.room; ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
        ctx.fillStyle = '#d9a774'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.beginPath(); for (let y = y0 + 14, r = 0; y < y1; y += 14, r++) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); for (let x = x0 + (r % 2 ? 30 : 64); x < x1; x += 70) { ctx.moveTo(x, y - 14); ctx.lineTo(x, y); } }
        ctx.lineWidth = px(1.3); ctx.strokeStyle = '#b77a4a'; ctx.stroke();
        {   // one flat rug with a border and a fringe at each end
          const rx = 150, ry = 128, rw = 96, rh = 64;
          ctx.beginPath(); for (let k = 0; k <= rh; k += 6) { ctx.moveTo(rx - 5, ry + k); ctx.lineTo(rx, ry + k); ctx.moveTo(rx + rw, ry + k); ctx.lineTo(rx + rw + 5, ry + k); } ctx.lineWidth = px(1.6); ctx.strokeStyle = C.cream; ctx.stroke();
          ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.rect(rx + 7, ry + 7, rw - 14, rh - 14); ctx.lineWidth = px(2.4); ctx.strokeStyle = C.gold; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry + 18); ctx.lineTo(rx + rw / 2 + 12, ry + rh / 2); ctx.lineTo(rx + rw / 2, ry + rh - 18); ctx.lineTo(rx + rw / 2 - 12, ry + rh / 2); ctx.closePath(); ctx.fillStyle = C.cream; ctx.fill(); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke();
        }
        ctx.restore();
      }
      for (const [ax, ay, bx, by] of d.scuffs || []) {   // the tumbleweeds' scuffed tracks across the sand
        const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
        ctx.beginPath(); for (let k = 0; k < L; k += 22) { const x = ax + ux * k, y = ay + uy * k; ctx.moveTo(x - uy * 6 + ux * 4, y + ux * 6 + uy * 4); ctx.lineTo(x - uy * 6 + ux * 12, y + ux * 6 + uy * 12); ctx.moveTo(x + uy * 6 + ux * 10, y - ux * 6 + uy * 10); ctx.lineTo(x + uy * 6 + ux * 18, y - ux * 6 + uy * 18); }
        ctx.lineWidth = px(2.2); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(169,122,68,.4)'; ctx.stroke();
      }
      for (const [x, y] of d.gateposts || []) { ctx.beginPath(); ctx.roundRect(x - 9, y - 9, 18, 18, 4); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, x, y, 3.4); ctx.fillStyle = C.gold; ctx.fill(); }
      if (d.strap) {   // the boot's pull strap, a leather loop standing up from the top of the shaft
        const [x, y] = d.strap; ctx.beginPath(); ctx.moveTo(x - 12, y + 2); ctx.lineTo(x - 12, y - 14); ctx.quadraticCurveTo(x, y - 26, x + 12, y - 14); ctx.lineTo(x + 12, y + 2);
        ctx.lineWidth = 7 + px(4); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#c98a5a'; ctx.stroke();
      }
      if (d.planks) {   // the saloon's own floorboards down the middle of the building
        const [x0, y0, x1, y1] = d.planks; ctx.fillStyle = '#c98a5a'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.beginPath(); for (let x = x0 + 9; x < x1; x += 9) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); } for (let y = y0 + 40; y < y1; y += 52) { ctx.moveTo(x0, y); ctx.lineTo(x0 + 9, y); ctx.moveTo(x0 + 18, y + 20); ctx.lineTo(x0 + 27, y + 20); } ctx.lineWidth = px(1.2); ctx.strokeStyle = '#a8683f'; ctx.stroke();
      }
    },
    live(ctx, S, px, reduced) {
      for (const w of S.h.devils || []) devilArt(ctx, w, S.t, px, reduced);
    },
    over(ctx, S, px) {
      for (const dr of S.h.doors || []) doorsArt(ctx, dr, S.t, px);
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('west', {
    flag: '#e8694f', floor: '#f4d9a8', floor2: '#f8e3bd', plank: '#e4bd80', rail: '#b77a4a', railHi: '#d29a66', railLo: '#93603a', bolt: '#efe2c4',
    block: '#93603a', blockTop: '#b77a4a', slope: '#e4bd80', chevron: '#c99a5e', slow: '#a8784e', brass: '#f5c84c', brassIn: '#fff1c9',
    confetti: ['#f5c84c', '#e8694f', '#5fb3a6', '#fff8e8', '#f4a6bd'], floorStyle: 'paper',
  }, look);

  // ---- sounds: the wind along the street, a spur's jingle, a far-off windmill; a little cowboy trot for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.west = { k: 1, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 500, to: 900, glide: 1.4, dur: 1.8, vol: 0.02, q: 0.6, attack: 0.8 });
      [0, 0.09].forEach((t, i) => v.bell({ at: 1.2 + t, f: i ? LN.B6 : LN.E7, vol: 0.012, parts: LI.glock, len: 0.3, wet: 0.5 }));
    } };
    // a clip-clop trot under a bright tune, a spur jingle to finish
    SND.EXTRA.tune.west = (LN, LI) => ({ inst: 'glock', notes: [[LN.G5, 0], [LN.E5, 0.15], [LN.G5, 0.3], [LN.A5, 0.45], [LN.G5, 0.6], [LN.E5, 0.75], [LN.D5, 0.9], [LN.E5, 1.05], [LN.G5, 1.2], [LN.C6, 1.4], [LN.B5, 1.55], [LN.C6, 1.9]],
      chords: [[0, [LN.C4, LN.G4]], [0.6, [LN.F3, LN.C4]], [1.2, [LN.G3, LN.D4]], [1.9, [LN.C4, LN.E4, LN.G4]]],
      extra: (v) => { for (let i = 0; i < 8; i++) v.tone({ at: i * 0.24 + (i % 2) * 0.08, f: i % 2 ? 620 : 480, to: 300, dur: 0.05, vol: 0.03, type: 'triangle', lp: 1800 }); [0, 0.1, 0.2].forEach((t, i) => v.bell({ at: 2.2 + t, f: [LN.E7, LN.B6, LN.G7][i], vol: 0.025, parts: LI.glock, len: 0.4, wet: 0.4 })); } });
  }

  // ---- the world win: a boot line dance. Nine cowboy boots stomp onto the boardwalk one by one, each with its
  // score; then the whole line kicks in a wave, hats fly up, and a tumbleweed rolls through. ----
  function win() {
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.0, GAP = 0.42, LINE = B0 + 9 * GAP + 0.35, FAN = LINE + 0.4, END = FAN + 3.6;
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP + 0.32, () => { window.SND.hit('stamp', 400); window.SND.buzz(i === 8 ? 'medium' : 'light'); }]),
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, LINE + i * 0.09, () => { window.SND.note(i); }]),
        ['hats', LINE + 0.9, () => { window.SND.hit('whoosh', 300); window.SND.buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        const s = Math.min(Wd / 360, 1.5), cx = Wd / 2;
        st.sign(cx, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // the boardwalk: one long run of planks, posts at each end, a hitching rail behind
        const bw = Math.min(Wd * 0.98, 360 * s), by = H * 0.72, x0 = cx - bw / 2;
        // behind it, the saloon's false front rises up (flat planks, two windows, batwing doors, a boot sign)
        const rise = ease((t - 0.2) / 0.8), fw = bw * 0.86, fh = Math.min(H * 0.42, 290 * s), fx = cx - fw / 2, fy = by - 54 * s - fh * rise;
        if (rise > 0) {
          ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Wd, by - 54 * s); ctx.clip();
          ctx.beginPath(); ctx.moveTo(fx, fy + fh); ctx.lineTo(fx, fy + fh * 0.22); ctx.lineTo(fx + fw * 0.18, fy + fh * 0.22); ctx.lineTo(fx + fw * 0.18, fy + fh * 0.08);
          ctx.lineTo(fx + fw * 0.34, fy + fh * 0.08); ctx.quadraticCurveTo(cx, fy - fh * 0.1, fx + fw * 0.66, fy + fh * 0.08); ctx.lineTo(fx + fw * 0.82, fy + fh * 0.08); ctx.lineTo(fx + fw * 0.82, fy + fh * 0.22);
          ctx.lineTo(fx + fw, fy + fh * 0.22); ctx.lineTo(fx + fw, fy + fh); ctx.closePath(); ctx.fillStyle = '#d29a66'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.save(); ctx.clip(); ctx.beginPath(); for (let x = fx + 22 * s; x < fx + fw; x += 22 * s) { ctx.moveTo(x, fy - fh * 0.1); ctx.lineTo(x, fy + fh); } ctx.lineWidth = 1.4; ctx.strokeStyle = '#b77a4a'; ctx.stroke(); ctx.restore();
          ctx.beginPath(); ctx.roundRect(fx + fw * 0.02, fy + fh * 0.5, fw * 0.96, 7 * s, 3); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
          for (const wx of [fx + fw * 0.1, fx + fw * 0.7]) {   // two windows with cream curtains
            ctx.beginPath(); ctx.roundRect(wx, fy + fh * 0.6, fw * 0.2, fh * 0.26, 4); ctx.fillStyle = '#8fc8ee'; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(wx + 3, fy + fh * 0.6 + 3); ctx.quadraticCurveTo(wx + fw * 0.06, fy + fh * 0.72, wx + 3, fy + fh * 0.84); ctx.closePath(); ctx.fillStyle = '#fff3dc'; ctx.fill();
            ctx.beginPath(); ctx.moveTo(wx + fw * 0.2 - 3, fy + fh * 0.6 + 3); ctx.quadraticCurveTo(wx + fw * 0.14, fy + fh * 0.72, wx + fw * 0.2 - 3, fy + fh * 0.84); ctx.closePath(); ctx.fill();
          }
          const dw = fw * 0.24, dx = cx - dw / 2, dy = fy + fh * 0.62;   // the doorway and its batwing doors
          ctx.beginPath(); ctx.roundRect(dx, dy, dw, fh * 0.4, 3); ctx.fillStyle = '#7a5a48'; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke();
          for (const sd of [0, 1]) { ctx.beginPath(); ctx.moveTo(dx + sd * dw / 2 + 2, dy + fh * 0.1); ctx.quadraticCurveTo(dx + sd * dw / 2 + dw / 4, dy + fh * 0.05, dx + (sd + 1) * dw / 2 - 2, dy + fh * 0.1); ctx.lineTo(dx + (sd + 1) * dw / 2 - 2, dy + fh * 0.28); ctx.lineTo(dx + sd * dw / 2 + 2, dy + fh * 0.28); ctx.closePath(); ctx.fillStyle = '#5fb3a6'; ctx.fill(); ctx.stroke(); }
          // the sign up top: a cream board with the world's boot
          const sw = fw * 0.36, sh = fh * 0.2; ctx.beginPath(); ctx.roundRect(cx - sw / 2, fy + fh * 0.18, sw, sh, 6); ctx.fillStyle = '#fff3dc'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
          drawBoot(ctx, cx - 9 * s, fy + fh * 0.18 + sh * 0.92, Math.min(sh / 62, 0.85 * s), 0, 2);
          ctx.restore();
        }
        // the street in front: warm sand with two wagon ruts and a cactus at each side
        ctx.fillStyle = '#ebb582'; ctx.fillRect(0, by + 14 * s, Wd, H - by);
        ctx.beginPath(); ctx.moveTo(0, by + 14 * s); ctx.lineTo(Wd, by + 14 * s); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (const ry of [0.42, 0.6]) { ctx.moveTo(0, by + (H - by) * ry); ctx.quadraticCurveTo(Wd / 2, by + (H - by) * (ry + 0.06), Wd, by + (H - by) * ry); } ctx.lineWidth = 3; ctx.strokeStyle = '#dca06c'; ctx.stroke();
        for (const [kx, ky, k] of [[0.08, 0.86, 1], [0.92, 0.8, -1]]) {
          const X = Wd * kx, Y = by + (H - by) * ky; ctx.save(); ctx.translate(X, Y); ctx.scale(s * k, s);
          ctx.beginPath(); ctx.roundRect(-7, -54, 14, 54, 7); ctx.fillStyle = '#7cbf6a'; ctx.fill(); ctx.lineWidth = 2.5 / s; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(7, -24); ctx.lineTo(16, -24); ctx.lineTo(16, -40); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#7cbf6a'; ctx.stroke();
          circ(ctx, 0, -56, 4); ctx.fillStyle = '#f4a6bd'; ctx.fill(); ctx.lineWidth = 1.6 / s; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
        }
        {   // a hitching post with a lucky horseshoe nailed on, in the street
          const hx = Wd * 0.7, hy = by + (H - by) * 0.84; ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
          for (const px0 of [-34, 34]) { ctx.beginPath(); ctx.roundRect(px0 - 5, -40, 10, 40, 3); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = 2.5 / s; ctx.strokeStyle = OUT; ctx.stroke(); }
          ctx.beginPath(); ctx.roundRect(-44, -40, 88, 9, 4); ctx.fillStyle = C.wood2; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -22, 8, PI * 0.15, PI * 0.85, true); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = C.iron2; ctx.stroke();
          ctx.restore();
          const tx = Wd * 0.3, ty = by + (H - by) * 0.8; ctx.save(); ctx.translate(tx, ty); ctx.scale(s, s);   // a water trough
          ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(28, 0); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = 2.5 / s; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.roundRect(-31, -25, 62, 6, 3); ctx.fillStyle = '#8fc8ee'; ctx.fill(); ctx.stroke(); ctx.restore();
        }
        ctx.lineWidth = 2.5; ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.moveTo(x0 + 6, by - 54 * s); ctx.lineTo(x0 + bw - 6, by - 54 * s); ctx.lineWidth = 7 + 3; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = C.wood2; ctx.stroke();
        for (const px0 of [x0 + 8, x0 + bw - 8]) { ctx.beginPath(); ctx.roundRect(px0 - 6, by - 64 * s, 12, 64 * s, 3); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
        ctx.beginPath(); ctx.roundRect(x0, by, bw, 30 * s, 6); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + 4, by + 10 * s); ctx.lineTo(x0 + bw - 4, by + 10 * s); for (let x = x0 + 30; x < x0 + bw - 10; x += 46 * s) { ctx.moveTo(x, by + 10 * s); ctx.lineTo(x, by + 30 * s); } ctx.lineWidth = 1.6; ctx.strokeStyle = C.wood3; ctx.stroke();
        const gap = bw / 10.4, bs = Math.min(gap / 24, 1.5 * s);   // the boots stand shoulder to shoulder, all inside the rails
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.45; if (p <= 0) continue;
          const x = x0 + gap * (i + 0.28) + 20 * bs, fromX = x + (i < 4.5 ? -1 : 1) * Wd * 0.7;
          let xx = p < 1 ? fromX + (x - fromX) * ease(p) : x, lift = p < 1 ? Math.sin(p * PI) * 30 * s : 0, rot = 0;
          // the line dance: a kick that runs down the line, then a happy little bob
          const kq = (t - LINE - i * 0.09) / 0.36;
          if (kq > 0 && kq < 1) { lift += Math.sin(kq * PI) * 40 * s; rot = -Math.sin(kq * PI) * 0.32; }
          else if (t > LINE + 1.2) lift += Math.abs(Math.sin((t - LINE) * 4 + i * 0.6)) * 5 * s;
          ctx.save(); ctx.translate(xx, by + 2 - lift); ctx.rotate(rot); drawBoot(ctx, 0, 0, bs, i, 2.5); ctx.restore();
          // a puff of dust as each boot stomps down
          const pq = p - 1; if (pq > 0 && pq < 0.8 && !st.reduced) for (const d of [-1, 1]) { const k = pq / 0.8; circ(ctx, x + 12 * bs + d * (10 + 22 * k) * bs, by - 2 - 6 * k * bs, (5 + 4 * k) * bs * (1 - k * 0.6)); ctx.fillStyle = `rgba(255,243,220,${0.85 * (1 - k)})`; ctx.fill(); }
          if (p > 0.85) st.token(x + 12 * bs, by + 60 * s, i, Math.min(gap * 0.5, 22 * s));
        }
        // hats thrown up in the air
        if (t > LINE + 0.9) for (let k = 0; k < 4; k++) {
          const q = (t - LINE - 0.9 - k * 0.12) / 1.6; if (q <= 0 || q > 1.4) continue;
          const hx = x0 + bw * (0.2 + k * 0.2), hy = by - 60 * s - Math.sin(Math.min(1, q) * PI) * H * 0.26 + (q > 1 ? (q - 1) * 200 : 0);
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(q * 9 + k) * 0.4); ctx.scale(s, s);
          ctx.beginPath(); ctx.ellipse(0, 6, 22, 6, 0, 0, TAU); ctx.fillStyle = ['#c98a4b', '#5a4a52', '#fff3dc', '#e8694f'][k]; ctx.fill(); ctx.lineWidth = 2.5 / s; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-12, 5); ctx.quadraticCurveTo(-13, -12, -6, -16); ctx.quadraticCurveTo(0, -12, 6, -16); ctx.quadraticCurveTo(13, -12, 12, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.rect(-12, -1, 24, 4); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
        }
        // and a tumbleweed rolls through at the end
        if (t > FAN + 0.6) {
          const q = (t - FAN - 0.6) / 2.6, x = -40 + (Wd + 80) * q, y = by - 14 * s - Math.abs(Math.sin(q * 14)) * 16 * s;
          ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.3, s * 1.3); ctx.rotate(q * 16);
          tumble(ctx, 15, (n) => n);
          ctx.restore();
          const x2 = Wd + 40 - (Wd + 80) * Math.min(1, q * 0.8), y2 = H - 12 * s - Math.abs(Math.sin(q * 11)) * 8 * s;
          ctx.save(); ctx.translate(x2, y2); ctx.scale(s * 1.5, s * 1.5); ctx.rotate(-q * 14); tumble(ctx, 15, (n) => n); ctx.restore();
        }
      },
    };
  }

  W.west = {
    id: 'west', order: 19, name: 'Tumbleweed Town', mapName: 'Tumbleweed Town', tag: 'saloon doors and hay bales', caddie: 'pepper', caddieLook: 'cowboy', sign: 'west',
    header: 'img/west/west-header.svg',
    wall: { color: '#7fc4b8', deep: '#5fa89c', img: 'img/west/west-wall.svg' },
    hello: 'Howdy! Welcome to Tumbleweed Town. Pepper will hold the flag for you.',
    ace: 'A hole in one! Yeehaw!', finish: 'Finish Tumbleweed Town', sinkVoice: 'clink', rail: 'wood',
    dropLines: ['Oops! Here it is again.'],
    confetti: ['star', 'dot', 'star', 'dot'],
    sounds: { bale: 'thup', break: 'poof', barrel: 'knock', cactus: 'thup', tumbleweed: 'squish', rodeo: 'boing', spur: 'clink', door: 'knock', swing: 'knock', whirl: 'whoosh' },
    boardSound: 'thup', amb: 'west',
    win,
    holes: [
      // inside the saloon the doors only open inward: once you're through, a hard putt rattles round the room but can't roll back out
      { name: 'Saloon Doors', par: 2, tee: [228, 492], cup: [236, 118],
        tip: 'Once you are through the saloon doors you can\'t roll back out. Putt in as hard as you like!',
        course: rect(70, 56, 290, 576),
        blocks: [fence(70, 236, 104, 252), fence(180, 236, 290, 252), rect(84, 84, 104, 196)],
        doors: [doors(104, 244, 180, 244, -PI / 2)],
        bumpers: [barrel(110, 410)],
        decor: { room: [70, 56, 290, 244], counters: [[84, 84, 104, 196]] } },

      { name: 'Hay Bale', par: 3, tee: [124, 534], cup: [244, 114],
        tip: 'Knock the bale out of the way with a really hard putt, or take the muddy gap at the side.',
        course: rect(64, 56, 296, 578),
        blocks: [fence(64, 322, 158, 338), fence(202, 322, 234, 338)],
        bumpers: [bale(180, 330), barrel(212, 150)],
        slow: [mud(234, 226, 62, 128)],
        decor: {} },

      // two tumbleweeds blow across the street on slanting paths that cross
      { name: 'Tumbleweeds', par: 3, tee: [180, 540], cup: [180, 112],
        tip: 'The two tumbleweeds cross in the middle. Putt through the X just after they pass each other!',
        course: rect(70, 56, 290, 576),
        movers: [weedAt(90, 250, 270, 410, { period: 4.8 }), weedAt(270, 250, 90, 410, { period: 4.8 })],
        bumpers: [cactus(104, 500), cactus(256, 500), barrel(110, 150), barrel(250, 190)],
        decor: { scuffs: [[90, 250, 270, 410], [270, 250, 90, 410]] } },

      // the cup sits by the far fence of a round corral; a water trough inside blocks the straight line, so the fence must carry you round
      { name: 'The Corral', par: 3, tee: [180, 542], cup: [240, 176], cadAt: [292, 128],
        tip: 'Roll in at the corral gate and let the round fence carry you round the trough to the cup.',
        course: rect(56, 56, 304, 580),
        blocks: [arc(180, 240, 100, 112, 2.88, 2.36 + 2 * PI, 30), trough(144, 234, 216, 258)],
        bumpers: [barrel(270, 460), barrel(90, 470)],
        decor: { troughs: [[144, 234, 216, 258]], gateposts: [[180 + 106 * Math.cos(2.36), 240 + 106 * Math.sin(2.36)], [180 + 106 * Math.cos(2.88), 240 + 106 * Math.sin(2.88)]] } },

      // a cowboy boot: putt down the shaft, kick off the spur at the heel, and roll into the toe
      { name: 'The Boot', par: 3, tee: [140, 104], cup: [300, 452], cadAt: [316, 412],
        tip: 'A cowboy boot! Bank down the shaft past the hay bale and turn into the toe. The spur at the heel gives a kick.',
        course: [[84, 60], [196, 60], [196, 400], [290, 404], [322, 418], [346, 448], [334, 478], [300, 498], [180, 500], [180, 546], [84, 546]],
        bumpers: [{ x: 104, y: 500, r: 13, kind: 'spur', feel: 'bouncy' }, bale(116, 262, 16)],
        decor: { strap: [140, 60], stitch: [[96, 72], [96, 500], [180, 500]], stitch2: [[184, 72], [184, 412], [288, 416], [316, 428], [332, 448]] } },

      // the cup is tucked behind the inner corner: only the dust devil's curl takes the ball round to it
      { name: 'Dust Devil', par: 3, tee: [120, 540], cup: [262, 268], cadAt: [282, 212],
        tip: 'The cup is round the corner. Roll into the dust devil and let it curl you round!',
        course: [[64, 170], [296, 170], [296, 300], [176, 300], [176, 578], [64, 578]],
        devils: [devil(120, 212, 120, 262, { period: 4, r: 58, k: 360 })],
        bumpers: [cactus(98, 440), cactus(214, 244, 12)],
        decor: {} },

      // the right lane is a pocket you can only enter from the top, through doors that swing downhill
      { name: 'One Way Round', par: 3, tee: [96, 540], cup: [262, 420], cadAt: [300, 392],
        tip: 'Round the boot shop and in at the doors. They only swing downhill, so you can\'t roll back out!',
        course: [[60, 116], [120, 56], [240, 56], [300, 116], [300, 578], [60, 578]],
        blocks: [rect(132, 200, 228, 578)],
        doors: [doors(228, 252, 300, 252, PI / 2)],
        bumpers: [barrel(96, 120)],
        decor: { shop: [[132, 200, 228, 578]] } },

      // a rodeo arena: three painted barrels in a cloverleaf; the cup hides behind the far barrel, so you bounce off a barrel to reach it
      { name: 'Barrel Race', par: 3, tee: [180, 544], cup: [180, 292], cadAt: [276, 196],
        tip: 'Barrel racing! The cup sits in the middle of the three barrels. Bounce off a barrel or the rail to slip in between them.',
        course: [[110, 70], [250, 70], [300, 120], [300, 520], [250, 570], [110, 570], [60, 520], [60, 120]],
        bumpers: [rodeo(180, 348, 0), rodeo(132, 266, 1), rodeo(228, 266, 2)],
        decor: {} },

      // the finale: the cup waits in the yard behind the saloon. Blast through the saloon (a hay bale inside: only a really
      // hard putt gets through) and out at the back doors for the hole in one; or go round the side, up the street and
      // in at the yard's top gate: a sure par
      { name: 'High Noon', par: 3, tee: [180, 544], cup: [180, 196],
        tip: 'High noon! Blast through the saloon and the bale inside for a hole in one, or go round and in at the yard gate for a sure par.',
        course: rect(56, 56, 304, 580),
        movers: [weedAt(76, 470, 284, 470, { period: 5 })],
        blocks: [saloon(112, 250, 162, 400), saloon(198, 250, 248, 400), fence(112, 140, 128, 250), fence(232, 140, 248, 250), fence(112, 140, 156, 156), fence(204, 140, 248, 156)],
        doors: [doors(162, 400, 198, 400, -PI / 2), doors(162, 250, 198, 250, -PI / 2)],
        bumpers: [bale(180, 325, 15)],
        decor: { planks: [162, 250, 198, 400], saloon: [[112, 250, 162, 400], [198, 250, 248, 400]] } },
    ],
  };
})();