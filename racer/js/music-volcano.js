/* Toot Toot Rally: "Aloha Volcano Island", the island's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * A sunny island shuffle in G at 112 with a lazy swing: a steel guitar sings the tune (a warm tone that slides up into
 * each note with a slow wavy vibrato on the long ones), the ukulele strums the chords on the off-beats (down-up), a round
 * plucked bass walks root and fifth, and a soft island beat (a shaker on the eighths, a rim click on 2 and 4, a low
 * log-drum thump). The classic island turnaround (G, E, A, D: each a seventh, "the vamp") ends every phrase. In the
 * middle part the ukulele takes the tune and the steel guitar holds long sighing notes over it. 32 bars (A A' B A,
 * about 69 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting, then up a
 * key (to A) and a touch faster (120), the glockenspiel doubling the tune all the way. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["D5 - B4 D5 G5 - - E5", "D5 - B4 G4 A4 - - -", "C5 - E5 G5 E5 - C5 E5", "D5 - - - B4 - . .",
    "D5 - B4 D5 G5 - A5 G5", "E5 - - G5 E5 D5 B4 D5", "E5 - D5 C5 A4 - F#4 A4", "G4 - - - . . . ."];
  const A2 = ["D5 - B4 D5 G5 - - E5", "D5 - B4 G4 A4 - - -", "C5 - E5 G5 A5 - G5 E5", "D5 - - - B4 - D5 -",
    "G5 - A5 B5 - A5 G5 E5", "D5 - E5 G5 - E5 D5 B4", "A4 - C5 E5 D5 - C5 A4", "G4 - - - . . . ."];
  const B1 = ["E5 - G5 - B5 - A5 G5", "E5 - - - D5 - B4 -", "C5 - E5 G5 C6 - B5 A5", "G5 - - - D5 - . .",
    "E5 - G5 - B5 - D6 B5", "A5 - G5 E5 D5 - B4 D5", "E5 - G5 E5 F#5 - A5 F#5", "D5 - - - - - . ."];
  const SONG = {
    bpm: 112, liftBpm: 120, swing: 0.6, race: true, root: 67,
    chords: chords([
      "G", "G", "C", "G", "G", "E", "A|D", "G",
      "G", "G", "C", "G", "E", "A", "D", "G",
      "C", "C", "C", "G", "Em", "Em", "A", "D",
      "G", "G", "C", "G", "G", "E", "A|D", "G",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the steel guitar: a warm tone (a sine and a soft triangle through a gentle low-pass) that slides up into the note
  // from a little below, and a slow vibrato that grows on the long notes
  function steel(B, m, t, dur, v) {
    const c = B.ctx, f = hz(m), g = c.createGain(), lp = c.createBiquadFilter(), end = t + dur + 0.3;
    lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = 0.9; lp.connect(B.mix);
    B.holdEnv(g, t, v, 0.03, dur, 0.28); g.connect(lp);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2; lfo.connect(lg);
    lg.gain.setValueAtTime(0.0001, t); lg.gain.linearRampToValueAtTime(f * (dur > 0.4 ? 0.012 : 0.004), t + Math.min(0.5, dur));
    lfo.start(t); lfo.stop(end + 0.05);
    for (const [type, mul, vol] of [["sine", 1, 1], ["triangle", 1.002, 0.45], ["sine", 2, 0.12]]) {
      const k = c.createGain(); k.gain.value = vol; k.connect(g);
      const o = B.osc(type, f * mul * 0.944, t, end, k); o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.07);   // the slide up
      lg.connect(o.frequency);
    }
  }
  // the extra seventh on the vamp chords (E7, A7, D7)
  const SEVENTH = { 4: 1, 9: 1, 2: 1 };
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 60), sev = !c.minor && SEVENTH[c.pc] ? [tr[0] + 10] : [];
    // the ukulele: off-beat strums, down then up (the tune in the middle part)
    if (!mid) { if (s === 4 || s === 12) B.uke(tr.concat(sev), t, 0.034, false); if (s === 6 || s === 14) B.uke(tr.concat(sev), t, 0.022, true); }
    else if (s % 4 === 0) B.uke(tr.concat(sev), t, 0.022, s % 8 === 4);
    // a round plucked bass: root on 1, the fifth on 3, a walk up into the next bar
    if (s === 0) B.bass(low(ch.pc), t, 0.34, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.3, 0.17);
    if (s === 14 && fill) B.bass(low(ch.pc) + 11, t, 0.12, 0.13);
    else if (s === 14) B.bass(low(ch.pc) + 4, t, 0.12, 0.1);
    // the island beat: a shaker on the eighths, a rim click on 2 and 4, a low log-drum thump
    if (s % 2 === 0) B.drum.shaker(t, s % 4 ? 0.012 : 0.02);
    if (s === 4 || s === 12) B.drum.rim(t, 0.035);
    if (s === 0 || s === 10 || (lift && s === 8)) B.drum.kick(t, s === 0 ? 0.24 : 0.14);
    if (s === 6 || s === 14) B.drum.clop(t, 0.03, s === 6);
    if (fill && s >= 12 && s % 2 === 0) B.drum.tamb(t, 0.03 + (s - 12) * 0.008);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: the steel guitar (the ukulele picks it in the middle part, the steel holding long notes over it)
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2];
      if (mid && s === 0) steel(B, tr[2] + 12, t, sx * 14, 0.04);
      if (!n) return;
      const m = n.m + k, dur = sx * 2 * n.len * 0.95;
      if (mid) B.uke([m, m + 12], t, 0.05, false);
      else steel(B, m, t, dur, 0.07);
      if (lift) B.glock(m + 12, t, 0.03);
    }
  };
  MUSIC.add("volcano", SONG);
})();
