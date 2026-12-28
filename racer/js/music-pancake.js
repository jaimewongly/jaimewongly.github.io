/* Toot Toot Rally: "Pancake Peaks", the breakfast land's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * A sunny Saturday-morning tune in F at 144 with a little skip (swing 0.58): a tin whistle on the tune, a ukulele
 * strumming the chords on the off-beats (like a spoon on a breakfast bowl), a bouncy bass, a soft kick, the shaker
 * and a woodblock "tick-tock" like a kitchen timer. At the end of every phrase the toaster pops: a little rising
 * glockenspiel "ding!". In the middle part (B flat, then D minor) the marimba takes the tune while the whistle plays
 * long notes over it, as if everyone sat down to eat. 32 bars (A A' B A, about 53 s), looping. Same loudness as the other
 * race tunes and the same final-lap lift: the brass sting, then up a key (to G) and faster (152), the glockenspiel
 * doubling the tune. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["C5 F5 A5 - G5 F5 E5 F5", "G5 - C5 - E5 G5 C6 -", "A5 G5 F5 A5 D6 - C6 A5", "G5 - - - . . C5 D5",
    "F5 - A5 C6 - A5 G5 F5", "E5 G5 C6 - Bb5 A5 G5 E5", "F5 A5 G5 E5 C5 - E5 G5", "F5 - - - . . . ."];
  const A2 = ["C5 F5 A5 - G5 F5 E5 F5", "G5 - C5 - E5 G5 C6 -", "D6 C6 A5 F5 D6 - C6 A5", "Bb5 - G5 - E5 - C5 -",
    "A5 - C6 F6 - E6 D6 C6", "Bb5 - D6 G5 - A5 Bb5 G5", "A5 C6 Bb5 G5 E5 - G5 E5", "F5 - - - F5 . . ."];
  const B1 = ["D5 - F5 Bb5 - A5 G5 F5", "F5 - A5 C6 - Bb5 A5 F5", "G5 - Bb5 D6 - C6 Bb5 A5", "A5 - - - E5 - C#5 -",
    "D5 F5 A5 D6 - C6 Bb5 A5", "Bb5 - G5 E5 C5 - E5 G5", "A5 - F5 D5 Bb4 - D5 F5", "E5 - - - G5 - C6 -"];
  const A3 = ["C5 F5 A5 - G5 F5 E5 F5", "G5 - C5 - E5 G5 C6 -", "A5 G5 F5 A5 D6 - C6 A5", "G5 - - - . . C5 D5",
    "F5 - A5 C6 - A5 G5 F5", "E5 G5 C6 - Bb5 A5 G5 E5", "F5 A5 G5 E5 C5 - E5 G5", "F5 - C6 - F6 - . ."];
  const SONG = {
    bpm: 144, liftBpm: 152, swing: 0.58, race: true, root: 65,
    chords: chords([
      "F", "C", "F|Dm", "C", "F", "C|Bb", "F|C", "F",
      "F", "C", "Dm", "Gm|C", "F", "Bb|Gm", "F|C", "F",
      "Bb", "F", "Gm", "A", "Dm", "C", "Bb|Gm", "C",
      "F", "C", "F|Dm", "C", "F", "C|Bb", "F|C", "F",
    ]),
    lead: tune([].concat(A1, A2, B1, A3)),
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // a marimba: a round wooden bar, a sine with a quick knock and a soft fourth partial
  function marimba(B, m, t, v, dur) {
    const ctx = B.ctx, f = hz(m), dec = Math.min(0.55, 0.22 + dur * 0.35);
    const g = ctx.createGain(); B.pluckEnv(g, t, v, dec); g.connect(B.mix); B.osc("sine", f, t, t + dec, g);
    const h = ctx.createGain(); B.pluckEnv(h, t, v * 0.22, 0.06); h.connect(B.mix); B.osc("sine", f * 4, t, t + 0.08, h);
    const k = ctx.createGain(); B.pluckEnv(k, t, v * 0.3, 0.025); k.connect(B.mix); B.osc("triangle", f * 2, t, t + 0.04, k);
  }
  // the toaster's "ding!": two quick glockenspiel notes, up a fifth
  function ding(B, m, t, v) { B.glock(m, t, v); B.glock(m + 7, t + 0.09, v * 0.85); }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the bouncy bass: the root on 1, the fifth on 3, a walk up into the next phrase
    if (s === 0) B.bass(low(ch.pc), t, 0.24, 0.21);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.2, 0.18);
    if (s === 6 && !mid) B.bass(low(ch.pc) + 12, t, 0.08, 0.1);
    if (s === 12 && fill) B.bass(low(ch.pc) + 4, t, 0.12, 0.14);
    // the ukulele on the off-beats (in the middle part the marimba rolls the chord on the beat instead)
    const tr = triad(ch, 60);
    if (!mid && (s === 4 || s === 12)) B.uke(tr, t, 0.022, s === 12);
    if (!mid && s === 14) B.uke(tr, t, 0.012, true);
    if (mid && s % 8 === 0) [tr[0], tr[1], tr[2], tr[0] + 12].forEach((m, n) => marimba(B, m - 12, t + n * 0.03, 0.02, sx * 2));
    // the kitchen: a soft kick, the snare on 2 and 4, the shaker, the woodblock tick-tock
    if (s === 0 || s === 8 || (lift && s === 10)) B.drum.kick(t, 0.24);
    if (s === 4 || s === 12) B.drum.snare(t, lift ? 0.07 : 0.055);
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.013 : 0.019);
    if (s === 2 || s === 10) B.drum.clop(t, 0.04, true); else if (s === 6 || s === 14) B.drum.clop(t, 0.03, false);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (fill && s === 12) ding(B, 84 + k, t, 0.035);   // the toaster pops
    // the tune: the tin whistle (the marimba in the middle part, the whistle holding long notes over it)
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { marimba(B, m, t, 0.085, dur); if (n.len >= 4) B.whistle(m + 12, t, dur, 0.022); }
      else B.whistle(m, t, dur, 0.052);
      if (lift) B.glock(m + 12, t, 0.026);
    }
  };
  MUSIC.add("pancake", SONG);
})();
