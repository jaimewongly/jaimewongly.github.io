/* Toot Toot Rally: "Starry Moon Run", the space race's own tune (played by js/music.js's band, added with MUSIC.add so
 * it can live in its own file).
 * A twinkly space WALTZ in F, in three: a celesta on the tune (a bright little bell with a soft sparkle), a warm synth
 * pad breathing under each bar, a round bass on the one and soft "pah pah" chord plucks on two and three, a music-box
 * arpeggio rippling up in the middle part, a high star twinkle now and then, a soft kick and a shaker. 64 waltz bars
 * (A A' B A, about 69 s), looping. Same loudness as the other race tunes and the same final-lap lift: the brass sting,
 * then up a key (to G) and a touch faster, the glockenspiel doubling the tune all the way.
 * The scheduler counts in bars of 16 sixteenths; a waltz bar is three beats (12 sixteenths), so the tune counts its own
 * beats from the step number: 64 waltz bars = 48 of the scheduler's bars. */
(function () {
  "use strict";
  if (!window.MUSIC || !MUSIC.add || !MUSIC.util) return;
  const { triad, low } = MUSIC.util;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const chord = (n) => { const m = /^([A-G][#b]?)(m?)$/.exec(n); return { pc: ((midi(m[1] + "4") - 60) % 12 + 12) % 12, minor: !!m[2] }; };
  // the tune, a bar of three beats each: a note, "-" to hold it, "." for a rest
  const A1 = ["C5 F5 A5", "C6 - A5", "E5 A5 C6", "E6 - C6", "D6 - Bb5", "F5 - D5", "E5 G5 C6", "Bb5 - G5",
    "A5 F5 D5", "A5 - F5", "G5 Bb5 D6", "C6 - Bb5", "A5 - C6", "F5 - D5", "G5 - E5", "F5 - -"];
  const A2 = ["C5 F5 A5", "C6 - F6", "E6 C6 A5", "C#6 - E6", "D6 - F6", "A5 - D6", "Bb5 D6 F6", "D6 - Bb5",
    "G5 Bb5 D6", "E6 - C6", "A5 C6 E6", "D6 - A5", "Bb5 - G5", "E5 G5 Bb5", "A5 - G5", "F5 - -"];
  const B1 = ["D6 - -", "F6 - D6", "C6 - -", "A5 - F5", "Bb5 - D6", "G5 - Bb5", "C6 - E6", "G6 - E6",
    "F6 - D6", "A5 - F5", "E6 - C6", "A5 - E5", "F5 G5 A5", "Bb5 C6 D6", "C6 - Bb5", "G5 E5 C5"];
  const CA1 = ["F", "F", "Am", "Am", "Bb", "Bb", "C", "C", "Dm", "Dm", "Gm", "C", "F", "Dm", "C", "F"];
  const CA2 = ["F", "F", "Am", "A", "Dm", "Dm", "Bb", "Bb", "Gm", "C", "Am", "Dm", "Bb", "C", "C", "F"];
  const CB1 = ["Bb", "Bb", "F", "F", "Gm", "Gm", "C", "C", "Dm", "Dm", "Am", "Am", "Bb", "Gm", "C", "C"];
  const BARS = [].concat(A1, A2, B1, A1).map((b) => {
    const cells = b.trim().split(/\s+/), out = [];
    cells.forEach((c, i) => { if (c === "-" || c === ".") { out.push(null); return; } let len = 1; while (cells[i + len] === "-") len++; out.push({ m: midi(c), len }); });
    return out;
  });
  const CH = [].concat(CA1, CA2, CB1, CA1).map(chord);
  const NW = BARS.length;   // 64 waltz bars
  const SONG = {
    bpm: 168, liftBpm: 178, swing: 0.5, race: true, root: 65,
    chords: new Array(NW * 3 / 4).fill([chord("F")]),   // (its length sets the loop: 48 of the scheduler's bars)
  };
  // the celesta: a bright little bell, its partials a touch stretched, a quick sparkle on top
  function celesta(B, m, t, v, dur) {
    const f = hz(m), c = B.ctx, d = Math.max(0.7, Math.min(1.6, dur * 1.4));
    [[1, 1, d], [2, 0.28, d * 0.6], [4.02, 0.1, 0.22], [6.1, 0.04, 0.12]].forEach(([p, a, dd]) => { const g = c.createGain(); B.pluckEnv(g, t, v * a, dd); g.connect(B.mix); B.osc("sine", f * p, t, t + dd + 0.02, g); });
  }
  // the pad: two soft triangles a hair apart, warm through a low-pass, breathing in and out over the bar
  function pad(B, notes, t, dur, v) {
    const c = B.ctx, lp = c.createBiquadFilter(), g = c.createGain();
    lp.type = "lowpass"; lp.frequency.value = 1100; B.holdEnv(g, t, v, Math.min(0.25, dur * 0.3), dur, 0.25); lp.connect(g).connect(B.mix);
    for (const m of notes) { B.osc("triangle", hz(m) * 0.997, t, t + dur + 0.3, lp); B.osc("triangle", hz(m) * 1.004, t, t + dur + 0.3, lp); }
  }
  // the music box: a tiny, high plucked tine
  function tine(B, m, t, v) {
    const f = hz(m), c = B.ctx, g = c.createGain(), k = c.createGain();
    B.pluckEnv(g, t, v, 0.5); g.connect(B.mix); B.osc("sine", f, t, t + 0.55, g);
    B.pluckEnv(k, t, v * 0.25, 0.08); k.connect(B.mix); B.osc("sine", f * 3, t, t + 0.1, k);
  }
  // a star twinkle: two quick high bells, a shimmer between them
  function twinkle(B, t, m, v) { tine(B, m, t, v); tine(B, m + 7, t + 0.09, v * 0.8); tine(B, m + 12, t + 0.18, v * 0.6); }
  SONG.play = function (B, bar, s, t, sx, lift, crash) {
    const gs = bar * 16 + s; if (gs % 2) return;
    const beat = gs >> 2, sub = gs % 4, wbar = Math.floor(beat / 3) % NW, wb = beat % 3, beatLen = sx * 4;
    const k = lift ? 2 : 0, c0 = CH[wbar], ch = { pc: (c0.pc + k) % 12, minor: c0.minor };
    const mid = wbar >= 32 && wbar < 48, phrase = wbar % 4 === 3;
    const tr = triad(ch, 57);
    if (crash && s === 0) B.drum.crash(t, 0.08);
    if (sub === 0) {
      if (wb === 0) {   // the one: the bass, the pad, a soft kick
        B.bass(low(ch.pc), t, beatLen * 1.6, 0.26);
        pad(B, tr.map((m) => m - 12), t, beatLen * 2.8, 0.012);
        B.drum.kick(t, 0.17);
      } else {   // two and three: the soft chord plucks
        tr.forEach((m, i) => tine(B, m, t + i * 0.006, wb === 1 ? 0.022 : 0.018));
        B.drum.shaker(t, 0.012);
        if (wb === 2 && phrase) B.bass(low(ch.pc) + 7, t, beatLen * 0.8, 0.12);
      }
    } else B.drum.shaker(t, 0.006);
    // the music-box arpeggio in the middle part, rippling up the chord on the eighths
    if (mid) { const arp = [tr[0] + 12, tr[1] + 12, tr[2] + 12, tr[0] + 24, tr[2] + 12, tr[1] + 12]; tine(B, arp[wb * 2 + (sub ? 1 : 0)], t, 0.02); }
    // a star twinkle at the end of every eighth bar
    if (wbar % 8 === 7 && wb === 2 && sub === 2) twinkle(B, t, 84 + k, 0.022);
    if (lift && wb === 1 && sub === 0) B.drum.rim(t, 0.018);
    // the tune
    if (sub === 0) {
      const n = BARS[wbar][wb]; if (!n) return;
      const m = n.m + k;
      celesta(B, m, t, mid ? 0.06 : 0.07, n.len * beatLen);
      if (n.len >= 2) celesta(B, m - 12, t, 0.025, n.len * beatLen);
      if (lift) B.glock(m + 12, t, 0.028);
    }
  };
  MUSIC.add("moon", SONG);
})();
