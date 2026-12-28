/* Toot Toot Rally: "Splash Slide Park", the water park's own tune (played by js/music.js's band, added with
 * MUSIC.add so it can live in its own file).
 * A sunny surf-pop romp in A at 152, nearly straight eighths: a twangy surf guitar on the tune (a bright pluck with a
 * springy echo just behind it), a ukulele chopping the off-beats, a combo-organ chord stab on every bar, a bouncy
 * walking bass, the glockenspiel sparkling on the long notes, a splashy "bloop" at the end of each phrase, and a
 * driving beat (kick, claps on 2 and 4, shaker, tambourine). In the middle part the whistle takes the tune over the
 * guitar's quick strums. 32 bars (A A' B A, about 50 s), looping. Same loudness as the other race tunes and the same
 * final-lap lift: the brass sting, then up a key (to B) and a touch faster (160), the glockenspiel doubling the tune. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { tune, chords, triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = ["E5 - A5 - C#6 - B5 A5", "B5 - - - G#5 - E5 -", "F#5 - A5 - D6 - C#6 B5", "A5 - - - E5 F#5 G#5 -",
    "A5 - C#6 - E6 - D6 C#6", "B5 - A5 - F#5 - A5 -", "B5 - G#5 - E5 - F#5 G#5", "A5 - - - . . E5 -"];
  const A2 = ["E5 - A5 - C#6 - B5 A5", "B5 - - - G#5 - E5 -", "F#5 - A5 - D6 - E6 F#6", "E6 - - - C#6 - A5 -",
    "D6 - F#6 - E6 D6 C#6 B5", "C#6 - E6 - A5 - C#6 -", "B5 - D6 C#6 B5 - G#5 B5", "A5 - - - - - . ."];
  const B1 = ["F#5 - - A5 - - D6 -", "C#6 - - - A5 - E5 -", "D6 - - F#6 - - E6 D6", "C#6 - - - . . E5 G#5",
    "F#5 - - A5 - - D6 -", "E6 - - - C#6 - A5 -", "B5 - - D6 - - C#6 B5", "B5 - - - G#5 A5 B5 -"];
  const SONG = {
    bpm: 152, liftBpm: 160, swing: 0.54, race: true, root: 69,
    chords: chords([
      "A", "E", "D", "A", "A", "Bm|D", "E", "A",
      "A", "E", "D", "A", "D", "A", "Bm|E", "A",
      "D", "A", "D", "A", "D", "A", "Bm", "E",
      "A", "E", "D", "A", "A", "Bm|D", "E", "A",
    ]),
    lead: tune([].concat(A1, A2, B1, A1)),
  };
  // the surf guitar: a bright twangy pluck (a saw through a closing filter, the pitch dipping a hair as it's picked),
  // with a springy echo a little behind it, quieter
  function surf(B, m, t, v, dur) {
    const f = hz(m), c = B.ctx;
    for (const [dt, a] of [[0, 1], [0.17, 0.32], [0.34, 0.12]]) {
      const st = t + dt, g = c.createGain(), lp = c.createBiquadFilter(), d = Math.min(0.9, Math.max(0.26, dur * 1.1));
      lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.setValueAtTime(Math.min(5200, f * 7), st); lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 1.6), st + d);
      B.pluckEnv(g, st, v * a, d); lp.connect(g).connect(B.mix);
      const o = B.osc("sawtooth", f * 1.012, st, st + d + 0.02, lp); o.frequency.exponentialRampToValueAtTime(f, st + 0.03);
      if (dur > 0.3 && a === 1) { const lfo = c.createOscillator(), dp = c.createGain(); lfo.frequency.value = 6.2; dp.gain.setValueAtTime(0, st); dp.gain.linearRampToValueAtTime(f * 0.011, st + 0.22); lfo.connect(dp); dp.connect(o.frequency); lfo.start(st); lfo.stop(st + d); }
    }
  }
  // a splash: a little sine swooping up, then a second higher one (a drop hitting the water)
  function bloop(B, t, v, f0) {
    for (const [dt, k] of [[0, 1], [0.07, 1.5]]) {
      const c = B.ctx, g = c.createGain(), o = c.createOscillator(), st = t + dt;
      o.type = "sine"; o.frequency.setValueAtTime(f0 * k, st); o.frequency.exponentialRampToValueAtTime(f0 * k * 2.4, st + 0.08);
      B.pluckEnv(g, st, v * (dt ? 0.7 : 1), 0.11); o.connect(g); g.connect(B.mix); o.start(st); o.stop(st + 0.15);
    }
  }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const nb = SONG.chords.length, b = bar % nb, cs = SONG.chords[b], half = s < 8 ? 0 : 1, c = cs[Math.min(half, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor };
    const mid = b >= 16 && b < 24, fill = b % 8 === 7;
    const tr = triad(ch, 57);
    // the combo organ: a short bright stab on the one and the "and" of two (and on a chord change)
    if (s === 0 || s === 6 || (s === 8 && cs.length > 1)) B.accordion(tr, t, sx * (s === 6 ? 1.6 : 3), mid ? 0.008 : 0.011, 2600);
    // the ukulele chops the off-beats (the guitar's quick strums in the middle part)
    if (s % 4 === 2) B.uke(tr.map((m) => m + 12), t, mid ? 0.018 : 0.022, s % 8 === 6);
    if (mid && s % 2 === 1 && s !== 15) B.uke(tr.map((m) => m + 12), t, 0.012, true);
    // a bouncy walking bass: root, fifth, octave, a step to the next
    const r = low(ch.pc);
    if (s === 0) B.bass(r, t, 0.22, 0.2);
    if (s === 4) B.bass(r + 7, t, 0.14, 0.15);
    if (s === 8) B.bass(r + 12, t, 0.16, 0.15);
    if (s === 12) B.bass(r + (fill ? 10 : 7), t, 0.14, 0.14);
    if (s === 14 && !fill) B.bass(r + 9, t, 0.1, 0.11);
    // the beat
    if (s === 0 || s === 8 || (s === 10 && !mid) || (lift && s === 6)) B.drum.kick(t, 0.32);
    if (s === 4 || s === 12) B.drum.clap(t, fill && s === 12 ? 0.15 : 0.11);
    if (fill && s >= 13) B.drum.snare(t, 0.05 + (s - 13) * 0.02);
    if (s % 2 === 0) B.drum.shaker(t, 0.022);
    if (s === 6 || s === 14) B.drum.tamb(t, lift ? 0.042 : 0.032);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (fill && s === 10) bloop(B, t, 0.05, 520);
    // the tune: the surf guitar (the whistle in the middle part), the glockenspiel on its long notes
    if (s % 2 === 0) {
      const n = SONG.lead[b][s / 2]; if (!n) return;
      const m = n.m + k, dur = n.len * sx * 2 * 0.92;
      if (mid) { B.whistle(m, t, dur, 0.085); surf(B, m - 12, t, 0.03, dur); }
      else surf(B, m - 12, t, 0.07, dur);
      if (lift || n.len >= 3) B.glock(m + 12, t, lift ? 0.03 : 0.024);
    }
  };
  MUSIC.add("splash", SONG);
})();
