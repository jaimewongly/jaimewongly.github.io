/* The win sound: "Starlight to Sunlight", Jaime's pick from the Sound Lab (sound-lab/js/wins/noon-and-moon-2.js),
 * copied as it is. A few soft twinkles high up, then a warm, round chord.
 * WinSound.play(ctx, dest, gain) plays it into dest (the game's master gain) and returns the WinFX handle. */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 3600;   // softer than the game's own 4800, so nothing is bright or sharp

  const bell = (v, at, f, vol, parts, len, wet) => v.bell({ at, f, vol, parts, len: len || 1, attack: 0.006, lp: LP, wet: wet == null ? 0.35 : wet });
  const harp = (v, at, f, vol) => bell(v, at, f, vol, INST.harp, 1, 0.35);

  const starlightToSunlight = (v) => {
    [N.G6, N.E6, N.C6].forEach((f, i) => bell(v, i * 0.1, f, 0.03, INST.celesta, 0.6, 0.45));
    [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => harp(v, 0.36 + i * 0.04, f, 0.06));
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, starlightToSunlight, gain) };
})();
