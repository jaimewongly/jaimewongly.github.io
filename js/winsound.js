/* Teacup Cryptics' win sound: "Kettle's Song", Jaime's pick in the Sound Lab
 * (sound-lab/js/wins/teacup-cryptics.js), copied as it is. The kettle sings as it comes to the boil,
 * clicks off, pours a round, then cups clink "cheers" into a music-box chord.
 * WinSound.play(ctx, dest, gain) plays it into the game's master gain and returns the WinFX handle.
 */
(function () {
  "use strict";
  const { N } = window.WinFX;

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

  function kettleSong(v) {
    kettle(v, 0, 0.95, 0.03);
    v.noise({ at: 0.95, f: 2000, q: 2, dur: 0.02, vol: 0.07, attack: 0.001 });   // click
    pour(v, 1.0, 0.5, 0.1, 650, 1500);
    [[1680, 1.55], [1745, 1.6], [1590, 1.67], [1820, 1.73]].forEach(([f, at]) => clink(v, at, f, 0.045, 0.3));
    box(v, [[N.C6, 1.8], [N.E6, 1.88], [N.G6, 1.96], [N.C7, 2.04], [N.E6, 2.15, 0.7], [N.G6, 2.15, 0.6], [N.C5, 2.15, 0.7]], 0.075, 0.4);
    rbell(v, 2.15, N.C5, 0.03, 0.9);
  }

  window.WinSound = { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, kettleSong, gain) };
})();
