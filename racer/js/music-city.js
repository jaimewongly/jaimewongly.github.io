/* Toot Toot Rally: "Twinkle City Rooftops", the city's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * An upbeat big-band city swing in F at 168, eighths swung hard: a walking bass on every beat (root, up through the
 * chord, a little step into the next one), the piano comping jazz chords (sixths and sevenths, the Charleston "one,
 * and-of-two"), a ride cymbal going "ding, ding-a ding" with the hi-hat snapping on 2 and 4, and a warm breathy sax on
 * the tune. In the middle part the brass section takes over the tune in close harmony, and every eighth bar the band
 * hits a shout chord together. 32 bars (A A' B A, about 46 s), looping. Same loudness as the other race tunes and the
 * same final-lap lift: the brass sting, then up a key (to G) and a touch faster (176), the brass punching riffs under
 * the sax and the glockenspiel sparkling over it. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, low } = MUSIC.util;
  const A1 = ["A4 C5 D5 F5 - D5 C5 A4", "F#5 - A5 F#5 D5 . C5 -", "Bb4 D5 F5 G5 - F5 D5 Bb4", "E5 - G5 - Bb5 A5 G5 E5",
    "F5 - . F5 A5 - C6 -", "D6 C6 Bb5 A5 G5 - F5 D5", "F5 - E5 F5 G5 - Bb5 G5", "F5 - - - . . . ."];
  const A2 = ["A4 C5 D5 F5 - D5 C5 A4", "F#5 - A5 F#5 D5 . C5 -", "Bb4 D5 F5 G5 - F5 D5 Bb4", "E5 - G5 - Bb5 A5 G5 E5",
    "Eb6 - C6 A5 F5 - Eb5 -", "D5 F5 Bb5 D6 Db6 - Bb5 F5", "A5 - F5 A5 F#5 - D5 F#5", "F5 - . A4 C5 - E5 -"];
  const B1 = ["E5 - C#5 E5 A5 - G5 E5", "C#5 - E5 G5 - E5 C#5 A4", "F#5 - A5 F#5 D6 - C6 A5", "F#5 - - - D5 E5 F#5 A5",
    "B5 - G5 B5 D6 - B5 G5", "F5 - G5 B5 - G5 F5 D5", "E5 - G5 Bb5 C6 - Bb5 G5", "E5 - - - C5 D5 E5 G5"];
  // the changes, with their jazz colour (6 = a major sixth, 7 = a dominant seventh, m7 = a minor seventh)
  const CH = [
    "F6", "D7", "Gm7", "C7", "F6", "Bb6", "Gm7|C7", "F6",
    "F6", "D7", "Gm7", "C7", "F7", "Bb6|Bbm6", "F6|D7", "F6|E7",
    "A7", "A7", "D7", "D7", "G7", "G7", "C7", "C7",
    "F6", "D7", "Gm7", "C7", "F6", "Bb6", "Gm7|C7", "F6",
  ];
  const QUAL = CH.map((c) => c.split("|").map((n) => /m7$/.test(n) ? "m7" : /m6$/.test(n) ? "m6" : /7$/.test(n) ? "7" : "6"));
  const SONG = {
    bpm: 168, liftBpm: 176, swing: 0.66, race: true, root: 65,
    chords: chords(CH.map((c) => c.split("|").map((n) => n.replace(/[67]$/, "").replace(/m$/, "m")).join("|"))),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the chord's colour tones over its root: third, fifth (or the sixth), seventh
  const TONES = { "6": [4, 9, 14], "7": [4, 10, 14], "m7": [3, 10, 14], "m6": [3, 9, 14] };
  const voicing = (pc, q) => { let r = 53 + ((pc - 53 % 12 + 24) % 12); if (r > 58) r -= 12; return TONES[q].map((i) => r + i); };   // rootless, F3-ish up
  let rideNoise = null;
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, half = s < 8 ? 0 : 1, cs = SONG.chords[b], hi = Math.min(half, cs.length - 1), c = cs[hi], q = QUAL[b][hi];
    const k = lift ? 2 : 0, pc = (c.pc + k) % 12, mid = b >= 16 && b < 24, shout = b % 8 === 7;
    const ctx = B.ctx;
    // the piano: a soft hammered chord (triangle and sine, a quick ring)
    const piano = (notes, v, dec) => notes.forEach((m, i) => {
      const f = 440 * Math.pow(2, (m - 69) / 12), g = ctx.createGain(), st = t + i * 0.006; B.pluckEnv(g, st, v, dec); g.connect(B.mix);
      B.osc("triangle", f, st, st + dec, g); const h = ctx.createGain(); B.pluckEnv(h, st, v * 0.35, dec * 0.5); h.connect(B.mix); B.osc("sine", f * 2, st, st + dec * 0.5, h);
    });
    // the ride cymbal: a bright shimmer of noise with a long tail
    const ride = (v) => {
      const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = B.noiseBuf();
      hp.type = "highpass"; hp.frequency.value = 6500; bp.type = "peaking"; bp.frequency.value = 9000; bp.gain.value = 6; B.pluckEnv(g, t, v, 0.42);
      src.connect(hp).connect(bp).connect(g).connect(B.mix); src.start(t, (t * 0.41) % 0.8); src.stop(t + 0.45);
      const p = ctx.createGain(); B.pluckEnv(p, t, v * 0.25, 0.3); p.connect(B.mix); B.osc("sine", 5120, t, t + 0.3, p);
    };
    // a warm, breathy tenor sax: two reedy waves through a soft filter, a scoop into the note, a vibrato that blooms
    const sax = (m, dur, v) => {
      const f = 440 * Math.pow(2, (m - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + dur + 0.1;
      lp.type = "lowpass"; lp.Q.value = 1.4; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(Math.min(3000, f * 3.2), t + 0.05);
      B.holdEnv(g, t, v, 0.025, dur, 0.07); lp.connect(g).connect(B.mix);
      const o1 = B.osc("sawtooth", f * 0.985, t, end, lp), o2 = B.osc("square", f * 1.002, t, end, lp);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.05); const gq = ctx.createGain(); gq.gain.value = 0.35; o2.disconnect(); o2.connect(gq).connect(lp);
      if (dur > 0.22) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 5.2; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.011, t + 0.28); lfo.connect(d); d.connect(o1.frequency); d.connect(o2.frequency); lfo.start(t); lfo.stop(end); }
      const s2 = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s2.buffer = B.noiseBuf();
      bf.type = "bandpass"; bf.frequency.value = Math.min(3600, f * 2.5); bf.Q.value = 1.2; B.holdEnv(bg, t, v * 0.08, 0.02, dur, 0.05);
      s2.connect(bf).connect(bg).connect(B.mix); s2.start(t, (t * 0.29) % 0.8); s2.stop(end);
    };
    // the walking bass: a note on every beat, stepping into the next chord on beat 4
    if (s % 4 === 0) {
      const beat = s / 4, r = low(pc);
      let m;
      if (beat === 0) m = r; else if (beat === 1) m = r + (q === "m7" || q === "m6" ? 3 : 4); else if (beat === 2) m = r + 7;
      else { const nx = SONG.chords[(b + 1) % nb][0], nr = low((nx.pc + k) % 12); m = (b + 1) % 4 ? nr - 1 : nr + 1; if (Math.abs(m - (r + 7)) > 7) m = r + 9; }
      if (beat === 2 && cs.length > 1) m = r;
      if (beat === 3 && cs.length > 1) m = r + 7;
      B.bass(m, t, sx * 3.6, beat === 0 ? 0.22 : 0.19);
    }
    // the piano comping: the Charleston (on 1, on the "and" of 2), pushed on the "and" of 4 in the middle part
    if (s === 0 && !shout) piano(voicing(pc, q), 0.032, 0.32);
    if (s === 6) piano(voicing(pc, q), 0.04, 0.5);
    if (mid && s === 14) piano(voicing(pc, q).map((n) => n + 12), 0.022, 0.25);
    // the ride ("ding, ding-a ding"), the hi-hat on 2 and 4, a feathered kick, a ghosty snare
    if (s % 4 === 0 || s % 8 === 6) ride(s % 4 === 0 ? 0.05 : 0.034);
    if (s === 4 || s === 12) B.drum.hat(t, 0.07);
    if (s % 4 === 0) B.drum.kick(t, s === 0 ? 0.2 : 0.1);
    if (s === 14 && b % 2) B.drum.snare(t, 0.035);
    if (s === 10 && mid) B.drum.rim(t, 0.05);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // every eighth bar the whole band hits a shout chord together (on 1 and the "and" of 2), a snare fill after it
    if (shout && (s === 0 || s === 6)) { const vo = voicing(pc, q); B.brass([vo[0] + 12, vo[1] + 12, vo[2] + 12, low(pc) + 24], t, sx * (s ? 3 : 1.4), 0.034); B.drum.snare(t, 0.09); }
    if (shout && s >= 12 && s % 2 === 0) B.drum.snare(t, 0.04 + (s - 12) * 0.012);
    // the final lap: the brass punching little riffs ("ba-DAH") under the tune
    if (lift && !mid && (s === 10 || s === 12) && b % 2 === 0) B.brass(voicing(pc, q).map((n) => n + 12), t, sx * (s === 10 ? 1 : 2.4), 0.022);
    // the tune: the sax (the brass section in close harmony in the middle part); the glockenspiel joins on the final lap
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.92;
      if (mid) B.brass([m, m - 5, m - 9], t, dur, 0.034); else sax(m - 12, dur, 0.072);
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("city", SONG);
})();
