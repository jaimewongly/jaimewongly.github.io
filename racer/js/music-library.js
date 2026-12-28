/* Toot Toot Rally: "Giant Library", the library's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A gentle, tiptoeing minuet-march in D major at 132, straight (no swing): a harpsichord on the tune (two plucked
 * strings a hair apart, bright at the pluck and mellowing as it rings, with a quiet octave stop above), a little
 * Alberti broken-chord pattern under it in its left hand, plucked pizzicato strings on the beats and a pizzicato cello
 * on 1 and 3, and the ticking-clock rhythm all the way through: TICK on 1 and 3, tock on 2 and 4 (a woody clock
 * click), with a soft grandfather-clock chime at the top of every eight bars. In the middle part the song turns to
 * B minor and the pizzicato strings take the tune while the harpsichord rolls its chords. 32 bars (A A' B A, about
 * 58 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a
 * key (to E major) and a touch faster (140), the glockenspiel doubling the tune all the way. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["F#5 - A5 F#5 D5 - A4 D5", "E5 - C#5 E5 A5 - E5 C#5", "D5 - F#5 B5 A5 - F#5 D5", "C#5 - E5 A5 F#5 - . .",
    "B4 D5 G5 - B5 - G5 D5", "A4 D5 F#5 - A5 - F#5 D5", "E5 G5 B5 A5 G5 - C#5 E5", "D5 - - - D5 . . ."];
  const A2 = ["F#5 - A5 F#5 D5 - A4 D5", "E5 - C#5 E5 A5 - E5 C#5", "D5 - F#5 B5 A5 - F#5 D5", "C#5 - E5 A5 F#5 - . .",
    "G5 - B5 D6 B5 - G5 B5", "A5 - C#6 E6 C#6 - A5 C#6", "D6 - A5 F#5 E5 - C#5 E5", "D5 - - - . . . ."];
  const B1 = ["D5 - F#5 B5 D6 - B5 F#5", "C#5 - F#5 A5 C#6 - A5 F#5", "B4 D5 G5 - B5 - D6 B5", "A5 - F#5 D5 A4 - . .",
    "G5 - E5 B4 E5 - G5 B5", "F#5 - D5 B4 F#5 - B5 D6", "E6 - D6 C#6 B5 - A#5 C#6", "A5 - - - A4 C#5 E5 G5"];
  const A3 = ["F#5 - A5 F#5 D5 - A4 D5", "E5 - C#5 E5 A5 - E5 C#5", "D5 - F#5 B5 A5 - F#5 D5", "C#5 - E5 A5 F#5 - . .",
    "B4 D5 G5 - B5 - G5 D5", "A4 D5 F#5 - A5 - F#5 D5", "E5 G5 B5 A5 G5 - C#5 E5", "D5 - . A4 D5 - . ."];
  const SONG = {
    bpm: 132, liftBpm: 140, swing: 0.5, race: true, root: 62,
    chords: chords([
      "D", "A", "Bm", "F#m", "G", "D", "Em|A", "D",
      "D", "A", "Bm", "F#m", "G", "A", "D|A", "D",
      "Bm", "F#m", "G", "D", "Em", "Bm", "Em|F#", "A",
      "D", "A", "Bm", "F#m", "G", "D", "Em|A", "D",
    ]),
    lead: tune([].concat(A1, A2, B1, A3)),
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const LG = 1.75;   // tune-up: the whole tune up 4.9 dB (gain only: every note's level times LG) to sit with the other race tunes
  // a harpsichord: two plucked strings a hair apart through a filter that closes as the note rings, a quiet octave stop
  // above, and the little click of the quill plucking
  function harpsi(B, m, t, v, dur) {
    v *= LG; const ctx = B.ctx, f = hz(m), dec = Math.min(1.1, 0.35 + dur * 0.6), end = t + dec;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter();
    hp.type = "highpass"; hp.frequency.value = f * 0.7; lp.type = "lowpass"; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(900, f * 2.6), t + 0.3);
    B.pluckEnv(g, t, v, dec); hp.connect(lp).connect(g).connect(B.mix);
    B.osc("sawtooth", f * 0.9985, t, end, hp); B.osc("square", f * 1.0015, t, end, hp);
    const o4 = ctx.createGain(); B.pluckEnv(o4, t, v * 0.22, dec * 0.7); o4.connect(B.mix); B.osc("sawtooth", f * 2, t, end, o4);
    const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s.buffer = B.noiseBuf();
    bf.type = "bandpass"; bf.frequency.value = Math.min(6000, f * 4); bf.Q.value = 3; B.pluckEnv(bg, t, v * 0.35, 0.02);
    s.connect(bf).connect(bg).connect(B.mix); s.start(t, (t * 0.29) % 0.8); s.stop(t + 0.04);
  }
  // pizzicato strings: a soft round pluck that drops a touch in pitch
  function pizz(B, m, t, v, dec) {
    v *= LG; const ctx = B.ctx, f = hz(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + (dec || 0.22);
    lp.type = "lowpass"; lp.frequency.value = Math.min(3200, f * 5); lp.connect(B.mix);
    B.pluckEnv(g, t, v, dec || 0.22); g.connect(lp);
    const o = B.osc("triangle", f * 1.01, t, end, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    const h = ctx.createGain(); B.pluckEnv(h, t, v * 0.35, 0.08); h.connect(lp); B.osc("sine", f * 2, t, t + 0.1, h);
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the pizzicato cello on 1 and 3 (root, then the fifth), a little pick-up on the last eighth of a phrase
    if (s === 0) pizz(B, low(ch.pc), t, 0.2, 0.32);
    if (s === 8) pizz(B, low(ch.pc) + 7, t, 0.17, 0.3);
    if (fill && s === 14) pizz(B, low(ch.pc) + (ch.minor ? 3 : 4), t, 0.12, 0.18);
    // the harpsichord's left hand: an Alberti pattern (low, high, middle, high) on the eighths; rolled chords in the middle
    const tr = triad(ch, 50);
    if (s % 2 === 0) {
      const alb = [tr[0], tr[2], tr[1], tr[2]][(s / 2) % 4];
      if (mid) { if (s % 4 === 0) [tr[0], tr[1], tr[2], tr[0] + 12].forEach((m, n) => harpsi(B, m, t + n * 0.03, 0.016, sx * 3)); }
      else harpsi(B, alb, t, 0.014, sx * 2);
    }
    // the pizzicato strings on the beats (off the beat in the middle part, where they have the tune)
    if (!mid && (s === 4 || s === 12)) { const up = triad(ch, 62); pizz(B, up[1], t, 0.04); pizz(B, up[2], t + 0.008, 0.035); }
    // THE CLOCK: TICK on 1 and 3, tock on 2 and 4; a soft tick-tick fill at the end of each phrase
    if (s === 0 || s === 8) B.drum.clop(t, LG * (0.06), true);
    if (s === 4 || s === 12) B.drum.clop(t, LG * (0.05), false);
    if (fill && (s === 14 || s === 15)) B.drum.clop(t, LG * (0.03), true);
    if (s % 4 === 2) B.drum.shaker(t, LG * (lift ? 0.016 : 0.01));
    if (lift && (s === 4 || s === 12)) B.drum.rim(t, LG * (0.03));
    if (crash && s === 0) B.drum.crash(t, LG * (0.07));
    if (s === 0 && b % 8 === 0) { B.glock(low(ch.pc) + 24, t, LG * 0.05); B.glock(low(ch.pc) + 31, t + sx * 4, LG * 0.035); }   // the grandfather clock's chime
    // the tune: the harpsichord (the pizzicato strings in the middle part); the glockenspiel joins it on the final lap
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { pizz(B, m, t, 0.075, Math.min(0.5, 0.2 + dur * 0.4)); if (n.len >= 3) harpsi(B, m - 12, t, 0.012, dur); }
      else harpsi(B, m, t, 0.034, dur);
      if (lift) B.glock(m + 12, t, LG * 0.028);
    }
  };
  MUSIC.add("library", SONG);
})();
