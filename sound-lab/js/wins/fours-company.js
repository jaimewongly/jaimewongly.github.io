/* Four's Company (fours-company): win screen. "Now" copies fours-company/game.js:sfx.win (its tone(): a triangle,
 * 15 ms attack, fading to silence over the note), played with the confetti when the fourth group is found.
 * The new options keep the game's own sounds in them: the marimba "Click Together" of a found group and its celesta
 * ting, and the confetti in the game's four group colours.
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

  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.1 });
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, wet: 0.4 });
  // the game's own tone(): a triangle (or other wave), 15 ms attack, fading to silence over the note
  const fc = (v, f, at, dur, type, vol) => v.tone({ f, at, dur, type, vol, attack: 0.015 });

  window.SL_WINS.push({
    id: "fours-company", name: "Four's Company", emoji: "🧩",
    note: "Plays as the fourth group is found and confetti falls in the four group colours. The new ones are built for a party: four singers, a confetti cannon, a brass band, each with four beats for the four groups.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Seven quick triangle beeps going up", play: (v) => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => fc(v, f, i * 0.11, 0.3, "triangle", 0.11)) },

      { id: "quartet-ta-da", name: "Four-Part Ta-Da", desc: "A popper goes off, four singers come in one by one, each on a marimba note, then all sing a big 'ta-daaa' as confetti falls", play: (v) => {
        popper(v, 0, 0.1);
        flutter(v, 0.08, 2.4, 40, 0.02);
        // the four join in, low to high, like the four groups falling into place
        const parts = [[N.C3, 0.86, 0.014], [N.G3, 0.9, 0.013], [N.E4, 1.0, 0.012], [N.C5, 1.08, 0.011]];
        parts.forEach(([f, size, vol], i) => {
          const at = 0.08 + i * 0.16;
          marimba(v, at, f < N.C4 ? f * 2 : f, 0.06);
          sing(v, { at, dur: 0.84 - i * 0.16, f, vw: "ah", size, vol: vol * 0.85, rel: 0.1 });
        });
        // "ta": a short chord, everybody together
        v.noise({ at: 0.94, f: 4500, q: 0.8, dur: 0.025, vol: 0.03, attack: 0.001 });
        parts.forEach(([f, size, vol]) => sing(v, { at: 0.95, dur: 0.17, f, vw: "ah", size, vol, attack: 0.02, rel: 0.07 }));
        [N.C5, N.E5, N.G5, N.C6].forEach((f) => marimba(v, 0.95, f, 0.04));
        // "daaa": the big held chord, the top voice up to the third
        v.noise({ at: 1.15, filter: "lowpass", f: 600, dur: 0.03, vol: 0.04, attack: 0.001 });
        [[N.C3, 0.86, 0.014], [N.C4, 0.9, 0.013], [N.G4, 1.0, 0.012], [N.E5, 1.08, 0.011]].forEach(([f, size, vol]) =>
          sing(v, { at: 1.16, dur: 1.6, f, vw: [[0, "ah"], [1.2, "ah"], [1.6, "oh"]], size, vol, attack: 0.05, rel: 0.55, wet: 0.4 }));
        v.tone({ at: 1.16, f: 90, to: 55, glide: 0.2, dur: 0.3, vol: 0.08, attack: 0.003 });
        celesta(v, 1.2, N.G6, 0.05);
        [N.C7, N.G6, N.E6, N.C6, N.G5].forEach((f, i) => celesta(v, 1.4 + i * 0.09, f, 0.03));
        crackers(v, 1.18, 14, 0.5, 0.035);
      } },

      { id: "confetti-cannon", name: "Confetti Cannon", desc: "A confetti cannon booms, four marimba groups click together, climbing, then a big rolled marimba chord rings out", play: (v) => {
        popper(v, 0, 0.14);
        v.tone({ f: 70, to: 40, glide: 0.3, dur: 0.4, vol: 0.1, attack: 0.002 });
        flutter(v, 0.1, 2.5, 48, 0.022);
        // four groups click into place, each one higher (the game's Click Together, made into chords)
        const groups = [[N.C5, N.E5, N.G5, N.C6], [N.E5, N.G5, N.C6, N.E6], [N.G5, N.C6, N.E6, N.G6], [N.C6, N.E6, N.G6, N.C7]];
        groups.forEach((g, k) => {
          const at = 0.15 + k * 0.3;
          g.forEach((f, i) => marimba(v, at + i * 0.05, f, 0.055));
          celesta(v, at + 0.2, g[3], 0.035);
        });
        // the finish: a big marimba roll on a C chord, the low bar, a ringing bell and a few poppers
        const fin = 1.45;
        marimba(v, fin, N.C3, 0.09);
        [N.C4, N.E4, N.G4, N.C5, N.E5].forEach((f, j) => {
          for (let i = 0; i < 16; i++) marimba(v, fin + j * 0.012 + i * 0.055, f, 0.04 * Math.pow(0.9, i));
        });
        rbell(v, fin, N.C5, 0.04, 0.9);
        celesta(v, fin + 0.1, N.C7, 0.035);
        crackers(v, fin, 16, 0.6, 0.04);
      } },

      { id: "brass-band-bravo", name: "Brass Band Bravo", desc: "A snare roll, then the brass band plays 'ta-ta-ta-TAAA', one hit per group, with timpani and a crash", play: (v) => {
        roll(v, 0, 0.5, 0.09);
        timp(v, 0.5, N.G2, 0.1);
        wash(v, { at: 0.5, dur: 1.3, vol: 0.05, filter: "highpass", f: 5000, q: 0.5, attack: 0.005, wet: 0.4 });
        // three short hits on a G chord...
        [0.5, 0.64, 0.78].forEach((at) => {
          [N.G3, N.B3, N.D4, N.G4].forEach((f) => brass(v, at, f, 0.11, 0.022));
          v.noise({ at, f: 2800, q: 0.8, dur: 0.06, vol: 0.05 });
        });
        // ...and the fourth, held, on C
        const fin = 0.92;
        [N.C4, N.E4, N.G4, N.C5].forEach((f) => brass(v, fin, f, 1.5, 0.026));
        held(v, { at: fin, f: N.C2, dur: 1.4, vol: 0.05, det: [-3, 3], attack: 0.03, lp: 600 });
        timp(v, fin, N.C3, 0.14);
        wash(v, { at: fin, dur: 1.6, vol: 0.07, filter: "highpass", f: 4500, q: 0.5, attack: 0.005, wet: 0.45 });
        v.noise({ at: fin, filter: "lowpass", f: 160, dur: 0.25, vol: 0.18 });
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: fin + i * 0.06, f, vol: 0.04, parts: INST.glock, wet: 0.35 }));
        // a timpani roll swelling under the held chord to finish
        for (let i = 0; i < 10; i++) timp(v, fin + 0.6 + i * 0.06, N.C3, 0.02 + i * 0.005);
        timp(v, fin + 1.25, N.C3, 0.12);
      } },
    ],
  });
})();
