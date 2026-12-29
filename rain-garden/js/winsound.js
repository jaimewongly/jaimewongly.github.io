/* Rain Garden win sound: "Rain on the Garden". Timed to the show: a soft low hush as the rain clouds roll in, the
 * patter of rain (filtered noise with little random plinks), a rising bell as each bed bursts into bloom, gentle
 * celesta sparkles as the meadow flowers open, a warm glassy chord for the rainbow and a last soft bell for the snail.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by app.js (clouds, rain, rainEnd, blooms[], bloomEnd, daisies,
 * rainbow, snail, end). */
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
  // a long stretch of filtered noise: the hush of the clouds and the rain itself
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.2);
    g.gain.setValueAtTime(vol, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  // one raindrop on a leaf: a tiny pitched plink
  const plink = (v, at, f) => v.tone({ at, f, to: f * 1.4, glide: 0.04, dur: 0.07, vol: 0.022, type: "sine", lp: 5000, attack: 0.002 });

  const draw = (plan) => (v) => {
    // the clouds roll in: a soft low hush
    wash(v, { at: plan.clouds, dur: plan.rain - plan.clouds + 0.8, f: 220, to: 420, q: 0.5, vol: 0.05, filter: "lowpass", attack: 0.6, rel: 0.6 });
    // the rain: a steady patter, and plinks scattered through it
    wash(v, { at: plan.rain, dur: plan.rainEnd - plan.rain + 0.9, f: 3200, to: 2600, q: 0.6, vol: 0.05, attack: 0.5, rel: 0.9 });
    let s = 7;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let t = plan.rain + 0.2; t < plan.rainEnd; t += 0.09 + r() * 0.12) plink(v, t, 1800 + r() * 1800);
    // each bed blooms: a rising bell
    plan.blooms.forEach((t, i) => celesta(v, t, PENTA[Math.min(PENTA.length - 1, 1 + i)], 0.04, 1.1));
    rbell(v, plan.bloomEnd, N.C5, 0.04, 1.2);
    // the meadow flowers open: soft sparkles
    for (let i = 0; i < 8; i++) celesta(v, plan.daisies + i * 0.16, PENTA[(i * 3 + 4) % PENTA.length], 0.022, 0.8);
    // the rainbow: a warm glassy chord, the notes coming in band by band
    [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, k) => glass(v, plan.rainbow + k * 0.18, f, 2.6, 0.012));
    // the snail: one last soft bell
    rbell(v, plan.snail + 0.6, N.G5, 0.03, 1.1);
    rbell(v, plan.end, N.C6, 0.022, 1);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
