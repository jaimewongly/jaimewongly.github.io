/* Sliding Vines win sound: "Trellis in Bloom". Timed to the show: a rising bell for each row as it rings out, a soft
 * leafy rustle and a plucked note for each vine as it blossoms, a sprinkle of celesta for the buds along the beam,
 * then a warm glass chord and a slow swaying tune as the light turns golden and the fireflies rise.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by app.js (rows, rowStep, n, bloom, vineStep, len, beam, glow, end). */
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
  const BASS = [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5];

  const draw = (plan) => (v) => {
    // the winning slide: a little bell hop
    [[N.G5, 0], [N.C6, 0.12]].forEach(([f, d]) => glock(v, d + 0.02, f, 0.03, 0.8));
    // the rows ring out, rising
    for (let i = 0; i < plan.n; i++) { const t = plan.rows + i * plan.rowStep; rbell(v, t, PENTA[2 + i], 0.026, 0.9); glock(v, t + 0.08, PENTA[5 + i] , 0.016, 0.6); }
    // the vines blossom one after another: a rustle and a plucked note for each, a little twinkle as the flowers open
    for (let j = 0; j < plan.len; j++) {
      const t = plan.bloom + j * plan.vineStep;
      rustle(v, t, 0.6, 0.02);
      pluck(v, t + 0.02, BASS[j % BASS.length], 0.045);
      for (let k = 0; k < 3; k++) celesta(v, t + 0.12 + k * 0.16, PENTA[4 + ((j + k * 2) % 6)], 0.016, 0.7);
    }
    // buds along the beam: a quick falling sprinkle
    for (let k = 0; k < 8; k++) celesta(v, plan.beam + k * 0.09, PENTA[10 - k], 0.018, 0.8);
    // golden hour: a warm glass chord, then a swaying bell tune as the fireflies rise
    [N.F4, N.A4, N.C5, N.E5].forEach((f, k) => glass(v, plan.glow + k * 0.08, f, 2.8, 0.013));
    [[N.A5, 0.4], [N.G5, 0.8], [N.E5, 1.2], [N.G5, 1.6], [N.C6, 2.1]].forEach(([f, d]) => celesta(v, plan.glow + d, f, 0.03, 1.2));
    rbell(v, plan.end - 0.3, N.C5, 0.04, 1.3);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
