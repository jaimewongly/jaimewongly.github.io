/* Toot Toot Rally: "Rocky Mountain Trek", the mountain track's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * An uplifting mountain folk-pop in A at 140, straight eighths: a fiddle on the tune, an acoustic guitar strumming
 * (down, down-up, up-down-up), a root-and-fifth bass, big stompy kicks and claps with a tambourine; the tin whistle takes
 * the soaring middle part over a four-on-the-floor stomp, the fiddle holding long notes under it. 32 bars (A A' B A,
 * about 55 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a
 * key (to B) and a touch faster (148), with the glockenspiel doubling the tune.
 * In the tunnel the whole band is muffled and echoey (MUSIC.muffle, from js/scenery-mountain.js). */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const SONG = {
    bpm: 140, liftBpm: 148, swing: 0.5, race: true, root: 57,
    chords: chords([
      "A", "E", "F#m", "D", "A", "E", "D|E", "A",
      "A", "E", "F#m", "D", "D", "A", "Bm|E", "A",
      "D", "A", "E", "F#m", "D", "A", "Bm", "E",
      "A", "E", "F#m", "D", "A", "E", "D|E", "A",
    ]),
    lead: tune([
      "E5 - A5 - C#6 - B5 A5", "B5 - - - G#5 - E5 -", "F#5 - A5 - C#6 - A5 F#5", "A5 - - - F#5 E5 D5 -",
      "E5 - A5 - C#6 - E6 -", "D6 - C#6 - B5 - G#5 -", "F#5 - A5 - B5 - G#5 B5", "A5 - - - - - . .",
      "E5 - A5 - C#6 - B5 A5", "B5 - - - G#5 - E5 -", "F#5 - A5 - C#6 - A5 F#5", "A5 - - - F#5 E5 D5 -",
      "F#5 - A5 - D6 - A5 F#5", "E5 - A5 - C#6 - A5 E5", "D5 - F#5 - B5 - G#5 -", "A5 - - - E5 - . .",
      "F#5 - - A5 - - D6 -", "C#6 - - - A5 - E5 -", "B5 - - G#5 - - E5 -", "C#6 - - - A5 - - -",
      "D6 - - C#6 - - A5 -", "C#6 - - E6 - - C#6 -", "B5 - - - F#5 - B5 -", "E6 - - - B5 C#6 D6 -",
      "E5 - A5 - C#6 - B5 A5", "B5 - - - G#5 - E5 -", "F#5 - A5 - C#6 - A5 F#5", "A5 - - - F#5 E5 D5 -",
      "E5 - A5 - C#6 - E6 -", "D6 - C#6 - B5 - G#5 -", "F#5 - A5 - B5 - G#5 B5", "A5 - . E5 A5 - . .",
    ]),
  };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    // the bass: root on 1, fifth on 3, a pick-up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.24, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.22, 0.2);
    if (s === 14 && !fill) B.bass(low(ch.pc) + (lift ? 12 : 9 + (ch.minor ? 1 : 0)), t, 0.1, 0.12);
    if (bridge && (s === 4 || s === 12)) B.bass(low(ch.pc) + 12, t, 0.1, 0.1);
    // the acoustic guitar: a folk strum, down, down-up, up-down-up
    if ([0, 4, 6, 10, 12, 14].includes(s)) { const tr = triad(ch, 57); B.uke(tr.concat([tr[0] + 12]), t, s === 0 ? 0.045 : bridge ? 0.038 : 0.032, s === 6 || s === 10 || s === 14); }
    // stompy drums: big kicks, claps on 2 and 4, the tambourine; four on the floor in the middle part
    if (s === 0 || s === 8 || (bridge && (s === 4 || s === 12)) || (lift && s === 10)) B.drum.kick(t, 0.34);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.16 : 0.12);
    if (fill && s >= 13) B.drum.snare(t, 0.05 + (s - 13) * 0.02);
    if (s % 4 === 2) B.drum.tamb(t, lift ? 0.04 : 0.032); else if (s % 2 === 0) B.drum.shaker(t, 0.018);
    if (lift && s % 2) B.drum.tamb(t, 0.02);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (bridge) { B.whistle(m, t, dur, 0.085); B.fiddle(m - 12, t, dur, 0.026); }
      else B.fiddle(m, t, dur, 0.066);
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("mountain", SONG);
})();
