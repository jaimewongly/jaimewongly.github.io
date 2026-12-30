/* Vine Weaver win tune: "Morning Glory". One build to one finale: a leafy hush and a drone swell under it all, a
 * music-box note for each bloom as the vine leafs out, celesta climbing faster into the bud, THE big chord as the bud
 * bursts, then a few chimes falling as it settles.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns its handle (stop()).
 * plan: { flowers: [seconds], grow, burst, fall } (made by app.js from the show's timing). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const PENTA = [N.D5, N.E5, N.Gb5, N.A5, N.B5, N.D6, N.E6, N.Gb6, N.A6];
  const draw = (plan) => (v) => {
    const B = plan.burst;
    // a leafy hush and a low drone that swell from the first moment right up to the climax
    v.noise({ at: 0, dur: B + 0.4, vol: 0.022, filter: "bandpass", f: 2200, to: 4600, q: 0.6, attack: B - 0.2 });
    v.tone({ at: 0, f: N.D3, dur: B + 1.4, vol: 0.04, type: "sine", attack: B * 0.8 });
    v.tone({ at: plan.grow * 0.5, f: N.A3, dur: B - plan.grow * 0.5 + 1.2, vol: 0.03, type: "sine", attack: 1.2 });
    // one music-box note per bloom, climbing, a little louder as the vine grows
    plan.flowers.forEach((t, i) => v.bell({ at: t, f: PENTA[i % PENTA.length], vol: 0.04 + 0.015 * Math.min(1, t / plan.grow), parts: INST.musicBox, wet: 0.45 }));
    // the run-up: celesta notes climbing faster and faster into the bud
    let t = plan.grow + 0.05, gap = 0.2, k = 0;
    while (t < B - 0.05) { v.bell({ at: t, f: PENTA[Math.min(PENTA.length - 1, k)], vol: 0.03 + 0.003 * k, parts: INST.celesta, wet: 0.45 }); t += gap; gap = Math.max(0.07, gap * 0.8); k++; }
    // THE CLIMAX: the bud bursts on the biggest chord of the show
    [N.D5, N.Gb5, N.A5, N.D6, N.Gb6].forEach((f, q) => v.bell({ at: B + q * 0.04, f, vol: 0.065, parts: INST.chime, len: 1.5, wet: 0.5 }));
    v.tone({ at: B, f: N.D4, dur: 2.0, vol: 0.055, type: "sine", attack: 0.02 });
    v.tone({ at: B, f: N.D3, dur: 2.0, vol: 0.04, type: "sine", attack: 0.02 });
    v.noise({ at: B, dur: 0.45, vol: 0.05, filter: "bandpass", f: 3800, q: 0.8, attack: 0.01 });
    // the settle: a few chimes falling with the petals, quieter and quieter (the card brings its own bells)
    for (let i = 0; i < 6; i++) v.bell({ at: B + 0.35 + i * 0.2, f: PENTA[PENTA.length - 1 - (i * 2) % PENTA.length], vol: 0.03 * (1 - i / 8), parts: INST.celesta, wet: 0.5 });
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
