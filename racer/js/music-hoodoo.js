/* Toot Toot Rally: "Hoodoo Badlands", the fossil badlands' own tune (played by js/music.js's band, added with MUSIC.add
 * so it can live in its own file).
 * A wide-open prairie ride in E dorian at 124, a lazy swing: a twangy guitar (a bright pluck with a little bend up into
 * the note, the badlands' gentle nod to the West) picking the tune, the tin whistle singing along up high on the long
 * notes, a strummed open-chord guitar on the off-beats, a walking bass, and a soft dig-camp stomp: a kick on 1 and 3, a
 * hand clap on 2 and 4, a light shaker, a little "tink" of a rock hammer at the end of each phrase. In the middle part
 * the whistle takes the tune and the guitar answers it an octave down. Not Tumbleweed Gulch: no fiddle, no banjo, no
 * harmonica, no clip-clop, a minor-ish dorian key and a slower stride. 32 bars (A A' B A, about 62 s), looping. Same
 * loudness as the other race tunes and the same final-lap lift: the brass sting, then up a key (to F#) and a touch
 * faster (132), the glockenspiel doubling the tune an octave up. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["E5 - G5 A5 B5 - A5 G5", "A5 - - B5 C#6 - B5 A5", "G5 - E5 - D5 E5 G5 -", "B4 - - - D5 - E5 -",
    "E5 - G5 A5 B5 - D6 B5", "C#6 - B5 A5 G5 - A5 B5", "A5 - G5 E5 D5 - F#5 -", "E5 - - - . . . ."];
  const A2 = ["E5 - G5 A5 B5 - A5 G5", "A5 - - B5 C#6 - E6 D6", "B5 - A5 G5 A5 - B5 -", "D6 - - - B5 - A5 -",
    "G5 - A5 B5 D6 - B5 A5", "B5 - A5 G5 E5 - G5 A5", "D5 - E5 G5 F#5 - D5 -", "E5 - - - . . . ."];
  const B1 = ["G5 - - A5 B5 - D6 -", "E6 - D6 B5 A5 - - -", "D6 - - B5 A5 - G5 -", "A5 - B5 A5 F#5 - D5 -",
    "G5 - - A5 B5 - D6 -", "E6 - G6 E6 D6 - B5 -", "C#6 - B5 A5 B5 - A5 F#5", "B5 - - - . . B4 D5"];
  const SONG = {
    bpm: 124, liftBpm: 132, swing: 0.6, race: true, root: 64,
    chords: chords([
      "Em", "A", "Em", "Em|D", "Em", "A", "D", "Em",
      "Em", "A", "G", "D", "G", "Em", "D", "Em",
      "G", "Em", "D", "D", "G", "Em", "A", "Bm",
      "Em", "A", "Em", "Em|D", "Em", "A", "D", "Em",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the twangy guitar: a bright saw pluck through a falling filter, a quick bend up into the note, a soft second string
  function twang(B, m, t, v, dec) {
    const f = hz(m), c = B.ctx, lp = c.createBiquadFilter(), g = c.createGain(), end = t + dec + 0.05;
    lp.type = "lowpass"; lp.Q.value = 2.2; lp.frequency.setValueAtTime(Math.min(5200, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 1.6), t + dec * 0.7);
    B.pluckEnv(g, t, v, dec); lp.connect(g); g.connect(B.mix);
    const o = B.osc("sawtooth", f * 0.982, t, end, lp); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const h = c.createGain(); B.pluckEnv(h, t, v * 0.5, dec * 0.8); h.connect(B.mix); B.osc("triangle", f * 1.002, t, end, h);
  }
  // the open-chord strum: soft, the low strings first
  function strum(B, notes, t, v, up) {
    (up ? notes.slice().reverse() : notes).forEach((m, i) => twang(B, m, t + i * 0.014, v, 0.32));
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the walking bass: root, fifth, a step toward the next chord
    if (s === 0) B.bass(low(ch.pc), t, 0.3, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 7, t, 0.12, 0.14);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.24, 0.17);
    if (s === 12) B.bass(low(ch.pc) + (fill ? 10 : 12), t, 0.16, 0.14);
    // the strum on the off-beats
    if (s === 4 || s === 12) strum(B, triad(ch, 55).concat([triad(ch, 55)[0] + 12]), t, mid ? 0.016 : 0.013, false);
    if (s === 14) strum(B, triad(ch, 60), t, 0.009, true);
    // the dig-camp stomp: kick on 1 and 3, clap on 2 and 4, a light shaker, a hammer tink to end each phrase
    if (s === 0 || s === 8 || (lift && (s === 6 || s === 14))) B.drum.kick(t, 0.24);
    if (s === 4 || s === 12) B.drum.clap(t, 0.036);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 === 2 ? 0.022 : 0.013);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.028 + (s - 12) * 0.006);
    if (b % 4 === 3 && s === 14) B.glock(88 + k, t, 0.02);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the twangy guitar (the whistle in the middle part), the whistle up high on long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2;
      if (mid) { B.whistle(m, t, dur * 0.95, 0.07); if (n.len >= 2) twang(B, m - 12, t + sx * 2, 0.04, 0.5); }
      else { twang(B, m, t, 0.075, 0.35 + n.len * 0.12); if (n.len >= 3) B.whistle(m + 12, t + sx, dur * 0.85, 0.024); }
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("hoodoo", SONG);
})();
