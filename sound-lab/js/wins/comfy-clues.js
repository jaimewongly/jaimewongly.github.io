/* Comfy Clues (plain-crossword): win screen. "Now" copies js/game.js:sfx.win as it is in the game today
 * (a placeholder: seven soft triangle notes through the game's own output chain).
 * The game is a bookshop nook (teal and mustard, a shelf of books, coffee and cookies) hosted by Leelee,
 * the panda from Dim Sums. So the new options are bookish and warm: a typewriter's bell, a grand piano,
 * and Leelee's own gong (the one Jaime loved in Dim Sums), gentled for a bookshop, with pages fluttering. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's output chain today: master 0.4346, a gentle compressor, then a safety limiter
  function chain(v) {
    const c = v.ctx, m = c.createGain(), comp = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(), out = c.createGain();
    m.gain.value = 0.4346;
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    m.connect(comp).connect(lim).connect(out); v.out(out);
    return m;
  }
  // the game's tone(freq, start, dur, type, vol), as it is
  function gameTone(v, m, freq, start, dur, type, vol) {
    const c = v.ctx, t = v.t0 + start, o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(m); o.start(t); o.stop(t + dur + 0.05);
  }

  const LP = 3600;
  // a struck bell whose partials come in pairs a hair apart, so they beat as a real bell does (as in Dim Sums)
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // Leelee's gong from Dim Sums: after the strike its high partials bloom in slowly and a shimmer swells
  const GONG = [[1, 1, 4], [1.47, 0.55, 3], [2.09, 0.4, 2.2], [2.56, 0.28, 1.6], [3.12, 0.18, 1.2], [3.9, 0.1, 0.8]];
  const BLOOM = [2.31, 2.72, 3.17, 3.56, 4.03, 4.61, 5.28, 6.07, 7.04, 8.19];
  function bigGong(v, at, f, vol) {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.97, glide: d * 0.8, dur: d * 1.4, vol: vol * a, attack: 0.02, wet: 0.65, lp: 3200 }));
    BLOOM.forEach((r, i) => v.tone({ at: at + 0.05, f: f * r, to: f * r * 0.985, glide: 2, dur: 2.6 - i * 0.12, vol: vol * (0.16 - i * 0.01), attack: 0.25 + i * 0.07, wet: 0.7, lp: 3200 }));
    v.noise({ at: at + 0.05, f: 2600, to: 1400, glide: 2.2, dur: 2.6, vol: vol * 0.35, q: 0.6, attack: 0.55, wet: 0.7 });
    v.noise({ at, filter: "lowpass", f: 260, dur: 0.14, vol: vol * 0.9, attack: 0.002 });
    v.tone({ at, f: 62, to: 48, glide: 0.4, dur: 0.6, vol: vol * 0.6, attack: 0.004 });
  }
  // a grand piano note: ringing harmonics, a second string a hair sharp, and a soft hammer
  const PIANO = [[1, 1, 1.8], [2, 0.5, 1.0], [3, 0.22, 0.6], [4, 0.12, 0.35], [5, 0.06, 0.25], [6, 0.03, 0.15]];
  function piano(v, at, f, vol, len) {
    len = len || 1;
    v.bell({ at, f, vol, parts: PIANO, len, lp: 4200, wet: 0.35, attack: 0.003 });
    v.tone({ at, f: f * 1.0012, dur: 1.6 * len, vol: vol * 0.4, attack: 0.003, wet: 0.35 });
    v.noise({ at, filter: "lowpass", f: 1500, dur: 0.02, vol: vol * 0.3, attack: 0.001 });
  }
  // pages riffling: a flurry of soft paper flicks that speeds up, then slows (a fixed pattern)
  function pages(v, at, n, span, vol) {
    for (let i = 0; i < n; i++) {
      const x = i / n, t = at + span * (x - 0.25 * x * (1 - x));
      v.noise({ at: t, f: 1800 + ((i * 523) % 1400), dur: 0.02 + ((i * 7) % 5) / 400, vol: vol * (0.6 + ((i * 31) % 40) / 100), q: 0.8, attack: 0.003, wet: 0.2 });
    }
    v.noise({ at, f: 1200, to: 2600, dur: span, vol: vol * 0.4, q: 0.5, attack: span * 0.4 });
  }
  // a typewriter key: a clack with a little wooden thunk under it
  const clack = (v, at, vol) => { v.noise({ at, f: 3200, q: 1.5, dur: 0.018, vol, attack: 0.001 }); v.tone({ at, f: 190, to: 140, dur: 0.035, vol: vol * 0.7, type: "triangle", attack: 0.001 }); };

  window.SL_WINS.push({
    id: "comfy-clues", name: "Comfy Clues", emoji: "📚",
    note: "The last letter goes in, the grid glows, letter tiles burst out and Leelee waves her pencil: 'All filled in!' Today it plays a placeholder. The new options suit a cozy bookshop: a typewriter's bell, a grand piano, and Leelee's gong from Dim Sums with pages fluttering.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A placeholder: seven soft triangle notes going up and down a C chord", play: (v) => {
        const m = chain(v);
        [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => gameTone(v, m, f, i * 0.13, 0.35, "triangle", 0.07));
      } },

      { id: "typewriter-ding", name: "Typewriter Ding", desc: "A happy rattle of typewriter keys, the carriage zips back, DING!, then a warm piano chord and a harp run", play: (v) => {
        // the keys: quick and eager, speeding up
        [0, 0.09, 0.17, 0.24, 0.3, 0.355, 0.405, 0.45, 0.49, 0.525].forEach((at, i) => clack(v, at, 0.07 + (i % 3) * 0.01));
        // the carriage return: a ratchety zip across, then a thump at the end
        for (let i = 0; i < 12; i++) v.noise({ at: 0.6 + i * 0.022, f: 2200 + i * 60, q: 2, dur: 0.012, vol: 0.03, attack: 0.001 });
        v.noise({ at: 0.6, f: 700, to: 1800, dur: 0.28, vol: 0.04, q: 0.7, attack: 0.05 });
        clack(v, 0.88, 0.09);
        // DING! The typewriter's bell, bright and long
        rbell(v, 0.9, N.G6, 0.07, 0.8);
        // a warm piano chord under the ring, and a harp run up to the top
        [N.C3, N.G3, N.C4, N.E4, N.G4, N.C5].forEach((f, i) => piano(v, 1.05 + i * 0.025, f, i < 2 ? 0.06 : 0.04, 1.3));
        ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6"].forEach((n, i) => v.bell({ at: 1.15 + i * 0.06, f: N[n], vol: 0.04, parts: INST.harp, wet: 0.45 }));
        rbell(v, 1.75, N.C6, 0.05, 0.9);
      } },

      { id: "grand-piano", name: "Grand Piano Flourish", desc: "A sweeping piano run up the keys, a big rolled chord with a deep bass, then a little 'ta-da' tune on top", play: (v) => {
        // the sweep: a glissando up two octaves of C major
        ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6"].forEach((n, i) => piano(v, i * 0.035, N[n], 0.03 + i * 0.002, 0.5));
        // the big chord: a deep octave in the bass and a rolled chord above
        piano(v, 0.58, N.C2, 0.09, 1.8); piano(v, 0.58, N.C3, 0.07, 1.8);
        [N.G3, N.C4, N.E4, N.G4, N.C5, N.E5].forEach((f, i) => piano(v, 0.6 + i * 0.03, f, 0.045, 1.6));
        // the ta-da: a little tune that lands on a high C
        [["E5", 1.15, 0.05], ["G5", 1.3, 0.05], ["A5", 1.45, 0.05], ["G5", 1.6, 0.045], ["C6", 1.8, 0.065]].forEach(([n, at, vol]) => piano(v, at, N[n], vol, 1.1));
        [N.F3, N.A3, N.C4, N.F4].forEach((f) => piano(v, 1.15, f, 0.03, 0.8));
        [N.C3, N.E4, N.G4, N.C5].forEach((f) => piano(v, 1.8, f, 0.04, 1.6));
        piano(v, 1.8, N.C2, 0.06, 1.8);
        v.bell({ at: 1.8, f: N.C7, vol: 0.025, parts: INST.celesta, wet: 0.5 });
      } },

      { id: "leelee-gong", name: "Leelee's Gong", desc: "Leelee's blooming gong from Dim Sums, pages fluttering like applause, real bells ringing up and the bookshop door bell jingling", play: (v) => {
        bigGong(v, 0, N.C3, 0.085);
        pages(v, 0.3, 26, 0.8, 0.05);
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => rbell(v, 0.5 + i * 0.13, f, 0.038, 0.7));
        rbell(v, 1.35, N.C4, 0.06);
        // the shop door bell, swinging on its spring
        [[N.E6, 1.55], [N.G6, 1.64], [N.E6, 1.73], [N.G6, 1.82], [N.E6, 1.95]].forEach(([f, at], i) => v.bell({ at, f, vol: 0.03 - i * 0.004, parts: INST.triangle, len: 0.6, wet: 0.45 }));
      } },
    ],
  });
})();
