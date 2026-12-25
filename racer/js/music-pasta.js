/* Toot Toot Rally: "Pasta Picnic", the food world's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A cheerful Italian-flavoured picnic tune in D at 138: a mandolin on the tune (quick tremolo plucks on the long notes,
 * single plucks on the short ones), an accordion "oom-pah" (the bass on the beat, a squeezy chord on the off-beat), a
 * tambourine on 2 and 4, a shaker and a soft kick. In the middle part the accordion takes the tune and the mandolin
 * strums the chords under it. 32 bars (A A' B A, about 56 s), looping. Same loudness as the other race tunes and the same
 * final-lap lift: the brass sting, then up a key (to E) and a touch faster (146), the glockenspiel doubling the tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["A4 D5 F#5 A5 - F#5 D5 F#5", "A5 - B5 A5 G5 F#5 E5 D5", "B4 D5 G5 B5 - G5 D5 G5", "F#5 - - - A5 - . .",
    "E5 - C#5 E5 A5 - G5 F#5", "E5 - F#5 G5 A5 B5 C#6 A5", "D6 - A5 F#5 E5 - C#5 E5", "D5 - - - D5 . . ."];
  const A2 = ["A4 D5 F#5 A5 - F#5 D5 F#5", "A5 - B5 A5 G5 F#5 E5 D5", "B5 - G5 B5 D6 - B5 G5", "G5 - E5 G5 B5 - G5 E5",
    "F#5 - A5 D6 - A5 F#5 A5", "E5 - G5 C#6 - B5 A5 G5", "F#5 A5 D6 F#6 E6 - C#6 E6", "D6 - - - . . . ."];
  const B1 = ["B5 - - D6 B5 - G5 B5", "A5 - - F#5 D5 - F#5 A5", "G5 - E5 C#5 E5 - A5 C#6", "D6 - - - A5 - F#5 -",
    "B5 C#6 D6 B5 G5 - B5 D6", "F#6 - E6 D6 A5 - F#5 A5", "G5 - B5 E6 A5 - C#6 E6", "A5 - - - G5 F#5 E5 C#5"];
  const SONG = {
    bpm: 138, liftBpm: 146, swing: 0.52, race: true, root: 62,
    chords: chords([
      "D", "D", "G", "D", "A", "A", "D|A", "D",
      "D", "D", "G", "Em", "D", "A", "D|A", "D",
      "G", "D", "A", "D", "G", "D", "Em|A", "A",
      "D", "D", "G", "D", "A", "A", "D|A", "D",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the mandolin: a pluck, or on a long note a quick tremolo of plucks that fades a little
  function mandolin(B, m, t, dur, v) {
    if (dur < 0.24) { B.banjo(m, t, v); B.banjo(m + 12, t + 0.004, v * 0.25); return; }
    const step = 0.062, n = Math.max(2, Math.floor(dur / step));
    for (let j = 0; j < n; j++) B.banjo(m, t + j * step, v * (j ? 0.62 - 0.2 * (j / n) : 1));
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // oom-pah: the bass on the beats (root, then the fifth), the accordion's squeezy chord on the off-beats
    if (s === 0) B.bass(low(ch.pc), t, 0.26, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.24, 0.19);
    if (s === 12 && fill) B.bass(low(ch.pc) + 4, t, 0.12, 0.14);
    if (s === 4 || s === 12) B.accordion(triad(ch, 57), t, sx * 1.5, mid ? 0.022 : 0.03);
    if (s === 14 && !mid) B.accordion(triad(ch, 57), t, sx * 0.7, 0.016);
    // in the middle part the mandolin strums the chord under the accordion's tune
    if (mid && (s === 2 || s === 6 || s === 10 || s === 14)) B.uke(triad(ch, 62), t, 0.016, s % 4 === 2);
    // light percussion: a soft kick, the tambourine on 2 and 4, a shaker
    if (s === 0 || s === 8 || (lift && (s === 4 || s === 12))) B.drum.kick(t, 0.26);
    if (s === 4 || s === 12) B.drum.tamb(t, lift ? 0.05 : 0.04);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.014 : 0.02);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.03 + (s - 12) * 0.006);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { B.accordion([m], t, dur, 0.05, 2400); B.banjo(m - 12, t, 0.03); }
      else mandolin(B, m, t, dur, 0.06);
      if (lift || (!mid && n.len >= 4)) B.glock(m + 12, t, lift ? 0.03 : 0.022);
    }
  };
  MUSIC.add("pasta", SONG);
})();
