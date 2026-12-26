/* Toot Toot Rally: "Crystal Gem Mine", the mine's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A twinkly, sparkly mine-cart ride in D at 138: the glockenspiel on the tune with the celesta sparkling an octave up on
 * its long notes, a soft music-box roll of the chord, a plucky bass rolling along, and the mine-cart rhythm under it all:
 * a clickety-clack on the rail joints (two quick rim clicks, twice a bar), a shaker on the eighths, a soft kick. In the
 * middle part the celesta takes the tune and the glockenspiel rings long notes over it. 32 bars (A A' B A, about 56 s),
 * looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a key (to E)
 * and a touch faster (146), the glockenspiel doubling the tune an octave up. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["F#5 A5 D6 - C#6 A5 F#5 A5", "B5 - G5 - E5 - G5 B5", "A5 - F#5 A5 D6 - E6 D6", "C#6 - - - A5 - . .",
    "F#5 A5 D6 - C#6 A5 F#5 A5", "B5 - D6 - G6 - F#6 E6", "D6 - B5 G5 A5 - C#6 E6", "D6 - - - D6 . . ."];
  const A2 = ["F#5 A5 D6 - C#6 A5 F#5 A5", "B5 - G5 - E5 - G5 B5", "A5 - D6 F#6 E6 - D6 C#6", "B5 - G5 - E5 - . .",
    "G5 - B5 D6 - C#6 B5 G5", "F#5 - A5 D6 F#6 - E6 D6", "E6 F#6 E6 C#6 A5 - C#6 E6", "D6 - - - . . . ."];
  const B1 = ["B5 - - D6 B5 - F#5 B5", "A5 - - F#5 D5 - F#5 A5", "G5 - B5 D6 G6 - D6 B5", "A5 - - - C#6 - E6 -",
    "F#6 - E6 D6 B5 - D6 F#6", "E6 - D6 B5 A5 - F#5 A5", "G5 - B5 E6 A5 - C#6 E6", "A5 - - - A5 B5 C#6 E6"];
  const SONG = {
    bpm: 138, liftBpm: 146, swing: 0.54, race: true, root: 62,
    chords: chords([
      "D", "G", "D", "A", "D", "G", "G|A", "D",
      "D", "G", "D", "Em", "G", "D", "A", "D",
      "Bm", "D", "G", "A", "D", "Bm", "G|A", "A",
      "D", "G", "D", "A", "D", "G", "G|A", "D",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the music box: a sine comb tooth with a tinkly overtone, a long gentle ring
  function musicBox(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain();
    B.pluckEnv(g, t, v, 1.0); g.connect(B.mix); B.osc("sine", f, t, t + 1.05, g);
    B.pluckEnv(h, t, v * 0.3, 0.2); h.connect(B.mix); B.osc("sine", f * 4.2, t, t + 0.24, h);
  }
  // the celesta: a soft bell-like hammer, round and quick to fade
  function celesta(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain(), k = c.createGain();
    B.pluckEnv(g, t, v, 0.75); g.connect(B.mix); B.osc("sine", f, t, t + 0.8, g);
    B.pluckEnv(h, t, v * 0.24, 0.32); h.connect(B.mix); B.osc("sine", f * 2, t, t + 0.36, h);
    B.pluckEnv(k, t, v * 0.1, 0.06); k.connect(B.mix); B.osc("triangle", f * 3, t, t + 0.08, k);
  }
  const ROLL = [0, 2, 1, 2, 0, 2, 1, 2];
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the bass rolls along like the cart: root on 1, fifth on 2-and, octave on 3, fifth on 4
    if (s === 0) B.bass(low(ch.pc), t, 0.2, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 7, t, 0.1, 0.15);
    if (s === 8) B.bass(low(ch.pc) + 12, t, 0.16, 0.17);
    if (s === 12) B.bass(low(ch.pc) + 7, t, 0.12, 0.16);
    // a music-box roll of the chord on the eighths, soft
    if (s % 2 === 0) { const tr = triad(ch, 74); musicBox(B, tr[ROLL[s / 2]], t, mid ? 0.016 : 0.012); }
    // the mine-cart rhythm: clickety-clack over the rail joints (two quick clicks, twice a bar), a shaker, a soft kick
    if (s === 0 || s === 1 || s === 8 || s === 9) B.drum.rim(t, s % 2 ? 0.022 : 0.032);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 === 2 ? 0.026 : 0.016);
    if (s === 0 || s === 8 || (lift && (s === 4 || s === 12))) B.drum.kick(t, 0.24);
    if (s === 4 || s === 12) B.drum.snare(t, 0.03);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.03 + (s - 12) * 0.006);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the glockenspiel (the celesta in the middle part), the celesta sparkling up an octave on long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k;
      if (mid) { celesta(B, m, t, 0.075); if (n.len >= 3) B.glock(m + 12, t, 0.025); }
      else { B.glock(m, t, 0.05); celesta(B, m - 12, t, 0.03); if (n.len >= 3) celesta(B, m + 12, t + sx * 2, 0.022); }
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("mine", SONG);
})();
