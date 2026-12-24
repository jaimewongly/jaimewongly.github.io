// Bowling prototype: draws the alley. House style: flat fills, one #7a4e32 outline, no gradients, no glows.
// A lane-view camera sits behind the ball and follows it down the lane; everything is drawn far to near.
// The carpet print has no outline on purpose (it is a print, and it stays quiet beside the outlined things).
window.ALLEY = (() => {
  'use strict';
  const L = window.LANE, INK = '#7a4e32';
  const CAM_H = 1.85, CAM_BACK = 2.6;                 // camera height, and how far behind the ball it sits
  const WALL_Y = L.DECK_END + 0.55, MASK_Y = L.DECK_END - 0.05;
  const BRIGHT = { coral: '#f0745c', butter: '#ffd166', mint: '#9fe0b8', sky: '#8fd0f2', pink: '#f9aebd', cream: '#fff4dc' };

  const LOOKS = {
    retro: { name: 'Retro Rollers', carpet: '#2c3d96', motifs: ['squiggle', 'zigzag', 'triangle', 'dot', 'star', 'bits', 'ring', 'dot', 'squiggle', 'triangle'],
      ink: ['coral', 'butter', 'mint', 'sky', 'butter', 'mint', 'coral', 'sky', 'pink'], wall: '#58b5a8', band: '#fff4dc', mask: '#fff4dc', lip: '#f0745c',
      maskArt: ['coral', 'butter', 'sky', 'mint', 'coral'], page: '#24327c' },
    starry: { name: 'Starry Seats', carpet: '#262e6e', motifs: ['star', 'planet', 'moon', 'dot', 'sparkle', 'star', 'dot', 'planet', 'bits'],
      ink: ['butter', 'sky', 'mint', 'coral', 'butter', 'sky', 'pink', 'mint'], wall: '#f3d9a4', band: '#f0745c', mask: '#34449e', lip: '#ffd166',
      maskArt: ['butter', 'sky', 'butter', 'mint', 'butter'], page: '#1f2660' },
    maple: { name: 'Classic Maple', carpet: '#2f7f7b', motifs: ['boomerang', 'dot', 'diamond', 'boomerang', 'ring', 'dot', 'star'],
      ink: ['cream', 'coral', 'butter', 'cream', 'mint', 'butter'], wall: '#8b5a3a', band: '#f6c84c', mask: '#fff4dc', lip: '#58b5a8',
      maskArt: ['coral', 'butter', 'coral', 'butter', 'coral'], page: '#74482d' },
  };
  const WOOD = { lane: '#f3d39c', approach: '#ecc68c', seam: '#e2bb7e', gutter: '#96694a', gutterLow: '#7d5539', cap: '#74482d', arrow: '#c98a52', pit: '#4a2f24', pitBack: '#3b2620' };

  let ctx, W, H, cam, look = LOOKS.retro;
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
          MOTIF[kind](ctx, BRIGHT[look.ink[ci]], BRIGHT[look.ink[(ci + 2) % n]]);
          ctx.restore();
        }
      }
    }
  }

  function backdrop() {
    const top = P(0, WALL_Y, 0);
    ctx.fillStyle = look.wall; ctx.fillRect(0, 0, W, Math.max(0, top.y) + 1);
    // a band along the wall, and a board of three stars over the lane
    const b0 = P(0, WALL_Y, 2.05), b1 = P(0, WALL_Y, 1.85);
    ctx.fillStyle = look.band; ctx.fillRect(0, b0.y, W, Math.max(1.5, b1.y - b0.y));
    // big flat shapes painted along the wall
    [[-2.6, 2.9, 0], [-1.75, 3.5, 3], [1.7, 3.0, 5], [2.65, 3.6, 1], [-3.6, 3.7, 6], [3.7, 2.8, 4], [0, 4.3, 5], [-0.95, 4.9, 1], [1.05, 5.0, 0]].forEach(([x, z, k], i) => {
      const q = P(x, WALL_Y, z); if (q.y < -60 || q.x < -60 || q.x > W + 60) return;
      const kind = ['squiggle', 'zigzag', 'triangle', 'dot', 'star', 'ring', 'sparkle'][k];
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s * 2.6, q.s * 2.6); ctx.rotate((i * 1.7) % 1.2 - 0.6);
      MOTIF[kind](ctx, look.band, look.band); ctx.restore();
    });
    ctx.fillStyle = look.carpet; ctx.fillRect(0, top.y, W, H - top.y);
    ctx.fillStyle = INK; ctx.fillRect(0, top.y - 1, W, 2);
    carpet();
  }
  function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const lw = (s, k = 1) => Math.max(0.9, Math.min(2.6, s * 0.014)) * k;

  function lane() {
    const E = L.HALF + L.GUT, CAP = E + 0.09;
    // the pit behind the deck, and its dark curtain
    const a = P(-E, WALL_Y, 0.66), b = P(E, WALL_Y, 0);
    ctx.fillStyle = WOOD.pitBack; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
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
        line(x, y, x + 0.16, y, Math.max(1, P(x, y).s * 0.012), WOOD.seam);
      }
    }
    // aiming dots and arrows
    for (let i = -3; i <= 3; i++) {
      const y = 4.2 - Math.abs(i) * 0.32, x = i * 0.135;
      ctx.globalAlpha = Math.max(0, Math.min(1, (y - cam.y - 2.1) / 0.6));      // they fade as they pass under the camera
      if (y - cam.y > 2.1) { const t = P(x, y + 0.3), l = P(x - 0.048, y - 0.25), r = P(x + 0.048, y - 0.25); ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.closePath(); ctx.fillStyle = WOOD.arrow; ctx.fill(); }
      ctx.globalAlpha = 1;
      if (1.9 - cam.y > 1.6 && i !== 0) { const d = P(i * 0.1, 1.9); ctx.beginPath(); ctx.ellipse(d.x, d.y, d.s * 0.018, d.s * 0.018 * CAM_H / d.d, 0, 0, 7); ctx.fillStyle = WOOD.arrow; ctx.fill(); }
    }
    // outlines: lane edges, gutter edges, foul line, deck end
    const s0 = P(0, Math.max(0, near())).s;
    [-L.HALF, L.HALF].forEach((x) => line(x, 0, x, L.DECK_END, lw(s0, 0.9)));
    [-E, E].forEach((x) => line(x, 0, x, L.LEN - 0.7, lw(s0, 0.9)));
    [-CAP, CAP].forEach((x) => line(x, cam.y, x, L.LEN - 0.7, lw(s0)));
    if (near() < 0) line(-CAP, 0, CAP, 0, lw(s0, 1.6));
    // the kickbacks: low side walls round the pin deck
    for (const sx of [-1, 1]) {
      const p = [P(sx * E, L.LEN - 0.7, 0), P(sx * E, WALL_Y, 0), P(sx * E, WALL_Y, 0.66), P(sx * E, L.LEN - 0.7, 0.66), P(sx * CAP, L.LEN - 0.7, 0.66), P(sx * CAP, L.LEN - 0.7, 0)];
      ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); p.slice(1, 4).forEach((q) => ctx.lineTo(q.x, q.y)); ctx.closePath();
      ctx.fillStyle = WOOD.gutterLow; ctx.fill(); ctx.lineWidth = lw(p[0].s); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); ctx.lineTo(p[3].x, p[3].y); ctx.lineTo(p[4].x, p[4].y); ctx.lineTo(p[5].x, p[5].y); ctx.closePath();
      ctx.fillStyle = WOOD.cap; ctx.fill(); ctx.stroke();
    }
  }
  // the pin-setter's front: a board over the pins with a row of shapes
  function mask() {
    const E = L.HALF + L.GUT + 0.09, a = P(-E, MASK_Y, 1.75), b = P(E, MASK_Y, 0.64), w = b.x - a.x, h = b.y - a.y;
    rrect(a.x, a.y, w, h, h * 0.12); ctx.fillStyle = look.mask; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = look.lip; ctx.fillRect(a.x, a.y + h * 0.82, w, h); ctx.restore();
    rrect(a.x, a.y, w, h, h * 0.12); ctx.lineWidth = lw(a.s, 1.3); ctx.strokeStyle = INK; ctx.stroke();
    const kinds = ['star', 'dot', 'triangle', 'dot', 'star'];
    kinds.forEach((k, i) => {
      ctx.save(); ctx.translate(a.x + w * (0.14 + i * 0.18), a.y + h * 0.42); ctx.scale(a.s * 1.25, a.s * 1.25);
      const col = BRIGHT[look.maskArt[i]];
      if (k === 'star') { star(ctx, 0.15); ctx.fillStyle = col; ctx.fill(); }
      else if (k === 'dot') { ctx.beginPath(); ctx.arc(0, 0, 0.09, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(0, -0.13); ctx.lineTo(0.14, 0.11); ctx.lineTo(-0.14, 0.11); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
      ctx.lineWidth = lw(a.s) / (a.s * 1.25); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    });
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
    pinArt(ctx, hpx); ctx.restore();
  }
  // ---- a ball: flat colour, a soft crescent, three finger holes and its own mark, all rolling with it ----
  const BALLS = {
    you: { base: '#f0745c', shade: '#d95a46', mark: '#ffd166', kind: 'star' },
    capy: { base: '#ffd166', shade: '#e9b440', mark: '#7cc46a', kind: 'leaf' },      // a yuzu
    pip: { base: '#8fd0f2', shade: '#6fb5dc', mark: '#fff4dc', kind: 'dots' },
    gator: { base: '#8fce7e', shade: '#6fb463', mark: '#fff4dc', kind: 'zig' },      // Pickle
    friend: { base: '#9fe0b8', shade: '#7cc79b', mark: '#f0745c', kind: 'dots' },
  };
  function ball(b, design) {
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
      else if (D.kind === 'leaf') { ctx.beginPath(); ctx.moveTo(-0.3, 0.1); ctx.quadraticCurveTo(0, -0.5, 0.34, -0.12); ctx.quadraticCurveTo(0, 0.2, -0.3, 0.1); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(-0.45, 0.1); ctx.lineTo(-0.22, -0.15); ctx.lineTo(0, 0.1); ctx.lineTo(0.22, -0.15); ctx.lineTo(0.45, 0.1); ctx.lineWidth = 0.14; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
    });
    ctx.restore();
    ctx.beginPath(); ctx.arc(q.x, cy, r, 0, 7); ctx.lineWidth = Math.max(1, Math.min(2.6, r * 0.1)); ctx.strokeStyle = INK; ctx.stroke();
  }
  // the sweep bar that tidies the deck
  function sweep(sw) {
    const E = L.HALF + L.GUT - 0.02, a = P(-E, sw.y, sw.z + 0.16), b = P(E, sw.y, sw.z);
    rrect(a.x, a.y, b.x - a.x, b.y - a.y, 5); ctx.fillStyle = look.lip; ctx.fill(); ctx.lineWidth = lw(a.s, 1.2); ctx.strokeStyle = INK; ctx.stroke();
    for (const sx of [-1, 1]) { const t = P(sx * E * 0.94, sw.y, 0.7), u = P(sx * E * 0.94, sw.y, sw.z + 0.16); ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(u.x, u.y); ctx.lineWidth = lw(a.s, 2); ctx.strokeStyle = INK; ctx.stroke(); }
  }
  // the ball return beside the approach: a round hood and a little rack of spare balls
  function ballReturn() {
    const x = L.HALF + L.GUT + 0.62, y0 = -0.9, y1 = 0.25;
    if (y1 < near() + 0.2) return;
    const a = P(x - 0.2, y1, 0.5), b = P(x + 0.2, y1, 0), top = P(x, y1, 0.62);
    if (a.x > W + 60) return;
    quad(x - 0.2, x + 0.2, y0, y1, '#fff4dc', 0.3);
    const n0 = P(x - 0.2, Math.max(y0, near()), 0.3), n1 = P(x + 0.2, Math.max(y0, near()), 0.3);
    ctx.beginPath(); ctx.moveTo(n0.x, n0.y); ctx.lineTo(P(x - 0.2, y1, 0.3).x, P(x - 0.2, y1, 0.3).y); ctx.moveTo(n1.x, n1.y); ctx.lineTo(P(x + 0.2, y1, 0.3).x, P(x + 0.2, y1, 0.3).y); ctx.lineWidth = lw(a.s, 1.2); ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a.x, b.y); ctx.lineTo(a.x, a.y); ctx.quadraticCurveTo(a.x, top.y, top.x, top.y); ctx.quadraticCurveTo(b.x, top.y, b.x, a.y); ctx.lineTo(b.x, b.y); ctx.closePath();
    ctx.fillStyle = look.lip; ctx.fill(); ctx.lineWidth = lw(a.s, 1.3); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    const m = P(x, y1, 0.3); ctx.beginPath(); ctx.arc(m.x, m.y, a.s * 0.1, 0, 7); ctx.fillStyle = WOOD.pitBack; ctx.fill(); ctx.stroke();
    [['pip', -0.25], ['friend', -0.55]].forEach(([d, y]) => { if (y > near() + 0.1) ball({ x, y, st: 0, roll: 2.2 + y * 3, turn: 0, z: 0.3 }, d); });
  }

  // scene: { camY, look, pins, ball, design, sweep }
  function draw(c, w, h, sc) {
    frame(c, w, h, sc.camY, sc.look);
    backdrop(); lane(); mask();
    const things = [];
    for (const p of sc.pins || []) if (p.st !== 2 && (p.fade === undefined || p.fade > 0)) things.push({ y: p.y, f: () => { if (p.fade !== undefined) ctx.globalAlpha = p.fade; pin(p); ctx.globalAlpha = 1; } });
    if (sc.ball && sc.ball.st !== 2 && sc.ball.y > near() - 0.2) things.push({ y: sc.ball.y, f: () => ball(sc.ball, sc.design) });
    if (sc.sweep) things.push({ y: sc.sweep.y, f: () => sweep(sc.sweep) });
    things.sort((a, b) => b.y - a.y).forEach((t) => t.f());
    ballReturn();
  }
  return { LOOKS, BRIGHT, CAM_BACK, CAM_H, INK, draw, P, frame, pinArt, star, rrect, get cam() { return cam; } };
})();
