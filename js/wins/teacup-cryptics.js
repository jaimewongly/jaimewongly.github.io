/* Teacup Cryptics (cryptic-crosswords): win screen. "Now" copies js/game.js:sfx.win() ("Teatime Waltz")
 * as it is: a music-box waltz through the game's own copy of the Sound Lab voice, so it ports directly.
 * The game is a tea party with Rosie the teapot: porcelain clinks, tea pouring, a spoon stirring, and
 * a music box, in C. The new ones are the waltz with a whole little band, a singing kettle that pours
 * a round for everyone, and a cuckoo clock calling teatime.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---- the game's own tea-party sounds, as they are ----
  const CUP = [[1, 1, 0.22], [2.32, 0.45, 0.12], [4.25, 0.2, 0.06], [6.7, 0.08, 0.035]];
  const MUSICBOX = [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]];
  const touch = (v, at, vol, f) => v.noise({ at, f: f || 6500, q: 1.5, dur: 0.012, vol, attack: 0.001 });
  const clink = (v, at, f, vol, wet, len) => { touch(v, at, vol * 0.5); v.bell({ at, f, vol, parts: CUP, attack: 0.0015, wet: wet == null ? 0.15 : wet, lp: 9000, len: len || 1 }); };
  const pour = (v, at, dur, vol, from, to) => {
    v.noise({ at, f: from || 650, to: to || 1500, glide: dur, q: 3.2, dur, vol, attack: 0.05, wet: 0.2 });
    v.noise({ at, filter: "lowpass", f: 900, dur: dur * 0.9, vol: vol * 0.45, attack: 0.04 });
    const n = Math.round(dur / 0.07);
    for (let i = 0; i < n; i++) {
      const f = 420 + (i / n) * 380 + ((i * 137) % 90);
      v.tone({ at: at + 0.03 + i * 0.07 + ((i * 53) % 20) / 1000, f, to: f * 1.35, glide: 0.035, dur: 0.05, vol: vol * 0.35, attack: 0.004, lp: 2400 });
    }
  };
  const box = (v, notes, vol, wet) => notes.forEach(([f, at, mul]) => v.bell({ at, f, vol: vol * (mul || 1), parts: MUSICBOX, wet: wet || 0.35 }));
  const WALTZ = [[N.G5, 0], [N.E6, 0.2], [N.D6, 0.4], [N.C6, 0.6], [N.D6, 0.8], [N.E6, 1.0], [N.G5, 1.2], [N.A5, 1.4], [N.B5, 1.6], [N.C6, 1.85], [N.E6, 1.85, 0.6], [N.G6, 1.85, 0.5], [N.C5, 1.85, 0.6]];

  // ---- new instruments ----
  // plucked strings (pizzicato) and a soft cello-ish bass
  const PIZZ = [[1, 1, 0.28], [2, 0.35, 0.13], [3, 0.12, 0.07]];
  const pizz = (v, at, f, vol) => v.bell({ at, f, vol, parts: PIZZ, attack: 0.003, wet: 0.3, lp: 3000 });
  const cello = (v, at, f, dur, vol) => { for (const d of [1, 1.003]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 700, vib: [5, f * 0.006], wet: 0.25 }); };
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
  // the kettle singing: two soft whistles a little apart, swelling and rising, with steam under them
  const kettle = (v, at, dur, vol) => {
    v.tone({ at, f: 1150, to: 1380, glide: dur, dur, vol, attack: dur * 0.7, vib: [6, 10], lp: 2600, wet: 0.3 });
    v.tone({ at: at + 0.1, f: 1210, to: 1460, glide: dur, dur: dur - 0.1, vol: vol * 0.6, attack: dur * 0.6, vib: [5.2, 12], lp: 2600, wet: 0.3 });
    v.noise({ at, f: 1300, to: 2200, glide: dur, q: 0.9, dur, vol: vol * 1.2, attack: dur * 0.6 });
  };
  // a cuckoo clock's little wooden pipe: "cuck-oo"
  const pipe = (v, at, f, dur, vol) => {
    v.tone({ at, f, dur, vol, attack: 0.025, lp: 2400, wet: 0.35 });
    v.tone({ at, f: f * 2, dur: dur * 0.8, vol: vol * 0.15, attack: 0.03, wet: 0.35 });
    v.noise({ at, f: f * 2, q: 3, dur: dur * 0.7, vol: vol * 0.2, attack: 0.02 });
  };
  const cuckoo = (v, at, vol) => {
    v.noise({ at: at - 0.06, f: 1800, q: 2, dur: 0.02, vol: 0.05, attack: 0.001 });   // the little door clacks open
    pipe(v, at, N.E5, 0.17, vol); pipe(v, at + 0.21, N.C5, 0.3, vol);
  };
  const tick = (v, at, hi) => { v.bell({ at, f: hi ? N.A5 * 2 : N.E5 * 2, vol: 0.06, parts: INST.marimba, len: 0.25 }); v.noise({ at, f: 3500, dur: 0.015, vol: 0.04, q: 3, attack: 0.001 }); };

  window.SL_WINS.push({
    id: "teacup-cryptics", name: "Teacup Cryptics", emoji: "🫖",
    note: "Plays when the whole crossword is solved. Today it's the music-box Teatime Waltz; the new ones keep the tea party going: the waltz with a little string band, the kettle singing and pouring a round, and the cuckoo clock calling teatime.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Teatime Waltz: a lilting music-box waltz, ending on a sweet chord", play: (v) => box(v, WALTZ, 0.09) },
      { id: "grand-waltz", name: "Grand Teatime Waltz", desc: "The same waltz with plucked strings going 'oom-pah-pah' and a cello, then the teacups clink and a bell rings", play: (v) => {
        box(v, WALTZ, 0.085);
        [[N.C3, [N.E4, N.G4]], [N.A2, [N.E4, N.A4]], [N.G2, [N.D4, N.B4]]].forEach(([bass, pah], bar) => {
          const at = bar * 0.6;
          cello(v, at, bass, 0.55, 0.03);
          pizz(v, at, bass * 2, 0.07);
          [0.2, 0.4].forEach((b) => pah.forEach((f) => pizz(v, at + b, f, 0.045)));
        });
        [N.G5, N.A5, N.B5].forEach((f, i) => v.bell({ at: 1.2 + i * 0.2, f: f / 2, vol: 0.04, parts: INST.harp, wet: 0.35 }));
        cello(v, 1.85, N.C3, 1.4, 0.035);
        [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => pizz(v, 1.85 + i * 0.02, f, 0.06));
        [[1680, 2.0], [1745, 2.06], [1590, 2.13], [1820, 2.2]].forEach(([f, at]) => clink(v, at, f, 0.04, 0.3));
        rbell(v, 2.05, N.C5, 0.035, 0.9);
        [N.C7, N.E7, N.G7].forEach((f, i) => v.bell({ at: 2.25 + i * 0.08, f, vol: 0.025, parts: INST.glock, wet: 0.45 }));
      } },
      { id: "kettle-song", name: "Kettle's Song", desc: "The kettle sings as it comes to the boil, clicks off, pours a round, then cups clink 'cheers' into a music-box chord", play: (v) => {
        kettle(v, 0, 0.95, 0.03);
        v.noise({ at: 0.95, f: 2000, q: 2, dur: 0.02, vol: 0.07, attack: 0.001 });   // click
        pour(v, 1.0, 0.5, 0.1, 650, 1500);
        [[1680, 1.55], [1745, 1.6], [1590, 1.67], [1820, 1.73]].forEach(([f, at]) => clink(v, at, f, 0.045, 0.3));
        box(v, [[N.C6, 1.8], [N.E6, 1.88], [N.G6, 1.96], [N.C7, 2.04], [N.E6, 2.15, 0.7], [N.G6, 2.15, 0.6], [N.C5, 2.15, 0.7]], 0.075, 0.4);
        rbell(v, 2.15, N.C5, 0.03, 0.9);
      } },
      { id: "cuckoo-teatime", name: "Cuckoo Clock Teatime", desc: "The clock ticks, whirs, and the cuckoo pops out three times, then the clock's bell and a music-box run", play: (v) => {
        [0, 0.18, 0.36, 0.54].forEach((at, i) => tick(v, at, i % 2 === 0));
        v.noise({ at: 0.6, f: 900, to: 2200, glide: 0.18, q: 3, dur: 0.2, vol: 0.04, attack: 0.02 });   // the clock whirs
        [0.85, 1.23, 1.61].forEach((at) => cuckoo(v, at, 0.09));
        rbell(v, 2.05, N.C4, 0.06, 1);
        box(v, [[N.G5, 2.1], [N.C6, 2.18], [N.E6, 2.26], [N.G6, 2.34], [N.C7, 2.44], [N.E6, 2.44, 0.6], [N.G6, 2.44, 0.5]], 0.07, 0.4);
      } },
    ],
  });
})();
