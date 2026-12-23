/* Win sound: "Stamp and Twinkle", Jaime's pick in the Sound Lab (sound-lab/js/wins/sunny-stacks.js), copied as it is.
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // pages riffling: a quick flurry of tiny paper flicks
  const pages = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) v.noise({ at: at + span * i / n + ((i * 37) % 10) / 1000, f: 3600 - i * 40, to: 2000, glide: 0.03, q: 1.1, dur: 0.03, vol: vol * (0.7 + ((i * 29) % 30) / 100), attack: 0.002, wet: 0.15 }); };

  // ---- the pick ----
  // the stamp's thump on its own: it also lands under a personal best's jingle (js/stamped.js)
  const thump = (v) => {
    v.tone({ f: 420, to: 180, glide: 0.09, dur: 0.16, vol: 0.16, attack: 0.002 });
    v.noise({ filter: "lowpass", f: 900, dur: 0.08, vol: 0.14, attack: 0.001 });
    v.noise({ f: 1500, dur: 0.06, vol: 0.1, q: 1, attack: 0.001 });
  };
  const draw = (v) => {
    thump(v);
    pages(v, 0.2, 18, 0.5, 0.05);
    [N.B6, N.E7, N.Gb7].forEach((f, i) => v.bell({ at: 0.8 + i * 0.09, f, vol: 0.035, parts: INST.triangle, len: 0.6, wet: 0.5 }));
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain), thump: (ctx, dest, gain) => window.WinFX.play(ctx, dest, thump, gain) };
})();
