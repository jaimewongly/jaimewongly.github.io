/* Win sounds: Jaime's picks in the Sound Lab (sound-lab/js/wins/double-bubble.js), copied as they are
 * with the helpers they use: "Rainbow Bubbles" for the fish theme, "Birthday Party" for the cupcakes.
 * They play through WinFX (js/winfx.js) into the game's own output, so mute and volume apply.
 *   WinSound.play(ctx, dest, gain, theme) -> handle (.stop()) */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // a bubble rising: a quick little upward "bloop"
  const bubble = (v, at, f, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.006, wet: 0.35 });
  const bubbles = (v, at, n, span, lo, hi, vol) => { for (let i = 0; i < n; i++) bubble(v, at + span * (i / n) + rnd(i) * 0.03, lo + (hi - lo) * (i / n) + rnd(i + 50) * 150, vol * (0.6 + rnd(i + 9) * 0.4)); };
  // a party blower: a kazoo-ish "pweee" that rises
  const blower = (v, at, f, to, dur, vol) => { for (const d of [1, 1.006]) v.tone({ at, f: f * d, to: to * d, glide: dur * 0.7, dur, vol, type: "sawtooth", attack: 0.05, lp: 2000, hp: 450, vib: [7, f * 0.015], wet: 0.2 }); };
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4200 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4200 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4200 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }

  // the fish theme: "Rainbow Bubbles"
  const fish = (v) => {
    bubbles(v, 0, 28, 1.0, 380, 1400, 0.045);
    [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.bell({ at: 0.3 + i * 0.04, f, vol: 0.045, parts: INST.harp, wet: 0.45 }));
    v.tone({ at: 0.95, f: 260, to: 150, glide: 0.12, dur: 0.2, vol: 0.08, attack: 0.005, wet: 0.3 });   // one big "bloop"
    [N.C4, N.G4, N.E5].forEach((f) => v.tone({ at: 1.0, f, dur: 2.0, vol: 0.035, attack: 0.25, vib: [4, f * 0.004], wet: 0.6 }));
    [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.0 + i * 0.05, f, vol: 0.045, parts: INST.chime, wet: 0.5 }));
    rbell(v, 1.0, N.C5, 0.035, 0.9);
    [N.E7, N.G7, N.D7, N.C8].forEach((f, i) => v.bell({ at: 1.35 + i * 0.11, f, vol: 0.018, parts: INST.chime, len: 0.6, wet: 0.6 }));
  };

  // the cupcake theme: "Birthday Party"
  const cupcake = (v) => {
    v.noise({ filter: "lowpass", f: 1400, dur: 0.38, vol: 0.06, attack: 0.12 });   // blowing out the candles
    v.noise({ at: 0.45, f: 1400, q: 0.7, dur: 0.05, vol: 0.12, attack: 0.001 });    // the popper: pop!
    v.noise({ at: 0.45, filter: "lowpass", f: 220, dur: 0.1, vol: 0.12, attack: 0.001 });
    for (let i = 0; i < 26; i++) v.noise({ at: 0.5 + 0.8 * rnd(i), f: 2500 + rnd(i + 3) * 3000, q: 1.2, dur: 0.012, vol: 0.03 * (0.5 + rnd(i + 7) * 0.5), attack: 0.001, wet: 0.3 });
    blower(v, 0.55, 500, 680, 0.45, 0.018);
    blower(v, 0.75, 620, 840, 0.5, 0.016);
    [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 0.6 + i * 0.08, f, vol: 0.055, parts: INST.musicBox, wet: 0.35 }));
    [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 1.3, f, vol: 0.05, parts: INST.musicBox, wet: 0.4 }));
    [N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.3 + i * 0.03, f, vol: 0.04, parts: INST.glock, wet: 0.4 }));
    rbell(v, 1.3, N.C5, 0.04, 0.9);
    v.tone({ at: 1.3, f: N.C3, dur: 1.0, vol: 0.07, type: "triangle", attack: 0.006 });
    v.noise({ at: 1.3, filter: "highpass", f: 5200, dur: 1.0, vol: 0.035, attack: 0.002, wet: 0.4 });
  };

  return { play: (ctx, dest, gain, theme) => window.WinFX.play(ctx, dest, theme === "cupcake" ? cupcake : fish, gain) };
})();
