/* Win sound: "Card Cascade", Jaime's pick in the Sound Lab (sound-lab/js/wins/spider-solitaire.js), copied as it is.
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // a card flicked or landing: the game's papery tap
  const flick = (v, at, vol, hi) => v.noise({ at, f: hi || 4200, to: 2200, glide: 0.04, q: 1, dur: 0.04, vol, attack: 0.002 });
  const riffle = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) flick(v, at + span * Math.pow(i / n, 0.8), vol * (0.7 + ((i * 29) % 30) / 100), 4600 - (i % 5) * 200); };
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

  // ---- the pick ----
  const draw = (v) => {
    riffle(v, 0, 22, 0.42, 0.06);
    [[N.C7, N.G6, N.E6, N.C6], [N.D7, N.B6, N.G6, N.D6], [N.E7, N.C7, N.G6, N.E6]].forEach((wave, w) => wave.forEach((f, i) => {
      const at = 0.5 + w * 0.36 + i * 0.075;
      flick(v, at, 0.05);
      v.bell({ at, f, vol: 0.045, parts: INST.glock, wet: 0.35 });
      v.bell({ at: at + 0.01, f: f / 4, vol: 0.05, parts: INST.marimba, len: 0.5, wet: 0.2 });
    }));
    riffle(v, 1.62, 14, 0.22, 0.05);
    [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: 1.9 + i * 0.025, f, vol: 0.08, parts: INST.kalimba, wet: 0.35 }));
    rbell(v, 1.9, N.C5, 0.035, 0.9);
    [N.C7, N.G6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 2.1 + i * 0.07, f, vol: 0.03, parts: INST.celesta, wet: 0.45 }));
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
