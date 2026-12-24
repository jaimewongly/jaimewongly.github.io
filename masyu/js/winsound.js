/* Breezy Blimp's win sound: "Victory Loop", Jaime's pick in the Sound Lab (sound-lab/js/wins/breezy-blimp.js),
 * copied as it is. The blimp swoops past with a whoosh and a propeller hum that drops as it goes by, then a
 * soaring brass fanfare with timpani and bells. WinSound.play(ctx, dest) plays it into dest (needs js/winfx.js)
 * and returns a handle whose stop() fades it out. */
window.WinSound = (() => {
  "use strict";
  const { N } = window.WinFX;

  const noiseBufs = new WeakMap();
  function noiseBuf(c) {
    let b = noiseBufs.get(c);
    if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseBufs.set(c, b); }
    return b;
  }
  // a gain envelope that swells, holds and fades (the lab's own voices only fade)
  function swell(g, t, end, vol, a, r) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, Math.max(t + a, end - r));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
  }
  // a held note: oscillators a few cents apart through a lowpass that can open as it swells
  function held(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur, a = o.attack || 0.2, r = o.release || 0.6;
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(o.lp || 2000, t);
    if (o.lpTo) lp.frequency.exponentialRampToValueAtTime(o.lpTo, t + (o.lpGlide || a));
    swell(g, t, end, o.vol, a, r);
    (o.det || [-6, 6]).forEach((cents) => {
      const osc = c.createOscillator();
      osc.type = o.type || "sawtooth";
      osc.frequency.setValueAtTime(o.f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || a));
      osc.detune.value = cents;
      if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(end + 0.05); }
      osc.connect(lp); osc.start(t); osc.stop(end + 0.05);
    });
    lp.connect(g); v.out(g, o.wet == null ? 0.35 : o.wet);
  }
  // a breath of wind: noise that swells and fades, its band sweeping f -> to
  function wind(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true;
    f.type = "bandpass"; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur * 0.7));
    swell(g, t, end, o.vol, o.attack || 0.3, o.release || 0.5);
    s.connect(f).connect(g); v.out(g, o.wet == null ? 0.4 : o.wet);
    s.start(t, 0.2); s.stop(end + 0.05);
  }
  // the blimp's propeller: a low hum chopped by the blades, its pitch going f -> to
  function propeller(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur;
    const osc = c.createOscillator(), lp = c.createBiquadFilter(), chop = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(), g = c.createGain();
    osc.type = "sawtooth"; osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur));
    lp.type = "lowpass"; lp.frequency.value = o.lp || 500;
    chop.gain.value = 0.6; lfo.frequency.setValueAtTime(o.rate || 16, t);
    if (o.rateTo) lfo.frequency.exponentialRampToValueAtTime(o.rateTo, t + (o.glide || o.dur));
    depth.gain.value = 0.4; lfo.connect(depth).connect(chop.gain);
    swell(g, t, end, o.vol, o.attack || 0.3, o.release || 0.4);
    osc.connect(lp).connect(chop).connect(g); v.out(g, 0.2);
    osc.start(t); osc.stop(end + 0.05); lfo.start(t); lfo.stop(end + 0.05);
  }
  // a real struck bell: its partials come in pairs a hair apart, so they beat (as in Dim Sums)
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4000 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4000 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4000 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  const brass = (v, at, f, dur, vol) => { for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2200, vib: [5.5, 2.5], wet: 0.25 }); };
  const timp = (v, at, f, vol) => { v.tone({ at, f: f * 1.02, to: f, glide: 0.08, dur: 1.4, vol, attack: 0.004, wet: 0.35 }); v.tone({ at, f: f * 1.5, dur: 0.7, vol: vol * 0.35, attack: 0.004, wet: 0.35 }); v.noise({ at, filter: "lowpass", f: 400, dur: 0.08, vol: vol * 0.8, attack: 0.001 }); };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };

  function victoryLoop(v) {
    // the fly-by: the propeller comes close, passes and its pitch drops
    propeller(v, { at: 0, dur: 1.1, f: 110, to: 78, glide: 1.0, rate: 22, rateTo: 15, vol: 0.08, attack: 0.5, release: 0.4 });
    wind(v, { at: 0.1, dur: 1.0, vol: 0.05, f: 600, to: 2400, glide: 0.5, q: 0.8, attack: 0.45, release: 0.5 });
    timp(v, 0.2, N.C3, 0.05); timp(v, 0.4, N.C3, 0.07); timp(v, 0.55, N.G2, 0.09); timp(v, 0.7, N.G2, 0.11);
    // the fanfare: a soaring tune in thirds, over a held chord
    const hit = 0.85;
    timp(v, hit, N.C3, 0.14); crash(v, hit, 0.06);
    [["G4", "E4", 0, 0.16], ["C5", "G4", 0.18, 0.16], ["E5", "C5", 0.36, 0.16], ["G5", "E5", 0.54, 0.4], ["E5", "C5", 0.96, 0.14], ["G5", "E5", 1.12, 0.14], ["C6", "G5", 1.28, 0.9]]
      .forEach(([a, b, at, d]) => { brass(v, hit + at, N[a], d, 0.026); brass(v, hit + at, N[b], d, 0.019); });
    ["C3", "G3", "C4", "E4"].forEach((n) => held(v, { at: hit, f: N[n], dur: 2.5, vol: 0.011, lp: 700, lpTo: 1800, lpGlide: 1.2, attack: 0.4, release: 1.0, vib: [5, 1.2], wet: 0.4 }));
    const top = hit + 1.28;
    timp(v, top, N.C3, 0.13); crash(v, top, 0.05);
    [N.C6, N.E6, N.G6].forEach((f, i) => rbell(v, top + 0.05 + i * 0.05, f, 0.03, 0.9));
    rbell(v, top, N.C4, 0.055, 1.2);
  }

  // gain: the loudness match for this game (see sound.js)
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, victoryLoop, gain) };
})();
