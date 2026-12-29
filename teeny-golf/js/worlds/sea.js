// Underwater Aquarium (world 15): Lenteja's aquarium, in her round diving helmet (she took over from Mochi, who retired on 2026-12-24). Nine holes on the sandy floor of a
// big friendly tank: bubble columns that lift the ball up the screen, currents that push it along, a giant clam that
// opens and shuts (roll through while it's open), fish swimming across (from Fish Tanks), coral and smooth rocks.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  // a bubble column: a strip that pushes the ball up the screen (bubbles rise from the stone at its foot)
  const bubbles = (x, y, w, h, f = 260) => ({ x, y, w, h, ax: 0, ay: -f, bubbles: true });
  // a current: a band of flowing water pushing the ball along (scrolling arrows)
  const current = (x, y, w, h, ax) => ({ x, y, w, h, ax, ay: 0, belt: true, k: 'current' });
  // a giant clam: shut (solid) for half its time, open (roll through) for the other half. squeeze: shutting on a ball in
  // its gap squirts the ball up or down out of the gap, never sideways into the reef (it used to leak into the rock)
  const clam = (x, y, period = 4, phase = 0) => ({ x, y, r: 21, kind: 'clam', feel: 'firm', period, up: 0.5, phase, squeeze: 'y' });
  // a fish swimming to and fro across a lane
  const fish = (ax, bx, y, o = {}) => ({ type: 'shuttle', kind: 'fish', color: o.color || 'a', ax, ay: y, bx, by: y, ang: 0, r: 14, len: 12, period: o.period || 5, hold: 0.1, phase: o.phase || 0, e: 0.6 });
  const coral = (x, y) => ({ x, y, r: 17, kind: 'coral', feel: 'bouncy' });
  const rock = (x, y) => ({ x, y, r: 15, kind: 'rock', feel: 'firm' });
  const weed = (x, y, w, h) => ({ x, y, w, h, fric: 300, drag: 2.0, weed: true });
  // a rocky wall across the tank, with a gap at gx (the clam sits in it)
  const reef = (y, gx, gw = 50, x0 = 60, x1 = 300) => [rect(x0, y - 10, gx - gw / 2, y + 10), rect(gx + gw / 2, y - 10, x1, y + 10)];

  // ---- the look (Mr. Picky 5's pieces in img/sea/, with drawn stand-ins) ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const FISH = { a: '#ff8a6e', b: '#f6d36b', c: '#8fd8bf' };
  function fishDraw(ctx, r, col, px) {   // a round chibi fish facing right
    ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(-r * 1.6, -r * 0.7); ctx.lineTo(-r * 1.6, r * 0.7); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.9, 0, 0, TAU); ctx.fill(); ctx.stroke();
    circ(ctx, r * 0.45, -r * 0.15, r * 0.16); ctx.fillStyle = OUT; ctx.fill();
  }
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) {
      ctx.beginPath(); ctx.arc(x, y, C + 13, PI * 0.1, PI * 0.9, true); ctx.closePath(); ctx.fillStyle = '#f7c59a'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + Math.sin(k * 0.45) * (C + 12), y - Math.cos(k * 0.45) * (C + 12)); ctx.lineWidth = px(1.4); ctx.stroke(); } } },
    slow: (s) => (s.weed ? 'seaweed-bed' : null),
    slowDraw(ctx, s, T, px) { ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 16); ctx.fillStyle = '#9bd583'; ctx.fill(); ctx.strokeStyle = 'rgba(122,78,50,.35)'; ctx.lineWidth = px(1.5); ctx.stroke(); },
    belt: 'current', beltRep: 48, beltCaps: false,
    bumpers: {
      clam: { k: (c, st) => (st.down ? 'clam-open' : 'clam'), d: 50, draw(ctx, c, r, T, px, st, L) {
        if (st.down) { [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * r * 0.95, 0, r * 0.55, r * 0.9, 0, 0, TAU); ctx.fillStyle = '#9fb7e0'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }); circ(ctx, 0, 0, r * 0.25); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.stroke(); return; }
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.9, 0, 0, TAU); ctx.fillStyle = '#9fb7e0'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.lineWidth = px(1.4); for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.lineTo(Math.sin(a) * r, -r * 0.8); ctx.stroke(); } } },
      coral: { k: 'coral', d: 40, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#ff9b7a', px); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; circ(ctx, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.18); ctx.fillStyle = '#ffd0b8'; ctx.fill(); } } },
      rock: { k: 'rock', d: 36, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#a7aeb8', px, '#bfc5cd'); } },
    },
    movers: {
      fish: { k: (m) => 'fish-' + (m.color || 'a'), d: 46, flip: true, draw(ctx, m, len, T, px) { fishDraw(ctx, m.r, FISH[m.color || 'a'], px); } },
    },
    // bubble columns: the artist's rising tile clipped to the strip, the bubbler stone at its foot
    live(ctx, S, px, reduced, T, L) {
      const t = reduced ? 0 : S.t;
      for (const s of S.h.slopes) if (s.bubbles) {
        ctx.save(); ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 10); ctx.clip();
        ctx.fillStyle = 'rgba(169,214,241,.45)'; ctx.fillRect(s.x, s.y, s.w, s.h);
        const P0 = L.SP[T.id] && L.SP[T.id].bubbles, off = (t * 40) % 96;
        if (P0) { const k = s.w / 48; for (let y = s.y + s.h + 96 * k - off * k; y > s.y - 96 * k; y -= 96 * k) ctx.drawImage(P0.im, s.x, y - 96 * k, s.w, 96 * k); }
        else for (let i = 0; i < 10; i++) { const y = s.y + s.h - ((i * 47 + t * 50) % s.h), x = s.x + s.w / 2 + Math.sin(i * 2.1 + t * 2) * s.w * 0.25; circ(ctx, x, y, 3 + (i % 3) * 1.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = px(1.8); ctx.stroke(); }
        ctx.restore();
        if (!L.sp(ctx, T, 'bubbler', s.x + s.w / 2, s.y + s.h - 4, s.w / 48)) { ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + s.h - 4, s.w * 0.4, 8, 0, 0, TAU); ctx.fillStyle = '#a7aeb8'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('sea', {
    flag: '#ff7f6e', floor: '#f1dfb6', floor2: '#f7ead0', plank: '#e2cc9c', rail: '#6fa6b8', railHi: '#8fc4d4', railLo: '#55889a', bolt: '#e6f6fb',
    block: '#b59a78', blockTop: '#cdb592', slope: '#cfe8f3', chevron: 'rgba(0,0,0,0)', slow: '#9bd583', brass: '#efc15a', brassIn: '#fff1c9', cup: '#3f5f6e',
    confetti: ['#8fd8bf', '#f6d36b', '#ff8a6e', '#fffaf3', '#8fc8ee'], floorStyle: 'tiles',
  }, look);

  // ---- sounds: soft bubbling and a deep, gentle hum; a floaty tune for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.sea = { k: 1.0, play(v, LN, LI) {
      for (let i = 0; i < 5; i++) v.tone({ at: i * 0.13, f: 500 + i * 90, to: 900 + i * 120, glide: 0.05, dur: 0.06, vol: 0.01, type: 'sine', wet: 0.6 });
      v.tone({ at: 0.8, f: LN.C4, dur: 1.2, vol: 0.008, type: 'sine', attack: 0.5, wet: 0.7, vib: [0.5, 2] });
    } };
    SND.EXTRA.tune.sea = (LN, LI) => ({ inst: 'celesta', notes: [[LN.D5, 0], [LN.F5, 0.18], [LN.A5, 0.36], [LN.C6, 0.54], [LN.A5, 0.72], [LN.G5, 0.9], [LN.F5, 1.08], [LN.A5, 1.26], [LN.E5, 1.44], [LN.D5, 1.62], [LN.A5, 1.9]],
      chords: [[0, [LN.D4, LN.A4]], [0.54, [LN.F3, LN.C4]], [1.08, [LN.Bb3, LN.F4]], [1.44, [LN.A3, LN.E4]], [1.9, [LN.D4, LN.A4]]],
      extra: (v) => { for (let i = 0; i < 6; i++) v.tone({ at: 2.1 + i * 0.1, f: 600 + i * 150, to: 1100 + i * 150, glide: 0.06, dur: 0.07, vol: 0.02, type: 'sine', wet: 0.5 }); } });
  }

  // ---- the world win: the big clam opens on its pearl; nine fish swim in, turn to face you and blow a bubble with
  // their score; then a stream of bubbles rises ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const OPEN = 0.9, F0 = 1.6, GAP = 0.42, RISE = F0 + 9 * GAP + 0.5, FAN = RISE + 0.4, END = FAN + 3.4;
    const COL = ['a', 'b', 'c'];
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'sea', k, x, y, s, rot));
    const rise = Array.from({ length: 30 }, (_, i) => [((i * 61) % 100) / 100, ((i * 29) % 100) / 100, 0.6 + ((i * 7) % 5) / 6]);
    return {
      END, FAN,
      cues: [
        ['open', OPEN, () => { SND().hit('splash', 300); SND().buzz('medium'); }],
        ...Array.from({ length: 9 }, (_, i) => ['f' + i, F0 + i * GAP + 0.35, () => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['rise', RISE, () => { SND().hit('whoosh', 260); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5), px = (v) => v;
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // the seabed: soft sand with a wavy edge, seaweed swaying at the sides, a rock, coral and a starfish on it
        const sb = H * 0.85;
        ctx.beginPath(); ctx.moveTo(-4, sb + 8 * s);
        for (let k = 0; k < 5; k++) { const x0 = (Wd + 8) * (k / 5) - 4, x1 = (Wd + 8) * ((k + 1) / 5) - 4; ctx.quadraticCurveTo((x0 + x1) / 2, sb + (k % 2 ? 16 : -6) * s, x1, sb + 8 * s); }
        ctx.lineTo(Wd + 4, H + 4); ctx.lineTo(-4, H + 4); ctx.closePath(); ctx.fillStyle = '#ecd8a8'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.fillStyle = '#dcc28a';
        for (const [fx, fy, r] of [[0.06, 0.93, 2.4], [0.18, 0.97, 2], [0.31, 0.9, 1.8], [0.7, 0.91, 2.2], [0.8, 0.97, 2], [0.93, 0.9, 1.8]]) { ctx.beginPath(); ctx.ellipse(fx * Wd, fy * H, r * 2 * s, r * s, 0, 0, TAU); ctx.fill(); }
        const sway = st.reduced ? 0 : Math.sin(t * 1.3) * 0.06;
        for (const [fx, k, a] of [[0.05, 1.5, 0], [0.15, 1.1, 1], [0.86, 1.25, 2], [0.96, 1.6, 3]]) spr('seaweed', fx * Wd, sb + 14 * s, k * s, sway * (a % 2 ? -1 : 1));
        spr('rock', Wd * 0.19, H * 0.93, 1.3 * s); spr('coral', Wd * 0.8, H * 0.9, 1.1 * s); spr('starfish', Wd * 0.1, H * 0.95, 0.9 * s, 0.3);
        // the big clam at the bottom, opening on its pearl
        const open = t > OPEN, cy = H * 0.95;
        if (!spr(open ? 'clam-big-open' : 'clam-big', Wd / 2, cy, 1.4 * s)) {
          const w = 160 * 1.4 * s;
          ctx.beginPath(); ctx.ellipse(Wd / 2, cy - 30 * s, w / 2, 40 * s, 0, 0, PI); ctx.fillStyle = '#9fb7e0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
          if (open) { ctx.beginPath(); ctx.ellipse(Wd / 2, cy - 60 * s, w / 2, 50 * s, 0, PI, TAU); ctx.fill(); ctx.stroke(); circ(ctx, Wd / 2, cy - 40 * s, 18 * s); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.stroke(); }
        }
        // nine fish swim in (rows of three), then turn to face you and blow a bubble with the score
        for (let i = 0; i < 9; i++) {
          const p = (t - (F0 + i * GAP)) / 0.5; if (p <= 0) continue;
          const row = Math.floor(i / 3), col = i % 3, side = row % 2 ? 1 : -1;
          const tx = Wd / 2 + (col - 1) * Wd * 0.28, ty = H * (0.26 + row * 0.17) + Math.sin(t * 2 + i) * 4 * s;
          const u = ease(p), x = tx + side * Wd * 0.75 * (1 - u), front = p > 1, c = COL[i % 3];
          const bob = Math.sin(t * 3 + i * 1.7) * 2;
          if (front) { if (!spr('fish-front-' + c, x, ty + bob, 0.9 * s)) { circ(ctx, x, ty + bob, 22 * s); ctx.fillStyle = { a: '#ff8a6e', b: '#f6d36b', c: '#8fd8bf' }[c]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, x - 7 * s, ty + bob - 3 * s, 3 * s); circ(ctx, x + 7 * s, ty + bob - 3 * s, 3 * s); ctx.fillStyle = OUT; ctx.fill(); } }
          else { ctx.save(); ctx.translate(x, ty + bob); ctx.scale(-side, 1); if (!spr('fish-' + c, 0, 0, 1.1 * s)) fishDraw(ctx, 16 * s, { a: '#ff8a6e', b: '#f6d36b', c: '#8fd8bf' }[c], px); ctx.restore(); }
          if (p > 1.2) { const q = Math.min(1, (p - 1.2) / 0.6), by = ty - 34 * s - q * 6 * s; ctx.save(); ctx.globalAlpha = 0.9; if (!spr('bubble', x, by, 1.6 * s * q)) { circ(ctx, x, by, 15 * s * q); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke(); } ctx.restore(); if (q > 0.6) st.token(x, by, i, 10 * s); }
        }
        // the finale: a stream of bubbles rises out of the clam
        if (t > RISE) for (const [fx, fy, sp0] of rise) {
          const q = (t - RISE) * sp0 * 0.5 + fy * 0.2; if (q > 1.4) continue;
          const x = Wd / 2 + (fx - 0.5) * 160 * s + Math.sin(t * 3 + fx * 9) * 10, y = cy - 60 * s - q * H * 0.9;
          ctx.save(); ctx.globalAlpha = Math.max(0, 0.9 - q * 0.5); if (!spr('bubble', x, y, (0.6 + sp0 * 0.5) * s)) { circ(ctx, x, y, 6 * s * sp0); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore();
        }
      },
    };
  }

  W.sea = {
    id: 'sea', order: 15, name: 'Underwater Aquarium', mapName: 'Aquarium', tag: 'bubbles, currents and fish', caddie: 'lenteja', caddieArt: 'img/sea/lenteja-sea-win.svg', sign: 'sea', header: 'img/sea/sea-header.svg',
    wall: { color: '#5fa8c4', deep: '#4d93ae', img: 'img/sea/sea-wall.svg' },
    hello: 'Welcome to the aquarium! Lenteja will hold the flag for you.',
    ace: 'A hole in one! Fin-tastic!', finish: 'Finish the aquarium', sinkVoice: 'bell', rail: 'soft',
    cheers: ['Hooray!', 'Fin-tastic!', 'Into the shell!', 'Lovely putt!', 'Bubbly!'],
    dropLines: ['Oops! Here it is again.'],
    confetti: ['dot', 'dot', 'star', 'dot'],
    sounds: { clam: 'knock', coral: 'boing', rock: 'thup', fish: 'squish' }, boardSound: 'thup', amb: 'sea',
    win,
    holes: [
      { name: 'Sandy Floor', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Welcome to the tank! Putt past the coral.',
        course: rect(76, 60, 284, 574),
        bumpers: [coral(130, 340), rock(232, 250), coral(176, 190)],
        decor: { props: [{ k: 'starfish', x: 40, y: 400, s: 0.9 }] } },

      { name: 'Bubble Column', par: 2, tee: [130, 532], cup: [240, 110],
        tip: 'The bubbles lift the ball up. Let them carry it!',
        course: rect(70, 60, 290, 574),
        slopes: [bubbles(156, 150, 48, 300)],
        bumpers: [rock(110, 200), coral(250, 330)],
        decor: { props: [{ k: 'seaweed', x: 324, y: 300, s: 0.9 }] } },

      { name: 'The Current', par: 2, tee: [100, 534], cup: [180, 104],
        tip: 'The current pushes the ball right. Aim upstream!',
        course: rect(66, 60, 294, 574),
        slopes: [current(66, 290, 228, 64, 260)],
        bumpers: [coral(250, 200), rock(120, 190)],
        decor: { props: [{ k: 'treasure', x: 34, y: 470, s: 0.8 }] } },

      { name: 'Giant Clam', par: 3, tee: [180, 536], cup: [180, 100],
        tip: 'The clam opens and shuts. Roll through while it is open!',
        course: rect(64, 52, 296, 578),
        blocks: reef(310, 180),
        bumpers: [clam(180, 310, 4), coral(110, 450), coral(250, 450), rock(240, 180)],
        decor: { props: [{ k: 'starfish', x: 328, y: 260, s: 0.9 }] } },

      { name: 'Fish School', par: 2, tee: [180, 540], cup: [180, 98],
        tip: 'Fish swim across. Wait for a gap, then go!',
        course: rect(60, 52, 300, 578),
        movers: [fish(90, 270, 420, { color: 'a', period: 4.6 }), fish(270, 90, 310, { color: 'b', period: 4.0, phase: 0.3 }), fish(90, 270, 200, { color: 'c', period: 5.2, phase: 0.6 })],
        bumpers: [rock(260, 500), coral(100, 140)],
        decor: { props: [{ k: 'seaweed', x: 32, y: 330, s: 0.9 }] } },

      { name: 'Seaweed Bed', par: 3, tee: [100, 540], cup: [262, 100],
        tip: 'Seaweed slows the ball. Ride the bubbles past it!',
        course: rect(66, 52, 294, 578),
        slow: [weed(76, 300, 140, 90), weed(150, 160, 134, 70)],
        slopes: [bubbles(232, 210, 46, 260)],
        bumpers: [coral(165, 485), rock(120, 230)],
        decor: { props: [{ k: 'treasure', x: 330, y: 470, s: 0.8 }] } },

      { name: 'Two Currents', par: 2, tee: [252, 540], cup: [104, 100],
        tip: 'Two currents, flowing opposite ways. Lean into each!',
        course: rect(62, 52, 298, 578),
        slopes: [current(62, 390, 236, 56, 240), current(62, 220, 236, 56, -168)],
        bumpers: [coral(150, 480), rock(110, 310), rock(220, 300), coral(170, 150), rock(250, 170)],
        decor: { props: [{ k: 'starfish', x: 32, y: 300, s: 0.9 }] } },

      { name: 'Clam Gate', par: 4, tee: [100, 540], cup: [262, 100],
        tip: 'Two clams, taking turns. Roll through the open one!',
        course: rect(60, 52, 300, 578),
        blocks: [...reef(420, 120), ...reef(230, 240)],
        bumpers: [clam(120, 420, 4), clam(240, 230, 4, 0.5), coral(240, 330), rock(110, 150)],
        decor: { props: [{ k: 'seaweed', x: 330, y: 330, s: 0.9 }] } },

      { name: 'Deep Reef', par: 4, tee: [180, 542], cup: [180, 90],
        tip: 'The whole reef! Current, fish, then the clam.',
        course: rect(58, 50, 302, 580),
        slopes: [current(58, 430, 244, 56, 230)],
        blocks: reef(200, 180),
        movers: [fish(90, 270, 320, { color: 'b', period: 4.4 })],
        bumpers: [clam(180, 200, 4.4), coral(100, 280), coral(260, 130), rock(110, 120)],
        decor: { props: [{ k: 'treasure', x: 332, y: 500, s: 0.75 }] } },
    ],
  };
})();
