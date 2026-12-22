/* Sparkle Swap (sparkle-swap): win screen. "Now" copies js/sound.js:S.win() as it is (a level or the
 * daily done); it's written for the game's own copy of the Sound Lab voice, so it ports directly.
 * The game is all gems: crystal clinks, celesta chimes climbing a scale, sparkles and rainbow sweeps,
 * in C. The new ones are a treasure chest spilling gems, a cathedral of ringing crystal, and jewel
 * fireworks.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // the game's crystal "clink" partials
  const GEM = [[1, 1, 0.16], [2.32, 0.5, 0.09], [4.1, 0.25, 0.05]];
  const clink = (v, at, f, vol) => v.bell({ at, f, vol, parts: GEM, wet: 0.3 });
  // a crystal bell: glassy partials, each a pair a hair apart so it shimmers as it rings
  const CRYSTAL = [[1, 1, 1.8], [2.32, 0.35, 0.9], [4.1, 0.15, 0.45], [6.4, 0.05, 0.22]];
  const crystal = (v, at, f, vol, len) => {
    v.bell({ at, f, vol: vol * 0.55, parts: CRYSTAL, len: len || 1, wet: 0.55, lp: 7000 });
    v.bell({ at, f: f + 1.3, vol: vol * 0.5, parts: CRYSTAL, len: (len || 1) * 0.9, wet: 0.55, lp: 7000 });
    v.noise({ at, filter: "highpass", f: 6000, dur: 0.03, vol: vol * 0.4, attack: 0.001 });
  };
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4200 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4200 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4200 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // a choir singing "aah": three throats a few cents apart, through the mouth's resonances
  function choir(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), mouth = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.35);
    g.gain.setValueAtTime(vol, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    [[730, 6, 1], [1090, 8, 0.55], [2440, 10, 0.15]].forEach(([fc, q, a]) => {
      const bp = c.createBiquadFilter(), ag = c.createGain();
      bp.type = "bandpass"; bp.frequency.value = fc; bp.Q.value = q; ag.gain.value = a;
      mouth.connect(bp).connect(ag).connect(g);
    });
    const body = c.createBiquadFilter(), bg = c.createGain();
    body.type = "lowpass"; body.frequency.value = 700; bg.gain.value = 0.3;
    mouth.connect(body).connect(bg).connect(g);
    [-8, 0, 7].forEach((cents, i) => {
      const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain();
      o.type = "sawtooth"; o.frequency.value = f; o.detune.value = cents;
      l.frequency.value = 4.6 + i * 0.5; lg.gain.value = f * 0.006;
      l.connect(lg).connect(o.frequency); o.connect(mouth);
      o.start(t); o.stop(t + dur + 0.05); l.start(t); l.stop(t + dur + 0.05);
    });
    v.out(g, 0.6);
  }
  // crackle: a burst of tiny pops (a fixed pattern, so every play is the same)
  const crackle = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) v.noise({ at: at + span * rnd(i + 100), f: 1800 + rnd(i + 200) * 2600, dur: 0.01 + rnd(i + 300) * 0.01, vol: vol * (0.6 + rnd(i + 400) * 0.4), q: 0.7, attack: 0.001, wet: 0.3 }); };
  // a firework: a rising whistle, then a soft boom and a burst of coloured chimes
  const rocket = (v, at, rise, notes, vol) => {
    v.tone({ at, f: 420, to: 1300, glide: rise, dur: rise + 0.02, vol: vol * 0.25, attack: rise * 0.6, wet: 0.3 });
    v.noise({ at, f: 900, to: 2600, glide: rise, q: 0.8, dur: rise, vol: vol * 0.3, attack: rise * 0.5 });
    const b = at + rise;
    v.noise({ at: b, filter: "lowpass", f: 200, dur: 0.25, vol: vol * 1.4, attack: 0.002, wet: 0.4 });
    v.tone({ at: b, f: 75, to: 45, glide: 0.3, dur: 0.4, vol: vol * 0.9, attack: 0.003 });
    crackle(v, b + 0.05, 14, 0.5, vol * 0.6);
    notes.forEach((f, i) => v.bell({ at: b + 0.03 + i * 0.04, f, vol: vol * 0.55, parts: INST.celesta, wet: 0.5 }));
  };

  window.SL_WINS.push({
    id: "sparkle-swap", name: "Sparkle Swap", emoji: "💎",
    note: "Plays when you finish a level or the daily board. Today it's a music-box run with a twinkle; the new ones are bigger treasure: a chest spilling gems, a cathedral of ringing crystal, and jewel fireworks.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A music-box run up to a little triangle sparkle", play: (v) => {
        [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.09, parts: INST.musicBox, wet: 0.35 }));
        [N.E7, N.B6, N.G7].forEach((f, i) => v.bell({ at: 0.5 + i * 0.07, f, vol: 0.035, parts: INST.triangle, len: 0.5, wet: 0.5 }));
      } },
      { id: "treasure-chest", name: "Treasure Chest", desc: "An old chest creaks open, gems pour out clinking, a choir sings 'aah' and it all sparkles", play: (v) => {
        v.tone({ f: 190, to: 115, glide: 0.42, dur: 0.46, vol: 0.035, type: "sawtooth", lp: 1300, attack: 0.04, vib: [33, 22] });
        v.noise({ at: 0.46, filter: "lowpass", f: 380, dur: 0.12, vol: 0.12, attack: 0.002 });
        v.tone({ at: 0.46, f: 140, to: 85, glide: 0.08, dur: 0.14, vol: 0.08, attack: 0.002 });
        const GEMS = [N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7];
        for (let i = 0; i < 36; i++) clink(v, 0.52 + 0.95 * Math.pow(i / 36, 1.2) + rnd(i) * 0.03, GEMS[Math.floor(rnd(i + 20) * GEMS.length)], 0.045 * (1 - i / 60));
        [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => choir(v, 0.55 + i * 0.04, f, 2.4, 0.09));
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.5 + i * 0.05, f, vol: 0.045, parts: INST.celesta, wet: 0.45 }));
        rbell(v, 1.5, N.C5, 0.03, 1);
        v.noise({ at: 1.5, filter: "highpass", f: 6500, dur: 1.0, vol: 0.03, attack: 0.15, wet: 0.5 });
        [N.E7, N.G7, N.C8].forEach((f, i) => v.bell({ at: 1.75 + i * 0.09, f, vol: 0.025, parts: INST.triangle, len: 0.6, wet: 0.55 }));
      } },
      { id: "crystal-cathedral", name: "Crystal Cathedral", desc: "A glass-harp chord blooms, crystal bells peal down from high to low, and a great crystal bell rings out", play: (v) => {
        [[N.C4, 0], [N.G4, 1.1], [N.E5, 0.7], [N.C6, 1.6]].forEach(([f, b]) => {
          v.tone({ f, dur: 3.0, vol: 0.03, attack: 0.5, wet: 0.7 });
          v.tone({ f: f + b, dur: 2.8, vol: 0.025, attack: 0.55, wet: 0.7 });
        });
        [N.C7, N.G6, N.E6, N.C6, N.G5, N.E5].forEach((f, i) => crystal(v, 0.3 + i * 0.16, f, 0.05, 0.8));
        crystal(v, 1.3, N.C5, 0.08, 1.4);
        rbell(v, 1.3, N.C4, 0.04, 1.1);
        [N.E6, N.G6, N.C7].forEach((f, i) => crystal(v, 1.32 + i * 0.04, f, 0.035, 1));
        v.noise({ at: 1.3, filter: "highpass", f: 6500, dur: 1.4, vol: 0.03, attack: 0.2, wet: 0.6 });
      } },
      { id: "jewel-fireworks", name: "Jewel Fireworks", desc: "Three rockets whistle up and burst into gem-coloured chimes, then a grand finale with crackles", play: (v) => {
        rocket(v, 0, 0.42, [N.C6, N.E6, N.G6], 0.07);
        rocket(v, 0.3, 0.45, [N.D6, N.F6, N.A6], 0.07);
        rocket(v, 0.6, 0.48, [N.E6, N.G6, N.B6, N.D7], 0.07);
        v.noise({ at: 1.55, filter: "lowpass", f: 180, dur: 0.35, vol: 0.14, attack: 0.002, wet: 0.4 });
        v.tone({ at: 1.55, f: 70, to: 42, glide: 0.4, dur: 0.55, vol: 0.09, attack: 0.003 });
        crackle(v, 1.6, 34, 1.0, 0.055);
        [N.C5, N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.58 + i * 0.035, f, vol: 0.045, parts: INST.glock, wet: 0.45 }));
        rbell(v, 1.58, N.C5, 0.035, 1);
        [N.G7, N.E7, N.C7, N.G6].forEach((f, i) => v.bell({ at: 1.95 + i * 0.1, f, vol: 0.02, parts: INST.triangle, len: 0.6, wet: 0.6 }));
      } },
    ],
  });
})();
