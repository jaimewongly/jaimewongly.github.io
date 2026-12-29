/* Music Box win sound: "The Box Plays". Timed to the show: a soft rising sparkle as the clues turn gold, three
 * ratchet clicks as the key winds, then the drum plays the player's own tune twice. The first time it plays as
 * built; the second time a low tine hums the home note and its fifth under it and a quiet echo answers two notes
 * below. Then a glissando runs up every tine of the comb and the box ends on a soft home chord.
 * WinSound.play(ctx, dest, gain, plan, freq, tine) plays it through WinFX (house/js/winfx.js) and returns WinFX's
 * handle, whose stop() fades it out quickly. plan (seconds, made by app.js): sweep, key, pass1, pass2, beat, tune
 * ([rows] per beat), K, gliss, chord. */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  const click = (v, at) => { v.tone({ at, f: 2300, dur: 0.025, vol: 0.035, type: "triangle", lp: 4800, attack: 0.001 }); v.noise({ at, f: 3600, dur: 0.02, vol: 0.03, q: 3, attack: 0.001 }); };

  const draw = (plan, freq, tine) => (v) => {
    // the clues turn gold: a soft run up the scale
    for (let i = 0; i < 5; i++) tine(v, plan.sweep + i * 0.09, freq(i) * 2, 0.018, 0.7);
    // the key winds
    [0, 0.14, 0.28, 0.42].forEach((t) => click(v, plan.key + t));
    // the first turn: the tune as built
    plan.tune.forEach((rows, c) => rows.forEach((r, k) => tine(v, plan.pass1 + (c + 0.5) * plan.beat, freq(r), k ? 0.034 : 0.046, 1.3)));
    // the second turn: the tune again, a low hum of home and its fifth on every other beat, and a quiet echo
    plan.tune.forEach((rows, c) => {
      const at = plan.pass2 + (c + 0.5) * plan.beat, t = Math.max(...rows);
      rows.forEach((r, k) => tine(v, at, freq(r), k ? 0.034 : 0.048, 1.4));
      if (t >= 2 && rows.length === 1) tine(v, at + plan.beat * 0.5, freq(t - 2), 0.017, 0.9);
      if (c % 2 === 0) tine(v, at, c % 4 === 0 ? N.C4 : N.G4, 0.03, 2.2);
    });
    // a glissando up the comb, then the home chord
    for (let r = 0; r < plan.K; r++) tine(v, plan.gliss + r * 0.07, freq(r), 0.03, 0.9);
    tine(v, plan.gliss + plan.K * 0.07, freq(plan.K) || N.E6, 0.03, 1);
    [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, k) => tine(v, plan.chord + k * 0.045, f, k < 2 ? 0.032 : 0.036, 2.6));
  };
  return { play: (ctx, dest, gain, plan, freq, tine) => window.WinFX.play(ctx, dest, draw(plan, freq, tine), gain) };
})();
