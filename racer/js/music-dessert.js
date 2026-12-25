/* Toot Toot Rally: "Dessert Mountain", the sweet mountain's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A cheerful music-box waltz-pop in F at 132 with a light swing: a music box on the tune (a bright plucked comb with
 * a tinkly overtone), the celesta sparkling an octave up on its long notes, a soft harp rolling the chord, a plump
 * plucked bass, and a little clockwork beat (a tick-tock woodblock on 2 and 4, for the village clock), brushes and a soft
 * kick. In the middle part the celesta takes the tune and the music box rolls the chord in quick sixteenths. 32 bars
 * (A A' B A, about 58 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting,
 * then up a key (to G) and a touch faster (140), the glockenspiel doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["C5 F5 A5 - G5 F5 E5 F5", "A5 - C6 - A5 - F5 -", "Bb5 - A5 G5 F5 - D5 F5", "G5 - - - C5 - . .",
    "C5 F5 A5 - G5 F5 E5 F5", "A5 - C6 - D6 C6 A5 F5", "G5 - Bb5 - A5 - E5 G5", "F5 - - - F5 . . ."];
  const A2 = ["C5 F5 A5 - G5 F5 E5 F5", "A5 - C6 - A5 - F5 -", "D6 - C6 Bb5 A5 - F5 A5", "G5 - E5 G5 C6 - Bb5 G5",
    "A5 - C6 F6 - C6 A5 C6", "G5 - Bb5 E6 - D6 C6 Bb5", "A5 C6 F6 A5 G5 - E5 G5", "F5 - - - . . . ."];
  const B1 = ["D6 - - F6 D6 - Bb5 D6", "C6 - - A5 F5 - A5 C6", "Bb5 - G5 E5 G5 - C6 E6", "F6 - - - C6 - A5 -",
    "D6 E6 F6 D6 Bb5 - D6 F6", "A5 - G5 F5 C6 - A5 C6", "Bb5 - D6 G5 C6 - E6 G5", "C6 - - - Bb5 A5 G5 E5"];
  const SONG = {
    bpm: 132, liftBpm: 140, swing: 0.58, race: true, root: 65,
    chords: chords([
      "F", "F", "Bb", "C", "F", "F|Dm", "Gm|C", "F",
      "F", "F", "Bb", "Gm", "F", "C", "F|C", "F",
      "Bb", "F", "C", "F", "Bb", "F", "Gm|C", "C",
      "F", "F", "Bb", "C", "F", "F|Dm", "Gm|C", "F",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the music box: a sine comb tooth with a tinkly overtone and a tiny click, a long gentle ring
  function musicBox(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain(), k = c.createGain();
    B.pluckEnv(g, t, v, 1.1); g.connect(B.mix); B.osc("sine", f, t, t + 1.15, g);
    B.pluckEnv(h, t, v * 0.32, 0.22); h.connect(B.mix); B.osc("sine", f * 4.2, t, t + 0.26, h);
    B.pluckEnv(k, t, v * 0.12, 0.04); k.connect(B.mix); B.osc("triangle", f * 7.1, t, t + 0.06, k);
  }
  // the celesta: a soft bell-like hammer, round and quick to fade
  function celesta(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain(), k = c.createGain();
    B.pluckEnv(g, t, v, 0.75); g.connect(B.mix); B.osc("sine", f, t, t + 0.8, g);
    B.pluckEnv(h, t, v * 0.24, 0.32); h.connect(B.mix); B.osc("sine", f * 2, t, t + 0.36, h);
    B.pluckEnv(k, t, v * 0.1, 0.06); k.connect(B.mix); B.osc("triangle", f * 3, t, t + 0.08, k);
  }
  const ROLL = [0, 1, 2, 3, 2, 1, 2, 3];
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 60), notes = [tr[0], tr[1], tr[2], tr[0] + 12];
    // a soft harp rolling the chord on the eighths (the music box in quick sixteenths in the middle part)
    if (mid) musicBox(B, notes[[0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3][s]] + 12, t, 0.012);
    else if (s % 2 === 0) B.uke([notes[ROLL[s / 2]]], t, 0.024, false);
    // a soft warm chord at the start of each bar (and on a chord change)
    if (s === 0 || (s === 8 && cs.length > 1)) B.accordion(tr.map((m) => m - 12), t, sx * (cs.length > 1 ? 8 : 16) * 0.9, 0.008, 900);
    // a plump plucked bass: root, then the fifth, a little walk up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.28, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.24, 0.18);
    if (s === 14 && fill) B.bass(low(ch.pc) + 11, t, 0.12, 0.13);
    else if (s === 14) B.bass(low(ch.pc) + 12, t, 0.1, 0.1);
    // clockwork: tick-tock woodblock on 2 and 4, brushes, a soft kick
    if (s === 4) B.drum.clop(t, 0.045, true);
    if (s === 12) B.drum.clop(t, 0.045, false);
    if (s === 0 || (lift && s === 8)) B.drum.kick(t, 0.24);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.012 : 0.018);
    if (s === 6 || s === 14) B.drum.tamb(t, lift ? 0.035 : 0.024);
    if (fill && s >= 12 && s % 2 === 0) B.drum.rim(t, 0.03 + (s - 12) * 0.01);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the music box (the celesta in the middle part), the celesta sparkling up an octave on long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k;
      if (mid) { celesta(B, m, t, 0.07); musicBox(B, m - 12, t, 0.025); }
      else { musicBox(B, m, t, 0.075); if (n.len >= 3) celesta(B, m + 12, t, 0.03); }
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("dessert", SONG);
})();
