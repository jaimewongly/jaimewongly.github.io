/* Sunny Stacks (word-grid): win screen. "Now" copies js/sound.js:Sound.twinkle(), what the win card
 * plays when a round ends; Sound.best() (a little music-box "ta-da") plays instead on a new best, so
 * it's here too. Both use the game's own Sound Lab voice, so they port as they are.
 * The game is a sunny library: a front-desk bell, a music box, a stamp on the library card. The new
 * ones build on those.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's front-desk bell
  const deskBell = (v, at, f, vol) => v.bell({ at, f: f || N.E6, vol: vol || 0.1, parts: INST.triangle, len: 0.8, wet: 0.3 });
  const box = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.06, parts: INST.musicBox, wet: 0.4 });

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
    g.gain.exponentialRampToValueAtTime(vol, t + 0.3);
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
  // pages riffling: a quick flurry of tiny paper flicks
  const pages = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) v.noise({ at: at + span * i / n + ((i * 37) % 10) / 1000, f: 3600 - i * 40, to: 2000, glide: 0.03, q: 1.1, dur: 0.03, vol: vol * (0.7 + ((i * 29) % 30) / 100), attack: 0.002, wet: 0.15 }); };

  window.SL_WINS.push({
    id: "sunny-stacks", name: "Sunny Stacks", emoji: "📚",
    note: "Plays as the win card opens after a round: a soft twinkle, or a music-box 'ta-da' on a new best. The new ones are a proper library celebration: Sunny's sunshine, the stamp and the desk bells, and the reading-room clock.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Three soft, high triangle twinkles", play: (v) => {
        [N.B6, N.E7, N.Gb7].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.035, parts: INST.triangle, len: 0.6, wet: 0.5 }));
      } },
      { id: "now-best", name: "Today's new best", desc: "The music-box 'ta-da' the win card plays instead when you beat your best", play: (v) => {
        [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: [0, 0.1, 0.2, 0.34, 0.34][i], f, vol: i === 3 ? 0.03 : 0.06, parts: INST.musicBox, wet: 0.4 }));
      } },
      { id: "sunbeam-chorus", name: "Sunbeam Chorus", desc: "A harp sweeps up, a warm choir sings 'aah' like the sun coming out, and the desk bells ring on top", play: (v) => {
        [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: i * 0.04, f, vol: 0.05, parts: INST.harp, wet: 0.4 }));
        v.tone({ at: 0.45, f: N.C3, dur: 2.6, vol: 0.06, attack: 0.3, wet: 0.4 });
        [N.C4, N.E4, N.G4, N.D5].forEach((f, i) => choir(v, 0.45 + i * 0.04, f, 2.4, 0.1));
        [[N.E6, 0.75], [N.G6, 0.9], [N.C7, 1.05]].forEach(([f, at]) => deskBell(v, at, f, 0.07));
        [N.E7, N.G7, N.C8].forEach((f, i) => box(v, 1.4 + i * 0.09, f, 0.025));
      } },
      { id: "stamp-of-approval", name: "Stamp of Approval", desc: "A big stamp on the library card, the pages riffle, then the desk bells ring up into a music-box chord", play: (v) => {
        v.tone({ f: 420, to: 180, glide: 0.09, dur: 0.16, vol: 0.16, attack: 0.002 });
        v.noise({ filter: "lowpass", f: 900, dur: 0.08, vol: 0.14, attack: 0.001 });
        v.noise({ f: 1500, dur: 0.06, vol: 0.1, q: 1, attack: 0.001 });
        pages(v, 0.2, 18, 0.5, 0.05);
        [[N.C6, 0.78], [N.E6, 0.9], [N.G6, 1.02]].forEach(([f, at]) => deskBell(v, at, f, 0.08));
        [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => box(v, 1.2 + i * 0.06, f, 0.05));
        rbell(v, 1.55, N.C5, 0.04, 0.9);
        [N.C6, N.E6, N.G6].forEach((f) => deskBell(v, 1.56, f, 0.06));
        [N.E6, N.G6, N.C7].forEach((f, i) => box(v, 1.56 + i * 0.03, f, 0.045));
      } },
      { id: "stamp-and-twinkle", name: "Stamp and Twinkle (Jaime's pick)", desc: "Stamp of Approval's stamp and riffling pages, then today's three soft twinkles, with no desk bells or music box", play: (v) => {
        v.tone({ f: 420, to: 180, glide: 0.09, dur: 0.16, vol: 0.16, attack: 0.002 });
        v.noise({ filter: "lowpass", f: 900, dur: 0.08, vol: 0.14, attack: 0.001 });
        v.noise({ f: 1500, dur: 0.06, vol: 0.1, q: 1, attack: 0.001 });
        pages(v, 0.2, 18, 0.5, 0.05);
        [N.B6, N.E7, N.Gb7].forEach((f, i) => v.bell({ at: 0.8 + i * 0.09, f, vol: 0.035, parts: INST.triangle, len: 0.6, wet: 0.5 }));
      } },
      { id: "clock-chimes", name: "Reading-Room Clock", desc: "The library clock plays its chime tune on big tubular bells, then a deep bong and a sparkle", play: (v) => {
        [N.E5, N.C5, N.D5, N.G4].forEach((f, i) => rbell(v, i * 0.2, f, 0.04, 0.6));
        [N.G4, N.D5, N.E5, N.C5].forEach((f, i) => rbell(v, 0.88 + i * 0.2, f, 0.04, i === 3 ? 1 : 0.6));
        rbell(v, 1.75, N.C3, 0.08, 1.1);
        v.noise({ at: 1.75, filter: "lowpass", f: 260, dur: 0.14, vol: 0.06, attack: 0.002 });
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => box(v, 1.85 + i * 0.07, f, 0.05));
        deskBell(v, 2.15, N.E6, 0.06);
      } },
    ],
  });
})();
