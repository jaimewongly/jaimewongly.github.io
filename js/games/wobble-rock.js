/* Wobble Rock - the stone heads' voices when a level is won. Each head hops twice: a short rising
 * "hup" on the first hop, then a falling "hoh" as it lands the second, each head at its own pitch.
 * note(), noise(), voiced() and VOICES are copied as they are from the game (balance repo, js/sound.js,
 * commit 531bddf); only the way out changes (v.out instead of the game's master).
 * Happy Hoo (round 3) is in the game now (balance 05b222f), flagged "now". levelAs puts the styles at the House win level,
 * so tools/level-match makes all four styles equally loud.
 */
(function () {
  "use strict";

  // one soft note: a sine with a quick rise and a gentle fall
  function note(v, freq, at = 0, len = 0.22, vol = 1, type = "sine") {
    const c = v.ctx, t = v.t0 + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); v.out(g); o.start(t); o.stop(t + len + 0.02);
  }
  // a short burst of soft noise
  function noise(v, at, len, vol, freq, q = 1, type = "bandpass") {
    const c = v.ctx, t = v.t0 + at, n = Math.ceil(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g); v.out(g); src.start(t); src.stop(t + len + 0.02);
  }
  // a little voice: a buzzy tone gliding from f0 to f1 through vowel formants, with a 7 Hz wobble
  function voiced(v, f0, f1, at, len, formants, vol, type = "sawtooth") {
    const c = v.ctx, t = v.t0 + at, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    lfo.frequency.value = 7; lg.gain.value = f0 * 0.025; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const [fc, q, amp] of formants) {
      const f = c.createBiquadFilter(), a = c.createGain(); f.type = "bandpass"; f.frequency.value = fc; f.Q.value = q; a.gain.value = amp;
      o.connect(f).connect(a).connect(g);
    }
    v.out(g); o.start(t); o.stop(t + len + 0.03); lfo.start(t); lfo.stop(t + len + 0.03);
  }
  // [hup, hoh] for each style, exactly as in the game
  const VOICES = {
    grunt: [(v, p, at) => { noise(v, at, 0.05, 0.22, 1400, 0.8); voiced(v, 105 * p, 135 * p, at + 0.03, 0.13, [[340, 4, 2.6], [860, 6, 1.3]], 1); },
            (v, p, at) => { noise(v, at, 0.06, 0.22, 1100, 0.8); voiced(v, 120 * p, 88 * p, at + 0.04, 0.24, [[480, 4, 2.6], [880, 6, 1.2]], 1); }],
    boop:  [(v, p, at) => { note(v, 220 * p, at, 0.12, 0.6, "sine"); note(v, 330 * p, at + 0.02, 0.08, 0.2, "sine"); },
            (v, p, at) => { voiced(v, 260 * p, 170 * p, at, 0.2, [[400, 2, 2.2]], 0.8, "triangle"); }],
    hum:   [(v, p, at) => { voiced(v, 140 * p, 150 * p, at, 0.12, [[250, 3, 3]], 1, "triangle"); },
            (v, p, at) => { voiced(v, 150 * p, 120 * p, at, 0.22, [[250, 3, 3], [600, 5, 0.6]], 1, "triangle"); }],
    oof:   [(v, p, at) => { noise(v, at, 0.07, 0.4, 500, 1, "lowpass"); voiced(v, 90 * p, 70 * p, at, 0.12, [[420, 4, 2.6], [900, 6, 1]], 1); },
            (v, p, at) => { noise(v, at, 0.05, 0.3, 900, 0.8); voiced(v, 85 * p, 62 * p, at + 0.03, 0.26, [[380, 4, 2.6], [760, 6, 1.2]], 1); }],
  };
  const HOP2 = 0.6;                                   // the second hop starts this much later (as in the game)
  // one head: "hup" as it hops, "hoh" as it lands the second hop
  const head = (v, style, p, d) => { VOICES[style][0](v, p, d + 0.06); VOICES[style][1](v, p, d + HOP2 + 0.3); };
  // three heads, left to right, a ripple of hops; each its own pitch (the game's first three)
  const chorus = (v, style) => [[1, 0.05], [1.22, 0.2], [0.88, 0.35]].forEach(([p, d]) => head(v, style, p, d));

  /* Round 2: real deep voices. Jaime found round 1 honky and buzzy. These are made the way speech
   * synthesisers make a voice: a buzz from the "throat" goes through three resonances in a row (the
   * mouth's formants, cascaded like a real vocal tract, so the high buzz rolls away naturally), and
   * the formants move during the word, which is what makes it sound like a vowel being said, not a
   * note. A breathy "h" goes through the same mouth, the pitch has a tiny natural unsteadiness, and
   * a bigger head has a lower pitch AND a bigger mouth (lower formants). */
  const V = {                         // vowel formants (Hz) for a deep voice: F1, F2, F3
    uh: [600, 1120, 2350], o: [470, 800, 2350], u: [330, 740, 2250], a: [700, 1080, 2400],
    e: [440, 1750, 2450], i: [290, 2100, 2700], p: [260, 700, 2150],
  };
  const BW = [100, 130, 210];         // formant bandwidths: wide enough to stay soft, not honky
  // say one syllable. s: { at, h (breath before the voice, s), dur, f: [[t, Hz]...], fm: [[t, vowel]...],
  //   vol, breath (0-1), close (lips shut at the end, the "p" in "hup") }; p = pitch, size = mouth size
  function say(v, s, p, size) {
    const c = v.ctx, t0 = v.t0 + s.at, tv = t0 + (s.h || 0), end = tv + s.dur;
    // the mouth: three resonant filters in a row, then a gentle top cut
    const mouth = c.createGain(), res = [0, 1, 2].map(() => c.createBiquadFilter()), top = c.createBiquadFilter(), amp = c.createGain();
    res.forEach((r, k) => {
      r.type = "lowpass";
      s.fm.forEach(([at, vw], j) => { const hz = V[vw][k] * size; if (j === 0) r.frequency.setValueAtTime(hz, t0); else r.frequency.linearRampToValueAtTime(hz, tv + at); });
      r.Q.value = 20 * Math.log10(V[s.fm[0][1]][k] / BW[k]);   // a lowpass Q is its peak in dB
    });
    top.type = "lowpass"; top.frequency.value = 3600; top.Q.value = 0;
    mouth.connect(res[0]).connect(res[1]).connect(res[2]).connect(top).connect(amp);
    amp.gain.value = s.vol || 1;
    v.out(amp, 0.12);
    // the throat: a buzz with a natural pitch line and a little unsteadiness
    const o = c.createOscillator(), vg = c.createGain();
    o.type = "sawtooth";
    s.f.forEach(([at, hz], j) => { if (j === 0) o.frequency.setValueAtTime(hz * p, tv); else o.frequency.exponentialRampToValueAtTime(hz * p, tv + at); });
    for (const [rate, depth] of [[5.3, 0.012], [2.1, 0.008], [11.7, 0.004]]) {
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = rate * (0.9 + Math.random() * 0.2); lg.gain.value = s.f[0][1] * p * depth;
      l.connect(lg).connect(o.frequency); l.start(tv); l.stop(end + 0.05);
    }
    vg.gain.setValueAtTime(0.0001, tv);
    vg.gain.exponentialRampToValueAtTime(1, tv + 0.035);
    if (s.close) { vg.gain.setValueAtTime(1, end - 0.03); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
    else { vg.gain.setValueAtTime(1, tv + s.dur * 0.45); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
    o.connect(vg).connect(mouth); o.start(tv); o.stop(end + 0.05);
    // the breath: an "h" before the voice, then a little air under it
    const n = c.createBufferSource(), nh = c.createBiquadFilter(), ng = c.createGain(), br = s.breath == null ? 0.12 : s.breath;
    const len = s.dur + (s.h || 0) + 0.1, buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf; nh.type = "highpass"; nh.frequency.value = 300;
    ng.gain.setValueAtTime(0.0001, t0);
    if (s.h) { ng.gain.exponentialRampToValueAtTime(0.35, t0 + s.h * 0.5); ng.gain.setValueAtTime(0.35, tv - 0.01); }
    ng.gain.exponentialRampToValueAtTime(Math.max(br * 0.35, 0.0002), tv + 0.04);
    ng.gain.setValueAtTime(Math.max(br * 0.35, 0.0002), end - s.dur * 0.4);
    ng.gain.exponentialRampToValueAtTime(0.0001, end);
    n.connect(nh).connect(ng).connect(mouth); n.start(t0); n.stop(end + 0.05);
  }
  // each style: [hup, hoh], each a list of syllables
  const DEEP = {
    "deep-hup": [
      [{ at: 0, h: 0.05, dur: 0.17, f: [[0, 100], [0.17, 118]], fm: [[0, "uh"], [0.13, "uh"], [0.17, "p"]], close: true }],
      [{ at: 0, h: 0.07, dur: 0.4, f: [[0, 112], [0.08, 109], [0.4, 78]], fm: [[0, "o"], [0.15, "o"], [0.4, "u"]] }],
    ],
    "ho-ho": [
      [{ at: 0, h: 0.06, dur: 0.18, f: [[0, 90], [0.06, 98], [0.18, 88]], fm: [[0, "o"], [0.18, "o"]], breath: 0.2 }],
      [{ at: 0, h: 0.05, dur: 0.15, f: [[0, 96], [0.15, 88]], fm: [[0, "o"], [0.15, "o"]], breath: 0.2 },
       { at: 0.22, h: 0.05, dur: 0.36, f: [[0, 92], [0.36, 70]], fm: [[0, "o"], [0.36, "u"]], breath: 0.2 }],
    ],
    "hey-ho": [
      [{ at: 0, h: 0.05, dur: 0.2, f: [[0, 100], [0.2, 126]], fm: [[0, "e"], [0.08, "e"], [0.2, "i"]] }],
      [{ at: 0, h: 0.06, dur: 0.38, f: [[0, 116], [0.1, 110], [0.38, 80]], fm: [[0, "o"], [0.2, "o"], [0.38, "u"]] }],
    ],
    yeah: [
      [{ at: 0, dur: 0.17, f: [[0, 98], [0.17, 116]], fm: [[0, "i"], [0.06, "uh"], [0.17, "uh"]] }],
      [{ at: 0, dur: 0.44, f: [[0, 120], [0.12, 112], [0.44, 84]], fm: [[0, "i"], [0.11, "a"], [0.44, "a"]] }],
    ],
    "gentle-giant": [
      [{ at: 0, h: 0.03, dur: 0.15, f: [[0, 80], [0.15, 90]], fm: [[0, "u"], [0.11, "u"], [0.15, "p"]], close: true, breath: 0.25 }],
      [{ at: 0, h: 0.04, dur: 0.52, f: [[0, 88], [0.1, 86], [0.52, 64]], fm: [[0, "u"], [0.25, "o"], [0.52, "u"]], breath: 0.3 }],
    ],
  };
  // a bigger head (lower pitch) has a bigger mouth too
  const deepBlip = (v, style, which, p, at) => DEEP[style][which].forEach((s) => say(v, Object.assign({}, s, { at: at + s.at }), p, 0.94 / Math.pow(p, 0.3)));
  const deepHead = (v, style, p, d) => { deepBlip(v, style, 0, p, d + 0.06); deepBlip(v, style, 1, p, d + HOP2 + 0.3); };
  const deepChorus = (v, style) => [[1, 0.05], [1.22, 0.2], [0.88, 0.35]].forEach(([p, d]) => deepHead(v, style, p, d));
  const DEEP_STYLES = [
    ["deep-hup", "Deep Hup-Hoh", "A deep 'hup!' then a big, falling 'hohh'"],
    ["ho-ho", "Jolly Ho-Ho", "A warm, breathy 'ho!' then 'ho-hooo'"],
    ["hey-ho", "Hey-Ho", "A cheerful deep 'hey!' then 'hoh'"],
    ["yeah", "Yeah!", "A deep 'yuh!' then a happy 'yeaah'"],
    ["gentle-giant", "Gentle Giant", "The deepest and softest: 'oop' then a long 'ooh'"],
  ];

  /* Round 3: Gentle Giant, more human. Jaime picked Gentle Giant but it still sounded a bit machine-like
   * and buzzy. What changes:
   *   - the throat is a real vocal-fold pulse (a Rosenberg glottal pulse) instead of a sawtooth: its
   *     overtones fall away like a voice's do, so there's no hard buzz on top;
   *   - the pitch and loudness wander randomly (jitter and shimmer), never in a regular wobble;
   *   - each word scoops up into its note, as people do; a softer top and a little more room.
   * Options: warmer/breathier, two throats a hair apart (fuller), a gravelly end (creak), and an "hoo". */
  const waves = new WeakMap();
  function glottal(c, tp, tn) {         // one period of the pulse's slope, as a wave the oscillator can play
    const key = tp + "/" + tn, m = waves.get(c) || new Map(); waves.set(c, m);
    if (m.has(key)) return m.get(key);
    const N = 2048, g = new Float32Array(N), d = new Float32Array(N);
    for (let i = 0; i < N; i++) { const t = i / N; g[i] = t < tp ? 0.5 * (1 - Math.cos(Math.PI * t / tp)) : t < tp + tn ? Math.cos(Math.PI * (t - tp) / (2 * tn)) : 0; }
    for (let i = 0; i < N; i++) d[i] = g[(i + 1) % N] - g[i];
    const H = 64, re = new Float32Array(H + 1), im = new Float32Array(H + 1);
    for (let k = 1; k <= H; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const w = 2 * Math.PI * k * i / N; a += d[i] * Math.cos(w); b += d[i] * Math.sin(w); } re[k] = a; im[k] = b; }
    const w = c.createPeriodicWave(re, im); m.set(key, w); return w;
  }
  // a smooth random line between -1 and 1 (rate = new points per second), to wander a pitch or a loudness
  function wander(c, t, len, rate) {
    const sr = c.sampleRate, n = Math.ceil(sr * len), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), step = sr / rate;
    let a = Math.random() * 2 - 1, z = Math.random() * 2 - 1;
    for (let i = 0; i < n; i++) { const k = i % Math.round(step); if (k === 0 && i) { a = z; z = Math.random() * 2 - 1; } const u = k / Math.round(step); d[i] = a + (z - a) * (1 - Math.cos(Math.PI * u)) / 2; }
    const s = c.createBufferSource(); s.buffer = b; s.start(t); s.stop(t + len); return s;
  }
  // s as for say(), plus: tp/tn (pulse shape: a longer tn is softer), jit, shim, dbl (a second throat, cents),
  // creak (gravel at the end), top (the top cut), wet
  function sayHuman(v, s, p, size) {
    const c = v.ctx, t0 = v.t0 + s.at, tv = t0 + (s.h || 0), end = tv + s.dur;
    const mouth = c.createGain(), res = [0, 1, 2].map(() => c.createBiquadFilter()), top = c.createBiquadFilter(), sh = c.createGain(), amp = c.createGain();
    res.forEach((r, k) => {
      r.type = "lowpass";
      s.fm.forEach(([at, vw], j) => { const hz = V[vw][k] * size; if (j === 0) r.frequency.setValueAtTime(hz, t0); else r.frequency.linearRampToValueAtTime(hz, tv + at); });
      r.Q.value = 20 * Math.log10(V[s.fm[0][1]][k] / BW[k]);
    });
    top.type = "lowpass"; top.frequency.value = s.top || 2600; top.Q.value = -3;
    mouth.connect(res[0]).connect(res[1]).connect(res[2]).connect(top).connect(sh).connect(amp);
    // shimmer: the loudness wanders a few percent
    sh.gain.value = 1; const shw = wander(c, t0, end - t0 + 0.1, 18), shg = c.createGain(); shg.gain.value = s.shim == null ? 0.06 : s.shim; shw.connect(shg).connect(sh.gain);
    amp.gain.value = s.vol || 1;
    v.out(amp, s.wet == null ? 0.18 : s.wet);
    const f0 = s.f[0][1] * p, wave = glottal(c, s.tp || 0.42, s.tn || 0.22);
    const throat = (detune, gain, delay) => {
      const o = c.createOscillator(), vg = c.createGain(), tt = tv + delay;
      o.setPeriodicWave(wave); o.detune.value = detune;
      o.frequency.setValueAtTime(f0 * 0.93, tt);                         // scoop up into the note
      o.frequency.exponentialRampToValueAtTime(f0, tt + 0.05);
      s.f.forEach(([at, hz], j) => { if (j) o.frequency.exponentialRampToValueAtTime(hz * p * (s.creak && j === s.f.length - 1 ? 0.8 : 1), tt + at); });
      // jitter: quick small random pitch wander, plus a slower drift
      for (const [rate, depth] of [[16, s.jit == null ? 0.012 : s.jit], [3.5, 0.01]]) { const w = wander(c, tt, s.dur + 0.1, rate), wg = c.createGain(); wg.gain.value = f0 * depth; w.connect(wg).connect(o.frequency); }
      if (s.creak) {                       // gravel: big, fast pitch roughness that grows at the very end
        const w = wander(c, tt, s.dur + 0.1, 45), wg = c.createGain();
        wg.gain.setValueAtTime(0, tt); wg.gain.setValueAtTime(0, tt + s.dur * 0.55); wg.gain.linearRampToValueAtTime(f0 * 0.12, tt + s.dur);
        w.connect(wg).connect(o.frequency);
      }
      vg.gain.setValueAtTime(0.0001, tt);
      vg.gain.exponentialRampToValueAtTime(gain, tt + 0.045);
      if (s.close) { vg.gain.setValueAtTime(gain, end - 0.03); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
      else { vg.gain.setValueAtTime(gain, tt + s.dur * 0.4); vg.gain.exponentialRampToValueAtTime(0.0001, end); }
      o.connect(vg).connect(mouth); o.start(tt); o.stop(end + 0.05);
    };
    throat(0, 1, 0);
    if (s.dbl) throat(s.dbl, 0.7, 0.012);
    // breath, as in say()
    const n = c.createBufferSource(), nh = c.createBiquadFilter(), ng = c.createGain(), br = s.breath == null ? 0.25 : s.breath;
    const len = s.dur + (s.h || 0) + 0.1, buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf; nh.type = "highpass"; nh.frequency.value = 300;
    ng.gain.setValueAtTime(0.0001, t0);
    if (s.h) { ng.gain.exponentialRampToValueAtTime(0.35, t0 + s.h * 0.5); ng.gain.setValueAtTime(0.35, tv - 0.01); }
    ng.gain.exponentialRampToValueAtTime(Math.max(br * 0.35, 0.0002), tv + 0.04);
    ng.gain.setValueAtTime(Math.max(br * 0.35, 0.0002), end - s.dur * 0.4);
    ng.gain.exponentialRampToValueAtTime(0.0001, end);
    n.connect(nh).connect(ng).connect(mouth); n.start(t0); n.stop(end + 0.05);
  }
  const GG = DEEP["gentle-giant"], gg = (k, extra) => GG[k].map((s) => Object.assign({}, s, extra));
  const GIANT = {
    "human-giant": [gg(0), gg(1)],
    "warm-giant": [gg(0, { tn: 0.32, breath: 0.45, top: 2200 }), gg(1, { tn: 0.32, breath: 0.5, top: 2200 })],
    "rich-giant": [gg(0, { dbl: 9 }), gg(1, { dbl: 9 })],
    "rumbly-giant": [gg(0), gg(1, { creak: true })],
    "hoo-giant": [
      [{ at: 0, h: 0.06, dur: 0.17, f: [[0, 82], [0.17, 92]], fm: [[0, "u"], [0.13, "u"], [0.17, "p"]], close: true, breath: 0.3 }],
      [{ at: 0, h: 0.06, dur: 0.6, f: [[0, 86], [0.18, 96], [0.6, 64]], fm: [[0, "u"], [0.2, "u"], [0.4, "o"], [0.6, "u"]], breath: 0.3 }],
    ],
  };
  const giantBlip = (v, style, which, p, at) => GIANT[style][which].forEach((s) => sayHuman(v, Object.assign({}, s, { at: at + s.at }), p, 0.94 / Math.pow(p, 0.3)));
  const giantHead = (v, style, p, d) => { giantBlip(v, style, 0, p, d + 0.06); giantBlip(v, style, 1, p, d + HOP2 + 0.3); };
  const giantChorus = (v, style) => [[1, 0.05], [1.22, 0.2], [0.88, 0.35]].forEach(([p, d]) => giantHead(v, style, p, d));
  const GIANT_STYLES = [
    ["human-giant", "More Human", "Gentle Giant with a real throat: softer, no buzz, a natural wobble"],
    ["warm-giant", "Warm and Breathy", "Softer still, with more breath in it, like a sleepy giant"],
    ["rich-giant", "Rich and Full", "Two throats a hair apart, for a fuller, rounder voice"],
    ["rumbly-giant", "Rumbly", "The long 'ooh' ends in a gentle, gravelly rumble"],
    ["hoo-giant", "Happy Hoo", "A breathy 'hoop!' then a 'hoo-ooh' that lifts, then falls"],
  ];

  const STYLES = [
    ["grunt", "Grunt (round 1)", "A breathy 'h' then a low buzzy 'hup!' and 'hoh'"],
    ["boop", "Boop", "Round and soft: a gentle 'boop', then a sliding 'ooh'"],
    ["hum", "Hum", "Closed-mouth 'mm-hm', warm and quiet"],
    ["oof", "Oof", "A low thump of a voice: 'oof!' and a deep 'hoh'"],
  ];

  window.SoundLab.addGame({
    id: "wobble-rock",
    name: "Wobble Rock: head voices",
    emoji: "🗿",
    group: "spotlight",
    spotlight: true,
    // loudness for tools/level-match: every style sits at the House win level
    levelAs: { "giant-chorus": ["win", 0], "giant-one-head": ["win", -2], "deep-chorus": ["win", 0], "deep-one-head": ["win", -2], chorus: ["win", 0], "one-head": ["win", -2] },
    accent: "#7f8fa6",
    accent2: "#9fd3c7",
    blurb: "The stone heads cheer when you win a level: each one hops twice, saying a rising 'hup' and then a falling 'hoh', each at its own pitch. Jaime picked Happy Hoo (round 3), and it's in the game now.",
    events: [
      {
        id: "giant-chorus", name: "Round 3: Gentle Giant, more human, all three heads", emoji: "🎉",
        note: "Happy Hoo is the one in the game now. Gentle Giant (round 2) is first, to compare. The rest have a real vocal-fold throat instead of a buzzing one, a voice that wanders naturally, and a scoop into each word.",
        candidates: [{ id: "gentle-giant", levelKey: "wobble-rock/deep-chorus/gentle-giant", name: "Gentle Giant (round 2)", desc: "Round 2's pick, for comparison", play: (v) => deepChorus(v, "gentle-giant") }]
          .concat(GIANT_STYLES.map(([id, name, desc]) => ({ id, name, desc, now: id === "hoo-giant", play: (v) => giantChorus(v, id) }))),
      },
      {
        id: "giant-one-head", name: "Round 3: one head", emoji: "🗣️",
        note: "One head on its own, so you can hear the voice clearly. Gentle Giant (round 2) first.",
        candidates: [{ id: "gentle-giant", levelKey: "wobble-rock/deep-one-head/gentle-giant", name: "Gentle Giant (round 2)", desc: "Round 2's pick, for comparison", play: (v) => deepHead(v, "gentle-giant", 1, 0) }]
          .concat(GIANT_STYLES.map(([id, name, desc]) => ({ id, name, desc, now: id === "hoo-giant", play: (v) => giantHead(v, id, 1, 0) }))),
      },
      {
        id: "deep-chorus", name: "Round 2: deep voices, all three heads", emoji: "🎉",
        note: "Real-sounding deep voices instead of buzzy noises: a throat, a mouth that moves through the vowel, and a bit of breath. Three heads, as a level win plays in the game. Grunt (round 1) is first, to compare.",
        candidates: [{ id: "grunt", levelKey: "wobble-rock/chorus/grunt", name: "Grunt (round 1)", desc: "Round 1's buzzy grunt, for comparison", play: (v) => chorus(v, "grunt") }]
          .concat(DEEP_STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => deepChorus(v, id) }))),
      },
      {
        id: "deep-one-head", name: "Round 2: deep voices, one head", emoji: "🗣️",
        note: "One head on its own, so you can hear the voice clearly.",
        candidates: DEEP_STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => deepHead(v, id, 1, 0) })),
      },
      {
        id: "chorus", name: "Round 1: all three heads", emoji: "🎉",
        note: "Three heads in a row, left to right, each at its own pitch: just how a level win sounds in the game.",
        candidates: STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => chorus(v, id) })),
      },
      {
        id: "one-head", name: "Round 1: one head", emoji: "🗣️",
        note: "A single head: 'hup' as it hops, 'hoh' as it lands its second hop.",
        candidates: STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => head(v, id, 1, 0) })),
      },
    ],
  });
})();
