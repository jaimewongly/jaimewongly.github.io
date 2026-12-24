/* Lofty (balloon-heights): win screen. "Now" copies js/sound.js:win as it is in the game today (Jaime's
 * Sound Lab pick: a burner whoosh, a warm chord and tumbling wind chimes), through the game's own output chain.
 * The win is a storm of hot-air balloons rising into the sky. The game is in G major with airy wind chimes,
 * so the new options keep the burner and the chimes and make it grander: a brass fanfare with timpani,
 * a choir in the clouds, and a peal of real bells. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---------- the game today (js/sound.js), through its own output chain ----------
  function chain(v) {
    const c = v.ctx, m = c.createGain(), lp = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(), out = c.createGain();
    m.gain.value = 0.0331; lp.type = "lowpass"; lp.frequency.value = 4800;
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    m.connect(lp).connect(comp).connect(lim).connect(out); v.out(out);
    return m;
  }
  function kit(v) {
    const c = v.ctx, m = chain(v);
    function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", glide = 1) {
      const t = v.t0 + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t + len * 0.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(m); o.start(t); o.stop(t + len + 0.02);
    }
    function whoosh(at = 0, len = 0.28, vol = 0.8, f0 = 500, f1 = 1400, q = 1.2) {
      const t = v.t0 + at, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noiseBuf(c); bp.type = "bandpass"; bp.Q.value = q;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len * 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(bp).connect(g).connect(m); s.start(t, Math.random()); s.stop(t + len + 0.05);
    }
    const chime = (freq, at = 0, len = 0.9, vol = 0.5) => [[1, 1], [2.76, 0.28], [5.4, 0.1]].forEach(([k, a], i) => note(freq * k, at, len / (1 + i * 1.2), vol * a, "sine"));
    return { note, whoosh, chime };
  }

  // ---------- helpers for the new options ----------
  const noiseBufs = new WeakMap();
  function noiseBuf(c) {
    let b = noiseBufs.get(c);
    if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseBufs.set(c, b); }
    return b;
  }
  // the burner's roar: noise that swells, holds and fades (the lab's noise only fades), its band sweeping f -> to
  function roar(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur, a = o.attack || 0.2, r = o.release || 0.5;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true;
    f.type = "bandpass"; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur * 0.7));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + a);
    g.gain.setValueAtTime(o.vol, Math.max(t + a, end - r));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    s.connect(f).connect(g); v.out(g, o.wet == null ? 0.3 : o.wet);
    s.start(t, 0.1); s.stop(end + 0.05);
  }
  // the burner firing: a deep rumble of flame under a bright roar, and the gas valve's click to light it
  function burner(v, at, dur, vol) {
    v.noise({ at, f: 2600, q: 2, dur: 0.02, vol: vol * 0.6, attack: 0.001 });
    roar(v, { at, dur, vol, f: 300, to: 1400, q: 0.7, attack: 0.15, release: dur * 0.5 });
    roar(v, { at, dur: dur * 0.9, vol: vol * 1.3, f: 120, to: 220, q: 0.9, attack: 0.1, release: dur * 0.5, wet: 0.1 });
  }
  // a held note that swells and holds: oscillators a few cents apart through a lowpass that can open.
  // With o.vowel, it goes through the formants of a sung "aah" instead, so a chord of them is a choir.
  function held(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur, a = o.attack || 0.2, r = o.release || 0.6;
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(o.lp || 2000, t);
    if (o.lpTo) lp.frequency.exponentialRampToValueAtTime(o.lpTo, t + (o.lpGlide || a));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + a);
    g.gain.setValueAtTime(o.vol, Math.max(t + a, end - r));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    (o.det || [-6, 6]).forEach((cents) => {
      const osc = c.createOscillator();
      osc.type = o.type || "sawtooth";
      osc.frequency.setValueAtTime(o.f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || a));
      osc.detune.value = cents;
      if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0] + cents * 0.02; lg.gain.value = o.vib[1]; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(end + 0.05); }
      osc.connect(lp); osc.start(t); osc.stop(end + 0.05);
    });
    if (o.vowel) {
      const sum = c.createGain();
      o.vowel.forEach(([hz, q, amp]) => { const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.frequency.value = hz; bp.Q.value = q; bg.gain.value = amp; lp.connect(bp).connect(bg).connect(sum); });
      sum.connect(g);
    } else lp.connect(g);
    v.out(g, o.wet == null ? 0.35 : o.wet);
  }
  const AAH = [[750, 6, 1.6], [1150, 8, 1.0], [2800, 10, 0.4]];
  // a brass note: two sawtooths a hair apart through a soft lowpass, with a little vibrato
  const brass = (v, at, f, dur, vol) => { for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2200, vib: [5.5, 2.5], wet: 0.25 }); };
  // a timpani: a deep drum with a pitch, and its roll
  const timp = (v, at, f, vol) => { v.tone({ at, f: f * 1.02, to: f, glide: 0.08, dur: 1.4, vol, attack: 0.004, wet: 0.35 }); v.tone({ at, f: f * 1.5, dur: 0.7, vol: vol * 0.35, attack: 0.004, wet: 0.35 }); v.tone({ at, f: f * 2, dur: 0.4, vol: vol * 0.18, attack: 0.004 }); v.noise({ at, filter: "lowpass", f: 400, dur: 0.08, vol: vol * 0.8, attack: 0.001 }); };
  const timpRoll = (v, at, len, f, vol) => { for (let x = 0, i = 0; x < len; x += 0.045, i++) { const k = x / len; v.tone({ at: at + x, f: f * (i % 2 ? 1.003 : 1), dur: 0.3, vol: vol * (0.15 + 0.6 * k * k), attack: 0.004, wet: 0.3 }); } };
  // a soft cymbal swell and crash
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.5, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  // the game's wind chime, as a lab bell
  const chime = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.chime, len: len || 1, wet: 0.5 });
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

  window.SL_WINS.push({
    id: "lofty", name: "Lofty", emoji: "🎈",
    note: "A storm of hot-air balloons rises up the screen when you win. Today's win is the one you picked; these keep its burner and wind chimes and go grander: a brass fanfare with timpani, a choir in the clouds, and a peal of real bells.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "The burner roars up, a warm chord rises, wind chimes tumble down", play: (v) => {
        const k = kit(v);
        k.whoosh(0, 1.1, 0.9, 260, 1600, 0.8);
        [392, 494, 587, 784].forEach((f, i) => { k.note(f, 0.08 + i * 0.09, 1.4, 0.32, "triangle", 1.015); k.note(f * 1.004, 0.08 + i * 0.09, 1.4, 0.18, "sine"); });
        [1568, 1319, 1175, 988, 1175, 1568, 1976].forEach((f, i) => k.chime(f, 0.55 + i * 0.11, 1.0, 0.22));
      } },

      { id: "up-and-away", name: "Up and Away", desc: "The burner roars over a swelling timpani roll, then a brass fanfare, 'ta-ta-ta-taaa', a cymbal, and wind chimes showering down", play: (v) => {
        burner(v, 0, 1.3, 0.09);
        timpRoll(v, 0.1, 0.8, N.G2, 0.12);
        const hit = 0.9;
        timp(v, hit, N.G2, 0.14); crash(v, hit, 0.06);
        // ta-ta-ta-taaa, in thirds
        [["D5", "B4", 0, 0.12], ["D5", "B4", 0.14, 0.12], ["D5", "B4", 0.28, 0.12], ["G5", "D5", 0.42, 0.6]].forEach(([a, b, at, d]) => { brass(v, hit + at, N[a], d, 0.028); brass(v, hit + at, N[b], d, 0.02); });
        // the big chord swells under it and holds
        ["G3", "D4", "G4", "B4", "D5"].forEach((n) => held(v, { at: hit + 0.42, f: N[n], dur: 2.0, vol: 0.014, lp: 900, lpTo: 2400, lpGlide: 0.5, attack: 0.25, release: 1.1, vib: [5, 1.5], wet: 0.4 }));
        timp(v, hit + 0.42, N.G2, 0.12);
        // the chimes shower down, then a last high one
        ["G6", "D6", "B5", "A5", "G5", "D6", "G6", "B6"].forEach((n, i) => chime(v, hit + 0.55 + i * 0.1, N[n], 0.04, 1.1));
        v.bell({ at: hit + 1.4, f: N.G6, vol: 0.05, parts: INST.softBell, len: 1.2, wet: 0.55 });
      } },

      { id: "cloud-choir", name: "Choir in the Clouds", desc: "A burst of the burner, then a choir swells up, 'aaah', on a warm chord that lifts, with wind chimes and a deep bell", play: (v) => {
        burner(v, 0, 0.9, 0.08);
        // the choir: G major, then it lifts to the full chord as the balloons rise
        [["G3", 0.034], ["D4", 0.028], ["G4", 0.026], ["B4", 0.024]].forEach(([n, vol]) => held(v, { at: 0.3, f: N[n], dur: 3.0, vol, vowel: AAH, lp: 3000, attack: 0.7, release: 1.2, vib: [5, N[n] * 0.006], det: [-7, 0, 7], wet: 0.55 }));
        [["D5", 0.022], ["G5", 0.018]].forEach(([n, vol]) => held(v, { at: 1.0, f: N[n], dur: 2.3, vol, vowel: AAH, lp: 3200, attack: 0.5, release: 1.1, vib: [5.2, N[n] * 0.006], det: [-7, 0, 7], wet: 0.6 }));
        // a soft bed of strings under the choir
        ["G2", "D3"].forEach((n) => held(v, { at: 0.3, f: N[n], dur: 3.0, vol: 0.016, lp: 500, lpTo: 1200, lpGlide: 1.0, attack: 0.8, release: 1.2, wet: 0.4 }));
        // a deep bell as the choir lifts, and wind chimes drifting all around
        rbell(v, 1.0, N.G3, 0.07, 1.2);
        ["B5", "D6", "G6", "A6", "B6", "G6", "D6", "B6", "D7"].forEach((n, i) => chime(v, 0.55 + i * 0.17 + (i % 3) * 0.03, N[n], 0.03, 1.2));
      } },

      { id: "sunrise-bells", name: "Sunrise Bells", desc: "The burner fires, a great bell booms, then a peal of real bells rings down the scale and back up into a big golden chord", play: (v) => {
        burner(v, 0, 1.0, 0.08);
        rbell(v, 0.1, N.G3, 0.09, 1.3);
        timp(v, 0.1, N.G2, 0.1);
        // the peal: down the scale, then up into the chord
        ["G5", "Gb5", "E5", "D5", "C5", "B4", "A4", "G4"].forEach((n, i) => rbell(v, 0.45 + i * 0.12, N[n], 0.034, 0.6));
        ["B4", "D5", "G5"].forEach((n, i) => rbell(v, 1.45 + i * 0.12, N[n], 0.038, 0.7));
        // the golden chord: bells together, a held glow, a cymbal and chimes sparkling
        const top = 1.85;
        [N.G4, N.B4, N.D5, N.G5].forEach((f, i) => rbell(v, top + i * 0.03, f, 0.04, 1.1));
        rbell(v, top, N.G3, 0.06, 1.3);
        timp(v, top, N.G2, 0.12); crash(v, top, 0.04);
        ["G3", "D4", "B4"].forEach((n) => held(v, { at: top, f: N[n], dur: 1.8, vol: 0.012, lp: 1200, lpTo: 2200, attack: 0.15, release: 1.2, vib: [5, 1.5], wet: 0.5 }));
        ["D6", "G6", "B6", "D7"].forEach((n, i) => chime(v, top + 0.15 + i * 0.09, N[n], 0.03, 1.0));
      } },
    ],
  });
})();
