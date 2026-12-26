/* Toot Toot Rally: "Cherry Blossom Valley", the spring valley's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A bright, bouncy spring tune in D at 124 with a light swing, on the pentatonic scale (D E F# A B): a koto on the tune
 * (a bright plucked string that bends down into its note, a twangy overtone), the bamboo flute (the whistle, breathy)
 * singing along an octave up on the long notes, the koto rolling the chord in little pentatonic patterns, a plump bass,
 * a light woodblock and hand-drum beat with a little temple-bell chime at the top of each phrase. In the middle part the
 * flute takes the tune and the koto answers it. 32 bars (A A' B A, about 62 s), looping. Same loudness as the other race
 * tunes and the same final-lap lift: the brass sting, then up a key (to E) and a touch faster (132), the glockenspiel
 * doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["D5 E5 F#5 A5 - F#5 E5 D5", "B4 - D5 - E5 - . .", "F#5 A5 B5 - A5 F#5 E5 F#5", "A5 - - - . . E5 F#5",
    "D5 E5 F#5 A5 - B5 A5 F#5", "E5 - D5 - B4 - D5 E5", "F#5 - E5 D5 E5 - A4 B4", "D5 - - - . . . ."];
  const A2 = ["D5 E5 F#5 A5 - F#5 E5 D5", "B4 - D5 - E5 - . .", "A5 - B5 D6 - B5 A5 F#5", "E5 - F#5 A5 - - . .",
    "B5 - A5 F#5 A5 - D6 B5", "A5 F#5 E5 D5 E5 - F#5 A5", "B5 - A5 F#5 E5 - F#5 E5", "D5 - - - . . . ."];
  const B1 = ["B5 - - A5 B5 - D6 B5", "A5 - F#5 - E5 - F#5 A5", "D6 - B5 A5 B5 - A5 F#5", "E5 - - - . . A5 B5",
    "D6 - E6 D6 B5 - A5 B5", "F#5 - A5 - B5 - A5 F#5", "E5 F#5 A5 - B5 A5 F#5 E5", "A5 - - - E5 F#5 A5 B5"];
  const SONG = {
    bpm: 124, liftBpm: 132, swing: 0.56, race: true, root: 62,
    chords: chords([
      "D", "Bm", "G", "A", "D", "Em", "G|A", "D",
      "D", "Bm", "G", "A", "G", "D", "Em|A", "D",
      "G", "D", "G", "A", "G", "D", "Em|A", "A",
      "D", "Bm", "G", "A", "D", "Em", "G|A", "D",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the koto: a bright plucked silk string, bending down a hair into the note, a twangy overtone and a soft click
  function koto(B, m, t, v, dec) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain(), k = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(Math.min(5200, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t + (dec || 0.9));
    lp.connect(B.mix);
    B.pluckEnv(g, t, v, dec || 0.9); g.connect(lp);
    const o = B.osc("triangle", f * 1.02, t, t + (dec || 0.9) + 0.05, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    B.pluckEnv(h, t, v * 0.45, 0.3); h.connect(lp);
    const o2 = B.osc("sawtooth", f * 1.02, t, t + 0.32, h); o2.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    B.pluckEnv(k, t, v * 0.18, 0.03); k.connect(B.mix); B.osc("square", f * 3, t, t + 0.04, k);
  }
  // a little temple-bell chime: a soft round bell tone with an inharmonic shimmer, long and quiet
  function chime(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), h = c.createGain();
    B.pluckEnv(g, t, v, 1.6); g.connect(B.mix); B.osc("sine", f, t, t + 1.65, g);
    B.pluckEnv(h, t, v * 0.3, 0.7); h.connect(B.mix); B.osc("sine", f * 2.43, t, t + 0.75, h);
  }
  // the koto's rolling pattern over the chord, up and down the pentatonic
  const ROLL = [0, 1, 2, 3, 4, 3, 2, 1];
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 57), notes = [tr[0], tr[1], tr[2], tr[0] + 12, tr[1] + 12];
    // the koto rolling the chord on the eighths (quieter while it answers the flute in the middle part)
    if (s % 2 === 0) koto(B, notes[ROLL[s / 2]], t, mid ? 0.018 : 0.022, 0.5);
    // a soft warm pad at the start of each bar (and on a chord change)
    if (s === 0 || (s === 8 && cs.length > 1)) B.accordion(tr.map((m) => m - 12), t, sx * (cs.length > 1 ? 8 : 16) * 0.9, 0.006, 800);
    // a plump bass: root, the fifth, a little bounce up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.28, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 12, t, 0.1, 0.1);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.24, 0.18);
    if (s === 14) B.bass(low(ch.pc) + (fill ? 9 : 12), t, 0.12, 0.12);
    // the beat: a light woodblock on the offbeats, a hand drum (soft kick) on 1 and the "and" of 2, a shaker
    if (s === 0 || s === 6 || (lift && s === 8)) B.drum.kick(t, s === 6 ? 0.14 : 0.22);
    if (s === 4 || s === 12) B.drum.clop(t, 0.04, s === 4);
    if (s === 10) B.drum.rim(t, 0.022);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.01 : 0.016);
    if (fill && s >= 12 && s % 2 === 0) B.drum.clap(t, 0.03 + (s - 12) * 0.006);
    if (b % 8 === 0 && s === 0) chime(B, 74 + k, t, 0.03);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the koto (the flute in the middle part), the flute singing along up an octave on long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2;
      if (mid) { B.whistle(m, t, dur * 0.95, 0.05); if (n.len >= 2) koto(B, m - 12, t + sx * 2, 0.03, 0.6); }
      else { koto(B, m, t, 0.08, 0.5 + n.len * 0.15); if (n.len >= 3) B.whistle(m + 12, t + sx, dur * 0.85, 0.022); }
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("blossom", SONG);
})();
