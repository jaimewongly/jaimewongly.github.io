/* Win sound: "Whale Hello", Jaime's pick in the Sound Lab (sound-lab/js/wins/fish-tanks.js),
 * copied as it is with the helpers it uses. It plays through WinFX (js/winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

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
  const LP = 5200;
  // the game's bubble: a quick upward blip with a touch of room
  const bubble = (v, f, at, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.004, wet: 0.2, lp: LP });
  // a stream of bubbles rising (a fixed pattern, so every play is the same)
  const bubbles = (v, at, n, span, lo, hi, vol) => { for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1); bubble(v, lo + (hi - lo) * k + ((i * 173) % 200), at + span * k + ((i * 37) % 30) / 1000, vol); } };
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.4, lp: LP });
  // a vibraphone: a pure bar note with a faint 4th-harmonic ring, its motor giving it a gentle tremolo
  function vibe(v, at, f, vol, len) {
    const c = v.ctx, t = v.t0 + at, L = len || 1;
    const trem = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    trem.gain.value = 0.72; l.frequency.value = 5.2; lg.gain.value = 0.28;
    l.connect(lg).connect(trem.gain);
    v.out(trem, 0.45);
    [[1, 1, 2.4], [4, 0.18, 0.5], [10, 0.03, 0.12]].forEach(([r, a, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * a, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d * L);
      o.connect(g).connect(trem); o.start(t); o.stop(t + d * L + 0.05);
    });
    l.start(t); l.stop(t + 2.4 * L + 0.05);
  }

  const fn = (v) => {
    wash(v, { dur: 1.5, vol: 0.03, filter: "lowpass", f: 420, q: 0.7, attack: 0.4, wet: 0.5 });
    // two calls, each sliding up and settling
    [[0, [[0, 180], [0.35, 270], [0.65, 240]], 0.7], [0.72, [[0, 200], [0.3, 330], [0.6, 300]], 0.65]].forEach(([at, pitch, dur]) => {
      held(v, { at, pitch, dur, vol: 0.06, type: "sine", attack: 0.15, rel: 0.25, lp: 900, vib: [3, 0.01], wet: 0.7 });
      held(v, { at, pitch, dur, vol: 0.03, type: "triangle", attack: 0.15, rel: 0.25, lp: 900, wet: 0.7 });
    });
    bubbles(v, 0.2, 18, 1.2, 500, 1500, 0.05);
    // the vibraphone chord, rolled, with a deep bar under it
    const fin = 1.4;
    [N.C5, N.E5, N.G5, N.D6].forEach((f, i) => vibe(v, fin + i * 0.045, f, 0.045));
    vibe(v, fin, N.C4, 0.05, 1.2);
    [N.G6, N.C7, N.E7].forEach((f, i) => glock(v, fin + 0.3 + i * 0.08, f, 0.028));
    bubbles(v, fin + 0.1, 8, 0.4, 900, 1700, 0.045);
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
