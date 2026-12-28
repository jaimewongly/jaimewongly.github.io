/* Toot Toot Rally: "Tiny in My Room", the bedroom's own tune (played by js/music.js's band, added with MUSIC.add so it
 * can live in its own file).
 * A sunny, skipping bedroom song in G major at 116 with a soft lilt (swing 0.6): a felt piano on the tune (the hammers
 * wrapped in felt, so every note is round and warm), its left hand rocking broken chords under it, a music box
 * twinkling an octave up at the top of each phrase, a soft upright bass on 1 and 3, and the bedroom's own little
 * rhythm: a pillow-soft kick, knitting needles click-clacking on 2 and 4 and a shaker on the off-beats. In the middle
 * part the song turns to E minor, a wooden toy flute takes the tune and the piano rolls its chords. Nothing like the
 * Giant Library's harpsichord minuet (D major, straight, the ticking clock). 32 bars (A A' B A, about 66 s at 116),
 * looping. The same final-lap lift as every race tune: the brass sting, then up a key (to A major) and a touch faster
 * (124), the music box doubling the tune all the way. Original tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const A1 = ["B4 - D5 G5 - F#5 E5 D5", "E5 - G5 - E5 C5 - .", "D5 - F#5 A5 - G5 F#5 E5", "D5 - B4 - G4 - . .",
    "G4 B4 E5 - D5 - B4 G4", "A4 C5 E5 - G5 - E5 C5", "B4 - A4 B4 C5 - F#5 A5", "G5 - - - D5 . B4 ."];
  const A2 = ["B4 - D5 G5 - F#5 E5 D5", "E5 - G5 - E5 C5 - .", "D5 - F#5 A5 - G5 F#5 E5", "D5 - B4 - G4 - . .",
    "B4 E5 G5 - B5 - G5 E5", "C5 E5 G5 - C6 - B5 A5", "G5 F#5 E5 D5 C5 - A4 F#4", "G4 - - - . . . ."];
  const B1 = ["E5 - - G5 F#5 - E5 B4", "D5 - - F#5 E5 - D5 B4", "C5 E5 G5 - E5 - C5 E5", "D5 - B4 G4 D5 - . .",
    "A4 C5 E5 - A5 - G5 E5", "G5 - F#5 E5 B4 - E5 G5", "F#5 - E5 D5 C5 - D5 E5", "F#5 - - - A4 B4 C5 D5"];
  const A3 = ["B4 - D5 G5 - F#5 E5 D5", "E5 - G5 - E5 C5 - .", "D5 - F#5 A5 - G5 F#5 E5", "D5 - B4 - G4 - . .",
    "G4 B4 E5 - D5 - B4 G4", "A4 C5 E5 - G5 - E5 C5", "B4 - A4 B4 C5 - F#5 A5", "G5 - - - . . . ."];
  const SONG = {
    bpm: 116, liftBpm: 124, swing: 0.6, race: true, root: 55,
    chords: chords([
      "G", "C", "D", "G", "Em", "C", "Am|D", "G",
      "G", "C", "D", "G", "Em", "C", "D", "G",
      "Em", "Bm", "C", "G", "Am", "Em", "C|D", "D",
      "G", "C", "D", "G", "Em", "C", "Am|D", "G",
    ]),
    lead: tune([].concat(A1, A2, B1, A3)),
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // a felt piano: a round triangle and a sine a hair apart through a soft filter, the felt's quick thump at the start
  function felt(B, m, t, v, dur) {
    const ctx = B.ctx, f = hz(m), dec = Math.min(1.6, 0.45 + dur * 0.8), end = t + dec;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.5;
    lp.frequency.setValueAtTime(Math.min(5200, f * 5), t); lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 1.8), t + 0.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(v * 0.4, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, end);
    lp.connect(g).connect(B.mix);
    B.osc("triangle", f * 0.999, t, end, lp); B.osc("sine", f * 1.002, t, end, lp);
    const h = ctx.createGain(); B.pluckEnv(h, t, v * 0.18, 0.18); h.connect(B.mix); B.osc("sine", f * 2, t, t + 0.2, h);
    const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s.buffer = B.noiseBuf();
    bf.type = "lowpass"; bf.frequency.value = 900; B.pluckEnv(bg, t, v * 0.25, 0.03);
    s.connect(bf).connect(bg).connect(B.mix); s.start(t, (t * 0.41) % 0.8); s.stop(t + 0.05);
  }
  // a music box: a tiny tine, bright and short with a bell partial
  function musicBox(B, m, t, v) {
    const ctx = B.ctx, f = hz(m), g = ctx.createGain(), k = ctx.createGain();
    B.pluckEnv(g, t, v, 0.7); g.connect(B.mix); B.osc("sine", f, t, t + 0.75, g);
    B.pluckEnv(k, t, v * 0.4, 0.12); k.connect(B.mix); B.osc("sine", f * 5.4, t, t + 0.15, k);
  }
  // a wooden toy flute: the house whistle, breathier and a touch lower in the mix
  const flute = (B, m, t, dur, v) => B.whistle(m, t, dur, v);
  // knitting needles: two quick wooden clicks a hair apart
  function clack(B, t, v) { B.drum.clop(t, v, true); B.drum.clop(t + 0.028, v * 0.7, false); }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], c = cs[Math.min(s < 8 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    // the upright bass: root on 1, the fifth on 3, a walk up into the next phrase
    if (s === 0) B.bass(low(ch.pc), t, 0.3, 0.2);
    if (s === 8) B.bass(low(ch.pc) + 7, t, 0.26, 0.18);
    if (fill && s === 12) B.bass(low(ch.pc) + 9, t, 0.12, 0.13);
    if (fill && s === 14) B.bass(low(ch.pc) + 11, t, 0.12, 0.13);
    // the piano's left hand: rocking broken chords on the eighths (low, high, middle, high); rolled chords in the middle
    const tr = triad(ch, 52);
    if (s % 2 === 0) {
      if (mid) { if (s === 0 || s === 8) [tr[0], tr[1], tr[2], tr[0] + 12].forEach((m, n) => felt(B, m, t + n * 0.035, 0.03, sx * 5)); }
      else felt(B, [tr[0], tr[2], tr[1], tr[2]][(s / 2) % 4], t, 0.026, sx * 1.8);
    }
    // the bedroom's rhythm: a pillow-soft kick on 1 (and 3), knitting needles on 2 and 4, a shaker on the off-beats
    if (s === 0 || (s === 8 && !mid)) B.drum.kick(t, 0.22);
    if (s === 4 || s === 12) clack(B, t, 0.05);
    if (s % 4 === 2) B.drum.shaker(t, lift ? 0.03 : 0.02);
    if (fill && (s === 13 || s === 15)) clack(B, t, 0.035);
    if (lift && s % 2) B.drum.tamb(t, 0.018);
    if (crash && s === 0) B.drum.crash(t, 0.07);
    // the music box at the top of each phrase: a little rising arpeggio
    if (b % 4 === 0 && s < 6 && s % 2 === 0) { const up = triad(ch, 76); musicBox(B, up[s / 2], t, 0.04); }
    // the tune: the felt piano (the toy flute in the middle part); the music box doubles it on the final lap
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.9;
      if (mid) { flute(B, m, t, dur, 0.07); if (n.len >= 3) felt(B, m - 12, t, 0.02, dur); }
      else felt(B, m, t, 0.07, dur);
      if (lift) musicBox(B, m + 12, t, 0.032);
    }
  };
  MUSIC.add("room", SONG);
})();
