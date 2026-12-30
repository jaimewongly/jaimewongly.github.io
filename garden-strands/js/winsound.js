/* Garden Strands win sound: "The Plot in Bloom". One build to one finale: a warm chord swells under it all, a bell
 * for each vine as its flowers open (each a step higher), little plucks for the seedlings, bells climbing faster as
 * the golden word's sunflowers open, THE big chord as the whole plot leaps, then a few falling bells as it settles.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by game.js (bloom, words: [start of each vine], gold, meadow, climax, end). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const glock = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.glock || INST.celesta, len: len || 1, wet: 0.4, lp: LP });
  const pluck = (v, at, f, vol) => v.tone({ at, f, dur: 0.4, vol, type: "triangle", lp: 1400, attack: 0.004, wet: 0.25 });
  function pad(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.2);
    g.gain.setValueAtTime(vol, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

  const draw = (plan) => (v) => {
    const C = plan.climax;
    // the last word locks in: a little three-note hop
    [[N.G5, 0], [N.C6, 0.11], [N.E6, 0.22]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.03, 0.8));
    // under it all: a warm chord that swells from the first moment right up to the climax
    [N.C3, N.G3, N.C4, N.E4].forEach((f, k) => v.tone({ at: 0.2 + k * 0.1, f, dur: C + 1.2, vol: 0.012, type: "sine", attack: C - 0.3, wet: 0.5 }));
    // the vines stretch: low plucks underneath
    [N.C3, N.G3, N.C4].forEach((f, k) => pluck(v, plan.bloom + k * 0.45, f, 0.045));
    // each vine flowers: a bell a step higher than the one before, and a sprinkle of its little blooms
    plan.words.forEach((t, k) => {
      celesta(v, t, PENTA[(k * 2) % 9], 0.026 + 0.008 * (k / Math.max(1, plan.words.length)), 1.1);
      for (let j = 0; j < 3; j++) glock(v, t + 0.12 + j * 0.1, PENTA[Math.min(10, (k * 2) % 9 + 2 + j)], 0.012, 0.6);
    });
    // the seedlings: soft little plucks dotted through the build
    for (let k = 0; k < 10; k++) glock(v, plan.meadow + k * ((plan.gold - plan.meadow) / 10), PENTA[(k * 3) % 7 + 3], 0.01, 0.5);
    // the run-up: the golden word's sunflowers open, bells climbing faster and faster
    let t = plan.gold, gap = 0.22, k = 0;
    while (t < C - 0.05) { celesta(v, t, PENTA[Math.min(10, 2 + k)], 0.022 + 0.002 * k, 0.9); t += gap; gap = Math.max(0.07, gap * 0.82); k++; }
    // THE CLIMAX: the biggest chord of the show as the whole plot leaps
    [N.C4, N.E4, N.G4, N.C5].forEach((f, q) => pad(v, C + q * 0.02, f, 2.0, 0.014));
    [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, q) => celesta(v, C + q * 0.035, f, 0.036, 1.5));
    pluck(v, C, N.C3, 0.06);
    // the settle: a few falling bells, quieter and quieter (the card brings its own)
    [[N.G6, 0.35], [N.E6, 0.6], [N.C6, 0.85], [N.G5, 1.1]].forEach(([f, d], q) => celesta(v, C + d, f, 0.02 - q * 0.003, 1));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
