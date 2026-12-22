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
    levelAs: { chorus: ["win", 0], "one-head": ["win", -2] },
    accent: "#7f8fa6",
    accent2: "#9fd3c7",
    blurb: "The stone heads cheer when you win a level: each one hops twice, saying a rising 'hup' and then a falling 'hoh', each at its own pitch. Grunt is in the game now; heart a different style and it'll be switched.",
    events: [
      {
        id: "chorus", name: "All three heads (what the game plays)", emoji: "🎉",
        note: "Three heads in a row, left to right, each at its own pitch: just how a level win sounds in the game.",
        candidates: STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => chorus(v, id) })),
      },
      {
        id: "one-head", name: "One head on its own", emoji: "🗣️",
        note: "A single head: 'hup' as it hops, 'hoh' as it lands its second hop.",
        candidates: STYLES.map(([id, name, desc]) => ({ id, name, desc, play: (v) => head(v, id, 1, 0) })),
      },
    ],
  });
})();
