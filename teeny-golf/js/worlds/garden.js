// Greenhouse Garden (world 16): Snowball's greenhouse (the white pig, in his mustard bell ribbon; Luigi's until
// 2026-12-24, Jaime). Nine holes on the
// greenhouse floor: the beloved beetles from Beetle Match trundle to and fro, a turning sprinkler sprays the ball
// along, a garden hose nudges it sideways, soft soil beds slow it, flower pots to bounce off, wooden planters for
// walls, a little windmill whose sails turn across the way (hole 8), and the cup in the rim of a terracotta pot. This world brings its own look, sounds and win, all in this file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, pad, turn } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  // a beetle walking to and fro between A and B (a round moving bumper); color a = ladybird, b = golden, c = scarab
  const beetle = (ax, ay, bx, by, o = {}) => ({ type: 'shuttle', kind: 'beetle', ax, ay, bx, by, r: 15, len: 0,
    period: o.period || 7, hold: o.hold != null ? o.hold : 0.12, phase: o.phase || 0, e: 0.5, color: o.color || 'a' });
  // a turning sprinkler: a little solid head, and its spray (always on) pushes a rolling ball outward as it sweeps
  const sprinkler = (x, y, o = {}) => ({ x, y, len: o.len || 120, w: o.w || 18, ang: o.a0 || 0, spin: o.spin || 0.9, f: o.f || 650, kind: 'spray' });
  const head = (x, y) => ({ x, y, r: 11, kind: 'sprinkler', feel: 'firm' });
  // the garden hose lying across the floor: a strip that nudges the ball along it
  const hose = (x, y, w, h, ax, ay) => ({ x, y, w, h, ax, ay, belt: true, k: 'hose' });
  const bed = (x, y, w, h) => ({ x, y, w, h });   // soft soil: the house slow-patch friction (SLOW_FRIC), so it really slows the ball
  const pot = (x, y) => ({ x, y, r: 16, kind: 'pot', feel: 'bouncy' });
  // long wooden planters: solid walls (drawn stretched in the live layer)
  // the little windmill (Jaime, 2026-12-24): a round tower seen from above, and four sails turning about it, each a
  // clock hand the ball bounces off. A resting ball is always safe: the sails glide over it.
  const mill = (x, y) => ({ x, y, r: 20, kind: 'mill', feel: 'firm' });
  const sails = (x, y, o = {}) => [0, 1, 2, 3].map((i) => ({ type: 'hand', kind: 'sail', x, y, len: o.len || 100, w: 6, speed: o.speed || 0.6, a0: (o.a0 || 0) + (i * PI) / 2 }));
  const planter = (x, y, w, upright) => (upright ? { x, y, w: 24, h: w, k: 'planter-wall', up: true } : { x, y, w, h: 24, k: 'planter-wall' });

  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  // ---- the look (Mr. Picky 5's pieces in img/garden/, with drawn stand-ins) ----
  const BEETLE = { a: ['#e8694f', '#3a2e2a'], b: ['#efc15a', '#7a5a2a'], c: ['#5fae8a', '#2f5d4a'] };
  function beetleStand(ctx, r, col, step, px) {   // a round beetle from above, head up (-y)
    const [shell, dark] = BEETLE[col] || BEETLE.a, k = step ? 1 : -1;
    ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT;
    for (const s of [-1, 1]) for (const y of [-0.4, 0.1, 0.55]) { ctx.beginPath(); ctx.moveTo(s * r * 0.7, y * r); ctx.lineTo(s * r * 1.15, y * r + k * s * r * 0.15); ctx.stroke(); }
    circ(ctx, 0, -r * 0.85, r * 0.42); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.82, r * 0.92, 0, 0, TAU); ctx.fillStyle = shell; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(0, r); ctx.lineWidth = px(1.6); ctx.stroke();
    if (col === 'a') for (const [x, y] of [[-0.4, -0.2], [0.4, -0.2], [-0.35, 0.45], [0.35, 0.45]]) { circ(ctx, x * r, y * r, r * 0.14); ctx.fillStyle = dark; ctx.fill(); }
  }
  const look = {
    slow: 'bed', belt: 'hose', beltRep: 24, beltCaps: false,
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px) { circ(ctx, x, y, C + 12); ctx.fillStyle = '#d9875a'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, x, y, C + 5); ctx.fillStyle = '#8b5a3a'; ctx.fill(); } },
    bumpers: {
      pot: { k: 'pot', d: 36, draw(ctx, c, r, T, px, st, L) {
        L.disc(ctx, 0, 0, r, '#d9875a', px); circ(ctx, 0, 0, r * 0.68); ctx.fillStyle = '#8b5a3a'; ctx.fill(); ctx.stroke();
        for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; circ(ctx, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, r * 0.22); ctx.fillStyle = '#f6d36b'; ctx.fill(); ctx.stroke(); }
        circ(ctx, 0, 0, r * 0.18); ctx.fillStyle = '#e8694f'; ctx.fill(); } },
      sprinkler: { k: 'sprinkler', d: 24, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#9aa3ad', px); circ(ctx, 0, 0, r * 0.4); ctx.fillStyle = '#58b7e8'; ctx.fill(); ctx.stroke(); } },
      // the windmill's tower from above: a mustard wall, a coral cap with its ridge lines, flat
      mill: { k: () => null, d: 40, draw(ctx, c, r, T, px, st, L) {
        L.disc(ctx, 0, 0, r, '#ebb54a', px); circ(ctx, 0, 0, r * 0.74); ctx.fillStyle = '#ff7a6b'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.lineWidth = px(1.4); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.26; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); ctx.stroke(); } } },
    },
    movers: {
      // one windmill sail (drawn along +x from the hub): a wooden spar and a cream lattice, as on Snowball's toy windmill
      sail: { k: () => null, d: 100, draw(ctx, m, p, T, px) {
        const x0 = 28, x1 = m.len, h = 8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x1, 0); ctx.lineCap = 'round'; ctx.lineWidth = px(2) + 3.4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3.4; ctx.strokeStyle = '#c99a66'; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(x0, -h, x1 - x0, h * 2, 2.5); ctx.fillStyle = '#fffaf2'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.lineWidth = px(1.3); ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0);
        for (let x = x0 + 12; x < x1 - 4; x += 12) { ctx.moveTo(x, -h); ctx.lineTo(x, h); }
        ctx.stroke(); ctx.lineCap = 'butt';
        circ(ctx, 0, 0, 5.5); ctx.fillStyle = '#fffaf2'; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke(); } },
      beetle: { k: () => null, d: 34, step: true, stepLen: 7, draw(ctx, m, len, T, px, st, L) {
        // head along the way it walks (the art faces up)
        const key = 'beetle-' + (m.color || 'a') + (st.step && L.has(T, 'beetle-' + (m.color || 'a') + '-step') ? '-step' : ''), rot = st.dir > 0 ? PI / 2 : -PI / 2;
        if (L.sp(ctx, T, key, 0, 0, (m.r * 2) / 30, rot)) return;
        ctx.save(); ctx.rotate(rot); beetleStand(ctx, m.r, m.color || 'a', st.step, px); ctx.restore();
      } },
    },
    // planters: the artist's long planter stretched over each wall block
    live(ctx, S, px, reduced, T, L) {
      for (const q of S.h.sugar || []) {
        if (q.k !== 'planter-wall') continue;
        const P0 = L.SP[T.id] && L.SP[T.id].planter;
        if (P0) { if (q.up) L.sp(ctx, T, 'planter', q.x, q.y, (q.h + 4) / P0.w, PI / 2, (q.w + 4) / P0.h); else L.sp(ctx, T, 'planter', q.x, q.y, (q.w + 4) / P0.w, 0, (q.h + 4) / P0.h); }
        else { L.rrect(ctx, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 5, '#b98560', px); ctx.fillStyle = '#7cc46a'; for (let i = 0; i < Math.max(q.w, q.h) / 18; i++) { const u = (i + 0.5) / Math.ceil(Math.max(q.w, q.h) / 18); circ(ctx, q.up ? q.x : q.x - q.w / 2 + u * q.w, q.up ? q.y - q.h / 2 + u * q.h : q.y, 5); ctx.fill(); } }
      }
    },
    // the sprinkler's spray, turning (soft blue droplets; never a glow)
    over(ctx, S, px, reduced, T, L) {
      const PH = L.phys();
      if (!S.h.puffs.length) return;
      ctx.save(); L.poly(ctx, S.h.course); ctx.clip();   // the spray stays inside the rails
      for (const f of S.h.puffs) {
        if (!PH.puffOn(f, S.t)) continue;
        const a = PH.puffAng(f, S.t);
        ctx.save(); ctx.globalAlpha = 0.75;
        if (!L.sp(ctx, T, 'spray', f.x, f.y, f.len / 120, a, (f.w * 2) / 30)) {
          ctx.translate(f.x, f.y); ctx.rotate(a); ctx.fillStyle = '#9fd3f2';
          for (let i = 0; i < 9; i++) { const u = (i + 1) / 10, wob = Math.sin(i * 2.3 + (reduced ? 0 : S.t * 6)) * f.w * 0.5 * u; circ(ctx, u * f.len, wob, 2.4 + u * 1.6); ctx.fill(); }
        }
        ctx.restore();
      }
      ctx.restore();
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('garden', {
    flag: '#58b7e8', floor: '#e4d6bb', floor2: '#ede2cb', plank: '#cdbb98', rail: '#c97a52', railHi: '#e09a72', railLo: '#a85f3c', bolt: '#f3dcc8',
    block: '#b98560', blockTop: '#d0a27a', slope: '#9fd3f2', chevron: '#e9f6fd', slow: '#a07a5a', brass: '#efc15a', brassIn: '#fff1c9',
    confetti: ['#9bd583', '#7cc46a', '#f6d36b', '#e8694f', '#fffaf3'], floorStyle: 'tiles',
  }, look);

  // ---- sounds: a little watering-can trickle and a drip; a skipping garden tune for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.garden = { k: 1.6, play(v, LN, LI) {
      v.noise({ filter: 'bandpass', f: 2200, to: 1500, glide: 0.9, dur: 1.0, vol: 0.014, q: 0.7, attack: 0.3 });
      [0, 0.32].forEach((t, i) => v.bell({ at: 1.1 + t, f: i ? LN.G6 : LN.C7, vol: 0.016, parts: LI.celesta, len: 0.4, wet: 0.5 }));
    } };
    SND.EXTRA.tune.garden = (LN, LI) => ({ inst: 'celesta', notes: [[LN.G5, 0], [LN.A5, 0.16], [LN.B5, 0.32], [LN.D6, 0.5], [LN.B5, 0.68], [LN.G5, 0.84], [LN.A5, 1.02], [LN.C6, 1.2], [LN.B5, 1.38], [LN.A5, 1.56], [LN.G5, 1.9]],
      chords: [[0, [LN.G3, LN.D4]], [0.68, [LN.C4, LN.E4]], [1.38, [LN.D4, LN.A3]], [1.9, [LN.G3, LN.D4]]],
      extra: (v) => { for (let i = 0; i < 5; i++) v.bell({ at: 2.1 + i * 0.1, f: [LN.D7, LN.B6, LN.G6, LN.B6, LN.D7][i], vol: 0.03, parts: LI.glock, len: 0.4, wet: 0.45 }); } });
  }

  // ---- the world win: the watering can passes over two long beds; nine flowers grow up one by one, each with
  // its score on a leaf, and a beetle climbs onto each; then the sprinkler spins a shower of drops ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.1, GAP = 0.4, SHOWER = B0 + 9 * GAP + 0.4, FAN = SHOWER + 0.5, END = FAN + 3.3;
    const FL = ['a', 'b', 'c', 'b', 'a', 'c', 'a', 'b', 'c'], BT = ['a', 'b', 'c', 'c', 'a', 'b', 'b', 'c', 'a'];
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'garden', k, x, y, s, rot));
    const drops = Array.from({ length: 36 }, (_, i) => [((i * 97) % 360) / 360, ((i * 53) % 100) / 100]);
    return {
      END, FAN,
      cues: [
        ['can', 0.5, () => { SND().hit('splash', 160); }],
        ...Array.from({ length: 9 }, (_, i) => ['f' + i, B0 + i * GAP, () => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP + 0.32, () => { SND().hit('squish', 220); }]),
        ['shower', SHOWER, () => { SND().hit('splash', 420); SND().ding(0.1); SND().buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), px = (v) => v;
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        const rows = [[H * 0.56, 5], [H * 0.84, 4]], bw = Math.min(Wd * 0.94, 300 * s * 1.05);
        const up = 36 * (bw / 300) - 24 * s;   // the bed's soil line is 36 of its units above its feet: the flowers stand in the dirt, not on the planks
        // the watering can sweeps along each bed, a little ahead of the flowers
        const canP = (t - 0.6) / (9 * GAP + 0.6);   // past 1 the can has gone
        rows.forEach(([by, n], row) => {
          if (!spr('bed-big', Wd / 2, by, bw / 300)) { ctx.beginPath(); ctx.roundRect(Wd / 2 - bw / 2, by - 30 * s, bw, 30 * s, 8); ctx.fillStyle = '#8b5a3a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = '#c97a52'; ctx.fillRect(Wd / 2 - bw / 2, by - 10 * s, bw, 10 * s); ctx.strokeRect(Wd / 2 - bw / 2, by - 10 * s, bw, 10 * s); }
          for (let j = 0; j < n; j++) {
            const i = row ? 5 + j : j, x = Wd / 2 + (j - (n - 1) / 2) * (bw / 5.4), p = (t - (B0 + i * GAP)) / 0.6, g = ease(p);
            if (p <= 0) { ctx.beginPath(); ctx.moveTo(x, by - 26 * s - up); ctx.lineTo(x, by - 32 * s - up); ctx.strokeStyle = '#6fae55'; ctx.lineWidth = 3; ctx.stroke(); continue; }   // a sprout waiting
            const fs = s * 1.25, sway = st.reduced ? 0 : Math.sin(t * 1.6 + i) * 0.05;
            ctx.save(); ctx.translate(x, by - 24 * s - up); ctx.rotate(sway); ctx.scale(fs, fs * Math.max(0.05, g));
            if (!spr('flower-' + FL[i], 0, 0, 1)) {
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.strokeStyle = '#6fae55'; ctx.lineWidth = 4; ctx.stroke();
              const col = { a: '#f6d36b', b: '#fffaf3', c: '#e8694f' }[FL[i]];
              for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; circ(ctx, Math.cos(a) * 9, -54 + Math.sin(a) * 9, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); }
              circ(ctx, 0, -54, 6); ctx.fillStyle = '#c98a3f'; ctx.fill(); ctx.stroke();
            }
            // a beetle climbs the stem to sit on the flower's middle, swaying with it (drawn in the flower's own frame)
            const q = (t - (B0 + i * GAP + 0.32)) / 0.5;
            if (q > 0) { const u = ease(q), by2 = -6 - u * 38, k = (0.7 * s) / fs; ctx.save(); ctx.translate(0, by2); ctx.scale(k, k / Math.max(0.05, g)); if (!spr('beetle-front-' + BT[i], 0, 0, 1)) { ctx.translate(0, -9); beetleStand(ctx, 9, BT[i], false, px); } ctx.restore(); }
            ctx.restore();
            // the score on a leaf at the stem
            if (p > 0.5) { const lx = x + 15 * s, ly = by - 40 * s - up; if (!spr('leaf', lx, ly, 0.75 * s)) { ctx.beginPath(); ctx.ellipse(lx, ly, 13 * s, 9 * s, -0.4, 0, TAU); ctx.fillStyle = '#9bd583'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); } st.token(lx, ly, i, 9 * s); }
          }
          // the can for this row
          const rp = row ? (canP - 5 / 9) / (4 / 9) : canP / (5 / 9);
          if (rp > -0.1 && rp < 1.08) {
            const cx = Wd / 2 - bw / 2 + Math.min(1, Math.max(0, rp)) * bw, cy = by - 110 * s;
            if (!spr('watering-can', cx, cy, 1.2 * s, -0.3)) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.3); ctx.beginPath(); ctx.roundRect(-18 * s, -14 * s, 36 * s, 28 * s, 6); ctx.fillStyle = '#58b7e8'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore(); }
            ctx.fillStyle = '#9fd3f2'; for (let k = 0; k < 5; k++) { const dy = ((t * 120 + k * 17) % 70) * s; circ(ctx, cx + 16 * s + k * 2, cy + 12 * s + dy, 2.2 * s); ctx.fill(); }
          }
        });
        // the shower of drops to finish
        if (t > SHOWER) {
          const u = t - SHOWER;
          for (const [fx, fy] of drops) { const y = ((fy * H + u * 260 * s) % (H * 0.9)), x = fx * Wd; ctx.save(); ctx.globalAlpha = Math.min(1, u * 2) * 0.85; if (!spr('drop', x, y, 0.9 * s)) { ctx.beginPath(); ctx.ellipse(x, y, 3 * s, 4.5 * s, 0, 0, TAU); ctx.fillStyle = '#9fd3f2'; ctx.fill(); } ctx.restore(); }
        }
      },
    };
  }

  W.garden = {
    id: 'garden', order: 16, name: 'Greenhouse Garden', mapName: 'Greenhouse Garden', tag: 'beetles and blooms', caddie: 'snowpig', caddieLook: 'bell', sign: 'garden', header: 'img/garden/garden-header.svg',
    wall: { color: '#8cc47a', deep: '#74ad63', img: 'img/garden/garden-wall.svg' },
    hello: 'Welcome to the greenhouse! Snowball will hold the flag for you.',
    ace: 'A hole in one! Blooming lovely!', finish: 'Finish the greenhouse', sinkVoice: 'clink', rail: 'wood',
    cheers: ['Hooray!', 'Blooming lovely!', 'Into the pot!', 'What a putt!', 'Fresh as a daisy!'],
    dropLines: ['Oops! Here it is again.'],
    confetti: ['leaf', 'dot', 'leaf', 'star'],
    sounds: { pot: 'boing', sprinkler: 'knock', beetle: 'squish', mill: 'knock' }, amb: 'garden',
    win,
    holes: [
      { name: 'Seedlings', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Welcome to the greenhouse! Putt between the flower pots.',
        course: rect(76, 60, 284, 574),
        bumpers: [pot(128, 330), pot(234, 250), pot(170, 186)],
        decor: { props: [{ k: 'watering-can', x: 40, y: 420, s: 0.9 }] } },

      { name: 'Sprinkler', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The sprinkler turns round. Its spray pushes the ball along!',
        course: rect(70, 60, 290, 574),
        puffs: [sprinkler(180, 320, { len: 104, spin: 0.9 })], bumpers: [head(180, 320), pot(110, 190), pot(250, 190)],
        decor: { props: [{ k: 'seedlings', x: 324, y: 300, s: 0.8 }] } },

      { name: 'Beetle Walk', par: 2, tee: [180, 534], cup: [180, 104],
        tip: 'A beetle is out for a walk. Let it pass, then putt!',
        course: rect(66, 60, 294, 574),
        movers: [beetle(96, 320, 264, 320, { period: 6, color: 'a' })],
        bumpers: [pot(110, 190), pot(250, 190)],
        decor: { props: [{ k: 'mushroom', x: 36, y: 240, s: 1 }, { k: 'leaf', x: 326, y: 460, s: 0.9 }] } },

      { name: 'Soil Beds', par: 3, tee: [100, 540], cup: [96, 98],
        tip: 'Soft soil slows the ball. Find the path between the beds.',
        course: rect(60, 52, 300, 578),
        slow: [bed(60, 366, 196, 76), bed(104, 214, 196, 76)],
        bumpers: [pot(250, 470), pot(94, 320), pot(276, 300), pot(250, 150)],
        decor: { props: [{ k: 'trowel', x: 330, y: 470, s: 1, rot: 0.6 }] } },

      { name: 'Garden Hose', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'The hose nudges the ball sideways. Aim upstream!',
        course: rect(66, 52, 294, 578),
        slopes: [hose(66, 396, 228, 32, 420, 0), hose(66, 232, 228, 32, -420, 0)],
        bumpers: [pot(120, 320), pot(180, 320), pot(240, 320), pot(160, 160), pot(210, 160)],
        decor: { props: [{ k: 'watering-can', x: 34, y: 320, s: 0.85, flip: true }] } },

      { name: 'Beetle Parade', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'Three beetles on parade! Slip through between them.',
        course: rect(62, 52, 298, 578),
        movers: [beetle(92, 440, 268, 440, { period: 6, color: 'b' }), beetle(268, 330, 92, 330, { period: 5, color: 'a' }), beetle(92, 220, 268, 220, { period: 7, color: 'c', phase: 0.3 })],
        bumpers: [pot(120, 150), pot(240, 150), pot(180, 385), pot(180, 275)],
        decor: { props: [{ k: 'mushroom', x: 32, y: 330, s: 1 }] } },

      { name: 'Planter Maze', par: 3, tee: [100, 542], cup: [100, 96],
        tip: 'Wind round the long planters, or thread the gaps between the pots!',
        course: rect(60, 52, 300, 578),
        sugar: [planter(73, 430, 26), planter(173, 430, 118), planter(214, 300, 172), planter(73, 170, 26), planter(173, 170, 118)],
        bumpers: [pot(262, 500), pot(176, 372), pot(262, 236)],
        decor: { props: [{ k: 'seedlings', x: 330, y: 360, s: 0.8 }] } },

      // (2026-12-24) Snowball's windmill, in the place of "Two Sprinklers": the planter shuts the right side, so the way
      // up is past the turning sails. Par stays 2 (a straight putt goes in when the sails are clear), so saved scores keep their meaning.
      { name: 'Windmill', par: 2, tee: [108, 542], cup: [108, 94],
        tip: "Snowball's windmill! Its sails turn round. Slip through between them.",
        course: rect(60, 52, 300, 578),
        movers: sails(196, 318, { len: 104, speed: 0.6 }),
        sugar: [planter(258, 318, 84)],
        bumpers: [mill(196, 318), pot(246, 468), pot(232, 176)],
        decor: { props: [{ k: 'watering-can', x: 330, y: 420, s: 0.85 }, { k: 'seedlings', x: 30, y: 200, s: 0.8 }] } },

      { name: 'The Greenhouse', par: 4, tee: [180, 544], cup: [262, 92],
        tip: 'The whole greenhouse! Hose, beetles, soil and the sprinkler.',
        course: rect(58, 50, 302, 580),
        slopes: [hose(58, 452, 244, 28, -300, 0)],
        movers: [beetle(88, 380, 272, 380, { period: 6, color: 'c' })],
        slow: [bed(58, 186, 90, 64)],
        puffs: [sprinkler(200, 232, { len: 84, spin: 0.9 })],
        sugar: [planter(200, 306, 204), planter(140, 160, 164)],
        boosts: [turn(82, 250, Math.atan2(168 - 250, 262 - 82), 90), turn(262, 168, -Math.PI / 2, 20)],   // two wheels: across, then up to the cup (fair aces)
        bumpers: [head(200, 232), pot(276, 236), pot(110, 100)],
        decor: { props: [{ k: 'leaf', x: 30, y: 300, s: 0.9 }, { k: 'trowel', x: 330, y: 520, s: 1, rot: -0.5 }] } },
    ],
  };
})();
