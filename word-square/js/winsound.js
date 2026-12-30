/* Word Square Garden win sound: "Garden in Bloom". Timed to the show: a rising bell for each word as its sprout pops,
 * a long rustle and a rolling celesta wave as the bed bursts into flowers, a sprinkle for the plank flowers, a little
 * slow plucked tune for the snail, then a warm glass chord and a swaying tune as the light turns golden.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by app.js (words, wordStep, n, bloom, planks, snail, glow, end). */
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
    // the last seed: a little bell hop
    [[N.G5, 0], [N.C6, 0.12]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.03, 0.8));
    // every word rings, rising through the scale
    for (let i = 0; i < plan.n; i++) { const t = plan.words + i * plan.wordStep; glock(v, t, PENTA[i % 11], 0.024, 0.8); }
    // the bed bursts into flowers: a rustle and a rolling wave from low to high
    rustle(v, plan.bloom, 1.8, 0.022);
    [N.C4, N.G4].forEach((f, k) => pluck(v, plan.bloom + k * 0.4, f, 0.05));
    for (let k = 0; k < 10; k++) celesta(v, plan.bloom + 0.1 + k * 0.15, PENTA[k], 0.018, 0.8);
    rbell(v, plan.bloom + 1.7, N.G5, 0.026, 1);
    // the plank flowers: a quick falling sprinkle
    for (let k = 0; k < 8; k++) celesta(v, plan.planks + k * 0.08, PENTA[10 - k], 0.017, 0.8);
    // the snail: a slow little plucked tune
    [[N.E4, 0], [N.G4, 0.35], [N.A4, 0.7], [N.G4, 1.05]].forEach(([f, d]) => pluck(v, plan.snail + d, f, 0.04));
    // golden hour: a warm glass chord, then a swaying bell tune as the fireflies rise
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.glow + k * 0.08, f, 2.6, 0.013));
    [[N.A5, 0.4], [N.G5, 0.8], [N.E5, 1.2], [N.G5, 1.6], [N.C6, 2.1]].forEach(([f, d]) => celesta(v, plan.glow + d, f, 0.03, 1.2));
    rbell(v, plan.end - 0.3, N.C5, 0.04, 1.3);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
