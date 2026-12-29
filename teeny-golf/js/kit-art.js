// Teeny Golf kit art: the placeholder look for every world after the Cuckoo Workshop, in the house style
// (flat fills, one #7a4e32 outline). Mr. Picky's sets replace these piece by piece; the game only calls ART.*.
window.KIT_ART = (() => {
  'use strict';
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  const A = () => window.ART, P = () => window.TG_PHYS;
  const base = { kit: true, ball: '#fffaf3', cup: '#5a4636', flag: '#e8694f', mark: '#7a4e32' };
  const THEMES = {
    train: { ...base, id: 'train', floor: '#f1e5d0', floor2: '#f8f0e1', plank: '#dfcfb2', rail: '#d97a5e', railHi: '#eb9c82', railLo: '#b85e46', bolt: '#fff1d6', flag: '#4f8fd9', bed: '#cdb99a', bed2: '#b9a483', caddieSide: -1, block: '#8c6a52', blockTop: '#a8836a',
      slope: '#e2d2b4', chevron: '#bba47f', slow: '#cdbb9a', brass: '#f2c75c', brassIn: '#fff1c9', track: '#8c6a52', sleeper: '#b48a66',
      confetti: ['#e8694f', '#f2c75c', '#8fc8ee', '#9bd583', '#fffaf3'], floorStyle: 'tiles' },
    choc: { ...base, id: 'choc', floor: '#fbeed6', floor2: '#fff6e6', plank: '#f3e0bc', rail: '#dba330', railHi: '#f2c25a', railLo: '#b9832a', bolt: '#ffe29a', flag: '#e0607e', block: '#7a4a32', blockTop: '#96603f',
      slope: '#f0d6b8', chevron: '#d9a87c', slow: '#c98a3f', brass: '#efc15a', brassIn: '#fff1c9', paper: '#fdf6ea', truffle: '#6b3f2a', truffle2: '#8a5638',
      confetti: ['#efc15a', '#8a5638', '#ffb0c0', '#fff4dc', '#e8694f'], floorStyle: 'paper' },
    castle: { ...base, id: 'castle', sprRail: true, moat: true, flag: '#3fa66e', floor: '#e6e7ea', floor2: '#f1f2f4', plank: '#cdd0d8', rail: '#aeb5c2', railHi: '#c6ccd8', block: '#8f97a6', blockTop: '#aeb5c2',
      slope: '#d3cbbb', chevron: '#ada391', slow: '#b9c9a0', brass: '#e7bd55', brassIn: '#fff1c9', carpet: '#c4574a', glass: ['#8fc8ee', '#f6d36b', '#9bd583', '#e8694f', '#b9a3e3'],
      flag: '#5b7fc4', confetti: ['#5b7fc4', '#e7bd55', '#c4574a', '#9bd583', '#fffaf3'], floorStyle: 'stone' },
    tree: { ...base, id: 'tree', bridge: 'leaf-bridge', floor: '#dcae78', floor2: '#e6bd8b', plank: '#c69462', rail: '#9a6846', railHi: '#b98560', railLo: '#7f5236', flag: '#f7c948', gap: true, block: '#7a4e32', blockTop: '#96603f',
      slope: '#9bd583', chevron: '#6fae55', slow: '#b9d98a', brass: '#e2b24f', brassIn: '#fff1c9',
      confetti: ['#9bd583', '#7cc46a', '#e2b24f', '#e8694f', '#fffaf3'], floorStyle: 'bark' },
    space: { ...base, id: 'space', sprRail: true, flag: '#f2a03d', floor: '#ece5d6', floor2: '#f4efe4', plank: '#dbd1bd', rail: '#6f8fc4', railHi: '#8fb0e0', block: '#5b77a8', blockTop: '#6f8fc4',
      slope: '#4a5a98', chevron: '#7f8fd0', slow: '#5d6aa0', brass: '#f6d36b', brassIn: '#fff6d6', cup: '#1f2747', mark: '#fff4dc',
      flag: '#f6d36b', confetti: ['#f6d36b', '#8fc8ee', '#fffaf3', '#ffb0c0', '#9bd583'], floorStyle: 'space' },
    tea: { ...base, id: 'tea', sprRail: true, flag: '#3fb4b8', floor: '#fff8ea', floor2: '#fffdf6', plank: '#c5e6e4', rail: '#8fd0d6', railHi: '#c5e6e4', block: '#fffefb', blockTop: '#f1ece3',
      slope: '#f3eadb', chevron: '#d8c7ab', slow: '#f2dfa9', brass: '#efc15a', brassIn: '#fff1c9', saucer: '#e8f2f9', susan: '#c99560',
      confetti: ['#9cc7e4', '#efc15a', '#ffb0c0', '#9bd583', '#fffaf3'], floorStyle: 'cloth' },
    harbour: { ...base, id: 'harbour', gap: true, bridge: 'dock-bridge', flag: '#f2903d', floor: '#d9b98c', floor2: '#e6c99f', plank: '#c4a175', rail: '#8b6a4a', railHi: '#a88563', bolt: '#e6c99f', block: '#7a5a3e', blockTop: '#957255',
      slope: '#a9d6f1', chevron: '#e3f2fb', slow: '#c8b48e', brass: '#efc15a', brassIn: '#fff1c9', water: '#8fc8ee', water2: '#b5dcf3', boat: '#e8694f',
      confetti: ['#8fc8ee', '#e8694f', '#fffaf3', '#efc15a', '#9bd583'], floorStyle: 'dock' },
    bakery: { ...base, id: 'bakery', sprRail: true, flag: '#7fd1a6', floor: '#ecd0a2', floor2: '#f4ddb6', plank: '#dcb47e', rail: '#d9973f', railHi: '#f0bd66', railLo: '#b8782f', bolt: '#fff1d6', block: '#e3ae63', blockTop: '#f3cc8a',
      slope: '#c9c1b4', chevron: '#fffaf3', slow: '#fbf6ec', brass: '#efc15a', brassIn: '#fff1c9', dough: '#f8e6c4', glaze: '#f6d36b',
      confetti: ['#f6d36b', '#9bd583', '#e8694f', '#fffaf3', '#c98a3f'], floorStyle: 'boards' },
    fair: { ...base, id: 'fair', sprRail: true, flag: '#35b0a6', floor: '#fff3d9', floor2: '#fffaf0', plank: '#f6e3bd', rail: '#e8554a', railHi: '#f58b7d', block: '#e8554a', blockTop: '#f58b7d',
      slope: '#efd7ad', chevron: '#d6b07a', slow: '#e9cf9a', brass: '#efc15a', brassIn: '#fff1c9', ring: '#e8b04a',
      confetti: ['#e8694f', '#efc15a', '#8fc8ee', '#9bd583', '#fffaf3'], floorStyle: 'boards' },
  };

  // ---- the artists' pieces for each world (img/<world>/, from manifest.json); a drawn stand-in until each loads ----
  const SETS = window.KIT_PIECES || {};   // js/kit-pieces.js, made from the manifest by tools/pieces.py
  // (the caddie poses are drawn in a 300-unit box whose viewBox starts at -50, so the feet anchor 100,236 becomes 150,286)
  const SP = {}; let onReady = null;
  // each world's pieces load when that world is first wanted (the rest follow a moment later); until they land,
  // or 1.5 s pass, the board waits rather than flash stand-ins
  const LEFT = {}, WANT = {}, GRACE = 1500, sets = {};
  Object.entries(SETS).forEach(([w, set]) => { LEFT[w] = Object.keys(set).length; });
  const landed = (w) => { if (--LEFT[w] === 0 && onReady) onReady(w); };   // says which world landed: only that one needs a redraw
  // a small queue, a few pieces at a time, so the world you open jumps ahead of the background loading
  const Q = [], queued = {}; let busy = 0;
  function pump() {
    while (busy < 6 && Q.length) {
      const [w, k, src, ax, ay] = Q.shift(); busy++;
      const im = new Image(), done = () => { busy--; landed(w); pump(); };
      im.onload = () => { (SP[w] = SP[w] || {})[k] = { im, ax, ay, w: im.naturalWidth || im.width, h: im.naturalHeight || im.height }; done(); };
      im.onerror = done;
      im.src = 'img/' + src + '?v=tg77';
    }
  }
  function loadSet(w, first) {
    if (queued[w]) { if (first) { const mine = Q.filter((q) => q[0] === w); for (const q of mine) Q.splice(Q.indexOf(q), 1); Q.unshift(...mine); } return; }
    queued[w] = true;
    const items = Object.entries(SETS[w] || {}).map(([k, [src, ax, ay]]) => [w, k, src, ax, ay]);
    if (first) Q.unshift(...items); else Q.push(...items);
    pump();
  }
  function want(w) {
    if (!SETS[w]) return;
    if (WANT[w] == null) { WANT[w] = performance.now(); setTimeout(() => { if (LEFT[w] > 0 && onReady) onReady(w); }, GRACE + 50); }
    loadSet(w, true);
  }
  const waiting = (T) => LEFT[T.id] > 0 && (WANT[T.id] == null || performance.now() - WANT[T.id] < GRACE);
  let ready = null;   // kept for older callers
  setTimeout(() => Object.keys(SETS).forEach((w) => loadSet(w)), 2500);   // the other worlds, in the background
  const has = (T, k) => !!(SP[T.id] && SP[T.id][k]);
  function sp(ctx, T, k, x, y, s = 1, rot = 0, sy) {
    const p = SP[T.id] && SP[T.id][k]; if (!p) return false;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, sy || s);
    ctx.drawImage(p.im, -p.ax, -p.ay, p.w, p.h); ctx.restore();
    return true;
  }

  const poly = (ctx, p) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   // still decoration, frame to frame
  const bbox = (p) => p.reduce((b, [x, y]) => ({ x0: Math.min(b.x0, x), y0: Math.min(b.y0, y), x1: Math.max(b.x1, x), y1: Math.max(b.y1, y) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
  function blob(ctx, x, y, R) {
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, rr = R * (0.86 + 0.14 * Math.sin(i * 2.3 + x)); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }

  // ---------------- floors ----------------
  function floor(ctx, h, T, px) {
    ctx.fillStyle = T.floor; poly(ctx, h.course); ctx.fill();
    ctx.save(); poly(ctx, h.course); ctx.clip();
    const tile = SP[T.id] && SP[T.id].floor;
    if (tile) {
      for (let y = 0; y < 600; y += 96) for (let x = 0; x < 360; x += 120) ctx.drawImage(tile.im, x, y, 120, 96);
      slowAndSlopes(ctx, h, T, px, true); return;
    }
    const r = rng(7 + (h.tee[0] | 0) * 31 + (h.cup[1] | 0));
    ctx.lineWidth = px(1.6); ctx.strokeStyle = T.plank;
    switch (T.floorStyle) {
      case 'tiles':
        for (let y = 0, row = 0; y < 600; y += 36, row++) for (let x = row % 2 ? -24 : 0; x < 360; x += 48) { ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, 45, 33, 4); ctx.stroke(); }
        break;
      case 'paper':
        ctx.globalAlpha = 0.35; for (let x = 10; x < 360; x += 18) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke(); } ctx.globalAlpha = 1;
        for (let i = 0; i < 28; i++) { ctx.fillStyle = T.floor2; circ(ctx, r() * 360, r() * 600, 2 + r() * 3); ctx.fill(); }
        break;
      case 'stone':
        for (let y = 0; y < 600; y += 44) { let x = -r() * 40; while (x < 360) { const w = 46 + r() * 34; ctx.fillStyle = r() < 0.35 ? T.floor2 : T.floor; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, 40, 6); ctx.fill(); ctx.stroke(); x += w; } }
        break;
      case 'bark':
        for (let i = 0; i < 46; i++) { const x = r() * 360, y = r() * 600, L = 20 + r() * 50, a = r() * 0.4 - 0.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + L / 2, y + a * 30 + 3, x + L, y + a * 20); ctx.stroke(); }
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(r() * 360, r() * 600, 6, 4, 0, 0, TAU); ctx.stroke(); }
        break;
      case 'space':
        for (let i = 0; i < 70; i++) { ctx.fillStyle = r() < 0.2 ? '#f6d36b' : '#cdd6ff'; ctx.globalAlpha = 0.35 + r() * 0.5; circ(ctx, r() * 360, r() * 600, 0.8 + r() * 1.4); ctx.fill(); }
        ctx.globalAlpha = 0.5; ctx.fillStyle = '#f6d36b';
        for (let i = 0; i < 5; i++) { A().starPath(ctx, r() * 360, r() * 600, 4 + r() * 3, r()); ctx.fill(); }
        ctx.globalAlpha = 1;
        break;
      case 'cloth':
        ctx.fillStyle = T.plank;
        for (let y = 12, row = 0; y < 600; y += 24, row++) for (let x = row % 2 ? 24 : 12; x < 360; x += 24) { circ(ctx, x, y, 1.6); ctx.fill(); }
        break;
      case 'dock':
        for (let y = 0; y < 600; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(360, y); ctx.stroke(); }
        ctx.fillStyle = T.plank;
        for (let y = 0, row = 0; y < 600; y += 22, row++) for (let x = (row % 3) * 50 + 20; x < 360; x += 150) { circ(ctx, x, y + 11, 1.8); ctx.fill(); circ(ctx, x + 8, y + 11, 1.8); ctx.fill(); }
        break;
      case 'boards':
        for (let y = 0, row = 0; y < 600; y += 30, row++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(360, y); ctx.stroke(); for (let x = 60 + (row % 2) * 90; x < 360; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30); ctx.stroke(); } }
        break;
    }
    slowAndSlopes(ctx, h, T, px, true);
  }
  function slowAndSlopes(ctx, h, T, px, clipped) {
    if (!clipped) { ctx.save(); poly(ctx, h.course); ctx.clip(); }
    for (const s of h.slow) {   // caramel, moss, sand...
      if (G(T).slow && G(T).slow(ctx, s, px, T, API)) continue;
      if (T.id === 'choc' && has(T, 'caramel')) {   // the artist's caramel puddles, stretched to fit
        const big = s.r ? s.r > 30 : s.w > 70, k = big ? 'caramel' : 'caramel-small', P0 = SP[T.id][k];
        if (s.r) sp(ctx, T, k, s.x, s.y, (s.r * 2) / (P0.w * 0.92), 0, (s.r * 2) / (P0.h * 0.92));
        else sp(ctx, T, k, s.x + s.w / 2, s.y + s.h / 2, s.w / (P0.w * 0.92), 0, s.h / (P0.h * 0.92));
        continue;
      }
      const LS = T.look && T.look.slow && (typeof T.look.slow === 'function' ? T.look.slow(s) : T.look.slow);
      if (LS && has(T, LS)) { const P0 = SP[T.id][LS]; if (s.r) sp(ctx, T, LS, s.x, s.y, (s.r * 2.2) / P0.w, 0, (s.r * 2.2) / P0.h); else sp(ctx, T, LS, s.x + s.w / 2, s.y + s.h / 2, (s.w * 1.1) / P0.w, 0, (s.h * 1.1) / P0.h); continue; }
      if (LS && T.look.slowDraw) { T.look.slowDraw(ctx, s, T, px, LOOK); continue; }
      if (T.id === 'bakery' && has(T, 'flour')) { const P0 = SP[T.id].flour; if (s.r) sp(ctx, T, 'flour', s.x, s.y, (s.r * 2.2) / P0.w, 0, (s.r * 2.2) / P0.h); else sp(ctx, T, 'flour', s.x + s.w / 2, s.y + s.h / 2, (s.w * 1.1) / P0.w, 0, (s.h * 1.1) / P0.h); continue; }
      ctx.fillStyle = T.slow;
      if (s.r) blob(ctx, s.x, s.y, s.r); else { ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 18); }
      ctx.fill(); ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = px(1.5); ctx.stroke();
    }
    for (const s of h.slopes) {
      if (s.belt) continue;   // conveyor belts scroll in the live layer
      if (G(T).slope && G(T).slope(ctx, s, px, T, API)) continue;
      if (T.id === 'choc' && has(T, 'ribbon')) { ribbon(ctx, s, T); continue; }
      ctx.fillStyle = T.slope; ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 10); ctx.fill();
    }
    ctx.restore();
  }
  // the brave-line crossings: a pair of chopsticks, a narrow cobbled path, a snowy log (flat, one brown outline)
  function plainBridge(ctx, br, px) {
    const long = br.h > br.w, L = long ? br.h : br.w, Wd = long ? br.w : br.h;
    ctx.save(); ctx.translate(br.x + br.w / 2, br.y + br.h / 2); if (long) ctx.rotate(Math.PI / 2);
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (br.sticks) {
      for (const y of [-Wd * 0.22, Wd * 0.22]) {
        ctx.beginPath(); ctx.moveTo(-L / 2 - 4, y - 3.5); ctx.lineTo(L / 2 + 4, y - 2); ctx.lineTo(L / 2 + 4, y + 2); ctx.lineTo(-L / 2 - 4, y + 3.5); ctx.closePath();
        ctx.fillStyle = '#e2b77c'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.rect(-L / 2 - 4, y - 3.5, 14, 7); ctx.fillStyle = '#c9573f'; ctx.fill(); ctx.stroke();
      }
    } else if (br.cobble) {
      ctx.beginPath(); ctx.roundRect(-L / 2, -Wd / 2, L, Wd, 6); ctx.fillStyle = 'rgba(122,78,50,.18)'; ctx.fill();
      const n = Math.max(2, Math.round(L / 18));
      for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * (L / n); ctx.beginPath(); ctx.ellipse(x, (i % 2 ? 1 : -1) * Wd * 0.1, L / n * 0.48, Wd * 0.42, 0, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#cfc6b8' : '#bdb3a4'; ctx.fill(); ctx.stroke(); }
    } else {
      ctx.beginPath(); ctx.roundRect(-L / 2, -Wd / 2, L, Wd, Wd / 2); ctx.fillStyle = '#9a6a45'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-L / 2 + 4, -Wd / 2 + 2, L - 8, Wd * 0.38, Wd * 0.19); ctx.fillStyle = '#fbfdff'; ctx.fill();
      for (const x of [-L / 2 + Wd / 2, L / 2 - Wd / 2]) { ctx.beginPath(); ctx.ellipse(x, 0, Wd * 0.3, Wd * 0.46, 0, 0, Math.PI * 2); ctx.fillStyle = '#d9a874'; ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
  // a ribbon slope: the artist's ribbon tiled along the push, its arrows showing the way
  function ribbon(ctx, s, T) {
    const ang = Math.atan2(s.ay, s.ax), along = Math.abs(Math.cos(ang)) > 0.7, L = along ? s.w : s.h, Wd = along ? s.h : s.w;
    ctx.save(); ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
    ctx.rotate(along ? (s.ax < 0 ? Math.PI : 0) : (s.ay < 0 ? -Math.PI / 2 : Math.PI / 2));
    // one repeating fill, not tiles side by side, so no seams show between the tiles
    const pat = ribbon.pat || (ribbon.pat = ctx.createPattern(SP.choc.ribbon.im, 'repeat-x'));
    ctx.scale(1, Wd / 28); ctx.translate(-L / 2, -14); ctx.fillStyle = pat; ctx.fillRect(0, 3, L, 22);
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(L, 3); ctx.moveTo(0, 25); ctx.lineTo(L, 25); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
  }

  // ---------------- rails (open edges get none) ----------------
  function rails(ctx, h, T, px) {
    const W = T.railW || 20, n = h.course.length;
    if (h.edges.slice(0, n).every((e) => !e.open)) {
      if (T.id === 'tea') scallops(ctx, h, T, px);
      poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = W + px(4); ctx.stroke();
      ctx.strokeStyle = T.rail; ctx.lineWidth = W; ctx.stroke();
      bolts(ctx, h, T, px);
      return;
    }
    for (let i = 0; i < n; i++) {
      const e = h.edges[i]; if (e.open) continue;
      ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[2], e[3]);
      ctx.strokeStyle = OUT; ctx.lineWidth = W + px(4); ctx.stroke(); ctx.strokeStyle = T.rail; ctx.lineWidth = W; ctx.stroke();
    }
    bolts(ctx, h, T, px);
  }
  // the artist's rail pieces laid along each railed side, just outside the course edge, with a round cap at each corner
  function sprRails(ctx, h, T, px) {
    const n = h.course.length, E = h.edges.slice(0, n), st = SP[T.id]['rail-straight'], cap = SP[T.id]['rail-end'];
    const outN = (e) => { const a = Math.atan2(e[3] - e[1], e[2] - e[0]); let nx = Math.sin(a), ny = -Math.cos(a); if (P().inPoly(h.course, (e[0] + e[2]) / 2 + nx * 4, (e[1] + e[3]) / 2 + ny * 4)) { nx = -nx; ny = -ny; } return [nx, ny]; };
    E.forEach((e) => {
      if (e.open) return;
      const L = Math.hypot(e[2] - e[0], e[3] - e[1]), [nx, ny] = outN(e);
      ctx.save(); ctx.translate(e[0] + nx * 9, e[1] + ny * 9); ctx.rotate(Math.atan2(e[3] - e[1], e[2] - e[0]));
      for (let x = 0; x < L - 0.5; x += 96) { const w = Math.min(96, L - x); ctx.drawImage(st.im, 0, 0, w * (st.w / 96), st.h, x, -9, w, 18); }
      ctx.restore();
    });
    if (cap) E.forEach((e, i) => {
      const prev = E[(i + n - 1) % n]; if (e.open && prev.open) return;
      const [ax, ay] = outN(e), [bx, by] = outN(prev); let mx = ax + bx, my = ay + by; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      ctx.drawImage(cap.im, e[0] + mx * 9 - 11, e[1] + my * 9 - 11, 22, 22);
    });
    poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();
  }
  // little cream bolts along the outer half of each railed side (the train station's look; gold dots on the box)
  function bolts(ctx, h, T, px) {
    if (!T.bolt) return;
    for (const e of h.edges.slice(0, h.course.length)) {
      if (e.open) continue;
      const L = Math.hypot(e[2] - e[0], e[3] - e[1]); if (L < 50) continue;
      const ang = Math.atan2(e[3] - e[1], e[2] - e[0]); let nx = Math.sin(ang), ny = -Math.cos(ang);
      if (P().inPoly(h.course, (e[0] + e[2]) / 2 + nx * 4, (e[1] + e[3]) / 2 + ny * 4)) { nx = -nx; ny = -ny; }
      const n = Math.max(1, Math.round(L / 90));
      for (let k = 0; k < n; k++) {
        const q = (k + 0.5) / n; circ(ctx, e[0] + (e[2] - e[0]) * q + nx * 4, e[1] + (e[3] - e[1]) * q + ny * 4, 2.3);
        ctx.fillStyle = T.bolt; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = OUT; ctx.stroke();
      }
    }
  }
  // the tea party's tablecloth: a scalloped edge hanging outside the rail (Jaime's pick)
  function scallops(ctx, h, T, px) {
    ctx.fillStyle = T.railHi; ctx.strokeStyle = OUT; ctx.lineWidth = px(2);
    for (const e of h.edges.slice(0, h.course.length)) {
      const L = Math.hypot(e[2] - e[0], e[3] - e[1]), n = Math.max(1, Math.round(L / 22)), ang = Math.atan2(e[3] - e[1], e[2] - e[0]);
      let nx = Math.sin(ang), ny = -Math.cos(ang);
      if (P().inPoly(h.course, (e[0] + e[2]) / 2 + nx * 4, (e[1] + e[3]) / 2 + ny * 4)) { nx = -nx; ny = -ny; }
      const out = Math.atan2(ny, nx);
      for (let k = 0; k < n; k++) {
        const q = (k + 0.5) / n, x = e[0] + (e[2] - e[0]) * q + nx * 10, y = e[1] + (e[3] - e[1]) * q + ny * 10;
        ctx.beginPath(); ctx.arc(x, y, L / n / 2 + 0.5, out - Math.PI / 2, out + Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }

  // ---------------- the still layer ----------------
  // ---- glow-ups: each world can bring its own setting and art in js/glow/<id>.js (KIT_ART.glow[id] = { ... }).
  // Every hook is optional; a hook that returns true replaces the plain drawing of that piece. Art only: no hook
  // changes a collision shape, a hole or a tip (golf glow-up, 2026-12-26).
  //   setting(ctx, h, px, T, api)       under everything: the world around the course (whole 360 x 600 board)
  //   props(h, props) -> props          the hole's edge props, replaced or varied per hole
  //   prop(ctx, pr, px, T, api)         one prop drawn by hand
  //   drop(ctx, dr, px, T, api)         a gap or water inside the course
  //   slow(ctx, s, px, T, api)          a slow patch (caramel, moss, flour...)
  //   slope(ctx, s, px, T, api)         a slope's still drawing (shallows, ramps)
  //   block(ctx, b, px, T, api)         a wall bar
  //   bumper(ctx, c, t, px, T, api)     a bumper (live layer)
  //   over(ctx, h, px, T, api)          on top of the static layer
  //   live(ctx, S, px, reduced, T, api) on top of the live layer (gentle movement in the setting)
  const GLOW = {};
  const G = (T) => GLOW[T.id] || {};
  // layout(h): helpers for placing setting props only where the course leaves room (as the Cuckoo Workshop does):
  //   free(x, y, m)        off the course, at least m from its edge (rails included), inside the board
  //   fits(x0, y0, x1, y1, m)  a free box, not over anything placed already (it is then marked taken)
  //   place(w, hh, draw, m)    a random free spot for a w x hh piece; draw(x, y) there; null if none fits
  //   rnd()                a random number seeded by the hole's name, so each hole keeps its own layout
  function segD(x, y, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)); return Math.hypot(x - ax - dx * t, y - ay - dy * t); }
  function layout(h, keep) {
    const C = h.course, taken = [], avoid = keep || [];
    const near = (x, y) => { let d = 1e9; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; d = Math.min(d, segD(x, y, a[0], a[1], b[0], b[1])); } return d; };
    const free = (x, y, m = 18) => x > 6 && y > 6 && x < 354 && y < 594 && !P().inPoly(C, x, y) && near(x, y) >= m && !avoid.some(([ax, ay, r]) => Math.hypot(x - ax, y - ay) < r);
    const fits = (x0, y0, x1, y1, m = 18) => {
      if (taken.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1])) return false;
      for (let x = x0; x <= x1 + 0.1; x += Math.max(4, (x1 - x0) / 6)) for (let y = y0; y <= y1 + 0.1; y += Math.max(4, (y1 - y0) / 6)) if (!free(x, y, m)) return false;
      taken.push([x0, y0, x1, y1]); return true;
    };
    let seed = 7; for (const ch of h.name || 'x') seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const place = (w, hh, draw, m = 18) => {
      const spots = []; for (let y = 8; y + hh < 592; y += 8) for (let x = 8; x + w < 352; x += 8) spots.push([x, y]);
      for (let n = 0; n < 400 && spots.length; n++) { const i = Math.floor(rnd() * spots.length), [x, y] = spots[i]; spots.splice(i, 1); if (fits(x, y, x + w, y + hh, m)) { draw(x, y); return [x, y]; } }
      return null;
    };
    return { free, fits, place, rnd, near, taken };
  }
  const API = { SP, OUT, TAU, poly, circ, rng, bbox, layout, inPoly: (C, x, y) => P().inPoly(C, x, y), sp: (ctx, T, k, x, y, s, rot, sy) => sp(ctx, T, k, x, y, s, rot, sy), has: (T, k) => has(T, k) };
  function drawStatic(ctx, h, px, T) {
    if (waiting(T)) return;
    if (G(T).setting) G(T).setting(ctx, h, px, T, API);
    drawStatic0(ctx, h, px, T);
    if (G(T).over) G(T).over(ctx, h, px, T, API);
  }
  function drawStatic0(ctx, h, px, T) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const d = h.decor || {};
    for (const pr of d.back || []) sp(ctx, T, pr.k, pr.x, pr.y, pr.s || 1, pr.rot || 0);   // behind the course (battlements, windows)
    if (T.sprRail && has(T, 'rail-straight')) { floor(ctx, h, T, px); sprRails(ctx, h, T, px); }
    else { rails(ctx, h, T, px); floor(ctx, h, T, px); }
    for (const dr of h.drops) {   // water, a track bed, or a gap inside the course
      if (G(T).drop && G(T).drop(ctx, dr, px, T, API)) continue;
      if (T.gap) {   // the treetop: cut the branch away so the leaves below show through
        ctx.save(); ctx.globalCompositeOperation = 'destination-out'; poly(ctx, dr); ctx.fill(); ctx.restore();
        continue;
      }
      if (T.moat) {   // the castle moat: the artist's water, tiled along it
        const b = bbox(dr), P0 = SP[T.id] && SP[T.id].moat;
        poly(ctx, dr); ctx.fillStyle = '#8fc8ee'; ctx.fill();
        if (P0) { ctx.save(); poly(ctx, dr); ctx.clip(); const hz = b.x1 - b.x0 >= b.y1 - b.y0, L = hz ? b.x1 - b.x0 : b.y1 - b.y0, th = hz ? b.y1 - b.y0 : b.x1 - b.x0;
          ctx.translate(hz ? b.x0 : b.x1, hz ? (b.y0 + b.y1) / 2 : b.y0); if (!hz) ctx.rotate(Math.PI / 2);
          for (let x = 0; x < L; x += 48) ctx.drawImage(P0.im, x, -th / 2, 48, th); ctx.restore(); }
        poly(ctx, dr); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        continue;
      }
      if (T.bed) {
        poly(ctx, dr); ctx.fillStyle = T.bed; ctx.fill();
        ctx.save(); poly(ctx, dr); ctx.clip(); const b = bbox(dr), r = rng(5 + (b.x0 | 0));
        ctx.fillStyle = T.bed2; for (let i = 0; i < (b.x1 - b.x0) * (b.y1 - b.y0) / 120; i++) { circ(ctx, b.x0 + r() * (b.x1 - b.x0), b.y0 + r() * (b.y1 - b.y0), 1 + r() * 1.4); ctx.fill(); }
        ctx.restore(); poly(ctx, dr); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        continue;
      }
      poly(ctx, dr); ctx.fillStyle = T.water || '#bfe3f7'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.save(); poly(ctx, dr); ctx.clip(); ctx.strokeStyle = T.water2 || '#d8eefa'; ctx.lineWidth = px(2.4);
      const b = bbox(dr);
      for (let y = b.y0 + 14, row = 0; y < b.y1; y += 22, row++) for (let x = b.x0 + (row % 2) * 20; x < b.x1; x += 44) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 7, y - 5, x + 14, y); ctx.quadraticCurveTo(x + 21, y + 5, x + 28, y); ctx.stroke(); }
      ctx.restore();
    }
    if (d.tracks) for (const tr of d.tracks) track(ctx, tr, T, px, h);
    for (const ln of d.lanes || []) {   // the harbour's marked boat lane (over the sea)
      const P0 = SP[T.id] && SP[T.id].lane; if (!P0) continue;
      const [ax, ay, bx, by] = ln, L = Math.hypot(bx - ax, by - ay);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax)); ctx.globalAlpha = 0.85;
      for (let x = 0; x < L; x += 48) ctx.drawImage(P0.im, 0, 0, Math.min(48, L - x), 64, x, -32, Math.min(48, L - x), 64);
      ctx.restore();
    }
    if (d.carpet) {
      const c = d.carpet; ctx.beginPath(); ctx.roundRect(c[0], c[1], c[2], c[3], 8); ctx.fillStyle = T.carpet; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.strokeStyle = T.brass; ctx.setLineDash([2, 6]); ctx.beginPath(); ctx.roundRect(c[0] + 6, c[1] + 6, c[2] - 12, c[3] - 12, 5); ctx.stroke(); ctx.setLineDash([]);
    }
    if (d.ring) { circ(ctx, d.ring[0], d.ring[1], d.ring[2]); ctx.strokeStyle = T.ring || T.railHi; ctx.lineWidth = 6; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; }
    for (const w of h.wells) {
      if (T.id === 'tea' && sp(ctx, T, 'saucer', w.x, w.y, w.r / 46)) { /* the artist's saucer */ }
      else if (T.id === 'space' && w.crater && sp(ctx, T, w.r < 30 ? 'crater-small' : 'crater', w.x, w.y, w.r / (w.r < 30 ? 30 : 48))) { /* a crater */ }
      else if (T.id === 'space' && has(T, 'gravity-ring')) { /* the gravity ring turns in the live layer */ }
      else if (T.id === 'tea') {        // a saucer
        circ(ctx, w.x, w.y, w.r); ctx.fillStyle = T.saucer; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, w.x, w.y, w.r * 0.62); ctx.strokeStyle = T.rail; ctx.lineWidth = px(3); ctx.stroke();
      } else if (w.g < 0) {        // a little hill
        for (let k = 3; k >= 1; k--) { circ(ctx, w.x, w.y, (w.r * k) / 3); ctx.fillStyle = k % 2 ? T.floor2 : T.floor; ctx.fill(); }
      } else if (T.id === 'space' && !w.crater) {   // a planet's pull, soft dotted rings
        ctx.setLineDash([3, 8]); ctx.lineWidth = px(2);
        for (let k = 1; k <= 3; k++) { circ(ctx, w.x, w.y, (w.r * k) / 3); ctx.strokeStyle = 'rgba(205,214,255,' + (0.55 - k * 0.12) + ')'; ctx.stroke(); }
        ctx.setLineDash([]);
      } else {                     // a crater or bowl
        circ(ctx, w.x, w.y, w.r); ctx.fillStyle = T.floor2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = T.plank; ctx.stroke();
        circ(ctx, w.x, w.y, w.r * 0.55); ctx.fillStyle = T.plank; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    for (const w of h.swirls || []) if (!sp(ctx, T, 'mixer', w.x, w.y, w.r / 55) && !sp(ctx, T, 'helter-skelter', w.x, w.y, w.r / 55, w.dir < 0 ? Math.PI : 0)) {
      circ(ctx, w.x, w.y, w.r); ctx.fillStyle = T.slope || T.floor2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    if (T.id === 'space' && has(T, 'rocket-pad')) sp(ctx, T, 'rocket-pad', h.cup[0], h.cup[1], (P().PH.CUP + 12) / 30);
    for (const bt of (h.decor && h.decor.bunting) || []) {   // bunting strung along the top
      ctx.save(); ctx.translate(bt[0], bt[1]); for (let x = 0; x < bt[2] - 1; x += 96) sp(ctx, T, 'bunting', x, 0, Math.min(1, (bt[2] - x) / 96)); ctx.restore();
    }
    for (const tl of h.tiles) {    // stained-glass tiles
      if (tl.cell) continue;   // a cell of a glass floor: drawn with the floor
      const gk = glassKey(tl);
      if (gk && sp(ctx, T, gk, tl.x + tl.w / 2, tl.y + tl.h / 2, tl.s || 1)) continue;
      ctx.beginPath(); ctx.roundRect(tl.x, tl.y, tl.w, tl.h, 5); ctx.fillStyle = (T.glass || ['#8fc8ee'])[(tl.note || 0) % 5]; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tl.x + 3, tl.y + 3); ctx.lineTo(tl.x + tl.w - 3, tl.y + tl.h - 3); ctx.moveTo(tl.x + tl.w - 3, tl.y + 3); ctx.lineTo(tl.x + 3, tl.y + tl.h - 3); ctx.lineWidth = px(1.4); ctx.stroke();
    }
    for (const tn of h.tunnels) {
      if (has(T, 'tunnel') || has(T, 'oven')) {   // the opening faces down in the art: turn it to face the way in, and the way out
        const s = (tn.r * 2.2) / 44, fa = tn.fa != null ? tn.fa : Math.PI / 2, fo = tn.out != null ? tn.out : -Math.PI / 2;
        const tk = has(T, 'tunnel') ? 'tunnel' : 'oven', ts = tk === 'oven' ? (tn.r * 2.6) / 80 : s;
        sp(ctx, T, tk, tn.ax - Math.cos(fa) * tn.r * 1.0, tn.ay - Math.sin(fa) * tn.r * 1.0, ts, fa - Math.PI / 2);
        sp(ctx, T, tk, tn.bx - Math.cos(fo) * tn.r * 1.0, tn.by - Math.sin(fo) * tn.r * 1.0, tk === 'oven' ? (tn.r * 2.6) / 80 : s, fo - Math.PI / 2);
      } else { arch(ctx, tn.ax, tn.ay, tn.r, T, px, false); arch(ctx, tn.bx, tn.by, tn.r, T, px, true); }
      exitArrow(ctx, tn, px);
    }
    for (const br of h.bridges || []) {   // a leaf laid across a gap
      if (br.period || br.run != null) continue;   // drawbridges move: drawn live (and the attic's plank bridges, by the world)
      if (br.sticks || br.cobble || br.log) { plainBridge(ctx, br, px); continue; }   // chopsticks, a stone path, a frozen log (golf rework)
      if (!sp(ctx, T, T.bridge || 'leaf-bridge', br.x + br.w / 2, br.y + br.h / 2, Math.max(br.w, br.h) / 112, br.h > br.w ? Math.PI / 2 : 0, Math.min(br.w, br.h) / 52)) {
        ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 12); ctx.fillStyle = '#7cc46a'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      }
    }
    if (T.look && T.look.static) T.look.static(ctx, h, px, T, LOOK);
    for (const pr of (G(T).props ? G(T).props(h, d.props || []) : d.props || [])) { if (G(T).prop && G(T).prop(ctx, pr, px, T, API)) continue; ctx.save(); ctx.translate(pr.x, pr.y); if (pr.flip) ctx.scale(-1, 1); sp(ctx, T, pr.k, 0, 0, pr.s || 1, pr.rot || 0); ctx.restore(); }
    for (const gl of d.glass || []) {   // a diamond-lattice glass floor, clipped to its shape, with a 2-unit outline
      const P0 = SP[T.id] && SP[T.id].lattice; if (!P0) continue;
      ctx.save(); poly(ctx, gl); ctx.clip(); const b = bbox(gl);
      for (let y = b.y0; y < b.y1; y += 120) for (let x = b.x0; x < b.x1; x += 80) ctx.drawImage(P0.im, x, y, 80, 120);
      ctx.restore(); poly(ctx, gl); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    poly(ctx, h.course); ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();
    for (const b of h.blocks) if (!(G(T).block && G(T).block(ctx, b, px, T, API))) block(ctx, b, T, px);
    for (const q of h.sugar || []) { if (T.id === 'bakery') { const P0 = SP[T.id] && SP[T.id][q.k]; if (P0) sp(ctx, T, q.k, q.x, q.y, (q.w + 4) / P0.w, 0, (q.h + 4) / P0.h); } else sp(ctx, T, q.k, q.x, q.y, q.k === 'sugar-cube' ? q.w / 24 : q.w / 50); }   // sugar cubes over their blocks
    if (d.lid) { const l = d.lid; if (!sp(ctx, T, 'lid', l[0] + l[2] / 2, l[1] + l[3] / 2, l[2] / 212, l[4] || 0, l[3] / 152)) lid(ctx, l, T, px); }
    if (!A().spr(ctx, 'tee', h.tee[0], h.tee[1], 0.68)) { ctx.beginPath(); ctx.roundRect(h.tee[0] - 17, h.tee[1] - 11, 34, 22, 7); ctx.fillStyle = T.floor2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = T.plank; ctx.stroke(); }
    const C = P().PH.CUP;
    const LC = T.look && T.look.cup;
    if (LC) { if (!sp(ctx, T, LC.k, h.cup[0], h.cup[1], (C * 2 + 2) / (LC.hole || 26)) && LC.draw) LC.draw(ctx, h.cup[0], h.cup[1], C, T, px, LOOK); }
    else if (T.id === 'choc' && sp(ctx, T, 'paper-cup', h.cup[0], h.cup[1], (C + 9) / 25)) { /* the artist's paper cup */ }
    else if (T.id === 'bakery' && sp(ctx, T, 'donut-cup', h.cup[0], h.cup[1], (C * 2 + 2) / 26)) { /* the cup in a ring doughnut */ }
    else if (T.id === 'bakery') {   // stand-in doughnut until the art lands
      circ(ctx, h.cup[0], h.cup[1], C + 15); ctx.fillStyle = '#d99a52'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      circ(ctx, h.cup[0], h.cup[1], C + 11); ctx.fillStyle = T.glaze; ctx.fill();
      ['#e8694f', '#9bd583', '#fffaf3', '#8fc8ee'].forEach((c, i) => { for (let j = 0; j < 2; j++) { const a = i * 1.6 + j * 3.1; ctx.save(); ctx.translate(h.cup[0] + Math.cos(a) * (C + 6), h.cup[1] + Math.sin(a) * (C + 6)); ctx.rotate(a * 2); ctx.fillStyle = c; ctx.fillRect(-2.5, -1, 5, 2); ctx.restore(); } });
    }
    else if (T.id === 'tea' && sp(ctx, T, 'cup-saucer', h.cup[0], h.cup[1], (C + 9) / 25)) { /* the ball drops into a teacup */ }
    else if (T.id === 'tree' && sp(ctx, T, 'knothole', h.cup[0], h.cup[1], (C + 9) / 25)) { /* a knothole in the branch */ }
    else if (T.id === 'choc') {         // every cup is a paper sweet cup
      circ(ctx, h.cup[0], h.cup[1], C + 8); ctx.fillStyle = T.paper; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.lineWidth = px(1.2);
      for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; ctx.beginPath(); ctx.moveTo(h.cup[0] + Math.cos(a) * (C + 2), h.cup[1] + Math.sin(a) * (C + 2)); ctx.lineTo(h.cup[0] + Math.cos(a) * (C + 7), h.cup[1] + Math.sin(a) * (C + 7)); ctx.stroke(); }
    }
    if (!A().spr(ctx, 'cup', h.cup[0], h.cup[1], C / 15)) { circ(ctx, h.cup[0], h.cup[1], C); ctx.fillStyle = T.cup; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  // an oven conveyor belt: the artist's belt tiled along the push and scrolling that way (or a plain stand-in belt)
  function belt(ctx, s, T, px, t) {
    const ang = Math.atan2(s.ay, s.ax), along = Math.abs(Math.cos(ang)) > 0.7, L = along ? s.w : s.h, Wd = along ? s.h : s.w;
    const bk = s.k || (T.look && T.look.belt) || 'conveyor', P0 = SP[T.id] && SP[T.id][bk], rep = P0 ? (T.look && T.look.beltRep) || 24 : 24;
    const sp0 = Math.hypot(s.ax, s.ay), off = ((t * Math.min(60, sp0 * 0.25)) % rep + rep) % rep;
    ctx.save(); ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
    ctx.rotate(along ? (s.ax < 0 ? Math.PI : 0) : (s.ay < 0 ? -Math.PI / 2 : Math.PI / 2));
    ctx.beginPath(); ctx.rect(-L / 2, -Wd / 2, L, Wd); ctx.save(); ctx.clip();
    if (P0) { const tw = P0.w * (Wd / P0.h); for (let x = -L / 2 - tw + off; x < L / 2; x += tw) ctx.drawImage(P0.im, x, -Wd / 2, tw, Wd); }
    else {
      ctx.fillStyle = T.slope; ctx.fillRect(-L / 2, -Wd / 2, L, Wd);
      ctx.strokeStyle = T.chevron; ctx.lineWidth = px(3); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let x = -L / 2 - 48 + off; x < L / 2 + 24; x += 24) { ctx.beginPath(); ctx.moveTo(x - 5, -Wd * 0.22); ctx.lineTo(x + 3, 0); ctx.lineTo(x - 5, Wd * 0.22); ctx.stroke(); }
    }
    ctx.restore();
    const cap = SP[T.id] && SP[T.id][bk + '-end'];
    if (cap) { ctx.drawImage(cap.im, L / 2 - 12, -Wd / 2, 12, Wd); ctx.save(); ctx.rotate(Math.PI); ctx.drawImage(cap.im, L / 2 - 12, -Wd / 2, 12, Wd); ctx.restore(); }   // the right end, and turned round for the left
    else if (!T.look || T.look.beltCaps !== false) { ctx.fillStyle = '#9a9187'; [-L / 2, L / 2 - 6].forEach((x) => { ctx.beginPath(); ctx.roundRect(x, -Wd / 2, 6, Wd, 3); ctx.fill(); }); }
    ctx.beginPath(); ctx.rect(-L / 2, -Wd / 2, L, Wd); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
  }
  const GLASS = ['ruby', 'amber', 'emerald', 'sapphire', 'cream'];
  const glassKey = (tl) => tl.panel ? 'lattice-panel' : tl.pane ? 'pane-' + GLASS[(tl.note || 0) % 5] : tl.glass ? 'glass-' + GLASS[(tl.note || 0) % 4] : null;
  function track(ctx, tr, T, px, h) {
    if (has(T, 'track')) {
      const P0 = SP[T.id].track; ctx.save(); if (h) { poly(ctx, h.course); ctx.clip(); }
      for (let i = 0; i < tr.length - 1; i++) {
        const [ax, ay] = tr[i], [bx, by] = tr[i + 1], L = Math.hypot(bx - ax, by - ay);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax));
        for (let x = 0; x < L; x += 48) ctx.drawImage(P0.im, 0, 0, Math.min(48, L - x), 44, x, -22, Math.min(48, L - x), 44);
        ctx.restore();
      }
      ctx.restore(); return;
    }
    for (let i = 0; i < tr.length - 1; i++) {
      const [ax, ay] = tr[i], [bx, by] = tr[i + 1], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
      for (let dd = 6; dd < L; dd += 16) { const x = ax + ux * dd, y = ay + uy * dd; ctx.beginPath(); ctx.moveTo(x - uy * 14, y + ux * 14); ctx.lineTo(x + uy * 14, y - ux * 14); ctx.strokeStyle = T.sleeper; ctx.lineWidth = 6; ctx.stroke(); }
    }
    for (const off of [-8, 8]) {
      ctx.beginPath();
      tr.forEach(([x, y], i) => { const [ax, ay] = tr[Math.max(0, i - 1)], [bx, by] = tr[Math.min(tr.length - 1, i + 1)], L = Math.hypot(bx - ax, by - ay) || 1; const X = x - ((by - ay) / L) * off, Y = y + ((bx - ax) / L) * off; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.strokeStyle = T.track; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  // a little flat arrow on the floor just past a tunnel's way out, pointing the way the ball comes out (fair aces, 2026-12-27)
  function exitArrow(ctx, tn, px) {
    const a = tn.out != null ? tn.out : -Math.PI / 2, d = tn.r + 13;
    ctx.save(); ctx.translate(tn.bx + Math.cos(a) * d, tn.by + Math.sin(a) * d); ctx.rotate(a); ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(-6, -2.6); ctx.lineTo(1, -2.6); ctx.lineTo(1, -6.5); ctx.lineTo(8, 0); ctx.lineTo(1, 6.5); ctx.lineTo(1, 2.6); ctx.lineTo(-6, 2.6); ctx.closePath();
    ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function arch(ctx, x, y, r, T, px, exit) {
    circ(ctx, x, y, r + 6); ctx.fillStyle = T.block; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
    circ(ctx, x, y, r); ctx.fillStyle = '#3d2b20'; ctx.fill();
    if (exit) { circ(ctx, x, y, r * 0.5); ctx.fillStyle = 'rgba(255,244,220,.28)'; ctx.fill(); }
  }
  function block(ctx, b, T, px) {
    const bb = bbox(b);
    if (T.id === 'choc' && Math.min(bb.x1 - bb.x0, bb.y1 - bb.y0) <= 14) {   // a gold divider with round knobs on the ends
      const hz = bb.x1 - bb.x0 > bb.y1 - bb.y0, r = Math.min(bb.x1 - bb.x0, bb.y1 - bb.y0) / 2;
      ctx.beginPath(); ctx.roundRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0, r); ctx.fillStyle = T.railHi; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      for (const [x, y] of hz ? [[bb.x0 + r, (bb.y0 + bb.y1) / 2], [bb.x1 - r, (bb.y0 + bb.y1) / 2]] : [[(bb.x0 + bb.x1) / 2, bb.y0 + r], [(bb.x0 + bb.x1) / 2, bb.y1 - r]]) { circ(ctx, x, y, r + 3); ctx.fillStyle = T.rail; ctx.fill(); ctx.stroke(); }
      return;
    }
    if (T.id === 'choc') return;   // the lid is drawn over its block
    if (b.sugar && has(T, b.sugar)) { sp(ctx, T, b.sugar, (bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2, b.sugar === 'sugar-cube' ? (bb.x1 - bb.x0) / 24 : (bb.x1 - bb.x0) / 50); return; }
    poly(ctx, b); ctx.fillStyle = T.block; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    if (T.id === 'tea') { ctx.fillStyle = '#e6dccb'; for (let x = bb.x0 + 6; x < bb.x1 - 3; x += 9) for (let y = bb.y0 + 6; y < bb.y1 - 3; y += 9) { circ(ctx, x, y, 1); ctx.fill(); } }
    else if (T.id === 'castle') { ctx.strokeStyle = T.blockTop; ctx.lineWidth = px(1.5); for (let y = bb.y0 + 12; y < bb.y1 - 2; y += 12) { ctx.beginPath(); ctx.moveTo(bb.x0 + 2, y); ctx.lineTo(bb.x1 - 2, y); ctx.stroke(); } }
    else if (T.id === 'choc' && bb.x1 - bb.x0 > 6 && bb.y1 - bb.y0 > 6) { ctx.strokeStyle = T.railHi; ctx.lineWidth = px(2); ctx.beginPath(); ctx.roundRect(bb.x0 + 2.5, bb.y0 + 2.5, bb.x1 - bb.x0 - 5, bb.y1 - bb.y0 - 5, 2); ctx.stroke(); }
  }
  function lid(ctx, l, T, px) {   // the chocolate box's lid, propped half open along one side
    ctx.beginPath(); ctx.roundRect(l[0], l[1], l[2], l[3], 10); ctx.fillStyle = '#c4574a'; ctx.fill(); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(l[0] + 8, l[1] + 8, l[2] - 16, l[3] - 16, 6); ctx.strokeStyle = T.railHi; ctx.lineWidth = px(2.2); ctx.stroke();
  }

  // ---------------- the live layer ----------------
  let cadSd = 1;   // which side of the cup the caddie stands (the rocket waits on the other)
  function drawLive(ctx, S, px, reduced, T) {
    if (waiting(T)) return;
    drawLive0(ctx, S, px, reduced, T);
    if (G(T).live) G(T).live(ctx, S, px, reduced, T, API);
  }
  function drawLive0(ctx, S, px, reduced, T) {
    const h = S.h, t = S.t; S0 = S; S0T = T;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of h.slopes) {
      if (T.id === 'choc' && has(T, 'ribbon')) {   // the ribbon's arrows: cream chevrons sliding the way it pushes, brighter as it catches the ball
        const ang = Math.atan2(s.ay, s.ax), o = reduced ? 0 : (t * 42) % 30, k = s.hitT != null ? Math.max(0, 1 - (t - s.hitT) / 0.8) : 0;
        ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();
        ctx.strokeStyle = `rgba(255,246,228,${0.55 + 0.4 * k})`; ctx.lineWidth = px(3 + 1.5 * k);
        const cx = s.x + s.w / 2, cy = s.y + s.h / 2, R = Math.hypot(s.w, s.h) / 2 + 30;
        ctx.translate(cx, cy); ctx.rotate(ang);
        for (let gx = -R + o; gx < R; gx += 30) { ctx.beginPath(); ctx.moveTo(gx - 5, -8); ctx.lineTo(gx + 3, 0); ctx.lineTo(gx - 5, 8); ctx.stroke(); }
        ctx.restore(); continue;
      }
      if (has(T, 'wave')) {   // the harbour's wave chevrons drift the way the water pushes
        const ang = Math.atan2(s.ay, s.ax), o = reduced ? 0 : (t * 16) % 48;
        ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();   // square ends, so the shallows meet the rails
        ctx.fillStyle = 'rgba(143,200,238,.25)'; ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.translate(s.x + s.w / 2, s.y + s.h / 2); ctx.rotate(ang);
        const R = Math.hypot(s.w, s.h) / 2 + 48;
        for (let gx = -R; gx < R; gx += 48) for (let gy = -R, row = 0; gy < R; gy += 34, row++) sp(ctx, T, 'wave', gx + o + (row % 2) * 24, gy, 0.8);
        ctx.restore(); continue;
      }
      const ang = Math.atan2(s.ay, s.ax), o = reduced ? 0 : ((t * 14) % 10) - 5;
      ctx.save(); ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 10); ctx.clip();
      ctx.strokeStyle = T.chevron; ctx.lineWidth = px(3);
      for (let gx = s.x + 18; gx < s.x + s.w; gx += 34) for (let gy = s.y + 18; gy < s.y + s.h; gy += 30) {
        ctx.save(); ctx.translate(gx + Math.cos(ang) * o, gy + Math.sin(ang) * o); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(3, 0); ctx.lineTo(-5, 7); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    }
    for (const s of h.slopes) if (s.belt) belt(ctx, s, T, px, reduced ? 0 : t);
    if (T.id === 'bakery') for (const w of h.swirls || []) {   // the whisk turns over the mixer bowl
      const a = reduced ? 0 : t * 1.4 * (w.dir || 1);
      if (!sp(ctx, T, 'whisk', w.x, w.y, w.r / 60, a)) { ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(a); ctx.lineWidth = px(2.4); ctx.strokeStyle = '#b8bfca'; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, 0, w.r * 0.42, w.r * 0.12, 0, 0, TAU); ctx.stroke(); } circ(ctx, 0, 0, 5); ctx.fillStyle = '#b8bfca'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore(); }
    }
    if (has(T, 'oven-open')) for (const tn of h.tunnels) if (tn.hitT != null && t - tn.hitT < 0.6) {   // the oven doors drop open as the ball goes through
      const fa = tn.fa != null ? tn.fa : Math.PI / 2, fo = tn.out != null ? tn.out : -Math.PI / 2, ts = (tn.r * 2.6) / 80;
      sp(ctx, T, 'oven-open', tn.ax - Math.cos(fa) * tn.r, tn.ay - Math.sin(fa) * tn.r, ts, fa - Math.PI / 2);
      sp(ctx, T, 'oven-open', tn.bx - Math.cos(fo) * tn.r, tn.by - Math.sin(fo) * tn.r, ts, fo - Math.PI / 2);
    }
    for (const tl of h.tiles) if (tl.glow && T.id === 'castle') {   // the lit frame while it rings (a flat colour change)
      const gk = glassKey(tl);
      if (tl.cell && has(T, 'lattice-lit')) { ctx.save(); ctx.globalAlpha = Math.min(1, tl.glow * 1.4); ctx.beginPath(); ctx.rect(tl.x, tl.y, tl.w, tl.h); ctx.clip(); const L = SP[T.id]['lattice-lit']; for (let y = tl.oy; y < tl.y + tl.h; y += 120) for (let x = tl.ox; x < tl.x + tl.w; x += 80) ctx.drawImage(L.im, x, y, 80, 120); ctx.restore(); }
      else if (gk && has(T, gk + '-lit')) { ctx.save(); ctx.globalAlpha = Math.min(1, tl.glow * 1.4); sp(ctx, T, gk + '-lit', tl.x + tl.w / 2, tl.y + tl.h / 2, tl.s || 1); ctx.restore(); }
      tl.glow = Math.max(0, tl.glow - 0.025);
    }
    for (const br of h.bridges || []) if (br.period) {   // drawbridges: down, half way, up
      const p = ((((t / br.period + (br.phase || 0)) % 1) + 1) % 1), dn = br.down || 0.5;
      const k = p < dn ? 'drawbridge-down' : (p < dn + 0.06 || p > 0.96) ? 'drawbridge-half' : 'drawbridge-up';
      const fromN = br.hinge !== 's', hx = br.x + br.w / 2, hy = fromN ? br.y : br.y + br.h;
      const P0 = SP[T.id] && SP[T.id][k];
      if (P0) sp(ctx, T, k, hx, hy, br.w / 64, fromN ? Math.PI : 0, (br.h + 4) / 96);
      else if (p < dn) { ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 4); ctx.fillStyle = '#b98560'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
    }
    for (const tl of h.tiles) if (tl.glow) { ctx.beginPath(); ctx.roundRect(tl.x, tl.y, tl.w, tl.h, 5); ctx.fillStyle = 'rgba(255,250,220,' + (0.55 * tl.glow) + ')'; ctx.fill(); tl.glow = Math.max(0, tl.glow - 0.025); }
    for (const m of h.movers) if (m.type === 'platform') platform(ctx, m, P().platAt(m, t), T, px);
    // signals: green while the train is in front of them, so you know when to putt
    for (const sg of (h.decor && h.decor.signals) || []) {
      const m = h.movers[sg.m], p = m && P().platAt(m, t), go = p && Math.abs(p.x - sg.at) < m.w / 2 - 14;
      if (!sp(ctx, T, go ? 'signal-go' : 'signal-stop', sg.x, sg.y, 0.8)) { circ(ctx, sg.x, sg.y - 30, 6); ctx.fillStyle = go ? '#9bd583' : '#e8694f'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
    }
    if (T.id === 'space') for (const w of h.wells) if (!w.crater && w.g > 0) {   // gravity rings turn slowly round each planet
      ctx.save(); ctx.globalAlpha = 0.8; sp(ctx, T, 'gravity-ring', w.x, w.y, w.r / 78, reduced ? 0 : t * 0.12); ctx.restore();
    }
    if (T.look && T.look.live) T.look.live(ctx, S, px, reduced, T, LOOK);
    for (const c of h.bumpers) if (!c.hide) bumper(ctx, c, t, T, px, reduced);   // hide: a prop's own solid body (the teapot), drawn as the prop
    // the caddie is drawn after the bumpers, so a pine or lantern beside the cup never stands in front of them
    const near = Math.hypot(S.ball.x - h.cup[0], S.ball.y - h.cup[1]) < 70 && S.phase === 'roll';
    const hop = S.flagHop ? Math.abs(Math.sin((1 - S.flagHop) * Math.PI * 6)) * 7 * S.flagHop : 0;
    ctx.globalAlpha = near ? 0.35 : 1;
    // the world's caddie stands by the cup (the flag flies away from them)
    const side = h.cadSide || T.caddieSide || 1, cheer = S.phase === 'sinking' || S.phase === 'card';
    const fs = 1, held = has(T, 'cad-flag');   // a caddie in the art holds the flag themselves
    const fx = h.cup[0] + 2 * fs, fy = h.cup[1] - 2 - hop;
    if (!held || h.cadAt) {   // (a caddie standing off at cadAt leaves the flag planted in the cup)
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 36); ctx.strokeStyle = OUT; ctx.lineWidth = px(3.4); ctx.stroke();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = px(1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + fs, fy - 36); ctx.lineTo(fx + 22 * fs, fy - 29); ctx.lineTo(fx + fs, fy - 22); ctx.closePath();
    ctx.fillStyle = T.flag; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    if (held) {
      const bob = cheer && !reduced ? Math.abs(Math.sin(t * 7)) * 3 : 0;
      // stand on the roomier side of the cup (mirrored if it has to swap sides)
      const xs = h.course.map((p) => p[0]), room = (sd) => Math.min(...xs.filter(() => true).map(() => 1e9), sd > 0 ? Math.max(...xs) - h.cup[0] : h.cup[0] - Math.min(...xs));
      const sd = h.cadSide || room(side) >= 52 ? side : -side; cadSd = sd;   // (a hole may pin the side: cadSide)
      const at = h.cadAt || [h.cup[0] + sd * 30, h.cup[1] + 13];   // (a hole may stand the caddie at its own spot, feet at cadAt, off a narrow lane)
      sp(ctx, T, h.cadAt && has(T, 'cad-stand') ? 'cad-stand' : cheer || h.cadAt ? 'cad-cheer' : 'cad-flag', at[0], at[1] - bob - hop, 0.22 * (sd === side ? 1 : -1), 0, 0.22);
    }
    ctx.globalAlpha = 1;
    for (const m of h.movers) if (m.type !== 'platform') mover(ctx, m, t, T, px, reduced);
    if (T.look && T.look.over) T.look.over(ctx, S, px, reduced, T, LOOK);
    if (h.decor && h.decor.beam) beam(ctx, h.decor.beam, t, reduced);
    if (T.id === 'space' && has(T, 'rocket')) {   // the rocket on its pad; it lifts off when the ball drops in
      const up = (S.phase === 'sinking' || S.phase === 'card') ? Math.max(0, (S.sinkT || 0) - 0.25) : 0, lift = up * up * 260;
      const rx = h.cup[0] - cadSd * 34, ry = h.cup[1] + 14 - lift;
      if (up > 0) { const f = 1 - 0.2 * (0.5 + 0.5 * Math.sin(t * 9)); ctx.save(); ctx.translate(rx, ry); ctx.scale(f * 0.5, f * 0.5); sp(ctx, T, 'rocket-flame', 0, 0, 1); ctx.restore(); }
      if (ry > -80) sp(ctx, T, 'rocket', rx, ry, 0.5);
    }
    const tp = h.decor && (h.decor.props || []).find((p) => p.k === 'teapot');
    if (tp && (S.phase === 'sinking' || S.phase === 'card') && has(T, 'steam')) {   // the teapot steams when the ball drops in
      const k = Math.min(1, (S.sinkT || 0) / 1.2);
      ctx.save(); ctx.globalAlpha = 0.8 * (1 - Math.max(0, k - 0.6) / 0.4); sp(ctx, T, 'steam', tp.x, tp.y - 6 - 20 * k, 0.8 + 0.2 * k); ctx.restore();
    }
  }

  // ---- worlds 11 onward bring their own look (js/worlds/<id>.js calls KIT_ART.addWorld) ----
  // look = { bumpers: { kind: { k, d, draw } }, movers: { kind: {...} }, platforms: {...}, cup: { k, hole, draw },
  //          slow: key, belt: key, static(ctx, h, px, T, LOOK), live(...), over(...) }
  // k is a sprite id (or a function of the piece); d is how many sprite units span the piece's diameter / length;
  // draw is the drawn stand-in until the artist's piece lands.
  const LOOK = {
    OUT, TAU, SP, circ: (...a) => circ(...a), poly: (...a) => poly(...a), blob: (...a) => blob(...a), has: (T, k) => has(T, k),
    sp: (ctx, T, k, x, y, s, rot, sy) => sp(ctx, T, k, x, y, s, rot, sy), phys: () => P(),
    // a plain round stand-in: fill, an inner ring, a little shine
    disc(ctx, x, y, r, fill, px, inner) {
      circ(ctx, x, y, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      if (inner) { circ(ctx, x, y, r * 0.62); ctx.fillStyle = inner; ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.6, Math.PI * 1.1, Math.PI * 1.55); ctx.strokeStyle = 'rgba(255,250,243,.8)'; ctx.lineWidth = px(2.2); ctx.stroke();
    },
    rrect(ctx, x, y, w, h, r, fill, px) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); },
  };
  function addWorld(id, theme, look) { THEMES[id] = { ...base, id, sprRail: true, ...theme, look: look || {} }; return THEMES[id]; }
  const keyOf = (L, ...a) => (typeof L.k === 'function' ? L.k(...a) : L.k);
  function lookBumper(ctx, c, t, T, px, L) {
    const st = { down: !!(c.period && !P().bumperUp(c, t)), lit: !!c.lit, hit: c.hit || 0, t };
    const k = keyOf(L, c, st), sq = st.hit > 0.25 && !st.down && has(T, k + '-squash');
    if (L.art && L.art(ctx, c, t, T, st, sp, has)) return;   // layered art that moves (the jack's head springing out)
    if (k && has(T, k)) { sp(ctx, T, sq ? k + '-squash' : k, c.x, c.y, (c.r * 2) / (L.d || 28), c.rot || 0); return; }
    ctx.save(); ctx.translate(c.x, c.y); if (!st.down) ctx.scale(1 + 0.14 * st.hit, 1 - 0.12 * st.hit);
    if (L.draw) L.draw(ctx, c, c.r, T, px, st, LOOK); else LOOK.disc(ctx, 0, 0, c.r, L.fill || T.brass, px, L.inner);
    ctx.restore();
  }
  function lookMover(ctx, m, t, T, px, reduced, L) {
    const PHY = P();
    if (m.type === 'shuttle') {
      const p = PHY.shuttleAt(m, t), len = (m.len || 0) + 2 * m.r, dir = Math.sign(p.vx * Math.cos(p.a) + p.vy * Math.sin(p.a)) || m.dir || 1; m.dir = dir;
      const step = L.step && !reduced && Math.floor(Math.hypot(p.x - m.ax, p.y - m.ay) / (L.stepLen || 8)) % 2;
      let k = keyOf(L, m, p); if (step && has(T, k + '-step')) k += '-step';
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + (L.rot || 0)); if (L.flip) ctx.scale(dir, 1);
      if (!(k && sp(ctx, T, k, 0, 0, len / (L.d || 60)))) { if (L.draw) L.draw(ctx, m, len, T, px, { t, p, dir, step }, LOOK); else LOOK.rrect(ctx, -len / 2, -m.r, len, m.r * 2, m.r, L.fill || T.railHi, px); }
      ctx.restore(); return true;
    }
    if (m.type === 'hand' || m.type === 'pendulum') {
      const p = m.type === 'hand' ? PHY.handAt(m, t) : PHY.pendAt(m, t), k = keyOf(L, m, p);
      if (k && sp(ctx, T, k, m.x, m.y, m.len / (L.d || 100), p.a + (L.rot || 0))) return true;
      if (L.draw) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(p.a); L.draw(ctx, m, p, T, px, LOOK); ctx.restore(); return true; }
      return false;
    }
    if (m.type === 'orbit') {
      for (const o of PHY.orbitAt(m, t)) { const k = keyOf(L, m, o); if (!(k && sp(ctx, T, k, o.x, o.y, (m.r * 2) / (L.d || 28)))) LOOK.disc(ctx, o.x, o.y, m.r, L.fill || T.brass, px, L.inner); }
      return true;
    }
    return false;
  }

  const BSPR = { ringPost: 'ring-post', drum: 'drum', suitcase: 'suitcase', barrel: 'barrel', acorn: 'acorn', acornBig: 'acorn-big', lifering: 'lifering', bollard: 'bollard', crate: 'crate', turret: 'turret', helmet: 'helmet', teacup: 'teacup', cakeStand: 'cake-stand' };
  function bumper(ctx, c, t, T, px, reduced) {
    if (G(T).bumper && G(T).bumper(ctx, c, t, px, T, API)) return;
    if (c.hidden) return;   // drawn by its mover (the carousel hub)
    if (c.pulse) c.r = c.r0 * (0.95 + 0.2 * Math.sin((t / c.pulse + (c.phase || 0)) * TAU));   // dough rises and falls, even while you aim
    const LB = T.look && T.look.bumpers && T.look.bumpers[c.kind];
    if (LB) { lookBumper(ctx, c, t, T, px, LB); return; }
    if (T.id === 'bakery' && (c.kind === 'dough' || c.kind === 'cupcake' || c.kind === 'croissant')) {
      const k = c.kind === 'cupcake' ? 'cupcake-' + (c.flavor || 'lemon') : c.kind, P0 = SP[T.id] && SP[T.id][k], sq = (c.hit || 0) > 0.25 && has(T, k + '-squash');
      if (P0) { sp(ctx, T, sq ? k + '-squash' : k, c.x, c.y, c.kind === 'dough' ? (c.r * 2.4) / 48 : c.kind === 'croissant' ? (c.r * 2.6) / 44 : (c.r * 2.4) / 36); return; }
      const fill = c.kind === 'dough' ? T.dough : c.kind === 'croissant' ? '#e2a34e' : { lemon: '#f6d36b', mint: '#9bd5b8', choc: '#8a5638' }[c.flavor || 'lemon'];
      if (c.kind === 'cupcake') { circ(ctx, c.x, c.y, c.r); ctx.fillStyle = '#f3e4c8'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, c.x, c.y, c.r * 0.72); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); circ(ctx, c.x, c.y - 1, c.r * 0.22); ctx.fillStyle = '#e8694f'; ctx.fill(); return; }
      if (c.kind === 'croissant') { ctx.save(); ctx.translate(c.x, c.y); ctx.beginPath(); ctx.ellipse(0, 0, c.r * 1.2, c.r * 0.75, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); for (const x of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(x * c.r, -c.r * 0.7); ctx.lineTo(x * c.r * 1.1, c.r * 0.7); ctx.lineWidth = px(1.4); ctx.stroke(); } ctx.restore(); return; }
      circ(ctx, c.x, c.y, c.r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.beginPath(); ctx.arc(c.x - c.r * 0.2, c.y - c.r * 0.2, c.r * 0.45, Math.PI * 1.1, Math.PI * 1.6); ctx.strokeStyle = '#fffaf3'; ctx.lineWidth = px(2.4); ctx.stroke(); return;
    }
    const hit = c.hit || 0, r = c.r;
    if (c.kind === 'planet' && has(T, 'planet-' + (c.color || 'teal'))) {
      const k = 'planet-' + (c.color || 'teal'), base = SP[T.id][k];
      sp(ctx, T, hit > 0.25 && has(T, k + '-squash') ? k + '-squash' : k, c.x, c.y, (c.r * 2) / (c.color === 'ringed' ? 60 : base.h - 4));
      return;
    }
    const key = c.kind === 'truffle' ? 'truffle-' + (c.flavor || 'dark') : c.kind === 'buoy' && T.id === 'harbour' ? 'buoy-' + (c.color || 'red') : c.kind === 'shield' && T.id === 'castle' ? 'shield-' + (c.color || 'blue') : c.kind === 'macaron' && T.id === 'tea' ? 'macaron-' + (c.flavor || 'mint') : BSPR[c.kind];
    if (key && has(T, key)) {   // the artist's piece, with its squash frame on a hit
      const base = SP[T.id][key], sz = c.kind === 'suitcase' ? (r * 2.6) / base.w : c.kind === 'lifering' ? r / 18 : c.kind === 'bollard' ? r / 12 : c.kind === 'crate' ? r / 15 : c.kind === 'turret' ? r / 20 : c.kind === 'helmet' ? r / 13 : c.kind === 'shield' ? r / 15 : c.kind === 'teacup' ? r / 15 : c.kind === 'ringPost' || c.kind === 'drum' ? r / 14 : c.kind === 'cakeStand' ? r / 28 : c.kind === 'acorn' ? r / 13 : c.kind === 'acornBig' ? r / 17 : (r * 2) / 28;
      sp(ctx, T, hit > 0.25 && has(T, key + '-squash') ? key + '-squash' : key, c.x, c.y, sz, c.rot || 0);
      return;
    }
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1 + 0.14 * hit, 1 - 0.12 * hit);
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    const dot = (x, y, s, col) => { circ(ctx, x, y, s); ctx.fillStyle = col; ctx.fill(); };
    switch (c.kind) {
      case 'buffer':
        ctx.beginPath(); ctx.roundRect(-r, -r * 0.8, r * 2, r * 1.6, 5); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.stroke();
        circ(ctx, 0, 0, r * 0.55); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.stroke(); break;
      case 'lamp':
        circ(ctx, 0, 0, r); ctx.fillStyle = '#5c6f86'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.55); ctx.fillStyle = '#ffe9a3'; ctx.fill(); ctx.stroke(); break;
      case 'truffle':
        circ(ctx, 0, 0, r); ctx.fillStyle = T.truffle; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.bezierCurveTo(-r * 0.3, -r * 0.5, r * 0.1, r * 0.3, r * 0.6, -r * 0.2); ctx.strokeStyle = T.truffle2; ctx.lineWidth = px(3); ctx.stroke();
        dot(-r * 0.35, -r * 0.4, r * 0.16, 'rgba(255,244,220,.5)'); break;
      case 'bonbon':
        ctx.rotate(0.4); ctx.fillStyle = T.railHi;
        [-1, 1].forEach((s) => { ctx.beginPath(); ctx.moveTo(s * r * 0.8, 0); ctx.lineTo(s * r * 1.45, -r * 0.6); ctx.lineTo(s * r * 1.45, r * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); });
        circ(ctx, 0, 0, r * 0.85); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.stroke(); break;
      case 'shield':
        circ(ctx, 0, 0, r); ctx.fillStyle = '#5b7fc4'; ctx.fill(); ctx.lineWidth = px(2.4); ctx.stroke();
        circ(ctx, 0, 0, r * 0.72); ctx.strokeStyle = T.brass; ctx.lineWidth = px(3); ctx.stroke();
        circ(ctx, 0, 0, r * 0.25); ctx.fillStyle = T.brass; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.8); ctx.stroke(); break;
      case 'pillar':
        circ(ctx, 0, 0, r); ctx.fillStyle = T.railHi; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.7); ctx.strokeStyle = T.rail; ctx.lineWidth = px(2); ctx.stroke(); break;
      case 'acorn':
        ctx.rotate(0.3);
        ctx.beginPath(); ctx.ellipse(0, r * 0.15, r * 0.82, r * 0.95, 0, 0, TAU); ctx.fillStyle = '#d9a35c'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -r * 0.4, r, r * 0.55, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#8b5a3a'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.lineTo(r * 0.15, -r * 1.3); ctx.lineWidth = px(2.4); ctx.stroke(); break;
      case 'mushroom':
        circ(ctx, 0, 0, r); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.stroke();
        [[-0.4, -0.3, 0.22], [0.35, -0.35, 0.18], [0.1, 0.35, 0.2]].forEach(([x, y, s]) => dot(x * r, y * r, s * r, '#fff4dc')); break;
      case 'planet': {
        const col = ['#8fc8ee', '#ffb37a', '#9bd583', '#e6a3c8', '#f6d36b'][(c.hue || 0) % 5];
        const ring = (a0, a1) => { ctx.save(); ctx.rotate(-0.35); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.55, r * 0.42, 0, a0, a1); ctx.strokeStyle = OUT; ctx.lineWidth = px(2) + 4; ctx.stroke(); ctx.strokeStyle = '#f6d36b'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); };
        if (c.ringed) ring(Math.PI, TAU);
        circ(ctx, 0, 0, r); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.save(); circ(ctx, 0, 0, r); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.09)'; circ(ctx, r * 0.4, r * 0.4, r); ctx.fill(); ctx.restore();
        dot(-r * 0.3, -r * 0.25, r * 0.16, 'rgba(255,255,255,.4)');
        if (c.ringed) ring(0, Math.PI);
        break;
      }
      case 'macaron':
        circ(ctx, 0, 0, r); ctx.fillStyle = '#b9dfa0'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.7); ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = px(3); ctx.stroke(); break;
      case 'teacup':
        ctx.beginPath(); ctx.arc(r * 1.05, 0, r * 0.32, -1.3, 1.3); ctx.lineWidth = px(2) + 3; ctx.stroke(); ctx.strokeStyle = '#fffaf3'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = OUT; ctx.lineWidth = px(2);
        circ(ctx, 0, 0, r); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.72); ctx.fillStyle = '#c98a5a'; ctx.fill(); ctx.stroke(); break;
      case 'buoy':   // one cream band across (no vertical stripes)
        circ(ctx, 0, 0, r); ctx.fillStyle = '#e8694f'; ctx.fill();
        ctx.save(); circ(ctx, 0, 0, r); ctx.clip(); ctx.fillStyle = '#fff4dc'; ctx.fillRect(-r, -r * 0.22, r * 2, r * 0.44); ctx.restore();
        circ(ctx, 0, 0, r); ctx.stroke(); dot(0, 0, r * 0.18, OUT); break;
      case 'bollard':
        circ(ctx, 0, 0, r); ctx.fillStyle = '#4f5d6c'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.55); ctx.fillStyle = '#6e7f90'; ctx.fill(); ctx.stroke(); break;
      case 'post':
        circ(ctx, 0, 0, r); ctx.fillStyle = T.ring; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.45); ctx.fillStyle = T.rail; ctx.fill(); ctx.stroke(); break;
      case 'balloon':
        circ(ctx, 0, 0, r); ctx.fillStyle = ['#e8694f', '#8fc8ee', '#f6d36b', '#9bd583'][(c.hue || 0) % 4]; ctx.fill(); ctx.stroke(); dot(-r * 0.35, -r * 0.35, r * 0.2, 'rgba(255,255,255,.5)'); break;
      case 'star':
        A().starPath(ctx, 0, 0, r * 1.15, reduced ? 0 : t * 0.3); ctx.fillStyle = T.brass; ctx.fill(); ctx.stroke(); break;
      default:
        circ(ctx, 0, 0, r); ctx.fillStyle = T.brass; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.4); ctx.fillStyle = T.brassIn; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function mover(ctx, m, t, T, px, reduced) {
    const PHY = P();
    const LM = T.look && T.look.movers && T.look.movers[m.kind];
    if (LM && lookMover(ctx, m, t, T, px, reduced, LM)) return;
    if (m.type === 'shuttle') {
      const p = PHY.shuttleAt(m, t), L = m.len || 0, r = m.r;
      if (m.kind === 'cloud' || m.kind === 'banner') { ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.lineTo(m.bx, m.by); ctx.setLineDash([2, 9]); ctx.strokeStyle = T.plank; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      if (m.kind === 'train') train(ctx, L, r, T, px);
      else if (m.kind === 'caterpillar') {
        // a caterpillar laid out right-to-left would be turned over by the rotate: turn it back so its feet stay down
        const up = Math.cos(p.a) < -0.01 ? -1 : 1; if (up < 0) ctx.rotate(Math.PI);
        const dir = Math.sign(p.vx * Math.cos(p.a) + p.vy * Math.sin(p.a)) || m.dir || 1; m.dir = dir;
        if (has(T, 'caterpillar')) {
          const bunch = (m.hitT != null && t - m.hitT < 0.4) || (!reduced && Math.hypot(p.vx, p.vy) > 0.5 && Math.floor(t * 1.6) % 2 === 1);
          ctx.scale(dir * up, 1); sp(ctx, T, bunch ? 'caterpillar-bunch' : 'caterpillar', 0, 0, (L + 2 * r) / 66);
        } else caterpillar(ctx, L, r, px, t, reduced, dir * up);
      }
      else if (m.kind === 'pin') {   // a rolling pin rolling to and fro: swap two frames as it travels
        const fr = Math.floor(Math.hypot(p.x - m.ax, p.y - m.ay) / 7) % 2 ? 'rolling-pin-roll' : 'rolling-pin';
        if (!sp(ctx, T, has(T, fr) ? fr : 'rolling-pin', 0, 0, (L + 2 * r + 10) / 132)) {
          ctx.beginPath(); ctx.roundRect(-L / 2 - r - 8, -4, 10, 8, 4); ctx.roundRect(L / 2 + r - 2, -4, 10, 8, 4); ctx.fillStyle = '#c98a4f'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.roundRect(-L / 2 - r, -r, L + 2 * r, 2 * r, r * 0.6); ctx.fillStyle = '#e8c08a'; ctx.fill(); ctx.stroke();
          ctx.lineWidth = px(1.2); ctx.strokeStyle = 'rgba(122,78,50,.35)'; const off = (Math.hypot(p.x - m.ax, p.y - m.ay) * 0.8) % 14;
          for (let x = -L / 2 - r + off; x < L / 2 + r; x += 14) { ctx.beginPath(); ctx.moveTo(x, -r * 0.6); ctx.lineTo(x + 4, r * 0.6); ctx.stroke(); }
        }
      }
      else if (m.kind === 'banner' && has(T, 'banner-red')) {
        ctx.rotate(-p.a); const k = 'banner-' + (m.color || 'red') + ((m.hitT != null && t - m.hitT < 0.6) || (!reduced && Math.floor(t * 0.8 + (m.phase || 0) * 7) % 2) ? '-sway' : '');
        sp(ctx, T, k, 0, -(L / 2 + r) + 4, (L + 2 * r) / 62);
      }
      else if (m.kind === 'banner') { ctx.beginPath(); ctx.roundRect(-L / 2 - r, -r, L + 2 * r, 2 * r, r); ctx.fillStyle = '#5b7fc4'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = T.brass; for (let x = -L / 2; x <= L / 2 + 0.1; x += Math.max(10, L / 4)) { circ(ctx, x, 0, 2.6); ctx.fill(); } }
      else if (m.kind === 'cloud') [[-L / 2, 0, r], [0, -r * 0.15, r * 1.2], [L / 2, 0, r]].forEach(([x, y, rr]) => { circ(ctx, x, y, rr); ctx.fillStyle = '#e9eefc'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); });
      else { ctx.beginPath(); ctx.roundRect(-L / 2 - r, -r, L + 2 * r, 2 * r, r); ctx.fillStyle = m.color || T.railHi; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.restore();
    } else if (m.type === 'orbit') {
      if (m.path !== false) { circ(ctx, m.x, m.y, m.R); ctx.setLineDash([2, 9]); ctx.strokeStyle = T.id === 'space' ? 'rgba(205,214,255,.45)' : 'rgba(122,78,50,.3)'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); }
      if (m.kind === 'horse' && has(T, 'horse-cream')) {   // carousel horses stay upright, facing the way they go
        PHY.orbitAt(m, t).forEach((o, i) => {
          const k = 'horse-' + (i % 2 ? 'caramel' : 'cream') + (m.hitT != null && t - m.hitT < 0.25 ? '-squash' : ''), bob = reduced ? 0 : Math.sin(t * 3 + i * 2) * 2;
          ctx.save(); ctx.translate(o.x, o.y + bob); if (o.vx < 0) ctx.scale(-1, 1); sp(ctx, T, k, 0, 0, m.r / 13); ctx.restore();
        });
        return;
      }
      if (m.kind === 'moonlet' && has(T, 'moonlet')) {
        for (const o of PHY.orbitAt(m, t)) sp(ctx, T, m.hitT != null && t - m.hitT < 0.25 ? 'moonlet-squash' : 'moonlet', o.x, o.y, m.r / 12);
        return;
      }
      for (const o of PHY.orbitAt(m, t)) {
        ctx.save(); ctx.translate(o.x, o.y);
        if (m.kind === 'horse') horse(ctx, m.r, o.a + (Math.PI / 2) * (Math.sign(m.speed) || 1), px);
        else if (m.kind === 'moonlet') { circ(ctx, 0, 0, m.r); ctx.fillStyle = '#d9dce8'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, -m.r * 0.3, m.r * 0.1, m.r * 0.25); ctx.fillStyle = '#b8bccb'; ctx.fill(); circ(ctx, m.r * 0.3, -m.r * 0.3, m.r * 0.15); ctx.fill(); }
        else { circ(ctx, 0, 0, m.r); ctx.fillStyle = m.color || T.brass; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
        ctx.restore();
      }
    } else if (m.type === 'hand') {
      const p = PHY.handAt(m, t), back = m.back || 0;
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(p.a);
      ctx.beginPath(); ctx.roundRect(-back - m.w, -m.w, back + m.len + m.w * 2, m.w * 2, m.w); ctx.fillStyle = m.color || T.railHi; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      circ(ctx, 0, 0, m.w + 4); ctx.fillStyle = T.brass; ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (m.type === 'door') {
      const p = PHY.doorAt(m, t);
      ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.lineTo(m.bx, m.by); ctx.setLineDash([3, 7]); ctx.strokeStyle = T.plank; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
      if (p.k > 0.01) { ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.lineTo(p.ex, p.ey); ctx.strokeStyle = OUT; ctx.lineWidth = m.w * 2 + px(4); ctx.stroke(); ctx.strokeStyle = m.color || T.block; ctx.lineWidth = m.w * 2; ctx.stroke(); }
      circ(ctx, m.ax, m.ay, m.w + 3); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    } else if (m.type === 'pendulum') {
      const p = PHY.pendAt(m, t);
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(p.bx, p.by); ctx.strokeStyle = OUT; ctx.lineWidth = m.rod * 2 + px(4); ctx.stroke(); ctx.strokeStyle = T.railHi; ctx.lineWidth = m.rod * 2; ctx.stroke();
      circ(ctx, p.bx, p.by, m.bob); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = px(2.4); ctx.strokeStyle = OUT; ctx.stroke();
    }
  }
  function platform(ctx, m, p, T, px) {
    const LP = T.look && T.look.platforms && T.look.platforms[m.kind];
    if (LP) { const k = typeof LP.k === 'function' ? LP.k(m, p) : LP.k;
      const vert = LP.vert === 'auto' ? Math.abs(m.by - m.ay) > Math.abs(m.bx - m.ax) : !!LP.vert;
      if (m.r ? sp(ctx, T, k, p.x, p.y, m.r / LP.d, p.a) : sp(ctx, T, k, p.x, p.y, (vert ? m.h : m.w) / LP.d, vert ? -Math.PI / 2 : 0, LP.dh ? (vert ? m.w : m.h) / LP.dh : undefined)) return;
      if (LP.draw) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a || 0); LP.draw(ctx, m, p, T, px, LOOK); ctx.restore(); return; } }
    if (m.r && T.id === 'fair' && has(T, 'platform')) { sp(ctx, T, 'platform', p.x, p.y, m.r / 94, p.a); return; }
    if (m.r && has(T, 'turntable')) { sp(ctx, T, 'turntable', p.x, p.y, m.r / 46, p.a); return; }
    if (m.r && has(T, 'lazy-susan')) { sp(ctx, T, 'lazy-susan', p.x, p.y, m.r / 56, p.a); return; }
    if (m.kind === 'train') { trainRaft(ctx, m, p, T, px); return; }
    if (m.r) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      circ(ctx, 0, 0, m.r); ctx.fillStyle = m.color || (T.id === 'tea' ? T.susan : T.id === 'fair' ? '#f9edd5' : T.railHi); ctx.fill(); ctx.lineWidth = px(2.4); ctx.strokeStyle = OUT; ctx.stroke();
      circ(ctx, 0, 0, m.r - 7); ctx.strokeStyle = T.id === 'fair' ? T.rail : 'rgba(122,78,50,.35)'; ctx.lineWidth = px(2); ctx.stroke();
      ctx.strokeStyle = 'rgba(122,78,50,.22)';
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * (m.r - 12), Math.sin(a) * (m.r - 12)); ctx.stroke(); }
      circ(ctx, 0, 0, 10); ctx.fillStyle = T.brass; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = px(2); ctx.stroke();
      // an arrow so you can read which way it turns
      const s = Math.sign(m.spin) || 1, R = m.r * 0.72, a1 = 1.1, a0 = a1 - 0.9 * s;
      ctx.beginPath(); ctx.arc(0, 0, R, Math.min(a0, a1), Math.max(a0, a1)); ctx.lineWidth = px(2.6); ctx.stroke();
      const ex = Math.cos(a1) * R, ey = Math.sin(a1) * R, tx = -Math.sin(a1) * s, ty = Math.cos(a1) * s;
      ctx.beginPath(); ctx.moveTo(ex - tx * 7 + Math.cos(a1) * 5, ey - ty * 7 + Math.sin(a1) * 5); ctx.lineTo(ex, ey); ctx.lineTo(ex - tx * 7 - Math.cos(a1) * 5, ey - ty * 7 - Math.sin(a1) * 5); ctx.stroke();
      ctx.restore();
    } else {
      ctx.save(); ctx.translate(p.x, p.y);
      const w = m.w, hh = m.h;
      if (m.kind === 'boat' && has(T, 'boat-red')) {
        const bob = Math.sin(S0.t * 1.3 + (m.phase || 0) * 9);
        const vert = hh > w;   // a ferry going up and down the screen: the bow points up
        ctx.translate(0, bob * 2); ctx.rotate(bob * 0.05 + (vert ? -Math.PI / 2 : 0) + (m.flip ? Math.PI : 0));
        sp(ctx, T, m.color === 'blue' ? 'boat-blue' : 'boat-red', 0, 0, (vert ? hh : w) / 76, 0, (vert ? w : hh) / 40);
      } else if (m.kind === 'boat') {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -hh / 2); ctx.lineTo(w / 2 - 14, -hh / 2); ctx.quadraticCurveTo(w / 2 + 6, 0, w / 2 - 14, hh / 2); ctx.lineTo(-w / 2 + 8, hh / 2); ctx.quadraticCurveTo(-w / 2, hh / 2, -w / 2, hh / 2 - 8); ctx.lineTo(-w / 2, -hh / 2 + 8); ctx.quadraticCurveTo(-w / 2, -hh / 2, -w / 2 + 8, -hh / 2); ctx.closePath();
        ctx.fillStyle = m.color || T.boat; ctx.fill(); ctx.lineWidth = px(2.4); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -hh / 2 + 6, w - 20, hh - 12, 6); ctx.fillStyle = '#e6c99f'; ctx.fill(); ctx.lineWidth = px(1.8); ctx.stroke();
      } else { ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, 8); ctx.fillStyle = T.floor2; ctx.fill(); ctx.lineWidth = px(2.4); ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.restore();
    }
  }
  // a train you can ride: the engine leads, facing the way it's going (it waits at each end, then turns back)
  function trainRaft(ctx, m, p, T, px) {
    const ph = ((((S0.t / m.period) + (m.phase || 0)) % 1) + 1) % 1, dir = (ph < 0.5 ? 1 : -1) * Math.sign(m.bx - m.ax || 1);
    const cars = m.cars || 0, w = m.w;
    if (!has(T, 'engine')) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(dir, 1); train(ctx, w - 40, 20, T, px); ctx.restore(); return; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(dir, 1);
    let x = w / 2 - 40;
    sp(ctx, T, 'engine', x, 0, 1);
    for (let i = 0; i < cars; i++) { x -= 72; sp(ctx, T, i % 2 ? 'carriage-yellow' : 'carriage-blue', x, 0, 1); }
    ctx.restore();
  }
  let S0 = { t: 0 }, S0T = {};
  function train(ctx, L, r, T, px) {   // an engine leading little carriages, facing +x
    const n = Math.max(1, Math.round(L / 46)), seg = (L + 2 * r) / (n + 1);
    for (let i = 0; i <= n; i++) {
      const x0 = -L / 2 - r + i * seg;
      ctx.beginPath(); ctx.roundRect(x0 + 2, -r, seg - 4, 2 * r, 6); ctx.fillStyle = i === n ? '#e8694f' : ['#8fc8ee', '#9bd583', '#f6d36b'][i % 3]; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
      if (i === n) { circ(ctx, x0 + seg * 0.62, 0, r * 0.45); ctx.fillStyle = '#5a4636'; ctx.fill(); ctx.stroke(); }
      else { ctx.beginPath(); ctx.roundRect(x0 + 8, -r + 5, seg - 16, 2 * r - 10, 3); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.stroke(); }
    }
  }
  function caterpillar(ctx, L, r, px, t, reduced, dir) {   // slow, cute, green (the one crawly friend we keep)
    const n = Math.max(3, Math.round(L / (r * 1.3)) + 1);
    ctx.scale(dir, 1);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (L * i) / (n - 1), y = reduced ? 0 : Math.sin(t * 4 + i * 0.9) * 1.8;
      circ(ctx, x, y, i === n - 1 ? r * 1.12 : r); ctx.fillStyle = i % 2 ? '#9bd583' : '#b6e39b'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    }
    const hx = L / 2; ctx.fillStyle = OUT;
    circ(ctx, hx + r * 0.35, -r * 0.35, r * 0.16); ctx.fill(); circ(ctx, hx + r * 0.35, r * 0.35, r * 0.16); ctx.fill();
    ctx.fillStyle = '#ffb0c0'; circ(ctx, hx + r * 0.05, -r * 0.72, r * 0.18); ctx.fill(); circ(ctx, hx + r * 0.05, r * 0.72, r * 0.18); ctx.fill();
  }
  function horse(ctx, r, a, px) {   // a carousel horse from above: cream body, gold pole
    ctx.save(); ctx.rotate(a);
    ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.fillStyle = '#fffaf3';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.72, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 1.25, 0, r * 0.5, r * 0.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.9, -r * 0.4); ctx.quadraticCurveTo(r * 0.4, -r * 0.85, -r * 0.2, -r * 0.5); ctx.strokeStyle = '#e8694f'; ctx.lineWidth = px(3); ctx.stroke();
    circ(ctx, 0, 0, r * 0.3); ctx.fillStyle = '#efc15a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.8); ctx.stroke();
    ctx.restore();
  }
  function beam(ctx, b, t, reduced) {   // the lighthouse beam: decor and a "go now" cue, soft (no strong glow)
    const a = b.a0 + (reduced ? 0 : t * b.speed);
    if (has(S0T, 'beam')) {
      ctx.save(); ctx.globalAlpha = 0.6; sp(ctx, S0T, 'beam', b.x, b.y, b.len / 148, a); ctx.restore();
      sp(ctx, S0T, 'lighthouse-top', b.x, b.y, 0.6); return;
    }
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, b.len, a - 0.16, a + 0.16); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,180,.28)'; ctx.fill();
    circ(ctx, 0, 0, 14); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, 0, 0, 7); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // the world win's nine tokens (the hole score is written on top)
  function token(ctx, wid, i, r) {
    const T = THEMES[wid]; if (!T) return false;
    ctx.lineWidth = 2.5; ctx.strokeStyle = OUT;
    if (wid === 'choc') { circ(ctx, 0, 0, r + 4); ctx.fillStyle = T.paper; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.88); ctx.fillStyle = i % 2 ? T.truffle : T.truffle2; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.62); ctx.fillStyle = '#fff4dc'; ctx.fill(); return true; }
    if (wid === 'space') { A().starPath(ctx, 0, 0, r * 1.25, 0); ctx.fillStyle = '#f6d36b'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, r * 0.6); ctx.fillStyle = '#fff6d6'; ctx.fill(); return true; }
    if (wid === 'tree') { ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.9, r, 0, 0, TAU); ctx.fillStyle = '#d9a35c'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -r * 0.55, r * 1.05, r * 0.5, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#8b5a3a'; ctx.fill(); ctx.stroke(); circ(ctx, 0, r * 0.2, r * 0.55); ctx.fillStyle = '#fff4dc'; ctx.fill(); return true; }
    ctx.beginPath(); ctx.roundRect(-r, -r, 2 * r, 2 * r, wid === 'train' ? r * 0.35 : r); ctx.fillStyle = T.confetti[i % T.confetti.length]; ctx.fill(); ctx.stroke();
    circ(ctx, 0, 0, r * 0.66); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    return true;
  }

  return { THEMES, SP, LOOK, addWorld, glow: GLOW, get ready() { return ready; }, want, waiting: (wid) => waiting(THEMES[wid] || {}), set onReady(f) { onReady = f; }, sp: (ctx, wid, k, x, y, s, rot) => sp(ctx, THEMES[wid] || {}, k, x, y, s, rot), drawStatic, drawLive, token, poly, circ, OUT };
})();
