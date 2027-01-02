/* Win sound: "Nightfall over the kingdom" (Castles in the Sky, 2027-01-02), one piece timed to the win show:
 * a warm sunset swell, a lantern-plink run as the lanterns light along the bridges, the night settling in low,
 * twinkles rising as the constellation draws, and one bell chord for the finale (about 7 s). The helpers below
 * (the struck bell, held notes, washes, the celesta) are the ones from the old "Supernova".
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // a real bell (Dim Sums' rbell): each partial comes as a pair a hair apart, so it beats as a struck bell does
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len, lp) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // a held note with a real sustain (v.tone only fades): detuned oscillators through a low-pass that can open as
  // the note starts (as brass brightens). o: { at, dur, f, pitch: [[t, Hz]...], vol, type, det: [cents...], attack,
  // rel, lp, lpFrom, vib: [rate, depth as a share of the pitch], wet }
  function held(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), dur = o.dur, a = o.attack || 0.04;
    const rel = Math.min(o.rel || dur * 0.4, dur - a);
    const det = o.det || [0], pts = o.pitch || [[0, o.f]];
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(o.lpFrom || o.lp || 2000, t);
    if (o.lpFrom) lp.frequency.exponentialRampToValueAtTime(o.lp || 2000, t + a * 2);
    const peak = o.vol / Math.sqrt(det.length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + dur - rel);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g); v.out(g, o.wet || 0);
    det.forEach((cents) => {
      const osc = c.createOscillator();
      osc.type = o.type || "sawtooth";
      osc.detune.value = cents;
      pts.forEach(([pt, hz], j) => { if (j === 0) osc.frequency.setValueAtTime(hz, t + pt); else osc.frequency.exponentialRampToValueAtTime(hz, t + pt); });
      if (o.vib) {
        const l = c.createOscillator(), lg = c.createGain();
        l.frequency.value = o.vib[0];
        lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(pts[0][1] * o.vib[1], t + Math.min(0.35, dur * 0.5));
        l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05);
      }
      osc.connect(lp); osc.start(t); osc.stop(t + dur + 0.05);
    });
  }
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
  // little crackling pops (Dim Sums' firecrackers, softer here: confetti poppers going off)
  const crackers = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 7919) % 1000) / 1000); v.noise({ at: t, f: 1800 + ((i * 431) % 2400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 0.7, attack: 0.001, wet: 0.25 }); } };
  const LP = 6000;
  const PENTA_HI = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7];
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  // a glass-harmonica note: pure, softly swelling, with faint glassy overtones
  const glass = (v, at, f, dur, vol) => {
    held(v, { at, f, dur, vol, type: "sine", attack: 0.08, rel: dur * 0.6, lp: LP, vib: [4.5, 0.002], wet: 0.6 });
    held(v, { at, f: f * 2, dur: dur * 0.7, vol: vol * 0.22, type: "sine", attack: 0.06, rel: dur * 0.45, lp: LP, wet: 0.6 });
    held(v, { at, f: f * 3, dur: dur * 0.4, vol: vol * 0.08, type: "sine", attack: 0.05, rel: dur * 0.25, lp: LP, wet: 0.6 });
  };

  // ---- the piece ----
  const LAMP = [N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const TWINK = [N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7];
  const draw = (v) => {
    // 0 s: the sunset deepens, a warm swell (F major, low and soft)
    held(v, { f: N.F2, dur: 3.6, vol: 0.045, type: "sine", attack: 0.9, rel: 1.2, lp: 600 });
    held(v, { f: N.C3, dur: 3.6, vol: 0.03, type: "sine", attack: 1.0, rel: 1.2, lp: 700 });
    [N.A4, N.C5, N.F5].forEach((f, i) => glass(v, 0.15 + i * 0.32, f, 1.9, 0.018));
    // 1.6 s: the lanterns light, a plink for each, climbing
    for (let i = 0; i < 14; i++) celesta(v, 1.65 + i * 0.135, LAMP[(i * 3) % LAMP.length] * (i > 9 ? 1 : 1), 0.03 * (0.75 + (i % 3) * 0.12), 0.55);
    // 3.6 s: night settles, low and calm (D minor to B-flat)
    held(v, { at: 3.5, f: N.D2, dur: 2.0, vol: 0.04, type: "sine", attack: 0.6, rel: 0.8, lp: 500 });
    held(v, { at: 3.5, f: N.A2, dur: 2.0, vol: 0.026, type: "sine", attack: 0.7, rel: 0.8, lp: 600 });
    wash(v, { at: 3.5, dur: 1.6, vol: 0.018, f: 500, to: 1800, glide: 1.4, q: 0.7, attack: 0.9, wet: 0.5 });
    // 3.9 to 6.2 s: the stars come out and the constellation draws, twinkles rising
    for (let i = 0; i < 20; i++) {
      const at = 3.9 + 2.3 * Math.pow(i / 20, 0.9);
      celesta(v, at, TWINK[(i * 2 + (i >> 2)) % TWINK.length], 0.022 + 0.01 * (i / 20), 0.5);
    }
    // 6.5 s: the finale, one bell chord (F major) and a glass shimmer
    const b = 6.5;
    held(v, { at: b, f: N.F2, dur: 2.4, vol: 0.05, type: "sine", attack: 0.02, rel: 1.8, lp: 600 });
    rbell(v, b, N.F5, 0.06, 1.3, LP);
    [N.F5, N.A5, N.C6, N.F6].forEach((f) => glass(v, b + 0.03, f, 2.2, 0.02));
    crackers(v, b + 0.04, 10, 0.6, 0.016);
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
