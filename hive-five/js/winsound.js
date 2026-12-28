/* Hive Five's win tune: "Hum and Chime". A soft hummed tune (a round, low-passed voice with a gentle wobble, like a
 * bee humming to itself), little chimes answering it and a warm plucked bass, in F, about 4 seconds. It plays through
 * WinFX (house/js/winfx.js) into the game's own output, so the sound switch and the volume chain apply.
 *   WinSound.play(ctx, dest, gain) -> handle (.stop()) */
window.WinSound = (() => {
  "use strict";
  const { N } = window.WinFX;
  const CHIME = [[1, 1, 1.1], [2.76, 0.16, 0.35], [5.4, 0.05, 0.12]];
  // the hum: two triangles a hair apart through a low-pass, with a slow vibrato that grows in
  const hum = (v, at, f, dur, vol) => {
    v.tone({ at, f, dur, vol, type: "triangle", lp: 1100, attack: 0.06, vib: [5.2, f * 0.012], wet: 0.25 });
    v.tone({ at, f: f * 1.003, dur, vol: vol * 0.5, type: "sine", attack: 0.08, wet: 0.25 });
  };
  const chime = (v, at, f, vol) => v.bell({ at, f, vol, parts: CHIME, attack: 0.004, wet: 0.45 });
  const pluck = (v, at, f, vol) => v.tone({ at, f, dur: 0.45, vol, type: "triangle", lp: 600, attack: 0.008 });

  const fn = (v) => {
    // the hummed phrase: F A C, D C A, then up to F
    [[0, N.F4, 0.34], [0.36, N.A4, 0.34], [0.72, N.C5, 0.5], [1.26, N.D5, 0.3], [1.58, N.C5, 0.3], [1.9, N.A4, 0.5], [2.46, N.C5, 0.3], [2.78, N.F5, 1.2]]
      .forEach(([at, f, d]) => hum(v, at, f, d, 0.07));
    // chimes answering in the gaps, and a sparkle on the last note
    [[0.6, N.C6], [1.1, N.F6], [2.2, N.A6], [2.78, N.C7], [2.9, N.F6], [3.02, N.A6]].forEach(([at, f]) => chime(v, at, f, 0.028));
    // the bass, on the strong beats
    [[0, N.F2 * 2], [0.72, N.C3], [1.26, N.Bb2], [1.9, N.F2 * 2], [2.78, N.F2 * 2]].forEach(([at, f]) => pluck(v, at, f, 0.08));
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
