/* Patchwork Sums (bento-sums): win screen. "Now" copies bento-sums/js/sound.js:play("win") (Jaime's Sound Lab
 * pick Cozy Bells), played 1.5 s after the solve, as stars sprinkle over the finished quilt.
 * The game puts a soft 3200 Hz low-pass over everything, so every tone here carries lp: 3200 to sound as it will
 * in the game. The stitching run (Sewing Machine Run) plays before this, at the moment of the solve.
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

  const LP = 3200;
  const HARP = [[1, 1, 1.4], [2, 0.4, 0.8], [3, 0.18, 0.5], [4, 0.08, 0.3]];
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: HARP, attack: 0.004, wet: 0.35, lp: LP });
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, wet: 0.45, lp: LP });
  const kalimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.kalimba, len: 0.5, wet: 0.2, lp: LP });
  // a warm string section: three detuned saws per note, slow to swell, softly filtered
  const strings = (v, at, f, dur, vol) => held(v, { at, f, dur, vol, det: [-8, 0, 8], attack: 0.45, rel: dur * 0.45, lp: 1400, vib: [5, 0.004], wet: 0.45 });
  const C_MAJOR = [N.C4, N.D4, N.E4, N.F4, N.G4, N.A4, N.B4, N.C5, N.D5, N.E5, N.F5, N.G5, N.A5, N.B5, N.C6];

  window.SL_WINS.push({
    id: "patchwork-sums", name: "Patchwork Sums", emoji: "🧵",
    note: "Plays 1.5 seconds after the solve, as stars sprinkle over the finished quilt. The new ones are cozy-cottage and grand: a grandfather clock chiming the hour, an heirloom harp with strings, and the last stitch snipped.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Cozy Bells: soft bells ringing up into a warm chord", play: (v) => {
        [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.14, f, vol: 0.07, parts: INST.softBell, len: 0.8, wet: 0.35, lp: LP }));
        [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 0.5, f, vol: 0.05, parts: INST.softBell, len: 0.8, wet: 0.4, lp: LP }));
      } },

      { id: "grandfather-clock", name: "Grandfather Clock", desc: "The cottage clock chimes its tune on real ringing bells, then strikes the hour over warm strings as the stars come out", play: (v) => {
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
      } },

      { id: "heirloom-harp", name: "Heirloom Harp", desc: "A harp sweeps up two octaves into a big rolled chord, strings swell in, and a bell and twinkles ring on top", play: (v) => {
        C_MAJOR.forEach((f, i) => harp(v, i * 0.03, f, 0.04 + i * 0.002));
        const fin = 0.5;
        [N.C3, N.G3, N.C4, N.E4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => harp(v, fin + i * 0.028, f, 0.065));
        rbell(v, fin, N.C5, 0.04, 1, LP);
        [N.C3, N.G3, N.E4, N.C5].forEach((f) => strings(v, fin - 0.1, f, 2.6, 0.026));
        [N.C7, N.G6, N.E6, N.C6, N.G5].forEach((f, i) => v.bell({ at: fin + 0.45 + i * 0.09, f, vol: 0.035, parts: INST.glock, wet: 0.4, lp: LP }));
        // a soft echo of the sweep, high up, as the chord rings
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => harp(v, fin + 1.15 + i * 0.07, f, 0.025));
      } },

      { id: "snip-and-shine", name: "Snip and Shine", desc: "The sewing machine races up the scale, the scissors snip the last thread, the quilt is shaken out, and bells ring", play: (v) => {
        // the machine speeds up: needle clicks and kalimba notes climbing, over a little motor whirr
        wash(v, { dur: 1.0, vol: 0.025, f: 260, to: 520, glide: 0.9, q: 3, attack: 0.2 });
        let t = 0;
        [N.G4, N.A4, N.B4, N.C5, N.D5, N.E5, N.F5, N.G5, N.A5, N.B5, N.C6].forEach((f, i) => {
          kalimba(v, t, f, 0.055);
          v.noise({ at: t, f: 2500, dur: 0.012, vol: 0.03, q: 3, attack: 0.001 });
          t += 0.11 - i * 0.006;
        });
        // snip, snip
        [1.0, 1.15].forEach((at) => {
          v.noise({ at, f: 2900, to: 1700, glide: 0.06, dur: 0.07, vol: 0.05, q: 2, attack: 0.002 });
          v.tone({ at: at + 0.05, f: 2600, dur: 0.06, vol: 0.012, attack: 0.001, lp: LP });
        });
        // the quilt is shaken out ("fwoomp"), and the bells ring
        wash(v, { at: 1.3, dur: 0.5, vol: 0.06, filter: "lowpass", f: 1400, to: 400, glide: 0.45, q: 0.7, attack: 0.12 });
        const fin = 1.45;
        rbell(v, fin, N.C4, 0.07, 1.1, LP);
        [N.G4, N.C5, N.E5].forEach((f, i) => rbell(v, fin + 0.04 + i * 0.04, f, 0.032, 0.9, LP));
        [N.G6, N.C7, N.E6, N.G6, N.C7].forEach((f, i) => celesta(v, fin + 0.25 + i * 0.12, f, 0.028));
      } },
    ],
  });
})();
