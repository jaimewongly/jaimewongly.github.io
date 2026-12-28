// Lantern Night Market (world 17): Jingles' night market, in his lantern-red scarf. Nine holes under strings of paper
// lanterns: lanterns that wake up and light when the ball touches them (Lantern Festival's own lanterns), koi ponds
// crossed on stepping stones that sink and rise in turn, and stall counters. Lights are a flat colour change.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  let ln = 0;   // each lantern rings the next note up the scale
  const lantern = (x, y) => ({ x, y, r: 15, kind: 'lantern', feel: 'soft', note: (ln++) % 9 });
  // a koi pond across the course, from y0 to y1
  const pond = (x0, y0, x1, y1) => rect(x0, y0, x1, y1);
  // a column of stepping stones across a pond (y0..y1) at x: up for the first `down` share of the period, then sunk.
  // Each stone's safe patch overlaps the next, so a column that's up is a path all the way over.
  function stones(x, y0, y1, o = {}) {
    const n = Math.max(1, Math.round((y1 - y0) / 40)), step = (y1 - y0) / n, out = [];
    for (let i = 0; i < n; i++) out.push({ x: x - 22, y: y0 + i * step - 3, w: 44, h: step + 6, period: o.fixed ? 1 : o.period || 5, down: o.fixed ? 2 : o.down || 0.55, phase: o.phase || 0, stone: true, cy: y0 + (i + 0.5) * step });
    return out;
  }
  // a stall counter: a solid block, drawn with the artist's stall stretched over it
  const stall = (x, y, w, h = 30) => rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2);

  // ---- the look ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const drawLantern = (ctx, r, lit, px) => {   // a stand-in paper lantern, sleepy or awake
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.95, 0, 0, TAU); ctx.fillStyle = lit ? '#ff7f66' : '#f3e6cf'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.strokeStyle = lit ? '#e2604e' : '#d6c09f'; ctx.lineWidth = px(1.4);
    for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(0, 0, r * Math.abs(k) * 1.05 + 0.5, r * 0.92, 0, -PI / 2, PI / 2, k < 0); ctx.stroke(); }
    ctx.fillStyle = '#c99560'; ctx.fillRect(-r * 0.45, -r * 1.05, r * 0.9, r * 0.22); ctx.fillRect(-r * 0.45, r * 0.85, r * 0.9, r * 0.22);
  };
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) { L.disc(ctx, x, y, C + 13, '#d9b27a', px); circ(ctx, x, y, C + 6); ctx.strokeStyle = '#b98a52'; ctx.lineWidth = px(1.6); ctx.stroke(); } },
    bumpers: {
      lantern: { k: (c, st) => (st.lit ? 'lantern-lit' : 'lantern'), d: 30, draw(ctx, c, r, T, px, st) { drawLantern(ctx, r, st.lit, px); } },
    },
    // the pond's water and kerbs, the koi, and lantern strings overhead
    static(ctx, h, px, T, L) {
      for (const dr of h.drops) {
        const xs = dr.map((p) => p[0]), ys = dr.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const P0 = L.SP[T.id] && L.SP[T.id].pond; if (!P0) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
        for (let x = x0; x < x1; x += 96) ctx.drawImage(P0.im, x, y0, 96, y1 - y0);
        ctx.restore();
      }
      for (const s of (h.decor && h.decor.strings) || []) { const [x0, y, w] = s; for (let x = x0; x < x0 + w - 1; x += 96) if (!L.sp(ctx, T, 'string', x, y, Math.min(1, (x0 + w - x) / 96))) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 48, y + 10, x + 96, y); ctx.strokeStyle = OUT; ctx.lineWidth = px(1.4); ctx.stroke();
        for (let k = 1; k < 4; k++) { circ(ctx, x + k * 24, y + 6, 4.5); ctx.fillStyle = k % 2 ? '#ff7f66' : '#ffc76b'; ctx.fill(); ctx.stroke(); } } }
    },
    // the stepping stones (up or sunk) and the koi swimming in the pond
    live(ctx, S, px, reduced, T, L) {
      const t = S.t, h = S.h, PH = L.phys();
      for (const dr of h.drops) {   // a koi or two drifting along each pond (drawn under the stones)
        const xs = dr.map((p) => p[0]), ys = dr.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        for (let k = 0; k < 2; k++) {
          const span = x1 - x0 - 30, u = ((reduced ? 0.3 + k * 0.4 : t * 0.05 + k * 0.5 + x0 * 0.001) % 1), dir = Math.floor((t * 0.05 + k * 0.5 + x0 * 0.001) % 2) ? -1 : 1;
          const fx = dir > 0 ? x0 + 15 + span * u : x1 - 15 - span * u, fy = y0 + (y1 - y0) * (k ? 0.7 : 0.3) + (reduced ? 0 : Math.sin(t * 1.3 + k) * 3);
          ctx.save(); ctx.translate(fx, fy); ctx.scale(dir, 1); ctx.globalAlpha = 0.9;
          if (!L.sp(ctx, T, 'koi', 0, 0, 0.9)) { ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, TAU); ctx.fillStyle = '#ff9a5c'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-19, -5); ctx.lineTo(-19, 5); ctx.closePath(); ctx.fill(); }
          ctx.restore();
        }
      }
      for (const br of h.bridges) {
        if (!br.stone) continue;
        const up = PH.bridgeDown(br, t), x = br.x + br.w / 2, y = br.cy;
        // cover the default stand-in plank first: a patch of pond water where the stone sits
        const dr = h.drops.find((d) => { const ys = d.map((q) => q[1]); return y >= Math.min(...ys) && y <= Math.max(...ys); });
        if (dr) { const ys = dr.map((q) => q[1]), y0 = Math.max(br.y - 1, Math.min(...ys)), y1 = Math.min(br.y + br.h + 1, Math.max(...ys)); ctx.fillStyle = T.water; ctx.fillRect(br.x - 1, y0, br.w + 2, y1 - y0); }
        const P0 = L.SP[T.id] && L.SP[T.id][up ? 'stone' : 'stone-sunk'];
        if (P0) { const sy = (br.h - 6) / 38; L.sp(ctx, T, up ? 'stone' : 'stone-sunk', x, y, 1, 0, Math.max(1, sy)); continue; }
        ctx.beginPath(); ctx.ellipse(x, y, 25, 19, 0, 0, TAU);
        if (up) { ctx.fillStyle = '#c9c1b4'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x - 5, y - 5, 10, 5, -0.3, 0, TAU); ctx.fillStyle = '#ddd6ca'; ctx.fill(); }
        else { ctx.fillStyle = 'rgba(160,190,200,.55)'; ctx.fill(); }
      }
    },
    // stall counters over their blocks
    over(ctx, S, px, reduced, T, L) {
      for (const s of (S.h.decor && S.h.decor.stalls) || []) {
        const [x, y, w, hh] = s, P0 = L.SP[T.id] && L.SP[T.id].stall;
        if (P0) L.sp(ctx, T, 'stall', x, y, (w + 6) / 120, 0, (hh + 8) / 50);
        else { L.rrect(ctx, x - w / 2, y - hh / 2, w, hh, 6, '#b9784a', px); ctx.fillStyle = '#ff7f66'; ctx.fillRect(x - w / 2 + 4, y - hh / 2 + 4, w - 8, 6); }
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('market', {
    flag: '#ff7f66', floor: '#e6c99a', floor2: '#efd6ad', plank: '#d3b07c', rail: '#a8683f', railHi: '#c2865a', railLo: '#86502e', bolt: '#ffd88a',
    block: '#a8683f', blockTop: '#c2865a', slope: '#d9c19a', chevron: '#b99a6e', slow: '#d8c39e', brass: '#ffc76b', brassIn: '#fff1c9',
    water: '#4f8a9a', water2: '#6aa3b0',
    confetti: ['#ff7f66', '#ffc76b', '#fff1d6', '#8fc8ee', '#f3e6cf'], floorStyle: 'stone',
  }, look);

  // ---- sounds: a soft murmur of the market and a far-off wind chime; a gentle lantern-festival tune ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.market = { k: 1.0, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 700, to: 900, glide: 1.0, dur: 1.4, vol: 0.012, q: 0.6, attack: 0.5 });
      [[LN.G6, 0.8], [LN.D7, 0.98], [LN.A6, 1.2]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.016, parts: LI.chime, len: 0.9, wet: 0.6 }));
    } };
    SND.EXTRA.tune.market = (LN, LI) => ({ inst: 'chime', notes: [[LN.D5, 0], [LN.E5, 0.2], [LN.G5, 0.4], [LN.A5, 0.6], [LN.G5, 0.8], [LN.E5, 1.0], [LN.D5, 1.2], [LN.G5, 1.4], [LN.A5, 1.6], [LN.D6, 1.9]],
      chords: [[0, [LN.G3, LN.D4]], [0.8, [LN.E4, LN.B3]], [1.4, [LN.D4, LN.A3]], [1.9, [LN.G3, LN.D4]]],
      extra: (v) => [LN.D7, LN.A6, LN.G6, LN.D6].forEach((f, i) => v.bell({ at: 2.15 + i * 0.16, f, vol: 0.03, parts: LI.chime, len: 0.9, wet: 0.5 })) });
  }

  // ---- the world win: nine big lanterns on a string wake up one by one with the scores; then sky lanterns rise ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.3, GAP = 0.42, SKY = B0 + 9 * GAP + 0.3, FAN = SKY + 0.5, END = FAN + 3.6;
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'market', k, x, y, s, rot));
    // each sky lantern has its own spot to rise to, spread over the open sky below the strings (never over the top text)
    const sky = Array.from({ length: 14 }, (_, i) => ({ x: 0.1 + 0.8 * ((Math.floor(i / 3) + [0, 0.5, 0.25][i % 3]) / 4.5), d: (i % 5) * 0.12, s: 0.7 + ((i * 7) % 5) * 0.1, sw: (i % 3) - 1,
      top: [0.73, 0.84, 0.95][i % 3] }));
    return {
      END, FAN,
      cues: [
        ['string', 0.6, () => { SND().hit('paper', 240); }],
        ...Array.from({ length: 9 }, (_, i) => ['l' + i, B0 + i * GAP, () => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['sky', SKY, () => { SND().ding(0); SND().ding(0.2); SND().buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), px = (v) => v;
        // the night sky stays soft blue; a few stars come out
        ctx.fillStyle = 'rgba(255,241,214,.7)';
        for (let i = 0; i < 18; i++) { const a = Math.min(1, Math.max(0, (t - 0.2 - i * 0.05) / 0.4)); if (!a) continue; ctx.globalAlpha = a * (0.5 + 0.3 * Math.sin(i * 3.1)); ctx.beginPath(); ctx.arc(((i * 0.381) % 1) * Wd, H * (0.08 + ((i * 0.27) % 1) * 0.5), 1.6 * s, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // two strings drop in, sagging between the two sides: five lanterns on the first, four on the second
        const ls = Math.min(1.3 * s, (Wd / 6.4) / 60), sag = 22 * s, drop = (1 - ease((t - 0.4) / 0.6)) * -H * 0.5;
        const rows = [{ y: H * 0.2, n: 5, i0: 0 }, { y: H * 0.47, n: 4, i0: 5 }];
        for (const rw of rows) {
          const yAt = (u) => rw.y + drop + Math.sin(u * PI) * sag;
          ctx.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30; k ? ctx.lineTo(u * Wd, yAt(u)) : ctx.moveTo(0, yAt(0)); } ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
          for (let j = 0; j < rw.n; j++) {
            const i = rw.i0 + j, u = (j + 1) / (rw.n + 1), x = u * Wd, y = yAt(u), on = t > B0 + i * GAP, p = (t - (B0 + i * GAP)) / 0.4;
            const swing = st.reduced ? 0 : Math.sin(t * 1.6 + i) * 0.05 + (on && p < 1 ? Math.sin(p * PI * 2) * 0.12 * (1 - p) : 0);
            ctx.save(); ctx.translate(x, y); ctx.rotate(swing);
            if (!spr(on ? 'lantern-big-lit' : 'lantern-big', 0, 0, ls)) { ctx.translate(0, 40 * ls); drawLantern(ctx, 26 * ls, on, px); }
            ctx.restore();
            if (on) st.token(x, y + 90 * ls, i, 12 * s, Math.min(1, 0.6 + p));   // below the tassel, never on the face
          }
        }
        // sky lanterns float up together, gently swaying
        if (t > SKY) for (const q of sky) {
          const k = (t - SKY - q.d) / 4.2; if (k <= 0) continue;
          const x = q.x * Wd + Math.sin(t * 0.9 + q.sw * 2) * 10 * s, y = H * 1.12 - ease(Math.min(1, k)) * H * (1.12 - q.top) - Math.max(0, k - 1) * 40;
          ctx.save(); ctx.globalAlpha = Math.min(1, k * 4) * (1 - Math.max(0, k - 0.85) / 0.4);
          if (!spr('sky-lantern', x, y, q.s * s)) { ctx.beginPath(); ctx.roundRect(x - 12 * q.s * s, y - 40 * q.s * s, 24 * q.s * s, 36 * q.s * s, 8); ctx.fillStyle = '#ffc76b'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); }
          ctx.restore();
        }
      },
    };
  }

  W.market = {
    id: 'market', order: 17, name: 'Lantern Night Market', mapName: 'Night Market', tag: 'lanterns in the night', caddie: 'jingles', sign: 'market', header: 'img/market/market-header.svg',
    wall: { color: '#3f5283', deep: '#34456f', img: 'img/market/market-wall.svg' },
    hello: 'Welcome to the night market! Jingles will hold the flag for you.',
    ace: 'A hole in one! The whole market is glowing!', finish: 'Finish the market', sinkVoice: 'bell', rail: 'wood',
    cheers: ['Hooray!', 'Lovely putt!', 'Into the cup!', 'What a night!', 'Bright as a lantern!'],
    dropLines: ['Splash! Into the koi pond. Here it is again.', 'Plop! The koi say hello. No extra stroke.', 'Into the pond! Wait for the stones next time.'],
    confetti: ['dot', 'star', 'dot', 'star'],
    sounds: { lantern: 'ting' }, drop: 'splash', amb: 'market',
    win,
    holes: [
      { name: 'Lantern Lane', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Touch a lantern and it wakes up! Light them on the way.',
        course: rect(76, 60, 284, 574),
        bumpers: [lantern(126, 400), lantern(234, 330), lantern(130, 230)],
        decor: { strings: [[76, 52, 208]], props: [{ k: 'fan', x: 38, y: 420, s: 0.9 }] } },

      { name: 'Light Them Up', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'A little crowd of lanterns. Bump through and light them all!',
        course: rect(70, 60, 290, 574),
        bumpers: [lantern(180, 380), lantern(140, 320), lantern(220, 320), lantern(110, 220), lantern(250, 220)],
        decor: { props: [{ k: 'noodles', x: 324, y: 330, s: 0.9 }] } },

      { name: 'Koi Pond', par: 2, tee: [180, 534], cup: [180, 104],
        tip: 'Cross the koi pond on the stepping stones.',
        course: rect(66, 60, 294, 574),
        drops: [pond(66, 270, 294, 350)],
        bridges: [...stones(180, 270, 350, { fixed: true })],
        bumpers: [lantern(120, 190), lantern(240, 190), lantern(240, 450)],
        decor: { props: [{ k: 'sign', x: 34, y: 430, s: 0.9 }] } },

      { name: 'Stepping Stones', par: 3, tee: [180, 536], cup: [180, 96],
        tip: 'The stones sink and rise in turn. Cross on one that is up!',
        course: rect(64, 52, 296, 578),
        drops: [pond(64, 250, 296, 330)],
        bridges: [...stones(116, 250, 330, { phase: 0, down: 0.65 }), ...stones(180, 250, 330, { phase: 0.33, down: 0.65 }), ...stones(244, 250, 330, { phase: 0.66, down: 0.65 })],
        bumpers: [lantern(130, 160), lantern(230, 160), lantern(208, 440)],
        decor: { strings: [[64, 44, 232]] } },

      { name: 'Stall Row', par: 3, tee: [250, 540], cup: [100, 98],
        tip: 'Weave between the stalls, lighting lanterns as you go.',
        course: rect(60, 52, 300, 578),
        blocks: [stall(118, 400, 116), stall(242, 270, 116)],
        bumpers: [lantern(250, 470), lantern(250, 370), lantern(110, 300), lantern(250, 180), lantern(200, 150)],
        decor: { stalls: [[118, 400, 116, 30], [242, 270, 116, 30]], props: [{ k: 'fan', x: 330, y: 470, s: 0.9 }] } },

      { name: 'Night Pond', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'One path of stones across a wide pond. Time it!',
        course: rect(66, 52, 294, 578),
        drops: [pond(66, 230, 294, 390)],
        bridges: [...stones(200, 230, 390, { period: 5, down: 0.62 })],
        bumpers: [lantern(120, 160), lantern(240, 150), lantern(130, 460)],
        decor: { props: [{ k: 'noodles', x: 34, y: 470, s: 0.9 }] } },

      { name: 'Two Ponds', par: 4, tee: [232, 540], cup: [236, 96],
        tip: 'Two ponds! The first stones stay put, the second ones sink.',
        course: rect(62, 52, 298, 578),
        drops: [pond(62, 390, 298, 450), pond(62, 200, 298, 270)],
        bridges: [...stones(130, 390, 450, { fixed: true }), ...stones(230, 390, 450, { fixed: true }), ...stones(120, 200, 270, { period: 5, down: 0.65 }), ...stones(240, 200, 270, { period: 5, down: 0.65, phase: 0.5 })],
        bumpers: [lantern(186, 330), lantern(140, 300), lantern(120, 140)],
        decor: { strings: [[62, 44, 236]] } },

      { name: 'Lantern Maze', par: 3, tee: [100, 540], cup: [262, 100],
        tip: 'So many lanterns! Can you light them all?',
        course: rect(60, 52, 300, 578),
        blocks: [stall(196, 440, 120)],
        bumpers: [lantern(100, 400), lantern(146, 326), lantern(230, 340), lantern(280, 400), lantern(120, 250), lantern(200, 230), lantern(270, 240), lantern(170, 150), lantern(220, 110)],
        decor: { stalls: [[196, 440, 120, 30]], props: [{ k: 'sign', x: 330, y: 300, s: 0.9 }] } },

      { name: 'The Grand Market', par: 4, tee: [180, 542], cup: [180, 90],
        tip: 'The whole market! Past the stalls, over the pond, through the lanterns.',
        course: rect(58, 50, 302, 580),
        blocks: [stall(104, 450, 84), stall(256, 450, 84)],
        drops: [pond(58, 280, 302, 350)],
        bridges: [...stones(110, 280, 350, { period: 5, phase: 0, down: 0.65 }), ...stones(180, 280, 350, { period: 5, phase: 0.25, down: 0.6 }), ...stones(250, 280, 350, { period: 5, phase: 0.5, down: 0.65 })],
        bumpers: [lantern(110, 390), lantern(250, 390), lantern(120, 210), lantern(240, 210), lantern(155, 165), lantern(130, 120)],
        decor: { stalls: [[104, 450, 84, 30], [256, 450, 84, 30]], strings: [[58, 42, 244]] } },
    ],
  };
})();
