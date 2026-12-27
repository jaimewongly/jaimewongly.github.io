// Plushie Toy Shop (world 12): Tumble's toy shop. Nine holes on a soft felt play-mat: bouncy plushies from Stuffy Sort,
// jack-in-the-boxes that pop up and down (roll over them while they're shut), little wind-up ducklings toddling to
// and fro, toy-block and plank walls, a ball pit that slows the ball, and the cup in a stacking-ring toy.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad, turn } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  const PL = ['a', 'b', 'c'];
  let pn = 0;
  // a plushie: very bouncy, three looks taking turns
  const plush = (x, y, v) => ({ x, y, r: 16, kind: 'plush', feel: 'bouncy', v: v || PL[(pn++) % 3] });
  // a spring let go: 0 shut, 1 at rest, shooting a little past 1 and wobbling as it settles
  const boing = (tau, damp, freq) => (tau <= 0 ? 0 : 1 - Math.exp(-damp * tau) * Math.cos(freq * tau));
  // a jack-in-the-box: up (a bouncy bumper) for the first `up` share of its period, then shut and flat
  const jack = (x, y, period = 3.6, phase = 0, up = 0.5) => ({ x, y, r: 20, kind: 'jack', feel: 'bouncy', period, phase, up });
  // a wind-up duckling toddling across the lane between ax and bx
  const windup = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'windup', ax, ay: y, bx, by: y, ang: 0, r: 13, len: 10, period: o.period || 6, hold: 0.12, phase: o.phase || 0, e: 0.5 });
  // toy blocks and long planks: solid, drawn with the artist's pieces in the live layer
  const block = (x, y) => ({ x, y, w: 36, h: 36, k: 'toy-block' });
  const plank = (x, y, w, upright) => (upright ? { x, y, w: 26, h: w, k: 'toy-plank', up: true } : { x, y, w, h: 26, k: 'toy-plank' });
  const pit = (x, y, w, h) => ({ x, y, w, h, fric: 3.0, drag: 2.6 });

  // ---- the look (stand-ins until the pieces load) ----
  const COL = { a: '#f2a3a0', b: '#9bd583', c: '#f6c26b' };
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  function plushStand(ctx, r, v, px, L) {   // a round plush face with two ears
    ctx.fillStyle = COL[v] || COL.a; ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
    for (const s of [-1, 1]) { circ(ctx, s * r * 0.62, -r * 0.7, r * 0.36); ctx.fill(); ctx.stroke(); }
    L.disc(ctx, 0, 0, r, COL[v] || COL.a, px);
    ctx.fillStyle = OUT; for (const s of [-1, 1]) { circ(ctx, s * r * 0.34, -r * 0.08, r * 0.1); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, r * 0.18, r * 0.2, 0.2, PI - 0.2); ctx.lineWidth = px(1.6); ctx.stroke();
  }
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) {
      ['#e8694f', '#f6c26b', '#9bd583', '#6fb1e6'].forEach((c, i) => { circ(ctx, x, y, C + 15 - i * 3); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke(); });
    } },
    slow: 'ball-pit',
    bumpers: {
      plush: { k: (c) => 'plush-' + (c.v || 'a'), d: 24, draw(ctx, c, r, T, px, st, L) { plushStand(ctx, r, c.v, px, L); } },
      jack: { k: (c, st) => (st.down ? 'jack' : 'jack-up'), d: 40,
        // popped up: the head springs out of the open box (a boing with a little overshoot and wobble), and boings again when the ball bonks it
        art(ctx, c, t, T, st, sp, has) {
          if (st.down || !has(T, 'jack-open') || !has(T, 'jack-up-head')) return false;
          const k = (c.r * 2) / 40, tau = ((((t / c.period + (c.phase || 0)) % 1) + 1) % 1) * c.period;   // seconds since it popped
          const g = boing(tau, 9, 17) + 0.16 * st.hit, rot = 0.3 * Math.exp(-5 * tau) * Math.sin(15 * tau) + 0.14 * st.hit * Math.sin(st.hit * 9);
          sp(ctx, T, 'jack-open', c.x, c.y, k);
          sp(ctx, T, 'jack-up-head', c.x, c.y + (0.4 + 5 * (1 - Math.min(1, g))) * k, (44 / 172) * k * (0.45 + 0.55 * g), rot);
          return true;
        },
        draw(ctx, c, r, T, px, st, L) {
        L.rrect(ctx, -r, -r, r * 2, r * 2, 6, st.down ? '#e8694f' : '#6fb1e6', px);
        if (!st.down) { circ(ctx, 0, 0, r * 0.7); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = OUT; for (const s of [-1, 1]) { circ(ctx, s * r * 0.25, -r * 0.1, r * 0.08); ctx.fill(); } }
        else { ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(r * 0.6, 0); ctx.moveTo(0, -r * 0.6); ctx.lineTo(0, r * 0.6); ctx.strokeStyle = '#f6c26b'; ctx.lineWidth = px(3); ctx.stroke(); }
      } },
    },
    movers: {
      windup: { k: 'windup', d: 36, step: true, stepLen: 6, flip: true, draw(ctx, m, len, T, px, st, L) {
        ctx.beginPath(); ctx.ellipse(0, 0, len / 2, m.r, 0, 0, TAU); ctx.fillStyle = '#f6d36b'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(len / 2 - 2, -3); ctx.lineTo(len / 2 + 6, 0); ctx.lineTo(len / 2 - 2, 3); ctx.closePath(); ctx.fillStyle = '#f2903d'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(-len / 2 - 7, 0); ctx.moveTo(-len / 2 - 7, -5); ctx.lineTo(-len / 2 - 7, 5); ctx.lineWidth = px(2.4); ctx.stroke();
      } },
    },
    // toy blocks and planks stretched over their solid blocks
    live(ctx, S, px, reduced, T, L) {
      for (const q of S.h.sugar || []) {
        if (q.k === 'toy-block') { if (!L.sp(ctx, T, 'block', q.x, q.y, (q.w + 4) / 40)) { L.rrect(ctx, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 6, '#6fb1e6', px); } }
        else if (q.k === 'toy-plank') {
          const P0 = L.SP[T.id] && L.SP[T.id].plank;
          if (P0) { if (q.up) L.sp(ctx, T, 'plank', q.x, q.y, (q.h + 4) / P0.w, PI / 2, (q.w + 4) / P0.h); else L.sp(ctx, T, 'plank', q.x, q.y, (q.w + 4) / P0.w, 0, (q.h + 4) / P0.h); }
          else L.rrect(ctx, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 6, '#f6c26b', px);
        }
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('toys', {
    flag: '#6fb1e6', floor: '#f3e4cc', floor2: '#f8eddb', plank: '#e3cfae', rail: '#e8694f', railHi: '#f2908a', railLo: '#c4524a', bolt: '#fff1d6',
    block: '#d6b98c', blockTop: '#e6cda4', slope: '#efdcbc', chevron: '#d8b98a', slow: '#cfe3f2', brass: '#f6c26b', brassIn: '#fff1c9',
    confetti: ['#e8694f', '#f6c26b', '#6fb1e6', '#9bd583', '#fffaf3'], floorStyle: 'cloth',
  }, look);

  // ---- sounds: a wind-up toy clicks and a music box plays a few notes; a jolly toy-box tune for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.toys = { k: 1.0, play(v, LN, LI) {
      for (let i = 0; i < 6; i++) v.noise({ at: i * 0.08, filter: 'bandpass', f: 3400, dur: 0.02, vol: 0.01, q: 3 });
      [[LN.G6, 0.7], [LN.E6, 0.9], [LN.C6, 1.1]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.016, parts: LI.musicBox, len: 0.6, wet: 0.5 }));
    } };
    SND.EXTRA.tune.toys = (LN, LI) => ({ inst: 'musicBox', notes: [[LN.C5, 0], [LN.C5, 0.15], [LN.G5, 0.3], [LN.G5, 0.45], [LN.A5, 0.6], [LN.A5, 0.75], [LN.G5, 0.9], [LN.F5, 1.2], [LN.E5, 1.35], [LN.D5, 1.5], [LN.G5, 1.65], [LN.C6, 1.9]],
      chords: [[0, [LN.C4, LN.G4]], [0.6, [LN.F3, LN.C4]], [1.2, [LN.G3, LN.D4]], [1.9, [LN.C4, LN.E4]]],
      extra: (v) => { for (let i = 0; i < 5; i++) v.tone({ at: 2.2 + i * 0.07, f: 600 + i * 120, dur: 0.05, vol: 0.02, type: 'triangle', lp: 3000 }); } });
  }

  // ---- the world win: nine plushies hop onto two shelves, each with its score and a bow; then the big jack pops up ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.1, GAP = 0.4, JACK = B0 + 9 * GAP + 0.35, FAN = JACK + 0.5, END = FAN + 3.4;
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'toys', k, x, y, s, rot));
    const stars = Array.from({ length: 22 }, (_, i) => ({ x: (i * 0.618) % 1, d: (i % 7) * 0.18, sp: 0.7 + ((i * 5) % 7) * 0.08, r: (i % 4) * 0.7 }));
    return {
      END, FAN,
      cues: [
        ['shelf', 0.5, () => { SND().hit('knock', 260); }],
        ...Array.from({ length: 9 }, (_, i) => ['p' + i, B0 + i * GAP, () => { SND().hit('boing', 260); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['jack', JACK, () => { SND().hit('boing', 600); SND().ding(0.1); SND().buzz('heavy'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), L = K().LOOK, px = (v) => v;
        // the shop floor: honey planks under a cream skirting board, so the jack-in-the-box stands on something
        const fl = H * 0.76;
        ctx.fillStyle = '#d9a46a'; ctx.fillRect(0, fl, Wd, H - fl);
        ctx.strokeStyle = '#c08a52'; ctx.lineWidth = 2;
        for (let r = 0, y = fl + 22 * s; y < H; r++, y += 26 * s) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Wd, y); ctx.stroke();
          for (let x = (r % 2 ? 40 : 100) * s; x < Wd; x += 140 * s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26 * s); ctx.stroke(); }
        }
        ctx.fillStyle = '#fbeed6'; ctx.fillRect(0, fl, Wd, 12 * s);
        ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; for (const y of [fl, fl + 12 * s]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Wd, y); ctx.stroke(); }
        // a brass wind-up key in each plushie's head, standing straight up out of the top with its bow level (Jaime, 2026-12-27)
        const windKey = (x, y, k, a) => {
          ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.fillStyle = '#efc15a';
          ctx.beginPath(); ctx.roundRect(0, -2.2 * k, 21 * k, 4.4 * k, 2 * k); ctx.fill(); ctx.stroke();
          for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(26 * k, sd * 5.6 * k, 4.4 * k, 5.8 * k, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
          ctx.beginPath(); ctx.arc(23 * k, 0, 3 * k, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.roundRect(14 * k, -3.6 * k, 4 * k, 7.2 * k, 1.5 * k); ctx.fill(); ctx.stroke();
          ctx.restore();
        };
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // two shelves slide in from the sides
        const sw = Math.min(Wd * 0.94, 330 * s), rows = [{ y: H * 0.36, n: 5, i0: 0, from: -1 }, { y: H * 0.6, n: 4, i0: 5, from: 1 }];
        for (const rw of rows) {
          const off = (1 - ease((t - 0.3) / 0.6)) * Wd * rw.from, cx = Wd / 2 + off;
          if (!spr('shelf', cx, rw.y + 22 * (sw / 300), sw / 300)) L.rrect(ctx, cx - sw / 2, rw.y, sw, 12 * s, 4, '#c98a4f', px);
          for (let j = 0; j < rw.n; j++) {
            const i = rw.i0 + j, x = cx + (j - (rw.n - 1) / 2) * (sw / 5.4), p = (t - (B0 + i * GAP)) / 0.45;
            if (p <= 0) continue;
            const v = PL[i % 3], hop = p < 1 ? Math.sin(p * PI) * 60 * s : 0, y = rw.y - hop + (1 - ease(Math.min(1, p * 1.6))) * 0;
            const ps = Math.min(1.25, sw / 290) * s;
            if (p > 0.8) windKey(x, y - 44 * ps, ps, -PI / 2);   // the head top is 50 art units above the feet; the shaft's base hides behind it
            ctx.save(); if (p < 1) ctx.globalAlpha = Math.min(1, p * 3);
            if (!spr('plush-big-' + v, x, y, ps)) { ctx.translate(x, y - 26 * ps); plushStand(ctx, 22 * ps, v, px, L); }
            ctx.restore();
            if (p > 0.8) st.token(x, y + 26 * s, i, 11 * s, Math.min(1, (p - 0.8) * 3));
          }
        }
        // the big jack-in-the-box: the shut box hops in, then the lid flips back and the head SPRINGS out on its coil,
        // shooting a little too high and wobbling as it settles
        if (t > JACK - 0.3) {
          const u = ease((t - JACK + 0.3) / 0.25), js = 0.9 * s, jy = H * 0.8, tau = t - JACK;   // above the friends
          const up = boing(tau, 5.5, 13), tilt = tau > 0 ? 0.24 * Math.exp(-3.2 * tau) * Math.sin(11 * tau) : 0;
          ctx.save(); ctx.translate(Wd / 2, jy); ctx.scale(0.75 * js, js * (0.2 + 0.8 * u));   // from here on: the art's own units, feet at 0,0
          const got = (K() && K().SP.toys) || {};
          if (got['jack-big-box'] && got['jack-big-head'] && got['jack-big-lid']) {
            if (tau > 0) {
              const neck = 7 - 89.6 * up;   // the head's neck: tucked down inside the box, at rest 82.6 above the feet
              ctx.save(); ctx.translate(-36, -56); ctx.rotate((1 - boing(tau, 7, 16)) * 1.1); ctx.translate(36, 56); spr('jack-big-lid', 0, 0, 1); ctx.restore();   // the lid flips back on its hinge
              ctx.save(); ctx.beginPath(); ctx.rect(-70, -260, 140, 203); ctx.clip();   // nothing shows below the box's rim
              ctx.beginPath(); ctx.moveTo(0, -50);
              for (let i = 1; i <= 5; i++) ctx.lineTo(i === 5 ? -6 : (i % 2 ? -12 : 12), -50 + (neck - 3.4 + 50) * (i / 5));   // the coil, stretching with the head
              ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = '#c9ced6'; ctx.stroke();
              spr('jack-big-head', 0, neck, 76 / 172, tilt);
              ctx.restore();
            } else { ctx.beginPath(); ctx.roundRect(-39, -67, 78, 11, 4); ctx.fillStyle = '#b5d6f4'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = OUT; ctx.stroke(); }   // the lid, still shut
            spr('jack-big-box', 0, 0, 1);
          } else if (!spr('jack-big', 0, 0, 1)) { L.rrect(ctx, -40, -60, 80, 60, 8, '#e8694f', px); ctx.translate(0, -100 * up); plushStand(ctx, 28, 'c', px, L); }
          ctx.restore();
        }
        // felt stars float down
        if (t > JACK) for (const q of stars) {
          const k = (t - JACK - q.d) / 3.6; if (k <= 0 || k > 1) continue;
          const x = q.x * Wd + Math.sin(t * 1.3 + q.r * 3) * 14 * s, y = -20 + k * (H + 40) * q.sp;
          ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 0.8) / 0.2;
          if (!spr('star', x, y, 0.9 * s, t * 0.8 + q.r)) { ctx.fillStyle = '#f6c26b'; circ(ctx, x, y, 6 * s); ctx.fill(); }
          ctx.restore();
        }
      },
    };
  }

  W.toys = {
    id: 'toys', order: 12, name: 'Plushie Toy Shop', mapName: 'Toy Shop', tag: 'plushies and pop-ups', caddie: 'tumble', sign: 'toys', header: 'img/toys/toys-header.svg',
    wall: { color: '#8cc0e6', deep: '#73a9d2', img: 'img/toys/toys-wall.svg' },
    hello: 'Welcome to the toy shop! Tumble will hold the flag for you.',
    ace: 'A hole in one! Toy-rific!', finish: 'Finish the toy shop', sinkVoice: 'clink', rail: 'soft',
    cheers: ['Hooray!', 'What a putt!', 'Into the cup!', 'Toy-rific!', 'Lovely putt!'],
    dropLines: ['Oops! Here it is again.'],
    confetti: ['dot', 'star', 'dot', 'star'],
    sounds: { plush: 'squish', jack: 'boing', windup: 'toot' }, amb: 'toys',
    win,
    holes: [
      { name: 'Toy Box', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Welcome to the toy shop! The plushies are extra bouncy.',
        course: rect(76, 60, 284, 574),
        bumpers: [plush(128, 380, 'a'), plush(236, 300, 'b'), plush(150, 200, 'c')],
        decor: { props: [{ k: 'block-stack', x: 40, y: 440, s: 0.9 }] } },

      { name: 'Pop Up', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The jack-in-the-box pops up and down. Roll over it while it sleeps!',
        course: rect(70, 60, 290, 574),
        bumpers: [jack(180, 320, 3.2), plush(110, 190, 'b'), plush(250, 190, 'c')],
        decor: { props: [{ k: 'boxed-train', x: 326, y: 300, s: 0.8, rot: PI / 2 }] } },

      { name: 'Wind-Up Duck', par: 2, tee: [180, 534], cup: [180, 104],
        tip: 'A wind-up duckling toddles across. Wait for the gap!',
        course: rect(66, 60, 294, 574),
        movers: [windup(96, 264, 320, { period: 5 })],
        bumpers: [plush(110, 180, 'a'), plush(250, 180, 'b')],
        decor: { props: [{ k: 'rocking-horse', x: 36, y: 280, s: 0.8 }] } },

      { name: 'Block Walls', par: 3, tee: [100, 540], cup: [262, 98],
        tip: 'Wiggle round the toy planks. The wind-up turn wheels swing a bold putt round!',
        course: rect(60, 52, 300, 578),
        sugar: [plank(146, 420, 172), plank(240, 270, 120)],
        boosts: [turn(262, 520, -PI / 2, 20, { mix: 0.9 }), turn(262, 345, PI, 20, { mix: 0.9 }), turn(96, 345, Math.atan2(-247, 166), 20, { mix: 0.9 })],
        bumpers: [plush(214, 470, 'c'), plush(180, 400, 'a'), plush(268, 180, 'b')],
        decor: { props: [{ k: 'block-stack', x: 330, y: 500, s: 0.8 }] } },

      { name: 'Ball Pit', par: 2, tee: [180, 540], cup: [180, 96],
        tip: 'The ball pit slows the ball right down. Go round, or putt firm!',
        course: rect(62, 52, 298, 578),
        slow: [pit(62, 240, 236, 130)],
        bumpers: [plush(110, 440, 'b'), plush(250, 440, 'a'), block(180, 190)],
        decor: { props: [{ k: 'rocking-horse', x: 330, y: 470, s: 0.8, flip: true }] } },

      { name: 'Jack Row', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'Three jacks, taking turns. Watch them, then roll over a sleepy one.',
        course: rect(66, 52, 294, 578),
        sugar: [plank(108, 320, 84), plank(252, 320, 84)],
        bumpers: [jack(180, 320, 3.4, 0, 0.6), jack(130, 200, 3.4, 0.33), jack(230, 200, 3.4, 0.66), plush(215, 450, 'c')],
        decor: { props: [{ k: 'boxed-train', x: 34, y: 400, s: 0.8, rot: PI / 2 }] } },

      { name: 'Duck Parade', par: 2, tee: [180, 540], cup: [180, 96],
        tip: 'A parade of wind-up ducklings. Find the gaps!',
        course: rect(62, 52, 298, 578),
        movers: [windup(92, 268, 440, { period: 4.6 }), windup(92, 268, 320, { period: 5.4, phase: 0.5 }), windup(92, 268, 200, { period: 4.2, phase: 0.25 })],
        bumpers: [plush(110, 140, 'a'), plush(250, 140, 'b')],
        decor: { props: [{ k: 'block-stack', x: 330, y: 300, s: 0.8 }] } },

      { name: 'Toy Blocks', par: 4, tee: [100, 540], cup: [262, 100],
        tip: 'A town of toy blocks. Bank off the plushies!',
        course: rect(60, 52, 300, 578),
        sugar: [block(150, 450), block(230, 400), block(110, 330), block(190, 300), block(270, 250), block(150, 200), plank(214, 160, 120)],
        boosts: [pad(100, 140, 0, 230)],
        bumpers: [plush(115, 255, 'c'), plush(268, 440, 'a')],
        decor: { props: [{ k: 'rocking-horse', x: 30, y: 470, s: 0.8 }] } },

      { name: 'The Toy Shop', par: 3, tee: [180, 542], cup: [180, 90],
        tip: 'The whole shop! Duckling, jack, ball pit, then the plushies.',
        course: rect(58, 50, 302, 580),
        movers: [windup(88, 272, 460, { period: 5 })],
        slow: [pit(150, 260, 152, 90)],
        sugar: [plank(120, 300, 124)],
        bumpers: [jack(110, 210, 3.4, 0.2), plush(270, 180, 'a'), plush(180, 140, 'b'), plush(120, 380, 'c')],
        decor: { props: [{ k: 'boxed-train', x: 330, y: 500, s: 0.8, rot: PI / 2 }] } },
    ],
  };
})();
