/* Win sound: "Monster Stomp", Jaime's pick in the Sound Lab (sound-lab/js/wins/many-monsters.js), copied as it is.
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // ---------- a monster voice ----------
  // A sawtooth "throat" through three formant filters that glide between vowels, so it says things like
  // "wa-hoo!". s: { at, dur, f: [[time, Hz], ...], vw: [[time, vowel], ...], vol, size (a bigger monster
  // has a bigger mouth: lower formants), growl (a rough rumble in the throat), wet }
  const VOW = { a: [800, 1200, 2600], o: [520, 900, 2500], u: [380, 750, 2400], e: [550, 1750, 2600], i: [320, 2100, 2900], w: [300, 650, 2300] };
  function voice(v, s) {
    const c = v.ctx, t0 = v.t0 + s.at, end = t0 + s.dur, sz = s.size || 1;
    const pre = c.createBiquadFilter(), sum = c.createGain(), g = c.createGain();
    pre.type = "lowpass"; pre.frequency.value = 3200; pre.Q.value = 0.5;
    [[1, 5], [0.55, 7], [0.22, 9]].forEach(([amp, q], k) => {
      const bp = c.createBiquadFilter(), bg = c.createGain();
      bp.type = "bandpass"; bp.Q.value = q; bg.gain.value = amp;
      s.vw.forEach(([at, w], j) => { const hz = VOW[w][k] * sz; if (j === 0) bp.frequency.setValueAtTime(hz, t0); else bp.frequency.linearRampToValueAtTime(hz, t0 + at); });
      pre.connect(bp).connect(bg).connect(sum);
    });
    sum.connect(g);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(s.vol, t0 + 0.04);
    g.gain.setValueAtTime(s.vol, t0 + s.dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    const f0 = s.f[0][1];
    [0, 8].forEach((cents) => {
      const o = c.createOscillator();
      o.type = "sawtooth"; o.detune.value = cents;
      o.frequency.setValueAtTime(f0 * 0.9, t0);                      // a little scoop up into the note
      o.frequency.exponentialRampToValueAtTime(f0, t0 + 0.05);
      s.f.forEach(([at, hz], j) => { if (j) o.frequency.exponentialRampToValueAtTime(hz, t0 + at); });
      const l = c.createOscillator(), lg = c.createGain();           // a happy wobble
      l.frequency.value = 5.5 + cents * 0.05; lg.gain.value = f0 * 0.015;
      l.connect(lg).connect(o.frequency); l.start(t0); l.stop(end + 0.05);
      if (s.growl) { const r = c.createOscillator(), rg = c.createGain(); r.type = "square"; r.frequency.value = 31; rg.gain.value = f0 * s.growl; r.connect(rg).connect(o.frequency); r.start(t0); r.stop(end + 0.05); }
      o.connect(pre); o.start(t0); o.stop(end + 0.05);
    });
    v.out(g, s.wet == null ? 0.25 : s.wet);
  }
  // ---------- instruments ----------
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
  // a big monster foot landing: a deep thud, a puff of dirt, and the ground ringing low
  const stomp = (v, at, f, vol) => { v.tone({ at, f: f * 1.8, to: f, glide: 0.06, dur: 0.35, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 500, dur: 0.12, vol: vol * 0.7, attack: 0.001 }); v.noise({ at: at + 0.02, f: 1500, q: 0.6, dur: 0.1, vol: vol * 0.25, attack: 0.005 }); };
  // a tuba note: a round low brass
  const tuba = (v, at, f, dur, vol) => { v.tone({ at, f, dur, vol, type: "sawtooth", lp: 600, attack: 0.03, wet: 0.2 }); v.tone({ at, f, dur, vol: vol * 0.8, attack: 0.02 }); };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.3 });

  // ---- the pick ----
  const draw = (v) => {
    // three big steps, each a little bigger
    [[0, 0.1], [0.3, 0.12], [0.6, 0.15]].forEach(([at, vol], i) => { stomp(v, at, 48 + i * 4, vol); tuba(v, at, [N.C2, N.E2, N.G2][i], 0.25, 0.06); });
    // the roar: big and friendly, rough in the throat, opening up from "aw" to "ah"
    voice(v, { at: 0.9, dur: 0.9, f: [[0, N.G2], [0.2, N.C3], [0.9, N.G2]], vw: [[0, "o"], [0.3, "a"], [0.9, "o"]], vol: 0.15, size: 0.75, growl: 0.06, wet: 0.35 });
    voice(v, { at: 0.92, dur: 0.85, f: [[0, N.D3], [0.2, N.G3], [0.85, N.D3]], vw: [[0, "o"], [0.3, "a"], [0.85, "o"]], vol: 0.07, size: 0.85, growl: 0.04, wet: 0.35 });
    stomp(v, 0.9, 45, 0.16);
    crash(v, 0.95, 0.05);
    // the xylophone run down, and the big chord
    ["C7", "G6", "E6", "C6", "G5", "E5", "C5"].forEach((n, i) => v.bell({ at: 1.5 + i * 0.05, f: N[n], vol: 0.05, parts: INST.glock, wet: 0.35 }));
    const top = 1.95;
    stomp(v, top, 45, 0.14); tuba(v, top, N.C2, 1.0, 0.08);
    [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => rbell(v, top + i * 0.03, f, 0.035, 1.0));
    marimba(v, top, N.C6, 0.06);
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
