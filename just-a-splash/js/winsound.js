/* Just a Splash win sound: "Order Up". Timed to the show: a little sparkle as the order is made, a run of bright
 * glugs as the jug pours the friend's cup and a warm bell as it's served, a rising bell for each light that comes on
 * over the window, a hopping tune across the china on the shelves, a bright pop for the treat, then a warm glass chord
 * and a swaying tune as evening comes to the street. WinSound.play(ctx, dest, gain, plan) plays it through WinFX
 * (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly. plan: seconds, made by app.js
 * (pour, hop, lights, china, treat, eve, end). */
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
    // the order is made: a little bell hop
    [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.034, 0.8));
    // the jug pours the friend's cup: a soft stream and bright rising glugs, then a warm bell as it's served
    wash(v, { at: plan.pour + 0.4, dur: 0.95, f: 900, to: 1700, q: 0.9, vol: 0.016, attack: 0.08, rel: 0.3 });
    for (let k = 0; k < 6; k++) pluck(v, plan.pour + 0.45 + k * 0.14, [N.G4, N.A4, N.C5, N.D5, N.E5, N.G5][k], 0.05);
    rbell(v, plan.hop, N.E5, 0.03, 1.1);
    [N.C5, N.E5, N.G5].forEach((f, k) => celesta(v, plan.hop + 0.1 + k * 0.08, f * 2, 0.022, 1));
    // the lights come on over the window, one by one: a rising sprinkle
    for (let k = 0; k < 11; k++) celesta(v, plan.lights + k * 0.12, PENTA[Math.min(10, k)], 0.018, 0.8);
    // the china hops along the shelves: a little hopping tune
    [N.G5, N.E5, N.A5, N.G5, N.C6, N.E6].forEach((f, k) => glock(v, plan.china + k * 0.16, f, 0.026, 0.7));
    // the treat arrives: a bright pop
    celesta(v, plan.treat, N.C6, 0.032, 1); celesta(v, plan.treat + 0.08, N.G6, 0.022, 1);
    // evening: a warm glass chord, then a swaying bell tune
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.eve + k * 0.08, f, 2.2, 0.013));
    [[N.A5, 0.4], [N.G5, 0.75], [N.E5, 1.1], [N.G5, 1.45]].forEach(([f, d]) => celesta(v, plan.eve + d, f, 0.03, 1.2));
    rbell(v, plan.end - 0.3, N.C5, 0.04, 1.3);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
