/* Pixel Pals Picross (pixel-pals-picross): win screen. "Now" copies pixel-pals-picross/js/sound.js:Sfx.win as it is
 * in the game today (Jaime's Sound Lab pick Pixel Party), played once the picture has popped in, with a sparkle burst;
 * the pal hops out on the win card 1.1 s later. The new options are bigger video-game wins with the same soft,
 * rounded square-wave voice (low-passed, so never harsh), real drums and bells around it.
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

  // the game's soft chiptune note: a square wave with its edges filed off
  const chip = (v, at, f, dur, vol) => v.tone({ at, f, dur, vol, type: "square", lp: 2200, attack: 0.006 });
  // a held chip note (with a real sustain), for leads and chords
  const lead = (v, at, f, dur, vol, vib) => held(v, { at, f, dur, vol, type: "square", attack: 0.006, rel: Math.min(0.08, dur * 0.4), lp: 2600, vib: vib ? [6, 0.008] : null });
  const bass = (v, at, f, dur, vol) => held(v, { at, f, dur, vol, type: "triangle", attack: 0.005, rel: Math.min(0.08, dur * 0.4), lp: 3000 });
  // (drums use band-pass noise: quick runs of high-passed v.noise bursts can click loudly in Chrome)
  const kick = (v, at, vol) => v.tone({ at, f: 160, to: 45, glide: 0.08, dur: 0.14, vol, attack: 0.002 });
  const snare = (v, at, vol) => { v.noise({ at, f: 3000, q: 0.5, dur: 0.09, vol, rate: 0.5, attack: 0.001 }); v.tone({ at, f: 220, to: 160, glide: 0.05, dur: 0.06, vol: vol * 0.6, type: "triangle", attack: 0.001 }); };
  const hat = (v, at, vol) => v.noise({ at, f: 8000, q: 0.7, dur: 0.025, vol, attack: 0.001 });
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.4 });
  // the game's Twinkle Pops notes
  const POPS = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7];

  window.SL_WINS.push({
    id: "pixel-pals-picross", name: "Pixel Pals Picross", emoji: "👾",
    note: "Plays when the coloured picture has popped in, with a burst of sparkles; the pal hops out on the win card a second later. The new ones are bigger video-game wins: a level-clear fanfare, the fuzzy monsters cheering, and pixel fireworks.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Pixel Party: a soft, happy square-wave fanfare with a bell on the last note", play: (v) => {
        [[N.C6, 0, 0.08], [N.E6, 0.09, 0.08], [N.G6, 0.18, 0.08], [N.C7, 0.27, 0.12], [N.G6, 0.42, 0.08], [N.C7, 0.51, 0.45]].forEach(([f, at, dur]) =>
          v.tone({ at, f, dur, vol: 0.035, type: "square", lp: 2200, attack: 0.006 }));
        v.bell({ at: 0.51, f: N.C7, vol: 0.03, parts: INST.glock, wet: 0.4 });
      } },

      { id: "level-clear", name: "Level Clear", desc: "A proper video-game 'stage clear': a quick run up, three big chord hits climbing, drums, and a sparkle of bells", play: (v) => {
        // the run up, with drums
        [[N.G5, 0], [N.C6, 0.07], [N.E6, 0.14], [N.G6, 0.21]].forEach(([f, at]) => lead(v, at, f, 0.065, 0.03));
        lead(v, 0.28, N.C7, 0.18, 0.028);
        bass(v, 0, N.C3, 0.42, 0.07);
        kick(v, 0, 0.12); kick(v, 0.28, 0.12);
        for (let i = 0; i < 7; i++) hat(v, i * 0.07, 0.02);
        // three chord hits: A-flat, B-flat, then C held
        const hits = [[0.5, [N.Ab5, N.C6, N.Eb6], N.Ab2, 0.12], [0.64, [N.Bb5, N.D6, N.F6], N.Bb2, 0.12], [0.78, [N.C6, N.E6, N.G6], N.C3, 0.85]];
        hits.forEach(([at, chord, b, dur]) => {
          chord.forEach((f, i) => lead(v, at, f, dur, i === 2 ? 0.026 : 0.017, dur > 0.5));
          bass(v, at, b, dur, 0.08);
          kick(v, at, 0.12); snare(v, at, 0.05);
        });
        lead(v, 0.78, N.C7, 0.85, 0.02, true);
        wash(v, { at: 0.78, dur: 1.0, vol: 0.04, filter: "highpass", f: 5000, q: 0.5, attack: 0.005, wet: 0.4 });
        // the sparkle on top as the chord rings
        [N.C6, N.E6, N.G6, N.C7, N.E7, N.G7].forEach((f, i) => glock(v, 0.85 + i * 0.05, f, 0.028));
        glock(v, 1.3, N.C7, 0.04);
      } },

      { id: "monster-cheer", name: "Monster Cheer", desc: "A chip 'ba-da-bing', then three fuzzy monsters, big, middle and tiny, shout 'yaaay!', and a fanfare and twinkles finish", play: (v) => {
        [N.C6, N.E6, N.G6].forEach((f, i) => chip(v, i * 0.07, f, 0.07, 0.035));
        kick(v, 0, 0.1);
        kick(v, 0.26, 0.12); snare(v, 0.26, 0.05);
        wash(v, { at: 0.26, dur: 0.8, vol: 0.035, filter: "highpass", f: 5000, q: 0.5, attack: 0.005, wet: 0.4 });
        [N.C5, N.E5, N.G5].forEach((f) => lead(v, 0.26, f, 0.25, 0.016));
        bass(v, 0.26, N.C3, 0.3, 0.07);
        // "yaaay!": the big fuzzy one, the middle one and the tiny one, each a moment after the last
        const yay = [[0.28, 165, 0.85, 0.016], [0.31, 290, 1, 0.013], [0.34, 510, 1.22, 0.01]];
        yay.forEach(([at, p, size, vol]) => sing(v, {
          at, dur: 0.72, size, vol, wet: 0.25,
          pitch: [[0, p], [0.12, p * 1.36], [0.5, p * 1.28], [0.7, p * 1.12]],
          vw: [[0, "ee"], [0.09, "eh"], [0.5, "eh"], [0.7, "ee"]],
        }));
        // the fanfare finish: a quick run, a held chord, and Twinkle Pops
        [N.G6, N.A6, N.B6].forEach((f, i) => chip(v, 1.05 + i * 0.07, f, 0.07, 0.03));
        const fin = 1.26;
        [N.C6, N.E6, N.G6].forEach((f, i) => lead(v, fin, f, 0.7, i === 2 ? 0.024 : 0.016, true));
        bass(v, fin, N.C3, 0.7, 0.08);
        kick(v, fin, 0.12); snare(v, fin, 0.05);
        POPS.forEach((f, i) => v.bell({ at: fin + 0.05 + i * 0.07, f, vol: 0.026, parts: INST.glock, len: 0.4, wet: 0.35 }));
      } },

      { id: "pixel-fireworks", name: "Pixel Fireworks", desc: "Three fireworks whistle up and burst into bell sparks, crackling, then a big chip chord and a last bright burst", play: (v) => {
        // each firework: a whistle going up, a boom, crackles, and its sparks falling as bells
        const rocket = (at, sparks, vol) => {
          v.tone({ at, f: 520, to: 1500, glide: 0.38, dur: 0.4, vol: 0.012, type: "square", lp: 2000, attack: 0.05 });
          const b = at + 0.42;
          v.noise({ at: b, filter: "lowpass", f: 320, dur: 0.25, vol: 0.13 * vol, rate: 0.4, attack: 0.001 });
          v.tone({ at: b, f: 100, to: 40, glide: 0.2, dur: 0.3, vol: 0.09 * vol, attack: 0.002 });
          crackers(v, b + 0.04, 12, 0.4, 0.03 * vol);
          sparks.forEach((f, i) => glock(v, b + 0.03 + i * 0.045, f, 0.028));
        };
        rocket(0, [N.C7, N.G6, N.E6, N.C6], 1);
        rocket(0.3, [N.E7, N.C7, N.A6, N.E6], 0.9);
        rocket(0.6, [N.G7, N.E7, N.D7, N.B6, N.G6], 1);
        // the finale: the big one bursts as the chord lands
        const fin = 1.2;
        v.noise({ at: fin, filter: "lowpass", f: 300, dur: 0.3, vol: 0.15, rate: 0.4, attack: 0.001 });
        v.tone({ at: fin, f: 90, to: 38, glide: 0.25, dur: 0.4, vol: 0.11, attack: 0.002 });
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => lead(v, fin, f, 0.9, i === 3 ? 0.022 : 0.015, true));
        bass(v, fin, N.C3, 0.9, 0.08);
        crackers(v, fin + 0.05, 26, 0.9, 0.04);
        [N.C6, N.E6, N.G6, N.C7, N.E7, N.G7, N.C7].forEach((f, i) => glock(v, fin + 0.08 + i * 0.06, f, 0.03));
      } },
    ],
  });
})();
