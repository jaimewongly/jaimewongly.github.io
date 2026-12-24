/* The win sound: "Lift-Off", Jaime's pick from the Sound Lab (sound-lab/js/wins/lofty-2.js), copied as it is.
 * A slide whistle swoops up as the balloon lifts, then a cheerful "ta-da!" on soft horns.
 * WinSound.play(ctx, dest, gain) plays it into dest (the game's master gain) and returns the WinFX handle. */
window.WinSound = (() => {
  "use strict";
  const { N } = window.WinFX;

  // a gust of breeze
  const breeze = (v, at, dur, vol) => v.noise({ at, f: 700, to: 2200, glide: dur * 0.6, dur, vol, q: 0.6, attack: dur * 0.4, wet: 0.4 });
  // a slide whistle going up: lift-off
  const slide = (v, at, from, to, dur, vol) => v.tone({ at, f: from, to, glide: dur, dur: dur + 0.05, vol, attack: 0.03, vib: [7, from * 0.01], lp: 3200, wet: 0.2 });
  // a soft horn note (a warm, rounded brass: a triangle and a quiet saw through a low-pass)
  const horn = (v, at, f, dur, vol) => { v.tone({ at, f, dur, vol, type: "triangle", attack: 0.03, lp: 1800, wet: 0.25 }); v.tone({ at, f, dur: dur * 0.9, vol: vol * 0.3, type: "sawtooth", attack: 0.04, lp: 1400, wet: 0.25 }); };

  const liftOff = (v) => {
    slide(v, 0, N.G4, N.G5, 0.45, 0.05);
    breeze(v, 0, 0.6, 0.04);
    [[N.D5, N.B4], [N.G5, N.D5]].forEach(([a, b], i) => { const t = 0.5 + i * 0.16; const d = i ? 0.75 : 0.14; horn(v, t, a, d, 0.07); horn(v, t, b, d, 0.05); });
    horn(v, 0.66, N.G4, 0.75, 0.05);
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, liftOff, gain) };
})();
