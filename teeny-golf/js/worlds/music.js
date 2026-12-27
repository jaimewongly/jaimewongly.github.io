// Music Room (world 18): Lion's music room, with his conductor's baton. Nine holes on a warm wooden floor: a run of
// piano keys in the floor that plays a note under the ball, xylophone bars that ring and give the ball a little
// boost along their arrow, a turning record that carries the ball round, swinging metronomes, drum bumpers that
// bounce, and the cup in the middle of a record label.
// This world brings its own look (KIT_ART.addWorld), sounds and win, so it lives in this one file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, turn } = window.TG_SHAPES;
  const PI = Math.PI, TAU = PI * 2, OUT = '#7a4e32';

  // ---- pieces ----
  // a run of n piano keys across the floor from x0 (each key a chime tile, 20 wide, 60 deep), notes climbing
  const keys = (x0, y, n, n0 = 0) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * 20, y, w: 20, h: 60, note: (n0 + i) % 9, key: true, run: x0 }));
  // a xylophone bar: roll over it and it rings and gives the ball a push along its arrow (ang: the push's way)
  const XY = ['xylo-a', 'xylo-b', 'xylo-c', 'xylo-d'];
  const bar = (cx, cy, ang = -PI / 2, o = {}) => {
    const across = Math.abs(Math.cos(ang)) > 0.7, w = across ? 22 : 80, h = across ? 80 : 22;
    return { x: cx - w / 2, y: cy - h / 2, w, h, ang, v: o.v || 150, note: o.note != null ? o.note : 4, k: XY[(o.c || 0) % 4] };
  };
  // the record: a turning deck that carries the ball round
  const record = (x, y, r = 80, spin = 0.8) => ({ type: 'platform', kind: 'record', x, y, r, spin });
  // a metronome arm swinging from its pivot (pointing up the screen at rest)
  const metro = (x, y, len = 96, o = {}) => ({ type: 'pendulum', kind: 'metronome', x, y, len, rod: 5, bob: 9, amp: o.amp || 0.75, base: o.base != null ? o.base : -PI / 2, period: o.period || 2.6, phase: o.phase || 0, e: o.e, bobE: o.bobE });
  const drum = (x, y) => ({ x, y, r: 17, kind: 'drum', feel: 'bouncy' });
  const rug = (x, y, s = 1) => ({ k: 'rug', x, y, s });

  // ---- the look (Mr. Picky 6's pieces in img/music/, with drawn stand-ins) ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const XYC = { 'xylo-a': '#f08a6c', 'xylo-b': '#f6d36b', 'xylo-c': '#6cc4b8', 'xylo-d': '#7fa6e0' };
  // a run of keys: the artist's six-key tile repeated across the run (or drawn keys)
  function keyRun(ctx, x0, y, n, T, px, L, lit) {
    const P0 = L.SP[T.id] && L.SP[T.id][lit ? 'keys-lit' : 'keys'];
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y, n * 20, 60); ctx.clip();
    if (P0) for (let x = x0; x < x0 + n * 20; x += 120) ctx.drawImage(P0.im, x, y, 120, 60);
    else {
      ctx.fillStyle = lit ? '#fbe3b0' : '#fffaf3'; ctx.fillRect(x0, y, n * 20, 60);
      ctx.strokeStyle = OUT; ctx.lineWidth = px(1.6);
      for (let i = 1; i < n; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 20, y); ctx.lineTo(x0 + i * 20, y + 60); ctx.stroke(); }
      if (!lit) { ctx.fillStyle = '#4a4040'; for (let i = 1; i < n; i++) if (i % 7 !== 3 && i % 7 !== 0) { ctx.beginPath(); ctx.roundRect(x0 + i * 20 - 6, y, 12, 36, [0, 0, 3, 3]); ctx.fill(); } }
    }
    ctx.restore();
    if (!lit) { ctx.beginPath(); ctx.rect(x0, y, n * 20, 60); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  const runsOf = (h) => { const R = {}; for (const tl of h.tiles) if (tl.key) { const r = R[tl.run + ',' + tl.y] = R[tl.run + ',' + tl.y] || { x0: tl.run, y: tl.y, n: 0 }; r.n++; } return Object.values(R); };
  function xylo(ctx, q, T, px, L) {
    const cx = q.x + q.w / 2, cy = q.y + q.h / 2, rot = q.ang + PI / 2;
    if (L.sp(ctx, T, q.k, cx, cy, 1, rot)) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    L.rrect(ctx, -40, -11, 80, 22, 8, XYC[q.k] || '#f6d36b', px);
    for (const x of [-30, 30]) { circ(ctx, x, 0, 3); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = px(1.4); ctx.strokeStyle = OUT; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, -5); ctx.lineTo(6, 4); ctx.lineWidth = px(2.4); ctx.strokeStyle = '#fffaf3'; ctx.stroke();
    ctx.restore();
  }
  const look = {
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, C, T, px, L) { L.disc(ctx, x, y, C + 14, '#4a4040', px); circ(ctx, x, y, C + 6); ctx.fillStyle = '#e8694f'; ctx.fill(); } },
    bumpers: {
      drum: { k: 'drum', d: 40, draw(ctx, c, r, T, px, st, L) { L.disc(ctx, 0, 0, r, '#e8694f', px, '#fff4dc'); circ(ctx, 0, 0, r * 0.2); ctx.fillStyle = '#efc15a'; ctx.fill(); } },
    },
    movers: {
      // the metronome's art stands up from its pivot: turn it to lie along the arm
      // a short arm (the Grand Finale's) is drawn at full thickness instead of shrinking the whole picture with it:
      // the gold rod as wide as it knocks, the red weight on its tip where the ball meets it, the brass pivot
      metronome: { k: (m) => (m.len >= 80 ? 'metronome' : null), d: 100, rot: PI / 2, draw(ctx, m, p, T, px) {
        const L = m.len;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.lineWidth = 9 + px(1); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#f5c84c'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L + 7, -10); ctx.lineTo(L + 7, 10); ctx.lineTo(L - 11, 7); ctx.lineTo(L - 11, -7); ctx.closePath();
        ctx.fillStyle = '#d9534f'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L + 2, -6); ctx.lineTo(L + 2, 6); ctx.lineWidth = px(1.6); ctx.strokeStyle = '#eb7c74'; ctx.stroke();
        circ(ctx, L - 4, 0, 2.2); ctx.fillStyle = '#ffe9a3'; ctx.fill();
        circ(ctx, 0, 0, 9); ctx.fillStyle = '#c98a5c'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, 0, 0, 3.4); ctx.fillStyle = '#f5c84c'; ctx.fill(); ctx.lineWidth = px(1.4); ctx.stroke(); } },
    },
    platforms: {
      record: { k: 'record', d: 94, draw(ctx, m, p, T, px, L) {
        L.disc(ctx, 0, 0, m.r, '#4a4040', px);
        ctx.strokeStyle = 'rgba(255,250,243,.18)'; ctx.lineWidth = px(1.4); for (let k = 0.45; k < 0.95; k += 0.12) { circ(ctx, 0, 0, m.r * k); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, 0, m.r * 0.8, -0.5, 0.4); ctx.strokeStyle = 'rgba(255,250,243,.45)'; ctx.lineWidth = px(3); ctx.stroke();
        circ(ctx, 0, 0, m.r * 0.32); ctx.fillStyle = '#e8694f'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, 0, 0, 4); ctx.fillStyle = '#fffaf3'; ctx.fill(); } },
    },
    // the rugs, the key runs and the xylophone bars, laid in the floor
    static(ctx, h, px, T, L) {
      for (const r of (h.decor && h.decor.rugs) || []) if (!L.sp(ctx, T, 'rug', r.x, r.y, r.s || 1)) { circ(ctx, r.x, r.y, 34 * (r.s || 1)); ctx.fillStyle = '#f6ead0'; ctx.fill(); }
      for (const run of runsOf(h)) keyRun(ctx, run.x0, run.y, run.n, T, px, L, false);
      for (const q of h.boosts) if (!q.turn) xylo(ctx, q, T, px, L);   // turn wheels are drawn by the shared floor pieces
      for (const a of (h.decor && h.decor.arms) || []) L.sp(ctx, T, 'arm', a.x, a.y, a.s || 1, a.rot || 0);
    },
    // a pressed key turns warm (the lit tile clipped to that key), a rung bar gives a little bounce
    live(ctx, S, px, reduced, T, L) {
      for (const tl of S.h.tiles) if (tl.key && tl.glow > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(1, tl.glow * 1.4); ctx.beginPath(); ctx.rect(tl.x, tl.y, tl.w, tl.h); ctx.clip();
        keyRun(ctx, tl.run, tl.y, Math.round((tl.x - tl.run) / 20) + 1, T, px, L, true);
        ctx.restore();
      }
      for (const q of S.h.boosts) if (q.glow > 0 && !q.turn) {
        const cx = q.x + q.w / 2, cy = q.y + q.h / 2, k = q.glow;
        ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.translate(cx, cy); ctx.rotate(q.ang + PI / 2);
        ctx.beginPath(); ctx.roundRect(-42, -13, 84, 26, 9); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.restore();
        q.glow = Math.max(0, q.glow - 0.03);
      }
    },
  };
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('music', {
    flag: '#d9534f', floor: '#d9a874', floor2: '#e6bb8c', plank: '#c08e5e', rail: '#a8744c', railHi: '#c79466', railLo: '#875a38', bolt: '#efc15a',
    block: '#8a5638', blockTop: '#a8744c', slope: '#d1a06c', chevron: '#b58552', slow: '#e9d3a8', brass: '#efc15a', brassIn: '#fff1c9',
    confetti: ['#efc15a', '#e8694f', '#6cc4b8', '#fffaf3', '#7fa6e0'], floorStyle: 'boards',
  }, look);

  // ---- sounds: a far-off piano phrase and a metronome tick; a little march for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.music = { k: 0.9, play(v, LN, LI) {
      [0, 0.5, 1.0].forEach((t) => v.noise({ at: t, filter: 'bandpass', f: 2400, dur: 0.025, vol: 0.012, q: 3 }));
      [[LN.E5, 1.3], [LN.G5, 1.5], [LN.C6, 1.7]].forEach(([f, t]) => v.bell({ at: t, f, vol: 0.02, parts: LI.musicBox, len: 0.8, wet: 0.5 }));
    } };
    SND.EXTRA.tune.music = (LN, LI) => ({ inst: 'musicBox', notes: [[LN.C5, 0], [LN.D5, 0.16], [LN.E5, 0.32], [LN.F5, 0.48], [LN.G5, 0.64], [LN.A5, 0.8], [LN.B5, 0.96], [LN.C6, 1.12], [LN.G5, 1.36], [LN.E5, 1.52], [LN.C6, 1.9]],
      chords: [[0, [LN.C4, LN.G4]], [0.64, [LN.F3, LN.C4]], [1.12, [LN.G3, LN.D4]], [1.9, [LN.C4, LN.E4, LN.G4]]],
      extra: (v) => [0, 0.12, 0.24].forEach((t, i) => v.bell({ at: 2.2 + t, f: [LN.C6, LN.E6, LN.G6][i], vol: 0.035, parts: LI.glock, len: 0.6, wet: 0.4 })) });
  }

  // ---- the world win: a tiny concert. Nine instruments step onto the stage one by one, each playing its note
  // of the tune and showing its score; then the whole band plays together and notes float up. ----
  function win() {
    const K = () => window.KIT_ART, SND = () => window.SND;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.0, GAP = 0.44, BAND = B0 + 9 * GAP + 0.3, FAN = BAND + 0.5, END = FAN + 3.4;
    const COL = ['#e8694f', '#d9a35c', '#efc15a', '#6cc4b8', '#4a4040', '#b8bfca', '#f6d36b', '#d9534f', '#efc15a'];
    let c0 = null; const spr = (k, x, y, s, rot) => !!(K() && K().sp(c0, 'music', k, x, y, s, rot));
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['i' + i, B0 + i * GAP + 0.3, () => { SND().note(i); SND().buzz(i === 8 ? 'medium' : 'light'); }]),
        ['band', BAND, () => { [0, 2, 4].forEach((n, j) => SND().note(n + j * 0)); SND().hit('boing', 400); SND().buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        c0 = ctx;
        const s = Math.min(Wd / 360, 1.5);
        st.sign(Wd / 2, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // two tiers of stage: four players behind, five in front
        const sw = Math.min(Wd * 0.94, 330 * s), ss = sw / 300, rows = [[H * 0.56, 4, [5, 6, 7, 8]], [H * 0.8, 5, [0, 1, 2, 3, 4]]];
        rows.forEach(([y, n], r) => { if (!spr('stage', Wd / 2, y + 52 * ss, ss * (r ? 1 : 0.86))) { const w = sw * (r ? 1 : 0.86); ctx.beginPath(); ctx.roundRect(Wd / 2 - w / 2, y, w, 52 * ss, 8); ctx.fillStyle = '#a8744c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = '#d9534f'; ctx.fillRect(Wd / 2 - w / 2 + 4, y + 18 * ss, w - 8, 14 * ss); } });
        const band = t > BAND ? Math.abs(Math.sin((t - BAND) * 5.2)) : 0;
        rows.forEach(([y, n, ids], r) => ids.forEach((i, j) => {
          const p = (t - (B0 + i * GAP)) / 0.45; if (p <= 0) return;
          const w = sw * (r ? 1 : 0.86), x = Wd / 2 + (j - (n - 1) / 2) * (w / (n + 0.4));
          const hop = p < 1 ? Math.sin(p * PI) * 26 * s : 0, play = (t - (B0 + i * GAP) - 0.3), bob = play > 0 && play < 0.4 ? Math.sin(play / 0.4 * PI) * 5 * s : band * 4 * s;
          const fromX = x + (j < n / 2 ? -1 : 1) * Wd * 0.6, xx = p < 1 ? fromX + (x - fromX) * ease(p) : x, is = 1.2 * s * Math.min(1.1, w / 300);
          const fy = y + 6 * ss - hop - bob;
          ctx.save(); ctx.translate(xx, fy); if (band) ctx.rotate(Math.sin((t - BAND) * 5.2 + i) * 0.06);
          if (!spr('inst-' + 'abcdefghi'[i], 0, 0, is)) { ctx.beginPath(); ctx.roundRect(-18 * is, -44 * is, 36 * is, 44 * is, 10 * is); ctx.fillStyle = COL[i]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
          ctx.restore();
          if (p > 0.8) st.token(x, y + 30 * ss * (r ? 1 : 0.86) + 4, i, 11 * s);
          // the note it plays floats up
          if (play > 0 && play < 1.6) { const q = play / 1.6; ctx.save(); ctx.globalAlpha = 1 - q; if (!spr('notes', x + 12 * s, fy - 62 * s - q * 40 * s, 0.8 * s)) { circ(ctx, x + 10 * s, fy - 60 * s - q * 40 * s, 5 * s); ctx.fillStyle = OUT; ctx.fill(); } ctx.restore(); }
        }));
        // the whole band plays: big notes drift up the screen
        if (t > BAND) for (let k = 0; k < 7; k++) {
          const q = ((t - BAND) * 0.35 + k / 7) % 1, x = Wd * (0.12 + 0.76 * ((k * 0.37) % 1)) + Math.sin((t + k) * 2) * 10 * s, y = H * (0.5 - q * 0.45);
          ctx.save(); ctx.globalAlpha = Math.min(1, (t - BAND) * 2) * (1 - q) * 0.9;
          if (!spr('note-big', x, y, 0.8 * s, Math.sin(t * 2 + k) * 0.2)) { circ(ctx, x, y, 7 * s); ctx.fillStyle = OUT; ctx.fill(); ctx.fillRect(x + 5 * s, y - 22 * s, 3 * s, 22 * s); }
          ctx.restore();
        }
      },
    };
  }

  W.music = {
    id: 'music', order: 18, name: 'Music Room', mapName: 'Music Room', tag: 'play a little tune', caddie: 'lion', sign: 'music', header: 'img/music/music-header.svg',
    wall: { color: '#b7795a', deep: '#9c6347', img: 'img/music/music-wall.svg' },
    hello: 'Welcome to the music room! Lion will hold the flag for you.',
    ace: 'A hole in one! Bravo!', finish: 'Finish the music room', sinkVoice: 'ting', rail: 'wood',
    cheers: ['Bravo!', 'What a tune!', 'Encore!', 'Lovely putt!', 'Music to my ears!'],
    dropLines: ['Oops! Here it is again.'],
    confetti: ['dot', 'star', 'dot', 'star'],
    sounds: { drum: 'boing', hand: 'knock', bob: 'ting' }, boardSound: 'thup', amb: 'music',
    win,
    holes: [
      { name: 'First Notes', par: 2, tee: [180, 530], cup: [180, 106],
        tip: 'Roll over the piano keys and hear them play!',
        course: rect(74, 60, 286, 574),
        tiles: keys(80, 300, 10),
        bumpers: [drum(124, 200), drum(238, 420)],
        decor: { rugs: [rug(180, 470)], props: [{ k: 'stand', x: 36, y: 420, s: 0.9 }] } },

      { name: 'Drum Roll', par: 2, tee: [180, 532], cup: [180, 104],
        tip: 'The drums are bouncy! Aim between them.',
        course: rect(68, 60, 292, 574),
        bumpers: [drum(130, 400), drum(232, 400), drum(180, 300), drum(110, 210), drum(250, 210)],
        decor: { props: [{ k: 'gramophone', x: 326, y: 300, s: 0.85 }] } },

      { name: 'Xylophone', par: 2, tee: [180, 534], cup: [180, 100],
        tip: 'The xylophone bars ring and give the ball a push!',
        course: rect(70, 60, 290, 574),
        boosts: [bar(130, 400, -PI / 2, { c: 0, note: 2 }), bar(230, 330, -PI / 2, { c: 1, note: 4 }), bar(140, 250, -PI / 2, { c: 2, note: 6 })],
        bumpers: [drum(250, 190)],
        decor: { rugs: [rug(180, 470, 1.2)], props: [{ k: 'notes', x: 36, y: 250, s: 1 }] } },

      { name: 'The Record', par: 2, tee: [180, 536], cup: [180, 96],
        tip: 'The record turns and carries the ball round. Time it!',
        course: rect(62, 52, 298, 578),
        movers: [record(180, 310, 84, 0.8)],
        bumpers: [drum(98, 470), drum(262, 470), drum(110, 150)],
        decor: { arms: [{ x: 282, y: 214, s: 0.9, rot: 0.35 }] } },

      { name: 'Metronome', par: 3, tee: [180, 538], cup: [180, 98],
        tip: 'Tick, tock! Slip past the metronome as it swings.',
        course: rect(64, 52, 296, 578),
        movers: [metro(180, 400, 104, { period: 2.6 })],
        tiles: keys(80, 160, 10, 2),
        bumpers: [drum(100, 250), drum(260, 250)],
        decor: { props: [{ k: 'stand', x: 330, y: 470, s: 0.9 }] } },

      { name: 'Scales', par: 3, tee: [96, 540], cup: [262, 100],
        tip: 'Up the keys, along the bar, and into the cup.',
        course: rect(60, 52, 300, 578),
        blocks: [rect(60, 300, 220, 318)],
        tiles: keys(72, 380, 6), boosts: [bar(258, 430, -PI / 2, { c: 3, note: 7, v: 170 }), bar(200, 220, 0, { c: 1, note: 5 })],
        bumpers: [drum(120, 200), drum(262, 330)],
        decor: { rugs: [rug(140, 480)], props: [{ k: 'gramophone', x: 30, y: 200, s: 0.8 }] } },

      { name: 'Two Metronomes', par: 3, tee: [180, 540], cup: [180, 96],
        tip: 'Two metronomes, ticking out of step. Find the gap!',
        course: rect(62, 52, 298, 578),
        movers: [metro(120, 440, 86, { period: 2.4 }), metro(240, 260, 86, { period: 2.4, phase: PI })],
        bumpers: [drum(250, 440), drum(110, 250)],
        decor: { props: [{ k: 'notes', x: 330, y: 330, s: 1 }] } },

      { name: 'Spin and Ring', par: 3, tee: [96, 542], cup: [262, 98],
        tip: 'Ring the bar, ride the record, then roll to the cup. Or let the two note wheels swing a bold putt round!',
        course: rect(58, 52, 302, 578),
        blocks: [rect(58, 400, 236, 416), rect(124, 176, 302, 192)],
        boosts: [bar(100, 470, 0, { c: 0, note: 3 }), { ...turn(268, 440, Math.atan2(-290, -176), 20, { mix: 0.15 }), note: 5 }, { ...turn(92, 150, Math.atan2(-52, 170), 20, { mix: 0.15 }), note: 7 }],
        movers: [record(190, 296, 70, -0.85)],
        tiles: keys(124, 110, 5, 4),
        bumpers: [drum(270, 520), drum(90, 250)],
        decor: { arms: [{ x: 282, y: 216, s: 0.8, rot: 0.3 }] } },

      // The metronome guards only the right of the gap, slowly, and knocks softly: there's always a clear lane by the
      // wall's end (Jaime took 21 strokes when its long arm swept the whole gap and bounced the ball far back, 2026-12-26)
      { name: 'Grand Finale', par: 4, tee: [110, 544], cup: [180, 90],
        tip: 'The whole band! Keys, a bar, the metronome and the record.',
        course: rect(56, 50, 304, 580),
        tiles: keys(66, 440, 12),
        blocks: [rect(56, 330, 204, 346)],
        boosts: [bar(270, 410, -PI / 2, { c: 2, note: 6 })],
        movers: [metro(302, 338, 40, { base: PI, amp: 0.42, period: 4, e: 0.25, bobE: 0.35 }), record(150, 220, 64, 0.9)],
        bumpers: [drum(260, 250), drum(270, 130), drum(90, 120)],
        decor: { rugs: [rug(236, 546, 0.85)], props: [{ k: 'stand', x: 332, y: 470, s: 0.85 }] } },   // the rug sits clear of the keys (golf audit: it hid under them)
    ],
  };
})();
