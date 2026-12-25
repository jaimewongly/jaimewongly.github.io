/* Toot Toot Rally: "Under the Sea Tunnel", the glass tunnel's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A dreamy, bubbly island tune in D at 108 with a gentle lilt: a soft steel drum on the tune, the vibraphone shimmering
 * on its long notes (a slow tremolo, like light through water), a marimba rippling the chord, a round plucked bass, a
 * little bubble "bloop" now and then, a shaker and a soft kick. In the middle part the vibraphone takes the tune and
 * the marimba ripples in quick sixteenths. 32 bars (A A' B A, about 71 s), looping. Same loudness as the other race
 * tunes and the same final-lap lift: the brass sting, then up a key (to E) and a touch faster (116), the glockenspiel
 * doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["F#5 - A5 - B5 A5 F#5 -", "E5 - - - D5 E5 F#5 -", "G5 - B5 - D6 - B5 A5", "A5 - - - . . E5 F#5",
    "F#5 - A5 - D6 - C#6 B5", "A5 - F#5 - E5 - D5 E5", "F#5 - E5 D5 B4 - D5 E5", "D5 - - - . . . ."];
  const A2 = ["F#5 - A5 - B5 A5 F#5 -", "E5 - - - D5 E5 F#5 -", "G5 - B5 - D6 - E6 F#6", "E6 - - - C#6 - A5 -",
    "B5 - D6 - F#6 - E6 D6", "C#6 - A5 - E5 - A5 C#6", "D6 - B5 A5 G5 - E5 C#5", "D5 - - - . . . ."];
  const B1 = ["B5 - - A5 G5 - E5 G5", "A5 - - - C#6 - A5 -", "F#5 - A5 - C#6 - E6 -", "D6 - - - B5 - . .",
    "G5 - B5 - E6 - D6 B5", "A5 - - F#5 E5 - C#5 E5", "F#5 - A5 - G5 - E5 C#5", "E5 - - - A5 G5 F#5 E5"];
  const SONG = {
    bpm: 108, liftBpm: 116, swing: 0.56, race: true, root: 62,
    chords: chords([
      "D", "Bm", "G", "A", "D", "F#m|Bm", "G|A", "D",
      "D", "Bm", "G", "A", "Bm", "A", "G|A", "D",
      "Em", "A", "F#m", "Bm", "Em", "A", "D|Bm", "A",
      "D", "Bm", "G", "A", "D", "F#m|Bm", "G|A", "D",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the steel drum: a bright round strike, its partials a little stretched, a short ring
  function steel(B, m, t, v) {
    const f = hz(m), c = B.ctx;
    [[1, 1, 0.6], [2, 0.42, 0.4], [3.01, 0.2, 0.22], [4.2, 0.08, 0.08]].forEach(([p, a, d]) => { const g = c.createGain(); B.pluckEnv(g, t, v * a, d); g.connect(B.mix); B.osc("sine", f * p, t, t + d + 0.02, g); });
  }
  // the vibraphone: a soft bar with a long ring and a slow tremolo
  function vibes(B, m, t, v, dur) {
    const f = hz(m), c = B.ctx, g = c.createGain(), trem = c.createGain(), depth = c.createGain(), h = c.createGain();
    const d = Math.max(0.9, dur * 1.3);
    B.pluckEnv(g, t, v, d); trem.gain.value = 0.75; depth.gain.value = 0.25;
    g.connect(trem).connect(B.mix); B.osc("sine", f, t, t + d, g);
    B.osc("sine", 5.2, t, t + d, depth); depth.connect(trem.gain);
    B.pluckEnv(h, t, v * 0.2, 0.25); h.connect(B.mix); B.osc("sine", f * 4, t, t + 0.3, h);
  }
  // the marimba: a warm wooden knock, quick to fade
  function marimba(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), k = c.createGain();
    B.pluckEnv(g, t, v, 0.42); g.connect(B.mix); B.osc("sine", f, t, t + 0.45, g);
    B.pluckEnv(k, t, v * 0.45, 0.05); k.connect(B.mix); B.osc("sine", f * 4, t, t + 0.07, k);
  }
  // a bubble: a little sine swooping up
  function bloop(B, t, v, f0) {
    const c = B.ctx, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.6, t + 0.09);
    B.pluckEnv(g, t, v, 0.12); o.connect(g); g.connect(B.mix); o.start(t); o.stop(t + 0.16);
  }
  const ROLL = [0, 1, 2, 3, 2, 1, 2, 1];
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 57), notes = [tr[0], tr[1], tr[2], tr[0] + 12];
    // the marimba rippling the chord on the eighths (in quick sixteenths in the middle part)
    if (mid) marimba(B, notes[[0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3][s]], t, 0.03);
    else if (s % 2 === 0) marimba(B, notes[ROLL[s / 2]], t, 0.04);
    // a soft warm chord at the start of each bar (and on a chord change)
    if (s === 0 || (s === 8 && cs.length > 1)) B.accordion(tr.map((m) => m - 12), t, sx * (cs.length > 1 ? 8 : 16) * 0.9, 0.006, 800);
    // a round plucked bass: root, then the fifth, a little step up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.3, 0.2);
    if (s === 6) B.bass(low(ch.pc) + 7, t, 0.12, 0.12);
    if (s === 8) B.bass(low(ch.pc) + 12, t, 0.22, 0.16);
    if (s === 14 && fill) B.bass(low(ch.pc) + 11, t, 0.12, 0.13);
    // a soft kick, a shaker, a rim click on the off-beat, a bubble every other bar
    if (s === 0 || s === 10 || (lift && s === 8)) B.drum.kick(t, s === 0 ? 0.22 : 0.14);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.01 : 0.016);
    if (s === 4 || s === 12) B.drum.rim(t, 0.022);
    if (bar % 2 === 1 && s === 13) bloop(B, t, 0.035, 420 + (bar % 4) * 60);
    if (bar % 4 === 3 && s === 15) bloop(B, t, 0.03, 620);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.02 + (s - 12) * 0.006);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the steel drum (the vibraphone in the middle part), the vibraphone shimmering on long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k;
      if (mid) { vibes(B, m, t, 0.075, n.len * sx * 2); marimba(B, m - 12, t, 0.025); }
      else { steel(B, m, t, 0.07); if (n.len >= 3) vibes(B, m, t, 0.035, n.len * sx * 2); }
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("sea", SONG);
})();
