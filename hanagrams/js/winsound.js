/* Hanagrams win sound: "Full Bloom". One build to one finale, timed to the show: a spring wind swells under it all,
 * a rising ripple of small bells as the tiles pop, a soft chord as the mat opens, a sparkle for the sapling, climbing
 * plucked strings for the branches, bells faster and faster in the run-up, then THE big chord at the climax as the
 * petals burst, and a few falling bells as it settles. WinSound.play(ctx, dest, gain, plan) plays it through
 * WinFX (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly.
 * plan: seconds, made by app.js (ripple, mat, sap, tree, treeLen, drift, climax, end). */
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
  function wash(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), dur = o.dur;
    const n = Math.ceil(c.sampleRate * (dur + 0.1)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf;
    f.type = o.filter || "bandpass"; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.01));
    g.gain.setValueAtTime(o.vol, t + Math.max(o.attack || 0.01, dur - (o.rel || dur * 0.4)));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g); v.out(g, o.wet || 0);
    src.start(t); src.stop(t + dur + 0.05);
  }
  function pad(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.3);
    g.gain.setValueAtTime(vol, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const glock = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.glock || INST.celesta, len: len || 1, wet: 0.4, lp: LP });
  const pluck = (v, at, f, vol) => { v.tone({ at, f, dur: 0.5, vol, type: "triangle", lp: 2400, attack: 0.003, wet: 0.35 }); v.tone({ at, f: f * 2, dur: 0.22, vol: vol * 0.3, lp: 4000, attack: 0.002, wet: 0.3 }); };
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

  const draw = (plan) => (v) => {
    const C = plan.climax, run = plan.tree + plan.treeLen;
    // under everything: a spring wind that swells from the first moment right up to the climax, then blows away
    wash(v, { at: plan.drift, dur: C - plan.drift + 1.6, f: 500, to: 1800, glide: C - plan.drift, q: 0.6, vol: 0.016, attack: C - plan.drift, rel: 1.4 });
    // the tiles pop in a wave: a rising ripple of small bells
    for (let k = 0; k < 9; k++) glock(v, plan.ripple + 0.05 + k * 0.12, PENTA[Math.min(10, k + 1)], 0.02, 0.7);
    // the mat opens its second ring of petals: a warm bell chord (soft: the big one is saved for the climax)
    rbell(v, plan.mat, N.C5, 0.022, 1.2);
    [N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, plan.mat + 0.08 + k * 0.09, f, 0.016, 1.1));
    // the sapling flowers: a little sparkle
    [N.E6, N.G6, N.A6, N.C7].forEach((f, k) => celesta(v, plan.sap + k * 0.07, f, 0.014, 0.8));
    // the branches burst into blossom: plucked strings, climbing and growing as they go
    const np = 16;
    for (let k = 0; k < np; k++) pluck(v, plan.tree + k * (plan.treeLen / np), PENTA[Math.min(10, (k >> 1) + (k % 2) * 2)], 0.022 + 0.014 * (k / np));
    // the run-up: bells faster and faster, higher and higher, into the climax
    let t = run, gap = 0.22, k = 0;
    while (t < C - 0.05) { glock(v, t, PENTA[Math.min(10, 3 + k)], 0.016 + 0.002 * k, 0.6); t += gap; gap = Math.max(0.07, gap * 0.8); k++; }
    // THE CLIMAX: the biggest chord of the show, low bell, bright chord and a shower of sparkles as the petals burst
    rbell(v, C, N.C4, 0.045, 1.6);
    rbell(v, C + 0.02, N.C5, 0.04, 1.5);
    [N.C6, N.E6, N.G6, N.C7].forEach((f, q) => celesta(v, C + q * 0.04, f, 0.026, 1.4));
    [N.C4, N.E4, N.G4, N.C5].forEach((f, q) => pad(v, C + q * 0.02, f, 2.0, 0.012));
    // the settle: a few falling bells, quieter and quieter (no new chord: the card brings its own soft bells)
    [[N.A6, 0.35], [N.G6, 0.6], [N.E6, 0.85], [N.D6, 1.1], [N.C6, 1.35]].forEach(([f, d], q) => celesta(v, C + d, f, 0.018 - q * 0.0025, 1));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
