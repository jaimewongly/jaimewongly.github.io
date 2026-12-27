// Snowy Ski Lodge (world 14): Pudding's ski lodge, in his own scarf. Nine holes on packed snow: glassy ice patches
// where the ball slides far, soft snowbanks that soak up the bounce, a ski lift whose chair carries the ball over
// the icy stream, wooden sleds sliding to and fro, snowy pines and snowball bumpers (from Snowfall Stars).
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, ramp, turn } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  // glassy ice: the ball barely slows (a slow patch with almost no friction)
  const ice = (x, y, w, h) => ({ x, y, w, h, fric: 14, drag: 0.12, ice: true });
  // a soft snowbank: a still capsule that soaks up the bounce
  const bank = (x, y, len, upright) => ({ type: 'shuttle', kind: 'snowbank', ax: x, ay: y, bx: x, by: y, ang: upright ? PI / 2 : 0, r: 12, len, period: 99, e: 0.22 });
  // the ski lift: a chair gliding along its cable, carrying the ball over the icy stream
  const chair = (ax, ay, bx, by, o = {}) => ({ type: 'platform', kind: 'chair', catch: true, w: 54, h: 42, ax, ay, bx, by,
    period: o.period || 8, hold: o.hold != null ? o.hold : 0.26, phase: o.phase || 0 });
  // a wooden sled sliding to and fro along a lane
  const sled = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'sled', ax, ay: y, bx, by: y, ang: 0, r: 12, len: 46, period: o.period || 4.5, hold: 0.14, phase: o.phase || 0, e: 0.5 });
  const pine = (x, y) => ({ x, y, r: 17, kind: 'pine', feel: 'firm' });
  const ball = (x, y) => ({ x, y, r: 13, kind: 'snowball' });
  const stream = (x0, y0, x1, y1) => rect(x0, y0, x1, y1);

  // ---- the look (Mr. Picky 5's pieces in img/ski/, with drawn stand-ins) ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) { L.disc(ctx, x, y, C + 12, '#ffffff', px); circ(ctx, x, y, C + 5); ctx.strokeStyle = '#cfe0ee'; ctx.lineWidth = px(3); ctx.stroke(); } },
    slow: (s) => (s.ice ? 'ice' : null),
    slowDraw(ctx, s, T, px) {
      ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 18); ctx.fillStyle = '#cfe8f7'; ctx.fill(); ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = px(1.5); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = px(3); ctx.beginPath(); ctx.moveTo(s.x + 14, s.y + s.h * 0.35); ctx.lineTo(s.x + 30, s.y + s.h * 0.2); ctx.moveTo(s.x + s.w - 34, s.y + s.h * 0.8); ctx.lineTo(s.x + s.w - 18, s.y + s.h * 0.65); ctx.stroke();
    },
    bumpers: {
      pine: { k: 'pine', d: 40, draw(ctx, c, r, T, px, st, L) {
        L.disc(ctx, 0, 0, r, '#5f9e6e', px);
        for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.3; circ(ctx, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.28); ctx.fillStyle = '#ffffff'; ctx.fill(); }
        circ(ctx, 0, 0, r * 0.2); ctx.fillStyle = '#8b5a3a'; ctx.fill(); } },
      snowball: { k: 'snowball', d: 30, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#ffffff', px); ctx.beginPath(); ctx.arc(r * 0.15, r * 0.15, r * 0.7, 0.2, 1.4); ctx.strokeStyle = '#cfe0ee'; ctx.lineWidth = px(2.4); ctx.stroke(); } },
    },
    movers: {
      // the snowbank is stretched to its length (the art is 96 x 40)
      snowbank: { k: null, d: 96, draw(ctx, m, len, T, px, st, L) {
        if (L.sp(ctx, T, 'snowbank', 0, 0, (len + 8) / 96, 0, (m.r * 2 + 10) / 40)) return;
        ctx.beginPath(); ctx.roundRect(-len / 2 - 3, -m.r - 3, len + 6, m.r * 2 + 6, m.r + 3); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-len / 2 + 6, m.r * 0.4); ctx.quadraticCurveTo(0, m.r * 0.9, len / 2 - 6, m.r * 0.4); ctx.strokeStyle = '#cfe0ee'; ctx.lineWidth = px(2.4); ctx.stroke(); } },
      sled: { k: 'sled', d: 70, flip: true, draw(ctx, m, len, T, px, st, L) {
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-len / 2, s * m.r); ctx.lineTo(len / 2 - 4, s * m.r); ctx.quadraticCurveTo(len / 2 + 8, s * m.r, len / 2 + 6, s * m.r * 0.4); ctx.lineWidth = px(2) + 3; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#d9584a'; ctx.stroke(); }
        L.rrect(ctx, -len / 2 + 4, -m.r + 3, len - 8, m.r * 2 - 6, 4, '#c98a4f', px);
        ctx.strokeStyle = 'rgba(122,78,50,.4)'; ctx.lineWidth = px(1.4); for (let x = -len / 2 + 14; x < len / 2 - 6; x += 10) { ctx.beginPath(); ctx.moveTo(x, -m.r + 4); ctx.lineTo(x, m.r - 4); ctx.stroke(); } } },
    },
    platforms: {
      chair: { k: 'chair', d: 60, dh: 44, draw(ctx, m, p, T, px, L) {
        L.rrect(ctx, -m.w / 2, -m.h / 2, m.w, m.h, 8, '#5b7fc4', px); L.rrect(ctx, -m.w / 2 + 6, -m.h / 2 + 6, m.w - 12, m.h - 12, 5, '#e9eefc', px);
        ctx.beginPath(); ctx.moveTo(-m.w / 2 + 4, -m.h / 2 - 2); ctx.lineTo(m.w / 2 - 4, -m.h / 2 - 2); ctx.lineWidth = px(2) + 3; ctx.strokeStyle = OUT; ctx.stroke(); } },
    },
    // the lift cable and its pylons (decor.cables: [ax, ay, bx, by]); skis and snowmen are props
    static(ctx, h, px, T, L) {
      for (const cb of (h.decor && h.decor.cables) || []) {
        const [ax, ay, bx, by] = cb, a = Math.atan2(by - ay, bx - ax), len = Math.hypot(bx - ax, by - ay);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
        if (L.has(T, 'cable')) { const P0 = L.SP[T.id].cable; for (let x = 0; x < len; x += 96) ctx.drawImage(P0.im, 0, 0, Math.min(96, len - x), 12, x, -6, Math.min(96, len - x), 12); }
        else { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.lineWidth = px(2) + 3; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#6d7680'; ctx.stroke(); }
        ctx.restore();
        for (const [x, y] of [[ax, ay], [bx, by]]) if (!L.sp(ctx, T, 'pylon', x, y, 0.9)) { circ(ctx, x, y, 11); ctx.fillStyle = '#9aa3ad'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
      }
    },
    // a few snowflakes drifting over the course (soft, slow)
    over(ctx, S, px, reduced, T, L) {
      if (reduced) return;
      const t = S.t;
      for (let i = 0; i < 9; i++) {
        const x = ((i * 97 + t * (8 + (i % 3) * 3)) % 400) - 20, y = ((i * 151 + t * (22 + (i % 4) * 5)) % 660) - 30;
        ctx.save(); ctx.globalAlpha = 0.7;
        if (!L.sp(ctx, T, 'flake', x + Math.sin(t + i) * 6, y, 0.6)) { circ(ctx, x + Math.sin(t + i) * 6, y, 2.4); ctx.fillStyle = '#ffffff'; ctx.fill(); }
        ctx.restore();
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('ski', {
    flag: '#e8576b', floor: '#f2f7fb', floor2: '#ffffff', plank: '#dbe7f0', rail: '#a07450', railHi: '#c49870', railLo: '#83593a', bolt: '#ffffff',
    block: '#a07450', blockTop: '#c49870', slope: '#e3eef6', chevron: '#b9cfe0', slow: '#d7ebf7', brass: '#efc15a', brassIn: '#fff1c9',
    water: '#a9d2ec', water2: '#dff0fa', cup: '#4b5a6e',
    confetti: ['#ffffff', '#8fc8ee', '#e8576b', '#efc15a', '#9bd583'], floorStyle: 'tiles',
  }, look);

  // ---- sounds: a soft wind and a far-off sleigh bell; a skating waltz for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.ski = { k: 1.2, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 500, to: 800, glide: 1.2, dur: 1.6, vol: 0.016, q: 0.7, attack: 0.6 });
      for (let i = 0; i < 4; i++) v.bell({ at: 1.0 + i * 0.07, f: [LN.E7, LN.G7, LN.E7, LN.C7][i], vol: 0.008, parts: LI.glock, len: 0.25, wet: 0.6 });
    } };
    SND.EXTRA.tune.ski = (LN, LI) => ({ inst: 'celesta', notes: [[LN.G5, 0], [LN.B5, 0.2], [LN.D6, 0.4], [LN.G6, 0.6], [LN.Gb6, 0.8], [LN.E6, 1.0], [LN.D6, 1.2], [LN.B5, 1.4], [LN.C6, 1.6], [LN.G6, 1.9]],
      chords: [[0, [LN.G3, LN.D4]], [0.6, [LN.G3, LN.B3]], [1.2, [LN.C4, LN.E4]], [1.6, [LN.D4, LN.A3]], [1.9, [LN.G3, LN.D4]]],
      extra: (v) => { for (let i = 0; i < 6; i++) v.bell({ at: 2.1 + i * 0.08, f: [LN.E7, LN.G7][i % 2], vol: 0.02, parts: LI.glock, len: 0.3, wet: 0.5 }); } });
  }

  // ---- the world win: snow falls, nine snowballs roll in and stack into three snowmen; the lodge lights up ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.2, GAP = 0.45, LIT = B0 + 9 * GAP + 0.3, MUG = LIT + 0.5, FAN = MUG + 0.5, END = FAN + 3.2;
    const SZ = [1, 0.76, 0.57];
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'ski', k, x, y, s, rot));
    const flakes = Array.from({ length: 40 }, (_, i) => [((i * 73) % 100) / 100, ((i * 37) % 100) / 100, 0.6 + ((i * 13) % 7) / 10]);
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP + 0.3, () => { SND().hit('thup', 300); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['lit', LIT, () => { SND().ding(0); SND().buzz('medium'); }],
        ['mug', MUG, () => { SND().hit('clink', 420); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), L = window.KIT_ART.LOOK, px = (v) => v;
        // the lodge behind, its windows lighting up warm at the end; its snow mound sits on the snowfield in front
        const lit = t > LIT, ly = H * 0.5, g0 = ly - 14 * s;
        ctx.beginPath(); ctx.moveTo(-4, g0 + 10 * s);
        for (let k = 0; k < 4; k++) { const x0 = (Wd + 8) * (k / 4) - 4, x1 = (Wd + 8) * ((k + 1) / 4) - 4; ctx.quadraticCurveTo((x0 + x1) / 2, g0 + (k % 2 ? 18 : -8) * s, x1, g0 + 10 * s); }
        ctx.lineTo(Wd + 4, H + 4); ctx.lineTo(-4, H + 4); ctx.closePath(); ctx.fillStyle = '#f7fafc'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        if (!spr(lit ? 'lodge-lit' : 'lodge', Wd / 2, ly, 1.25 * s)) {
          const w = 240 * 1.25 * s, h = 180 * 1.25 * s;
          L.rrect(ctx, Wd / 2 - w / 2, ly - h * 0.62, w, h * 0.62, 6, '#a07450', px);
          ctx.beginPath(); ctx.moveTo(Wd / 2 - w / 2 - 12, ly - h * 0.6); ctx.lineTo(Wd / 2, ly - h); ctx.lineTo(Wd / 2 + w / 2 + 12, ly - h * 0.6); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
          for (const x of [-0.28, 0, 0.28]) L.rrect(ctx, Wd / 2 + x * w - 16 * s, ly - h * 0.45, 32 * s, 30 * s, 4, lit ? '#ffd77a' : '#5b6b84', px);
        }
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // three snowmen built from nine rolled snowballs, bottom to top, on a field of snow in front of the lodge
        const gy = H * 0.76, bs = Math.min(1.25, Wd / 300) * s;
        ctx.strokeStyle = '#d6e2ee'; ctx.lineWidth = 3 * s;
        for (const [fx, fy, w] of [[0.16, 0.86, 30], [0.62, 0.9, 40], [0.42, 0.95, 26], [0.86, 0.84, 24]]) { ctx.beginPath(); ctx.moveTo(fx * Wd - w * s, fy * H); ctx.quadraticCurveTo(fx * Wd, fy * H - 7 * s, fx * Wd + w * s, fy * H); ctx.stroke(); }
        ctx.fillStyle = '#d6e2ee';
        for (let col = 0; col < 3; col++) if (t > B0 + col * 3 * GAP + 0.45) { ctx.beginPath(); ctx.ellipse(Wd / 2 + (col - 1) * Wd * 0.3, gy - 2 * s, 30 * bs, 6 * bs, 0, 0, TAU); ctx.fill(); }
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.45; if (p <= 0) continue;
          const col = Math.floor(i / 3), row = i % 3, cx = Wd / 2 + (col - 1) * Wd * 0.3, k = SZ[row] * bs;
          let y = gy; for (let j = 0; j < row; j++) y -= (56 * SZ[j] - (j ? 5 : 6)) * bs;
          const u = ease(p), fromX = col === 1 ? (i % 2 ? -1 : 1) * Wd * 0.7 : (col - 1) * Wd * 0.8, x = cx + fromX * (1 - u), dropY = row ? (1 - u) * -60 * s : 0;
          ctx.save(); ctx.translate(x, y + dropY); ctx.rotate((1 - u) * (fromX > 0 ? -3 : 3));
          if (!spr('snowball-big', 0, 0, k)) { circ(ctx, 0, -27 * k, 28 * k); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
          ctx.restore();
          if (row === 2 && p > 1) { const fx = cx, fy = y - 27 * k; if (!spr('snowman-face', fx, fy, (34 / 34) * k * 1.0)) { circ(ctx, fx - 5 * k, fy - 3 * k, 2.4 * k); circ(ctx, fx + 5 * k, fy - 3 * k, 2.4 * k); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.moveTo(fx, fy + 1); ctx.lineTo(fx + 9 * k, fy + 3 * k); ctx.lineTo(fx, fy + 5 * k); ctx.fillStyle = '#f2a03d'; ctx.fill(); } }
          if (p > 0.6) st.token(x + 30 * k + 10 * s, y - 27 * k, i, 10 * s);
        }
        // the cocoa mug raised for the finale
        if (t > MUG - 0.3) { const u = ease((t - MUG + 0.3) / 0.5); if (!spr('mug', Wd / 2, H * 0.27 - u * 10 * s, 1.4 * s * u)) { L.rrect(ctx, Wd / 2 - 18 * s * u, H * 0.27 - 30 * s * u, 36 * s * u, 30 * s * u, 6, '#e8576b', px); } }
        // soft falling snow over everything
        ctx.save(); ctx.globalAlpha = 0.85;
        for (const [fx, fy, sp0] of flakes) { const x = fx * Wd + Math.sin(t * sp0 + fx * 9) * 12, y = ((fy * H + t * 40 * sp0) % (H + 20)) - 10; if (!spr('flake', x, y, 0.7 * sp0 * s)) { circ(ctx, x, y, 2.5 * s); ctx.fillStyle = '#ffffff'; ctx.fill(); } }
        ctx.restore();
      },
    };
  }

  W.ski = {
    id: 'ski', order: 14, name: 'Snowy Ski Lodge', mapName: 'Ski Lodge', tag: 'ice, snow and a ski lift', caddie: 'snowball', sign: 'ski', header: 'img/ski/ski-header.svg',
    wall: { color: '#9cc3de', deep: '#86b0cd', img: 'img/ski/ski-wall.svg' },
    hello: 'Welcome to the ski lodge! Pudding will hold the flag for you.',
    ace: 'A hole in one! Snow-tastic!', finish: 'Finish the ski lodge', sinkVoice: 'bell', rail: 'wood',
    cheers: ['Hooray!', 'Snow-tastic!', 'Into the cup!', 'Lovely putt!', 'Cool as ice!'],
    dropLines: ['Splash! It floated back to you.', 'Into the icy stream! Here it is again, no extra stroke.', 'Brr! Wait for the ski lift next time.'],
    confetti: ['dot', 'star', 'dot', 'dot'],
    sounds: { pine: 'thup', snowball: 'squish', snowbank: 'squish', sled: 'knock' }, drop: 'splash', boardSound: 'thup', amb: 'ski',
    win,
    holes: [
      { name: 'First Tracks', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Fresh snow! Putt between the pine trees.',
        course: rect(76, 60, 284, 574),
        bumpers: [pine(128, 340), pine(234, 250), ball(176, 190)],
        decor: { props: [{ k: 'skis', x: 40, y: 400, s: 0.8 }] } },

      { name: 'Ice Rink', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'Ice! The ball slides a long way. Putt gently!',
        course: rect(70, 60, 290, 574),
        slow: [ice(80, 200, 200, 230)],
        bumpers: [ball(110, 160), ball(250, 160)],
        decor: { props: [{ k: 'cocoa', x: 322, y: 300, s: 0.9 }] } },

      { name: 'Snowbanks', par: 3, tee: [100, 536], cup: [260, 104],
        tip: 'Soft snowbanks soak up the bounce. Zig and zag!',
        course: rect(64, 60, 296, 574),
        movers: [bank(140, 420, 84), bank(220, 270, 84)],
        bumpers: [pine(260, 470), pine(100, 190)],
        decor: { props: [{ k: 'snowman', x: 330, y: 330, s: 0.9 }] } },

      { name: 'Ski Lift', par: 4, tee: [180, 536], cup: [180, 96],
        tip: 'Ride the lift over the icy stream, or fly it off the ski jump!',
        course: rect(64, 52, 296, 578),
        drops: [stream(64, 236, 296, 364)],
        movers: [chair(180, 356, 180, 244, { period: 8 })],
        ramps: [ramp(180, 440, -PI / 2, { fill: '#dfeef8', hi: '#ffffff' })],
        bumpers: [pine(112, 460), pine(248, 460), ball(124, 160)],
        decor: { cables: [[180, 224, 180, 376]] } },

      { name: 'Snowball Field', par: 2, tee: [100, 540], cup: [262, 98],
        tip: 'A field of snowballs! Find a way through.',
        course: rect(60, 52, 300, 578),
        bumpers: [ball(150, 450), ball(240, 430), ball(110, 340), ball(196, 320), ball(270, 250), ball(150, 210), ball(220, 170), pine(90, 240), pine(280, 380)],
        decor: { props: [{ k: 'skis', x: 330, y: 480, s: 0.8, rot: 0.2 }] } },

      { name: 'Sled Run', par: 2, tee: [180, 540], cup: [180, 96],
        tip: 'The sleds slide across. Wait for a gap, then go!',
        course: rect(66, 52, 294, 578),
        movers: [sled(100, 260, 430, { period: 4.4 }), sled(260, 100, 320, { period: 4.0, phase: 0.3 }), sled(100, 260, 210, { period: 3.6, phase: 0.6 })],
        bumpers: [pine(250, 500), ball(130, 140), ball(232, 140)],
        decor: { props: [{ k: 'cocoa', x: 34, y: 330, s: 0.9 }] } },

      { name: 'Slippery Slope', par: 3, tee: [100, 540], cup: [250, 110],
        tip: 'Ice in the middle, a snowbank to stop you. Aim for the bank!',
        course: rect(62, 60, 298, 578),
        slow: [ice(72, 250, 216, 200)],
        movers: [bank(250, 190, 90), bank(150, 380, 120)],
        bumpers: [pine(250, 470), pine(110, 180), pine(212, 128), ball(270, 300)],
        decor: { props: [{ k: 'snowman', x: 30, y: 420, s: 0.9 }] } },

      { name: 'Over the Stream', par: 4, tee: [100, 540], cup: [262, 164],
        tip: 'Ride the lift across, or roll over the frozen log if you are brave!',
        course: rect(60, 52, 300, 578),
        drops: [stream(150, 52, 210, 578)],
        movers: [chair(114, 300, 246, 300, { period: 8 })],
        bridges: [{ x: 146, y: 150, w: 68, h: 28, log: true }],
        boosts: [turn(100, 164, 0, 20)],
        bumpers: [ball(74, 430), ball(258, 240), pine(262, 420)],
        decor: { cables: [[138, 300, 222, 300]] } },

      { name: 'Mountain Top', par: 4, tee: [180, 542], cup: [180, 90],
        tip: 'The whole mountain! Ice, the lift, then the sled.',
        course: rect(58, 50, 302, 580),
        slow: [ice(68, 400, 224, 100)],
        drops: [stream(58, 300, 302, 380)],
        movers: [chair(250, 372, 250, 308, { period: 7 }), sled(100, 260, 200, { period: 4.2 })],
        ramps: [ramp(180, 430, -PI / 2, { fill: '#dfeef8', hi: '#ffffff' })],
        bumpers: [pine(100, 260), ball(260, 140), pine(110, 120)],
        decor: { cables: [[250, 290, 250, 390]], props: [{ k: 'skis', x: 332, y: 500, s: 0.75 }] } },
    ],
  };
})();
