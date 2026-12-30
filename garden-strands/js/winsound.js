/* Garden Strands win sound: "The Plot in Bloom". Timed to the show: a soft rising run as the vines stretch, a bell
 * for each vine as its flowers open (each a step higher), a bright golden run as the spanning word's sunflowers turn
 * to face the sun, then a warm chord and a swaying bell tune as the whole plot sprouts and blooms.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by game.js (bloom, words: [start of each vine], gold, meadow, end). */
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
    // the last word locks in: a little three-note hop
    [[N.G5, 0], [N.C6, 0.11], [N.E6, 0.22]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.032, 0.8));
    // the vines stretch: low plucks underneath
    [N.C3, N.G3, N.C4].forEach((f, k) => pluck(v, plan.bloom + k * 0.45, f, 0.05));
    // each vine flowers: a bell a step higher than the one before, and a sprinkle of its little blooms
    plan.words.forEach((t, k) => {
      celesta(v, t, PENTA[(k * 2) % 9], 0.034, 1.1);
      for (let j = 0; j < 3; j++) glock(v, t + 0.12 + j * 0.1, PENTA[Math.min(10, (k * 2) % 9 + 2 + j)], 0.014, 0.6);
    });
    // the golden word: a bright rising run
    for (let k = 0; k < 8; k++) celesta(v, plan.gold + k * 0.09, PENTA[2 + k] || N.C7, 0.03, 1);
    [N.C4, N.E4, N.G4].forEach((f, k) => pad(v, plan.gold + 0.2 + k * 0.06, f, 1.8, 0.011));
    // the whole plot blooms: a warm chord and a swaying tune
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => pad(v, plan.meadow + k * 0.08, f, 2.6, 0.012));
    [[N.A5, 0.3], [N.G5, 0.7], [N.E5, 1.1], [N.G5, 1.5], [N.C6, 2.0]].forEach(([f, d]) => celesta(v, plan.meadow + d, f, 0.032, 1.2));
    celesta(v, plan.end - 0.25, N.C5, 0.036, 1.6);
    celesta(v, plan.end - 0.2, N.G5, 0.024, 1.4);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
