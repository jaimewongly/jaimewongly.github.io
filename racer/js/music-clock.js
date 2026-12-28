/* Toot Toot Rally: "Tick Tock Speedway", the pocket-watch oval's own tune (played by js/music.js's band, added with
 * MUSIC.add so it lives in its own file).
 * A bright clockwork gallop in F at 160, straight eighths, the whole thing ticking: a wood-block tick-tock on every beat
 * (high "tick", low "tock"), a music box (the glockenspiel) plinking the tune with the tin whistle singing the long notes,
 * a plucky ukulele on the off-beats like a watch's little wheels, a bouncy bass, light drums. Every eight bars a little
 * chime rings the hour. In the middle part the brass takes the tune (the winding-up bit) and the music box answers it.
 * 32 bars (A A' B A, about 48 s), looping with no seam. Same loudness as the other race tunes and the same final-lap
 * lift: the brass sting, then up a key (to G) and a touch faster (168), the music box doubling the tune an octave up. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["C6 - A5 F5 C6 - A5 F5", "G5 - E5 C5 G5 A5 Bb5 -", "A5 - F5 D5 A5 - D6 C6", "Bb5 - - A5 G5 - F5 -",
    "C6 - A5 F5 C6 - F6 E6", "D6 - C6 Bb5 G5 - C6 -", "Bb5 A5 G5 F5 E5 - G5 -", "F5 - - - . . . ."];
  const A2 = ["C6 - A5 F5 C6 - A5 F5", "G5 - E5 C5 G5 A5 Bb5 -", "A5 - F5 D5 A5 - D6 C6", "Bb5 - D6 Bb5 G5 - Bb5 -",
    "A5 - C6 F6 E6 - D6 C6", "Bb5 - A5 G5 C6 - E5 G5", "F5 A5 G5 Bb5 A5 - E5 -", "F5 - - - . . C5 D5"];
  const B1 = ["D6 - - C6 Bb5 - F5 -", "A5 - - G5 F5 - C5 -", "Bb5 - - A5 G5 - D5 -", "E5 - G5 - C6 - - -",
    "D6 - - C6 Bb5 - D6 -", "C6 - A5 - F5 - A5 -", "B5 - D6 - G5 - B5 -", "C6 - - - E5 F5 G5 Bb5"];
  const SONG = {
    bpm: 160, liftBpm: 168, swing: 0.5, race: true, root: 65,
    chords: chords([
      "F", "C", "Dm", "Bb", "F", "C", "Bb|C", "F",
      "F", "C", "Dm", "Bb", "F", "C", "Bb|C", "F",
      "Bb", "F", "Gm", "C", "Bb", "F", "G", "C",
      "F", "C", "Dm", "Bb", "F", "C", "Bb|C", "F",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the bass: root and fifth, bouncing on the beat
    if (s === 0) B.bass(low(ch.pc), t, 0.26, 0.2);
    if (s === 4) B.bass(low(ch.pc) + 7, t, 0.18, 0.15);
    if (s === 8) B.bass(low(ch.pc) + 12, t, 0.22, 0.16);
    if (s === 12) B.bass(low(ch.pc) + (fill ? 10 : 7), t, 0.18, 0.15);
    // the little wheels: ukulele chops on the off-beats
    if (s === 2 || s === 6 || s === 10 || s === 14) B.uke(triad(ch, 60), t, s % 8 === 6 ? 0.016 : 0.012, s === 14);
    // the tick-tock: a high wood block on 1 and 3, a low one on 2 and 4; a soft snare on 2 and 4, hats on the eighths
    if (s % 4 === 0) B.drum.clop(t, s % 8 === 0 ? 0.05 : 0.042, s % 8 === 0);
    if (s === 0 || (lift && s === 8)) B.drum.kick(t, 0.22);
    if (s === 4 || s === 12) B.drum.snare(t, 0.022);
    if (s % 2 === 0) B.drum.hat(t, s % 4 === 2 ? 0.016 : 0.01);
    if (fill && s >= 8 && s % 2 === 0) B.drum.snare(t, 0.014 + (s - 8) * 0.004);
    if (b % 8 === 0 && s === 0) { B.glock(89 + k, t, 0.03); B.glock(84 + k, t + sx * 2, 0.024); }   // the hour chime
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the music box (the brass in the middle part), the whistle on the long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2;
      if (mid) { B.brass([m - 12], t, dur * 0.85, 0.03); if (n.len >= 2) B.glock(m + 12, t + sx * 2, 0.03); }
      else { B.glock(m, t, 0.07); if (n.len >= 2) B.whistle(m, t, dur * 0.9, 0.04); }
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("clock", SONG);
})();
