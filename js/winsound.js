/* Win sound: "Sky Full of Fireworks", Jaime's pick in the Sound Lab (sound-lab/js/wins/lantern-festival-2.js), copied as it is.
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX (js/winfx.js) and
 * returns WinFX's handle, whose stop() fades it out quickly. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;

  const LP = 5000;
  // a fixed "random" (so each play is the same): 0..1 from a seed
  const rnd = (i, s) => (((i + 1) * (s || 7919)) % 1000) / 1000;

  // the mortar: a deep, short thump as the shell leaves the tube
  const thump = (v, at, vol) => {
    v.tone({ at, f: 140, to: 55, glide: 0.08, dur: 0.16, vol, attack: 0.002 });
    v.noise({ at, filter: "lowpass", f: 500, to: 200, glide: 0.1, dur: 0.12, vol: vol * 0.9, attack: 0.001 });
  };
  // the climb: a hissing tail of sparks, with a whistle if wanted
  const climb = (v, at, rise, vol, whistleHz) => {
    v.noise({ at, f: 2200, to: 3600, glide: rise, dur: rise, vol: vol * 0.45, q: 0.9, attack: 0.05, wet: 0.2 });
    if (whistleHz) v.tone({ at, f: whistleHz, to: whistleHz * 2.2, glide: rise, dur: rise + 0.05, vol: vol * 0.55, attack: 0.05, vib: [11, whistleHz * 0.02], lp: LP, wet: 0.3 });
  };
  // the burst: a sharp crack, a deep boom, and the boom again off the hills
  const burst = (v, at, vol, size) => {
    size = size || 1;
    v.noise({ at, f: 1600, dur: 0.05, vol: vol * 0.9, q: 0.5, attack: 0.001, wet: 0.4 });                                 // crack
    v.tone({ at, f: 85 / size, to: 36, glide: 0.5 * size, dur: 0.8 * size, vol: vol * 1.1, attack: 0.003, wet: 0.35 });   // boom
    v.noise({ at, filter: "lowpass", f: 900, to: 150, glide: 0.8 * size, dur: 1.1 * size, vol: vol, attack: 0.002, wet: 0.7 });
    v.noise({ at: at + 0.32, filter: "lowpass", f: 500, to: 120, glide: 0.6, dur: 0.8 * size, vol: vol * 0.35, attack: 0.03, wet: 0.9 });   // echo
  };
  // a peony: a bright sizzle that fades as the stars burn out
  const sizzle = (v, at, dur, vol) => v.noise({ at, f: 4200, to: 2600, glide: dur, dur, vol, q: 0.7, attack: 0.03, wet: 0.5 });
  // crackle: lots of small sharp pops, spread out (crackling stars)
  const crackle = (v, at, n, span, vol, s) => {
    for (let i = 0; i < n; i++) {
      const t = at + span * Math.pow(rnd(i, s || 7919), 1.3);
      v.noise({ at: t, f: 1800 + rnd(i, 433) * 2600, dur: 0.008 + rnd(i, 211) * 0.012, vol: vol * (0.45 + rnd(i, 97) * 0.55), q: 0.9, attack: 0.001, wet: 0.45 });
    }
  };
  // a golden willow: soft pops that drift down slowly, thinning out, over a falling hush
  const willow = (v, at, dur, vol) => {
    v.noise({ at, f: 3000, to: 1200, glide: dur, dur, vol: vol * 0.5, q: 0.6, attack: 0.15, wet: 0.6 });
    crackle(v, at + 0.1, 30, dur, vol * 0.8, 3331);
  };
  // one whole firework
  const rocket = (v, at, o) => {
    thump(v, at, (o.vol || 0.1) * 0.8);
    climb(v, at + 0.03, o.rise || 0.5, o.vol || 0.1, o.whistle);
    const b = at + 0.03 + (o.rise || 0.5);
    burst(v, b, o.vol || 0.1, o.size);
    if (o.sizzle) sizzle(v, b + 0.04, o.sizzle, (o.vol || 0.1) * 0.35);
    if (o.crackle) crackle(v, b + 0.25, o.crackle, 0.9, (o.vol || 0.1) * 0.5, o.seed);
    if (o.willow) willow(v, b + 0.15, o.willow, (o.vol || 0.1) * 0.55);
    return b;
  };

  // ---- the pick ----
  const draw = (v) => {
    rocket(v, 0, { rise: 0.45, whistle: 700, vol: 0.08, sizzle: 0.9 });
    rocket(v, 0.35, { rise: 0.5, vol: 0.075, crackle: 16, seed: 101 });
    rocket(v, 0.7, { rise: 0.42, whistle: 820, vol: 0.08, sizzle: 0.8 });
    rocket(v, 1.0, { rise: 0.5, vol: 0.08, crackle: 18, seed: 313 });
    rocket(v, 1.4, { rise: 0.6, whistle: 560, vol: 0.12, size: 1.4, sizzle: 1.8, crackle: 24, seed: 727 });
  };
  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
