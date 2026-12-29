// Teeny Golf world 21: Storybook Library. The town library after closing time: bookcases for walls, a red book that
// opens a secret bookcase, rolling ladders, card-catalogue drawers, a book-return slot, a chessboard and a story rug.
// Pickle (in his red bow tie) is the caddie. Every piece uses the shared physics kit as it is (gates opened by floor
// buttons, shuttles, tunnels, a slow patch, bumpers): nothing new in the rules, so no other world changes.
// This world brings its own look (KIT_ART.addWorld), sounds and win, in this file; its setting is js/glow/library.js.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect } = window.TG_SHAPES;
  const PI = Math.PI;

  // ---- pieces (all from the shared physics kit: no new rules) ----
  // a bookcase seen from above (a wall bar); decor.shelves says how its books face
  const shelf = rect;
  // the secret bookcase: a section of shelf that slides aside when its red book is pushed (a gate, h.gates)
  const secret = (ax, ay, bx, by) => ({ ax, ay, bx, by, w: 8, kind: 'secret', e: 0.5 });
  // the red book: it sticks out of a shelf (a little solid block, decor.red); the thin strip on the floor in front of
  // its face is a floor button, so a ball that touches the book pushes it in (h.buttons; opens: gate indices)
  const redBook = (x0, y0, x1, y1, face, opens) => {
    const d = 10;
    const b = face === 'w' ? { x: x0 - d, y: y0, w: d, h: y1 - y0 } : face === 'e' ? { x: x1, y: y0, w: d, h: y1 - y0 }
      : face === 'n' ? { x: x0, y: y0 - d, w: x1 - x0, h: d } : { x: x0, y: y1, w: x1 - x0, h: d };
    return { ...b, opens, red: [x0, y0, x1, y1, face] };
  };
  // the rolling library ladder: it glides along a bookcase's face, to and fro (a capsule, laid along ang)
  const ladder = (ax, ay, bx, by, o = {}) => ({ type: 'shuttle', kind: 'ladder', ax, ay, bx, by, ang: o.ang != null ? o.ang : 0, r: 6, len: o.len || 52,
    period: o.period || 4, hold: o.hold != null ? o.hold : 0.18, phase: o.phase || 0, e: 0.45 });
  // a card catalogue drawer sliding out of its cabinet and back (a capsule gliding from in to out)
  const drawer = (ax, ay, bx, by, o = {}) => ({ type: 'shuttle', kind: 'drawer', ax, ay, bx, by, ang: o.ang != null ? o.ang : 0, r: 9, len: o.len || 90, face: o.face,
    period: o.period || 3.2, hold: o.hold != null ? o.hold : 0.22, phase: o.phase || 0, e: 0.4 });
  // the book-return slot: in at one face of a bookcase, out of the other (a tunnel; fa: the way into it, out: the way out)
  const slot = (ax, ay, bx, by, fa, out, r = 13) => ({ ax, ay, bx, by, r, fa, out, kind: 'return' });
  // chess pieces on the reading-room chessboard (Pickle's game): round firm bumpers
  const piece = (x, y, k = 'pawn', r = 10) => ({ x, y, r, kind: 'chess', piece: k, feel: 'firm' });
  // a floor cushion on the story rug: a soft round pouf
  const pouf = (x, y, r = 15, c = 0) => ({ x, y, r, kind: 'pouf', feel: 'soft', c });
  // a round reading chair (a little tub armchair, from above): a firm round bumper
  const chair = (x, y, r = 14, a = 0) => ({ x, y, r, kind: 'chair', feel: 'firm', a });
  // a stack of books on the floor: a firm round bumper
  const stack = (x, y, r = 13, n = 0) => ({ x, y, r, kind: 'stack', feel: 'firm', n });

  // ---- the look (all drawn here, flat fills and one brown outline) ----
  const OUT = '#7a4e32', TAU = PI * 2;
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const ink = (ctx, w) => { ctx.lineWidth = w; ctx.strokeStyle = OUT; ctx.stroke(); };
  const C = { wood: '#a8683f', wood2: '#c48452', wood3: '#84502f', wood4: '#d9a06a', red: '#c8504a', red2: '#e07468', red3: '#a83f3a', gold: '#e8b84a', gold2: '#f5d27a',
    cream: '#fff8e8', paper: '#f8efdc', sage: '#cfe0c0', sage2: '#bfd4ae', green: '#4f7a6a', green2: '#5f8a79', teal: '#5fb3a6', plum: '#8f7aa8', blue: '#7fa6e0',
    pink: '#f4a6bd', mustard: '#e8b84a', leaf: '#7cbf6a', cocoa: '#6b4a3a', cocoa2: '#8a6450', ivory: '#fff3dc', ivory2: '#ecd9b8' };
  // the book colours on every shelf (no two side by side the same)
  const BOOK = ['#c8504a', '#5fb3a6', '#e8b84a', '#8f7aa8', '#7fa6e0', '#7cbf6a', '#f4a6bd', '#c48452', '#f3e6c8', '#4f7a6a'];
  const bookCol = (k) => BOOK[((k % BOOK.length) + BOOK.length) % BOOK.length];
  // a row of book tops (seen from above) filling the box x0..x1 by y0..y1, books stood across its long side
  function bookTops(ctx, x0, y0, x1, y1, seed, px, skip) {
    const along = x1 - x0 >= y1 - y0, L = along ? x1 - x0 : y1 - y0, D = along ? y1 - y0 : x1 - x0;
    let s = 0, k = seed;
    while (s < L - 2) {
      const w = Math.min(L - s, 4 + ((k * 7) % 5) * 1.3), dd = D * (0.7 + ((k * 3) % 4) * 0.08);
      if (!(skip && skip(s, s + w))) {
        ctx.beginPath(); if (along) ctx.rect(x0 + s, y0 + (D - dd) / 2, w, dd); else ctx.rect(x0 + (D - dd) / 2, y0 + s, dd, w);
        ctx.fillStyle = bookCol(k); ctx.fill(); ctx.lineWidth = px(1.1); ctx.strokeStyle = OUT; ctx.stroke();
      }
      s += w; k++;
    }
  }
  // a bookcase seen from above: a walnut case, its books' tops in a row inside (q: its box)
  function bookcase(ctx, q, px, seed = 0) {
    const w = q.x1 - q.x0, h = q.y1 - q.y0, t = 3;
    ctx.beginPath(); ctx.roundRect(q.x0, q.y0, w, h, 2.5); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, px(2));
    ctx.beginPath(); ctx.rect(q.x0 + t, q.y0 + t, w - 2 * t, h - 2 * t); ctx.fillStyle = C.wood3; ctx.fill();
    bookTops(ctx, q.x0 + t, q.y0 + t, q.x1 - t, q.y1 - t, seed, px);
    // the case's dividers every 40 or so
    const along = w >= h, L = along ? w : h, n = Math.max(1, Math.round(L / 44));
    ctx.beginPath(); for (let k = 1; k < n; k++) { const s = (L * k) / n; if (along) { ctx.moveTo(q.x0 + s, q.y0); ctx.lineTo(q.x0 + s, q.y1); } else { ctx.moveTo(q.x0, q.y0 + s); ctx.lineTo(q.x1, q.y0 + s); } }
    ctx.lineWidth = px(3.2); ctx.strokeStyle = C.wood; ctx.stroke();
  }
  // a closed book lying flat (cover up), w x h, a gilt frame on the cover (the win's flying books, the floor stacks)
  function flatBook(ctx, w, h, col, px) {
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 2); ctx.fillStyle = C.paper; ctx.fill(); ink(ctx, px(1.6));
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w - 2.5, h, 2); ctx.fillStyle = col; ctx.fill(); ink(ctx, px(1.6));
    ctx.beginPath(); ctx.rect(-w / 2 + w * 0.22, -h / 2 + h * 0.2, w * 0.5, h * 0.6); ctx.lineWidth = px(1.1); ctx.strokeStyle = C.gold2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w / 2 + 2.6, -h / 2 + 1); ctx.lineTo(-w / 2 + 2.6, h / 2 - 1); ctx.lineWidth = px(1); ctx.strokeStyle = 'rgba(255,248,232,.55)'; ctx.stroke();
  }
  // a chess piece from above: a round base, a collar and a head (pawn), or a crown of points (king)
  function chessTop(ctx, r, dark, kind, px) {
    // a chess piece from above: its wide base, the collar, and its round head (pawn) or crown (king), like Chess Pals' pieces
    const f = dark ? [C.cocoa, C.cocoa2, '#a07a62'] : [C.ivory2, C.ivory, '#fffaf0'];
    circ(ctx, 0, 0, r); ctx.fillStyle = f[0]; ctx.fill(); ink(ctx, px(2));
    if (kind === 'king') {
      ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - PI / 2, rr = k % 2 ? r * 0.36 : r * 0.7; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
      ctx.fillStyle = f[1]; ctx.fill(); ink(ctx, px(1.6));
    } else { circ(ctx, 0, -r * 0.08, r * 0.7); ctx.fillStyle = f[1]; ctx.fill(); ink(ctx, px(1.8)); }
    circ(ctx, -r * 0.26, -r * 0.34, r * 0.18); ctx.fillStyle = f[2]; ctx.fill();
  }
  // a round floor cushion from above: puffed edge, a tufted button in the middle, four seams
  const POUF = [['#c8504a', '#e07468'], ['#5fb3a6', '#86cdbf'], ['#e8b84a', '#f5d27a']];
  function poufTop(ctx, r, c, px, squash) {
    const P0 = POUF[c % POUF.length];
    ctx.beginPath(); for (let k = 0; k <= 16; k++) { const a = (k / 16) * TAU, rr = r * (1 + 0.04 * Math.cos(a * 8)); k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = P0[0]; ctx.fill(); ink(ctx, px(2));
    circ(ctx, 0, 0, r * 0.7); ctx.fillStyle = P0[1]; ctx.fill();
    ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2; ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); ctx.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); }
    ctx.lineWidth = px(1.4); ctx.strokeStyle = P0[0]; ctx.stroke();
    circ(ctx, 0, 0, r * 0.17 * (squash ? 1.3 : 1)); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, px(1.2));
  }
  // the red book: a little bookcase end sticking out of the wall (its box q), a red book in it, spine out toward its
  // face. Pushed (k 0..1), it slides back into the case and a gilt star flashes on its spine.
  function redBookArt(ctx, q, face, k, flash, px) {
    // one big red book, its spine out toward its face; pushed (k 0..1) it slides back into the wall; a gilt diamond on it
    const hz = face === 'n' || face === 's';
    const sh = k * 5, dx = face === 'w' ? sh : face === 'e' ? -sh : 0, dy = face === 'n' ? sh : face === 's' ? -sh : 0;
    const x0 = q.x0 + dx - (face === 'w' ? 3 : 0), x1 = q.x1 + dx + (face === 'e' ? 3 : 0), y0 = q.y0 + dy - (face === 'n' ? 3 : 0), y1 = q.y1 + dy + (face === 's' ? 3 : 0), w = x1 - x0, h = y1 - y0;
    ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 3); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, px(2.2));
    ctx.beginPath();   // two gilt bands across the spine, near its ends
    for (const f of [0.16, 0.84]) { if (hz) { ctx.moveTo(x0 + w * f, y0 + 2); ctx.lineTo(x0 + w * f, y1 - 2); } else { ctx.moveTo(x0 + 2, y0 + h * f); ctx.lineTo(x1 - 2, y0 + h * f); } }
    ctx.lineWidth = px(2); ctx.strokeStyle = C.gold; ctx.stroke();
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = Math.min(w, h) * 0.34;
    ctx.beginPath(); ctx.moveTo(cx, cy - d * 1.4); ctx.lineTo(cx + d, cy); ctx.lineTo(cx, cy + d * 1.4); ctx.lineTo(cx - d, cy); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.2));
    if (flash > 0) {   // a gilt sparkle as it goes in
      const sx = face === 'w' ? q.x0 - 8 : face === 'e' ? q.x1 + 8 : cx, sy = face === 'n' ? q.y0 - 8 : face === 's' ? q.y1 + 8 : cy, rr = 4 + 6 * (1 - flash);
      ctx.save(); ctx.globalAlpha = flash; ctx.translate(sx, sy);
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r0 = i % 2 ? rr * 0.35 : rr; i ? ctx.lineTo(Math.cos(a) * r0, Math.sin(a) * r0) : ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); }
      ctx.closePath(); ctx.fillStyle = C.gold2; ctx.fill(); ink(ctx, px(1.2)); ctx.restore();
    }
  }
  // the secret bookcases: a bookcase section filling the gap; opened, it slides along into the case beside it
  function secretArt(ctx, h, t, px) {
    for (const g of h.gates || []) {
      const L = Math.hypot(g.bx - g.ax, g.by - g.ay), ux = (g.bx - g.ax) / L, uy = (g.by - g.ay) / L, th = 16;
      const k = g.open ? Math.min(1, (t - (g.openT || 0)) / 0.7) : 0, e = 1 - Math.pow(1 - k, 3), sh = L * e;
      if (k >= 1) continue;
      ctx.save();
      ctx.beginPath(); ctx.rect(Math.min(g.ax, g.bx) - (uy ? th / 2 : 0), Math.min(g.ay, g.by) - (ux ? th / 2 : 0), Math.abs(g.bx - g.ax) + (uy ? th : 0), Math.abs(g.by - g.ay) + (ux ? th : 0)); ctx.clip();
      ctx.translate(g.ax + ux * sh, g.ay + uy * sh); ctx.rotate(Math.atan2(uy, ux));
      bookcase(ctx, { x0: 0, y0: -th / 2, x1: L, y1: th / 2 }, px, 5);
      // its own tell: a red frame round it and the red book's gilt diamond in the middle, so it reads as the door the book opens
      ctx.beginPath(); ctx.roundRect(0.5, -th / 2 + 0.5, L - 1, th - 1, 2.5); ctx.lineWidth = px(2.6); ctx.strokeStyle = C.red; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(L / 2 - 7, -6.5, 14, 13, 3); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, px(1.4));
      ctx.beginPath(); ctx.moveTo(L / 2, -5); ctx.lineTo(L / 2 + 3.6, 0); ctx.lineTo(L / 2, 5); ctx.lineTo(L / 2 - 3.6, 0); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
      ctx.restore();
    }
  }
  // the story rug: a round braided rug, rings of red, cream, sage and gold, a scalloped edge and a star in the middle
  function rugArt(ctx, s, px) {
    const R = s.r + 4;
    ctx.beginPath(); for (let k = 0; k <= 48; k++) { const a = (k / 48) * TAU, rr = R + 2.4 * Math.cos(a * 24); k ? ctx.lineTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr) : ctx.moveTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, px(2.2));
    const rings = [C.cream, C.teal, C.gold, C.red2, C.cream, C.sage2, C.gold2];
    rings.forEach((col, i) => { circ(ctx, s.x, s.y, R * (0.9 - i * 0.12)); ctx.fillStyle = col; ctx.fill(); });
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.15, 0.7, TAU - 0.7); ctx.arc(R * 0.07, -R * 0.02, R * 0.12, TAU - 1.05, 1.05, true); ctx.closePath();   // a crescent moon
    ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.4)); ctx.restore();
    // the braid: little stitch ticks round the two dark rings
    ctx.beginPath(); for (const f of [0.9, 0.54]) for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, r0 = R * f; ctx.moveTo(s.x + Math.cos(a) * (r0 - 2), s.y + Math.sin(a) * (r0 - 2)); ctx.lineTo(s.x + Math.cos(a + 0.05) * (r0 + 2), s.y + Math.sin(a + 0.05) * (r0 + 2)); }
    ctx.lineWidth = px(1); ctx.strokeStyle = 'rgba(122,78,50,.28)'; ctx.stroke();
  }
  // a book-return slot in a bookcase's face: a brass flap plate with a dark letterbox slot (fa: the way the ball goes in)
  function slotArt(ctx, x, y, r, a, px, exit) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + PI / 2);
    ctx.beginPath(); ctx.roundRect(-r - 7, -r - 7, 2 * r + 14, 2 * r + 14, 8); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(2));
    ctx.beginPath(); ctx.roundRect(-r - 3, -r - 3, 2 * r + 6, 2 * r + 6, 6); ctx.lineWidth = px(2.2); ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-r + 1, -r * 0.42, 2 * r - 2, r * 0.84, 3); ctx.fillStyle = '#3d2b20'; ctx.fill(); ink(ctx, px(1.4));
    if (exit) { ctx.beginPath(); ctx.roundRect(-r + 4, -r * 0.2, 2 * r - 8, r * 0.4, 2); ctx.fillStyle = 'rgba(255,244,220,.25)'; ctx.fill(); }
    for (const [sx, sy] of [[-r - 2, -r - 2], [r + 2, -r - 2], [-r - 2, r + 2], [r + 2, r + 2]]) { circ(ctx, sx, sy, 1.4); ctx.fillStyle = C.wood3; ctx.fill(); }
    ctx.restore();
  }
  // the window seat: a long plum cushion laid over the rail along the bay window (decor.seat: [ax, ay, bx, by], the course edge)
  function seatArt(ctx, s, px) {
    const [ax, ay, bx, by] = s, L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
    ctx.beginPath(); ctx.roundRect(7, -19, L - 14, 18, 8); ctx.fillStyle = C.plum; ctx.fill(); ink(ctx, px(1.8));
    ctx.beginPath(); for (let x = 4 + (L - 8) / 3; x < L - 6; x += (L - 8) / 3) { ctx.moveTo(x, -18); ctx.lineTo(x, -2); } ctx.lineWidth = px(1.4); ctx.strokeStyle = '#a996c0'; ctx.stroke();
    ctx.restore();
  }

  // a flat reading-room rug on the floor (just art: it plays like the carpet): a coloured border, a cream field with a
  // row of little diamonds, and a fringe on its short ends (r: [x0, y0, x1, y1, colour index])
  const RUG = [['#c8504a', '#e07468'], ['#5fb3a6', '#86cdbf'], ['#8f7aa8', '#b3a1c8']];
  function runnerArt(ctx, r, px) {
    const [x0, y0, x1, y1, k] = r, [c0, c1] = RUG[(k || 0) % RUG.length], w = x1 - x0, h = y1 - y0, tall = h >= w;
    ctx.beginPath();   // the fringe
    if (tall) for (let x = x0 + 4; x <= x1 - 4; x += 4) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 - 5); ctx.moveTo(x, y1); ctx.lineTo(x, y1 + 5); }
    else for (let y = y0 + 4; y <= y1 - 4; y += 4) { ctx.moveTo(x0, y); ctx.lineTo(x0 - 5, y); ctx.moveTo(x1, y); ctx.lineTo(x1 + 5, y); }
    ctx.lineWidth = px(1.4); ctx.strokeStyle = '#e8dcc0'; ctx.stroke();
    ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.fillStyle = c0; ctx.fill(); ink(ctx, px(1.8));
    ctx.beginPath(); ctx.rect(x0 + 5, y0 + 5, w - 10, h - 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = c1; ctx.stroke();
    const n = Math.max(1, Math.floor(((tall ? h : w) - 16) / 26)), L = tall ? h : w;
    for (let i = 0; i < n; i++) {
      const s = (L - (n - 1) * 26) / 2 + i * 26, cx = tall ? x0 + w / 2 : x0 + s, cy = tall ? y0 + s : y0 + h / 2, d = Math.min(7, Math.min(w, h) * 0.2);
      ctx.beginPath(); ctx.moveTo(cx, cy - d); ctx.lineTo(cx + d, cy); ctx.lineTo(cx, cy + d); ctx.lineTo(cx - d, cy); ctx.closePath(); ctx.fillStyle = i % 2 ? c1 : C.gold; ctx.fill();
    }
  }

  const look = {
    // the cup: a brass ring set in a round cream reading-room medallion with a gilt star at each quarter
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, Cc, T, px) {
      circ(ctx, x, y, Cc + 11); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.sage2; ctx.stroke();
      circ(ctx, x, y, Cc + 5); ctx.lineWidth = 6 + px(4); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = (k * PI) / 2, sx = x + Math.cos(a) * (Cc + 5), sy = y + Math.sin(a) * (Cc + 5); circ(ctx, sx, sy, 1.5); ctx.fillStyle = C.wood3; ctx.fill(); }
    } },
    bumpers: {
      // a chess piece standing on the board: its round foot on the floor (the part the ball hits), Chess Pals' own piece upright on it
      chess: { k: null, d: 22, draw(ctx, c, r, T, px) {
        const key = (c.piece === 'king' ? 'king-' : 'pawn-') + (c.dark ? 'b' : 'w');
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); ctx.fillStyle = c.dark ? C.cocoa : C.ivory2; ctx.fill(); ink(ctx, px(1.8));
        if (!(window.KIT_ART && KIT_ART.sp && KIT_ART.sp(ctx, 'library', key, 0, r * 0.45, (r * 2.1) / 40, 0))) chessTop(ctx, r, !!c.dark, c.piece, px);
      } },
      pouf: { k: null, d: 30, draw(ctx, c, r, T, px, st) { poufTop(ctx, r, c.c || 0, px, st && st.hit > 0.2); } },
      chair: { k: null, d: 28, draw(ctx, c, r, T, px) {   // a green tub chair from above: its curved back and arms round a cream cushion
        ctx.save(); ctx.rotate(c.a || 0);
        circ(ctx, 0, 0, r); ctx.fillStyle = '#6fae6a'; ctx.fill(); ink(ctx, px(2));
        ctx.beginPath(); ctx.ellipse(0, r * 0.18, r * 0.62, r * 0.56, 0, 0, TAU); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, px(1.6));
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, PI * 1.12, PI * 1.88); ctx.lineWidth = px(1.4); ctx.strokeStyle = '#8ccb84'; ctx.stroke();
        circ(ctx, 0, r * 0.18, 1.6); ctx.fillStyle = '#4f8a4c'; ctx.fill();
        ctx.restore();
      } },
      stack: { k: null, d: 26, draw(ctx, c, r, T, px) {   // a stack of books on the floor, from above: three books turned a little each
        for (let k = 0; k < 3; k++) { ctx.save(); ctx.rotate(-0.35 + k * 0.32 + (c.n || 0) * 0.2); flatBook(ctx, r * 1.7 - k * 2, r * 1.3 - k * 1.6, bookCol(c.n * 3 + k), px); ctx.restore(); }
      } },
    },
    movers: {
      // the rolling library ladder from above: two long rails with rungs, and a little brass wheel at each end
      ladder: { draw(ctx, m, len, T, px) {
        const r = m.r;
        for (const ex of [-len / 2 + r * 0.9, len / 2 - r * 0.9]) { circ(ctx, ex, 0, r * 0.95); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.8)); circ(ctx, ex, 0, r * 0.35); ctx.fillStyle = C.wood3; ctx.fill(); }
        ctx.beginPath(); for (let x = -len / 2 + r * 2.2; x < len / 2 - r * 1.8; x += 6) { ctx.moveTo(x, -r * 0.8); ctx.lineTo(x, r * 0.8); }
        ctx.lineWidth = 2.6 + px(3); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.wood4; ctx.stroke();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(-len / 2 + r * 1.2, sd * r * 0.8 - 2.4, len - r * 2.4, 4.8, 2.4); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(1.8)); }
      } },
      // a card-catalogue drawer from above, sliding out: its wooden box, the cards standing in it, a brass handle and label
      drawer: { draw(ctx, m, len, T, px, st) {
        const r = m.r;
        if (m.face != null && st && st.p) { ctx.beginPath(); ctx.rect(m.face - st.p.x, -r - 4, 400, 2 * r + 8); ctx.clip(); }   // (it slides out of the cabinet's face)
        ctx.beginPath(); ctx.roundRect(-len / 2, -r, len, 2 * r, 3); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(2));
        ctx.beginPath(); ctx.rect(-len / 2 + 3, -r + 3, len - 9, 2 * r - 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = px(1.2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (let x = -len / 2 + 6; x < len / 2 - 7; x += 3.2) { ctx.moveTo(x, -r + 3.5); ctx.lineTo(x, r - 3.5); } ctx.lineWidth = px(0.9); ctx.strokeStyle = '#d9c9a8'; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(len / 2 - 6, -r, 6, 2 * r, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, px(1.8));
        ctx.beginPath(); ctx.roundRect(len / 2 - 1, -4.5, 5, 9, 2.5); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, px(1.4));
      } },
    },
    static(ctx, h, px) {
      const d = h.decor || {};
      for (const r of d.runner || []) runnerArt(ctx, r, px);
      for (const m of h.movers || []) if (m.kind === 'ladder') {   // the ladder's track, inlaid flush in the floor: a thin dull-brass groove with ties, end to end of its run
        const L0 = Math.hypot(m.bx - m.ax, m.by - m.ay) || 1, ex = (m.bx - m.ax) / L0, ey = (m.by - m.ay) / L0, reach = (m.len || 0) / 2 + m.r;
        const x0 = m.ax - ex * reach, y0 = m.ay - ey * reach, x1 = m.bx + ex * reach, y1 = m.by + ey * reach, Lt = L0 + 2 * reach;
        ctx.beginPath(); for (let s = 4; s < Lt - 2; s += 9) { const x = x0 + ex * s, y = y0 + ey * s; ctx.moveTo(x - ey * 4, y + ex * 4); ctx.lineTo(x + ey * 4, y - ex * 4); }
        ctx.lineWidth = px(1.4); ctx.strokeStyle = 'rgba(122,78,50,.22)'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineCap = 'butt'; ctx.lineWidth = 2; ctx.strokeStyle = '#c9a86a'; ctx.stroke(); ctx.lineCap = 'round';
      }
      for (const s of h.slow || []) if (s.rug) rugArt(ctx, s, px);
      for (const tn of h.tunnels || []) if (tn.kind === 'return') { slotArt(ctx, tn.ax - Math.cos(tn.fa) * 2, tn.ay - Math.sin(tn.fa) * 2, tn.r, tn.fa, px, false); slotArt(ctx, tn.bx, tn.by, tn.r, tn.fa, px, true); }
      if (d.seat) seatArt(ctx, d.seat, px);
      if (d.board) {   // the chessboard inlaid in the reading-room floor: soft sage and cream squares, a walnut edge
        const [x0, y0, n, sz] = d.board;
        ctx.beginPath(); ctx.rect(x0 - 3, y0 - 3, n[0] * sz + 6, n[1] * sz + 6); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, px(1.8));
        for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { ctx.fillStyle = (i + j) % 2 ? '#e8dcc0' : '#f6efdf'; ctx.fillRect(x0 + i * sz, y0 + j * sz, sz, sz); }
      }
      for (const [x, y] of d.trail || []) { circ(ctx, x, y, 6); ctx.lineWidth = px(1.6); ctx.strokeStyle = 'rgba(122,78,50,.3)'; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }   // where the pawn stepped from
    },
    live(ctx, S, px) {
      const h = S.h, t = S.t;
      for (const q of h.buttons || []) if (q.red) {
        const [x0, y0, x1, y1, face] = q.red, k = q.down ? Math.min(1, (t - (q.hitT || 0)) / 0.18) : 0, fl = q.down ? Math.max(0, 1 - (t - (q.hitT || 0)) / 0.7) : 0;
        redBookArt(ctx, { x0, y0, x1, y1 }, face, k, fl, px);
      }
      secretArt(ctx, h, t, px);
    },
  };
  look.bookcase = bookcase; look.bookTops = bookTops; look.flatBook = flatBook; look.bookCol = bookCol; look.chessTop = chessTop; look.poufTop = poufTop;
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('library', {
    flag: '#c8504a', floor: '#cfe0c0', floor2: '#dceacf', plank: '#bfd4ae', rail: '#a8683f', railHi: '#c48452', railLo: '#84502f', bolt: '#e8b84a',
    block: '#84502f', blockTop: '#a8683f', slope: '#bfd4ae', chevron: '#a8c496', slow: '#e07468', brass: '#e8b84a', brassIn: '#fff1c9',
    confetti: ['#c8504a', '#e8b84a', '#5fb3a6', '#fff8e8', '#8f7aa8'], floorStyle: 'paper',
  }, look);

  // ---- sounds: the hush of the closed library, a clock ticking somewhere, a page turning; a music-box waltz for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.library = { k: 1, play(v, LN, LI) {
      v.noise({ filter: 'lowpass', f: 260, dur: 2.2, vol: 0.01, attack: 1 });
      [0, 0.5, 1.0, 1.5].forEach((t) => v.tone({ at: 0.2 + t, f: 1900, to: 1700, dur: 0.02, vol: 0.006, type: 'triangle', lp: 3000 }));
      v.noise({ at: 1.2, filter: 'highpass', f: 2400, to: 1600, glide: 0.3, dur: 0.32, vol: 0.008, attack: 0.08 });
    } };
    SND.EXTRA.tune.library = (LN, LI) => ({ inst: 'celesta', notes: [[LN.G5, 0], [LN.E5, 0.3], [LN.C5, 0.45], [LN.D5, 0.6], [LN.E5, 0.9], [LN.F5, 1.05], [LN.A5, 1.2], [LN.G5, 1.5], [LN.E5, 1.65], [LN.C6, 1.8], [LN.B5, 2.1], [LN.C6, 2.25]],
      chords: [[0, [LN.C4, LN.E4]], [0.6, [LN.G3, LN.D4]], [1.2, [LN.F3, LN.A3]], [1.8, [LN.C4, LN.E4, LN.G4]]],
      extra: (v) => { v.noise({ at: 2.45, filter: 'highpass', f: 2600, to: 1500, glide: 0.25, dur: 0.3, vol: 0.03, attack: 0.04 }); } });   // and a page turning
  }

  // ---- the world win: the big bookcase fills up. Nine books fly in and stand on the shelf one by one, each with its
  // score on a gilt plate; then the row does a happy hop, left to right, and little moons and stars drift down. ----
  function win() {
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), one = (n) => n;
    const B0 = 1.0, GAP = 0.42, LINE = B0 + 9 * GAP + 0.35, FAN = LINE + 0.6, END = FAN + 3.6;
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP + 0.3, () => { window.SND.hit('knock', 300); window.SND.buzz(i === 8 ? 'medium' : 'light'); }]),
        ['hop', LINE + 0.1, () => { window.SND.hit('paper', 500); }],
      ],
      draw(ctx, Wd, H, t, st) {
        const s = Math.min(Wd / 360, 1.5), cx = Wd / 2;
        // the reading room: the green wall, a honey floor, a lamp and a fern either side
        const fy = H * 0.76;
        ctx.fillStyle = '#d9a06a'; ctx.fillRect(0, fy, Wd, H - fy);
        ctx.beginPath(); const q = 30 * s;   // the honey basket-weave parquet, as round the course
        for (let y = fy, j = 0; y < H; y += q, j++) for (let x = ((Wd / 2) % q) - q, i = 0; x < Wd; x += q, i++) {
          ctx.rect(x, y, q, q);
          if ((i + j) % 2) { ctx.moveTo(x + q / 3, y); ctx.lineTo(x + q / 3, y + q); ctx.moveTo(x + (2 * q) / 3, y); ctx.lineTo(x + (2 * q) / 3, y + q); }
          else { ctx.moveTo(x, y + q / 3); ctx.lineTo(x + q, y + q / 3); ctx.moveTo(x, y + (2 * q) / 3); ctx.lineTo(x + q, y + (2 * q) / 3); }
        }
        ctx.lineWidth = 1.4; ctx.strokeStyle = '#c98f5a'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(Wd, fy); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        // the story rug in front of the bookcase
        ctx.save(); ctx.translate(cx, fy + (H - fy) * 0.5); ctx.scale(1, 0.32);
        rugArt(ctx, { x: 0, y: 0, r: Math.min(Wd * 0.4, 150 * s) }, one); ctx.restore();
        // two tall arched windows on the wall, the night sky and the moon outside
        for (const sd of [-1, 1]) {
          const ww = Math.min(Wd * 0.22, 92 * s), wh = Math.min(H * 0.3, 170 * s), wx = cx + sd * Math.min(Wd * 0.32, 132 * s) - ww / 2, wy = H * 0.17;
          const arch = (x, y, w, h) => { ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, PI, TAU); ctx.lineTo(x + w, y + h); ctx.closePath(); };
          arch(wx - 6 * s, wy - 6 * s, ww + 12 * s, wh + 12 * s); ctx.fillStyle = C.wood2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
          arch(wx, wy, ww, wh); ctx.fillStyle = '#4a5f8a'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
          if (sd > 0) { circ(ctx, wx + ww * 0.62, wy + ww * 0.42, 11 * s); ctx.fillStyle = C.gold2; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); circ(ctx, wx + ww * 0.62 + 5 * s, wy + ww * 0.42 - 4 * s, 9.5 * s); ctx.fillStyle = '#4a5f8a'; ctx.fill(); }
          for (const [fx, fy0] of [[0.25, 0.3], [0.7, 0.62], [0.32, 0.8]]) { const sx = wx + ww * fx, sy = wy + wh * fy0 * 0.9; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r0 = (i % 2 ? 1.4 : 4) * s; i ? ctx.lineTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0) : ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); } ctx.closePath(); ctx.fillStyle = C.cream; ctx.fill(); }
          ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55); ctx.lineWidth = 3 * s + 2; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3 * s; ctx.strokeStyle = C.wood2; ctx.stroke();
          ctx.beginPath(); ctx.roundRect(wx - 10 * s, wy + wh + 2 * s, ww + 20 * s, 8 * s, 3); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        }
        st.sign(cx, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // the big bookcase: a walnut case with a crown on top and two shelves; the top shelf full already, the middle one waiting
        const bw = Math.min(Wd * 0.94, 340 * s), bh = Math.min(H * 0.52, 290 * s), bx = cx - bw / 2, by = fy - bh;
        ctx.beginPath(); ctx.roundRect(bx - 8 * s, by - 14 * s, bw + 16 * s, 16 * s, 4); ctx.fillStyle = C.wood2; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.fillStyle = C.wood; ctx.fill(); ctx.stroke();
        const sh = [by + 8 * s, by + bh * 0.36, by + bh * 0.72], shH = bh * 0.28 - 8 * s;
        for (const y of sh) { ctx.beginPath(); ctx.rect(bx + 8 * s, y, bw - 16 * s, shH); ctx.fillStyle = C.wood3; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
        // the top and bottom shelves: plain spines, some leaning
        for (const [y, seed] of [[sh[0], 3], [sh[2], 7]]) {
          let x = bx + 10 * s, k = seed;
          while (x < bx + bw - 22 * s) {
            const w = (9 + (k * 5) % 6) * s, hh = shH * (0.74 + ((k * 3) % 4) * 0.07);
            ctx.beginPath(); ctx.roundRect(x, y + shH - hh, w, hh, 1.5); ctx.fillStyle = bookCol(k); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 2 * s, y + shH - hh * 0.78); ctx.lineTo(x + w - 2 * s, y + shH - hh * 0.78); ctx.moveTo(x + 2 * s, y + shH - hh * 0.22); ctx.lineTo(x + w - 2 * s, y + shH - hh * 0.22); ctx.lineWidth = 1.4; ctx.strokeStyle = C.gold2; ctx.stroke();
            x += w + 1; k++;
          }
        }
        // the middle shelf: nine books fly in, one per hole, and stand with their score on a gilt plate
        const y = sh[1], gap = (bw - 20 * s) / 9;
        for (let i = 0; i < 9; i++) {
          const t0 = B0 + i * GAP, p = (t - t0) / 0.32; if (p <= 0) continue;
          const x = bx + 10 * s + gap * (i + 0.5), bwid = gap * 0.86, bht = shH * 0.94;
          const hop = t > LINE ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - LINE - i * 0.07) / 0.4)) * PI)) * 12 * s : 0;
          ctx.save();
          if (p < 1) { const q = ease(p); ctx.translate(x + (i % 2 ? 1 : -1) * (1 - q) * Wd * 0.6, y + shH - (1 - q) * H * 0.35); ctx.rotate((1 - q) * 2.4 * (i % 2 ? 1 : -1)); }
          else ctx.translate(x, y + shH - hop);
          ctx.beginPath(); ctx.roundRect(-bwid / 2, -bht, bwid, bht, 2); ctx.fillStyle = bookCol(i); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-bwid / 2 + 3, -bht * 0.88); ctx.lineTo(bwid / 2 - 3, -bht * 0.88); ctx.moveTo(-bwid / 2 + 3, -bht * 0.12); ctx.lineTo(bwid / 2 - 3, -bht * 0.12); ctx.lineWidth = 1.6; ctx.strokeStyle = C.gold2; ctx.stroke();
          ctx.restore();
          if (p >= 1) st.token(x, y + shH - hop - bht * 0.5, i, Math.min(gap * 0.38, 15 * s));
        }
        // a green banker's lamp on a little table to one side, a potted fern on the other
        const lx = Wd * 0.09, ly = H - 10 * s;
        ctx.save(); ctx.translate(lx, ly); ctx.scale(s * 1.3, s * 1.3);
        ctx.beginPath(); ctx.roundRect(-14, -24, 28, 5, 2); ctx.fillStyle = C.wood2; ctx.fill(); ctx.lineWidth = 2 / s; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-2, -19, 4, 15, 1); ctx.fillStyle = C.wood; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-8, -5, 16, 5, 2); ctx.fillStyle = C.wood; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-7, -28, 14, 4, 2); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -37); ctx.lineWidth = 2.6; ctx.strokeStyle = C.gold; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-13, -35); ctx.quadraticCurveTo(-12, -45, 0, -45); ctx.quadraticCurveTo(12, -45, 13, -35); ctx.closePath(); ctx.fillStyle = '#4f9a6a'; ctx.fill(); ctx.lineWidth = 2 / s; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.restore();
        const fx = Wd * 0.92, fyy = H - 12 * s;
        ctx.save(); ctx.translate(fx, fyy); ctx.scale(s * 1.3, s * 1.3);
        for (const [a, L] of [[-1.1, 18], [-0.5, 22], [0, 24], [0.5, 22], [1.1, 18]]) { const ex = Math.sin(a) * L, ey = -26 - Math.cos(a) * L; ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(ex * 0.4, ey + 4, ex, ey); ctx.lineWidth = 2.4; ctx.strokeStyle = '#5fa252'; ctx.stroke(); for (let q = 0.3; q < 1; q += 0.18) { ctx.beginPath(); ctx.ellipse(ex * q, -26 + (ey + 26) * q, 3.4, 1.6, a + 1.2, 0, TAU); ctx.fillStyle = '#7cbf6a'; ctx.fill(); } }
        ctx.beginPath(); ctx.moveTo(-9, -26); ctx.lineTo(9, -26); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fillStyle = '#c9785a'; ctx.fill(); ctx.lineWidth = 2 / s; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
        // little moons and stars drifting down after the hop
        if (t > FAN && !st.reduced) for (let k = 0; k < 12; k++) {
          const q = (t - FAN - k * 0.14) / 2.6; if (q <= 0 || q > 1) continue;
          const x = Wd * ((k * 0.137 + 0.05) % 1), yy = -24 + q * (fy + 10);
          ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.sin(q * 6 + k) * 0.5); ctx.scale(s, s);
          if (k % 2) { ctx.beginPath(); ctx.arc(0, 0, 8, 0.6, TAU - 0.6); ctx.arc(4, 0, 6.4, TAU - 0.9, 0.9, true); ctx.closePath(); ctx.fillStyle = C.gold2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); }
          else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - PI / 2, r0 = i % 2 ? 3.4 : 8; i ? ctx.lineTo(Math.cos(a) * r0, Math.sin(a) * r0) : ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); } ctx.closePath(); ctx.fillStyle = k % 4 ? C.cream : C.gold; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); }
          ctx.restore();
        }
      },
    };
  }

  W.library = {
    id: 'library', order: 21, name: 'Storybook Library', mapName: 'Storybook Library', tag: 'secret shelves and rolling ladders', caddie: 'gator', caddieLook: 'bowtie', sign: 'library',
    hello: 'Welcome to the Storybook Library! It\'s closed for the night, so the shelves are all ours. Pickle will hold the flag.',
    ace: 'A hole in one! A real page-turner!', finish: 'Finish Storybook Library', sinkVoice: 'clink', rail: 'wood',
    dropLines: ['Oops! Here it is again.'],
    confetti: ['star', 'dot', 'star', 'dot'],
    header: 'img/library/library-header.svg',
    wall: { color: '#4f7a6a', deep: '#3f6a5a', img: 'img/library/library-wall.svg' },
    sounds: { chair: 'thup', secret: 'thup', button: 'paper', ladder: 'knock', drawer: 'knock', chess: 'knock', pouf: 'squish', stack: 'knock' },
    boardSound: 'knock', amb: 'library',
    win,
    holes: [
      // 1. the cup is behind a bookcase: touch the red book and the secret bookcase slides open
      { name: 'The Red Book', par: 2, tee: [224, 532], cup: [140, 132], cadAt: [334, 142],
        tip: 'Push the red book and the secret bookcase slides open. Bank off it and you might go straight through!',
        course: rect(64, 64, 296, 576),
        blocks: [shelf(64, 236, 156, 252), shelf(228, 236, 296, 252), rect(282, 392, 296, 448)],
        gates: [secret(156, 244, 228, 244)],
        buttons: [redBook(282, 392, 296, 448, 'w', [0])],
        bumpers: [chair(240, 458, 14)],
        decor: {} },

      // 2. a rolling ladder glides along the bookcase, in front of the gap: go when it has rolled out of the way
      { name: 'Rolling Ladder', par: 2, tee: [180, 536], cup: [180, 130], cadAt: [330, 140],
        tip: 'The ladder rolls along the bookcase. Putt through the gap when it rolls out of the way!',
        course: [[70, 104], [110, 64], [250, 64], [290, 104], [290, 576], [70, 576]],
        blocks: [shelf(70, 290, 150, 308), shelf(210, 290, 290, 308)],
        movers: [ladder(104, 318, 256, 318, { period: 4.2 })],
        decor: {} },

      // 3. the window seat cuts the corner: bank off it, round to the cup
      { name: 'Window Seat', par: 2, tee: [244, 540], cup: [104, 110], cadAt: [22, 120],
        tip: 'Bank off the window seat in the corner, past the cushion, and round to the cup!',
        course: [[64, 64], [224, 64], [300, 140], [300, 576], [188, 576], [188, 216], [64, 216]],
        bumpers: [pouf(212, 196, 15, 1)],
        decor: { seat: [224, 64, 300, 140], window: [311, 52] } },

      // 4. the book-return slot goes straight through the bookcase to the cup; or go the long way round
      { name: 'Book Return', par: 2, tee: [116, 540], cup: [240, 120], cadAt: [334, 130],
        tip: 'Angle the ball into the book-return slot for a hole in one, or play safe round the end of the shelves.',
        course: rect(64, 64, 296, 576),
        blocks: [shelf(124, 292, 296, 316), shelf(150, 64, 166, 156)],
        tunnels: [slot(240, 324, 240, 284, -PI / 2, -PI / 2)],
        decor: {} },

      // 5. a row of pawns on the chessboard: one has moved up two squares, so slip through where it was
      { name: 'Pawn Row', par: 3, tee: [120, 540], cup: [250, 190], cadAt: [334, 200],
        tip: 'One pawn has stepped forward. Slip through the gap it left, past the pawn!',
        course: [[90, 64], [270, 64], [296, 90], [296, 550], [270, 576], [90, 576], [64, 550], [64, 90]],
        bumpers: [0, 1, 2, 3, 5, 6, 7].map((k) => piece(78.5 + 29 * k, 330)).concat([piece(194.5, 272)]),
        decor: { board: [64, 228.5, [8, 5], 29], trail: [[194.5, 330], [194.5, 301]] } },

      // 6. card catalogue drawers slide out across the aisle and back: time it past both
      { name: 'Card Catalogue', par: 3, tee: [200, 476], cup: [200, 110], cadAt: [304, 120],
        tip: 'The card catalogue drawers slide in and out. Time it to roll past while they\'re in!',
        course: rect(110, 64, 262, 576),
        blocks: [shelf(110, 180, 140, 440)],
        movers: [drawer(86, 250, 197, 250, { phase: 0, face: 140 }), drawer(86, 370, 197, 370, { phase: 0.5, face: 140 })],
        decor: { catalogue: [[110, 180, 140, 440]] } },

      // 7. the red book sits in a nook, and a ladder rolls across the nook's mouth: push it when the ladder is clear
      { name: 'Behind the Ladder', par: 2, tee: [150, 540], cup: [235, 140], cadAt: [334, 150],
        tip: 'The red book is in its nook, behind the rolling ladder. Push it when the ladder rolls clear, and the bookcase opens!',
        course: [[64, 64], [296, 64], [296, 576], [64, 576], [64, 474], [36, 474], [36, 366], [64, 366]],
        blocks: [shelf(64, 236, 150, 252), shelf(210, 236, 296, 252), rect(36, 392, 50, 448)],
        gates: [secret(150, 244, 210, 244)],
        buttons: [redBook(36, 392, 50, 448, 'e', [0])],
        movers: [ladder(73, 316, 73, 524, { ang: PI / 2, len: 34, period: 4.6 })],
        decor: {} },

      // 8. story time: a thick round rug in the rotunda slows the ball right down; putt firmly across it, past the cushions
      { name: 'Story Time', par: 2, tee: [150, 516], cup: [206, 226], cadAt: [334, 234],
        tip: 'The story rug is thick and soft. Putt firmly to roll right across it, past the cushions!',
        course: TG_SHAPES.circle(180, 320, 128, 28, 252),
        slow: [{ x: 180, y: 340, r: 80, rug: true, fric: 110, drag: 1.8 }],
        bumpers: [pouf(112, 252, 16, 0), pouf(252, 300, 16, 1), pouf(128, 372, 15, 2), pouf(236, 400, 15, 0)],
        decor: {} },

      // 9. the grand reading room: through the book return, off the red book, through the secret bookcase, past the ladder
      { name: 'Reading Room', par: 3, tee: [240, 540], cup: [173, 124], cadAt: [334, 134],
        tip: 'Through the book return, off the red book, and in through the secret bookcase. Mind the ladder!',
        course: rect(64, 64, 296, 576),
        blocks: [shelf(64, 380, 296, 400), shelf(64, 216, 212, 232), rect(282, 278, 296, 322)],
        tunnels: [slot(240, 408, 240, 372, -PI / 2, -1.043)],
        gates: [secret(212, 224, 296, 224)],
        buttons: [redBook(282, 278, 296, 322, 'w', [0])],
        movers: [ladder(130, 246, 250, 246, { period: 5 })],
        decor: {} },
    ],
  };
})();
