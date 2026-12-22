/* Fish Tanks (aquarium-puzzle): win screen. "Now" copies aquarium-puzzle/js/sound.js:SND.sparkle as it is in the game
 * today (Jaime's Sound Lab pick Bubble Fanfare), played 0.15 s after the solve; little bubbles follow as each fish
 * swims home. The game puts a soft 5200 Hz low-pass over everything, so tones here carry lp: 5200.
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

  const LP = 5200;
  // the game's bubble: a quick upward blip with a touch of room
  const bubble = (v, f, at, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.004, wet: 0.2, lp: LP });
  // a stream of bubbles rising (a fixed pattern, so every play is the same)
  const bubbles = (v, at, n, span, lo, hi, vol) => { for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1); bubble(v, lo + (hi - lo) * k + ((i * 173) % 200), at + span * k + ((i * 37) % 30) / 1000, vol); } };
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.4, lp: LP });
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, wet: 0.45, lp: LP });
  const HARP = [[1, 1, 1.4], [2, 0.4, 0.8], [3, 0.18, 0.5], [4, 0.08, 0.3]];
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: HARP, attack: 0.004, wet: 0.4, lp: LP });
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
  const PENTA_HI = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7];

  window.SL_WINS.push({
    id: "fish-tanks", name: "Fish Tanks", emoji: "🐠",
    note: "Plays just after the solve; then the fish swim home into the full tanks with little bubbles. The new ones are under the sea: a treasure chest opening, a friendly whale, and a big splash.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Bubble Fanfare: a happy run of bubbles and bells", play: (v) => {
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => { bubble(v, f * 0.6, i * 0.1, 0.07); v.bell({ at: i * 0.1 + 0.02, f, vol: 0.07, parts: INST.glock, wet: 0.35, lp: LP }); });
        v.bell({ at: 0.5, f: N.E7, vol: 0.05, parts: INST.chime, wet: 0.45, lp: LP });
      } },

      { id: "treasure-chest", name: "Treasure Chest", desc: "The tank's treasure chest creaks open, bubbles escape, gold glitters out, and a harp sweeps up into a big bell chord", play: (v) => {
        // the creak and the lid
        held(v, { pitch: [[0, 80], [0.36, 135]], dur: 0.38, vol: 0.025, attack: 0.05, rel: 0.08, lp: 700 });
        for (let i = 0; i < 10; i++) v.noise({ at: 0.36 * Math.sqrt(i / 10), f: 1200, dur: 0.012, vol: 0.03, q: 4, attack: 0.001 });
        v.noise({ at: 0.4, filter: "lowpass", f: 350, dur: 0.1, vol: 0.1, attack: 0.001 });
        v.tone({ at: 0.4, f: 140, to: 90, glide: 0.08, dur: 0.12, vol: 0.06, attack: 0.002 });
        bubbles(v, 0.42, 10, 0.35, 500, 1400, 0.06);
        // the gold glitters
        wash(v, { at: 0.45, dur: 1.0, vol: 0.018, f: 4000, q: 1, attack: 0.2, wet: 0.4 });
        for (let i = 0; i < 18; i++) celesta(v, 0.45 + i * 0.035, PENTA_HI[(i * 5) % PENTA_HI.length], 0.026);
        // the harp sweeps up into the big chord
        [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => harp(v, 1.0 + i * 0.03, f, 0.045));
        const fin = 1.25;
        rbell(v, fin, N.C5, 0.05, 1, LP);
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: fin + i * 0.03, f, vol: 0.04, parts: INST.softBell, wet: 0.45, lp: LP }));
        harp(v, fin, N.C3, 0.07);
        glock(v, fin + 0.3, N.C7, 0.035);
        glock(v, fin + 0.42, N.E7, 0.03);
      } },

      { id: "whale-hello", name: "Whale Hello", desc: "A friendly whale sings two happy rising calls through the water, bubbles stream up, and a shimmering vibraphone chord rings", play: (v) => {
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
      } },

      { id: "big-splash", name: "Big Splash", desc: "A big happy splash and a burst of bubbles, then marimba and bells play 'ta-da-da-DAA' as a fish leaps", play: (v) => {
        // the splash: a whoosh of water, a low plunge, and droplets
        wash(v, { dur: 0.7, vol: 0.12, filter: "lowpass", f: 3000, to: 700, glide: 0.6, q: 0.7, attack: 0.008, wet: 0.3 });
        v.tone({ f: 120, to: 55, glide: 0.2, dur: 0.3, vol: 0.1, attack: 0.003 });
        for (let i = 0; i < 10; i++) {
          const at = 0.05 + ((i * 7919) % 1000) / 1000 * 0.45;
          v.tone({ at, f: 1100 + ((i * 431) % 900), to: 2100 + ((i * 431) % 900), glide: 0.03, dur: 0.05, vol: 0.018, attack: 0.002, lp: LP });
        }
        bubbles(v, 0.15, 22, 0.75, 500, 1800, 0.05);
        // ta-da-da-DAA
        [[0.55, N.G5], [0.67, N.C6], [0.79, N.E6]].forEach(([at, f]) => { v.bell({ at, f, vol: 0.06, parts: INST.marimba, wet: 0.15 }); glock(v, at, f, 0.025); });
        const fin = 0.95;
        [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: fin, f, vol: 0.055, parts: INST.marimba, wet: 0.15 }));
        v.bell({ at: fin, f: N.C3, vol: 0.09, parts: INST.marimba, wet: 0.15 });
        rbell(v, fin, N.C5, 0.05, 1, LP);
        glock(v, fin, N.G6, 0.04);
        // the fish leaps and lands: a little splash
        wash(v, { at: fin + 0.05, dur: 0.4, vol: 0.05, filter: "lowpass", f: 2600, to: 900, glide: 0.35, q: 0.7, attack: 0.006, wet: 0.3 });
        [N.C7, N.G6, N.E7].forEach((f, i) => glock(v, fin + 0.25 + i * 0.1, f, 0.03));
      } },
    ],
  });
})();
