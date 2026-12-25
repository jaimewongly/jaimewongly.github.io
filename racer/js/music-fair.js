/* Toot Toot Rally: the Fairground's song, "Fairground". It adds itself to js/music.js's song table (MUSIC.add).
 * A bright, bouncy calliope jig in F, in 12/8 (four lilting beats a bar, three notes to a beat) at 120 beats a minute:
 * a steam calliope on the tune (airy pipes with a wobble), a band-organ "oom ... pah" (bass on the beat, a squeezy
 * organ chord on the third note of each beat), fairground bells on the middle part, and light drums with a tambourine.
 * 32 bars (A A' B A', about 64 s), looping. The same final-lap lift as the other tracks: the brass sting, then up a key
 * (to G) and a touch faster (128), with the glockenspiel doubling the tune and a kick on every beat.
 * Kept at the same loudness as the other race tunes (see the render notes in music.js). */
(function () {
  "use strict";
  const M = window.MUSIC; if (!M || !M.add || !M.util) return;
  const K = M.util;
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  // one bar of tune = 12 triplet eighths: a note, "-" to hold the last note, "." for a rest
  const tune12 = (bars) => bars.map((bar) => {
    const out = {}; let last = null;
    bar.trim().split(/\s+/).forEach((tok, e) => {
      if (tok === "-") { if (last) last.len++; return; }
      if (tok === ".") { last = null; return; }
      last = { m: midi(tok), len: 1 }; out[e] = last;
    });
    return out;
  });
  const A1 = ["C5 - A4 C5 - F5 A5 - F5 C5 - A4", "G4 - A4 Bb4 - C5 D5 - C5 A4 - F4", "D5 - Bb4 D5 - F5 Bb5 - F5 D5 - Bb4", "C5 - A4 F4 - A4 C5 - - - . ."];
  const A2 = ["E5 - C5 E5 - G5 C6 - G5 E5 - C5", "D5 - E5 F5 - G5 A5 - G5 F5 - E5", "F5 - A5 C6 - A5 G5 - E5 C5 - E5", "F5 - - - - - F4 - . . . ."];
  const A3 = ["G5 - E5 C5 - E5 G5 - Bb5 G5 - E5", "D5 - Bb4 G4 - Bb4 C5 - E5 G5 - Bb5", "A5 - F5 C5 - F5 G5 - E5 C5 - E5", "F5 - - C5 - A4 F4 - - . . ."];
  const B = ["F5 - - D5 - F5 Bb5 - - F5 - D5", "C5 - - A4 - C5 F5 - - C5 - A4", "E5 - G5 C6 - G5 E5 - G5 C6 - E6", "F6 - - C6 - A5 F5 - - . . .",
    "D6 - C6 Bb5 - A5 Bb5 - A5 G5 - F5", "A5 - G5 F5 - E5 F5 - A5 C6 - A5", "B5 - - G5 - B5 D6 - B5 G5 - D5", "E5 - - G5 - - C6 - - Bb5 - G5"];
  const FAIR = {
    bpm: 120, liftBpm: 128, swing: 0.5, race: true, root: 65,
    chords: K.chords([
      "F", "F", "Bb", "F", "C", "C", "F|C", "F",
      "F", "F", "Bb", "F", "C", "Gm|C", "F|C", "F",
      "Bb", "F", "C", "F", "Bb", "F", "G", "C",
      "F", "F", "Bb", "F", "C", "Gm|C", "F|C", "F",
    ]),
    lead: tune12([].concat(A1, A2, A1, A3, B, A1, A3)),
  };

  // the steam calliope: airy pipes (a sine and its octave, a soft square on top), a wobble, a puff of steam
  function calliope(B, m, t, dur, v) {
    const ctx = B.ctx, f = 440 * Math.pow(2, (m - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + dur + 0.1;
    lp.type = "lowpass"; lp.frequency.value = Math.min(4000, f * 5); lp.Q.value = 0.6;
    B.holdEnv(g, t, v, 0.012, dur, 0.06); lp.connect(g).connect(B.mix);
    const o1 = B.osc("sine", f, t, end, lp);
    const h = ctx.createGain(); h.gain.value = 0.32; h.connect(lp); const o2 = B.osc("sine", f * 2, t, end, h);
    const q = ctx.createGain(); q.gain.value = 0.09; q.connect(lp); const o3 = B.osc("square", f * 1.003, t, end, q);
    const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 6.4; d.gain.value = f * 0.011; lfo.connect(d);
    d.connect(o1.frequency); d.connect(o3.frequency); lfo.start(t); lfo.stop(end);
    const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); s.buffer = B.noiseBuf();
    bf.type = "bandpass"; bf.frequency.value = Math.min(5000, f * 3); bf.Q.value = 1.4; B.pluckEnv(bg, t, v * 0.22, 0.06);
    s.connect(bf).connect(bg).connect(B.mix); s.start(t, (t * 0.29) % 0.8); s.stop(t + 0.08);
  }
  // the band organ's chord: squeezy reeds, short and bouncy
  function organ(B, notes, t, dur, v) {
    const ctx = B.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.8;
    B.holdEnv(g, t, v, 0.008, dur, 0.04); lp.connect(g).connect(B.mix);
    notes.forEach((m) => { const f = 440 * Math.pow(2, (m - 69) / 12); B.osc("square", f * 0.998, t, t + dur + 0.06, lp); B.osc("triangle", f * 1.004, t, t + dur + 0.06, lp); });
  }

  FAIR.play = function (B, bar, s, t, sx, lift, crash) {
    if (s % 4) return;   // everything happens on the beat, in triplets
    const nb = FAIR.chords.length, b = bar % nb, beat = s / 4, cs = FAIR.chords[b], c = cs[Math.min(beat < 2 ? 0 : 1, cs.length - 1)];
    const k = lift ? 2 : 0, ch = { pc: (c.pc + k) % 12, minor: c.minor }, tr = sx * 4 / 3;
    const bridge = b >= 16 && b < 24, fill = b % 8 === 7;
    // oom ... pah: the bass on the beat (root, then the fifth), the organ chord on the third triplet
    B.bass(K.low(ch.pc) + (beat % 2 ? 7 : 0), t, tr * 1.8, 0.2);
    organ(B, K.triad(ch, 58), t + tr * 2, tr * 0.8, bridge ? 0.022 : 0.028);
    if (beat % 2) organ(B, K.triad(ch, 58), t + tr, tr * 0.6, 0.014);
    // drums: kick on 1 and 3 (every beat on the final lap), a light snare on 2 and 4, the tambourine on the lilt
    if (beat % 2 === 0 || lift) B.drum.kick(t, 0.32);
    if (beat % 2 === 1) B.drum.snare(t, fill && beat === 3 ? 0.14 : 0.1);
    if (fill && beat === 3) { B.drum.snare(t + tr, 0.09); B.drum.snare(t + tr * 2, 0.12); }
    B.drum.tamb(t + tr * 2, lift ? 0.04 : 0.03); B.drum.hat(t + tr, 0.02);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    // the tune: three triplets on this beat
    for (let j = 0; j < 3; j++) {
      const n = FAIR.lead[b][beat * 3 + j]; if (!n) continue;
      const m = n.m + k, tt = t + j * tr, dur = n.len * tr * 0.88;
      calliope(B, m, tt, dur, 0.06);
      if (bridge) B.glock(m + 12, tt, 0.028);
      if (lift) B.glock(m + 12, tt, 0.03);
    }
  };
  M.add("fair", FAIR);
})();
