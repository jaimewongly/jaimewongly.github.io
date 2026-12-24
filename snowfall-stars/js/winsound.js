/* The win sound: "Snowflake Waltz", Jaime's pick from the Sound Lab (sound-lab/js/wins/snowfall-stars-2.js),
 * copied as it is. A tiny music-box waltz, one-two-three, with ice crystals twinkling on each beat.
 * WinSound.play(ctx, dest, gain) plays it into dest (the game's master gain) and returns the WinFX handle. */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;
  const rnd = (i, s) => (((i + 1) * (s || 7919)) % 1000) / 1000;

  const crystal = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, len: 1.2, wet: 0.45 });
  const box = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.musicBox, wet: 0.45 });
  // a sprinkle of ice crystals: tiny high tinkles, spread out and getting softer, like flakes landing
  const sprinkle = (v, at, n, span, vol, notes, s) => {
    for (let i = 0; i < n; i++) crystal(v, at + span * rnd(i, s || 7919), notes[Math.floor(rnd(i, 433) * notes.length)], vol * (1 - 0.6 * (i / n)));
  };
  const HIGH = [N.C7, N.D7, N.E7, N.G7, N.A6, N.G6, N.E6];

  const snowflakeWaltz = (v) => {
    [[N.E6, 0], [N.G6, 0.2], [N.G6, 0.4], [N.D6, 0.6], [N.G6, 0.8], [N.G6, 1.0], [N.C6, 1.2]].forEach(([f, at]) => box(v, at, f, 0.06));
    [0, 0.6, 1.2].forEach((at, i) => crystal(v, at + 0.02, [N.C7, N.B6, N.E7][i], 0.035));
    crystal(v, 1.22, N.G6, 0.03);
    sprinkle(v, 1.35, 6, 0.6, 0.022, HIGH, 727);
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, snowflakeWaltz, gain) };
})();
