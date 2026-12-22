/* Wobble Rock - the stone heads' voices when a level is won. Each head hops twice: a short rising
 * "hup" on the first hop, then a falling "hoh" as it lands the second, each head at its own pitch.
 * note(), noise(), voiced() and VOICES are copied as they are from the game (balance repo, js/sound.js,
 * commit 531bddf); only the way out changes (v.out instead of the game's master).
 * Grunt is the one in the game now. No "Now" flag: levelAs puts every style at the House win level,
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

  const STYLES = [
    ["grunt", "Grunt (in the game now)", "A breathy 'h' then a low buzzy 'hup!' and 'hoh'"],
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
    levelAs: { "deep-chorus": ["win", 0], "deep-one-head": ["win", -2], chorus: ["win", 0], "one-head": ["win", -2] },
    accent: "#7f8fa6",
    accent2: "#9fd3c7",
    blurb: "The stone heads cheer when you win a level: each one hops twice, saying a rising 'hup' and then a falling 'hoh', each at its own pitch. Round 2 is deep, real-sounding voices (round 1 was too honky and buzzy). Grunt is in the game now; heart a different one and it'll be switched.",
    events: [
      {
        id: "deep-chorus", name: "Round 2: deep voices, all three heads", emoji: "🎉",
        note: "Real-sounding deep voices instead of buzzy noises: a throat, a mouth that moves through the vowel, and a bit of breath. Three heads, as a level win plays in the game. Grunt (round 1, in the game now) is first, to compare.",
        candidates: [{ id: "grunt", levelKey: "wobble-rock/chorus/grunt", name: "Grunt (in the game now)", desc: "Round 1's buzzy grunt, for comparison", play: (v) => chorus(v, "grunt") }]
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
