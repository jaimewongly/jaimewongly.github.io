/* Turtle Tilt win sound: "The Lotus Bloom". Timed to the show: a bright little bell as each turtle wiggles on its pool, a soft
 * glass chord and a rising shimmer as the ripples link the pools, a gentle celesta tune while petals drift, and a harp-like
 * run, a warm chord and a last bell as the turtles bloom under the petal shower. WinSound.play(ctx, dest, gain, plan) plays
 * it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly. plan: seconds, made by
 * app.js (wig, link, drift, bloom, end). */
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
    // each turtle wiggles: a bright little bell, climbing
    plan.wig.forEach((t, i) => glock(v, t, PENTA[3 + i * 2], 0.04, 0.9));
    // the ripples link the pools: a warm glass chord and a soft rising shimmer
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.link + k * 0.08, f, 2.6, 0.013));
    wash(v, { at: plan.link, dur: 1.6, f: 1500, to: 4200, q: 1.2, vol: 0.014, attack: 0.5, rel: 0.7 });
    // petals drift: a gentle, wandering bell tune
    [[N.G5, 0], [N.E5, 0.5], [N.A5, 1.0], [N.G5, 1.5], [N.D5, 2.0]].forEach(([f, d]) => celesta(v, plan.drift + d, f, 0.03, 1.2));
    // the bloom: a harp-like run up, a warm chord, and a last bell
    for (let k = 0; k < 10; k++) celesta(v, plan.bloom + k * 0.09, PENTA[k], 0.026, 0.9);
    [N.C4, N.E4, N.G4, N.C5].forEach((f, k) => glass(v, plan.bloom + 0.3 + k * 0.05, f, 2.8, 0.014));
    for (let k = 0; k < 5; k++) celesta(v, plan.bloom + 1.1 + k * 0.16, PENTA[9 - k * 2], 0.022, 0.9);
    rbell(v, plan.end - 0.1, N.C5, 0.04, 1.3);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
