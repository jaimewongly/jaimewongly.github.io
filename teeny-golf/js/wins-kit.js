// Teeny Golf: each world's own big finish (the Cuckoo Workshop's clock is in wins.js).
// Every show is long and showy on purpose; taps are ignored for 1.2 s, then a tap skips to the end.
window.WINS_KIT = (() => {
  'use strict';
  const TAU = Math.PI * 2, OUT = '#7a4e32';
  const GRACE = 1200;   // ms: taps and keys are ignored this long, so the finishing putt never skips the show
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const easeIO = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 0.4 + (0.75 * Math.sin(p * Math.PI * 0.6)) / Math.sin(Math.PI * 0.6));
  const K = () => window.KIT_ART, SND = () => window.SND;
  const signs = {};
  const signImg = (name) => { if (!signs[name]) { signs[name] = new Image(); signs[name].src = `img/ui/sign-${name}.svg?v=tg81`; } return signs[name]; };

  // The shared stage: sizing, the schedule of cues, confetti, tap to skip, the card at the end.
  function stage(o, spec) {
    const T = o.theme, ctx = o.cv.getContext('2d'), Wd = o.world;
    let W = 0, H = 0, dpr = 1, t = 0, last = 0, raf = 0, done = false, fired = new Set(), startAt = performance.now();
    const st = { fx: [], T, Wd, scores: o.scores || [], reduced: o.reduced, wid: o.wid };
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 3); W = o.host.clientWidth; H = o.host.clientHeight; o.cv.width = Math.round(W * dpr); o.cv.height = Math.round(H * dpr); }
    size(); window.addEventListener('resize', size);
    st.spawn = (n, x, y, up, kinds) => {
      kinds = kinds || Wd.confetti || ['star', 'dot', 'leaf'];
      for (let i = 0; i < n; i++) {
        const kind = kinds[(Math.random() * kinds.length) | 0], c = T.confetti[(Math.random() * T.confetti.length) | 0];
        if (up) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = 160 + Math.random() * 260; st.fx.push({ kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 4, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 4, life: 3.2, c }); }
        else st.fx.push({ kind, x: Math.random() * W, y: -20 - Math.random() * 60, vx: (Math.random() - 0.5) * 40, vy: 50 + Math.random() * 70, r: 5 + Math.random() * 5, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3, life: 9, c });
      }
    };
    // a score token: the world's token with the hole's strokes written on it
    st.token = (x, y, i, r, sc = 1) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      if (!(K() && K().token(ctx, o.wid, i, r))) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = T.brass || '#efc15a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.fillStyle = OUT; ctx.font = `600 ${Math.round(r * 0.9)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(st.scores[i] || ''), 0, 1);
      ctx.restore();
    };
    // the world's sign at the top: kept clear below the "Tap to skip" line, so the words never sit on the sign
    let clear = 0, clearAt = -1;
    const skipClear = () => {
      if (clearAt !== H) { const sk = o.skip && o.skip.getBoundingClientRect(), hb = o.host.getBoundingClientRect();
        if (sk && sk.height) { clear = sk.bottom - hb.top + 6; clearAt = H; } }
      return clear;
    };
    st.sign = (cx, y, w) => {
      y += Math.max(0, skipClear() - H * 0.03);
      const im = signImg(Wd.sign || o.wid);
      if (im.complete && im.naturalWidth) ctx.drawImage(im, cx - w / 2, y, w, w * (88 / 72));
    };
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      spec.draw(ctx, W, H, done ? spec.END : t, st);
      window.ART.drawFx(ctx, st.fx, (n) => n);
    }
    function advance(dt) {
      if (!done) t += dt;
      for (const [key, at, fn] of spec.cues) if (t >= at && !fired.has(key)) { fired.add(key); fn(st, W, H); }
      if (t >= spec.FAN && !fired.has('fan')) { fired.add('fan'); SND().tune(0, o.wid); o.friend.classList.add('on'); if (!o.reduced) st.spawn(34); }
      if (t >= spec.END && !done) finish();
      if (!o.reduced && !done && t > spec.FAN && t < spec.END && Math.random() < 0.3) st.spawn(1);
      if (spec.tick) spec.tick(dt, st, W, H, t);
      for (const f of st.fx) { f.vy += (f.vy < 0 ? 260 : 30) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.life -= dt; }
      st.fx = st.fx.filter((f) => f.life > 0 && f.y < H + 40);
      draw();
      if (t > 1.2 && !done) o.skip.classList.add('on');
    }
    function tick(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!o.manual) advance(dt); raf = requestAnimationFrame(tick); }
    function finish() {
      if (done) return;
      done = true; t = spec.END; o.skip.classList.remove('on'); o.friend.classList.add('on');
      if (!fired.has('fan')) { fired.add('fan'); SND().tune(0, o.wid); }
      spec.cues.forEach(([k]) => fired.add(k));
      o.onCard();
    }
    function onTap(e) {
      if (e.target.closest('button')) return;
      if (performance.now() - startAt < GRACE) return;
      if (!done) { st.fx = []; finish(); return; }
      if (o.card.hidden) { o.card.hidden = false; o.skip.classList.remove('on'); }
    }
    o.host.addEventListener('pointerdown', onTap);
    function key(e) { if (['Enter', ' ', 'Escape'].includes(e.key) && !done && performance.now() - startAt >= GRACE) { e.preventDefault(); st.fx = []; finish(); } }
    window.addEventListener('keydown', key);
    last = performance.now();
    if (o.reduced) finish();
    raf = requestAnimationFrame(tick);
    return {
      stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', key); o.host.removeEventListener('pointerdown', onTap); },
      skip: () => finish(), get t() { return t; }, frame(dt) { advance(dt); },
    };
  }

  // ---------------- the train station: the Teeny Express pulls in ----------------
  // The signal turns green, the express chuffs in and stops, it whistles, nine score tokens hop off
  // onto the platform one by one, then it toots away as Baba and Capy cheer.
  function train(o) {
    const IN0 = 1.0, STOP = 3.8, WH = 4.0, TOK0 = 4.6, GAP = 0.36, FAN = TOK0 + 9 * GAP + 0.3, OUT0 = FAN + 0.6, END = FAN + 3.2;
    const CARS = 3, len = 80 + CARS * 72;   // units: the engine and three carriages
    const trainX = (t, W, k) => {   // the engine's middle: in from the right, stop, then away to the left
      const stopX = W / 2 - (len * k) / 2 + 40 * k;
      if (t < IN0) return W + 60 * k;
      if (t < STOP) return stopX + (W + 60 * k - stopX) * (1 - easeIO((t - IN0) / (STOP - IN0)) ** 0.8);
      if (t < OUT0) return stopX;
      const q = (t - OUT0) / 1.7; return stopX - q * q * (W + len * k + 60 * k);
    };
    const puffs = [];
    const spec = {
      END, FAN,
      cues: [
        ['green', IN0 - 0.3, () => SND().ding()],
        ['whistle', WH, (st, W, H) => { SND().voice(0, 'whistle'); }],
        ['whistle2', WH + 0.55, () => SND().voice(0, 'whistle')],
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, TOK0 + i * GAP, (st, W, H) => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['toot', OUT0, () => SND().voice(0, 'whistle')],
      ],
      tick(dt, st, W, H, t) {
        // chuffs keep time with the wheels: slowing as it pulls in, quickening as it leaves
        const k = Math.min(W / 300, 1.6), x = trainX(t, W, k), y = H * 0.64;
        const moving = (t > IN0 && t < STOP) || t > OUT0;
        spec._ch = (spec._ch || 0) + dt * (t < STOP ? 4.2 - 2.6 * ((t - IN0) / (STOP - IN0)) : 1.6 + (t - OUT0) * 2.2);
        if (moving && spec._ch > 1) { spec._ch = 0; SND().chuff(0, t < STOP ? 1 - 0.3 * (t - IN0) / (STOP - IN0) : 0.8); if (!st.reduced) puffs.push({ x: x + 14 * k, y: y - 4 * k, r: 6 * k, life: 1.4 }); }
        if (t > WH && t < WH + 0.9 && Math.random() < 0.5 && !st.reduced) puffs.push({ x: x + 14 * k + (Math.random() - 0.5) * 10, y: y - 6 * k, r: 7 * k, life: 1.6 });
        for (const p of puffs) { p.y -= 34 * dt; p.x += 10 * dt; p.r += 9 * dt; p.life -= dt; }
        for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].life <= 0) puffs.splice(i, 1);
      },
      draw(ctx, W, H, t, st) {
        const T = st.T, k = Math.min(W / 300, 1.6), y = H * 0.64;
        // the platform the tokens hop onto (glow-up: paving slabs, a stone kerb and a lamp at each end; same place and size)
        const pw = Math.min(W - 24, 420), py = y - 92 * k, px0 = W / 2 - pw / 2, pt = py - 62 * k, ph = 92 * k;
        for (const lx of [px0 + 16 * k, px0 + pw - 16 * k]) {   // the lamps stand behind it, clear of the tokens
          ctx.beginPath(); ctx.arc(lx, pt - 44 * k, 12 * k, 0, TAU); ctx.fillStyle = 'rgba(255,233,160,.5)'; ctx.fill();
          ctx.beginPath(); ctx.roundRect(lx - 2.5 * k, pt - 38 * k, 5 * k, 44 * k, 2); ctx.fillStyle = '#5f6470'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(lx - 7 * k, pt - 50 * k); ctx.lineTo(lx + 7 * k, pt - 50 * k); ctx.lineTo(lx + 5 * k, pt - 38 * k); ctx.lineTo(lx - 5 * k, pt - 38 * k); ctx.closePath(); ctx.fillStyle = '#ffe9a6'; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(lx - 9 * k, pt - 50 * k); ctx.lineTo(lx, pt - 57 * k); ctx.lineTo(lx + 9 * k, pt - 50 * k); ctx.closePath(); ctx.fillStyle = '#5f6470'; ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.roundRect(px0, pt, pw, ph, 14); ctx.fillStyle = '#f1e5d0'; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(px0, pt, pw, ph, 14); ctx.clip();
        ctx.strokeStyle = '#e2d2b4'; ctx.lineWidth = 2;
        for (let r = 0, yy = pt + 22 * k; yy < py + 10 * k; r++, yy += 22 * k) { ctx.beginPath(); ctx.moveTo(px0, yy); ctx.lineTo(px0 + pw, yy); ctx.stroke(); }
        for (let r = 0, yy = pt; yy < py + 10 * k; r++, yy += 22 * k) for (let xx = px0 + (r % 2 ? 22 : 0) * k; xx < px0 + pw; xx += 44 * k) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, Math.min(yy + 22 * k, py + 10 * k)); ctx.stroke(); }
        ctx.fillStyle = '#d9c3a0'; ctx.fillRect(px0, py + 10 * k, pw, 20 * k);   // the kerb
        ctx.strokeStyle = '#c4ab84'; for (let xx = px0 + 30 * k; xx < px0 + pw; xx += 30 * k) { ctx.beginPath(); ctx.moveTo(xx, py + 10 * k); ctx.lineTo(xx, py + 30 * k); ctx.stroke(); }
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(px0, py + 10 * k); ctx.lineTo(px0 + pw, py + 10 * k); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(px0, pt, pw, ph, 14); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.moveTo(px0 + 14, py + 20 * k); ctx.lineTo(px0 + pw - 14, py + 20 * k); ctx.strokeStyle = '#efc15a'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
        // the sign, now in front of the platform so its post shows
        st.sign(W / 2, H * 0.07 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(170, W * 0.42));
        // the track across the screen
        const tr = K() && K().SP.train && K().SP.train.track;
        ctx.save(); ctx.translate(0, y); ctx.scale(k, k);
        if (tr) for (let x = 0; x < W / k + 48; x += 48) ctx.drawImage(tr.im, x, -22, 48, 44);
        ctx.restore();
        // the signal at the right: red, then green
        const go = t > IN0 - 0.3;
        if (!(K() && K().sp(ctx, 'train', go ? 'signal-go' : 'signal-stop', W - 34 * k, y - 30 * k, 1.1 * k))) { ctx.beginPath(); ctx.arc(W - 34, y - 60, 8, 0, TAU); ctx.fillStyle = go ? '#9bd583' : '#e8694f'; ctx.fill(); }
        // the express (faces left as it comes in)
        const x = trainX(t, W, k);
        ctx.save(); ctx.translate(x, y); ctx.scale(-k, k);
        if (K()) { K().sp(ctx, 'train', 'engine', 0, 0, 1); for (let i = 0; i < CARS; i++) K().sp(ctx, 'train', i % 2 ? 'carriage-yellow' : 'carriage-blue', -72 * (i + 1), 0, 1); }
        ctx.restore();
        // steam puffs: soft single rounds that rise and fade
        for (const p of puffs) { ctx.globalAlpha = Math.max(0, Math.min(0.8, p.life)); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(122,78,50,.5)'; ctx.stroke(); }
        ctx.globalAlpha = 1;
        // nine tokens hop from the carriages up onto the platform
        const r = Math.min(24, W / 16), gap = Math.min(66, (pw - 16) / 5.1);
        for (let i = 0; i < 9; i++) {
          const p = (t - (TOK0 + i * GAP)) / 0.42; if (p <= 0) continue;
          const car = Math.floor(i / 3), sx = (t < OUT0 ? x : trainX(OUT0, W, k)) + (72 * (car + 1)) * k + ((i % 3) - 1) * 16 * k, sy = y;
          const row = i < 5 ? 0 : 1, col = row ? i - 5 : i, ex = W / 2 + (col - (row ? 1.5 : 2)) * gap, ey = py - 34 * k + row * 34 * k, q = ease(Math.min(1, p));
          const hx = sx + (ex - sx) * q, hy = sy + (ey - sy) * q - Math.sin(Math.min(1, p) * Math.PI) * 60 * k;
          st.token(hx, hy, i, r, p >= 1 ? 1 : 0.6 + 0.4 * q);
        }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the chocolate box: nine truffles, then the bow ----------------
  // The lid lifts away, the nine paper cups wait in rows, a truffle drops into each one with its score,
  // the lid comes back down, the ribbon bow ties itself on top, and sprinkles fall.
  function lidDraw(ctx, x, y, a, k, w, h) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (!(K() && K().sp(ctx, 'choc', 'lid', 0, 0, w / 212, 0, h / 152))) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fillStyle = '#c4574a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.restore();
  }
  function choc(o) {
    const LIFT = 0.4, LIFTED = 1.6, DROP0 = 1.9, GAP = 0.34, LIDBACK = DROP0 + 9 * GAP + 0.3, BOW = LIDBACK + 0.9, FAN = BOW + 0.25, END = FAN + 3.0;
    const sprinkles = [];
    const spec = {
      END, FAN,
      cues: [
        ['lift', LIFT, () => SND().hit('paper', 400)],
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, DROP0 + i * GAP + 0.28, () => { SND().plop(0, i, 'truffle'); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['back', LIDBACK + 0.6, () => { SND().hit('thup', 500); SND().buzz('medium'); }],
        ['bow', BOW, (st, W, H) => { SND().voice(0, 'clink'); if (!st.reduced) for (let i = 0; i < 60; i++) sprinkles.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vy: 60 + Math.random() * 60, a: Math.random() * TAU, c: ['#ffb0c0', '#9bd583', '#8fc8ee', '#f6d36b', '#fffaf3'][i % 5] }); }],
      ],
      tick(dt, st, W, H) { for (const s of sprinkles) { s.y += s.vy * dt; s.a += dt * 2; } },
      draw(ctx, W, H, t, st) {
        const T = st.T, bw = Math.min(W - 30, 400), bh = bw * 0.86, bx = W / 2 - bw / 2, by = H * 0.36;
        // the table the box sits on: a pink cloth over the top, its hem hanging in scallops
        const ty = by + bh * 0.8, s = Math.min(W / 360, 1.5), hem = Math.max(ty + bh * 0.36, H * 0.86);
        ctx.fillStyle = '#b7836a'; ctx.fillRect(0, ty, W, H - ty);
        ctx.beginPath(); ctx.moveTo(-4, ty); ctx.lineTo(W + 4, ty); ctx.lineTo(W + 4, hem);
        for (let x = W + 4, n = Math.ceil((W + 8) / (36 * s)), sw = (W + 8) / n; x > -4 - 1; x -= sw) ctx.quadraticCurveTo(x - sw / 2, hem + 14 * s, x - sw, hem);
        ctx.closePath(); ctx.fillStyle = '#f3c3c8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, ty + bh * 0.24); ctx.lineTo(W, ty + bh * 0.24); ctx.lineWidth = 2; ctx.strokeStyle = '#e4a9b0'; ctx.stroke();
        if (t >= LIDBACK) {   // propped open behind the box
          const q = ease((t - LIDBACK) / 0.6);
          lidDraw(ctx, W / 2 + (1 - q) * W * 0.62, by - bh * 0.26 - (1 - q) * bh * 0.3, (1 - q) * 0.5, 1, bw * 0.92, bh * 0.6);
        }
        // the sign in front of the propped lid, so the lid never hides it
        st.sign(W / 2, H * 0.02 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // the box
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.fillStyle = '#dba330'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(bx + 12, by + 12, bw - 24, bh - 24, 12); ctx.fillStyle = '#fbeed6'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        const cell = (bw - 40) / 3, r = cell * 0.28;
        for (let i = 0; i < 9; i++) {
          const cx = bx + 20 + cell * (i % 3) + cell / 2, cy = by + 20 + cell * 0.86 * Math.floor(i / 3) + cell * 0.48;
          if (!(K() && K().sp(ctx, 'choc', 'paper-cup', cx, cy, (r * 1.5) / 25))) { ctx.beginPath(); ctx.arc(cx, cy, r * 1.4, 0, TAU); ctx.fillStyle = '#fdf6ea'; ctx.fill(); ctx.stroke(); }
          const p = (t - (DROP0 + i * GAP)) / 0.3; if (p <= 0) continue;
          const yy = cy - (1 - ease(Math.min(1, p))) * H * 0.5, sq = p > 1 && p < 1.6 ? 1 - 0.12 * Math.sin((p - 1) * Math.PI / 0.6) : 1;
          ctx.save(); ctx.translate(cx, yy); ctx.scale(1 / sq, sq);
          const fl = ['dark', 'milk', 'white'][i % 3];
          if (!(K() && K().sp(ctx, 'choc', 'truffle-' + fl, 0, 0, (r * 2) / 28))) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#6b3f2a'; ctx.fill(); ctx.stroke(); }
          ctx.restore();
          if (p >= 1) {   // a little cream badge with the hole's score
            const bxr = r * 0.5; ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, bxr, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
            ctx.fillStyle = OUT; ctx.font = `600 ${Math.round(bxr * 1.3)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(String(st.scores[i] || ''), cx + r * 0.72, cy - r * 0.7);
          }
        }
        // the lid: lifts up and away while the truffles drop in, then comes back to lean open behind the box, with the bow
        if (t >= LIFT && t < LIDBACK) {
          const q = ease((t - LIFT) / (LIFTED - LIFT));
          lidDraw(ctx, W / 2 + q * W * 0.62, by + bh / 2 - q * bh * 0.55, q * 0.5, 1, bw, bh);
        }
        const bp = (t - BOW) / 0.35;
        if (bp > 0) K() && K().sp(ctx, 'choc', 'bow', W / 2, by - bh * 0.02, pop(bp) * Math.min(2.2, bw / 150), 0);
        if (t < LIFT) lidDraw(ctx, W / 2, by + bh / 2, 0, 1, bw, bh);   // closed at the start
        // sprinkles
        for (const s of sprinkles) { if (s.y > H + 10) continue; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.beginPath(); ctx.roundRect(-4, -1.6, 8, 3.2, 1.6); ctx.fillStyle = s.c; ctx.fill(); ctx.restore(); }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the treetop: the acorn harvest ----------------
  // Leaves drift down, nine acorns fall from the branch above and land in a row on the big branch
  // (each with its score), the caterpillar inches across, blossoms open all along the branch.
  function tree(o) {
    const DRIFT = 0.2, AC0 = 1.4, GAP = 0.38, CAT0 = AC0 + 9 * GAP, BLOOM = CAT0 + 0.6, FAN = BLOOM + 0.9, END = FAN + 3.2;
    const leaves = [];
    const spec = {
      END, FAN,
      cues: [
        ['rustle', DRIFT, (st, W, H) => { SND().voice(0, 'leaf'); if (!st.reduced) for (let i = 0; i < 14; i++) leaves.push({ x: Math.random() * W, y: -30 - Math.random() * H * 0.5, vy: 40 + Math.random() * 30, ph: Math.random() * TAU, k: Math.random() < 0.5 ? 'leaf-fall-a' : 'leaf-fall-b' }); }],
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, AC0 + i * GAP + 0.3, () => { SND().plop(0, i, 'acorn'); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['bloom', BLOOM, () => SND().voice(0, 'leaf')],
      ],
      tick(dt, st, W, H, t) { for (const l of leaves) { l.y += l.vy * dt; l.ph += dt * 2; } },
      draw(ctx, W, H, t, st) {
        st.sign(W / 2, H * 0.05 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(150, W * 0.36));
        const s = Math.min(W / 360, 1.5), rows = [{ y: H * 0.5, n: 5, i0: 0, dir: 1 }, { y: H * 0.74, n: 4, i0: 5, dir: -1 }];
        const branch = (y, dir) => {   // a branch growing in from one side
          const x0 = dir > 0 ? -10 : W + 10, x1 = dir > 0 ? W * 0.94 : W * 0.06;
          ctx.beginPath(); ctx.moveTo(x0, y + 4 * s); ctx.quadraticCurveTo((x0 + x1) / 2, y + 14 * s, x1, y + 8 * s); ctx.lineTo(x1, y + 24 * s); ctx.quadraticCurveTo((x0 + x1) / 2, y + 40 * s, x0, y + 40 * s); ctx.closePath();
          ctx.fillStyle = '#b98560'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x0, y + 14 * s); ctx.quadraticCurveTo((x0 + x1) / 2, y + 22 * s, x1, y + 15 * s); ctx.strokeStyle = '#dcae78'; ctx.lineWidth = 5 * s; ctx.stroke();
          K() && K().sp(ctx, 'tree', 'leaf-cluster', x1, y + 22 * s, 1.3 * s, dir * 0.5);
        };
        const bp = (t - BLOOM) / 0.6;
        rows.forEach((rw, ri) => {
          branch(rw.y, rw.dir);
          if (bp > 0) for (let k = 0; k < 4; k++) { const b = pop(bp - (k + ri * 4) * 0.08); if (b > 0) K() && K().sp(ctx, 'tree', 'blossom', W * (0.14 + k * 0.24) + ri * 24, rw.y + 32 * s, b * 1.4 * s); }
          const gap = Math.min(70 * s, (W - 30) / rw.n);
          for (let q = 0; q < rw.n; q++) {
            const i = rw.i0 + q, p = (t - (AC0 + i * GAP)) / 0.3; if (p <= 0) continue;
            const ax = W / 2 + (q - (rw.n - 1) / 2) * gap, ay = rw.y + 6 * s - 20 * s;
            const bounce = p > 1 && p < 1.7 ? Math.sin(((p - 1) * Math.PI) / 0.7) * 12 * s : 0;
            const yy = p < 1 ? ay - (1 - p * p) * H * 0.55 : ay - bounce;
            const big = st.scores[i] === 1;   // a hole in one gets the big acorn
            if (!(K() && K().sp(ctx, 'tree', big ? 'acorn-big' : 'acorn', ax, yy, (big ? 1.2 : 1.45) * s))) st.token(ax, yy, i, 18 * s);
            if (p >= 1) {
              const bx = ax + 15 * s, by = yy - 22 * s, br = 11 * s;
              ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
              ctx.fillStyle = OUT; ctx.font = `600 ${Math.round(br * 1.3)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(st.scores[i] || ''), bx, by + 1);
            }
          }
        });
        // the caterpillar inches along the lower branch
        const cp = (t - CAT0) / 5;
        if (cp > 0) {
          const y = rows[1].y, cx = W + 50 - cp * (W + 100), bunch = Math.floor(t * 2.4) % 2 === 1;
          ctx.save(); ctx.translate(cx, y + 2 * s); ctx.scale(-1, 1); K() && K().sp(ctx, 'tree', bunch ? 'caterpillar-bunch' : 'caterpillar', 0, 0, 1.4 * s); ctx.restore();
        }
        // falling leaves, swaying
        for (const l of leaves) { if (l.y > H + 20) continue; K() && K().sp(ctx, 'tree', l.k, l.x + Math.sin(l.ph) * 18, l.y, 1.1 * s, Math.sin(l.ph) * 0.6); }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the harbour: the boats come home ----------------
  // The lighthouse shines out, nine little boats sail in one by one and tie up at the jetty with their scores,
  // gulls fly over with a horn from the harbour, and Pip and Capy wave from the dock.
  function harbour(o) {
    const BEAM = 0.6, B0 = 1.3, GAP = 0.42, HORN = B0 + 9 * GAP + 0.2, FAN = HORN + 0.5, END = FAN + 3.2;
    const gulls = [];
    const spec = {
      END, FAN,
      cues: [
        ['beam', BEAM, () => SND().voice(0, 'bell')],
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, B0 + i * GAP + 0.6, () => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['horn', HORN, (st, W, H) => { SND().lab(1.4, (v) => { v.tone({ f: 110, dur: 0.9, vol: 0.09, type: 'triangle', lp: 600, attack: 0.08, wet: 0.4 }); v.tone({ f: 165, dur: 0.9, vol: 0.04, type: 'triangle', lp: 700, attack: 0.08, wet: 0.4 }); }); SND().buzz('heavy');
          if (!st.reduced) for (let i = 0; i < 4; i++) gulls.push({ x: -40 - i * 60, y: H * (0.18 + i * 0.05), vx: 70 + i * 12, ph: i }); }],
      ],
      tick(dt, st) { for (const g of gulls) { g.x += g.vx * dt; g.ph += dt * 5; } },
      draw(ctx, W, H, t, st) {
        const s = Math.min(W / 360, 1.5);
        // the sea: a horizon behind the lighthouse rock, the water deepening towards you, little wave crests on it
        const hz = H * 0.38, jy = H * 0.56, jh = H * 0.24;
        ctx.fillStyle = '#4f9fc6'; ctx.fillRect(0, hz, W, H - hz);
        ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.strokeStyle = '#a9dcef'; ctx.lineWidth = 2.4;
        const crest = (x, y, w) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w / 2, y - w * 0.5, x, y); ctx.quadraticCurveTo(x + w / 2, y - w * 0.5, x + w, y); ctx.stroke(); };
        [[0.1, 0.42], [0.36, 0.45], [0.58, 0.41], [0.22, 0.5], [0.5, 0.52], [0.08, 0.61], [0.86, 0.6], [0.14, 0.88], [0.44, 0.91], [0.74, 0.87], [0.9, 0.95], [0.3, 0.97]]
          .forEach(([fx, fy], j) => crest(fx * W + (st.reduced ? 0 : Math.sin(t * 0.8 + j) * 4 * s), fy * H, (7 + (j % 3) * 2) * s));
        // the lighthouse on the right, its soft beam sweeping (behind the sign, so the sign stays clear)
        const lx = W * 0.82, ly = H * 0.42;
        const a = -Math.PI + 0.5 * Math.sin(t * 0.9);
        if (t > BEAM && !st.reduced) { ctx.save(); ctx.globalAlpha = 0.6 * Math.min(1, (t - BEAM) / 0.5); K() && K().sp(ctx, 'harbour', 'beam', lx, ly - 86 * s * 1.4, 1.8 * s, a); ctx.restore(); }
        st.sign(W * 0.32, H * 0.05 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(130, W * 0.32));
        K() && K().sp(ctx, 'harbour', 'lighthouse', lx, ly, 1.4 * s);
        // the jetty along the bottom: two rows of moorings, its planks on wooden piles standing in the water
        for (let x = 30 * s; x < W; x += 92 * s) {
          ctx.beginPath(); ctx.roundRect(x - 6 * s, jy + jh * 0.5 - 4 * s, 12 * s, 36 * s, 3 * s); ctx.fillStyle = '#a8794e'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 12 * s, jy + jh * 0.5 + 30 * s); ctx.quadraticCurveTo(x, jy + jh * 0.5 + 25 * s, x + 12 * s, jy + jh * 0.5 + 30 * s); ctx.lineWidth = 2.2; ctx.strokeStyle = '#a9dcef'; ctx.stroke();
        }
        ctx.beginPath(); ctx.roundRect(-10, jy + jh * 0.5 - 14 * s, W + 20, 28 * s, 6); ctx.fillStyle = '#d9b98c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
        for (let x = 20; x < W; x += 60 * s) { ctx.beginPath(); ctx.moveTo(x, jy + jh * 0.5 - 14 * s); ctx.lineTo(x, jy + jh * 0.5 + 14 * s); ctx.lineWidth = 1.5; ctx.stroke(); }
        const gap = Math.min(76 * s, (W - 20) / 5);
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.9; if (p <= 0) continue;
          const row = i < 5 ? 0 : 1, col = row ? i - 5 : i, n = row ? 4 : 5;
          const ex = W / 2 + (col - (n - 1) / 2) * gap, ey = row ? jy + jh * 0.5 + 40 * s : jy + jh * 0.5 - 40 * s;
          const q = easeIO(Math.min(1, p)), x = -60 + (ex + 60) * q, bob = Math.sin(t * 2 + i) * 2 * s;
          ctx.save(); ctx.translate(x, ey + bob); ctx.rotate(Math.sin(t * 1.6 + i) * 0.04);
          K() && K().sp(ctx, 'harbour', i % 2 ? 'boat-blue' : 'boat-red', 0, 0, 0.85 * s);
          ctx.restore();
          if (p >= 0.7) st.token(x, ey + bob, i, 16 * s, pop((p - 0.7) / 0.3));
        }
        for (const g of gulls) K() && K().sp(ctx, 'harbour', 'gull-fly', g.x, g.y + Math.sin(g.ph) * 4, s, 0);
      },
    };
    return stage(o, spec);
  }

  // ---------------- the castle: banners and bells ----------------
  // Nine banners unfurl along the battlements one by one, each showing its score; then the three bells swing and peal
  // and the great stained-glass window lights up (a flat colour change, no glow), as Lion and Capy cheer.
  function castle(o) {
    const B0 = 0.9, GAP = 0.4, BELL = B0 + 9 * GAP + 0.2, LIT = BELL + 0.5, FAN = LIT + 0.4, END = FAN + 3.2;
    const spec = {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['k' + i, B0 + i * GAP, () => { SND().hit('paper', 300); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ...[0, 1, 2].map((i) => ['bell' + i, BELL + i * 0.25, () => { SND().bong(0, i === 2); }]),
      ],
      draw(ctx, W, H, t, st) {
        const s = Math.min(W / 360, 1.5), by = H * 0.2;
        // the tower wall below the battlement: courses of stone, so the window, the bells and the banners all hang on it
        const w0 = by + 40 * s, sh = 30 * s, sl = 58 * s;
        ctx.fillStyle = '#9ba5ae'; ctx.fillRect(0, w0, W, H - w0);
        ctx.strokeStyle = '#86919b'; ctx.lineWidth = 2;
        for (let r = 0, yy = w0; yy < H; r++, yy += sh) {
          ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
          for (let xx = (r % 2 ? sl / 2 : 0) - sl + ((W / 2) % sl); xx < W; xx += sl) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + sh); ctx.stroke(); }
        }
        st.sign(W / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // the great window, lighting up
        const wy = H * 0.86, lit = t > LIT;
        K() && K().sp(ctx, 'castle', 'window', W / 2, wy, 1.7 * s);
        if (lit) { ctx.save(); ctx.globalAlpha = Math.min(1, (t - LIT) / 0.5); K() && K().sp(ctx, 'castle', 'window-lit', W / 2, wy, 1.7 * s); ctx.restore(); }
        // the bell beam: an oak beam set into the wall on two stone corbels, an iron strap down to each bell
        const gp = (W - 30) / 9, tokB = by + 44 * s + 52 * Math.min(gp / 34, 1.3 * s) + Math.min(gp * 0.4, 15 * s);   // the banners' score tokens end here
        const yb = Math.min(H * 0.43 - 22 * s, Math.max(H * 0.43 - 40 * s, tokB + 12 * s)), bx0 = W / 2 - 112 * s, bx1 = W / 2 + 112 * s;
        for (const cx of [bx0 + 4 * s, bx1 - 4 * s]) {
          const d = cx < W / 2 ? 1 : -1;
          ctx.beginPath(); ctx.moveTo(cx - d * 4 * s, yb + 6 * s); ctx.lineTo(cx + d * 18 * s, yb + 6 * s); ctx.lineTo(cx - d * 4 * s, yb + 30 * s); ctx.closePath();
          ctx.fillStyle = '#c3c9cf'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        }
        [-1, 0, 1].forEach((k) => {
          const x = W / 2 + k * 70 * s, y = H * 0.43 - (k ? 0 : 14) * s;
          ctx.beginPath(); ctx.moveTo(x, yb + 4 * s); ctx.lineTo(x, y + 2 * s); ctx.lineWidth = 6 * s; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#6f6a66'; ctx.stroke();
        });
        ctx.beginPath(); ctx.roundRect(bx0 - 8 * s, yb - 7 * s, bx1 - bx0 + 16 * s, 14 * s, 3 * s); ctx.fillStyle = '#a8794e'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx0, yb - 1 * s); ctx.lineTo(bx1 - 30 * s, yb - 1 * s); ctx.moveTo(bx0 + 40 * s, yb + 3 * s); ctx.lineTo(bx1, yb + 3 * s); ctx.lineWidth = 1.6; ctx.strokeStyle = '#8a5f3a'; ctx.stroke();
        // three bells swinging from it
        [-1, 0, 1].forEach((k, i) => {
          const sw = t > BELL + i * 0.25 ? Math.sin((t - BELL - i * 0.25) * 6) * 0.45 * Math.exp(-(t - BELL - i * 0.25) * 0.4) : 0;
          K() && K().sp(ctx, 'castle', 'bell', W / 2 + k * 70 * s, H * 0.43 - (k ? 0 : 14) * s, 1.3 * s, sw);
        });
        // the battlement and the banners hanging from it
        K() && K().sp(ctx, 'castle', 'battlement', W / 2, by + 40 * s, Math.max(W / 360, 1), 0);
        ctx.beginPath(); ctx.moveTo(10, by + 44 * s); ctx.lineTo(W - 10, by + 44 * s); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#f5c84c'; ctx.stroke();
        const gap = (W - 30) / 9;
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.45; if (p <= 0) continue;
          const x = 15 + gap * (i + 0.5), u = ease(Math.min(1, p)), sway = Math.floor(t * 0.9 + i) % 2 && !st.reduced;
          ctx.save(); ctx.translate(x, by + 44 * s); ctx.scale(1, Math.max(0.05, u));
          K() && K().sp(ctx, 'castle', 'banner-' + (i % 2 ? 'blue' : 'red') + (sway ? '-sway' : ''), 0, 0, Math.min(gap / 34, 1.3 * s));
          ctx.restore();
          if (p >= 1) st.token(x, by + 44 * s + 52 * Math.min(gap / 34, 1.3 * s), i, Math.min(gap * 0.4, 15 * s));
        }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the tea party: a cup for every hole ----------------
  // The teapot glides along a row of nine teacups on saucers, pouring each in turn (a soft tinkle, a puff of steam,
  // the score on the saucer); then the cake stand is set down in the middle and macarons tumble onto the cloth.
  function tea(o) {
    const P0 = 1.0, GAP = 0.42, STAND = P0 + 9 * GAP + 0.3, FAN = STAND + 0.8, END = FAN + 3.2;
    const spec = {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['p' + i, P0 + i * GAP, () => { SND().hit('clink', 300); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['stand', STAND, () => { SND().hit('bonk', 200); SND().buzz('medium'); }],
      ],
      draw(ctx, W, H, t, st) {
        const s = Math.min(W / 360, 1.5);
        st.sign(W / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // two rows of cups: five then four
        const pos = (i) => { const row = i < 5 ? 0 : 1, n = row ? 4 : 5, k = row ? i - 5 : i, g = Math.min(W / 6, 76 * s);
          return [W / 2 + (k - (n - 1) / 2) * g, H * (row ? 0.5 : 0.33)]; };
        const cs = Math.min(W / 6, 76 * s) / 66;
        for (let i = 0; i < 9; i++) {
          const [x, y] = pos(i), p = (t - (P0 + i * GAP)) / 0.35;
          K() && K().sp(ctx, 'tea', 'cup-saucer', x, y, cs * 1.05);
          if (p > 0) {   // filled: tea in the cup, a little steam rising
            ctx.beginPath(); ctx.arc(x, y, 9 * cs * Math.min(1, p), 0, 7); ctx.fillStyle = '#b8743f'; ctx.fill();
            if (p < 2.4) { ctx.save(); ctx.globalAlpha = 0.85 * (1 - Math.max(0, p - 1.4)); K() && K().sp(ctx, 'tea', 'steam', x, y - 18 * cs - p * 8, 0.55 * cs); ctx.restore(); }
            if (p > 0.6) st.token(x, y + 30 * cs, i, 12 * cs);
          }
        }
        // the teapot glides along, tipping over each cup as it pours
        if (t > P0 - 0.4 && t < STAND) {
          const f = Math.max(0, Math.min(8.99, (t - P0) / GAP)), i = Math.floor(f), u = f - i;
          const [x0, y0] = pos(i), [x1, y1] = pos(Math.min(8, i + 1)), mv = i < 8 ? ease(Math.max(0, (u - 0.55) / 0.45)) : 0;
          const x = x0 + (x1 - x0) * mv, y = y0 + (y1 - y0) * mv, tip = Math.sin(Math.min(1, u / 0.55) * Math.PI) * 0.35;
          K() && K().sp(ctx, 'tea', 'teapot', x - 4, y - 26 * cs, 0.9 * cs, -tip);
        }
        // the cake stand is set down, macarons tumble
        if (t > STAND) {
          const u = ease(Math.min(1, (t - STAND) / 0.4));
          K() && K().sp(ctx, 'tea', 'doily', W / 2, H * 0.67, 1.5 * s); K() && K().sp(ctx, 'tea', 'cake-stand', W / 2, H * 0.67 - (1 - u) * 40, 2.2 * s);
          const fl = ['mint', 'berry', 'lemon'];
          for (let j = 0; j < 7; j++) {
            const q = (t - STAND - 0.3 - j * 0.12) / 0.5; if (q <= 0) continue;
            const a = Math.PI + j * (Math.PI / 6), d = 92 * s * ease(Math.min(1, q));
            K() && K().sp(ctx, 'tea', 'macaron-' + fl[j % 3], W / 2 + Math.cos(a) * d, H * 0.67 + Math.sin(a) * d * 0.6 - Math.sin(Math.min(1, q) * Math.PI) * 30 * s, 1.2 * s);
          }
        }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the carousel: everyone rides ----------------
  // The Ferris wheel turns behind; the carousel spins up and nine horses join the ride one by one, each carrying
  // its score, with a note of the tune for each; then a bunch of balloons floats up into the sky.
  function fair(o) {
    const H0 = 1.0, GAP = 0.36, LET = H0 + 9 * GAP + 0.4, FAN = LET + 0.3, END = FAN + 3.4;
    const spec = {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['h' + i, H0 + i * GAP, () => { SND().hit('boing', 260); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['let', LET, () => { SND().hit('whoosh', 300); SND().buzz('medium'); }],
      ],
      draw(ctx, W, H, t, st) {
        const s = Math.min(W / 360, 1.5), cx = W / 2, cy = H * 0.5;
        st.sign(W / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // the Ferris wheel, turning slowly in the background
        const fx = W * 0.2, fy = H * 0.3, fs = 1.1 * s, fa = st.reduced ? 0 : t * 0.25;
        K() && K().sp(ctx, 'fair', 'ferris-stand', fx, fy, fs);
        K() && K().sp(ctx, 'fair', 'ferris-wheel', fx, fy, fs, fa);
        // the carousel canopy, spinning up
        const spin = st.reduced ? 0 : (t < 1 ? t * t * 0.5 : 0.5 + (t - 1) * 0.9), R = Math.min(W * 0.36, 130 * s);
        ctx.save(); ctx.globalAlpha = 0.95; K() && K().sp(ctx, 'fair', 'canopy', cx, cy, (R * 1.35) / 75, spin); ctx.restore();
        // horses riding round it, upright, each with its score
        for (let i = 0; i < 9; i++) {
          const p = (t - (H0 + i * GAP)) / 0.4; if (p <= 0) continue;
          const a = spin + (i * TAU) / 9, e = ease(Math.min(1, p)), rr = R * (0.6 + 0.4 * e);
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.62, bob = st.reduced ? 0 : Math.sin(t * 4 + i) * 3 * s;
          ctx.save(); ctx.translate(x, y + bob); if (-Math.sin(a) < 0) ctx.scale(-1, 1);
          K() && K().sp(ctx, 'fair', 'horse-' + (i % 2 ? 'caramel' : 'cream'), 0, 0, 1.15 * s * e); ctx.restore();
          if (p > 0.8) st.token(x, y + bob - 26 * s, i, 11 * s);
          // a note drifts up from each new rider
          if (p < 2) { ctx.save(); ctx.globalAlpha = 1 - p / 2; K() && K().sp(ctx, 'fair', 'music-note', x + 12 * s, y - 30 * s - p * 30 * s, 0.9 * s); ctx.restore(); }
        }
        // balloons float away
        if (t > LET) ['red', 'yellow', 'teal', 'red', 'teal', 'yellow', 'red'].forEach((c, j) => {
          const u = t - LET - j * 0.12; if (u <= 0) return;
          const x = W * (0.12 + j * 0.13) + Math.sin(u * 2 + j) * 10 * s, y = H * 0.92 - u * u * 70 * s - u * 60 * s;
          if (y > -60) K() && K().sp(ctx, 'fair', 'balloon-' + c, x, y, 1.1 * s, Math.sin(u * 1.6 + j) * 0.12);
        });
      },
    };
    return stage(o, spec);
  }

  // ---------------- space: blast off ----------------
  // The rocket lifts off its pad with a soft flame and climbs out of sight; nine stars pop into a constellation, each
  // with its score, a line joining them; then a shooting star streaks across and the twinkles come out.
  function space(o) {
    const LIFT = 0.8, S0 = 2.0, GAP = 0.32, STAR = S0 + 9 * GAP + 0.3, FAN = STAR + 0.6, END = FAN + 3.2;
    const spec = {
      END, FAN,
      cues: [
        ['lift', LIFT, () => { SND().hit('whoosh', 500); SND().buzz('medium'); }],
        ...Array.from({ length: 9 }, (_, i) => ['s' + i, S0 + i * GAP, () => { SND().hit('ting', 260); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['star', STAR, () => { SND().hit('whoosh', 260); }],
      ],
      draw(ctx, W, H, t, st) {
        const s = Math.min(W / 360, 1.5);
        st.sign(W / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // planets drifting gently in the sky
        const dr = st.reduced ? 0 : Math.sin(t * 0.6) * 4 * s;
        K() && K().sp(ctx, 'space', 'planet-ringed', W * 0.16, H * 0.8 + dr, 1.6 * s);
        K() && K().sp(ctx, 'space', 'planet-teal', W * 0.5, H * 0.66 - dr, 1.2 * s);
        K() && K().sp(ctx, 'space', 'planet-red', W * 0.86, H * 0.2 + dr, 1.0 * s);
        // the pad and the rocket lifting off
        const px0 = W * 0.82, py0 = H * 0.9;
        K() && K().sp(ctx, 'space', 'rocket-pad', px0, py0, 1.4 * s);
        const u = Math.max(0, t - LIFT), ry = py0 - 10 * s - u * u * 180 * s;
        if (ry > -120) {
          if (u > 0) { const f = 1 - 0.2 * (0.5 + 0.5 * Math.sin(t * 9)); ctx.save(); ctx.translate(px0, ry); ctx.scale(f * s, f * s); K() && K().sp(ctx, 'space', 'rocket-flame', 0, 0, 1); ctx.restore(); }
          K() && K().sp(ctx, 'space', 'rocket', px0, ry, 1.1 * s);
        }
        // the constellation: an arc of nine stars
        const pts = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.08 - i * 0.145); return [W / 2 + Math.cos(a) * W * 0.4, H * 0.5 - Math.sin(a) * H * 0.22 + (i % 2) * 14 * s]; });
        ctx.save(); ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(255,250,243,.55)'; ctx.lineWidth = 2;
        for (let i = 1; i < 9; i++) { const p = Math.min(1, (t - (S0 + i * GAP)) / 0.3); if (p <= 0) break; const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * p, ay + (by - ay) * p); ctx.stroke(); }
        ctx.restore();
        pts.forEach(([x, y], i) => {
          const p = (t - (S0 + i * GAP)) / 0.3; if (p <= 0) return;
          const e = ease(Math.min(1, p)) * (p < 1 ? 1 + Math.sin(p * Math.PI) * 0.25 : 1);
          K() && K().sp(ctx, 'space', 'twinkle', x, y, 2.0 * s * e, st.reduced ? 0 : t * 0.4);
          if (p > 0.7) st.token(x, y + 26 * s, i, 11 * s);
        });
        // a shooting star streaks across, then twinkles appear
        if (t > STAR) {
          const q = (t - STAR) / 1.2;
          if (q < 1) K() && K().sp(ctx, 'space', 'shooting-star', -60 + q * (W + 120), H * 0.16 + q * H * 0.12, 1.3 * s, 0.25);
          [[0.1, 0.62], [0.9, 0.3], [0.3, 0.72], [0.7, 0.66], [0.52, 0.78], [0.15, 0.24]].forEach(([fx, fy], j) => {
            const v = (t - STAR - 0.2 - j * 0.15) / 0.4; if (v <= 0) return;
            K() && K().sp(ctx, 'space', 'twinkle', W * fx, H * fy, (0.8 + 0.2 * Math.sin(t * 2 + j)) * s * Math.min(1, v));
          });
        }
      },
    };
    return stage(o, spec);
  }

  // ---------------- the bakery: nine buns from the oven ----------------
  // The oven door drops open and two trays slide out with nine pale buns; one by one each bun rises golden, puffs a
  // little steam and shows its score, with a ding of the oven timer; then the big loaf comes out and flour puffs fly.
  function bakery(o) {
    const OPEN = 0.7, TRAY = 1.1, B0 = 1.9, GAP = 0.36, LOAF = B0 + 9 * GAP + 0.3, FAN = LOAF + 0.7, END = FAN + 3.2;
    const spr = (k, x, y, s, rot) => !!(K() && K().sp(ctx0, 'bakery', k, x, y, s, rot));
    let ctx0 = null;
    const spec = {
      END, FAN,
      cues: [
        ['open', OPEN, () => { SND().hit('knock', 300); SND().buzz('light'); }],
        ['tray', TRAY, () => { SND().hit('whoosh', 260); }],
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP, () => { SND().ding(0); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['loaf', LOAF, () => { SND().hit('thup', 500); SND().buzz('medium'); }],
      ],
      draw(ctx, W, H, t, st) {
        ctx0 = ctx;
        const s = Math.min(W / 360, 1.5), ox = W / 2, oy = H * 0.97;
        st.sign(W / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, W * 0.28));
        // the big oven, its door dropping open
        const open = t > OPEN;
        if (!spr(open ? 'big-oven-open' : 'big-oven', ox, oy, 1.25 * s)) {
          const w = 220 * 1.25 * s, h = 200 * 1.25 * s;
          ctx.beginPath(); ctx.roundRect(ox - w / 2, oy - h, w, h, [w / 2, w / 2, 10, 10]); ctx.fillStyle = '#d07a52'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
          for (let y = oy - h + 24 * s; y < oy - 8; y += 22 * s) { ctx.beginPath(); ctx.moveTo(ox - w / 2 + 6, y); ctx.lineTo(ox + w / 2 - 6, y); ctx.strokeStyle = 'rgba(122,78,50,.25)'; ctx.lineWidth = 2; ctx.stroke(); }
          const dw = w * 0.56, dh = h * 0.42, dy = oy - h * 0.55;
          ctx.beginPath(); ctx.roundRect(ox - dw / 2, dy, dw, dh, [dw / 2, dw / 2, 6, 6]); ctx.fillStyle = open ? '#f6d36b' : '#5e3b26'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
          if (open) { ctx.beginPath(); ctx.roundRect(ox - dw / 2, dy + dh, dw, dh * 0.3, 6); ctx.fillStyle = '#8a5638'; ctx.fill(); ctx.stroke(); }
        }
        // the cooling rack on the wall: two wooden shelves on iron brackets, where the trays come to rest
        const tw0 = Math.min(W * 0.92, 300 * s);
        for (const fy of [0.33, 0.55]) {
          const y = H * fy + 6 * s, x0 = W / 2 - tw0 / 2 - 8 * s, x1 = W / 2 + tw0 / 2 + 8 * s;
          for (const bx of [x0 + 18 * s, x1 - 18 * s]) {
            ctx.beginPath(); ctx.moveTo(bx, y + 6 * s); ctx.lineTo(bx, y + 34 * s); ctx.moveTo(bx, y + 30 * s); ctx.quadraticCurveTo(bx + (bx < W / 2 ? 16 : -16) * s, y + 26 * s, bx + (bx < W / 2 ? 22 : -22) * s, y + 6 * s);
            ctx.lineWidth = 6 * s; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 2.6 * s; ctx.strokeStyle = '#6f6a66'; ctx.stroke();
          }
          ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, 8 * s, 3 * s); ctx.fillStyle = '#a8744c'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        }
        // two trays slide up out of the oven, five buns and four
        const tu = ease((t - TRAY) / 0.7);
        if (t > TRAY) [[0.33, 5], [0.55, 4]].forEach(([fy, n], row) => {
          const ty = H * fy + (1 - tu) * (oy - H * 0.5 - H * fy), tw = Math.min(W * 0.92, 300 * s);
          if (!spr('tray', W / 2, ty + 4 * s, tw / 240)) { ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, ty, tw, 10 * s, 4); ctx.fillStyle = '#b8bfca'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
          for (let j = 0; j < n; j++) {
            const i = row ? 5 + j : j, x = W / 2 + (j - (n - 1) / 2) * (tw / 5.3), p = (t - (B0 + i * GAP)) / 0.45, g = ease(Math.min(1, Math.max(0, p)));
            const bs = (0.95 + 0.25 * g) * s * Math.min(1.2, tw / 270);
            if (!spr(g > 0.5 ? 'bun-baked' : 'bun', x, ty, bs)) {
              ctx.beginPath(); ctx.ellipse(x, ty - 14 * bs, 21 * bs, (12 + 6 * g) * bs, 0, Math.PI, 0); ctx.lineTo(x + 21 * bs, ty); ctx.lineTo(x - 21 * bs, ty); ctx.closePath();
              ctx.fillStyle = g > 0.5 ? '#e2a34e' : '#f8e6c4'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
              if (g > 0.5) { ctx.beginPath(); ctx.moveTo(x - 7 * bs, ty - 20 * bs); ctx.lineTo(x + 7 * bs, ty - 24 * bs); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 2.4; ctx.stroke(); }
            }
            if (p > 0 && p < 2.2) { ctx.save(); ctx.globalAlpha = 0.8 * (1 - p / 2.2); if (!spr('steam', x, ty - 30 * s - p * 14 * s, 0.7 * s)) { ctx.beginPath(); ctx.ellipse(x, ty - 40 * s - p * 14 * s, 7 * s, 11 * s, 0, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); } ctx.restore(); }
            if (p > 0.6) st.token(x, ty + 22 * s, i, 11 * s);
          }
        });
        // the big loaf, baked on the oven's own rack inside its mouth, and flour puffs
        if (t > LOAF) {
          const u = ease((t - LOAF) / 0.5), lx = W / 2, ly = oy - 63 * 1.25 * s + (1 - u) * 10 * s;
          if (!spr('loaf', lx, ly, 1.05 * s * u)) {
            const w = 135 * s * u, h = 70 * s * u; ctx.beginPath(); ctx.ellipse(lx, ly - h * 0.5, w / 2, h / 2, 0, 0, TAU); ctx.fillStyle = '#d99a52'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
            for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(lx + k * w - 8 * s, ly - h * 0.75); ctx.lineTo(lx + k * w + 8 * s, ly - h * 0.3); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 3; ctx.stroke(); }
          }
          for (let j = 0; j < 5; j++) {
            const q = (t - LOAF - 0.15 - j * 0.12) / 0.9; if (q <= 0 || q > 1) continue;
            const a = Math.PI * (0.15 + j * 0.175), d = (40 + 70 * ease(q)) * s;
            ctx.save(); ctx.globalAlpha = 1 - q;
            if (!spr('flour-puff', lx + Math.cos(a) * d * -1, ly - 30 * s - Math.sin(a) * d * 0.6, 0.8 * s)) { ctx.beginPath(); ctx.ellipse(lx - Math.cos(a) * d, ly - 30 * s - Math.sin(a) * d * 0.6, 12 * s, 9 * s, 0, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); }
            ctx.restore();
          }
        }
      },
    };
    return stage(o, spec);
  }

  return { stage, train, choc, tree, harbour, castle, tea, fair, space, bakery };
})();
