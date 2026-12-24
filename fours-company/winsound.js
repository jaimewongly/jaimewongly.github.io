/* Win sound: "Jazz Club Ta-Da", Jaime's pick in the Sound Lab (sound-lab/js/wins/fours-company-2.js),
 * copied as it is with the helpers it uses. It plays through WinFX (winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

  // a vibraphone: soft mallet, long ring, a gentle wobble in loudness (two notes a hair apart beat slowly)
  const VIBES = [[1, 1, 2.2], [4, 0.25, 0.5], [10, 0.05, 0.12]];
  const vibes = (v, at, f, vol) => { v.bell({ at, f, vol, parts: VIBES, attack: 0.004, wet: 0.4 }); v.bell({ at, f: f + 5, vol: vol * 0.6, parts: [[1, 1, 2]], attack: 0.004, wet: 0.4 }); };
  // an upright bass pluck, a brushed snare, a soft cymbal (band-passed: high-pass noise bursts can click)
  const bass = (v, at, f, vol) => { v.tone({ at, f, dur: 0.4, vol, type: "triangle", lp: 700, attack: 0.006 }); v.noise({ at, filter: "lowpass", f: 400, dur: 0.03, vol: vol * 0.4, attack: 0.001 }); };
  const brush = (v, at, vol) => v.noise({ at, f: 3200, dur: 0.14, vol, q: 0.4, attack: 0.012 });
  const cymbal = (v, at, vol, dur) => { v.noise({ at, f: 6500, dur: dur || 1.4, vol, q: 0.6, attack: 0.003, wet: 0.4 }); v.noise({ at, f: 3800, dur: (dur || 1.4) * 0.6, vol: vol * 0.5, q: 0.7, attack: 0.003, wet: 0.4 }); };

  const fn = (v) => {
    [N.C3, N.E3, N.G3, N.A3, N.Bb3, N.A3, N.G3, N.E3].forEach((f, i) => { bass(v, i * 0.17, f, 0.12); brush(v, i * 0.17, i % 2 ? 0.05 : 0.03); });
    [N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6].forEach((f, i) => vibes(v, 0.7 + i * 0.07, f, 0.04));
    bass(v, 1.36, N.C2 * 2, 0.14);
    [N.E4, N.A4, N.D5, N.G5, N.C6].forEach((f) => vibes(v, 1.36, f, 0.05));
    cymbal(v, 1.36, 0.04, 1.8);
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
