/* Toot Toot Rally: "Treetop City", the tree town's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A warm, bouncy folk tune in G at 132 with a gentle bounce: a recorder-like whistle on the tune, an acoustic guitar
 * (the low strum: boom, strum, strum-up), a ukulele chopping the off-beats up high, a root-and-fifth bass with a walk
 * into each new phrase, and light hand percussion (shaker, a woodblock tock, tambourine, soft claps, a gentle kick).
 * The glockenspiel sparkles on the long notes, then takes the tune in the middle part (the recorder a third under it).
 * 32 bars (A A' B A, about 58 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass
 * sting, then up a key (to A) and a touch faster (140), the glockenspiel doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const SONG = {
    bpm: 132, liftBpm: 140, swing: 0.56, race: true, root: 55,
    chords: chords([
      "G", "D", "Em", "C", "G", "Em", "C|D", "G",
      "G", "D", "Em", "C", "C", "G", "Am|D", "G",
      "C", "D", "Bm", "Em", "C", "D", "Am", "D",
      "G", "D", "Em", "C", "G", "Em", "C|D", "G",
    ]),
    lead: tune([
      "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 - D5 -", "E5 - G5 - B5 - G5 E5", "E5 - - - D5 E5 G5 -",
      "D5 - G5 - B5 - D6 -", "E6 - D6 - B5 - G5 -", "E5 - C6 - B5 - A5 F#5", "G5 - - - - - . .",
      "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 - D5 -", "E5 - G5 - B5 - G5 E5", "E5 - - - D5 E5 G5 -",
      "E5 - G5 - C6 - E6 -", "D6 - B5 - G5 - D5 -", "C5 - E5 - D5 - F#5 -", "G5 - - - D5 - . .",
      "E5 - - G5 - - C6 -", "D6 - - - A5 - F#5 -", "D5 - - F#5 - - B5 -", "G5 - - - E5 - - -",
      "E5 - - G5 - - E6 -", "D6 - - F#6 - - D6 -", "C6 - - - A5 - C6 -", "D6 - - - A5 B5 C6 -",
      "D5 - G5 - B5 - A5 G5", "A5 - - - F#5 - D5 -", "E5 - G5 - B5 - G5 E5", "E5 - - - D5 E5 G5 -",
      "D5 - G5 - B5 - D6 -", "E6 - D6 - B5 - G5 -", "E5 - C6 - B5 - A5 F#5", "G5 - . D5 G5 - . .",
    ]),
  };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const gtr = triad(ch, 52), uk = triad(ch, 64);
    // the acoustic guitar: boom on 1 and 3 (the bass), strums on the beats between, a strum back up on the "and"s
    if (s === 4 || s === 12) B.uke(gtr.concat([gtr[0] + 12]), t, 0.028, false);
    if (s === 6 || s === 14) B.uke(gtr.slice(1).concat([gtr[0] + 12]), t, 0.018, true);
    if (s === 8 && !mid) B.uke(gtr, t, 0.02, false);
    // the ukulele: a bright chop on the off-beats, up high
    if (s === 2 || s === 10) B.uke(uk, t, mid ? 0.022 : 0.016, true);
    // the bass: root, fifth, and a little walk up into the next bar on the phrase ends
    if (s === 0) B.bass(low(ch.pc), t, 0.28, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.24, 0.18);
    if (s === 12 && fill) B.bass(low(ch.pc) + 9, t, 0.12, 0.14);
    if (s === 14 && fill) B.bass(low(ch.pc) + 11, t, 0.12, 0.14);
    if (s === 14 && !fill) B.bass(low(ch.pc) + 12, t, 0.1, 0.1);
    // hand percussion: shaker eighths, a woodblock tock on the "and" of 2 and 4, tambourine and soft claps on 2 and 4
    if (s === 0 || s === 8 || (lift && s === 12)) B.drum.kick(t, 0.27);
    if (s === 4 || s === 12) { B.drum.clap(t, fill && s === 12 ? 0.13 : 0.085); B.drum.tamb(t, lift ? 0.04 : 0.03); }
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.016 : 0.022);
    if (s === 6 || s === 14) B.drum.clop(t, 0.07, s === 14);
    if (fill && s >= 13) B.drum.clop(t, 0.06 + (s - 13) * 0.02, true);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the recorder (the glockenspiel has it in the middle part, the recorder a third under)
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { B.glock(m + 12, t, 0.05); B.whistle(m - (n.m % 12 === 2 || n.m % 12 === 9 ? 3 : 4), t, dur, 0.06); }
      else B.whistle(m, t, dur, 0.09);
      if (!mid && (lift || n.len >= 3)) B.glock(m + 12, t, lift ? 0.032 : 0.026);
    }
  };
  MUSIC.add("treetop", SONG);
})();
