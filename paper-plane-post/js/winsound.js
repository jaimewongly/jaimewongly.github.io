/* Paper Plane Post win sound: "Special Delivery". A doorbell chime for every window the plane visits (rising up a
 * major pentatonic scale), a breezy swoosh as the three planes fly past, a soft thump as the postmark stamps on with
 * a warm chord, and one last bell. PPP_WINSOUND(v, plan) is played through WinFX (house/js/winfx.js) into the game's
 * master gain: WinFX.play(ctx, master, (v) => PPP_WINSOUND(v, plan), gain). plan: { visits: [s...], form, stamp, end }. */
window.PPP_WINSOUND = function (v, plan) {
  "use strict";
  const N = WinFX.N;
  const notes = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6];
  plan.visits.forEach((at, i) => {
    v.bell({ at, f: notes[i % notes.length], vol: 0.2 });
    v.bell({ at: at + 0.12, f: notes[i % notes.length] * 1.5, vol: 0.09 });
    v.noise({ at, dur: 0.05, vol: 0.05, f: 3200, q: 1.4, attack: 0.002 });
  });
  // a soft bass under the visits, one note each two windows
  [N.C3, N.F3, N.G3].forEach((f, i) => v.tone({ at: plan.visits[i * 2], f, dur: 1.9, vol: 0.12, type: "triangle", attack: 0.03, lp: 900 }));
  v.noise({ at: plan.form, dur: 1.6, vol: 0.16, f: 500, to: 2600, glide: 1.4, q: 1.1, attack: 0.25 });
  v.tone({ at: plan.form + 0.7, f: N.G4, to: N.G5, glide: 0.6, dur: 0.7, vol: 0.06, type: "triangle" });
  v.noise({ at: plan.stamp, dur: 0.12, vol: 0.2, f: 300, q: 0.8, attack: 0.002 });
  [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => v.tone({ at: plan.stamp + 0.02 + i * 0.03, f, dur: 1.6, vol: 0.09, type: "triangle", attack: 0.02, lp: 2400, wet: 0.3 }));
  [N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: plan.stamp + 0.35 + i * 0.16, f, vol: 0.14 }));
  v.bell({ at: plan.end, f: N.C6, vol: 0.16, len: 1.6 });
};
