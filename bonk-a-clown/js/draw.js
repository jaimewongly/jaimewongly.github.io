/* Bonk-a-Clown: all the drawing. Flat fills and one brown outline; nothing glows or flashes.
   The artist's pictures (img/art.json) are used wherever they exist; the code-drawn shapes underneath are the stand-ins. */
window.BOOTH_DRAW = (() => {
  'use strict';
  const B = window.BOOTH, K = B.K, clamp = B.clamp;
  const INK = '#7a4e32', PAPER = '#fffaf3', CREAM = '#fff4dc';
  const FONT = 'Fredoka, "Trebuchet MS", system-ui, sans-serif';
  const PX = 3;                       // pictures are made three times booth size, so they stay sharp
  const ART = {};
  let META = {};
  // the clowns' own colours, for the stand-ins: [suit, ruff, hat, nose]
  const LOOKS = [
    ['#f4705a', '#fffaf3', '#5cb9ea', '#e0574b'], ['#5cb9ea', '#ffc93c', '#f4705a', '#e0574b'], ['#6fd0a8', '#fffaf3', '#ffc93c', '#e0574b'],
    ['#ffc93c', '#5cb9ea', '#6fd0a8', '#e0574b'], ['#f79a4b', '#6fd0a8', '#5cb9ea', '#e0574b'], ['#4fb3a5', '#ffc93c', '#f4705a', '#e0574b'],
  ];
  const BALLS = ['#f4705a', '#ffc93c', '#5cb9ea', '#6fd0a8'];

  function load(ver) {
    return fetch('img/art.json?v=' + (ver || '')).then((r) => (r.ok ? r.json() : null)).then((pack) => {
      if (!pack || !pack.pieces) return;
      META = pack.meta || {};
      return Promise.all(Object.entries(pack.pieces).map(([id, p]) => new Promise((done) => {
        const im = new Image();
        const svg = p.svg.replace(/<svg([^>]*?)\swidth="[\d.]+"\sheight="[\d.]+"/, '<svg$1').replace('<svg', '<svg width="' + p.w * PX + '" height="' + p.h * PX + '"');
        im.onload = () => { ART[id] = { im, w: p.w, h: p.h, ax: p.ax, ay: p.ay, k: p.k || 1 }; done(); };
        im.onerror = () => done();
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      })));
    }).catch(() => {});
  }
  const has = (id) => !!ART[id];
  // a picture by its anchor at x,y
  function art(ctx, id, x, y, s = 1, rot = 0, sy = s) {
    const p = ART[id]; if (!p) return false;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * p.k, sy * p.k);
    ctx.drawImage(p.im, -p.ax, -p.ay, p.w, p.h); ctx.restore();
    return true;
  }

  // ---- the view: the whole booth, as big as fits ----
  let V = { u: 1, ox: 0, oy: 0, W: 360, H: 640 };
  // On a short, wide stage (a phone held sideways) the sign above and the counter front below are left off,
  // so the shelves and the tray get all the height there is.
  const SHORT = { y0: 84, y1: 572 };
  function frame(W, H) {
    const short = H < 430 && W > H, y0 = short ? SHORT.y0 : 0, y1 = short ? SHORT.y1 : K.H;
    const u = Math.min(W / K.W, H / (y1 - y0));
    V = { u, ox: (W - K.W * u) / 2, oy: (H - (y1 - y0) * u) / 2 - y0 * u, W, H, short }; return V;
  }
  const toBooth = (px, py) => ({ x: (px - V.ox) / V.u, y: (py - V.oy) / V.u });
  const toScreen = (x, y) => ({ x: V.ox + x * V.u, y: V.oy + y * V.u });

  // ---- small helpers ----
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, r, fill, lw = 2) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
  function dot(c, x, y, r, fill, lw = 2) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
  function text(c, str, x, y, px, fill, align = 'center', weight = 600) { c.font = `${weight} ${px}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(str, x, y); }
  function fit(c, str, maxW, px, weight = 600) { c.font = `${weight} ${px}px ${FONT}`; const w = c.measureText(str).width; return w > maxW ? px * maxW / w : px; }
  function star(c, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }

  // ---- stand-in pieces (used until the artist's piece of the same name is loaded) ----
  function standInBack(c) {
    box(c, 22, 84, 316, 420, 0, '#fff1cf', 0);
    c.fillStyle = '#fbe6b8';
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = 48 + i * 53 + (j % 2 ? 26 : 0), y = 108 + j * 58; if (x > 330) continue; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 8, y); c.lineTo(x, y + 10); c.lineTo(x - 8, y); c.closePath(); c.fill(); }
    box(c, 0, 0, 22, 640, 4, '#e8573d'); box(c, 338, 0, 22, 640, 4, '#e8573d');
  }
  function standInMarquee(c, flip) {
    box(c, 20, 8, 320, 76, 16, '#e8573d', 2.5);
    box(c, 34, 20, 292, 52, 10, CREAM, 2);
    for (let i = 0; i < 13; i++) for (const y of [14, 78]) dot(c, 40 + i * 23.3, y, 3.4, (i + flip) % 2 ? '#ffd166' : PAPER, 1.3);
  }
  function standInCounter(c) {
    box(c, -4, 500, 368, 150, 0, '#e8573d', 0);
    c.fillStyle = '#d94a33'; c.fillRect(-4, 590, 368, 60);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 500); c.lineTo(360, 500); c.stroke();
    box(c, 60, 506, 240, 56, 16, '#a86a43', 2.5);
    box(c, 68, 512, 224, 44, 12, '#8f5636', 0);
  }
  function standInShelf(c, x, y) { box(c, x + 30, y, 300, 12, 4, '#f0b62a', 2); c.fillStyle = '#d99a1c'; c.fillRect(x + 32, y + 7, 296, 3.5); }
  function standInBall(c, x, y, r, k, spin) {
    dot(c, x, y, r, BALLS[k % BALLS.length], Math.max(1.4, 2 * r / 13));
    c.save(); c.translate(x, y); c.rotate(spin || 0); c.beginPath(); c.arc(0, 0, r * 0.62, -0.5, 0.9); c.strokeStyle = PAPER; c.lineWidth = Math.max(1.2, r * 0.2); c.lineCap = 'round'; c.stroke(); c.restore();
  }
  // a round chibi clown: pointy hat, ruff, big nose. fr: 'stand' | 'hit' | 'tipped' | 'cheer'
  function standInClown(c, look, fr) {
    const [suit, ruff, hat, nose] = LOOKS[look % LOOKS.length];
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.5; c.strokeStyle = INK;
    if (fr === 'tipped') {     // lying back: only the feet and a bit of tummy show over the shelf
      c.beginPath(); c.ellipse(0, -4, 20, 9, 0, Math.PI, 0); c.closePath(); c.fillStyle = suit; c.fill(); c.stroke();
      for (const sx of [-10, 10]) { c.beginPath(); c.ellipse(sx, -13, 7, 9, 0, 0, 7); c.fillStyle = hat; c.fill(); c.stroke(); }
      return;
    }
    for (const sx of [-10, 10]) { c.beginPath(); c.ellipse(sx, -3, 9, 5, 0, 0, 7); c.fillStyle = hat; c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(0, -19, 19, 16, 0, 0, 7); c.fillStyle = suit; c.fill(); c.stroke();
    for (const by of [-23, -13]) dot(c, 0, by, 2.6, ruff, 1.5);
    c.beginPath(); c.ellipse(0, -31, 21, 6, 0, 0, 7); c.fillStyle = ruff; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-13, -60); c.lineTo(0, -78); c.lineTo(13, -60); c.closePath(); c.fillStyle = hat; c.fill(); c.stroke();
    dot(c, 0, -76, 3.6, ruff, 2);
    dot(c, 0, -46, 18, '#ffe9d2', 2.5);
    c.fillStyle = '#ffb0c0'; for (const sx of [-11, 11]) { c.beginPath(); c.ellipse(sx, -41, 4, 2.8, 0, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 2;
    if (fr === 'hit') { for (const sx of [-7, 7]) { const d = Math.sign(sx); c.beginPath(); c.moveTo(sx + 3 * d, -52); c.lineTo(sx - 2 * d, -49.5); c.lineTo(sx + 3 * d, -47); c.stroke(); } c.beginPath(); c.ellipse(0, -35, 3, 3.6, 0, 0, 7); c.fillStyle = INK; c.fill(); }
    else if (fr === 'cheer') { for (const sx of [-7, 7]) { c.beginPath(); c.arc(sx, -48, 3, Math.PI, 0); c.stroke(); } c.beginPath(); c.arc(0, -39, 6, 0.1, Math.PI - 0.1); c.closePath(); c.fillStyle = INK; c.fill(); }
    else { for (const sx of [-7, 7]) { c.beginPath(); c.arc(sx, -49.5, 2.1, 0, 7); c.fillStyle = INK; c.fill(); } c.beginPath(); c.arc(0, -40, 6, 0.25, Math.PI - 0.25); c.stroke(); }
    dot(c, 0, -44.5, 5, nose, 2);
  }
  function standInArch(c, flip) {
    const a0 = Math.PI * 0.92, a1 = Math.PI * 2.08;
    c.beginPath(); c.arc(0, -40, 36, a0, a1); c.lineWidth = 7; c.strokeStyle = '#e8573d'; c.stroke();
    c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(0, -40, 39.5, a0, a1); c.stroke(); c.beginPath(); c.arc(0, -40, 32.5, a0, a1); c.stroke();
    for (let i = 0; i < 9; i++) { const a = Math.PI * 0.95 + i * Math.PI * 1.1 / 8; dot(c, Math.cos(a) * 36, -40 + Math.sin(a) * 36, 3.3, (i + flip) % 2 ? '#ffd166' : PAPER, 1.3); }
  }

  // ---- one clown, in whatever state it is in ----
  function clown(c, cl, x, y, s, o) {
    const names = META.clowns, look = cl.id % (names ? names.length : LOOKS.length), id = (f) => `${names ? names[look] : 'clown' + (look + 1)}-${f}`, flip = o.flip;
    let fr = 'stand', sy = 1, rot = 0, dy = 0;
    if (cl.st === 1) { fr = 'hit'; const a = cl.a; sy = 1 - 0.72 * a * a; rot = -0.1 * Math.sin(a * Math.PI); }
    else if (cl.st === 2) fr = 'tipped';
    else if (cl.st === 3) { const a = cl.a; if (a < 0.35) fr = 'tipped'; else { fr = a < 0.8 ? 'hit' : 'stand'; const k = (a - 0.35) / 0.65; sy = 0.3 + 0.7 * (1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)); } }
    else {
      if (cl.wob > 0 && !o.still) rot = Math.sin((1 - cl.wob) * 16) * 0.13 * cl.wob;
      if (o.cheer) { fr = 'cheer'; if (!o.still) dy = -Math.max(0, Math.sin(o.t * 6 - cl.id * 0.7)) * 9; }
      else if (cl.lit > 0) fr = 'lit';
    }
    if (cl.lit > 0 && cl.st === 0) { if (!art(c, flip ? 'bulb-arch-b' : 'bulb-arch-a', x, y, s)) { c.save(); c.translate(x, y); c.scale(s, s); standInArch(c, flip); c.restore(); } }
    const pic = has(id(fr)) ? id(fr) : (fr === 'lit' || fr === 'cheer') && has(id('stand')) ? id('stand') : null;
    if (pic) { art(c, pic, x, y + dy * s, s, rot, s * sy); return; }
    c.save(); c.translate(x, y + dy * s); c.rotate(rot); c.scale(s, s * sy); standInClown(c, look, fr === 'lit' ? 'stand' : fr); c.restore();
  }
  function ball(c, x, y, r, k, spin) {
    const names = META.balls, id = 'ball-' + (names ? names[k % names.length] : (k % BALLS.length) + 1);
    if (has(id)) { art(c, id, x, y, r / K.ballR, spin || 0); return; }
    standInBall(c, x, y, r, k, spin);
  }

  // ---- the whole booth ----
  // Where the artist's pieces sit (their layout block): wall, awning, displays, then each shelf from the far one forward
  // (brackets, board, bulb arches, clowns), posts, counter and tray, the sign, and last the ball in the air.
  // o: { S, t, still, hand: {x, show, back, spin}, ballK, marquee: {big, small}, timer, score, cheer, party (0..1 in the big show), mark (shelf the swing will reach), pops }
  function scene(c, W, H, o) {
    const S = o.S, flip = o.still ? 0 : Math.floor(o.t / 0.5) % 2, lamps = flip ? 'b' : 'a';
    frame(W, H);
    c.save(); c.translate(V.ox, V.oy); c.scale(V.u, V.u);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const drawn = art(c, 'back-wall', 0, 0); if (!drawn) standInBack(c);
    if (o.party > 0) {
      const k = o.party, e = 1 - Math.pow(1 - k, 3);
      art(c, 'star-burst', 180, 250, 1.25 * e, o.still ? 0 : o.t * 0.22);
      art(c, 'bunting', 0, 104 - (1 - e) * 60);
    }
    art(c, 'valance', 20, 80);
    // the timer and the score, on the wall
    for (const [id, x, val] of [['timer', 29, o.timer], ['score', 247, o.score]]) {
      if (!art(c, id, x, 104)) { box(c, x, 104, 84, 36, 8, '#5a4636', 2); text(c, id === 'timer' ? 'TIME' : 'PTS', x + 7, 122, 8.5, '#f1e0bb', 'left', 500); }
      text(c, val, x + 52.5, 122.8, fit(c, val, 44, 18), drawn ? '#5a4636' : '#ffd166');
    }
    c.save(); c.beginPath(); c.rect(3, 0, K.W - 6, K.H); c.clip();     // the sliding boards never show outside the booth's posts
    for (let r = 2; r >= 0; r--) {
      const R = K.rows[r], sx = B.slide(r, S.t);
      art(c, 'bracket-left', 40, R.y + 8); art(c, 'bracket-right', 320, R.y + 8);
      if (!art(c, 'shelf', -18 + sx, R.y)) standInShelf(c, sx, R.y);
      if (o.mark === r) { c.globalAlpha = 0.45; box(c, 22, R.y + 0.5, 316, 9, 3, PAPER, 0); c.globalAlpha = 1; }
      for (const cl of S.clowns) if (cl.row === r) clown(c, cl, cl.x0 + sx, R.y, R.s, { flip, t: o.t, still: o.still, cheer: o.cheer });
      for (const b of S.balls) if (b.st === 1 && b.band === r) ball(c, b.x, b.y, K.ballR * b.s, b.k | 0, b.spin);
      for (const p of o.pops || []) if (p.star && p.row === r) { const k = p.t / p.life; c.globalAlpha = k < 0.6 ? 1 : (1 - k) / 0.4; if (!art(c, 'bonk-star', p.x, p.y, (0.55 + 0.6 * k) * R.s, 0.3)) { c.save(); c.translate(p.x, p.y); star(c, 14 * (0.55 + 0.6 * k)); c.fillStyle = '#ffd166'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore(); } c.globalAlpha = 1; }
    }
    for (const b of S.balls) if (b.st === 1 && b.band < 0) ball(c, b.x, b.y, K.ballR * b.s, b.k | 0, b.spin);
    c.restore();
    if (drawn) { art(c, 'post-left-' + lamps, 0, 60); art(c, 'post-right-' + lamps, 336, 60); }
    if (!art(c, 'counter', 0, 492)) standInCounter(c);
    // the balls waiting in the tray, then the one in hand
    const inHand = o.hand && o.hand.show && S.tray > 0, waiting = Math.max(0, S.tray - (inHand ? 1 : 0));
    for (let i = 0; i < waiting; i++) ball(c, 283 - i * 27, K.handY + 5, K.ballR * 0.9, (o.ballK | 0) + 1 + i, 0.6 * i);
    if (inHand) ball(c, o.hand.x, K.handY + (o.hand.back || 0), K.ballR, o.ballK | 0, o.hand.spin || 0);
    if (!art(c, 'marquee-' + lamps, 10, 2)) standInMarquee(c, flip);
    if (o.marquee) {
      const m = o.marquee;
      if (m.small) { const px = fit(c, m.big, m.stars ? 216 : 264, 23); text(c, m.big, 180, 43, px, '#e0574b');
        // the start sign: a gold star either side of the words
        if (m.stars) { const hw = c.measureText(m.big).width / 2 + 17; for (const sx of [180 - hw, 180 + hw]) { c.save(); c.translate(sx, 43); star(c, 9.5); c.fillStyle = '#ffd166'; c.fill(); c.lineWidth = 1.6; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.restore(); } }
        text(c, m.small, 180, 60.5, fit(c, m.small, 264, 11.5, 500), '#8a6a55', 'center', 500); }
      else text(c, m.big, 180, 50, fit(c, m.big, 264, 28), '#e0574b');
    }
    for (const b of S.balls) if (b.st === 0) ball(c, b.x, b.y, K.ballR * b.s, b.k | 0, b.spin);
    // score pops: a little pill that floats up from the clown
    for (const p of o.pops || []) {
      if (p.star) continue;
      const k = p.t / p.life, a = k < 0.75 ? 1 : (1 - k) / 0.25, px = p.big ? 16 : 14.5;
      const y = p.y - (o.still ? 12 : 22 * (1 - Math.pow(1 - k, 2)));
      c.globalAlpha = Math.max(0, a); c.font = `600 ${px}px ${FONT}`;
      const w = c.measureText(p.text).width + 20, x = clamp(p.x, 24 + w / 2, 336 - w / 2), pill = ART['score-pop-' + p.ink];
      if (pill) { c.save(); c.translate(x, y); c.scale(Math.max(1, w / 48), p.big ? 1.08 : 1); c.drawImage(pill.im, -pill.ax, -pill.ay, pill.w, pill.h); c.restore(); text(c, p.text, x, y + 0.8, px, '#5a4636'); }
      else { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4.5; c.strokeStyle = PAPER; c.strokeText(p.text, x, y); c.fillStyle = '#e0574b'; c.fillText(p.text, x, y); }
      c.globalAlpha = 1;
    }
    c.restore();
  }
  // the soft arc of where this swing would land. shot: { hx, tx, ty }
  function guide(c, shot, alpha = 1) {
    c.save(); c.translate(V.ox, V.oy); c.scale(V.u, V.u);
    const q = { x0: shot.hx, tx: shot.tx, ty: shot.ty }, s = B.scaleAt(shot.ty);
    c.globalAlpha = 0.95 * alpha;
    for (let i = 1; i <= 7; i++) { const p = B.along(q, i / 8.2); if (!art(c, 'aim-dot', p.x, p.y, p.s)) dot(c, p.x, p.y, 3.4 * p.s, PAPER, 1.3); }
    c.globalAlpha = alpha;
    if (!art(c, 'aim-ring', shot.tx, shot.ty, s)) {
      c.beginPath(); c.arc(shot.tx, shot.ty, 15 * s, 0, 7); c.lineWidth = 5; c.strokeStyle = PAPER; c.stroke();
      c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(shot.tx, shot.ty, 17.5 * s, 0, 7); c.stroke(); c.beginPath(); c.arc(shot.tx, shot.ty, 12.5 * s, 0, 7); c.stroke();
    }
    dot(c, shot.tx, shot.ty, 2.6 * s, '#e0574b', 1.2);
    c.restore();
  }

  return { load, has, art, frame, toBooth, toScreen, scene, guide, clown, ball, text, fit, box, dot, rr, star, LOOKS, BALLS, INK, PAPER, CREAM, FONT, ART, get V() { return V; }, get META() { return META; } };
})();
