/* Toot Toot Rally: "Beetle Jungle Climb", the jungle track's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A bouncy jungle romp in G at 132 with a light swing: a playful flute on the tune (the band's whistle, down an octave
 * and breathy), a marimba rippling the chords underneath (the glockenspiel, played low and soft), a hopping bass, and
 * hand drums: a low drum on the downbeats, bongos chattering on the off-beats (the band's woodblock clop), a shaker
 * all the way and a rim click. In the middle part the flute holds long notes while the marimba gets busy and claps join
 * in. 32 bars (A A' B A, about 60 s), looping. Same loudness as the other race tunes and the same final-lap lift: the
 * brass sting, then up a key (to A) and a touch faster (140), with the glockenspiel up high doubling the tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const SONG = {
    bpm: 132, liftBpm: 140, swing: 0.56, race: true, root: 55,
    chords: chords([
      "G", "Em", "C", "D", "G", "Em", "Am|D", "G",
      "G", "Em", "C", "D", "C", "G", "Am|D", "G",
      "C", "D", "Bm", "Em", "C", "D", "Am", "D",
      "G", "Em", "C", "D", "G", "Em", "Am|D", "G",
    ]),
    lead: tune([
      "D5 - G5 A5 B5 - G5 -", "E5 - G5 - B5 A5 G5 -", "E5 G5 C6 - B5 - A5 G5", "F#5 - A5 - D6 - . .",
      "D5 - G5 A5 B5 - D6 -", "E6 - D6 B5 G5 - E5 -", "C6 - B5 A5 F#5 - A5 -", "G5 - - - . . D5 E5",
      "D5 - G5 A5 B5 - G5 -", "E5 - G5 - B5 A5 G5 -", "E5 G5 C6 - B5 - A5 G5", "F#5 - A5 - D6 - . .",
      "E5 - G5 C6 E6 - C6 -", "D6 - B5 G5 D5 - G5 -", "A5 - C6 - F#5 - A5 -", "G5 - - - . . . .",
      "G5 - - - E5 - G5 -", "A5 - - - F#5 - D5 -", "B5 - - - D6 - B5 -", "G5 - - - - - . .",
      "C6 - - - G5 - E5 -", "D6 - - - A5 - F#5 -", "E6 - - - C6 - A5 -", "F#5 - A5 - D6 - C6 -",
      "D5 - G5 A5 B5 - G5 -", "E5 - G5 - B5 A5 G5 -", "E5 G5 C6 - B5 - A5 G5", "F#5 - A5 - D6 - . .",
      "D5 - G5 A5 B5 - D6 -", "E6 - D6 B5 G5 - E5 -", "C6 - B5 A5 F#5 - A5 -", "G5 - . D5 G5 - . .",
    ]),
  };
  const ARP = [0, 1, 2, 1, 0, 2, 1, 2];
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the hopping bass: root, a jump up the octave, the fifth
    if (s === 0) B.bass(low(ch.pc), t, 0.22, 0.21);
    if (s === 6) B.bass(low(ch.pc) + 12, t, 0.1, 0.13);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.19);
    if (s === 14 && !fill) B.bass(low(ch.pc) + 5 + (ch.minor ? 0 : 0), t, 0.1, 0.12);
    // the marimba: the chord rippling up and down on the eighths (sixteenths in the middle part)
    if (s % 2 === 0 || (mid && s % 4 === 3)) {
      const tr = triad(ch, 62), n = tr[ARP[(s >> 1) % 8]] + (s % 4 === 3 ? 12 : 0);
      B.glock(n, t, s % 4 === 0 ? 0.043 : 0.03);
    }
    // hand drums: a low drum on the downbeats, bongos chattering on the off-beats, the shaker, a rim click
    if (s === 0 || s === 10 || (mid && s === 8)) B.drum.kick(t, 0.27);
    if (s === 3 || s === 6 || s === 11 || s === 14) B.drum.clop(t, 0.075, true);
    if (s === 4 || s === 12) B.drum.clop(t, 0.085, false);
    if (s % 2 === 1) B.drum.shaker(t, lift ? 0.026 : 0.02); else if (s % 4 === 2) B.drum.shaker(t, 0.03);
    if (s === 12 && b % 2 === 1) B.drum.rim(t, 0.05);
    if (mid && (s === 4 || s === 12)) B.drum.clap(t, 0.09);
    if (fill && s >= 12) B.drum.clop(t, 0.06 + (s - 12) * 0.012, s % 2 === 0);
    if (lift && s % 4 === 2) B.drum.tamb(t, 0.026);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.88;
      B.whistle(m - 12, t, dur, mid ? 0.085 : 0.094);   // the flute: the whistle down an octave
      if (!mid && n.len === 1) B.glock(m, t, 0.02);   // a marimba tap on the quick notes, so it bounces
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("jungle", SONG);
})();
