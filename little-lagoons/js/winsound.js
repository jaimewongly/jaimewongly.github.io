/* Win sound: "Ukulele Luau", Jaime's pick in the Sound Lab (sound-lab/js/wins/little-lagoons.js), copied as it is.
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // a long stretch of filtered noise (v.noise is for short ones): crashes, swells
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
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g); v.out(g, o.wet || 0);
    src.start(t); src.stop(t + dur + 0.05);
  }
  // a shaker: soft high ticks, accented on the beat
  const shaker = (v, at, n, step, vol) => { for (let i = 0; i < n; i++) v.noise({ at: at + i * step, f: 6000, dur: 0.04, vol: vol * (i % 2 ? 0.55 : 1), q: 1.5, attack: 0.008 }); };
  // a ukulele string: a nylon pluck, bright at first and quickly mellow
  const UKE = [[1, 1, 0.6], [2, 0.6, 0.35], [3, 0.3, 0.22], [4, 0.18, 0.14], [5, 0.08, 0.09]];
  const strum = (v, at, notes, vol, up) => (up ? notes.slice().reverse() : notes).forEach((f, i) => v.bell({ at: at + i * 0.014, f, vol: vol * (up ? 0.75 : 1), parts: UKE, attack: 0.003, wet: 0.25 }));
  const UC = [N.G4, N.C4, N.E4, N.C5], UF = [N.A4, N.C4, N.F4, N.A4], UG7 = [N.G4, N.D4, N.F4, N.B4];
  // a wave washing up the sand
  const wave = (v, at, vol) => wash(v, { at, dur: 1.3, vol, filter: "lowpass", f: 2400, to: 500, glide: 1.2, q: 0.6, attack: 0.12, wet: 0.3 });

  // ---- the pick ----
  const draw = (v) => {
    shaker(v, 0, 18, 0.1, 0.016);
    // down, up, down on each chord, with a soft plucked bass
    [[UC, N.C3, 0], [UF, N.F2, 0.45], [UG7, N.G2, 0.9]].forEach(([ch, bass, at]) => {
      strum(v, at, ch, 0.04);
      strum(v, at + 0.15, ch, 0.04, true);
      strum(v, at + 0.3, ch, 0.04);
      v.tone({ at, f: bass, dur: 0.5, vol: 0.09, type: "triangle", attack: 0.006 });
    });
    // the tremolo strum, fast and fading, then the last big chord
    const fin = 1.4;
    for (let i = 0; i < 9; i++) strum(v, fin + i * 0.06, UC, 0.035 * Math.pow(0.92, i), i % 2 === 1);
    v.tone({ at: fin, f: N.C3, dur: 1.2, vol: 0.09, type: "triangle", attack: 0.006 });
    strum(v, fin + 0.6, UC, 0.05);
    strum(v, fin + 0.6, [N.C6, N.E6], 0.02);
    wave(v, fin + 0.3, 0.05);
    v.bell({ at: fin + 0.62, f: N.G6, vol: 0.03, parts: INST.glock, wet: 0.45 });
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
