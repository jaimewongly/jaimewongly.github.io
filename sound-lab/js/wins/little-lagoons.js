/* Little Lagoons (little-lagoons): win screen. "Now" copies little-lagoons/js/game.js:sound("win") as it is in the game
 * today (its note(): 10 ms attack, fading to the end), played as the islands come alive; the win card opens
 * 1.7 s later. The new options are island music for Capy the capybara: steel pans, a conch shell, a ukulele.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---- helpers, private to this file ----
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

  // a singing voice, made as Wobble Rock's voices are: a buzz from the "throat" through three resonances in a row
  // (the mouth's formants), with a natural scoop into the note and a vibrato that grows in.
  // o: { at, dur, f (or pitch: [[t, Hz]...]), vw: vowel or [[t, vowel]...], vol, size (mouth size: under 1 is a
  //   bigger, deeper voice), attack, rel, wet, top (a last soft low-pass, Hz), vibDepth (share of the pitch),
  //   amp: [[t, 0-1]...] (a loudness line, for syllables; it replaces attack and rel) }
  const VOW = { ah: [800, 1150, 2800], oh: [500, 850, 2700], oo: [350, 750, 2600], eh: [550, 1800, 2600], ee: [300, 2200, 3000] };
  const BW = [110, 140, 230];
  function sing(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), dur = o.dur, end = t + dur, size = o.size || 1;
    const fm = typeof o.vw === "string" ? [[0, o.vw]] : o.vw;
    const mouth = c.createGain(), out = c.createGain(), top = c.createBiquadFilter();
    const res = [0, 1, 2].map((k) => {
      const r = c.createBiquadFilter();
      r.type = "lowpass";
      r.Q.value = 20 * Math.log10(VOW[fm[0][1]][k] / BW[k]);   // a low-pass Q is its peak in dB
      fm.forEach(([at, vw], j) => { const hz = VOW[vw][k] * size; if (j === 0) r.frequency.setValueAtTime(hz, t); else r.frequency.linearRampToValueAtTime(hz, t + at); });
      return r;
    });
    top.type = "lowpass"; top.frequency.value = o.top || 3400; top.Q.value = 0;
    mouth.connect(res[0]).connect(res[1]).connect(res[2]).connect(top).connect(out);
    out.gain.value = o.vol;
    v.out(out, o.wet == null ? 0.3 : o.wet);
    const a = o.attack || 0.06, rel = Math.min(o.rel || dur * 0.3, dur - a);
    mouth.gain.setValueAtTime(0.0001, t);
    if (o.amp) o.amp.forEach(([at, lv]) => mouth.gain.linearRampToValueAtTime(Math.max(lv, 0.0001), t + at));   // syllables
    else {
      mouth.gain.exponentialRampToValueAtTime(1, t + a);
      mouth.gain.setValueAtTime(1, end - rel);
      mouth.gain.exponentialRampToValueAtTime(0.0001, end);
    }
    [-5, 5].forEach((cents) => {
      const osc = c.createOscillator(), og = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      osc.type = "sawtooth"; osc.detune.value = cents;
      const pts = o.pitch || [[0, o.f * 0.97], [0.07, o.f]];
      pts.forEach(([pt, hz], j) => { if (j === 0) osc.frequency.setValueAtTime(hz, t + pt); else osc.frequency.exponentialRampToValueAtTime(hz, t + pt); });
      l.frequency.value = 5.3 + cents * 0.02;
      lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(pts[pts.length - 1][1] * (o.vibDepth == null ? 0.011 : o.vibDepth), t + Math.min(0.4, dur * 0.6));
      l.connect(lg).connect(osc.frequency);
      og.gain.value = 0.5;
      osc.connect(og).connect(mouth);
      osc.start(t); osc.stop(end + 0.05); l.start(t); l.stop(end + 0.05);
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

  // a timpani: a deep drum with a tuned ring that sags a touch, and the felt mallet's thud
  const timp = (v, at, f, vol) => {
    [[1, 1, 1.4], [1.5, 0.45, 0.9], [1.99, 0.25, 0.6], [2.44, 0.12, 0.4]].forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.985, glide: d, dur: d, vol: vol * a, attack: 0.003, wet: 0.3 }));
    v.noise({ at, filter: "lowpass", f: 400, dur: 0.08, vol: vol * 0.8, attack: 0.001 });
  };
  // a brass-band note (as in Carousel's fanfare, but held): two detuned saws, brightening as it starts
  const brass = (v, at, f, dur, vol) => held(v, { at, f, dur, vol, det: [-5, 5], attack: 0.035, rel: Math.min(0.3, dur * 0.5), lpFrom: 700, lp: 2400, vib: [5.5, 0.005], wet: 0.25 });
  // a snare drum roll that swells
  const roll = (v, at, len, vol) => { for (let x = 0, i = 0; x < len; x += 0.032, i++) { const k = x / len; v.noise({ at: at + x, f: 2600 + (i % 2) * 400, q: 0.8, dur: 0.05, vol: vol * (0.25 + 0.75 * k * k) }); } };
  // a party popper: a soft "fwump" and a paper pop
  const popper = (v, at, vol) => {
    v.noise({ at, filter: "lowpass", f: 500, dur: 0.14, vol, attack: 0.001 });
    v.noise({ at, f: 1600, dur: 0.06, vol: vol * 0.8, q: 0.6, attack: 0.001 });
    v.tone({ at, f: 110, to: 50, glide: 0.15, dur: 0.2, vol: vol * 0.7, attack: 0.002 });
  };
  // confetti fluttering down: tiny soft paper swishes (a fixed pattern, so every play is the same)
  const flutter = (v, at, span, n, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 4241) % 1000) / 1000); v.noise({ at: t, f: 2600 + ((i * 577) % 2600), dur: 0.02 + ((i * 17) % 20) / 1000, vol: vol * (0.5 + ((i * 31) % 50) / 100), q: 2.5, attack: 0.003, wet: 0.2 }); } };
  // little crackling pops (Dim Sums' firecrackers, softer here: confetti poppers going off)
  const crackers = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 7919) % 1000) / 1000); v.noise({ at: t, f: 1800 + ((i * 431) % 2400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 0.7, attack: 0.001, wet: 0.25 }); } };

  // the game's note(f, t, d, type, vol)
  const note = (v, f, at, dur, type, vol) => v.tone({ at, f, dur, type: type || "sine", vol: vol || 0.12, attack: 0.01 });
  // a steel pan: a strong octave and a little bright ring
  const STEEL = [[1, 1, 0.9], [2, 0.5, 0.55], [3, 0.16, 0.3], [4.02, 0.1, 0.15]];
  const pan = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: STEEL, len: len || 1, attack: 0.004, wet: 0.35 });
  // a held steel-pan note, played the way pan players hold one: a quick roll of soft strikes
  const panRoll = (v, at, f, vol, n) => { for (let i = 0; i < n; i++) pan(v, at + i * 0.062, f, vol * (i === 0 ? 1 : 0.55) * Math.pow(0.93, i), 0.5); };
  // a shaker: soft high ticks, accented on the beat
  const shaker = (v, at, n, step, vol) => { for (let i = 0; i < n; i++) v.noise({ at: at + i * step, f: 6000, dur: 0.04, vol: vol * (i % 2 ? 0.55 : 1), q: 1.5, attack: 0.008 }); };
  // a ukulele string: a nylon pluck, bright at first and quickly mellow
  const UKE = [[1, 1, 0.6], [2, 0.6, 0.35], [3, 0.3, 0.22], [4, 0.18, 0.14], [5, 0.08, 0.09]];
  const strum = (v, at, notes, vol, up) => (up ? notes.slice().reverse() : notes).forEach((f, i) => v.bell({ at: at + i * 0.014, f, vol: vol * (up ? 0.75 : 1), parts: UKE, attack: 0.003, wet: 0.25 }));
  const UC = [N.G4, N.C4, N.E4, N.C5], UF = [N.A4, N.C4, N.F4, N.A4], UG7 = [N.G4, N.D4, N.F4, N.B4];
  // a wave washing up the sand
  const wave = (v, at, vol) => wash(v, { at, dur: 1.3, vol, filter: "lowpass", f: 2400, to: 500, glide: 1.2, q: 0.6, attack: 0.12, wet: 0.3 });

  window.SL_WINS.push({
    id: "little-lagoons", name: "Little Lagoons", emoji: "🦀",
    note: "Plays as the islands come alive with palm trees, flowers and turtles; the win card opens 1.7 seconds in. The new ones are island music: a steel band, a conch shell call, and a ukulele strum.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Six quick triangle beeps going up", play: (v) => [523, 659, 784, 1047, 784, 1047].forEach((f, n) => note(v, f, n * 0.11, 0.3, "triangle", 0.1)) },

      { id: "steel-band", name: "Steel Band Sunrise", desc: "A wave rolls in, the steel band plays a sunny little tune with a shaker, and ends on a shimmering rolled chord", play: (v) => {
        wash(v, { dur: 1.5, vol: 0.045, f: 500, to: 1400, glide: 0.7, q: 0.6, attack: 0.6, wet: 0.3 });
        shaker(v, 0, 16, 0.12, 0.018);
        [[N.C5, 0], [N.E5, 0.12], [N.G5, 0.24], [N.C6, 0.36], [N.A5, 0.54], [N.C6, 0.66]].forEach(([f, at]) => pan(v, at, f, 0.065));
        [[N.C3, 0], [N.G3, 0.36], [N.F3, 0.54]].forEach(([f, at]) => pan(v, at, f, 0.08));
        const fin = 0.84;
        panRoll(v, fin, N.E6, 0.06, 12);
        panRoll(v, fin + 0.02, N.C6, 0.05, 12);
        panRoll(v, fin + 0.04, N.G5, 0.045, 12);
        pan(v, fin, N.C3, 0.1, 1.4);
        pan(v, fin, N.C4, 0.05, 1.2);
        wave(v, fin + 0.1, 0.045);
        v.bell({ at: fin + 0.75, f: N.G6, vol: 0.035, parts: INST.glock, wet: 0.4 });
        v.bell({ at: fin + 0.85, f: N.C7, vol: 0.035, parts: INST.glock, wet: 0.45 });
      } },

      { id: "conch-call", name: "Conch Call", desc: "A conch shell blows a long rising call, a wave crashes, marimba runs up, and the steel pans ring out", play: (v) => {
        // the conch: a breathy horn that scoops up, holds, then rises a fourth
        const pitch = [[0, N.G3 * 0.9], [0.12, N.G3], [0.68, N.G3], [0.84, N.C4], [1.4, N.C4 * 0.98]];
        held(v, { pitch, dur: 1.45, vol: 0.05, det: [-4, 4], attack: 0.12, rel: 0.35, lp: 1100, vib: [4.5, 0.006], wet: 0.45 });
        held(v, { pitch, dur: 1.45, vol: 0.035, type: "triangle", attack: 0.1, rel: 0.35, lp: 2000, wet: 0.45 });
        wash(v, { dur: 1.45, vol: 0.012, f: 550, q: 1.2, attack: 0.25, wet: 0.3 });
        // the wave crashes, the marimba runs up
        wave(v, 1.0, 0.07);
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: 1.05 + i * 0.055, f, vol: 0.05, parts: INST.marimba, wet: 0.15 }));
        // the steel pans ring out
        const fin = 1.55;
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => pan(v, fin + i * 0.03, f, 0.055, 1.2));
        panRoll(v, fin + 0.12, N.E6, 0.045, 10);
        pan(v, fin, N.C3, 0.1, 1.4);
        v.bell({ at: fin + 0.2, f: N.G6, vol: 0.03, parts: INST.glock, wet: 0.4 });
        v.bell({ at: fin + 0.3, f: N.C7, vol: 0.03, parts: INST.glock, wet: 0.45 });
      } },

      { id: "ukulele-luau", name: "Ukulele Luau", desc: "A ukulele strums a happy C, F, G7 with a shaker, then a fast tremolo strum and one last ringing chord by the waves", play: (v) => {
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
      } },
    ],
  });
})();
