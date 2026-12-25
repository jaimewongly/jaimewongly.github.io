/* Toot Toot Rally: "Castle in the Clouds", the sky track's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A soaring, magical pop tune in F at 136, straight eighths: a flute-like whistle on the tune with the glockenspiel
 * sparkling on its long notes, a harp rolling up and down the chord on every eighth (plucked), soft strings holding the
 * chord's third and fifth, a gentle choir-like pad under it all, a bouncy bass and a light skipping beat (kick, claps on
 * 2 and 4, shaker, tambourine). The strings take the tune in the middle part, the harp doubling up into sixteenths.
 * 32 bars (A A' B A, about 56 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass
 * sting, then up a key (to G) and a touch faster (144), the glockenspiel doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const SONG = {
    bpm: 136, liftBpm: 144, swing: 0.5, race: true, root: 65,
    chords: chords([
      "F", "C", "Dm", "Bb", "F", "Dm", "Bb|C", "F",
      "F", "C", "Dm", "Bb", "Bb", "F", "Gm|C", "F",
      "Bb", "C", "Am", "Dm", "Bb", "C", "Gm", "C",
      "F", "C", "Dm", "Bb", "F", "Dm", "Bb|C", "F",
    ]),
    lead: tune([
      "C5 - F5 - A5 - G5 F5", "G5 - - - E5 - C5 -", "D5 - F5 - A5 - C6 -", "Bb5 - - - A5 G5 F5 -",
      "C5 - F5 - A5 - C6 -", "D6 - C6 - A5 - F5 -", "G5 - Bb5 - A5 - G5 E5", "F5 - - - - - . .",
      "C5 - F5 - A5 - G5 F5", "G5 - - - E5 - C5 -", "D5 - F5 - A5 - C6 -", "Bb5 - - - A5 G5 F5 -",
      "Bb5 - D6 - Bb5 - F5 D5", "A5 - C6 - A5 - F5 C5", "G5 - Bb5 - E5 - G5 -", "F5 - - - C5 - . .",
      "D5 - - F5 - - Bb5 -", "C6 - - - G5 - E5 -", "C5 - - E5 - - A5 -", "F5 - - - D5 - - -",
      "D5 - - F5 - - D6 -", "C6 - - E6 - - C6 -", "Bb5 - - - G5 - Bb5 -", "C6 - - - G5 A5 Bb5 -",
      "C5 - F5 - A5 - G5 F5", "G5 - - - E5 - C5 -", "D5 - F5 - A5 - C6 -", "Bb5 - - - A5 G5 F5 -",
      "C5 - F5 - A5 - C6 -", "D6 - C6 - A5 - F5 -", "G5 - Bb5 - A5 - G5 E5", "F5 - . C5 F5 - . .",
    ]),
  };
  const ROLL = [0, 1, 2, 3, 4, 3, 2, 1];   // the harp's path up and down the chord, one step an eighth
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 60), notes = [tr[0], tr[1], tr[2], tr[0] + 12, tr[1] + 12];
    // the pad and the strings: a soft choir-like chord each bar (or half bar on a chord change), strings on the 3rd and 5th
    if (s === 0 || (s === 8 && cs.length > 1)) {
      const dur = sx * (cs.length > 1 ? 8 : 16) * 0.96;
      B.accordion(tr.map((m) => m - 12).concat([tr[0]]), t, dur, 0.009, 820);
      B.fiddle(tr[1] - 12, t, dur * 0.95, bridge ? 0.008 : 0.013); B.fiddle(tr[2] - 12, t, dur * 0.95, bridge ? 0.008 : 0.013);
    }
    // the harp: a plucked roll up and down the chord (sixteenths in the middle part)
    if (s % 2 === 0 || bridge) { const idx = bridge ? [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1][s] : ROLL[s / 2]; B.uke([notes[idx]], t, bridge ? 0.024 : 0.03, false); }
    // a bouncy bass: root, a hop up the octave, the fifth
    if (s === 0) B.bass(low(ch.pc), t, 0.26, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 12, t, 0.1, 0.12);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.22, 0.18);
    if (s === 14 && !fill) B.bass(low(ch.pc) + 12, t, 0.1, 0.11);
    // a light skipping beat
    if (s === 0 || s === 10 || (bridge && s === 8) || (lift && s === 6)) B.drum.kick(t, 0.3);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.15 : 0.11);
    if (fill && s >= 13) B.drum.snare(t, 0.045 + (s - 13) * 0.02);
    if (s % 2 === 0) B.drum.shaker(t, 0.02);
    if (s === 6 || s === 14) B.drum.tamb(t, lift ? 0.04 : 0.03);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the whistle (the strings in the middle part), the glockenspiel sparkling on its long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.92;
      if (bridge) { B.fiddle(m, t, dur, 0.06); B.whistle(m + 12, t, dur, 0.022); }
      else B.whistle(m, t, dur, 0.09);
      if (lift || n.len >= 3) B.glock(m + 12, t, lift ? 0.032 : 0.026);
    }
  };
  MUSIC.add("sky", SONG);
})();
