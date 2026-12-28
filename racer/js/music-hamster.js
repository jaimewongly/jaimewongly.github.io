/* Toot Toot Rally: "Hamster Hideaway", the hamster tubes' own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * A bouncy, scampering little galop in A major at 150 with a light skip (swing 0.56): a marimba on the tune (a round
 * wooden bar: a sine with a quick woody knock and a soft high partial), a plucky kalimba picking broken chords under
 * it, a bouncy bass on 1 and 3, and tiny paws all the way through: a woodblock pitter-patter on the sixteenths (soft,
 * loud on the beat), a squeaky-toy "eep" now and then at the end of a phrase, and a little rattle of seeds (a shaker)
 * on the off-beats. In the middle part it turns to F# minor and the kalimba takes the tune while the marimba rolls its
 * chords, as if the hamster stopped to stuff its cheeks. 32 bars (A A' B A, about 51 s), looping. Same loudness as the
 * other race tunes and the same final-lap lift: the brass sting, then up a key (to B major) and faster (158), the
 * glockenspiel doubling the tune all the way. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["E5 C#5 A4 C#5 E5 - A5 -", "F#5 D5 B4 D5 F#5 - B5 -", "E5 - C#5 A4 B4 C#5 D5 E5", "F#5 E5 D5 C#5 B4 - . .",
    "C#5 E5 A5 - G#5 - F#5 E5", "D5 F#5 B5 - A5 - F#5 D5", "C#5 E5 A5 G#5 F#5 E5 D5 B4", "A4 - C#5 - A4 . . ."];
  const A2 = ["E5 C#5 A4 C#5 E5 - A5 -", "F#5 D5 B4 D5 F#5 - B5 -", "E5 - C#5 A4 B4 C#5 D5 E5", "F#5 E5 D5 C#5 B4 - . .",
    "C#6 - B5 A5 B5 - A5 G#5", "A5 - F#5 D5 E5 - D5 C#5", "B4 C#5 D5 E5 F#5 G#5 A5 B5", "A5 - - - . . . ."];
  const B1 = ["C#5 - F#5 A5 C#6 - A5 F#5", "B4 - E5 G#5 B5 - G#5 E5", "A4 - D5 F#5 A5 - F#5 D5", "C#5 - E#5 G#5 C#6 - . .",
    "F#5 G#5 A5 - B5 - A5 G#5", "E5 F#5 G#5 - A5 - G#5 F#5", "D5 E5 F#5 E5 D5 C#5 B4 C#5", "E5 - - - E5 G#5 B5 D6"];
  const A3 = ["E5 C#5 A4 C#5 E5 - A5 -", "F#5 D5 B4 D5 F#5 - B5 -", "E5 - C#5 A4 B4 C#5 D5 E5", "F#5 E5 D5 C#5 B4 - . .",
    "C#5 E5 A5 - G#5 - F#5 E5", "D5 F#5 B5 - A5 - F#5 D5", "C#5 E5 A5 G#5 F#5 E5 D5 B4", "A4 - E5 - A5 - . ."];
  const SONG = {
    bpm: 150, liftBpm: 158, swing: 0.56, race: true, root: 69,
    chords: chords([
      "A", "D", "A", "E", "A", "D", "A|E", "A",
      "A", "D", "A", "E", "F#m", "D", "E", "A",
      "F#m", "E", "D", "C#", "D", "E", "Bm|C#m", "E",
      "A", "D", "A", "E", "A", "D", "A|E", "A",
    ]),
    lead: tune([].concat(A1, A2, B1, A3)),
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // a marimba: a round wooden bar, a sine with a quick knock and a soft fourth-partial, ringing short
  function marimba(B, m, t, v, dur) {
    const ctx = B.ctx, f = hz(m), dec = Math.min(0.55, 0.22 + dur * 0.35);
    const g = ctx.createGain(); B.pluckEnv(g, t, v, dec); g.connect(B.mix); B.osc("sine", f, t, t + dec, g);
    const h = ctx.createGain(); B.pluckEnv(h, t, v * 0.22, 0.06); h.connect(B.mix); B.osc("sine", f * 4, t, t + 0.08, h);
    const k = ctx.createGain(); B.pluckEnv(k, t, v * 0.3, 0.025); k.connect(B.mix); B.osc("triangle", f * 2, t, t + 0.04, k);
  }
  // a kalimba: a bright plucked tine (a sine and a quiet, quickly fading high ring)
  function kalimba(B, m, t, v, dec) {
    const ctx = B.ctx, f = hz(m), d = dec || 0.4, g = ctx.createGain(); B.pluckEnv(g, t, v, d); g.connect(B.mix); B.osc("sine", f, t, t + d, g);
    const h = ctx.createGain(); B.pluckEnv(h, t, v * 0.18, 0.09); h.connect(B.mix); B.osc("sine", f * 5.4, t, t + 0.1, h);
  }
  // a squeaky toy: a quick little "eep", up and down
  function squeak(B, t, v) {
    const ctx = B.ctx, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000; lp.connect(B.mix);
    B.pluckEnv(g, t, v, 0.12); g.connect(lp); const o = B.osc("triangle", 1300, t, t + 0.13, g); o.frequency.exponentialRampToValueAtTime(1900, t + 0.05); o.frequency.exponentialRampToValueAtTime(1500, t + 0.12);
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the bouncy bass: root on 1, the fifth on 3, a little walk up at the end of a phrase
    if (s === 0) B.bass(low(ch.pc), t, 0.2, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.18);
    if (s === 14 && fill) B.bass(low(ch.pc) + 12, t, 0.1, 0.12);
    if (lift && (s === 6 || s === 14) && !fill) B.bass(low(ch.pc) + 12, t, 0.08, 0.1);
    // the kalimba picking the chord on the eighths (the marimba rolls the chords in the middle part)
    const tr = triad(ch, 57);
    if (s % 2 === 0) {
      if (mid) { if (s % 8 === 0) [tr[0], tr[1], tr[2], tr[0] + 12].forEach((m, n) => marimba(B, m, t + n * 0.035, 0.018, sx * 2)); }
      else kalimba(B, [tr[0], tr[2], tr[1], tr[2] + 0][(s / 2) % 4] + 12, t, 0.02, 0.3);
    }
    // tiny paws: the woodblock patter on the sixteenths (soft, a touch louder on the beat), seeds rattling off the beat
    if (s % 4 === 0) B.drum.clop(t, 0.05, true); else if (s % 2 === 0) B.drum.clop(t, 0.025, false); else if (lift) B.drum.clop(t, 0.014, false);
    if (s % 4 === 2) B.drum.shaker(t, lift ? 0.02 : 0.014);
    if (s === 4 || s === 12) B.drum.snare(t, 0.06);
    if (s === 0) B.drum.kick(t, 0.22);
    if (crash && s === 0) B.drum.crash(t, 0.07);
    if (fill && s === 12 && b % 16 === 7) squeak(B, t, 0.035);   // the squeaky toy, once in a while
    // the tune: the marimba (the kalimba in the middle part); the glockenspiel joins it on the final lap
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) kalimba(B, m, t, 0.075, Math.min(0.6, 0.25 + dur * 0.4));
      else marimba(B, m, t, 0.085, dur);
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("hamster", SONG);
})();
