/* Best in Show win sound: "Judging Day", a bright fair-day flourish timed to the show: a soft wooden step and a rising
 * felt-piano note as each thing joins the line-up (lightest first, so the tune climbs with the weights), a low warm
 * swell as the champion takes the stage, a rolled chord as the prize goes on, and a soft resolving chord at the end.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js). plan: seconds, from js/app.js
 * (beats: one per arrival, champAt, prizeAt, end). */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  function felt(v, at, f, vol, len, lp) {
    len = len || 1; lp = lp || 2400;
    v.tone({ at, f, dur: 1.6 * len, vol, attack: 0.007, lp, wet: 0.1 });
    v.tone({ at, f: f * 2.002, dur: 0.75 * len, vol: vol * 0.25, attack: 0.006, lp, wet: 0.1 });
    v.tone({ at, f: f * 3.004, dur: 0.3 * len, vol: vol * 0.07, attack: 0.005, lp });
    v.noise({ at, f: Math.min(f * 2, 1400), filter: "lowpass", dur: 0.025, vol: vol * 0.2, q: 0.7, attack: 0.002 });
  }
  const step = (v, at) => { v.noise({ at, f: 1800, dur: 0.03, vol: 0.016, q: 2, attack: 0.001 }); v.noise({ at, f: 420, filter: "lowpass", dur: 0.05, vol: 0.02, q: 0.7, attack: 0.002 }); };
  // G major, climbing
  const UP = [N.G4, N.B4, N.D5, N.E5, N.G5, N.B5, N.D6];
  const draw = (plan) => (v) => {
    plan.beats.forEach((t, i) => { step(v, t - 0.08); felt(v, t, UP[Math.min(i, UP.length - 1)], 0.04, 1); });
    if (plan.beats.length) { felt(v, plan.beats[0], N.G3, 0.03, 1.8, 900); felt(v, plan.beats[0], N.D3, 0.022, 1.8, 900); }
    // the champion takes the stage: a low warm swell (C, then D under it)
    [N.C3, N.G3, N.E4].forEach((f, k) => felt(v, plan.champAt + k * 0.06, f, k < 2 ? 0.032 : 0.024, 2.2, k < 2 ? 900 : 2000));
    [N.D3, N.A3, N.Fs4 || N.Gb4].forEach((f, k) => felt(v, plan.champAt + 0.8 + k * 0.06, f, k < 2 ? 0.03 : 0.022, 1.8, k < 2 ? 900 : 2000));
    // the prize goes on: a rolled G major chord with a high note on top
    [N.G2, N.D3, N.B3, N.D4, N.G4, N.B4].forEach((f, k) => felt(v, plan.prizeAt + k * 0.045, f, k < 2 ? 0.034 : 0.026, 2.4, k < 2 ? 900 : 2000));
    felt(v, plan.prizeAt + 0.32, N.D5, 0.03, 2);
    // the end: a soft resolving chord
    [N.G3, N.D4, N.G4, N.A4].forEach((f, k) => felt(v, plan.end - 0.1 + k * 0.04, f, k < 1 ? 0.03 : 0.022, 2.4, k < 1 ? 900 : 2000));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
