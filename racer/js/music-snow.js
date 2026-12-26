/* Toot Toot Rally: "Snowy Holiday Village", the village's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file). An original melody, not any real carol.
 * A jingly sleigh ride in F at 150 with a little lilt: a twinkly celesta on the tune (a soft sine with bell partials,
 * built here from the band's raw parts), SLEIGH BELLS shaking on every beat (a cluster of tiny bright jingles), a warm
 * accordion holding the chords, a bouncy bass, the glockenspiel answering at the ends of phrases, a soft kick and rim.
 * In the middle part the whistle takes the tune while the celesta sparkles arpeggios under it. 32 bars (A A' B A,
 * about 51 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a
 * key (to G) and a touch faster (158), the glockenspiel doubling the tune and the bells ringing twice as often. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["C6 - A5 C6 F6 - E6 D6", "C6 - A5 - F5 - A5 C6", "D6 - Bb5 D6 G6 - F6 E6", "D6 - - - C6 - . .",
    "A5 C6 F6 E6 D6 - C6 A5", "Bb5 - D6 C6 Bb5 - A5 G5", "A5 - C6 Bb5 G5 - E5 G5", "F5 - - - F5 . . ."];
  const A2 = ["C6 - A5 C6 F6 - E6 D6", "C6 - A5 - F5 - A5 C6", "D6 - Bb5 D6 G6 - A6 G6", "F6 - E6 - C6 - . .",
    "D6 - F6 D6 C6 - A5 F5", "Bb5 - D6 F6 E6 - D6 C6", "Bb5 A5 G5 C6 E5 - G5 Bb5", "A5 - - - . . . ."];
  const B1 = ["D6 - - F6 D6 - A5 D6", "C6 - - A5 F5 - A5 C6", "Bb5 - D6 F6 Bb5 - D6 F6", "E6 - - - G5 - C6 -",
    "A5 - C6 F6 E6 - C6 A5", "D6 - F6 D6 Bb5 - G5 Bb5", "A5 - C6 F6 G5 - C6 E6", "C6 - - - C6 D6 E6 G6"];
  const SONG = {
    bpm: 150, liftBpm: 158, swing: 0.56, race: true, root: 53,
    chords: chords([
      "F", "F", "Gm", "C", "F", "Bb", "C", "F",
      "F", "F", "Gm", "C", "Dm", "Bb", "C", "F",
      "Dm", "F", "Bb", "C", "F", "Gm", "F|C", "C",
      "F", "F", "Gm", "C", "F", "Bb", "C", "F",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // a celesta: a soft sine, a bell partial that fades fast, a hint of shimmer
  function celesta(B, m, t, v) {
    const ctx = B.ctx, f = hz(m), g = ctx.createGain(), k = ctx.createGain(), s = ctx.createGain();
    B.pluckEnv(g, t, v, 1.1); g.connect(B.mix); B.osc("sine", f, t, t + 1.15, g);
    B.pluckEnv(k, t, v * 0.32, 0.25); k.connect(B.mix); B.osc("sine", f * 4, t, t + 0.3, k);
    B.pluckEnv(s, t, v * 0.12, 0.5); s.connect(B.mix); B.osc("triangle", f * 2.001, t, t + 0.55, s);
  }
  // sleigh bells: a shake of four tiny jingles a few milliseconds apart (bright sines with a metallic partial and a tick)
  function bells(B, t, v) {
    const ctx = B.ctx;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.009 + (i % 2) * 0.004, f = 5200 + ((i * 1373 + Math.floor(t * 97)) % 5) * 420, g = ctx.createGain(), k = ctx.createGain();
      B.pluckEnv(g, st, v * (1 - i * 0.15), 0.09); g.connect(B.mix); B.osc("sine", f, st, st + 0.1, g);
      B.pluckEnv(k, st, v * 0.4, 0.05); k.connect(B.mix); B.osc("sine", f * 1.49, st, st + 0.06, k);
    }
    B.drum.tamb(t, v * 0.5);
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // a bouncy bass: root on 1, fifth on 3, a step up into the next bar on the fills
    if (s === 0) B.bass(low(ch.pc), t, 0.24, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.19);
    if (s === 12 && fill) B.bass(low(ch.pc) + 9, t, 0.12, 0.14);
    if (s === 14 && fill) B.bass(low(ch.pc) + 11, t, 0.1, 0.13);
    // the accordion holds the chord softly, bar by bar (a little push on beat 3 in the middle part)
    if (s === 0) B.accordion(triad(ch, 60), t, sx * 7.2, 0.016, 1300);
    if (mid && s === 8) B.accordion(triad(ch, 60), t, sx * 7, 0.014, 1300);
    // the sleigh bells on every beat (twice as often on the final lap), a soft kick on 1 and 3, a rim on 2 and 4
    if (s % 4 === 0 || (lift && s % 2 === 0)) bells(B, t, s % 8 === 0 ? 0.03 : 0.022);
    if (s % 4 === 2 && !lift) B.drum.shaker(t, 0.012);
    if (s === 0 || s === 8 || (lift && s === 12)) B.drum.kick(t, 0.24);
    if (s === 4 || s === 12) B.drum.rim(t, 0.034);
    if (fill && s >= 10 && s % 2 === 0) bells(B, t, 0.02 + (s - 10) * 0.004);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // in the middle part the celesta sparkles up the chord in eighths under the whistle
    if (mid && s % 2 === 0) { const tr = triad(ch, 72), arp = [tr[0], tr[1], tr[2], tr[0] + 12, tr[2], tr[1], tr[0], tr[1]]; celesta(B, arp[s / 2], t, 0.022); }
    // the glockenspiel answers at the end of each 4-bar phrase
    if (!mid && b % 4 === 3 && (s === 8 || s === 12)) B.glock(triad(ch, 84)[s === 8 ? 2 : 0], t, 0.026);
    // the tune
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) B.whistle(m, t, dur, 0.05);
      else { celesta(B, m, t, 0.07); if (n.len >= 2) celesta(B, m + 12, t + sx, 0.018); }
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("snow", SONG);
})();
