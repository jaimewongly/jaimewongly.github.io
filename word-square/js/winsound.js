/* Word Square Garden win sound: "Garden in Bloom". One build to one finale: a warm glass chord swells under it all,
 * a rising bell for each word, a slow plucked tune as the snail sets off, a rustle and a rolling wave as the bed
 * flowers, a sprinkle for the plank flowers, bells climbing faster in the run-up, THE big chord as every seed leaps,
 * then a few falling bells as it settles.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by app.js (words, wordStep, n, bloom, planks, snail, glow, run, climax, end). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  function rbell(v, at, f, vol, len) {
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
  }
  function rustle(v, at, dur, vol) {
    const c = v.ctx, t = v.t0 + at;
    const n = Math.ceil(c.sampleRate * (dur + 0.1)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = "bandpass"; f.Q.value = 0.8; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(1300, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g); v.out(g, 0.3); src.start(t); src.stop(t + dur + 0.05);
  }
  function glass(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    g.gain.setValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const glock = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.glock || INST.celesta, len: len || 1, wet: 0.4, lp: LP });
  const pluck = (v, at, f, vol) => v.tone({ at, f, dur: 0.4, vol, type: "triangle", lp: 1600, attack: 0.004, wet: 0.25 });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

  const draw = (plan) => (v) => {
    const C = plan.climax;
    // the last seed: a little bell hop
    [[N.G5, 0], [N.C6, 0.12]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.028, 0.8));
    // golden hour from the first moment: a warm glass chord that swells right up to the climax
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => v.tone({ at: plan.glow + k * 0.08, f, dur: C - plan.glow + 1.4, vol: 0.011, type: "sine", attack: C - plan.glow - 0.3, wet: 0.6 }));
    // every word rings, rising through the scale
    for (let i = 0; i < plan.n; i++) { const t = plan.words + i * plan.wordStep; glock(v, t, PENTA[i % 11], 0.022, 0.8); }
    // the snail: a slow little plucked tune as it sets off
    [[N.E4, 0], [N.G4, 0.45], [N.A4, 0.9], [N.G4, 1.35]].forEach(([f, d]) => pluck(v, plan.snail + d, f, 0.034));
    // the bed bursts into flowers: a rustle and a rolling wave from low to high
    rustle(v, plan.bloom, 2.0, 0.02);
    [N.C4, N.G4].forEach((f, k) => pluck(v, plan.bloom + k * 0.4, f, 0.045));
    for (let k = 0; k < 10; k++) celesta(v, plan.bloom + 0.1 + k * 0.18, PENTA[k], 0.016, 0.8);
    // the plank flowers: a rising sprinkle, one for each
    for (let k = 0; k < plan.n; k++) celesta(v, plan.planks + k * (1.6 / plan.n), PENTA[Math.min(10, 2 + k)], 0.016 + 0.001 * k, 0.8);
    // the run-up: bells climbing faster and faster as the words ring
    let t = plan.run, gap = 0.34, k = 0;
    while (t < C - 0.12) { glock(v, t, PENTA[Math.min(10, 2 + k)], 0.016 + 0.0018 * k, 0.6); t += gap; gap = Math.max(0.09, gap * 0.86); k++; }
    // THE CLIMAX: the biggest chord of the show as every seed leaps and the flowers burst
    rbell(v, C, N.C4, 0.042, 1.6);
    rbell(v, C + 0.02, N.C5, 0.036, 1.5);
    [N.C6, N.E6, N.G6, N.C7].forEach((f, q) => celesta(v, C + q * 0.04, f, 0.026, 1.4));
    rustle(v, C, 0.9, 0.03);
    // the settle: a few falling bells, quieter and quieter (the card brings its own)
    [[N.A6, 0.35], [N.G6, 0.6], [N.E6, 0.85], [N.C6, 1.1]].forEach(([f, d], q) => celesta(v, C + d, f, 0.018 - q * 0.003, 1));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
