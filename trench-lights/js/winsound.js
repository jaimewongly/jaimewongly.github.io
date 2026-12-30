/* Trench Lights clear-show sound: "Supper in the Deep". A low warm pad as the fish glides in, a soft gulp and a bell
 * for every lantern it eats (climbing a pentatonic scale, so its light grows with the tune), a shimmer as it swims
 * off glowing, and one last chord. TL_WINSOUND(v, plan) plays through WinFX (house/js/winfx.js) into the game's
 * master gain: WinFX.play(ctx, master, (v) => TL_WINSOUND(v, plan), gain). plan: { gulps: [s...], off, end }. */
window.TL_WINSOUND = function (v, plan) {
  "use strict";
  const N = WinFX.N;
  const notes = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6];
  // the pad: two soft chords under the swim
  [N.C3, N.G3, N.E4].forEach((f) => v.tone({ at: 0, f, dur: 3.2, vol: 0.06, type: "triangle", attack: 0.8, lp: 900, wet: 0.4 }));
  [N.A2, N.E3, N.C4].forEach((f) => v.tone({ at: 2.8, f, dur: 3.4, vol: 0.06, type: "triangle", attack: 0.8, lp: 900, wet: 0.4 }));
  plan.gulps.forEach((at, i) => {
    v.tone({ at, f: 190, to: 110, glide: 0.12, dur: 0.14, vol: 0.12, type: "sine" });
    v.bell({ at: at + 0.05, f: notes[Math.min(notes.length - 1, i)], vol: 0.15 });
  });
  v.noise({ at: plan.off, dur: 1.4, vol: 0.08, f: 900, to: 3000, glide: 1.2, q: 1.2, attack: 0.3 });
  [N.E5, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: plan.off + 0.1 + i * 0.12, f, vol: 0.1 }));
  [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => v.tone({ at: plan.end + i * 0.03, f, dur: 1.8, vol: 0.08, type: "triangle", attack: 0.03, lp: 2400, wet: 0.35 }));
  v.bell({ at: plan.end + 0.05, f: N.C6, vol: 0.14, len: 1.6 });
};
