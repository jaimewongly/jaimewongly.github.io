/* Orbit Cipher win sound: "The Dome Opens". Timed to the show: a brass click and a rising bell as each planet locks
 * home, a soft glass chord as the painted tracks light, a low rumble with gear ticks while the dome slides apart, then
 * celesta notes as the real stars come out, a soft whoosh for the shooting star and a bell chord as the real planets
 * line up. WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's
 * handle, whose stop() fades it out quickly. plan: seconds, made by app.js (locks, tracks, split, splitEnd, stars,
 * shoot, planets, end). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  // a real bell (Stained Glass's): each partial comes as a pair a hair apart, so it beats as a struck bell does
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  function rbell(v, at, f, vol, len) {
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
  }
  // a long stretch of filtered noise: the dome's rumble and the shooting star's whoosh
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
  // a held glassy note (sine with a slow swell)
  function glass(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    g.gain.setValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const click = (v, at) => { v.tone({ at, f: 2600, dur: 0.03, vol: 0.05, type: "triangle", lp: 5000, attack: 0.001 }); v.noise({ at, f: 3800, dur: 0.02, vol: 0.04, q: 3 }); };

  const draw = (plan) => (v) => {
    // each planet locks home: a click and a rising bell
    plan.locks.forEach((t, i) => { click(v, t); celesta(v, t + 0.02, PENTA[2 + i * 2], 0.04, 1.1); });
    // the painted tracks light: a soft glass chord
    [N.C4, N.G4, N.C5, N.E5].forEach((f, k) => glass(v, plan.tracks + k * 0.05, f, 2.2, 0.014));
    // the dome slides apart: a low rumble with slow gear ticks
    wash(v, { at: plan.split - 0.1, dur: plan.splitEnd - plan.split + 0.6, f: 140, to: 220, q: 0.6, vol: 0.12, filter: "lowpass", attack: 0.4, rel: 0.6 });
    for (let t = plan.split; t < plan.splitEnd; t += 0.22) click(v, t);
    // the real stars come out: celesta notes climbing
    for (let i = 0; i < 12; i++) celesta(v, plan.stars + i * 0.2, PENTA[(i * 3) % PENTA.length], 0.03, 0.9);
    // a shooting star: a soft whoosh that rises and fades, and a little sparkle at its end
    wash(v, { at: plan.shoot, dur: 1.2, f: 1400, to: 4200, q: 1.2, vol: 0.035, attack: 0.2, rel: 0.7 });
    celesta(v, plan.shoot + 1.0, N.E7, 0.025, 0.7);
    // the real planets line up: a bell chord
    rbell(v, plan.planets, N.C5, 0.045, 1.3);
    [N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, plan.planets + 0.12 + k * 0.12, f, 0.03, 1.2));
    // one last soft bell
    rbell(v, plan.end, N.G5, 0.03, 1.1);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
