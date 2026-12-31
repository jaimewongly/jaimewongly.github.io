/* Seating Plan win sound: "Dinner Is Served". Timed to the show: a paper shuffle as each place card moves to its
 * plate's rim, a bright bell for every plate of food round the table over a warm walking bass, a whoosh and a glass
 * chord as the steaming pie comes to the middle, a harp run as the candles brighten, and a round bell chord as dinner is
 * served. WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js). plan: seconds, from app.js
 * (cards, food, pie, bright, end). */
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
  // a soft whistle: a sine with a little wobble, sliding into its note
  const whistle = (v, at, f, dur, vol) => v.tone({ at, f: f * 0.94, to: f, glide: 0.06, dur, vol, type: "sine", vib: [5.5, 6], attack: 0.04, wet: 0.4, lp: 5000 });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

  const draw = (plan) => (v) => {
    // the place cards slide to the plates' rims: a soft paper shuffle each
    plan.cards.forEach((t) => wash(v, { at: t, dur: 0.22, f: 2600, to: 3400, q: 1.3, vol: 0.012, attack: 0.02, rel: 0.12 }));
    // dinner on every plate: a bright little bell each, climbing round the table, over a warm walking bass
    plan.food.forEach((t, i) => glock(v, t, PENTA[2 + (i % 8)], 0.038, 0.9));
    [N.C3, N.G3, N.A3, N.E3, N.F3, N.C3, N.F3, N.G3].forEach((f, k) => { const t = plan.food[0] - 0.1 + k * 0.34; if (t < plan.bright) pluck(v, t, f, 0.05); });
    // the pie comes to the middle: a warm glass chord and a soft whoosh
    wash(v, { at: plan.pie - 0.1, dur: 0.7, f: 900, to: 1800, q: 1.1, vol: 0.02, attack: 0.1, rel: 0.3 });
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.pie + 0.35 + k * 0.06, f, 2.4, 0.013));
    // the candles brighten: a harp-like run up
    for (let k = 0; k < 9; k++) celesta(v, plan.bright + k * 0.08, PENTA[k + 1], 0.026, 0.9);
    // Dinner is served: one round bell chord
    rbell(v, plan.end - 0.05, N.C5, 0.04, 1.4);
    [[N.G5, 0.05], [N.C6, 0.15], [N.E6, 0.25]].forEach(([f, d]) => celesta(v, plan.end + d, f, 0.03, 1.4));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
