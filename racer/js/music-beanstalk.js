/* Toot Toot Rally: "Up the Beanstalk", the journey's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A bright, climbing storybook romp in D at 140 with a light swing: the tune keeps stepping UP (every phrase starts a
 * little higher, like the road round the stalk), a tin whistle on it with the glockenspiel sparkling on the long notes,
 * a banjo rolling up the chord on every eighth like someone scrambling up a vine, a bouncy hopping bass, a skipping beat
 * (kick, claps on 2 and 4, shaker, a woodblock "tick tock" for the climb). In the middle part the fiddle sings the tune
 * high and long (the view from up top) while the banjo doubles into a run. 32 bars (A A' B A, about 55 s), looping.
 * Same loudness as the other race tunes and the same final-leg lift: the brass sting, then up a key (to E) and a touch
 * faster (148), the glockenspiel doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const SONG = {
    bpm: 140, liftBpm: 148, swing: 0.55, race: true, root: 62,
    chords: chords([
      "D", "G", "A", "D", "Bm", "G", "Em|A", "D",
      "D", "G", "A", "F#m", "G", "D", "Em|A", "D",
      "G", "A", "F#m", "Bm", "G", "A", "Em", "A",
      "D", "G", "A", "D", "Bm", "G", "Em|A", "D",
    ]),
    lead: tune([
      "D5 E5 F#5 - A5 - F#5 -", "G5 A5 B5 - D6 - B5 -", "A5 - C#6 - E6 - C#6 A5", "F#5 - D5 - . . A4 -",
      "B4 C#5 D5 - F#5 - B5 -", "B5 - A5 G5 D5 - G5 -", "E5 F#5 G5 - A5 - C#6 -", "D6 - - - . . . .",
      "D5 E5 F#5 - A5 - F#5 -", "G5 A5 B5 - D6 - B5 -", "A5 - C#6 - E6 - C#6 A5", "C#6 - A5 - F#5 - C#5 -",
      "D5 - G5 - B5 - D6 -", "F#5 - A5 - D6 - F#6 -", "E6 - D6 C#6 B5 - A5 -", "D6 - - - . . A5 -",
      "B5 - - - D6 - - -", "C#6 - - - E6 - - -", "A5 - - C#6 - - F#6 -", "F#6 - - - D6 - . .",
      "D6 - - - B5 - G5 -", "E6 - - - C#6 - A5 -", "G5 - - - B5 - E6 -", "E6 - - - C#6 - A5 -",
      "D5 E5 F#5 - A5 - F#5 -", "G5 A5 B5 - D6 - B5 -", "A5 - C#6 - E6 - C#6 A5", "F#5 - D5 - . . A4 -",
      "B4 C#5 D5 - F#5 - B5 -", "B5 - A5 G5 D5 - G5 -", "E5 F#5 G5 - A5 - C#6 -", "D6 - . A5 D6 - . .",
    ]),
  };
  const ROLL = [0, 1, 2, 3, 1, 2, 3, 4];   // the banjo scrambling up the chord, one step an eighth
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 60), notes = [tr[0], tr[1], tr[2], tr[0] + 12, tr[1] + 12];
    // a soft pad under it all (the middle part: the fiddle on the chord too)
    if (s === 0 || (s === 8 && cs.length > 1)) {
      const dur = sx * (cs.length > 1 ? 8 : 16) * 0.94;
      B.accordion(tr.map((m) => m - 12), t, dur, 0.007, 860);
    }
    // the banjo: up the chord on the eighths (a sixteenth run on the off-beats in the middle part)
    if (s % 2 === 0) B.banjo(notes[ROLL[s / 2]], t, 0.024);
    else if (mid && s % 4 === 3) B.banjo(notes[(s >> 2) + 1], t, 0.017);
    // the hopping bass: root, the octave hop, the fifth, a step up to the next chord
    if (s === 0) B.bass(low(ch.pc), t, 0.24, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 12, t, 0.1, 0.12);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.18);
    if (s === 14 && !fill) B.bass(low(ch.pc) + 9, t, 0.1, 0.11);
    // a skipping beat, and the woodblock "tick tock" of the climb
    if (s === 0 || s === 10 || (mid && s === 8) || (lift && s === 6)) B.drum.kick(t, 0.28);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.14 : 0.1);
    if (fill && s >= 13) B.drum.snare(t, 0.045 + (s - 13) * 0.02);
    if (s % 2 === 0) B.drum.shaker(t, 0.02);
    if (!mid && (s === 2 || s === 10)) B.drum.clop(t, 0.06, s === 2);
    if (lift && (s === 6 || s === 14)) B.drum.tamb(t, 0.035);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the whistle (the fiddle, high and long, in the middle part), the glockenspiel on its long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { B.fiddle(m, t, dur, 0.055); B.whistle(m - 12, t, dur, 0.03); }
      else B.whistle(m, t, dur, 0.09);
      if (lift || n.len >= 3) B.glock(m + 12, t, lift ? 0.03 : 0.024);
    }
  };
  MUSIC.add("beanstalk", SONG);
})();
