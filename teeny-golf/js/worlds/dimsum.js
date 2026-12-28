// Dim Sum Kitchen (world 11): Leelee's kitchen. Nine holes on a bamboo-mat worktop: steam vents that puff the ball
// away now and then, chopsticks that sweep round, a red tea cart that carries the ball across the gap between two
// counters, steamer baskets, har gow and custard buns, and the cup in an open steamer basket.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad, turn } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  // a steam vent: every few seconds it puffs, pushing a rolling ball away from it
  const vent = (x, y, o = {}) => ({ x, y, r: o.r || 48, radial: true, f: o.f || 1100, period: o.period || 3.2, on: o.on || 0.32, phase: o.phase || 0, kind: 'vent' });
  // chopsticks sweeping round a pivot (a clock hand), thick end at the pivot
  const sticks = (x, y, len, speed, a0 = 0) => ({ type: 'hand', kind: 'chopsticks', x, y, len, w: 5, speed, a0 });
  // the tea cart: rides its track across the gap between counters, the ball riding in its tray
  const cart = (ax, ay, bx, by, o = {}) => ({ type: 'platform', kind: 'cart', catch: true, w: o.w || 56, h: o.h || 56, ax, ay, bx, by,
    period: o.period || 8, hold: o.hold != null ? o.hold : 0.26, phase: o.phase || 0 });
  const steamer = (x, y) => ({ x, y, r: 21, kind: 'steamer', feel: 'firm' });
  const dumpling = (x, y) => ({ x, y, r: 14, kind: 'dumpling' });
  const bun = (x, y) => ({ x, y, r: 14, kind: 'bun', feel: 'bouncy' });
  const gap = (x0, y0, x1, y1) => rect(x0, y0, x1, y1);

  // ---- the look (stand-ins until Mr. Picky 3's pieces land in img/dimsum/) ----
  const weave = (ctx, r, px) => { ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = px(1.4); for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, (r * k) / 3, 0, TAU); ctx.stroke(); } };
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) { L.disc(ctx, x, y, C + 13, '#e2c08a', px); ctx.save(); ctx.translate(x, y); weave(ctx, C + 13, px); ctx.restore(); circ(ctx, x, y, C + 4); ctx.fillStyle = '#f3e1b6'; ctx.fill(); } },
    bumpers: {
      steamer: { k: 'steamer', d: 50, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#e2c08a', px); weave(ctx, r, px); circ(ctx, 0, 0, r * 0.22); ctx.fillStyle = '#c99560'; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke(); } },
      dumpling: { k: 'dumpling', d: 32, draw(ctx, c, r, T, px, st, L) {
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.92, 0, 0, TAU); ctx.fillStyle = '#f7f0e4'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.lineWidth = px(1.3); for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(a * r, -r * 0.8); ctx.quadraticCurveTo(a * r * 1.4, 0, a * r, r * 0.3); ctx.stroke(); }
        circ(ctx, 0, r * 0.2, r * 0.32); ctx.fillStyle = 'rgba(240,160,130,.45)'; ctx.fill(); } },
      bun: { k: 'bun', d: 32, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#fbf3e3', px); circ(ctx, 0, 0, r * 0.2); ctx.fillStyle = '#e8694f'; ctx.fill(); } },
    },
    movers: {
      chopsticks: { k: 'chopsticks', d: 110, draw(ctx, m, p, T, px) {
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, s * 3.2); ctx.lineTo(m.len, s * 1.6); ctx.lineWidth = px(2) + 4.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4.4; ctx.strokeStyle = '#c98a4f'; ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(10, 0); ctx.lineWidth = 9; ctx.strokeStyle = '#e8694f'; ctx.stroke();
        circ(ctx, 0, 0, 6); ctx.fillStyle = '#efc15a'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); } },
    },
    platforms: {
      cart: { k: 'cart', d: 84, dh: 52, vert: 'auto', draw(ctx, m, p, T, px, L) {
        const w = m.w, h = m.h; L.rrect(ctx, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 10, '#d9584a', px); L.rrect(ctx, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7, '#f3e1b6', px);
        for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circ(ctx, x * (w / 2 + 1), y * (h / 2 + 1), 3.4); ctx.fillStyle = '#efc15a'; ctx.fill(); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke(); } } },
    },
    // steam vents (a grate in the worktop) and the cart's track
    static(ctx, h, px, T, L) {
      for (const tr of (h.decor && h.decor.cartTracks) || []) {
        const [ax, ay, bx, by] = tr, a = Math.atan2(by - ay, bx - ax), len = Math.hypot(bx - ax, by - ay);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
        if (L.has(T, 'track')) { const P0 = L.SP[T.id].track; for (let x = 0; x < len; x += 96) ctx.drawImage(P0.im, 0, 0, Math.min(96, len - x), 20, x, -10, Math.min(96, len - x), 20); }
        else { for (const s of [-12, 12]) { ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(len, s); ctx.lineWidth = px(2) + 4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#b8bfca'; ctx.stroke(); } }
        ctx.restore();
      }
      for (const f of h.puffs) if (!L.sp(ctx, T, 'vent', f.x, f.y, 0.9)) {
        circ(ctx, f.x, f.y, 19); ctx.fillStyle = '#9aa3ad'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.strokeStyle = '#6d7680'; ctx.lineWidth = px(2.2); for (const y of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(f.x - 12 + Math.abs(y) * 0.5, f.y + y); ctx.lineTo(f.x + 12 - Math.abs(y) * 0.5, f.y + y); ctx.stroke(); }
      }
    },
    // the puff of steam while a vent blows (soft cream, never a glow)
    over(ctx, S, px, reduced, T, L) {
      const t = S.t, PH = L.phys();
      for (const f of S.h.puffs) {
        const p = ((((t / f.period + (f.phase || 0)) % 1) + 1) % 1), on = PH.puffOn(f, t);
        if (!on && p < 0.92) continue;
        const k = on ? p / (f.on || 0.32) : 0, a = on ? Math.sin(Math.min(1, k) * PI) : (p - 0.92) / 0.08 * 0.3, R = f.r * (0.55 + 0.45 * (on ? k : 0));
        ctx.save(); ctx.globalAlpha = 0.6 * a;
        if (!L.sp(ctx, T, 'vent-puff', f.x, f.y, (R * 2) / 72)) { ctx.beginPath(); ctx.ellipse(f.x, f.y, R, R * 0.86, 0, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); }
        ctx.restore();
      }
    },
  };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('dimsum', {
    flag: '#e8694f', floor: '#ead79e', floor2: '#f2e4b6', plank: '#d6bd7c', rail: '#8fb36a', railHi: '#aacb82', railLo: '#6f9450', bolt: '#e8f2cf',
    block: '#8fb36a', blockTop: '#aacb82', slope: '#e3cf98', chevron: '#c9ad6a', slow: '#e9dcae', brass: '#efc15a', brassIn: '#fff1c9', gap: true,
    confetti: ['#e8694f', '#efc15a', '#8fb36a', '#fffaf3', '#f3e1b6'], floorStyle: 'boards',
  }, look);

  // ---- sounds: a soft steam hiss and a teacup clink; a little pentatonic tune for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.dimsum = { k: 1.0, play(v, LN, LI) {
      v.noise({ filter: 'highpass', f: 3000, to: 2200, glide: 0.8, dur: 0.9, vol: 0.012, attack: 0.25 });
      [0, 0.14].forEach((t, i) => v.bell({ at: 1.0 + t, f: i ? LN.A6 : LN.E7, vol: 0.016, parts: LI.glock, len: 0.4, wet: 0.5 }));
    } };
    SND.EXTRA.tune.dimsum = (LN, LI) => ({ inst: 'glock', notes: [[LN.E5, 0], [LN.G5, 0.18], [LN.A5, 0.36], [LN.C6, 0.54], [LN.A5, 0.72], [LN.G5, 0.9], [LN.E5, 1.08], [LN.G5, 1.26], [LN.D5, 1.44], [LN.E5, 1.62], [LN.A5, 1.9]],
      chords: [[0, [LN.A3, LN.E4]], [0.72, [LN.C4, LN.G4]], [1.44, [LN.D4, LN.A4]], [1.9, [LN.A3, LN.E4]]],
      extra: (v) => [0, 0.14].forEach((t, i) => v.bell({ at: 2.2 + t, f: i ? LN.A6 : LN.E7, vol: 0.035, parts: LI.glock, len: 0.5, wet: 0.4 })) });
  }

  // ---- the world win: three steamer stacks; the lids pop off one by one, nine dim sum, then a toast ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.0, GAP = 0.42, CL = B0 + 9 * GAP + 0.25, FAN = CL + 0.6, END = FAN + 3.2;
    const FOOD = ['dumpling', 'bun', 'dumpling', 'bun', 'dumpling', 'bun', 'dumpling', 'bun', 'dumpling'];
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'dimsum', k, x, y, s, rot));
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['l' + i, B0 + i * GAP, () => { SND().hit('paper', 260); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['clink', CL, () => { SND().hit('clink', 420); SND().ding(0.12); SND().buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), L = window.KIT_ART.LOOK, px = (v) => v;
        const bw = Math.min(104 * s, Wd * 0.28), bh = bw * 0.46, base = H * 0.8;
        // the table: a cream cloth with a red border, the stacks standing on its top, its front hanging to the floor
        const tt = base - 22 * s, tf = base + 24 * s;
        ctx.fillStyle = '#f6ead2'; ctx.fillRect(0, tt, Wd, tf - tt);
        ctx.fillStyle = '#ead6b0'; ctx.fillRect(0, tf, Wd, H - tf);
        ctx.fillStyle = '#d9574a'; ctx.fillRect(0, tf + 34 * s, Wd, 10 * s);
        ctx.lineWidth = 2.5; ctx.strokeStyle = OUT;
        for (const y of [tt, tf]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Wd, y); ctx.stroke(); }
        ctx.lineWidth = 2; for (const y of [tf + 34 * s, tf + 44 * s]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Wd, y); ctx.stroke(); }
        // two red lanterns hanging at the top corners
        for (const fx of [0.11, 0.89]) { const lx = Wd * fx, ly = H * 0.1; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly + 2); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); spr('lantern', lx, ly, 1.25 * s); }
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // three stacks of three baskets; the order goes bottom to top, left stack first
        for (let i = 8; i >= 0; i--) {
          const col = Math.floor(i / 3), row = i % 3, x = Wd / 2 + (col - 1) * bw * 1.12, y = base - row * bh * 1.02;
          const p = (t - (B0 + i * GAP)) / 0.5, open = p > 0;
          if (!spr(open ? 'basket-open' : 'basket', x, y, bw / 120)) {
            L.rrect(ctx, x - bw / 2, y - bh, bw, bh, 8, '#e2c08a', px);
            ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = 1.6; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - bw / 2 + 4, y - (bh * k) / 3); ctx.lineTo(x + bw / 2 - 4, y - (bh * k) / 3); ctx.stroke(); }
          }
          // the lid sits on top of the top basket of each stack until that basket's turn, then flies up and off
          if (row === 2 || open) {
            const lp = Math.max(0, p), ly = y - bh - lp * lp * H * 0.9, lr = lp * 1.4 * (col - 1 || 0.6);
            if (row === 2 && !open) { if (!spr('lid', x, y - bh + 2, bw / 124)) { ctx.beginPath(); ctx.ellipse(x, y - bh, bw / 2 + 2, bh * 0.32, 0, PI, TAU); ctx.closePath(); ctx.fillStyle = '#d6b072'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); } }
            else if (open && p < 1.6 && row === 2) { ctx.save(); ctx.translate(x, ly); ctx.rotate(lr); if (!spr('lid', 0, 2, bw / 124)) { ctx.beginPath(); ctx.ellipse(0, 0, bw / 2 + 2, bh * 0.32, 0, PI, TAU); ctx.closePath(); ctx.fillStyle = '#d6b072'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); } ctx.restore(); }
          }
        }
        // the dim sum hop up out of their baskets, each with its score
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.5; if (p <= 0) continue;
          const col = Math.floor(i / 3), row = i % 3, x = Wd / 2 + (col - 1) * bw * 1.12, y = base - row * bh * 1.02;
          const hop = Math.sin(Math.min(1, p) * PI) * bh * 0.5, fy = y - bh - 8 * s - hop, r = 14 * s * Math.min(1.25, bw / 90);
          const full = K() && K().LOOK.has(K().THEMES.dimsum, 'basket-open');   // the artist's open basket has its dim sum inside
          if (!full) { ctx.save(); ctx.translate(x - bw * 0.22, fy);
            const LB = window.KIT_ART.THEMES.dimsum.look.bumpers[FOOD[i]];
            if (!spr(FOOD[i], 0, 0, (r * 2) / LB.d)) LB.draw(ctx, {}, r, null, px, {}, L);
            ctx.restore(); }
          if (p > 0.5) st.token(full ? x + bw * 0.36 : x + bw * 0.2, full ? y - bh * 0.5 : fy, i, 11 * s);
          if (p < 2.4) { ctx.save(); ctx.globalAlpha = 0.7 * (1 - p / 2.4); if (!spr('steam', x, y - bh - 26 * s - p * 16 * s, 0.7 * s)) { ctx.beginPath(); ctx.ellipse(x, y - bh - 34 * s - p * 16 * s, 8 * s, 12 * s, 0, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); } ctx.restore(); }
        }
        // the toast: two teacups meet in the middle with a clink
        if (t > CL - 0.5) {
          const u = ease((t - CL + 0.5) / 0.5), y = H * 0.42;
          [-1, 1].forEach((sd) => { const x = Wd / 2 + sd * (90 * s * (1 - u) + 30 * s); ctx.save(); ctx.translate(x, y); ctx.rotate(sd * -0.2 * u);
            if (!spr('tea-cup', 0, 26 * s, 2 * s)) { ctx.beginPath(); ctx.roundRect(-16 * s, -12 * s, 32 * s, 24 * s, [4, 4, 12 * s, 12 * s]); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.roundRect(-12 * s, -6 * s, 24 * s, 5 * s, 2); ctx.fillStyle = '#8fb36a'; ctx.fill(); }
            ctx.restore(); });
        }
      },
    };
  }

  W.dimsum = {
    id: 'dimsum', order: 11, name: 'Dim Sum Kitchen', mapName: 'Dim Sum Kitchen', tag: 'steamers and tea carts', caddie: 'leelee', sign: 'dimsum', header: 'img/dimsum/dimsum-header.svg',
    hello: 'Welcome to the dim sum kitchen! Leelee will hold the flag for you.',
    ace: 'A hole in one! Delicious!', finish: 'Finish the kitchen', sinkVoice: 'clink', rail: 'wood',
    cheers: ['Hooray!', 'Yum, what a putt!', 'Into the steamer!', 'Lovely putt!', 'So tasty!'],
    dropLines: ['Oops, off the counter! Here it is again.', 'Down it went! Wait for the tea cart next time.', 'Whoops! Back to you, no extra stroke.'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { steamer: 'knock', dumpling: 'squish', bun: 'boing', chopsticks: 'knock' }, drop: 'whoosh', boardSound: 'thup', amb: 'dimsum',
    win,
    holes: [
      { name: 'Bamboo Mat', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Welcome to the kitchen! Putt between the steamer baskets.',
        course: rect(76, 60, 284, 574),
        bumpers: [steamer(130, 330), steamer(232, 250), dumpling(180, 190)],
        decor: { props: [{ k: 'teapot', x: 38, y: 420, s: 0.8 }] } },

      { name: 'Steam Vent', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The vent puffs steam now and then. Putt while it rests!',
        course: rect(70, 60, 290, 574),
        puffs: [vent(180, 320, { period: 3 })],
        bumpers: [bun(110, 190), bun(250, 190)],
        decor: { props: [{ k: 'sauce', x: 324, y: 300, s: 0.9 }] } },

      { name: 'Chopsticks', par: 2, tee: [180, 534], cup: [180, 104],
        tip: 'The chopsticks sweep round. Slip past behind them!',
        course: rect(66, 60, 294, 574),
        movers: [sticks(180, 330, 100, 1.1)],
        bumpers: [dumpling(108, 190), dumpling(252, 190)],
        decor: { props: [{ k: 'lantern', x: 36, y: 240, s: 0.9 }] } },

      { name: 'Tea Cart', par: 3, tee: [236, 536], cup: [236, 96],
        tip: 'Ride the tea cart over the gap, or roll along the chopsticks!',
        course: rect(64, 52, 296, 578),
        drops: [gap(64, 236, 296, 364)],
        movers: [cart(160, 352, 160, 248, { period: 8 })],
        bridges: [{ x: 221, y: 230, w: 30, h: 140, sticks: true }],
        bumpers: [steamer(104, 460), steamer(272, 440), bun(110, 160)],
        decor: { cartTracks: [[160, 236, 160, 364]] } },

      { name: 'Steamer Stack', par: 3, tee: [100, 540], cup: [262, 98],
        tip: 'A crowd of steamers! Find a way through.',
        course: rect(60, 52, 300, 578),
        bumpers: [steamer(150, 440), steamer(250, 420), steamer(110, 320), steamer(200, 300), steamer(270, 230), steamer(150, 190), dumpling(195, 135), bun(90, 220)],
        decor: { props: [{ k: 'teapot', x: 330, y: 470, s: 0.8, flip: true }] } },

      { name: 'Vent Row', par: 2, tee: [180, 540], cup: [180, 96],
        tip: 'Three vents, taking turns. Watch the rhythm, then go.',
        course: rect(66, 52, 294, 578),
        puffs: [vent(120, 420, { period: 3, phase: 0 }), vent(240, 320, { period: 3, phase: 0.33 }), vent(140, 210, { period: 3, phase: 0.66 })],
        bumpers: [dumpling(250, 470), bun(240, 180)],
        decor: { props: [{ k: 'sauce', x: 34, y: 330, s: 0.9 }] } },

      { name: 'Two Pairs', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'Two pairs of chopsticks, turning opposite ways.',
        course: rect(62, 52, 298, 578),
        movers: [sticks(130, 400, 76, 1.2), sticks(230, 230, 76, -1.0, PI)],
        bumpers: [steamer(250, 450), steamer(110, 180)],
        decor: { props: [{ k: 'lantern', x: 326, y: 300, s: 0.9 }] } },

      { name: 'Counter Hop', par: 4, tee: [100, 540], cup: [262, 165],
        tip: 'Ride the cart between the counters, or roll over the chopsticks!',
        course: rect(60, 52, 300, 578),
        drops: [gap(150, 52, 210, 578)],
        movers: [{ ...cart(116, 300, 244, 300, { period: 8, w: 56, h: 56 }) }],
        bridges: [{ x: 140, y: 150, w: 80, h: 30, sticks: true }],
        boosts: [turn(104, 165, 0, 20, { mix: 0.3 })],
        bumpers: [dumpling(100, 420), bun(258, 220), steamer(262, 420)],
        decor: { cartTracks: [[150, 300, 210, 300]] } },

      { name: 'Dim Sum Feast', par: 4, tee: [180, 542], cup: [180, 90],
        tip: 'The whole kitchen! Vent, tea cart, then the chopsticks.',
        course: rect(58, 50, 302, 580),
        puffs: [vent(130, 450, { period: 3.2 })],
        drops: [gap(58, 300, 302, 380)],
        movers: [cart(250, 368, 250, 312, { period: 7 }), sticks(180, 200, 84, 1.1)],
        bridges: [{ x: 108, y: 290, w: 30, h: 100, sticks: true }],
        boosts: [pad(123, 440, -PI / 2, 200, { s: 44 })],
        bumpers: [steamer(100, 250), bun(260, 150), dumpling(100, 130)],
        decor: { cartTracks: [[250, 300, 250, 380]], props: [{ k: 'teapot', x: 330, y: 500, s: 0.75, flip: true }] } },
    ],
  };
})();
