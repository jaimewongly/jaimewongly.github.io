/* Hanagrams win sound: "Full Bloom". Timed to the show: a rising ripple of small bells as the tiles pop in a wave
 * from the middle, a warm bell chord as the blossom mat opens its second ring of petals, a sparkle as the sapling
 * flowers, a cascading run of plucked strings as the big branches burst into blossom, then a soft spring wind and
 * falling bells for the petal storm, and a last warm chord. WinSound.play(ctx, dest, gain, plan) plays it through
 * WinFX (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly.
 * plan: seconds, made by app.js (ripple, mat, sap, tree, storm, end). */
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
    // the tiles pop in a wave: a rising ripple of small bells
    for (let k = 0; k < 9; k++) glock(v, plan.ripple + 0.05 + k * 0.13, PENTA[Math.min(10, k + 1)], 0.022, 0.7);
    // the mat opens its second ring of petals: a warm bell chord
    rbell(v, plan.mat, N.C5, 0.03, 1.2);
    [N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, plan.mat + 0.08 + k * 0.09, f, 0.02, 1.1));
    // the sapling flowers: a little sparkle
    [N.E6, N.G6, N.A6, N.C7].forEach((f, k) => celesta(v, plan.sap + k * 0.07, f, 0.016, 0.8));
    // the branches burst into blossom: a cascading run on the strings
    for (let k = 0; k < 14; k++) pluck(v, plan.tree + k * 0.11, PENTA[(k * 3) % 8 + 1] / (k % 2 ? 1 : 2) * 2, 0.034);
    // the petal storm: a soft spring wind, falling bells, and a last warm chord
    wash(v, { at: plan.storm, dur: 3.4, f: 700, to: 1600, glide: 1.6, q: 0.6, vol: 0.012, attack: 0.6, rel: 1.4 });
    [[N.A6, 0.3], [N.G6, 0.6], [N.E6, 0.9], [N.D6, 1.2], [N.C6, 1.5], [N.A5, 1.85], [N.G5, 2.2]].forEach(([f, d]) => celesta(v, plan.storm + d, f, 0.024, 1.1));
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => pad(v, plan.storm + 1.2 + k * 0.1, f, 2.6, 0.011));
    rbell(v, plan.end - 0.4, N.C5, 0.04, 1.4);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
