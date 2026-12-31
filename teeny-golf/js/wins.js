// Teeny Golf wins. The world win: the big workshop cuckoo clock rises, its hands whirl round to nine,
// it strikes nine, the cuckoo pops out three times, cogs and leaves tumble down, and Capy does a ta-da.
// Long and showy on purpose (Jaime loves them); taps are ignored for 1.2 s, then a tap skips to the end.
window.WINS = (() => {
  'use strict';
  const TAU = Math.PI * 2, OUT = '#7a4e32';
  const GRACE = 1200;   // ms: taps and keys are ignored this long, so the finishing putt never skips the show
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  // The schedule (seconds). Sounds fire as the show reaches them, so skipping also stops what's left.
  const RISE = 0.9, WHIRL_END = 3.0, BONG0 = 3.1, BONG_GAP = 0.42, CUCKOO0 = BONG0 + 9 * BONG_GAP + 0.3, END = CUCKOO0 + 2.6;

  function clockArt(ctx, T, k, st) {
    // st: { hand: minute angle, hour: hour angle, cog: cog angle, swing, door (0..1 open), bird (0..1), shake, weights }
    const A = window.ART;
    ctx.save(); ctx.scale(k, k);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lw = (n) => n / k;
    // pine-cone weights on chains, and the pendulum, behind the case
    [[-52, st.weights], [52, -st.weights]].forEach(([x, dy]) => {
      ctx.strokeStyle = OUT; ctx.lineWidth = lw(2.5);
      ctx.setLineDash([lw(5), lw(4)]); ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x, 330 + dy); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(x, 352 + dy);
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 26, 0, 0, TAU); ctx.fillStyle = T.cone; ctx.fill(); ctx.lineWidth = lw(2.5); ctx.stroke();
      ctx.strokeStyle = T.coneLine; ctx.lineWidth = lw(2);
      for (let i = 0; i < 4; i++) { const yy = -16 + i * 10; ctx.beginPath(); ctx.moveTo(-11, yy - 3); ctx.quadraticCurveTo(0, yy + 5, 11, yy - 3); ctx.stroke(); }
      ctx.restore();
    });
    ctx.save(); ctx.translate(0, 220); ctx.rotate(st.swing);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.strokeStyle = OUT; ctx.lineWidth = lw(4) + 8; ctx.stroke();
    ctx.strokeStyle = T.railHi; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 130, 24, 0, TAU); ctx.fillStyle = T.brass; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = lw(2.5); ctx.stroke();
    A.leaf(ctx, -12, 131, -0.3, 1.05, '#f6d88a', lw(1.8));
    ctx.restore();

    ctx.save(); ctx.translate(st.shake, 0);
    // side cogs
    [[-142, 130, 30, 1], [140, 150, 24, -1.3]].forEach(([x, y, r, s]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(st.cog * s);
      A.cogPath(ctx, r, 8); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = lw(2.5); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, TAU); ctx.fillStyle = T.brassIn; ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    // the case and its carved roof
    ctx.beginPath(); ctx.roundRect(-112, 0, 224, 250, 10); ctx.fillStyle = T.rail; ctx.fill(); ctx.lineWidth = lw(3); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-96, 214, 192, 24, 6); ctx.fillStyle = T.railHi; ctx.fill(); ctx.lineWidth = lw(2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-160, 6); ctx.lineTo(0, -120); ctx.lineTo(160, 6); ctx.closePath(); ctx.fillStyle = T.bgDeep; ctx.fill(); ctx.lineWidth = lw(3); ctx.stroke();
    for (let i = 1; i < 9; i++) {
      const q = i / 9;
      A.leaf(ctx, -160 + 160 * q, 6 - 126 * q, -0.67 + Math.PI / 2 + 0.4, 0.8, T.railHi, lw(1.8));
      A.leaf(ctx, 160 - 160 * q, 6 - 126 * q, 0.67 + Math.PI / 2 - 0.4, 0.8, T.railHi, lw(1.8));
    }
    // carved crest: three leaves on the peak
    [-0.9, -Math.PI / 2, -2.25].forEach((a) => A.leaf(ctx, 0, -118, a, 1.1, T.railHi, lw(1.8)));
    // the cuckoo door, and the cuckoo
    ctx.beginPath(); ctx.roundRect(-24, -64, 48, 46, 6); ctx.fillStyle = T.cup; ctx.fill(); ctx.lineWidth = lw(2.5); ctx.stroke();
    if (st.bird > 0) A.bird(ctx, 0, -34 - 26 * st.bird, 1.6 + 0.3 * st.bird, (n) => n / k);
    // door flaps (open outward)
    const dw = 24 * (1 - st.door);
    ctx.fillStyle = T.railHi; ctx.lineWidth = lw(2.2);
    ctx.beginPath(); ctx.roundRect(-24, -64, Math.max(0.5, dw), 46, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(24 - Math.max(0.5, dw), -64, Math.max(0.5, dw), 46, 4); ctx.fill(); ctx.stroke();
    // face
    ctx.beginPath(); ctx.arc(0, 112, 88, 0, TAU); ctx.fillStyle = T.face; ctx.fill(); ctx.lineWidth = lw(3); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 112, 70, 0, TAU); ctx.strokeStyle = T.faceRing; ctx.lineWidth = lw(4); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2, x = Math.cos(a) * 78, y = 112 + Math.sin(a) * 78;
      ctx.fillStyle = T.mark;
      if (i % 3 === 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.roundRect(-4, -8, 8, 16, 2); ctx.fill(); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill(); }
    }
    const hand = (a, len, w) => {
      ctx.save(); ctx.translate(0, 112); ctx.rotate(a - Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len - 18, -w); ctx.lineTo(len - 18, -w - 5); ctx.lineTo(len, 0); ctx.lineTo(len - 18, w + 5); ctx.lineTo(len - 18, w); ctx.lineTo(0, w); ctx.closePath();
      ctx.fillStyle = T.brass; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = lw(2.5); ctx.stroke();
      ctx.restore();
    };
    hand(st.hour, 46, 6); hand(st.hand, 66, 4.5);
    ctx.beginPath(); ctx.arc(0, 112, 9, 0, TAU); ctx.fillStyle = T.brass; ctx.fill(); ctx.lineWidth = lw(2.5); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function world(o) {
    // o: { host, cv, friend, skip, card, theme, reduced, onCard }
    const T = o.theme, ctx = o.cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, t = 0, last = 0, raf = 0, done = false, fired = new Set(), fx = [], startAt = performance.now();
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 3); W = o.host.clientWidth; H = o.host.clientHeight;
      o.cv.width = Math.round(W * dpr); o.cv.height = Math.round(H * dpr);
    }
    size(); window.addEventListener('resize', size);
    const fire = (key, at, fn) => { if (t >= at && !fired.has(key)) { fired.add(key); fn(); } };
    function spawn(n) {
      for (let i = 0; i < n; i++) {
        const kinds = ['cog', 'leaf', 'star', 'cog', 'leaf'];
        const kind = kinds[(Math.random() * kinds.length) | 0];
        fx.push({ kind, x: Math.random() * W, y: -20 - Math.random() * 60, vx: (Math.random() - 0.5) * 40, vy: 50 + Math.random() * 70,
          r: 5 + Math.random() * 5, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3, life: 9,
          c: kind === 'cog' ? T.brass : kind === 'leaf' ? (Math.random() < 0.5 ? '#9bd583' : T.railHi) : '#f6d36b' });
      }
    }
    function state(tt) {
      const whirl = ease((tt - RISE) / (WHIRL_END - RISE));
      return {
        hand: whirl * TAU * 3, hour: whirl * (TAU * 0.75),          // ends at nine o'clock
        cog: tt * 1.2, swing: Math.sin(tt * 2.6) * 0.32, weights: Math.sin(tt * 1.4) * 8,
        door: 0, bird: 0, shake: 0,
      };
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const st = state(t);
      // the cuckoo: three pops after the ninth strike
      for (let i = 0; i < 3; i++) {
        const p = (t - (CUCKOO0 + i * 0.8)) / 0.7;
        if (p > 0 && p < 1) { const b = Math.sin(p * Math.PI); st.bird = Math.max(st.bird, b); st.door = Math.max(st.door, Math.min(1, b * 1.6)); }
      }
      if (done) { st.bird = 0.55; st.door = 0.7; }
      // each strike gives the case a little shiver
      for (let i = 0; i < 9; i++) { const p = t - (BONG0 + i * BONG_GAP); if (p > 0 && p < 0.25) st.shake = Math.sin(p * 60) * 3 * (1 - p / 0.25); }
      const k = Math.min(W / 400, (H - 120) / 560) * 0.95;
      const rise = o.reduced || done ? 1 : ease(t / RISE);
      ctx.save(); ctx.translate(W / 2, Math.max(30, H * 0.46 - 250 * k) + 124 * k + (1 - rise) * H * 0.8);
      clockArt(ctx, T, k, st);
      ctx.restore();
      window.ART.drawFx(ctx, fx, (n) => n);
    }
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!o.manual) advance(dt);
      raf = requestAnimationFrame(tick);
    }
    function advance(dt) {
      if (!done) t += dt;
      // sounds and buzzes, fired as the show reaches them
      for (let i = 0; i < 9; i++) fire('b' + i, BONG0 + i * BONG_GAP, () => { window.SND.bong(0, i === 8); if (!o.reduced) spawn(6); });
      for (let i = 0; i < 3; i++) fire('c' + i, CUCKOO0 + i * 0.8, () => window.SND.cuckoo());
      fire('whirl', RISE, () => { if (!o.reduced) spawn(10); });
      fire('fan', CUCKOO0 + 2.2, () => { window.SND.fanfare(); o.friend.classList.add('on'); if (!o.reduced) spawn(30); });
      fire('card', END, () => finish());
      if (!o.reduced && !done && t > BONG0 && t < END && Math.random() < 0.25) spawn(1);
      for (const f of fx) { f.vy += 30 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.life -= dt; }
      fx = fx.filter((f) => f.life > 0 && f.y < H + 40);
      draw();
      if (t > 1.2 && !done) o.skip.classList.add('on');
    }
    function finish() {
      if (done) return;
      done = true; t = END; o.skip.classList.remove('on');
      o.friend.classList.add('on');
      if (!fired.has('fan')) { fired.add('fan'); window.SND.fanfare(); }
      ['b8', 'c0', 'c1', 'c2', 'card'].forEach((k) => fired.add(k));
      for (let i = 0; i < 9; i++) fired.add('b' + i);
      o.onCard();
    }
    function onTap(e) {
      if (e.target.closest('button')) return;
      if (performance.now() - startAt < GRACE) return;      // the finishing putt never skips the show
      if (!done) { fx = []; finish(); return; }
      if (o.card.hidden) { o.card.hidden = false; o.skip.classList.remove('on'); }   // back from Admire it
    }
    o.host.addEventListener('pointerdown', onTap);
    function key(e) { if (['Enter', ' ', 'Escape'].includes(e.key) && !done && performance.now() - startAt >= GRACE) { e.preventDefault(); fx = []; finish(); } }
    window.addEventListener('keydown', key);
    last = performance.now();
    if (o.reduced) { t = END; finish(); }
    raf = requestAnimationFrame(tick);
    return {
      stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', key); o.host.removeEventListener('pointerdown', onTap); },
      skip: () => finish(),
      get t() { return t; }, set t(v) { t = v; },
      frame(dt) { advance(dt); },   // test hook (with manual: true, the recorder steps the show)
    };
  }

  // ---- every other world's win: the world's sign rises, nine tokens pop in with the hole scores (a rising
  // tune), the world's own call, then the fanfare and both friends' ta-da. About 9 s; tap to skip after 1.2 s.
  const G_RISE = 1.0, G_TOK0 = 1.2, G_GAP = 0.38, G_CALL = G_TOK0 + 9 * G_GAP + 0.25, G_FAN = G_CALL + 0.9, G_END = G_FAN + 2.6;
  const signImgs = {};
  function signImg(id) {
    if (!signImgs[id]) { const im = new Image(); im.src = `img/ui/sign-${id}.svg?v=tg84`; signImgs[id] = im; }
    return signImgs[id];
  }
  function generic(o) {
    const T = o.theme, ctx = o.cv.getContext('2d'), A = window.ART, Wd = o.world, scores = o.scores || [];
    const sign = signImg(Wd.sign || o.wid);
    let W = 0, H = 0, dpr = 1, t = 0, last = 0, raf = 0, done = false, fired = new Set(), fx = [], startAt = performance.now();
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 3); W = o.host.clientWidth; H = o.host.clientHeight; o.cv.width = Math.round(W * dpr); o.cv.height = Math.round(H * dpr); }
    size(); window.addEventListener('resize', size);
    const fire = (key, at, fn) => { if (t >= at && !fired.has(key)) { fired.add(key); fn(); } };
    function spawn(n, x, y, up) {
      const kinds = Wd.confetti || ['star', 'dot', 'leaf'];
      for (let i = 0; i < n; i++) {
        const kind = kinds[(Math.random() * kinds.length) | 0], c = T.confetti[(Math.random() * T.confetti.length) | 0];
        if (up) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = 160 + Math.random() * 260; fx.push({ kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 4, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 4, life: 3.2, c }); }
        else fx.push({ kind, x: Math.random() * W, y: -20 - Math.random() * 60, vx: (Math.random() - 0.5) * 40, vy: 50 + Math.random() * 70, r: 5 + Math.random() * 5, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3, life: 9, c });
      }
    }
    const tokPos = (i, k) => {   // nine tokens on a gentle smile under the sign
      const col = i % 5, row = i < 5 ? 0 : 1, n = row ? 4 : 5, gap = Math.min(64, (W - 30) / 5.4);
      return [W / 2 + (col - (n - 1) / 2) * gap, H * 0.56 + row * gap * 1.05 + Math.abs(col - (n - 1) / 2) * -4];
    };
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const rise = o.reduced || done ? 1 : ease(t / G_RISE);
      const sk = Math.min(W / 72 * 0.46, H * 0.36 / 88);
      const hop = done ? 0 : Math.max(0, Math.sin((t - G_CALL) * 9)) * Math.max(0, 1 - (t - G_CALL) / 0.9) * 14 * (t > G_CALL ? 1 : 0);
      const sy = H * 0.1 + (1 - rise) * H * 0.9 - hop;
      if (sign.complete && sign.naturalWidth) ctx.drawImage(sign, W / 2 - 36 * sk, sy, 72 * sk, 88 * sk);
      else { ctx.beginPath(); ctx.arc(W / 2, sy + 36 * sk, 32 * sk, 0, TAU); ctx.fillStyle = T.floor; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
      for (let i = 0; i < 9; i++) {
        const p = done ? 1 : (t - (G_TOK0 + i * G_GAP)) / 0.35;
        if (p <= 0) continue;
        const [x, y] = tokPos(i), sc = p >= 1 ? 1 : 0.4 + 0.75 * Math.sin(Math.min(1, p) * Math.PI * 0.6) / Math.sin(Math.PI * 0.6);
        const r = Math.min(26, W / 15);
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        (A.token || (() => false))(ctx, o.wid, i, r) || (() => { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = T.brass || '#efc15a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); })();
        ctx.fillStyle = OUT; ctx.font = `600 ${Math.round(r * 0.9)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(scores[i] || ''), 0, 1);
        ctx.font = `500 ${Math.round(r * 0.42)}px Fredoka, sans-serif`; ctx.fillStyle = '#fff4dc';
        ctx.fillText('hole ' + (i + 1), 0, r + 10);
        ctx.restore();
      }
      A.drawFx(ctx, fx, (n) => n);
    }
    function advance(dt) {
      if (!done) t += dt;
      for (let i = 0; i < 9; i++) fire('k' + i, G_TOK0 + i * G_GAP, () => { window.SND.note(i); window.SND.buzz(i === 8 ? 'medium' : 'light'); if (!o.reduced) { const [x, y] = tokPos(i); spawn(5, x, y, true); } });
      fire('call', G_CALL, () => { window.SND.voice(0, Wd.sinkVoice || 'cuckoo'); if (!o.reduced) spawn(14, W / 2, H * 0.3, true); });
      fire('call2', G_CALL + 0.55, () => window.SND.voice(0, Wd.sinkVoice || 'cuckoo'));
      fire('fan', G_FAN, () => { window.SND.fanfare(); o.friend.classList.add('on'); if (!o.reduced) spawn(34); });
      fire('card', G_END, () => finish());
      if (!o.reduced && !done && t > G_FAN && t < G_END && Math.random() < 0.3) spawn(1);
      for (const f of fx) { f.vy += (f.vy < 0 ? 260 : 30) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.life -= dt; }
      fx = fx.filter((f) => f.life > 0 && f.y < H + 40);
      draw();
      if (t > 1.2 && !done) o.skip.classList.add('on');
    }
    function tick(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!o.manual) advance(dt); raf = requestAnimationFrame(tick); }
    function finish() {
      if (done) return;
      done = true; t = G_END; o.skip.classList.remove('on'); o.friend.classList.add('on');
      if (!fired.has('fan')) { fired.add('fan'); window.SND.fanfare(); }
      ['call', 'call2', 'card'].forEach((k) => fired.add(k)); for (let i = 0; i < 9; i++) fired.add('k' + i);
      o.onCard();
    }
    function onTap(e) {
      if (e.target.closest('button')) return;
      if (performance.now() - startAt < GRACE) return;
      if (!done) { fx = []; finish(); return; }
      if (o.card.hidden) { o.card.hidden = false; o.skip.classList.remove('on'); }
    }
    o.host.addEventListener('pointerdown', onTap);
    function key(e) { if (['Enter', ' ', 'Escape'].includes(e.key) && !done && performance.now() - startAt >= GRACE) { e.preventDefault(); fx = []; finish(); } }
    window.addEventListener('keydown', key);
    last = performance.now();
    if (o.reduced) { t = G_END; finish(); }
    raf = requestAnimationFrame(tick);
    return {
      stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', key); o.host.removeEventListener('pointerdown', onTap); },
      skip: () => finish(), get t() { return t; }, frame(dt) { advance(dt); },
    };
  }
  return { world, generic, clockArt, END };
})();
