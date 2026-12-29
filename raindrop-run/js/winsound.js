/* Raindrop Run win sound: "After the Rain". Timed to the show: a bright bell as each flower bursts into bloom, a
 * soft breeze as the clouds drift apart, a warm glass chord as the sun comes up, little twinkles as the puddles
 * sparkle, a rising sprinkle of notes as the garden flowers in a wave, a harp-like run up and down the rainbow, and a
 * swaying bell tune as the caterpillars wake. WinSound.play(ctx, dest, gain, plan) plays it through WinFX
 * (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly. plan: seconds, made by app.js
 * (blooms, part, sun, sparkle, garden, rainbow, wake, end). */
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
  function glass(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    g.gain.setValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const glock = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.glock || INST.celesta, len: len || 1, wet: 0.4, lp: LP });
  const pluck = (v, at, f, vol) => v.tone({ at, f, dur: 0.32, vol, type: "triangle", lp: 1400, attack: 0.004, wet: 0.2 });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

  const draw = (plan) => (v) => {
    // each flower blooms: a bright bell, climbing
    plan.blooms.forEach((t, i) => { glock(v, t, PENTA[2 + i * 2] || N.C7, 0.042, 0.9); celesta(v, t + 0.08, PENTA[4 + i * 2] || N.E6, 0.02, 0.9); });
    // a soft breeze as the clouds drift apart, and a low warm bass under it
    wash(v, { at: plan.part, dur: 1.5, f: 700, to: 1500, q: 0.6, vol: 0.02, attack: 0.4, rel: 0.6 });
    [N.F3, N.C4].forEach((f, k) => pluck(v, plan.part + k * 0.4, f, 0.05));
    // the sun comes up: a warm glass chord
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.sun + k * 0.06, f, 2.4, 0.013));
    // the puddles sparkle: little high twinkles
    for (let k = 0; k < 6; k++) glock(v, plan.sparkle + k * 0.07, PENTA[6 + (k % 4)], 0.018, 0.6);
    // the garden blooms in a wave: a rising sprinkle
    for (let k = 0; k < 8; k++) celesta(v, plan.garden + k * 0.15, PENTA[k], 0.024, 0.8);
    // the rainbow: a harp-like run up, then down
    for (let k = 0; k < 9; k++) celesta(v, plan.rainbow + k * 0.09, PENTA[k + 1], 0.026, 0.8);
    for (let k = 0; k < 5; k++) celesta(v, plan.rainbow + 0.95 + k * 0.11, PENTA[9 - k * 2], 0.022, 0.8);
    // the caterpillars wake and the flowers sway: a gentle bell tune
    [[N.G5, 0], [N.E5, 0.4], [N.A5, 0.8], [N.G5, 1.2]].forEach(([f, d]) => celesta(v, plan.wake + d, f, 0.034, 1.2));
    rbell(v, plan.end - 0.1, N.C5, 0.04, 1.3);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
