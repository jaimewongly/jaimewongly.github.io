/* Noon & Moon (noon-and-moon): win screen. "Now" copies noon-and-moon/js/sound.js:SND.win as it is in the game today
 * (Jaime's Sound Lab pick Music-Box Sky), played as night sweeps across the board, stars twinkle on the squares, and
 * morning comes back. The game puts a soft 4800 Hz low-pass over everything, so tones here carry lp: 4800.
 * The game's sun is a glockenspiel A5 and its moon a celesta E5; the new options use both.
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

  const LP = 4800;
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.4, lp: LP });
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const HARP = [[1, 1, 1.4], [2, 0.4, 0.8], [3, 0.18, 0.5], [4, 0.08, 0.3]];
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: HARP, attack: 0.004, wet: 0.4, lp: LP });
  // the sun's rays: the game's sun note (glockenspiel A5), then a run up from it
  const rays = (v, at, vol) => [N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => glock(v, at + i * 0.05, f, vol));

  window.SL_WINS.push({
    id: "noon-and-moon", name: "Noon & Moon", emoji: "🌅",
    note: "Plays as night sweeps across the board, stars twinkle on the squares, and the morning comes back. The new ones tell that story bigger: night falls, then the sun comes up with a choir, with bells, or with a rooster.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Music-Box Sky: a sweet little music-box melody, down and back up", play: (v) =>
        [[N.E6, 0], [N.D6, 0.15], [N.C6, 0.3], [N.G5, 0.45], [N.C6, 0.65], [N.E6, 0.8], [N.G6, 1.0]]
          .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.35, lp: LP })) },

      { id: "sunrise-choir", name: "Sunrise Choir", desc: "A hush of night with stars twinkling, then a choir swells from 'ooh' to a bright 'aah' as the sun's rays ring up", play: (v) => {
        // night: a low hum, the moon's note, stars
        held(v, { f: N.C3, dur: 1.2, vol: 0.04, type: "sine", attack: 0.3, rel: 0.5, lp: 600, wet: 0.4 });
        held(v, { f: N.G3, dur: 1.2, vol: 0.022, type: "sine", attack: 0.3, rel: 0.5, lp: 600, wet: 0.4 });
        celesta(v, 0, N.E5, 0.06, 1.2);
        [[0.12, N.E6], [0.26, N.C7], [0.38, N.G6], [0.52, N.A6], [0.66, N.E7]].forEach(([at, f]) => celesta(v, at, f, 0.028, 0.6));
        // the choir: "ooh" opening slowly to "aah" as the sun comes up
        [[N.C4, 0.9, 0.013], [N.G4, 1.0, 0.012], [N.C5, 1.05, 0.011], [N.E5, 1.1, 0.01]].forEach(([f, size, vol]) =>
          sing(v, { at: 0.55, dur: 2.5, f, size, vol, vw: [[0, "oo"], [0.7, "oh"], [1.05, "ah"], [2.5, "ah"]], attack: 0.55, rel: 0.8, wet: 0.5 }));
        // sunrise: the rays ring up, a bell, a glow of shimmer
        rays(v, 1.35, 0.035);
        wash(v, { at: 1.3, dur: 1.4, vol: 0.014, f: 3000, q: 0.8, attack: 0.5, wet: 0.5 });
        rbell(v, 1.65, N.C5, 0.05, 1.1, LP);
        harp(v, 1.65, N.C3, 0.06);
        [N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 2.05 + i * 0.1, f, 0.025));
      } },

      { id: "night-to-day-bells", name: "Night to Day Bells", desc: "A deep, soft moon bell and falling celesta, a harp sweep for the dawn, then bright bells peal up into a big sunny chord", play: (v) => {
        // night falls
        rbell(v, 0, N.C4, 0.06, 1.2, LP);
        [[0.25, N.E6], [0.4, N.C6], [0.55, N.A5], [0.7, N.E5]].forEach(([at, f]) => celesta(v, at, f, 0.045, 1));
        [[0.35, N.G7], [0.6, N.E7], [0.75, N.C7]].forEach(([at, f]) => celesta(v, at, f, 0.018, 0.5));
        // the dawn sweeps in
        [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => harp(v, 0.85 + i * 0.028, f, 0.04));
        // the sun bells peal up
        [N.G4, N.C5, N.E5, N.G5].forEach((f, i) => rbell(v, 1.2 + i * 0.12, f, 0.045, 0.9, LP));
        const fin = 1.72;
        rbell(v, fin, N.C4, 0.07, 1, LP);
        [N.C5, N.E5, N.G5].forEach((f, i) => rbell(v, fin + 0.03 + i * 0.03, f, 0.03, 1, LP));
        rays(v, fin + 0.1, 0.028);
      } },

      { id: "rooster-morning", name: "Rooster Morning", desc: "A sleepy owl says 'hoo-hoo' under the stars, then a rooster crows 'cock-a-doodle-doo!' and the sunrise bells ring", play: (v) => {
        // night: an owl and two stars
        [[0, 0.22, [[0, 380], [0.2, 360]]], [0.3, 0.36, [[0, 395], [0.32, 340]]]].forEach(([at, dur, pitch]) => {
          v.noise({ at, f: 2500, q: 0.5, dur: 0.05, vol: 0.012, attack: 0.01 });
          sing(v, { at: at + 0.02, dur, pitch, vw: "oo", size: 0.9, vol: 0.016, attack: 0.04, rel: dur * 0.5, wet: 0.5, vibDepth: 0.004 });
        });
        celesta(v, 0.12, N.E7, 0.025, 0.6);
        celesta(v, 0.5, N.C7, 0.025, 0.6);
        // the rooster: cock - a - doo - dle - dooooo
        sing(v, {
          at: 0.78, dur: 1.1, size: 1.4, vol: 0.02, wet: 0.3, top: 4000, vibDepth: 0.02,
          pitch: [[0, 520], [0.08, 640], [0.12, 600], [0.2, 700], [0.34, 760], [0.38, 700], [0.47, 780], [0.6, 830], [0.9, 810], [1.05, 560]],
          amp: [[0.01, 1], [0.08, 1], [0.1, 0.05], [0.11, 0.8], [0.16, 0.8], [0.18, 0.05], [0.2, 1], [0.33, 1], [0.35, 0.1], [0.36, 0.8], [0.43, 0.8], [0.45, 0.05], [0.47, 1], [0.9, 0.9], [1.05, 0]],
          vw: [[0, "ah"], [0.1, "ah"], [0.2, "oo"], [0.36, "eh"], [0.47, "oo"], [0.6, "oh"], [1.05, "oo"]],
        });
        // sunrise
        const fin = 1.8;
        rays(v, fin, 0.035);
        rbell(v, fin + 0.05, N.C4, 0.06, 1.1, LP);
        [N.C5, N.E5, N.G5].forEach((f, i) => rbell(v, fin + 0.35 + i * 0.04, f, 0.03, 0.9, LP));
        v.bell({ at: fin + 0.05, f: N.C3, vol: 0.06, parts: INST.marimba, wet: 0.2 });
      } },
    ],
  });
})();
