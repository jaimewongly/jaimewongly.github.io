// Blimp Skyport (world 13): Luigi's skyport, in his flying goggles (Pepper's until 2026-12-24, Jaime). Nine holes on wooden landing decks high in the
// sky: open sky between the decks (fall off and the ball floats back), little Breezy Blimps that ferry the ball
// across, wind fans that gust now and then, flat cloud cushions that slow it, plank bridges, windsocks and balloons.
// Clouds are always flat layered shapes, never stacked circles.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, ramp, pad } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  const sky = (x0, y0, x1, y1) => rect(x0, y0, x1, y1);
  // a ferry blimp: the ball rolls onto its deck and rides it over the open sky
  const blimp = (ax, ay, bx, by, o = {}) => {
    const vert = Math.abs(by - ay) > Math.abs(bx - ax);
    return { type: 'platform', kind: 'blimp', catch: true, w: vert ? 48 : 96, h: vert ? 96 : 48, ax, ay, bx, by,
      period: o.period || 8, hold: o.hold != null ? o.hold : 0.26, phase: o.phase || 0 };
  };
  // a wind fan: every few seconds it blows a gust along `ang` for `len`, pushing a rolling ball
  const fan = (x, y, ang, len, o = {}) => ({ x, y, ang, len, w: o.w || 30, f: o.f || 950, period: o.period || 3.4, on: o.on || 0.4, phase: o.phase || 0, kind: 'fan' });
  const cloud = (x, y, w, h) => ({ x, y, w, h, fric: 2.4, drag: 2.0 });
  const sock = (x, y) => ({ x, y, r: 14, kind: 'windsock', feel: 'firm' });
  const balloon = (x, y) => ({ x, y, r: 14, kind: 'balloon', feel: 'bouncy' });
  const plank = (cx, y0, y1, w = 46) => ({ x: cx - w / 2, y: y0 - 6, w, h: y1 - y0 + 12 });

  // ---- the look (Mr. Picky 3's pieces in img/sky/, with drawn stand-ins) ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const bboxOf = (d) => { const xs = d.map((p) => p[0]), ys = d.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  function flatCloud(ctx, x, y, w, h, px) {   // one flat layered cloud: two soft bars, never a stack of circles
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h * 0.1, w, h * 0.5, h * 0.25); ctx.fillStyle = '#eef6fb'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - w * 0.32, y - h * 0.42, w * 0.6, h * 0.46, h * 0.23); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.stroke();
  }
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) { L.disc(ctx, x, y, C + 13, '#f6d36b', px); circ(ctx, x, y, C + 6); ctx.strokeStyle = '#fffaf3'; ctx.lineWidth = px(3); ctx.stroke(); } },
    slow: 'cloud',
    bumpers: {
      windsock: { k: 'windsock', d: 34, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r * 0.55, '#c9c1b4', px); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(r * 1.4, -7); ctx.lineTo(r * 1.4, 3); ctx.lineTo(0, 4); ctx.closePath(); ctx.fillStyle = '#ff9f87'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); } },
      balloon: { k: 'balloon', d: 34, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#e8694f', px); } },
    },
    platforms: {
      blimp: { k: 'blimp', d: 100, dh: 48, vert: 'auto', draw(ctx, m, p, T, px, L) {
        const vert = m.h > m.w, w = vert ? m.h : m.w, hh = vert ? m.w : m.h; if (vert) ctx.rotate(-PI / 2);
        ctx.beginPath(); ctx.ellipse(0, 0, w / 2, hh / 2, 0, 0, TAU); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        L.rrect(ctx, -15, -10, 30, 20, 5, '#f3e1b6', px); } },
    },
    // open sky between the decks, plank bridges and the wind fans' bases
    static(ctx, h, px, T, L) {
      for (const d of h.drops) {
        const [x0, y0, x1, y1] = bboxOf(d), P0 = L.SP[T.id] && L.SP[T.id].gap, hz = x1 - x0 >= y1 - y0;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
        if (P0) {
          if (hz) { const th = (y1 - y0) * 64 / 56; for (let x = x0; x < x1; x += 96) ctx.drawImage(P0.im, x, y0 - th * 4 / 64, 96, th); }
          else { const th = (x1 - x0) * 64 / 56; ctx.translate(x0 + (x1 - x0) / 2, y0); ctx.rotate(PI / 2); for (let x = 0; x < y1 - y0; x += 96) ctx.drawImage(P0.im, x, -th / 2, 96, th); }
        } else { ctx.fillStyle = '#bfe3f7'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); flatCloud(ctx, (x0 + x1) / 2 - 20, (y0 + y1) / 2, 70, 26, px); }
        ctx.restore();
      }
      for (const br of h.bridges) {
        const P0 = L.SP[T.id] && L.SP[T.id].bridge, vert = br.h > br.w;
        if (P0) L.sp(ctx, T, 'bridge', br.x + br.w / 2, br.y + br.h / 2, (vert ? br.h : br.w) / 60, vert ? PI / 2 : 0, (vert ? br.w : br.h) / 30);
        else L.rrect(ctx, br.x, br.y, br.w, br.h, 4, '#c69462', px);
      }
      for (const f of h.puffs) if (!L.sp(ctx, T, 'fan', f.x, f.y, 0.9, f.ang + PI / 2)) {
        circ(ctx, f.x, f.y, 19); ctx.fillStyle = '#9aa3ad'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        for (let k = 0; k < 3; k++) { const a = f.ang + (k * TAU) / 3; ctx.beginPath(); ctx.ellipse(f.x + Math.cos(a) * 8, f.y + Math.sin(a) * 8, 8, 4, a, 0, TAU); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.stroke(); }
      }
    },
    // a fan that's blowing spins, and soft gust streaks run along its push (no glow)
    over(ctx, S, px, reduced, T, L) {
      const t = S.t, PH = L.phys();
      for (const f of S.h.puffs) {
        if (!PH.puffOn(f, t)) continue;
        L.sp(ctx, T, 'fan-on', f.x, f.y, 0.9, f.ang + PI / 2 + (reduced ? 0 : t * 9));
        const p = ((((t / f.period + (f.phase || 0)) % 1) + 1) % 1) / (f.on || 0.4), a = Math.sin(Math.min(1, p) * PI);
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = 0.75 * a;
        const off = reduced ? 0 : (t * 120) % 96;
        ctx.beginPath(); ctx.rect(18, -f.w, f.len - 18, f.w * 2); ctx.clip();
        const P0 = L.SP[T.id] && L.SP[T.id].gust;
        if (P0) for (let x = 18 - 96 + off; x < f.len; x += 96) ctx.drawImage(P0.im, x, -f.w, 96, f.w * 2);
        else { ctx.strokeStyle = '#fffaf3'; ctx.lineWidth = px(3); for (let x = 18 - 48 + (off % 48); x < f.len; x += 48) for (const y of [-f.w * 0.5, f.w * 0.4]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y); ctx.stroke(); } }
        ctx.restore();
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('sky', {
    flag: '#ff9f87', floor: '#e6c697', floor2: '#efd5ad', plank: '#d2ad78', rail: '#b98a5a', railHi: '#d3a676', railLo: '#946640', bolt: '#fff1d6',
    block: '#b98a5a', blockTop: '#d3a676', slope: '#dcc39a', chevron: '#b99a6e', slow: '#fffaf3', brass: '#f6d36b', brassIn: '#fff6d6',
    water: '#bfe3f7', water2: '#e1f1fb',
    confetti: ['#ff9f87', '#f6d36b', '#8fc8ee', '#fffaf3', '#9bd583'], floorStyle: 'boards',
  }, look);

  // ---- sounds: a soft breeze and a far-off propeller hum; a breezy waltz for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.sky = { k: 1.0, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 500, to: 800, glide: 1.2, dur: 1.6, vol: 0.016, q: 0.6, attack: 0.6 });
      v.tone({ at: 0.6, f: 92, dur: 1.0, vol: 0.008, type: 'triangle', lp: 400, attack: 0.3, wet: 0.6, vib: [0.8, 6] });
      v.bell({ at: 1.3, f: LN.E6, vol: 0.014, parts: LI.celesta, len: 0.8, wet: 0.6 });
    } };
    SND.EXTRA.tune.sky = (LN, LI) => ({ inst: 'celesta', notes: [[LN.G5, 0], [LN.B5, 0.2], [LN.D6, 0.4], [LN.G6, 0.6], [LN.E6, 0.8], [LN.D6, 1.0], [LN.B5, 1.2], [LN.C6, 1.4], [LN.A5, 1.6], [LN.G6, 1.9]],
      chords: [[0, [LN.G3, LN.D4]], [0.6, [LN.G3, LN.B3]], [1.2, [LN.C4, LN.E4]], [1.6, [LN.D4, LN.A3]], [1.9, [LN.G3, LN.D4]]],
      extra: (v) => [LN.G6, LN.D7, LN.G7].forEach((f, i) => v.bell({ at: 2.15 + i * 0.12, f, vol: 0.03, parts: LI.celesta, len: 0.8, wet: 0.5 })) });
  }

  // ---- the world win: the big blimp tows a banner across; nine balloons rise with the scores; it loops back ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const easeIO = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    const TOW = 0.5, TOW1 = 3.0, B0 = 1.6, GAP = 0.4, BACK = B0 + 9 * GAP + 0.3, FAN = BACK + 0.8, END = FAN + 3.4;
    let c0 = null; const spr = (k, x, y, s, rot, sy) => !!(K() && K().sp(c0, 'sky', k, x, y, s, rot, sy));
    const clouds = [[0.15, 0.3, 0.8, 0.0], [0.7, 0.16, 1.0, 0.4], [0.4, 0.62, 0.9, 0.2], [0.85, 0.5, 0.7, 0.7]];
    return {
      END, FAN,
      cues: [
        ['tow', TOW, () => { SND().hit('whoosh', 260); }],
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP, () => { SND().hit('boing', 220); SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['back', BACK, () => { SND().hit('toot', 420); SND().buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), px = (v) => v;
        // flat clouds drift by the whole time
        for (const [cx, cy, cs, ph] of clouds) {
          const x = ((cx + (st.reduced ? 0 : t * 0.025) + ph) % 1.4) * Wd * 1.1 - Wd * 0.2, y = H * cy, k = cs * s;
          if (!spr('cloud-flat', x, y, k)) flatCloud(ctx, x, y, 150 * k, 46 * k, px);
        }
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // the big blimp tows its banner across, right to left, then loops back the other way after the balloons
        const bs = Math.min(0.95 * s, Wd / 440), by = H * 0.24;
        const goBack = t > BACK, u = goBack ? easeIO((t - BACK) / 2.6) : easeIO((t - TOW) / (TOW1 - TOW));
        const L0 = Wd + 120 * bs, L1 = -420 * bs, mid = Wd * 0.5 - 100 * bs;
        // in from the right to the middle, waits there while the balloons rise, then loops off left and back from the left
        const bx = goBack ? (u < 0.45 ? mid + (L1 - mid) * easeIO(u / 0.45) : L1 + (Wd + 420 * bs - L1) * easeIO((u - 0.45) / 0.55)) : L0 + (mid - L0) * Math.min(1, u);
        const dir = goBack && u >= 0.45 ? 1 : -1, bob = st.reduced ? 0 : Math.sin(t * 1.4) * 4 * s, y = by + bob;
        const tail = bx - dir * 82 * bs, bnx = tail - dir * 20 * bs, tc = bnx - dir * 102 * bs;
        ctx.beginPath(); ctx.moveTo(tail, y); ctx.lineTo(bnx, y); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.save(); ctx.translate(bnx, y); ctx.scale(-dir, 1);
        if (!spr('banner', 0, 0, bs)) { ctx.beginPath(); ctx.roundRect(0, -20 * bs, 200 * bs, 40 * bs, 8); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); }
        ctx.restore();
        const tot = (st.scores || []).reduce((q, v) => q + (v || 0), 0);
        ctx.save(); ctx.fillStyle = OUT; ctx.font = `600 ${Math.round(17 * bs)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tot ? `Skyport: ${tot}!` : 'Skyport!', tc, y + 1); ctx.restore();
        ctx.save(); ctx.translate(bx, y); ctx.scale(dir, 1);
        if (!spr('blimp-big', 0, 0, bs)) { ctx.beginPath(); ctx.ellipse(0, 0, 100 * bs, 44 * bs, 0, 0, TAU); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = OUT; ctx.stroke(); }
        ctx.restore();
        // nine balloons rise from the decks one by one, each with its score, then bob in two rows
        for (let i = 0; i < 9; i++) {
          const p = (t - (B0 + i * GAP)) / 0.9; if (p <= 0) continue;
          const row = i < 5 ? 0 : 1, n = row ? 4 : 5, j = row ? i - 5 : i, x = Wd * ((j + 1) / (n + 1)), y1 = H * (row ? 0.66 : 0.48);
          const y = H * 1.08 + (y1 - H * 1.08) * ease(Math.min(1, p)) + (st.reduced ? 0 : Math.sin(t * 1.7 + i) * 4 * s), ls = 1.55 * s * Math.min(1, Wd / 300);
          // the string hangs from the basket's bottom down to the score tag tied on its end
          ctx.beginPath(); ctx.moveTo(x, y - 7 * ls); ctx.quadraticCurveTo(x + 4 * s, y + 6 * s, x + 2 * s, y + 18 * s); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
          if (!spr('balloon-' + 'abc'[i % 3], x, y, ls)) { ctx.beginPath(); ctx.ellipse(x, y - 30 * ls, 14 * ls, 18 * ls, 0, 0, TAU); ctx.fillStyle = ['#e8694f', '#f6d36b', '#5fb7b0'][i % 3]; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke(); }
          if (p > 0.5) st.token(x + 2 * s, y + 18 * s, i, 11 * s);   // tied on the string, under the balloon
        }
      },
    };
  }

  W.sky = {
    id: 'sky', order: 13, name: 'Blimp Skyport', mapName: 'Blimp Skyport', tag: 'decks in the sky', caddie: 'luigi', caddieLook: 'goggles', sign: 'sky', header: 'img/sky/sky-header.svg',
    wall: { color: '#9fd3ef', deep: '#86c2e4', img: 'img/sky/sky-wall.svg' },
    hello: 'Welcome to the skyport! Luigi will hold the flag for you.',
    ace: 'A hole in one! Sky high!', finish: 'Finish the skyport', sinkVoice: 'bell', rail: 'wood',
    cheers: ['Hooray!', 'Sky high!', 'Into the cup!', 'Lovely putt!', 'What a flight!'],
    dropLines: ['Whoosh! It floated back to you.', 'Off the deck! Here it is again, no extra stroke.', 'Up, up and back! Wait for the blimp next time.'],
    confetti: ['dot', 'star', 'dot', 'leaf'],
    sounds: { windsock: 'thup', balloon: 'boing' }, drop: 'whoosh', boardSound: 'toot', amb: 'sky',
    win,
    holes: [
      { name: 'First Deck', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Welcome aboard the skyport! Putt past the windsocks.',
        course: rect(76, 60, 284, 574),
        bumpers: [sock(126, 380), sock(236, 300), balloon(170, 200)],
        decor: { props: [{ k: 'crate', x: 40, y: 420, s: 0.9 }] } },

      { name: 'Plank Bridge', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'Roll across the open sky on the little plank bridge.',
        course: rect(70, 60, 290, 574),
        drops: [sky(70, 270, 290, 340)], bridges: [plank(180, 270, 340)],
        bumpers: [sock(120, 180), balloon(240, 430)],
        decor: { props: [{ k: 'signal', x: 326, y: 330, s: 0.9 }] } },

      { name: 'Wind Fan', par: 2, tee: [180, 534], cup: [180, 104],
        tip: 'The fan gusts now and then. Putt while it rests, or ride the wind!',
        course: rect(66, 60, 294, 574),
        puffs: [fan(80, 320, 0, 214, { period: 3.4 })],
        bumpers: [balloon(110, 190), balloon(250, 190)],
        decor: { props: [{ k: 'luggage', x: 36, y: 460, s: 0.9 }] } },

      { name: 'The Ferry', par: 4, tee: [180, 536], cup: [180, 96],
        tip: 'Roll gently onto the blimp and float across, or hit the ramp hard and fly!',
        course: rect(64, 52, 296, 578),
        drops: [sky(64, 236, 296, 364)],
        movers: [blimp(180, 340, 180, 260, { period: 8 })],
        ramps: [ramp(180, 432, -PI / 2)],
        bumpers: [sock(112, 460), sock(248, 460), balloon(124, 160)] },

      { name: 'Cloud Cushions', par: 2, tee: [100, 540], cup: [262, 98],
        tip: 'Clouds are soft: they slow the ball right down.',
        course: rect(60, 52, 300, 578),
        slow: [cloud(70, 380, 150, 60), cloud(170, 240, 140, 60)],
        bumpers: [balloon(250, 450), balloon(110, 230), sock(250, 330), balloon(180, 160)],
        decor: { props: [{ k: 'crate', x: 330, y: 470, s: 0.85 }] } },

      { name: 'Crosswinds', par: 2, tee: [180, 540], cup: [180, 96],
        tip: 'Two fans, taking turns. Find the calm between gusts.',
        course: rect(66, 52, 294, 578),
        puffs: [fan(76, 420, 0, 210, { period: 3.2, phase: 0 }), fan(284, 250, PI, 210, { period: 3.2, phase: 0.5 })],
        bumpers: [sock(250, 480), balloon(120, 170), balloon(240, 160)],
        decor: { props: [{ k: 'signal', x: 34, y: 330, s: 0.9 }] } },

      { name: 'Take-off Ramp', par: 4, tee: [180, 546], cup: [180, 82],
        tip: 'Hit the ramp hard and hop the sky! Or take the slow plank bridges round.',
        course: rect(62, 44, 298, 584),
        drops: [sky(62, 380, 298, 460), sky(62, 170, 298, 250)], bridges: [plank(96, 380, 460, 56), plank(264, 170, 250, 56)],
        ramps: [ramp(180, 484, -PI / 2, { lift: 600 }), ramp(180, 276, -PI / 2, { lift: 600 })],
        bumpers: [sock(270, 520), balloon(110, 310), sock(96, 120)] },

      { name: 'Gusty Gap', par: 3, tee: [100, 540], cup: [262, 100],
        tip: 'Float across on the blimp, or take the ramp over the gap. Mind the fan!',
        course: rect(60, 52, 300, 578),
        drops: [sky(150, 52, 210, 578)],
        movers: [blimp(116, 300, 244, 300, { period: 8 })],
        ramps: [ramp(128, 460, 0, { lift: 420, minV: 120 })],
        puffs: [fan(290, 190, PI, 90, { period: 3, w: 26 })],
        bumpers: [sock(100, 420), balloon(262, 420)] },

      { name: 'Skyport', par: 4, tee: [180, 542], cup: [180, 90],
        tip: 'The whole skyport! Fan, blimp, then the clouds.',
        course: rect(58, 50, 302, 580),
        puffs: [fan(68, 470, 0, 120, { period: 3.2 })],
        drops: [sky(58, 300, 302, 380)],
        movers: [blimp(250, 364, 250, 316, { period: 7 })],
        ramps: [ramp(180, 424, -PI / 2)],
        slow: [cloud(80, 170, 120, 54)],
        bumpers: [sock(100, 250), balloon(260, 150), balloon(140, 120)],
        decor: { props: [{ k: 'luggage', x: 330, y: 500, s: 0.85 }] } },
    ],
  };
})();
