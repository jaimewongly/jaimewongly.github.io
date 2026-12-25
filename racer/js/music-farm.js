/* Toot Toot Rally: "Autumn Harvest Farm", the farm's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A cozy harvest hoedown in A at 144 with a gentle lilt: a sweet fiddle on the tune, the banjo rolling under it, a
 * boom-chick bass with a uke chop on the off-beats, hand claps on 2 and 4, a spoons rattle and a soft stomp. In the
 * middle part the banjo takes the tune while the fiddle holds long warm notes under it. 32 bars (A A' B A, about 53 s),
 * looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a key (to B)
 * and a touch faster (152), the glockenspiel doubling the tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["E5 - A5 B5 C#6 - B5 A5", "F#5 - A5 - E5 - C#5 E5", "D5 - F#5 A5 B5 - A5 F#5", "E5 - - - C#5 - . .",
    "A5 B5 C#6 A5 E5 - C#5 E5", "F#5 - E5 F#5 A5 - B5 C#6", "B5 - A5 F#5 E5 - G#5 B5", "A5 - - - A5 . . ."];
  const A2 = ["E5 - A5 B5 C#6 - B5 A5", "F#5 - A5 - E5 - C#5 E5", "D5 - F#5 A5 D6 - C#6 B5", "C#6 - A5 - E5 - . .",
    "F#5 - A5 C#6 - B5 A5 F#5", "E5 - A5 C#6 E6 - D6 C#6", "B5 C#6 D6 B5 G#5 - E5 G#5", "A5 - - - . . . ."];
  const B1 = ["F#5 - - A5 F#5 - C#5 F#5", "E5 - - C#5 A4 - C#5 E5", "D5 - F#5 A5 D6 - A5 F#5", "E5 - - - G#5 - B5 -",
    "C#6 - B5 A5 F#5 - A5 C#6", "B5 - A5 F#5 E5 - C#5 E5", "D5 - F#5 B5 E5 - G#5 B5", "E5 - - - E5 F#5 G#5 B5"];
  const SONG = {
    bpm: 144, liftBpm: 152, swing: 0.55, race: true, root: 57,
    chords: chords([
      "A", "D", "D", "A", "A", "D", "E", "A",
      "A", "D", "D", "A", "D", "A", "E", "A",
      "F#m", "A", "D", "E", "A", "F#m", "D|E", "E",
      "A", "D", "D", "A", "A", "D", "E", "A",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // boom-chick: the bass on 1 and 3 (root, then the fifth), a uke chop on 2 and 4, a walk up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.22, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.19);
    if (s === 14 && fill) B.bass(low(ch.pc) + 4, t, 0.1, 0.13);
    if (s === 4 || s === 12) B.uke(triad(ch, 59), t, 0.03, false);
    // the banjo rolls under the tune (forward roll: root, fifth, octave, third...); softer while it takes the tune
    if (s % 2 === 0 && !mid) { const tr = triad(ch, 62), roll = [tr[0], tr[2], tr[0] + 12, tr[1], tr[2], tr[0] + 12, tr[1] + 12, tr[2]]; B.banjo(roll[s / 2], t, 0.026); }
    // in the middle part the fiddle holds long warm notes (the chord's third, then its root) under the banjo
    if (mid && s === 0) B.fiddle(triad(ch, 64)[1], t, sx * 7.5, 0.03);
    if (mid && s === 8) B.fiddle(triad(ch, 64)[0], t, sx * 7.5, 0.026);
    // hand claps on 2 and 4, a soft stomp on 1 and 3, the spoons on the off-beats
    if (s === 0 || s === 8 || (lift && (s === 4 || s === 12))) B.drum.kick(t, 0.26);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.07 : 0.05);
    if (s % 4 === 2) B.drum.rim(t, 0.03);
    if (s % 2 === 1 && (s === 3 || s === 11)) B.drum.rim(t, 0.018);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.03 + (s - 12) * 0.006);
    if (lift && s % 4 === 2) B.drum.tamb(t, 0.022);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { B.banjo(m, t, 0.05); if (n.len >= 2) B.banjo(m, t + sx * 2, 0.03); }
      else B.fiddle(m, t, dur, 0.062);
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("farm", SONG);
})();
