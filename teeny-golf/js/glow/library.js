// Teeny Golf glow-up for Storybook Library: its setting, bookcases and art (hooks: see the GLOW notes in js/kit-art.js).
// Art only: no collision shape, hole, tip or win changes here.
// The course is the reading room's sage carpet. Round it, on a honey basket-weave parquet, where the course leaves room:
// tall bookcases, a red reading armchair, a green banker's lamp on a side table, a globe on its stand, potted ferns,
// a tea tray, a returns cart, piles of books, chess pieces from Pickle's game (Chess Pals' own drawings) and, by the
// window seat, a bay window with the moon. The wall bars are bookcases full of books; the world's flair: knock one
// and a book hops up out of the shelf where the ball hit, and settles back.
(() => {
  if (!window.KIT_ART || !KIT_ART.glow) return;
  const OUT = '#7a4e32', TAU = Math.PI * 2, PI = Math.PI;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ink = (ctx, lw) => { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); };
  const disc = (ctx, x, y, r, fill, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const oval = (ctx, x, y, rx, ry, fill, lw, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) ink(ctx, lw); };
  const C = { wood: '#a8683f', wood2: '#c48452', wood3: '#84502f', honey: '#d9a06a', honey2: '#c98f5a', honey3: '#e6b47e', red: '#c8504a', red2: '#e07468', gold: '#e8b84a', gold2: '#f5d27a',
    cream: '#fff8e8', paper: '#f8efdc', green: '#4f9a6a', green2: '#3f7f56', teal: '#5fb3a6', sea: '#8fc8ee', leaf: '#7cbf6a', leaf2: '#5fa252', night: '#4a5f8a', night2: '#5d74a3', plum: '#8f7aa8' };
  const BOOK = ['#c8504a', '#5fb3a6', '#e8b84a', '#8f7aa8', '#7fa6e0', '#7cbf6a', '#f4a6bd', '#c48452', '#f3e6c8', '#4f7a6a'];
  function fit(ctx, T, api, k, x, y, w, h) {
    const p = api.SP[T.id] && api.SP[T.id][k]; if (!p) return false;
    const s = Math.min(w / p.w, h / p.h), dw = p.w * s, dh = p.h * s;
    ctx.drawImage(p.im, x + (w - dw) / 2, y + (h - dh), dw, dh);   // (stood on the bottom of its box)
    return true;
  }
  let curH = null, curT = null, curApi = null;
  function setting(ctx, h, px, T, api, o) {
    curH = h; curT = T; curApi = api;
    const lw = px(1.8), keep = [[h.cup[0], h.cup[1], 40]].concat(h.cadAt ? [[h.cadAt[0], h.cadAt[1] - 22, 34]] : []);   // (props stay clear of the caddie's spot)
    const L = api.layout(h, keep), r = L.rnd;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    rr(ctx, 3, 3, 354, 594, 16); ctx.save(); ctx.clip();
    o.ground(ctx, h, lw, r, L);
    ctx.restore();
    rr(ctx, 3, 3, 354, 594, 16); ctx.lineWidth = px(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    const draw = (f) => (typeof f === 'string' ? (c, x, y, w, hh) => fit(c, T, api, f, x, y, w, hh) : (c, x, y, w, hh) => f(c, x, y, lw, r, w, hh));
    const put = (w, hh, f) => { const d = draw(f); return L.place(w, hh, (x, y) => d(ctx, x, y, w, hh), 14); };
    const d = h.decor || {};
    if (d.window) { const [wx, wy] = d.window; bay(ctx, wx - 30, wy - 28, lw * 0.9, 60, 56); L.taken.push([wx - 34, wy - 32, wx + 34, wy + 32]); }
    const big = o.pieces.slice();
    for (let i = big.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [big[i], big[j]] = [big[j], big[i]]; }
    for (const [w, hh, f] of o.first) put(w, hh, f);
    for (const [w, hh, f] of big) put(w, hh, f);
    for (const [w, hh, f, n] of o.extra || []) for (let i = 0; i < n; i++) put(w, hh, f);
    ctx.restore();
  }

  // ---- the pieces, upright, each in its box (x, y top left; w x h) ----
  function bookcaseUp(ctx, x, y, lw, r, w, hh) {   // 44 x 62: a tall bookcase, three shelves of books
    rr(ctx, x, y, w, hh, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    rr(ctx, x - 2, y - 3, w + 4, 6, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    const sh = (hh - 10) / 3;
    for (let k = 0; k < 3; k++) {
      const y0 = y + 5 + k * sh, y1 = y0 + sh - 4;
      ctx.beginPath(); ctx.rect(x + 4, y0, w - 8, sh - 4); ctx.fillStyle = C.wood3; ctx.fill();
      let bx = x + 5, n = Math.floor(r() * 10);
      while (bx < x + w - 9) {
        const bw = 4 + Math.floor(r() * 3), bh = (sh - 6) * (0.7 + r() * 0.3), lean = bx > x + w - 16 && r() < 0.5;
        ctx.save(); ctx.translate(bx, y1); if (lean) ctx.rotate(0.22);
        rr(ctx, 0, -bh, bw, bh, 1); ctx.fillStyle = BOOK[n % BOOK.length]; ctx.fill(); ink(ctx, lw * 0.6); ctx.restore();
        bx += bw + 0.6; n++;
      }
      ctx.beginPath(); ctx.moveTo(x + 3, y1 + 0.5); ctx.lineTo(x + w - 3, y1 + 0.5); ctx.lineWidth = 2.2; ctx.strokeStyle = C.wood2; ctx.stroke();
    }
  }
  function armchair(ctx, x, y, lw) {   // 44 x 40: a red wingback reading chair with a cream cushion
    rr(ctx, x + 6, y + 1, 32, 26, 8); ctx.fillStyle = C.red; ctx.fill(); ink(ctx, lw);
    for (const ax of [x + 1, x + 33]) { rr(ctx, ax, y + 14, 10, 20, 5); ctx.fillStyle = C.red2; ctx.fill(); ink(ctx, lw); }
    rr(ctx, x + 10, y + 21, 24, 11, 4); ctx.fillStyle = C.cream; ctx.fill(); ink(ctx, lw);
    for (const fx of [x + 7, x + 34]) { rr(ctx, fx, y + 34, 4, 6, 1); ctx.fillStyle = C.wood3; ctx.fill(); ink(ctx, lw * 0.8); }
    disc(ctx, x + 22, y + 11, 1.8, '#a83f3a', 0);
  }
  function lampTable(ctx, x, y, lw) {   // 30 x 46: a green banker's lamp on a round side table
    rr(ctx, x + 1, y + 26, 28, 5, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    rr(ctx, x + 13, y + 31, 4, 12, 1); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 7, y + 42, 16, 4, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8);
    rr(ctx, x + 8, y + 22, 14, 4, 2); ctx.fillStyle = C.gold; ctx.fill(); ink(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(x + 15, y + 22); ctx.lineTo(x + 15, y + 13); ctx.lineWidth = 2.6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y + 15); ctx.quadraticCurveTo(x + 3, y + 5, x + 15, y + 5); ctx.quadraticCurveTo(x + 27, y + 5, x + 28, y + 15); ctx.closePath(); ctx.fillStyle = C.green; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 7, y + 10); ctx.quadraticCurveTo(x + 10, y + 7.5, x + 15, y + 7.5); ctx.lineWidth = 1.6; ctx.strokeStyle = '#7fc196'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 23, y + 15); ctx.lineTo(x + 23, y + 20); ctx.lineWidth = 1.2; ctx.strokeStyle = C.gold; ctx.stroke(); disc(ctx, x + 23, y + 21, 1.4, C.gold, 0);
  }
  function globe(ctx, x, y, lw) {   // 30 x 44: a globe on its wooden stand (sea blue, two green lands)
    ctx.beginPath(); ctx.arc(x + 15, y + 16, 15, PI * 0.6, PI * 2.4); ctx.lineWidth = 2.6 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = C.gold; ctx.stroke();
    disc(ctx, x + 15, y + 16, 12, C.sea, lw);
    ctx.save(); ctx.beginPath(); ctx.arc(x + 15, y + 16, 12, 0, TAU); ctx.clip();
    oval(ctx, x + 10, y + 11, 5, 4, C.leaf, 0, 0.4); oval(ctx, x + 19, y + 21, 6, 3.6, C.leaf, 0, -0.3); ctx.restore();
    ctx.beginPath(); ctx.moveTo(x + 15, y + 31); ctx.lineTo(x + 15, y + 39); ctx.lineWidth = 3 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.wood; ctx.stroke();
    rr(ctx, x + 6, y + 38, 18, 5, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
  }
  function teaTray(ctx, x, y, lw, r) {   // 40 x 32: a little table with the teapot and a teacup (props.js drawings)
    rr(ctx, x + 1, y + 22, 38, 5, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    for (const fx of [x + 5, x + 31]) { rr(ctx, fx, y + 27, 4, 5, 1); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw * 0.8); }
    fit(ctx, curT, curApi, 'teapot-0', x + 1, y, 24, 23); fit(ctx, curT, curApi, 'teacup-0', x + 23, y + 9, 15, 14);
  }
  function cart(ctx, x, y, lw, r) {   // 42 x 36: the returns cart, books on its shelf, two wheels
    rr(ctx, x + 2, y + 10, 38, 18, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    let bx = x + 5; for (let k = 0; k < 6; k++) { const bw = 5, bh = 10 + ((k * 3) % 4); rr(ctx, bx, y + 22 - bh, bw, bh, 1); ctx.fillStyle = BOOK[(k * 3 + 1) % BOOK.length]; ctx.fill(); ink(ctx, lw * 0.6); bx += bw + 0.8; }
    ctx.beginPath(); ctx.moveTo(x + 4, y + 22); ctx.lineTo(x + 38, y + 22); ctx.lineWidth = 2.4; ctx.strokeStyle = C.wood2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 40, y + 12); ctx.lineTo(x + 40, y + 2); ctx.lineTo(x + 35, y + 2); ctx.lineWidth = 2.4; ctx.strokeStyle = C.gold; ctx.stroke();
    for (const wx of [x + 9, x + 33]) disc(ctx, wx, y + 31, 4.2, '#5a4a52', lw);
  }
  const borrowed = (k) => k;   // (a props.js or Chess Pals drawing, by its key)
  function bay(ctx, x, y, lw, W = 72, H = 64) {   // W x H (drawn at 72 x 64): the bay window by the window seat: an arched window, the night sky, the moon and two stars
    ctx.save(); ctx.translate(x, y); ctx.scale(W / 72, H / 64); x = 0; y = 0;
    ctx.beginPath(); ctx.moveTo(x, y + 64); ctx.lineTo(x, y + 26); ctx.arc(x + 36, y + 26, 36, PI, TAU); ctx.lineTo(x + 72, y + 64); ctx.closePath(); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, lw);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 60); ctx.lineTo(x + 6, y + 26); ctx.arc(x + 36, y + 26, 30, PI, TAU); ctx.lineTo(x + 66, y + 60); ctx.closePath(); ctx.fillStyle = C.night; ctx.fill(); ink(ctx, lw * 0.8);
    disc(ctx, x + 48, y + 18, 7, C.gold2, lw * 0.8); disc(ctx, x + 51, y + 15.5, 6, C.night, 0);
    for (const [sx, sy] of [[x + 20, y + 16], [x + 26, y + 40], [x + 54, y + 44]]) { ctx.beginPath(); ctx.moveTo(sx, sy - 3); ctx.lineTo(sx + 1, sy - 1); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx + 1, sy + 1); ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - 1, sy + 1); ctx.lineTo(sx - 3, sy); ctx.lineTo(sx - 1, sy - 1); ctx.closePath(); ctx.fillStyle = C.cream; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x + 36, y - 4); ctx.lineTo(x + 36, y + 60); ctx.moveTo(x + 6, y + 34); ctx.lineTo(x + 66, y + 34); ctx.lineWidth = 3 + lw; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.wood2; ctx.stroke();
    rr(ctx, x - 3, y + 58, 78, 6, 2); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
    ctx.restore();
  }

  // a book hops out of a bookcase where the ball knocks it (the flair), per hole
  const pops = new WeakMap();
  function popsOf(h) { let p = pops.get(h); if (!p) { p = { list: [], last: new Map() }; pops.set(h, p); } return p; }

  KIT_ART.glow.library = {
    setting(ctx, h, px, T, api) {
      setting(ctx, h, px, T, api, {
        // a honey parquet: square basket-weave blocks, three boards each, turning every other square
        ground(c) {
          c.fillStyle = C.honey; c.fillRect(0, 0, 360, 600);
          c.lineWidth = 1.4; c.strokeStyle = C.honey2;
          for (let y = 0; y < 600; y += 30) for (let x = 0; x < 360; x += 30) {
            c.beginPath(); c.rect(x, y, 30, 30);
            if (((x + y) / 30) % 2) { c.moveTo(x + 10, y); c.lineTo(x + 10, y + 30); c.moveTo(x + 20, y); c.lineTo(x + 20, y + 30); }
            else { c.moveTo(x, y + 10); c.lineTo(x + 30, y + 10); c.moveTo(x, y + 20); c.lineTo(x + 30, y + 20); }
            c.stroke();
          }
          c.fillStyle = 'rgba(230,180,126,.6)'; for (let k = 0; k < 16; k++) { const x = ((k * 97) % 12) * 30 + 3, y = ((k * 173) % 20) * 30 + 3; c.fillRect(x, y, 24, 4); }
        },
        first: [[44, 62, bookcaseUp], [44, 40, armchair]],
        pieces: [[44, 62, bookcaseUp], [30, 46, lampTable], [30, 44, globe], [30, 38, borrowed('fern-pot-0')], [40, 32, teaTray], [42, 36, cart],
          [32, 32, borrowed('book-2')], [30, 28, borrowed('book-1')], [24, 34, borrowed('pawn-w')], [24, 34, borrowed('pawn-b')], [28, 38, borrowed('knight-w')], [28, 42, borrowed('king-b')]],
        extra: [[30, 38, borrowed('fern-pot-0'), 1], [32, 32, borrowed('book-2'), 1], [24, 34, borrowed('pawn-w'), 1]],
      });
    },
    // the wall bars are bookcases from above (the red book's little case is drawn live, as it moves)
    block(ctx, b, px, T, api) {
      const q = api.bbox(b), h = curH;
      if (h && (h.buttons || []).some((u) => u.red && Math.abs(u.red[0] - q.x0) < 1 && Math.abs(u.red[1] - q.y0) < 1 && Math.abs(u.red[2] - q.x1) < 1 && Math.abs(u.red[3] - q.y1) < 1)) return true;
      const cat = ((h && h.decor && h.decor.catalogue) || []).some((r) => Math.abs(r[0] - q.x0) < 1 && Math.abs(r[1] - q.y0) < 1 && Math.abs(r[2] - q.x1) < 1 && Math.abs(r[3] - q.y1) < 1);
      if (cat) {   // the card catalogue cabinet: a walnut case of little drawers, each with a cream label and a brass pull
        const lw = px(2), w = q.x1 - q.x0, hh = q.y1 - q.y0;
        rr(ctx, q.x0, q.y0, w, hh, 3); ctx.fillStyle = C.wood; ctx.fill(); ink(ctx, lw);
        const n = Math.max(2, Math.round(hh / 18)), dh = (hh - 6) / n;
        for (let k = 0; k < n; k++) {
          const y = q.y0 + 3 + k * dh;
          rr(ctx, q.x0 + 3, y + 1, w - 6, dh - 2, 2); ctx.fillStyle = C.wood2; ctx.fill(); ink(ctx, px(1.2));
          rr(ctx, q.x0 + 6, y + dh / 2 - 3.5, w * 0.42, 7, 1); ctx.fillStyle = C.paper; ctx.fill(); ink(ctx, px(1));
          disc(ctx, q.x1 - 8, y + dh / 2, 2.2, C.gold, px(1));
        }
        return true;
      }
      if (T.look && T.look.bookcase) { T.look.bookcase(ctx, q, px, Math.floor(q.x0 * 0.37 + q.y0 * 0.21)); return true; }
      return false;
    },
    slow(ctx, s) { return !!s.rug; },
    live(ctx, S, px, reduced, T, api) {
      const h = S.h, b = S.ball, P = popsOf(h), sp = Math.hypot(b.vx || 0, b.vy || 0);
      if (sp > 30) for (const bl of h.blocks || []) {
        const q = api.bbox(bl);
        if ((h.buttons || []).some((u) => u.red && Math.abs(u.red[0] - q.x0) < 1 && Math.abs(u.red[1] - q.y0) < 1)) continue;
        const nx = Math.max(q.x0, Math.min(q.x1, b.x)), ny = Math.max(q.y0, Math.min(q.y1, b.y));
        if (Math.hypot(b.x - nx, b.y - ny) > 9) continue;
        const k = q.x0 * 1000 + q.y0, last = P.last.get(k);
        if (last != null && S.t - last < 0.35) continue;
        P.last.set(k, S.t);
        const along = q.x1 - q.x0 >= q.y1 - q.y0;
        P.list.push({ x: along ? nx : (q.x0 + q.x1) / 2, y: along ? (q.y0 + q.y1) / 2 : ny, along, t: S.t, col: BOOK[Math.floor(nx + ny) % BOOK.length], dx: Math.sign(b.x - nx), dy: Math.sign(b.y - ny) });
        if (P.list.length > 8) P.list.shift();
      }
      for (const p of P.list) {
        const k = (S.t - p.t) / 0.5; if (k < 0 || k > 1) continue;
        const up = reduced ? 0.3 : Math.sin(k * PI), s = 1 + 0.55 * up, w = p.along ? 5 : 11, hh = p.along ? 11 : 5;
        ctx.save(); ctx.translate(p.x + p.dx * up * 5, p.y + p.dy * up * 5); ctx.rotate((reduced ? 0 : Math.sin(k * PI * 2) * 0.25)); ctx.scale(s, s);
        rr(ctx, -w / 2, -hh / 2, w, hh, 1); ctx.fillStyle = p.col; ctx.fill(); ink(ctx, px(1.4));
        ctx.beginPath(); if (p.along) { ctx.moveTo(-1.5, -hh / 2 + 2); ctx.lineTo(-1.5, hh / 2 - 2); } else { ctx.moveTo(-w / 2 + 2, -1.5); ctx.lineTo(w / 2 - 2, -1.5); } ctx.lineWidth = px(1); ctx.strokeStyle = C.gold2; ctx.stroke();
        ctx.restore();
      }
    },
  };
})();
