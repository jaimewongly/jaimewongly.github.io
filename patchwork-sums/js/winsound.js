/* Win sound: "Grandfather Clock", Jaime's pick in the Sound Lab (sound-lab/js/wins/patchwork-sums.js), copied as it is.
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
  const LP = 3200;
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, wet: 0.45, lp: LP });
  // a warm string section: three detuned saws per note, slow to swell, softly filtered
  const strings = (v, at, f, dur, vol) => held(v, { at, f, dur, vol, det: [-8, 0, 8], attack: 0.45, rel: dur * 0.45, lp: 1400, vib: [5, 0.004], wet: 0.45 });

  // ---- the pick ----
  const draw = (v) => {
    // the Westminster chime, two phrases
    [N.E5, N.C5, N.D5, N.G4].forEach((f, i) => rbell(v, i * 0.17, f, 0.045, 0.7, LP));
    [N.G4, N.D5, N.E5, N.C5].forEach((f, i) => rbell(v, 0.8 + i * 0.17, f, 0.045, 0.7, LP));
    // the hour: one deep bell, the strings swell under it, stars twinkle
    const hr = 1.65;
    rbell(v, hr, N.C4, 0.085, 1.1, LP);
    v.noise({ at: hr, filter: "lowpass", f: 300, dur: 0.1, vol: 0.06, attack: 0.002 });
    [N.C3, N.G3, N.E4, N.C5].forEach((f) => strings(v, hr, f, 2.2, 0.022));
    [N.G5, N.C6, N.E6].forEach((f, i) => rbell(v, hr + 0.05 + i * 0.04, f, 0.025, 0.8, LP));
    [N.C7, N.G6, N.E6, N.A6, N.D7].forEach((f, i) => celesta(v, hr + 0.3 + i * 0.13, f, 0.03));
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
