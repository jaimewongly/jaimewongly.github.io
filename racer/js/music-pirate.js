/* Toot Toot Rally: "Pirate Treasure Cove", the cove's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * A jaunty stomping sea shanty in A minor at 144 with a big lilt (swung eighths): the accordion on the tune (a squeezy
 * reed with a chord under its long notes), a plucky banjo on the off-beats, an oom-pah bass, and the deck-stomp beat:
 * stomp, stomp, CLAP (kicks on 1, the "and" of 2 and 3, claps on 2 and 4), a tambourine on the lilt and a creaky
 * scrape on the last beat of each phrase. In the middle part the song turns to C major and the fiddle takes the tune
 * with the accordion pumping chords under it. 32 bars (A A' B A, about 53 s), looping. Same loudness as the other race
 * tunes and the same final-lap lift: the brass sting, then up a key (to B minor) and a touch faster (152), the
 * glockenspiel doubling the tune all the way. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["E5 - A5 A5 A5 B5 C6 A5", "G5 - E5 G5 D5 - G5 -", "E5 - A5 A5 A5 B5 C6 D6", "E6 - D6 B5 G#5 - . .",
    "C6 - B5 A5 G5 - E5 G5", "A5 - G5 E5 D5 - E5 G5", "C6 - B5 A5 B5 - G#5 B5", "A5 - - - A5 . . ."];
  const A2 = ["E5 - A5 A5 A5 B5 C6 A5", "G5 - E5 G5 D5 - G5 -", "E5 - A5 A5 A5 B5 C6 D6", "E6 - D6 B5 G#5 - . .",
    "C6 - E6 C6 D6 - B5 G5", "C6 - A5 C6 B5 - G5 B5", "A5 C6 E6 C6 B5 - G#5 B5", "A5 - - - . . . ."];
  const B1 = ["G5 - C6 C6 C6 - E6 C6", "D6 - B5 G5 D6 - B5 G5", "C6 - E6 G6 F6 - E6 D6", "E6 - C6 - G5 - . .",
    "F5 - A5 C6 F6 - E6 D6", "E6 - C6 A5 E6 - C6 A5", "D6 - F6 D6 B5 - G#5 B5", "E5 - - - E5 F#5 G#5 B5"];
  const SONG = {
    bpm: 144, liftBpm: 152, swing: 0.62, race: true, root: 69,
    chords: chords([
      "Am", "G", "Am", "E", "C", "Am|G", "F|E", "Am",
      "Am", "G", "Am", "E", "C", "F|G", "Am|E", "Am",
      "C", "G", "C", "C", "F", "Am", "Dm|E", "E",
      "Am", "G", "Am", "E", "C", "Am|G", "F|E", "Am",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // oom-pah: the bass on 1 and 3 (root, then the fifth), a walk on the last eighth
    if (s === 0) B.bass(low(ch.pc), t, 0.22, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.22, 0.19);
    if (s === 14 && !fill) B.bass(low(ch.pc) + (ch.minor ? 3 : 4), t, 0.1, 0.12);
    // the banjo plucking the chord on the off-beats (rolling it in the middle part)
    if (mid) { if (s % 2 === 0) { const tr = triad(ch, 62), roll = [tr[0], tr[1], tr[2], tr[0] + 12, tr[2], tr[1], tr[0] + 12, tr[2]]; B.banjo(roll[s / 2], t, 0.024); } }
    else if (s % 4 === 2) B.banjo(triad(ch, 62)[s % 8 === 2 ? 1 : 2], t, 0.03);
    // the accordion pumping chords on 2 and 4 (harder in the middle part, under the fiddle)
    if (s === 4 || s === 12) B.accordion(triad(ch, 57), t, sx * (mid ? 2.4 : 1.3), mid ? 0.03 : 0.022, 1500);
    // the deck stomp: stomp (1), stomp (the "and" of 2), CLAP on 2 and 4, a kick on 3
    if (s === 0 || s === 8) B.drum.kick(t, 0.34);
    if (s === 6) B.drum.kick(t, 0.24);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.17 : 0.12);
    if (s % 4 === 2) B.drum.tamb(t, lift ? 0.04 : 0.03); else if (s % 2 === 0) B.drum.shaker(t, 0.016);
    if (fill && s === 14) B.drum.scrape(t, 0.05);
    if (fill && (s === 13 || s === 15)) B.drum.snare(t, 0.05 + (s - 13) * 0.02);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (s === 0 && b % 8 === 0) B.swell(t, sx * 28, 0.025);   // the sea breathing under the band
    // the tune: the accordion (the fiddle in the middle part); the glockenspiel joins it on the final lap
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { B.fiddle(m, t, dur, 0.062); if (n.len >= 3) B.accordion([m - 12], t, dur, 0.016, 1600); }
      else { B.accordion([m], t, dur, 0.05, 2600); if (n.len >= 3) B.accordion([m - 12, m - 5], t, dur, 0.012, 1400); }
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("pirate", SONG);
})();
