/* Little Constellations (little-constellations): win screen. "Now" copies little-constellations/js/sound.js:
 * Sfx.winTwinkle and Sfx.whoosh as they are in the game today (called from js/app.js win(): one glassy note per bridge
 * as the sky lights up, then the shooting star crosses at 0.9 s). Shown for a 14-bridge puzzle (90 ms a bridge).
 * The game puts a soft 6000 Hz low-pass over everything, so tones here carry lp: 6000. The card's naming chime
 * (Star Chart) still follows when the card opens.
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

  const LP = 6000;
  // the game's note(): a sine, plus an optional glassy overtone (2.76x) that fades at 45% of the length
  const note = (v, freq, o) => {
    o = o || {};
    const dur = o.dur || 0.6, gain = o.gain || 0.5, attack = o.attack || 0.006, at = o.at || 0;
    v.tone({ at, f: freq, dur, vol: gain, type: o.type || "sine", attack, lp: LP });
    if (o.partial) v.tone({ at, f: freq * 2.76, dur: dur * 0.45, vol: gain * o.partial, attack, lp: LP });
  };
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
  const PENTA_HI = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7];
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const HARP = [[1, 1, 1.4], [2, 0.4, 0.8], [3, 0.18, 0.5], [4, 0.08, 0.3]];
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: HARP, attack: 0.004, wet: 0.45, lp: LP });
  // a glass-harmonica note: pure, softly swelling, with faint glassy overtones
  const glass = (v, at, f, dur, vol) => {
    held(v, { at, f, dur, vol, type: "sine", attack: 0.08, rel: dur * 0.6, lp: LP, vib: [4.5, 0.002], wet: 0.6 });
    held(v, { at, f: f * 2, dur: dur * 0.7, vol: vol * 0.22, type: "sine", attack: 0.06, rel: dur * 0.45, lp: LP, wet: 0.6 });
    held(v, { at, f: f * 3, dur: dur * 0.4, vol: vol * 0.08, type: "sine", attack: 0.05, rel: dur * 0.25, lp: LP, wet: 0.6 });
  };
  // a shooting star: a soft swish across the sky, trailing twinkles
  const shooting = (v, at, trail, vol) => {
    wash(v, { at, dur: 0.75, vol: 0.05 * vol, f: 900, to: 4200, glide: 0.6, q: 1.2, attack: 0.25, wet: 0.4 });
    trail.forEach((f, i) => celesta(v, at + 0.3 + i * 0.07, f, 0.026 * vol, 0.7));
  };

  window.SL_WINS.push({
    id: "little-constellations", name: "Little Constellations", emoji: "🌌",
    note: "Plays as the bridges light up into a constellation, one note a bridge, then a shooting star crosses the sky. The new ones make the whole night sky celebrate: a shower of shooting stars, a celestial choir, and a supernova.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A rising run of glassy notes, one a bridge, then a soft whoosh with high sparkles", play: (v) => {
        const count = 14, step = 0.09, n = Math.min(count, 16), every = count / n;
        for (let k = 0; k < n; k++) {
          const f = PENTA[Math.min(PENTA.length - 1, Math.round(k * (PENTA.length - 1) / Math.max(1, n - 1)))];
          note(v, f, { at: k * every * step, dur: 0.5, gain: 0.25, partial: 0.25 });
        }
        const w = 0.9;
        wash(v, { at: w, dur: 1.1, vol: 0.32, f: 700, to: 3800, glide: 0.9, q: 1.2, attack: 0.35 });
        [2093, 2637, 3136, 2349, 3520].forEach((f, i) => note(v, f, { at: w + 0.25 + i * 0.12, dur: 0.4, gain: 0.07 }));
      } },

      { id: "shooting-star-shower", name: "Shooting Star Shower", desc: "Three shooting stars swish across the sky trailing twinkles, then a glowing glass-harmonica chord and a sparkle climb", play: (v) => {
        shooting(v, 0, [N.E7, N.D7, N.C7, N.A6], 1);
        shooting(v, 0.4, [N.G7, N.E7, N.D7, N.C7], 0.9);
        shooting(v, 0.8, [N.C7, N.A6, N.G6, N.E6], 1);
        const fin = 1.35;
        [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => glass(v, fin + i * 0.03, f, 2.2, 0.024));
        held(v, { at: fin - 0.2, f: N.C3, dur: 2.2, vol: 0.04, type: "sine", attack: 0.4, rel: 1.2, lp: 800, wet: 0.5 });
        rbell(v, fin, N.C6, 0.035, 1, LP);
        PENTA_HI.forEach((f, i) => celesta(v, fin + 0.2 + i * 0.055, f, 0.024, 0.7));
      } },

      { id: "celestial-choir", name: "Celestial Choir", desc: "A harp sweeps up to the stars, a heavenly choir swells from 'ooh' to 'aah', and the stars sing a little tune on top", play: (v) => {
        [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => harp(v, i * 0.03, f, 0.035 + i * 0.0015));
        [[N.C4, 0.9, 0.013], [N.G4, 1.0, 0.012], [N.C5, 1.05, 0.011], [N.E5, 1.1, 0.01]].forEach(([f, size, vol]) =>
          sing(v, { at: 0.25, dur: 2.7, f, size, vol, vw: [[0, "oo"], [0.6, "oh"], [0.95, "ah"], [2.7, "ah"]], attack: 0.45, rel: 0.9, wet: 0.6 }));
        held(v, { at: 0.25, f: N.C3, dur: 2.6, vol: 0.035, type: "sine", attack: 0.5, rel: 1.0, lp: 700, wet: 0.5 });
        // the stars' tune
        [[0.8, N.E6], [0.95, N.G6], [1.1, N.A6], [1.25, N.G6], [1.45, N.C7]].forEach(([at, f]) => celesta(v, at, f, 0.04, 1));
        rbell(v, 1.45, N.C6, 0.035, 1.1, LP);
        [N.E7, N.D7, N.C7, N.A6, N.G6].forEach((f, i) => celesta(v, 1.75 + i * 0.07, f, 0.02, 0.7));
      } },

      { id: "supernova", name: "Supernova", desc: "The sky gathers in a deep rising swell, then bursts: a boom, a bell, a storm of star sparkles and a long glowing chord", play: (v) => {
        // the swell
        held(v, { f: N.C2, dur: 1.0, vol: 0.05, type: "sine", attack: 0.7, rel: 0.25, lp: 500 });
        held(v, { f: N.G2, dur: 1.0, vol: 0.03, type: "sine", attack: 0.7, rel: 0.25, lp: 500 });
        wash(v, { dur: 0.8, vol: 0.04, f: 200, to: 3000, glide: 0.75, q: 0.8, attack: 0.7, wet: 0.4 });
        v.tone({ f: 200, to: 1600, glide: 0.75, dur: 0.78, vol: 0.015, attack: 0.6, lp: LP });
        // the burst
        const b = 0.75;
        v.tone({ at: b, f: 70, to: 38, glide: 0.3, dur: 0.5, vol: 0.12, attack: 0.003 });
        v.noise({ at: b, filter: "lowpass", f: 300, dur: 0.2, vol: 0.1, attack: 0.002 });
        rbell(v, b, N.C5, 0.06, 1.2, LP);
        [N.C5, N.G5, N.C6, N.E6].forEach((f) => glass(v, b + 0.05, f, 2.3, 0.022));
        for (let i = 0; i < 30; i++) {
          const at = b + 0.04 + 1.2 * Math.pow(i / 30, 1.4);
          celesta(v, at, PENTA_HI[(i * 4 + (i >> 2)) % PENTA_HI.length], 0.032 * (1 - i / 40), 0.6);
        }
        crackers(v, b + 0.05, 20, 1.0, 0.025);
      } },
    ],
  });
})();
