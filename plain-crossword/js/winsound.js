/* Win sound: "Typewriter Ding", Jaime's pick in the Sound Lab (sound-lab/js/wins/comfy-clues.js),
 * copied as it is with the helpers it uses. It plays through WinFX (js/winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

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
  // a grand piano note: ringing harmonics, a second string a hair sharp, and a soft hammer
  const PIANO = [[1, 1, 1.8], [2, 0.5, 1.0], [3, 0.22, 0.6], [4, 0.12, 0.35], [5, 0.06, 0.25], [6, 0.03, 0.15]];
  function piano(v, at, f, vol, len) {
    len = len || 1;
    v.bell({ at, f, vol, parts: PIANO, len, lp: 4200, wet: 0.35, attack: 0.003 });
    v.tone({ at, f: f * 1.0012, dur: 1.6 * len, vol: vol * 0.4, attack: 0.003, wet: 0.35 });
    v.noise({ at, filter: "lowpass", f: 1500, dur: 0.02, vol: vol * 0.3, attack: 0.001 });
  }
  // a typewriter key: a clack with a little wooden thunk under it
  const clack = (v, at, vol) => { v.noise({ at, f: 3200, q: 1.5, dur: 0.018, vol, attack: 0.001 }); v.tone({ at, f: 190, to: 140, dur: 0.035, vol: vol * 0.7, type: "triangle", attack: 0.001 }); };

  const fn = (v) => {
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
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
