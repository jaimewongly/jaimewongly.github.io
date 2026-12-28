/* Toot Toot Rally: "Around the Town", the arcade town's own tune (played by js/music.js's band, added with MUSIC.add
 * so it can live in its own file).
 * A sunny town-band strut in F major at 126, lightly swung: a mellow clarinet on the tune (a hollow reed with a soft
 * breathy start and a vibrato that blooms on the long notes), a wooden marimba bouncing the chords on the off-beats,
 * the tuba on 1 and 3 (the band's bass, with a walk up into each new phrase), soft brushes and a shaker, and the
 * town clock's bell (a little two-note chime) at the top of every eight bars. In the middle part the marimba and the
 * glockenspiel take the tune together while the clarinet holds long notes underneath. 32 bars (A A' B A, about 61 s),
 * looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a whole step (to
 * G major) and a touch faster (134), the glockenspiel doubling the tune all the way. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["C5 - F5 A5 C6 - A5 F5", "G5 - E5 G5 C6 - . .", "A5 - D5 F5 A5 - G5 F5", "D5 - F5 Bb5 D6 - C6 Bb5",
    "A5 - F5 C5 F5 - A5 C6", "Bb5 - G5 D5 G5 - Bb5 D6", "C6 - Bb5 A5 G5 - E5 G5", "F5 - - - F5 . . ."];
  const A2 = ["C5 - F5 A5 C6 - A5 F5", "G5 - E5 G5 C6 - . .", "A5 - D5 F5 A5 - G5 F5", "D5 - F5 Bb5 D6 - C6 Bb5",
    "A5 C6 F6 - E6 D6 C6 A5", "Bb5 - D6 Bb5 G5 - E5 G5", "A5 - G5 F5 E5 - G5 E5", "F5 - - - . . . ."];
  const B1 = ["D6 - Bb5 F5 D5 - F5 Bb5", "C6 - A5 F5 C5 - F5 A5", "Bb5 - G5 D5 Bb4 - D5 G5", "E5 - G5 C6 E6 - . .",
    "F6 - D6 A5 F5 - A5 D6", "E6 - C6 A5 E5 - A5 C6", "D6 - C6 Bb5 A5 - G5 F5", "E5 - G5 - C6 - . ."];
  const A3 = ["C5 - F5 A5 C6 - A5 F5", "G5 - E5 G5 C6 - . .", "A5 - D5 F5 A5 - G5 F5", "D5 - F5 Bb5 D6 - C6 Bb5",
    "A5 - F5 C5 F5 - A5 C6", "Bb5 - G5 D5 G5 - Bb5 D6", "C6 - Bb5 A5 G5 - E5 G5", "F5 - . C5 F5 - . ."];
  const SONG = {
    bpm: 126, liftBpm: 134, swing: 0.58, race: true, root: 65,
    chords: chords([
      "F", "C", "Dm", "Bb", "F", "Gm", "C", "F",
      "F", "C", "Dm", "Bb", "F", "Gm", "C", "F",
      "Bb", "F", "Gm", "C", "Dm", "Am", "Bb", "C",
      "F", "C", "Dm", "Bb", "F", "Gm", "C", "F",
    ]),
    lead: tune([].concat(A1, A2, B1, A3)),
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // a clarinet: a hollow square-ish reed (odd harmonics) through a soft filter, a breathy start, a late vibrato
  function clarinet(B, m, t, dur, v) {
    const ctx = B.ctx, f = hz(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + dur + 0.1;
    lp.type = "lowpass"; lp.frequency.value = Math.min(2600, f * 3.2); lp.Q.value = 0.6;
    B.holdEnv(g, t, v, 0.03, dur, 0.08); lp.connect(g).connect(B.mix);
    const o = B.osc("square", f, t, end, lp), s = ctx.createGain(); s.gain.value = 0.5; s.connect(lp); const o2 = B.osc("sine", f, t, end, s);
    if (dur > 0.28) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 5.2; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.006, t + 0.32); lfo.connect(d); d.connect(o.frequency); d.connect(o2.frequency); lfo.start(t); lfo.stop(end); }
    const n = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); n.buffer = B.noiseBuf();
    bf.type = "bandpass"; bf.frequency.value = Math.min(3000, f * 2.5); bf.Q.value = 1.4; B.pluckEnv(bg, t, v * 0.18, 0.06);
    n.connect(bf).connect(bg).connect(B.mix); n.start(t, (t * 0.27) % 0.8); n.stop(t + 0.08);
  }
  // a marimba: a round wooden knock (the fundamental and its fourth harmonic, both quick to die away)
  function marimba(B, m, t, v) {
    const f = hz(m), g = B.ctx.createGain(), h = B.ctx.createGain();
    B.pluckEnv(g, t, v, 0.38); g.connect(B.mix); B.osc("sine", f, t, t + 0.4, g);
    B.pluckEnv(h, t, v * 0.25, 0.06); h.connect(B.mix); B.osc("sine", f * 4, t, t + 0.08, h);
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the tuba on 1 and 3 (root, then the fifth), walking up into the next phrase at the end of each
    if (s === 0) B.bass(low(ch.pc), t, sx * 6, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, sx * 5, 0.18);
    if (fill && s === 12) B.bass(low(ch.pc) + 9, t, sx * 2, 0.14);
    if (fill && s === 14) B.bass(low(ch.pc) + 11, t, sx * 2, 0.14);
    // the marimba's off-beat chords (a little roll in the middle part, where it has the tune too)
    const tr = triad(ch, 58);
    if (s % 4 === 2) { marimba(B, tr[0], t, 0.03); marimba(B, tr[1], t + 0.006, 0.026); marimba(B, tr[2], t + 0.012, 0.026); }
    // brushes and a shaker; a rim click on the final lap
    if (s === 4 || s === 12) B.drum.snare(t, fill && s === 12 ? 0.07 : 0.05);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 === 2 ? 0.022 : 0.012);
    if (s === 0 || s === 8) B.drum.kick(t, 0.22);
    if (lift && (s === 6 || s === 14)) B.drum.rim(t, 0.03);
    if (crash && s === 0) B.drum.crash(t, 0.07);
    if (s === 0 && b % 8 === 0) { B.glock(low(ch.pc) + 36, t, 0.04); B.glock(low(ch.pc) + 31, t + sx * 3, 0.032); }   // the town clock's chime
    // the tune: the clarinet (the marimba and glockenspiel in the middle part, the clarinet holding the chord's third)
    if (s % 2 === 0) {
      if (mid && s === 0) clarinet(B, triad(ch, 62)[1], t, sx * 14, 0.026);
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.92;
      if (mid) { marimba(B, m, t, 0.07); B.glock(m, t, 0.03); }
      else clarinet(B, m, t, dur, 0.05);
      if (lift) B.glock(m + 12, t, 0.026);
    }
  };
  MUSIC.add("town", SONG);
})();
