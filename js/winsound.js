/* Win sound: "Royal Fanfare", Jaime's pick in the Sound Lab (sound-lab/js/wins/chess-pals.js),
 * copied as it is with the helpers it uses. It plays through WinFX (js/winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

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
  // a timpani: a round drum note whose head settles a touch flat, with a soft mallet thump
  const timp = (v, at, f, vol) => {
    [[1, 1, 1.3], [1.5, 0.35, 0.9], [1.98, 0.2, 0.6], [2.44, 0.08, 0.35]].forEach(([r, a, d]) =>
      v.tone({ at, f: f * r * 1.025, to: f * r, glide: 0.1, dur: d, vol: vol * a, attack: 0.003, wet: 0.35 }));
    v.noise({ at, filter: "lowpass", f: 450, dur: 0.08, vol: vol * 0.7, attack: 0.001 });
  };
  const timpRoll = (v, at, len, f, vol) => { for (let x = 0, i = 0; x < len; x += 0.05, i++) timp(v, at + x, f, vol * (0.25 + 0.75 * x / len) * (i % 2 ? 0.85 : 1)); };
  // a brass note: three saws a hair apart through a soft low-pass; a second layer swells in so it holds
  const brass = (v, at, f, dur, vol) => {
    for (const d of [1, 1.004, 0.997]) {
      v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2100, vib: [5.5, f * 0.004], wet: 0.25 });
      if (dur > 0.3) v.tone({ at, f: f * d, dur, vol: vol * 0.6, type: "sawtooth", attack: dur * 0.35, lp: 1700, wet: 0.3 });
    }
  };
  // a soft cymbal crash (high, airy, never hard)
  const crash = (v, at, vol, len) => {
    v.noise({ at, filter: "highpass", f: 5200, dur: len || 1.5, vol, attack: 0.002, wet: 0.5 });
    v.noise({ at, f: 3000, q: 0.6, dur: (len || 1.5) * 0.45, vol: vol * 0.5, attack: 0.002, wet: 0.4 });
  };

  const fn = (v) => {
    timp(v, 0, N.C3, 0.13); timp(v, 0.17, N.G2, 0.12);
    [[N.G4, 0.36, 0.1], [N.G4, 0.48, 0.1], [N.G4, 0.6, 0.1], [N.C5, 0.72, 0.45], [N.E5, 1.1, 0.12], [N.D5, 1.24, 0.12]].forEach(([f, at, d]) => {
      brass(v, at, f, d, 0.026); brass(v, at, f * 0.7937, d, 0.018);   // in thirds, the lower part a third under
    });
    timpRoll(v, 1.0, 0.38, N.G2, 0.06);
    timp(v, 1.4, N.C3, 0.15);
    [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => brass(v, 1.4, f, 1.5, i === 4 ? 0.016 : 0.014));
    crash(v, 1.4, 0.06, 1.8);
    rbell(v, 1.42, N.C6, 0.035, 0.8);
    [N.G6, N.C7, N.E7].forEach((f, i) => v.bell({ at: 1.55 + i * 0.08, f, vol: 0.03, parts: INST.glock, wet: 0.4 }));
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
