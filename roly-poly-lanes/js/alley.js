// Roly Poly Lanes: draws the alley. House style: flat fills, one #7a4e32 outline, no gradients, no glows.
// A lane-view camera sits behind the ball and follows it down the lane; everything is drawn far to near.
// The carpet print has no outline on purpose (it is a print, and it stays quiet beside the outlined things).
window.ALLEY = (() => {
  'use strict';
  const L = window.LANE, INK = '#7a4e32';
  const CAM_H = 1.85, CAM_BACK = 2.6;                 // camera height, and how far behind the ball it sits
  const WALL_Y = L.DECK_END + 0.55, MASK_Y = L.DECK_END - 0.05;
  const BRIGHT = { coral: '#f0745c', butter: '#ffd166', mint: '#9fe0b8', sky: '#8fd0f2', pink: '#f9aebd', cream: '#fff4dc' };

  // Retro Rollers: the royal blue carpet with party shapes, a cream wall with a painted mural, walnut panelling
  const LOOKS = {
    retro: { name: 'Retro Rollers', carpet: '#2c3d96', motifs: ['squiggle', 'zigzag', 'triangle', 'dot', 'star', 'bits', 'ring', 'dot', 'squiggle', 'triangle'],
      ink: ['coral', 'butter', 'mint', 'sky', 'butter', 'mint', 'coral', 'sky', 'pink'], wall: '#fff1d2', mask: '#fff4dc', lip: '#f0745c', navy: '#2c3d96', page: '#24327c' },
  };
  const WALL = { panel: '#8b5a3a', panelIn: '#9c6843', rail: '#74482d', wave: '#ffd166', wave2: '#f9aebd', lampOn: '#ffd166', lampOff: '#fff4dc' };
  const WOOD = { lane: '#f3d39c', approach: '#ecc68c', seam: '#e2bb7e', gutter: '#96694a', gutterLow: '#7d5539', cap: '#74482d', arrow: '#c98a52', pit: '#4a2f24', pitBack: '#3b2620' };

  let ctx, W, H, cam, look = LOOKS.retro;

  // ---- the artist's drawings (img/): 100 units = 1 metre, each facing the camera ----
  // Each is kept as a few ready-made bitmaps at different sizes, so the camera's glide never redraws a vector
  // and far-away pieces stay smooth. Until they have loaded, the code-drawn stand-ins below show instead.
  const ART_V = 'rp11', LIST = window.ROLY_ART || { pieces: {}, balls: {} };
  const ART = {}, LEVELS = [0.8, 1.6, 2.4, 3.4, 5, 8, 12];      // bitmap pixels per art unit
  let artLeft = Object.keys(LIST.pieces).length, artReady = false;
  for (const [id, [file, vx, vy, w, h]] of Object.entries(LIST.pieces)) {
    const img = new Image();
    img.onload = () => { ART[id] = { img, vx, vy, w, h, c: {} }; if (--artLeft === 0) artReady = true; };
    img.src = `img/${file}?v=${ART_V}`;
  }
  // draw a piece with the top-left of its drawing at x, y and u screen pixels per art unit (flip mirrors it about its own middle)
  function piece(id, x, y, u, flip) {
    const a = ART[id]; if (!a) return;
    const m = ctx.getTransform(), need = u * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)), cap = 4096 / Math.max(a.w, a.h);
    let lv = LEVELS[0]; for (const l of LEVELS) { if (l > cap) break; lv = l; if (l >= need) break; }
    let c = a.c[lv];
    if (!c) { c = a.c[lv] = document.createElement('canvas'); c.width = Math.ceil(a.w * lv); c.height = Math.ceil(a.h * lv); c.getContext('2d').drawImage(a.img, 0, 0, c.width, c.height); }
    if (flip) { ctx.save(); ctx.translate(x + a.w * u, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, a.w * u, a.h * u); ctx.restore(); }
    else ctx.drawImage(c, x, y, a.w * u, a.h * u);
  }
  function frame(c, w, h, camY, lookId) {
    ctx = c; W = w; H = h; look = LOOKS[lookId] || LOOKS.retro;
    const ballY = H * 0.84;
    const s = Math.min(H * 0.68 / CAM_H, W * 0.96 / (2 * (L.HALF + L.GUT)));     // pixels per metre at the ball
    cam = { y: camY, f: s * CAM_BACK, hz: ballY - CAM_H * s };
  }
  // world (x across, y down the lane, z up) to the screen
  function P(x, y, z = 0) {
    const d = Math.max(0.4, y - cam.y), s = cam.f / d;
    return { x: W / 2 + x * s, y: cam.hz + (CAM_H - z) * s, s, d };
  }
  const near = () => cam.y + 0.45;
  function quad(x0, x1, y0, y1, fill, z = 0) {
    y0 = Math.max(y0, near()); if (y1 <= y0) return;
    const a = P(x0, y0, z), b = P(x1, y0, z), c = P(x1, y1, z), d = P(x0, y1, z);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function line(x0, y0, x1, y1, w, col = INK, z = 0) {
    y0 = Math.max(y0, near()); y1 = Math.max(y1, near());
    const a = P(x0, y0, z), b = P(x1, y1, z);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  }
  // something lying flat on the floor at x, y: inside f, one unit is one art unit and down the drawing is towards us
  function floor(x, y, f) { const p = P(x, y); ctx.save(); ctx.transform(p.s, 0, -x * p.s / p.d, -CAM_H * p.s / p.d, p.x, p.y); ctx.scale(0.01, -0.01); f(); ctx.restore(); }
  const PRINTS = ['squiggle', 'zigzag', 'triangle', 'dot', 'ring', 'star', 'bits', 'spiral', 'bolt', 'boomerang'], INKS = ['coral', 'butter', 'mint', 'sky', 'pink'];
  const hash = (i, j, k = 0) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---- the carpet print: playful shapes, each about 30 cm, drawn flat on the floor ----
  function star(c, r, n = 5, inner = 0.48) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  }
  const MOTIF = {
    squiggle(c, col) { c.beginPath(); c.moveTo(-0.17, 0.03); c.bezierCurveTo(-0.11, -0.12, -0.06, -0.12, 0, 0.02); c.bezierCurveTo(0.06, 0.15, 0.11, 0.15, 0.17, -0.02); c.lineWidth = 0.05; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); },
    zigzag(c, col) { c.beginPath(); c.moveTo(-0.16, 0.05); c.lineTo(-0.08, -0.06); c.lineTo(0, 0.05); c.lineTo(0.08, -0.06); c.lineTo(0.16, 0.05); c.lineWidth = 0.045; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); },
    triangle(c, col) { c.beginPath(); c.moveTo(0, -0.13); c.lineTo(0.13, 0.1); c.lineTo(-0.13, 0.1); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 0.04; c.strokeStyle = col; c.stroke(); },
    dot(c, col) { c.beginPath(); c.arc(0, 0, 0.065, 0, 7); c.fillStyle = col; c.fill(); },
    ring(c, col) { c.beginPath(); c.arc(0, 0, 0.09, 0, 7); c.lineWidth = 0.04; c.strokeStyle = col; c.stroke(); },
    star(c, col) { star(c, 0.13); c.fillStyle = col; c.fill(); },
    sparkle(c, col) { star(c, 0.14, 4, 0.3); c.fillStyle = col; c.fill(); },
    bits(c, col, alt) { [[-0.11, -0.07, 0.5], [0.05, -0.1, -0.6], [0.11, 0.06, 1.2], [-0.04, 0.09, -0.2]].forEach(([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 2 ? alt : col; c.fillRect(-0.04, -0.016, 0.08, 0.032); c.restore(); }); },
    planet(c, col, alt) { c.beginPath(); c.arc(0, 0, 0.085, 0, 7); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(0, 0, 0.16, 0.045, -0.4, 0, 7); c.lineWidth = 0.028; c.strokeStyle = alt; c.stroke(); },
    moon(c, col) { c.beginPath(); c.arc(0, 0, 0.11, 0.6, 5.1); c.bezierCurveTo(0.0, -0.06, 0.0, 0.03, 0.09, 0.062); c.closePath(); c.fillStyle = col; c.fill(); },
    boomerang(c, col) { c.beginPath(); c.moveTo(-0.15, 0.08); c.quadraticCurveTo(0, -0.2, 0.15, 0.08); c.quadraticCurveTo(0, -0.06, -0.15, 0.08); c.closePath(); c.fillStyle = col; c.fill(); },
    diamond(c, col) { c.beginPath(); c.moveTo(0, -0.13); c.lineTo(0.075, 0); c.lineTo(0, 0.13); c.lineTo(-0.075, 0); c.closePath(); c.fillStyle = col; c.fill(); },
  };
  function carpet() {
    const CELL = 0.56, edge = L.HALF + L.GUT + 0.16;
    const j0 = Math.floor((cam.y + 0.9) / CELL), j1 = Math.min(Math.floor((WALL_Y - 0.25) / CELL), j0 + 30);
    for (let j = j1; j >= j0; j--) {
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 9; i++) {
          const h = hash(i, j, side), y = (j + 0.2 + hash(i, j, side + 5) * 0.6) * CELL, x = side * (edge + 0.2 + (i + hash(j, i, side + 9) * 0.7) * CELL);
          const p = P(x, y); if (p.x < -40 || p.x > W + 40 || p.d < 0.9 || p.d > 11.5) continue;
          const kind = look.motifs[Math.floor(h * look.motifs.length)], n = look.ink.length, ci = Math.floor(hash(i, j, side + 2) * n);
          ctx.save();
          ctx.transform(p.s, 0, -x * p.s / p.d, -CAM_H * p.s / p.d, p.x, p.y);
          ctx.rotate(hash(i, j, side + 3) * 6.283);
          if (artReady) { ctx.scale(0.01, 0.01); piece(`carpet-${PRINTS[Math.floor(h * PRINTS.length)]}-${INKS[Math.floor(hash(i, j, side + 2) * INKS.length)]}`, -17, -17, 1); }
          else MOTIF[kind](ctx, BRIGHT[look.ink[ci]], BRIGHT[look.ink[(ci + 2) % n]]);
          ctx.restore();
        }
      }
    }
  }

  // The back wall, far to near: a cream wall with a painted mural (ribbons and big shapes), a lamp rail,
  // walnut panelling with a cream cap, then the carpet. The pin-setter hood and the hanging score screen sit
  // nearer the camera, so they slide against the wall as the ball rolls down.
  // the artist's wall, in her layers: mural, lamp rail, shelf, panelling, posters (heights from the art's manifest)
  function wallArt(t) {
    const top = P(0, WALL_Y, 0), u = top.s / 100, X = (x) => W / 2 + x * u, Y = (z) => top.y - z * u;
    const x0 = -W / 2 / u, x1 = -x0, o = Math.max(1, Math.min(2.4, top.s * 0.03));
    ctx.fillStyle = look.wall; ctx.fillRect(0, 0, W, Math.max(0, top.y) + 1);
    ctx.imageSmoothingQuality = 'high';
    for (let k = Math.floor(x0 / 1200); k * 1200 < x1; k++) piece('wall-mural', X(k * 1200), Y(620), u);
    const turn = t === undefined ? 0 : Math.floor(t / 1.6) % 2;
    for (let k = Math.floor(x0 / 62); k * 62 < x1; k++) piece((((k + turn) % 2) + 2) % 2 === 0 ? 'wall-lamp-rail-lit' : 'wall-lamp-rail-unlit', X(k * 62), Y(260), u);
    for (let k = Math.floor(x0 / 95); k * 95 < x1; k++) {
      const x = k * 95, mid = (x + 47.5 > -100 && x + 47.5 < 100) || k === -4 || k === 3 || k === -6 || k === 5;
      piece(mid ? 'wall-panel-plain' : (((k % 2) + 2) % 2 ? 'wall-panel' : 'wall-panel-pin'), X(x) - 0.3, Y(175), u * 1.004);
      piece('wall-cap', X(x) - 0.3, Y(193), u * 1.004);
    }
    [['wall-poster-pin', -332.5], ['wall-poster-frames', 332.5], ['wall-poster-ball', -522.5], ['wall-poster-ball', 522.5]].forEach(([id, x]) => piece(id, X(x - 35), Y(150 + 4), u));
    ctx.fillStyle = look.carpet; ctx.fillRect(0, top.y, W, H - top.y);
    ctx.fillStyle = INK; ctx.fillRect(0, top.y - o / 2, W, o);
    carpet();
  }
  function backdrop(t) {
    if (artReady) return wallArt(t);
    const top = P(0, WALL_Y, 0), s = top.s, wy = (z) => top.y - z * s, wx = (x) => W / 2 + x * s;
    ctx.fillStyle = look.wall; ctx.fillRect(0, 0, W, Math.max(0, top.y) + 1);
    // the mural: ribbons that wander along the wall
    const x0 = -W / 2 / s - 0.5, x1 = -x0;
    [[4.05, 0.34, WALL.wave, 0.5, 0], [3.35, 0.2, WALL.wave2, 0.36, 1.9], [4.75, 0.12, BRIGHT.sky, 0.3, 3.4]].forEach(([z, thick, col, amp, ph]) => {
      ctx.beginPath();
      for (let x = x0; x <= x1 + 0.2; x += 0.2) ctx.lineTo(wx(x), wy(z + Math.sin(x * 1.15 + ph) * amp));
      ctx.lineWidth = Math.max(1.5, thick * s); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.stroke();
    });
    // big painted shapes, each with the house outline so they sit on top of the ribbons
    const o = Math.max(1, Math.min(2.4, s * 0.03));
    [[-2.9, 3.1, 'star', 'coral', 0.2], [-1.5, 4.9, 'dot', 'sky', 0], [1.45, 3.0, 'triangle', 'sky', 0.4], [2.9, 4.7, 'star', 'butter', -0.3], [-4.3, 4.4, 'dot', 'coral', 0],
      [4.4, 3.3, 'dot', 'coral', 0], [0.15, 5.4, 'sparkle', 'coral', 0.3], [-0.2, 3.25, 'sparkle', 'butter', 0], [-5.6, 3.2, 'triangle', 'butter', -0.5], [5.7, 4.9, 'star', 'sky', 0.1]].forEach(([x, z, kind, col, rot]) => {
      const X = wx(x), Y = wy(z); if (Y < -80 || X < -80 || X > W + 80) return;
      ctx.save(); ctx.translate(X, Y); ctx.scale(s * 2.7, s * 2.7); ctx.rotate(rot);
      if (kind === 'star') star(ctx, 0.14); else if (kind === 'sparkle') star(ctx, 0.15, 4, 0.34);
      else if (kind === 'triangle') { ctx.beginPath(); ctx.moveTo(0, -0.13); ctx.lineTo(0.14, 0.11); ctx.lineTo(-0.14, 0.11); ctx.closePath(); }
      else { ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, 7); }
      ctx.lineJoin = 'round'; ctx.lineWidth = o / (s * 2.7); ctx.strokeStyle = INK; ctx.fillStyle = BRIGHT[col]; ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    const bar = (z0, z1, fill) => { ctx.fillStyle = fill; ctx.fillRect(0, wy(z1), W, (z1 - z0) * s); ctx.fillStyle = INK; ctx.fillRect(0, wy(z1) - o / 2, W, o); };
    // walnut panelling up to the hood's height, with inset panels, a cream cap and a skirting board
    bar(0, 1.75, WALL.panel);
    for (let i = Math.floor(x0 / 0.95); i <= Math.ceil(x1 / 0.95); i++) {
      const X = wx(i * 0.95 + 0.14), w = 0.67 * s, Y = wy(1.48), h = 1.12 * s;
      if (h > 7) { rrect(X, Y, w, h, 0.07 * s); ctx.fillStyle = WALL.panelIn; ctx.fill(); ctx.lineWidth = o * 0.8; ctx.strokeStyle = WALL.rail; ctx.stroke(); }
    }
    bar(0, 0.2, WALL.rail); bar(1.75, 1.93, look.mask);
    // the lamp rail: round lamps that take slow turns being lit (a gentle bit of life; still for reduced motion)
    bar(2.5, 2.6, WALL.rail);
    const turn = t === undefined ? 0 : Math.floor(t / 1.6) % 2, lr = Math.max(1.6, 0.085 * s);
    for (let i = Math.floor(x0 / 0.62); i <= Math.ceil(x1 / 0.62); i++) {
      ctx.beginPath(); ctx.arc(wx(i * 0.62 + 0.31), wy(2.5) + lr * 0.9, lr, 0, 7);
      ctx.fillStyle = (((i % 2) + 2) % 2) === turn ? WALL.lampOn : WALL.lampOff; ctx.fill(); ctx.lineWidth = o * 0.8; ctx.strokeStyle = INK; ctx.stroke();
    }
    ctx.fillStyle = look.carpet; ctx.fillRect(0, top.y, W, H - top.y);
    ctx.fillStyle = INK; ctx.fillRect(0, top.y - o / 2, W, o);
    carpet();
  }
  function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const lw = (s, k = 1) => Math.max(0.9, Math.min(2.6, s * 0.014)) * k;

  function lane() {
    const E = L.HALF + L.GUT, CAP = E + 0.09;
    // the pit behind the deck, and its dark curtain
    const a = P(-E, WALL_Y, 0.66), b = P(E, WALL_Y, 0);
    ctx.fillStyle = WOOD.pitBack; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    if (artReady) piece('pit', a.x, a.y, (b.x - a.x) / 160);
    quad(-E, E, L.DECK_END, WALL_Y, WOOD.pit);
    // approach, lane, gutters, caps
    quad(-CAP, CAP, cam.y, 0, WOOD.approach);
    quad(-CAP, CAP, 0, L.LEN - 0.7, WOOD.cap);
    quad(-E, E, 0, L.DECK_END, WOOD.gutter);
    quad(-L.HALF, L.HALF, 0, L.DECK_END, WOOD.lane);
    // a few quiet board ends (they slide past as the camera moves) rather than board lines
    for (let j = Math.max(0, Math.floor(cam.y)); j < L.LEN - 1; j++) {
      for (let i = 0; i < 3; i++) {
        const x = -L.HALF + 0.12 + hash(j, i, 7) * (2 * L.HALF - 0.4), y = j + hash(i, j, 8);
        if (y < near() + 0.1 || y > L.LEN - 1.2) continue;
        if (artReady) floor(x + 0.08, y, () => piece('lane-board-end', -8, -1, 1)); else line(x, y, x + 0.16, y, Math.max(1, P(x, y).s * 0.012), WOOD.seam);
      }
    }
    // aiming dots and arrows
    for (let i = -3; i <= 3; i++) {
      const y = 4.2 - Math.abs(i) * 0.32, x = i * 0.135;
      ctx.globalAlpha = Math.max(0, Math.min(1, (y - cam.y - 2.9) / 0.7));      // they fade as they pass under the camera
      if (y - cam.y > 2.9 && artReady) floor(x, y + 0.025, () => piece('lane-arrow', -5, -27.5, 1));
      else if (y - cam.y > 2.9) { const t = P(x, y + 0.3), l = P(x - 0.048, y - 0.25), r = P(x + 0.048, y - 0.25); ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.closePath(); ctx.fillStyle = WOOD.arrow; ctx.fill(); }
      ctx.globalAlpha = 1;
      if (1.9 - cam.y > 2.3 && i !== 0 && artReady) floor(i * 0.1, 1.9, () => piece('lane-dot', -2, -2, 1));
      else if (1.9 - cam.y > 2.3 && i !== 0) { const d = P(i * 0.1, 1.9); ctx.beginPath(); ctx.ellipse(d.x, d.y, d.s * 0.018, d.s * 0.018 * CAM_H / d.d, 0, 0, 7); ctx.fillStyle = WOOD.arrow; ctx.fill(); }
    }
    // outlines: lane edges, gutter edges, foul line, deck end
    const s0 = P(0, Math.max(0, near())).s;
    [-L.HALF, L.HALF].forEach((x) => line(x, 0, x, L.DECK_END, lw(s0, 0.9)));
    [-E, E].forEach((x) => line(x, 0, x, L.LEN - 0.7, lw(s0, 0.9)));
    [-CAP, CAP].forEach((x) => line(x, cam.y, x, L.LEN - 0.7, lw(s0)));
    if (near() < 0) { if (artReady) floor(0, 0, () => piece('foul-line', -85, -1.5, 1)); else line(-CAP, 0, CAP, 0, lw(s0, 1.6)); }
    // the kickbacks: low side walls round the pin deck
    for (const sx of [-1, 1]) {
      const p = [P(sx * E, L.LEN - 0.7, 0), P(sx * E, WALL_Y, 0), P(sx * E, WALL_Y, 0.66), P(sx * E, L.LEN - 0.7, 0.66), P(sx * CAP, L.LEN - 0.7, 0.66), P(sx * CAP, L.LEN - 0.7, 0)];
      ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); p.slice(1, 4).forEach((q) => ctx.lineTo(q.x, q.y)); ctx.closePath();
      ctx.fillStyle = WOOD.gutterLow; ctx.fill(); ctx.lineWidth = lw(p[0].s); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); ctx.lineTo(p[3].x, p[3].y); ctx.lineTo(p[4].x, p[4].y); ctx.lineTo(p[5].x, p[5].y); ctx.closePath();
      ctx.fillStyle = WOOD.cap; ctx.fill(); ctx.stroke();
    }
  }
  // the pin-setter's hood: walnut posts, a cream board with a navy picture panel, a coral cornice on top
  // and a scalloped coral trim along the bottom
  function mask() {
    if (artReady) {
      const q = P(0, MASK_Y, 0), u = q.s / 100, X = (x) => q.x + x * u, Y = (z) => q.y - z * u;
      piece('hood-post', X(-97 - 10), Y(190), u); piece('hood-post', X(97 - 10), Y(190), u, true);
      piece('hood', X(-110), Y(64 + 130 + 28), u);
      // the name on the hood's cream plate (plate centre 110, 96.5 in the hood's own drawing)
      if (u * 10 >= 5) { ctx.font = `600 ${u * 10.5}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e0574b'; ctx.fillText('Roly Poly Lanes', X(0), Y(64 + 130 - 96.5) + u * 0.6); }
      return;
    }
    const E = L.HALF + L.GUT + 0.09, a = P(-E, MASK_Y, 1.75), b = P(E, MASK_Y, 0.64), w = b.x - a.x, h = b.y - a.y, o = lw(a.s, 1.3);
    ctx.lineWidth = o; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    for (const sx of [-1, 1]) {       // posts, down to the floor
      const p0 = P(sx * (E + 0.2), MASK_Y, 1.84), p1 = P(sx * (E + 0.02), MASK_Y, 0);
      rrect(Math.min(p0.x, p1.x), p0.y, Math.abs(p1.x - p0.x), p1.y - p0.y, 3); ctx.fillStyle = WALL.rail; ctx.fill(); ctx.stroke();
    }
    rrect(a.x, a.y, w, h, h * 0.08); ctx.fillStyle = look.mask; ctx.fill(); ctx.stroke();
    // scalloped trim
    const n = 9, r = w / n / 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y + h - r * 0.2);
    for (let i = 0; i < n; i++) ctx.arc(a.x + r + i * 2 * r, a.y + h - r * 0.2, r, Math.PI, 0, true);
    ctx.lineTo(a.x + w, a.y + h - r * 1.5); ctx.lineTo(a.x, a.y + h - r * 1.5); ctx.closePath(); ctx.fillStyle = look.lip; ctx.fill(); ctx.stroke();
    // the picture panel
    const px = a.x + w * 0.07, py = a.y + h * 0.13, pw = w * 0.86, ph = h * 0.5;
    rrect(px, py, pw, ph, ph * 0.22); ctx.fillStyle = look.navy; ctx.fill(); ctx.stroke();
    const cols = ['coral', 'butter', 'sky', 'butter', 'coral'];
    ['star', 'dot', 'pin', 'dot', 'star'].forEach((k, i) => {
      ctx.save(); ctx.translate(px + pw * (0.12 + i * 0.19), py + ph * 0.5); const sc = ph * 2.4;
      if (k === 'pin') { ctx.translate(0, ph * 0.41); pinArt(ctx, ph * 0.82); ctx.restore(); return; }
      ctx.scale(sc, sc);
      if (k === 'star') star(ctx, 0.15); else { ctx.beginPath(); ctx.arc(0, 0, 0.085, 0, 7); }
      ctx.fillStyle = BRIGHT[cols[i]]; ctx.fill(); ctx.lineWidth = o * 0.8 / sc; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    });
    // cornice
    const c0 = P(-E - 0.26, MASK_Y, 1.93), c1 = P(E + 0.26, MASK_Y, 1.75);
    ctx.lineWidth = o; rrect(c0.x, c0.y, c1.x - c0.x, c1.y - c0.y, (c1.y - c0.y) / 2); ctx.fillStyle = look.lip; ctx.fill(); ctx.stroke();
  }
  // the score screen hanging over the lane: it shows the frame and the bowler's total
  function monitor(m) {
    if (artReady) {
      const q = P(0, L.LEN - 1.6, 2.95), u = q.s / 100;
      if (q.y + 65 * u < -4) return;
      ctx.lineWidth = lw(q.s, 1.3); ctx.strokeStyle = INK;
      for (const sx of [-50, 50]) { ctx.beginPath(); ctx.moveTo(q.x + sx * u, q.y + 2 * u); ctx.lineTo(q.x + sx * u, -2); ctx.stroke(); }
      piece('score-screen', q.x - 72 * u, q.y - 15 * u, u);
      if (m && u * 65 > 15) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `600 ${u * 10.5}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.fillStyle = '#8a6a55'; ctx.fillText(m.top, q.x - 10 * u, q.y + 21.5 * u);
        ctx.font = `600 ${u * 22}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.fillStyle = '#e0574b'; ctx.fillText(m.big, q.x - 10 * u, q.y + 40.5 * u);
      }
      return;
    }
    const y = L.LEN - 1.6, a = P(-0.72, y, 2.95), b = P(0.72, y, 2.3), w = b.x - a.x, h = b.y - a.y, o = lw(a.s, 1.3);
    if (b.y < -4) return;
    ctx.lineWidth = o; ctx.strokeStyle = INK;
    for (const sx of [-0.5, 0.5]) { const q = P(sx, y, 2.95); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, -2); ctx.stroke(); }
    rrect(a.x, a.y, w, h, h * 0.2); ctx.fillStyle = look.navy; ctx.fill(); ctx.stroke();
    rrect(a.x + w * 0.06, a.y + h * 0.13, w * 0.88, h * 0.74, h * 0.14); ctx.fillStyle = look.mask; ctx.fill(); ctx.lineWidth = o * 0.8; ctx.stroke();
    if (m && h > 15) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `600 ${h * 0.2}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.fillStyle = '#8a6a55'; ctx.fillText(m.top, a.x + w / 2, a.y + h * 0.31);
      ctx.font = `600 ${h * 0.4}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.fillStyle = '#e0574b'; ctx.fillText(m.big, a.x + w / 2, a.y + h * 0.63);
    }
  }

  // ---- a pin: drawn standing in a 1-tall box with its foot at 0,0 ----
  function pinShape(c) {
    c.beginPath(); c.moveTo(-0.125, 0);
    c.bezierCurveTo(-0.2, -0.12, -0.215, -0.36, -0.145, -0.5); c.bezierCurveTo(-0.095, -0.6, -0.07, -0.64, -0.078, -0.7);
    c.bezierCurveTo(-0.135, -0.78, -0.125, -0.99, 0, -1); c.bezierCurveTo(0.125, -0.99, 0.135, -0.78, 0.078, -0.7);
    c.bezierCurveTo(0.07, -0.64, 0.095, -0.6, 0.145, -0.5); c.bezierCurveTo(0.215, -0.36, 0.2, -0.12, 0.125, 0); c.closePath();
  }
  function pinArt(c, hpx, band = '#f0745c') {
    c.save(); c.scale(hpx, hpx);
    pinShape(c); c.fillStyle = '#fffaf3'; c.fill();
    c.save(); c.clip(); c.fillStyle = band; c.fillRect(-0.2, -0.735, 0.4, 0.075); c.restore();
    pinShape(c); c.lineWidth = Math.max(0.9, Math.min(2.6, hpx * 0.042)) / hpx; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }
  function pin(p) {
    const q = P(p.x, p.y, 0), hpx = 0.4 * q.s, k = CAM_H / q.d;
    const e = p.tip * p.tip * (3 - 2 * p.tip);
    // shadow
    ctx.beginPath(); ctx.ellipse(q.x, q.y, q.s * (0.07 + 0.05 * e), q.s * (0.07 + 0.05 * e) * k, 0, 0, 7); ctx.fillStyle = 'rgba(70,40,20,.16)'; ctx.fill();
    // standing points straight up the screen; lying, along its direction on the floor (squashed by the view)
    const a = p.st === 1 ? p.dir + p.rot * e : 0;
    const vx = Math.cos(a) * e, vy = -(1 - e) - Math.sin(a) * k * e;
    const len = Math.max(0.42, Math.hypot(vx, vy)), ang = Math.atan2(vx, -vy);
    const hop = Math.sin(Math.min(1, p.tip) * Math.PI) * 0.07 * q.s, wob = p.wob ? Math.sin(p.wob * 22) * 0.1 * p.wob : 0;
    ctx.save(); ctx.translate(q.x, q.y - hop - (p.lift || 0) * q.s - e * 0.05 * q.s); ctx.rotate(ang + wob); ctx.scale(1, len);
    if (!artReady) pinArt(ctx, hpx);
    else if (e > 0.6) { ctx.rotate(-Math.PI / 2); piece('pin-lying', 0, -8 * q.s / 100, q.s / 100); }
    else piece('pin', -8 * q.s / 100, -40 * q.s / 100, q.s / 100);
    ctx.restore();
  }
  // ---- a ball: flat colour, a soft crescent, three finger holes and its own mark, all rolling with it ----
  const BALLS = {
    you: { base: '#f0745c', shade: '#d95a46', mark: '#ffd166', kind: 'star' },
    capy: { base: '#ffd166', shade: '#e9b440', mark: '#7cc46a', kind: 'leaf' },        // a yuzu
    pip: { base: '#8fd0f2', shade: '#6fb5dc', mark: '#fff4dc', kind: 'dots' },
    gator: { base: '#8fce7e', shade: '#6fb463', mark: '#fff4dc', kind: 'zig' },        // Pickle
    cheese: { base: '#ffc94a', shade: '#eaa92c', mark: '#e58a2a', kind: 'dots' },      // a cheese wheel
    tumble: { base: '#f9aebd', shade: '#e88fa2', mark: '#fff4dc', kind: 'band' },      // a sock cuff
    baba: { base: '#5b6fc4', shade: '#475aa8', mark: '#ffd166', kind: 'ring' },        // a train wheel
    skunky: { base: '#d9a066', shade: '#c08650', mark: '#74482d', kind: 'dots' },      // a cookie
    leelee: { base: '#fff4dc', shade: '#ecdcc0', mark: '#f0745c', kind: 'flower' },    // a dumpling
    jingles: { base: '#f0745c', shade: '#d95a46', mark: '#fff4dc', kind: 'band' },     // a juggling ball
    daisy: { base: '#a9d98a', shade: '#8fc470', mark: '#fff4dc', kind: 'flower' },
    mabel: { base: '#c9a0dc', shade: '#b085c7', mark: '#fff4dc', kind: 'heart' },
    snowball: { base: '#eef6fb', shade: '#d3e4ef', mark: '#8fd0f2', kind: 'sparkle' },
    hazel: { base: '#c98a52', shade: '#b0733f', mark: '#f9aebd', kind: 'flower' },
    lion: { base: '#f6b93b', shade: '#de9f25', mark: '#fff4dc', kind: 'star' },
    pepper: { base: '#e8694f', shade: '#cf523b', mark: '#7cc46a', kind: 'leaf' },      // a tomato
    lenteja: { base: '#7fc4c0', shade: '#62aaa6', mark: '#fff4dc', kind: 'zig' },      // a ball of yarn
    snowpig: { base: '#f5c9b1', shade: '#e3b097', mark: '#fff4dc', kind: 'flower' },     // Snowball the white pig: his paper pinwheel
    blueberry: { base: '#93b6ea', shade: '#7a9fd8', mark: '#5fa59b', kind: 'band' },     // Blueberry the horse: his teal saddle blanket
    luigi: { base: '#6cc4a1', shade: '#55ad8a', mark: '#fff4dc', kind: 'heart' },
    rosie: { base: '#fbd3dc', shade: '#f2b6c4', mark: '#e0574b', kind: 'flower' },
    camel: { base: '#e3c08a', shade: '#cfa86f', mark: '#e0574b', kind: 'ring' },       // a postmark
    friend: { base: '#b9a7e8', shade: '#a08dd3', mark: '#ffd166', kind: 'dots' },
  };
  // the artist's balls: her colours, with her mark and her finger holes painted on and rolling round
  const who = (design) => { const k = design === 'gator' ? 'pickle' : design; return LIST.balls[k] ? k : 'new'; };
  function ballArt(cx, cy, r, design, roll, turn) {
    const id = who(design), D = LIST.balls[id];
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = D.base; ctx.fill(); ctx.clip();
    [['mark', Math.PI / 2], ['holes', Math.PI * 1.5]].forEach(([view, ph]) => {
      const a = ((((roll * 0.35 + ph) % 6.2832) + 6.2832) % 6.2832) - Math.PI / 2, c = Math.cos(a);
      if (c <= 0.05) return;
      ctx.save(); ctx.translate(cx + Math.sin(turn || 0) * r * 0.25, cy - Math.sin(a) * r * 0.82); ctx.scale(1, c); piece(`ball-${id}-${view}`, -r * 12 / 10.8, -r * 12 / 10.8, r / 10.8); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(cx - r * 0.185, cy - r * 0.167, r * 1.074, 0, 7); ctx.rect(cx + r * 2, cy - r * 2, -r * 4, r * 4); ctx.fillStyle = D.shade; ctx.fill('evenodd');
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.lineWidth = Math.max(1, Math.min(2.8, r * 0.15)); ctx.strokeStyle = INK; ctx.stroke();
  }
  function ball(b, design) {
    if (artReady) {
      const q = P(b.x, b.y, (b.st === 1 ? -0.06 : 0) + (b.z || 0)), r = L.BALL_R * q.s;
      if (b.st !== 1 && b.st !== 3 && !(b.z < 0)) { const f = b.z ? P(b.x, b.y, 0) : q; ctx.beginPath(); ctx.ellipse(f.x, f.y, r * 1.05, r * 1.05 * CAM_H / f.d * 0.8, 0, 0, 7); ctx.fillStyle = 'rgba(70,40,20,.18)'; ctx.fill(); }
      return ballArt(q.x, q.y - r, r, design, b.roll, b.turn);
    }
    const D = BALLS[design] || BALLS.friend, low = b.st === 1 ? -0.06 : 0;
    const q = P(b.x, b.y, low + (b.z || 0)), r = L.BALL_R * q.s, cy = q.y - r, k = CAM_H / q.d;
    if (b.st !== 1 && !b.z) { ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 1.05, r * 1.05 * k * 0.8, 0, 0, 7); ctx.fillStyle = 'rgba(70,40,20,.18)'; ctx.fill(); }
    ctx.save();
    ctx.beginPath(); ctx.arc(q.x, cy, r, 0, 7); ctx.fillStyle = D.base; ctx.fill(); ctx.clip();
    ctx.beginPath(); ctx.arc(q.x - r * 0.25, cy - r * 0.3, r * 1.05, 0, 7); ctx.rect(q.x + r * 2, cy - r * 2, -r * 4, r * 4); ctx.fillStyle = D.shade; ctx.fill('evenodd');
    // things painted on the ball ride up its face as it rolls away, then come round again
    const face = (ph, draw) => {
      const a = ((b.roll * 0.35 + ph) % (Math.PI * 2)) - Math.PI / 2, c = Math.cos(a);
      if (c <= 0.05) return;
      ctx.save(); ctx.translate(q.x + Math.sin(b.turn || 0) * r * 0.25, cy - Math.sin(a) * r * 0.82); ctx.scale(r, r * c); draw(); ctx.restore();
    };
    face(0.4, () => { ctx.fillStyle = INK; [[-0.17, -0.1], [0.17, -0.1], [0, 0.17]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.1, 0, 7); ctx.fill(); }); });
    face(3.4, () => {
      ctx.fillStyle = D.mark; ctx.strokeStyle = D.mark;
      if (D.kind === 'star') { star(ctx, 0.42); ctx.fill(); }
      else if (D.kind === 'dots') [[-0.3, -0.1], [0.28, -0.2], [0, 0.25], [-0.05, -0.38]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.12, 0, 7); ctx.fill(); });
      else if (D.kind === 'sparkle') { star(ctx, 0.46, 4, 0.32); ctx.fill(); }
      else if (D.kind === 'ring') { ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, 7); ctx.lineWidth = 0.13; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.08, 0, 7); ctx.fill(); }
      else if (D.kind === 'band') ctx.fillRect(-1.2, -0.16, 2.4, 0.32);
      else if (D.kind === 'flower') { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.257) * 0.22, Math.sin(i * 1.257) * 0.22, 0.14, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); }
      else if (D.kind === 'heart') { ctx.beginPath(); ctx.moveTo(0, 0.3); ctx.bezierCurveTo(-0.5, -0.05, -0.3, -0.4, 0, -0.15); ctx.bezierCurveTo(0.3, -0.4, 0.5, -0.05, 0, 0.3); ctx.fill(); }
      else if (D.kind === 'leaf') { ctx.beginPath(); ctx.moveTo(-0.3, 0.1); ctx.quadraticCurveTo(0, -0.5, 0.34, -0.12); ctx.quadraticCurveTo(0, 0.2, -0.3, 0.1); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(-0.45, 0.1); ctx.lineTo(-0.22, -0.15); ctx.lineTo(0, 0.1); ctx.lineTo(0.22, -0.15); ctx.lineTo(0.45, 0.1); ctx.lineWidth = 0.14; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
    });
    ctx.restore();
    ctx.beginPath(); ctx.arc(q.x, cy, r, 0, 7); ctx.lineWidth = Math.max(1, Math.min(2.6, r * 0.1)); ctx.strokeStyle = INK; ctx.stroke();
  }
  // the sweep bar that tidies the deck
  function sweep(sw) {
    if (artReady) { const q = P(0, sw.y, sw.z + 0.08), u = q.s / 100; piece('sweep-bar', q.x - 75 * u, q.y - (8 + 14) * u, u); return; }
    const E = L.HALF + L.GUT - 0.02, a = P(-E, sw.y, sw.z + 0.16), b = P(E, sw.y, sw.z);
    rrect(a.x, a.y, b.x - a.x, b.y - a.y, 5); ctx.fillStyle = look.lip; ctx.fill(); ctx.lineWidth = lw(a.s, 1.2); ctx.strokeStyle = INK; ctx.stroke();
    for (const sx of [-1, 1]) { const t = P(sx * E * 0.94, sw.y, 0.7), u = P(sx * E * 0.94, sw.y, sw.z + 0.16); ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(u.x, u.y); ctx.lineWidth = lw(a.s, 2); ctx.strokeStyle = INK; ctx.stroke(); }
  }
  // the ball return beside the approach: a round hood and a little rack of spare balls
  function ballReturn() {
    if (artReady) {
      // it stands on the carpet a little way up the lane, where there is room to see all of it
      const y = 4.4, q = P(L.HALF + L.GUT + 0.3, y, 0), u = q.s / 100, x0 = q.x;
      if (y < near() + 0.25 || x0 > W + 4) return;
      piece('ball-return', x0, q.y - 90 * u, u);
      [['pip', 58], ['cheese', 82], ['mabel', 106]].forEach(([d, x]) => ballArt(x0 + x * u, q.y - (90 - 39.5) * u, 10.8 * u, d, 0, 0));
      return;
    }
    const x = L.HALF + L.GUT + 0.62, y0 = -0.75, y1 = 0.25;
    if (y0 < near() + 0.25) return;
    const a = P(x - 0.2, y1, 0.5), b = P(x + 0.2, y1, 0), top = P(x, y1, 0.62);
    if (a.x > W + 60) return;
    const o = lw(a.s, 1.3); ctx.lineWidth = o; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    // the rack: a low walnut box with a cream top
    const f = [P(x - 0.2, y0, 0), P(x + 0.2, y0, 0), P(x + 0.2, y0, 0.3), P(x - 0.2, y0, 0.3)], t = [P(x - 0.2, y1, 0.3), P(x + 0.2, y1, 0.3)];
    ctx.beginPath(); ctx.moveTo(f[3].x, f[3].y); ctx.lineTo(f[2].x, f[2].y); ctx.lineTo(t[1].x, t[1].y); ctx.lineTo(t[0].x, t[0].y); ctx.closePath(); ctx.fillStyle = look.mask; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(f[0].x, f[0].y); f.slice(1).forEach((q) => ctx.lineTo(q.x, q.y)); ctx.closePath(); ctx.fillStyle = WALL.panel; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a.x, b.y); ctx.lineTo(a.x, a.y); ctx.quadraticCurveTo(a.x, top.y, top.x, top.y); ctx.quadraticCurveTo(b.x, top.y, b.x, a.y); ctx.lineTo(b.x, b.y); ctx.closePath();
    ctx.fillStyle = look.lip; ctx.fill(); ctx.stroke();
    const m = P(x, y1, 0.3); ctx.beginPath(); ctx.arc(m.x, m.y, a.s * 0.1, 0, 7); ctx.fillStyle = WOOD.pitBack; ctx.fill(); ctx.stroke();
    [['pip', -0.02], ['cheese', -0.3], ['friend', -0.56]].forEach(([d, y]) => ball({ x, y, st: 0, roll: 2.2 + y * 3, turn: 0, z: 0.3 }, d));
  }

  // ---- trick lanes (trick.js): the course's pieces, in the house style (flat fills, the one outline) ----
  const TR = { ramp: '#f6c84c', rampSide: '#d9a52f', hole: '#3b2620', holeWall: '#5a3a28', rail: '#f0745c', wall: '#f0745c', wallTop: '#ffd166',
    table: '#9fe0b8', track: '#74482d', kick: '#ffd166', peg: '#8fd0f2', pegTop: '#c4e6f7', dot: '#ffd166' };
  function poly(pts, fill, k = 1) {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.lineWidth = lw(pts[0].s, k); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  }
  const nearY = (y) => Math.max(y, near());
  // the flat parts, drawn on the lane before anything that stands on it
  function courseFloor(C, T) {
    const E = L.HALF + L.GUT;
    for (const g of C.gaps || []) {
      const y0 = nearY(g.y0); if (g.y1 <= y0) continue;
      poly([P(g.x0, y0), P(g.x1, y0), P(g.x1, g.y1), P(g.x0, g.y1)], TR.hole);
      if (g.y1 < L.DECK_END) poly([P(g.x0, g.y1), P(g.x1, g.y1), P(g.x1, g.y1, -0.3), P(g.x0, g.y1, -0.3)], TR.holeWall, 0.8);   // the hole's far wall
    }
    if (C.bumpers) for (const sx of [-1, 1]) {
      const x = sx * L.HALF, y0 = nearY(0), y1 = L.LEN - 0.7; if (y1 <= y0) continue;
      poly([P(x, y0, 0), P(x, y1, 0), P(x, y1, 0.08), P(x, y0, 0.08)], TR.rail);
    }
    for (const k of C.kicks || []) {
      const xa = k.side * L.HALF, xb = k.side * E, y0 = k.y - 0.4; if (k.y <= near()) continue;
      poly([P(xa, nearY(y0), 0), P(xb, nearY(y0), 0), P(xb, k.y, 0.1), P(xa, k.y, 0.1)], TR.kick);
    }
    for (const r of C.ramps || []) {
      if (r.y1 <= near()) continue;
      const y0 = nearY(r.y0), z0 = r.lift * (y0 - r.y0) / (r.y1 - r.y0);
      for (const x of [r.x0, r.x1]) poly([P(x, y0, 0), P(x, r.y1, r.lift), P(x, r.y1, 0)], TR.rampSide, 0.8);
      poly([P(r.x0, y0, z0), P(r.x1, y0, z0), P(r.x1, r.y1, r.lift), P(r.x0, r.y1, r.lift)], TR.ramp);
      // one arrow up the ramp's middle
      const at = (f, dx) => { const y = r.y0 + (r.y1 - r.y0) * f; return P(dx, y, r.lift * f); };
      if (at(0.3, 0).d > 0.9) { ctx.beginPath(); const a = at(0.78, 0), b = at(0.32, -0.12), m = at(0.48, 0), c = at(0.32, 0.12); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(m.x, m.y); ctx.lineTo(c.x, c.y); ctx.closePath(); ctx.fillStyle = TR.rampSide; ctx.fill(); }
    }
    if (C.slide) {
      const sl = C.slide, o = L.slideOff(C, T);
      for (const y of [sl.y0 + 0.12, sl.y1 - 0.12]) if (y > near()) poly([P(-E, y - 0.025), P(E, y - 0.025), P(E, y + 0.025), P(-E, y + 0.025)], TR.track, 0.6);
      if (sl.y1 > near()) poly([P(sl.x0 + o, nearY(sl.y0)), P(sl.x1 + o, nearY(sl.y0)), P(sl.x1 + o, sl.y1), P(sl.x0 + o, sl.y1)], TR.table);
    }
    if (C.turn) {
      const tc = C.turn, a = L.turnAng(C, T), pts = [];
      if (tc.y + tc.r > near()) {
        for (let i = 0; i < 32; i++) { const q = i * Math.PI / 16; pts.push(P(tc.x + tc.r * Math.cos(q), nearY(tc.y + tc.r * Math.sin(q)))); }
        poly(pts, TR.table);
        for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, d = P(tc.x + tc.r * 0.84 * Math.cos(q), tc.y + tc.r * 0.84 * Math.sin(q)); ctx.beginPath(); ctx.ellipse(d.x, d.y, d.s * 0.025, d.s * 0.025 * CAM_H / d.d, 0, 0, 7); ctx.fillStyle = TR.dot; ctx.fill(); ctx.lineWidth = lw(d.s, 0.6); ctx.strokeStyle = INK; ctx.stroke(); }
      }
    }
  }
  // the parts that stand up: walls and posts, sorted in with the pins and the ball
  function courseThings(C, out) {
    const H = L.WALL_H;
    for (const w of C.walls || []) {
      if (Math.max(w.y0, w.y1) <= near()) continue;
      out.push({ y: (w.y0 + w.y1) / 2, f: () => {
        const a = { x: w.x0, y: nearY(w.y0) }, b = { x: w.x1, y: nearY(w.y1) };
        poly([P(a.x, a.y, 0), P(b.x, b.y, 0), P(b.x, b.y, H), P(a.x, a.y, H)], TR.wall);
        const p = P(a.x, a.y, H), q = P(b.x, b.y, H); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.lineWidth = lw(p.s, 2.2); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = lw(p.s, 1); ctx.strokeStyle = TR.wallTop; ctx.stroke();
      } });
    }
    for (const g of C.pegs || []) {
      if (g.y <= near()) continue;
      out.push({ y: g.y, f: () => {
        const b = P(g.x, g.y, 0), t = P(g.x, g.y, H), rx = g.r * b.s, ry = rx * CAM_H / b.d;
        ctx.beginPath(); ctx.moveTo(b.x - rx, t.y); ctx.lineTo(b.x - rx, b.y); ctx.ellipse(b.x, b.y, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(b.x + rx, t.y); ctx.closePath();
        ctx.fillStyle = TR.peg; ctx.fill(); ctx.lineWidth = lw(b.s); ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(t.x, t.y, rx, ry, 0, 0, 7); ctx.fillStyle = TR.pegTop; ctx.fill(); ctx.stroke();
      } });
    }
  }

  // scene: { camY, look, pins, ball, design, sweep, t (seconds, for the lamps), monitor: { top, big }, course, T (the lane's clock) }
  function draw(c, w, h, sc) {
    frame(c, w, h, sc.camY, sc.look);
    backdrop(sc.t); lane(); mask();
    if (sc.course) courseFloor(sc.course, sc.T || 0);
    const things = [];
    if (sc.course) courseThings(sc.course, things);
    for (const p of sc.pins || []) if (p.st !== 2 && (p.fade === undefined || p.fade > 0)) things.push({ y: p.y, f: () => { if (p.fade !== undefined) ctx.globalAlpha = p.fade; pin(p); ctx.globalAlpha = 1; } });
    if (sc.ball && sc.ball.st !== 2 && sc.ball.y > near() - 0.2) things.push({ y: sc.ball.y, f: () => {
      if (sc.ball.st === 3) ctx.globalAlpha = Math.max(0, Math.min(1, 1 + sc.ball.z * 2.4));   // dropping into a hole
      ball(sc.ball, sc.design); ctx.globalAlpha = 1;
    } });
    if (sc.sweep) things.push({ y: sc.sweep.y, f: () => sweep(sc.sweep) });
    things.push({ y: L.LEN - 1.6, f: () => monitor(sc.monitor) });
    things.sort((a, b) => b.y - a.y).forEach((t) => t.f());
    ballReturn();
  }
  function warm(c, w, h, cams) { if (!artReady) return false; for (const y of cams) { frame(c, w, h, y, 'retro'); backdrop(0); lane(); mask(); } return true; }
  return { art: piece, ready: () => artReady, warm, LOOKS, BRIGHT, BALLS, CAM_BACK, CAM_H, INK, draw, P, frame, pinArt, star, rrect, get cam() { return cam; }, hasBall: (id) => !!LIST.balls[id === 'gator' ? 'pickle' : id] };
})();
