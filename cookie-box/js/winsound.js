/* Win sound: "Ribbon Waltz", Jaime's pick in the Sound Lab (sound-lab/js/wins/cookie-box.js),
 * copied as it is with the helpers it uses. It plays through WinFX (js/winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

  const LP = 4800;
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.35, lp: LP });
  const mbox = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.musicBox, wet: 0.45, lp: LP });
  const soft = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.softBell, len: 1.4, wet: 0.5, lp: LP });
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.harp, len: 0.8, wet: 0.35, lp: LP });
  // a ribbon pulled through and tied: a silky swish up
  const swish = (v, at, vol) => v.noise({ at, f: 1200, to: 4000, glide: 0.25, dur: 0.28, vol, q: 1.2, attack: 0.08, wet: 0.2 });

  const fn = (v) => {
    const B = 0.17;
    [[N.E5, 0], [N.G5, 1], [N.C6, 2], [N.E6, 3], [N.D6, 4.5], [N.C6, 5], [N.A5, 6], [N.C6, 7], [N.F6, 8], [N.E6, 9], [N.D6, 10], [N.G6, 11]].forEach(([f, b]) => mbox(v, b * B, f, 0.065));
    [[N.C3, N.E4, N.G4], [N.F3, N.F4, N.A4], [N.G3, N.F4, N.B4], [N.G3, N.F4, N.B4]].forEach(([bass, a, b2], bar) => {
      harp(v, bar * 3 * B, bass, 0.06);
      for (const k of [1, 2]) { harp(v, (bar * 3 + k) * B, a, 0.025); harp(v, (bar * 3 + k) * B, b2, 0.025); }
    });
    swish(v, 6 * B, 0.03);
    const end = 12 * B;
    [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => mbox(v, end + i * 0.02, f, 0.055));
    [N.C4, N.G4, N.E5].forEach((f, i) => soft(v, end + i * 0.03, f, 0.04));
    harp(v, end, N.C3, 0.07);
    [N.E6, N.G6, N.C7, N.E7].forEach((f, i) => glock(v, end + 0.15 + i * 0.05, f, 0.025));
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
