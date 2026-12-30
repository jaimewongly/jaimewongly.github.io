/* Vine Weaver win tune: "Morning Glory". A soft music-box note for each bloom as the vine leafs out from the pot,
 * a leafy hush under it, a warm bell chord when the bud bursts open, then chimes falling with the blossoms.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns its handle (stop()).
 * plan: { flowers: [seconds], grow, burst, fall } (made by app.js from the show's timing). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const PENTA = [N.D5, N.E5, N.Gb5, N.A5, N.B5, N.D6, N.E6, N.Gb6, N.A6];
  const draw = (plan) => (v) => {
    // a leafy hush while the vine leafs out
    v.noise({ at: 0, dur: plan.grow, vol: 0.02, filter: "bandpass", f: 2600, to: 4200, q: 0.6, attack: 0.5 });
    v.tone({ at: 0, f: N.D3, dur: plan.grow + 0.6, vol: 0.04, type: "sine", attack: 0.6 });
    v.tone({ at: plan.grow * 0.5, f: N.A3, dur: plan.grow * 0.6, vol: 0.03, type: "sine", attack: 0.5 });
    // one music-box note per bloom, climbing
    plan.flowers.forEach((t, i) => v.bell({ at: t, f: PENTA[i % PENTA.length], vol: 0.05, parts: INST.musicBox, wet: 0.45 }));
    // the bud bursts: a warm chord
    [N.D5, N.Gb5, N.A5, N.D6].forEach((f, k) => v.bell({ at: plan.burst + k * 0.05, f, vol: 0.06, parts: INST.chime, len: 1.4, wet: 0.5 }));
    v.tone({ at: plan.burst, f: N.D4, dur: 1.8, vol: 0.05, type: "sine", attack: 0.02 });
    v.noise({ at: plan.burst, dur: 0.35, vol: 0.05, filter: "bandpass", f: 3800, q: 0.8, attack: 0.01 });
    // chimes falling with the blossoms
    for (let i = 0; i < 10; i++) v.bell({ at: plan.fall + i * 0.17, f: PENTA[PENTA.length - 1 - (i * 2) % PENTA.length], vol: 0.032 * (1 - i / 16), parts: INST.celesta, wet: 0.5 });
    v.bell({ at: plan.fall + 1.9, f: N.D5, vol: 0.05, parts: INST.chime, len: 1.6, wet: 0.55 });
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
