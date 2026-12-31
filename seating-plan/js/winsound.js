/* Seating Plan win sound: "Dinner Is Served", an elegant evening flourish timed to the show: a soft card tap as each
 * place card moves to its plate's rim, a felt-piano arpeggio rising one note per plate of food, two crystal glasses
 * clinking "cheers" as the pie comes to the middle, a warm piano chord as the candles brighten, and a soft resolving
 * chord as dinner is served. No bells, no reverb wash. WinSound.play(ctx, dest, gain, plan) plays it through WinFX
 * (house/js/winfx.js). plan: seconds, from app.js (cards, food, pie, bright, end). */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  // a soft felt-piano note: round sine, two faint harmonics, a muffled hammer
  function felt(v, at, f, vol, len, lp) {
    len = len || 1; lp = lp || 2400;
    v.tone({ at, f, dur: 1.6 * len, vol, attack: 0.007, lp, wet: 0.1 });
    v.tone({ at, f: f * 2.002, dur: 0.75 * len, vol: vol * 0.25, attack: 0.006, lp, wet: 0.1 });
    v.tone({ at, f: f * 3.004, dur: 0.3 * len, vol: vol * 0.07, attack: 0.005, lp });
    v.noise({ at, f: Math.min(f * 2, 1400), filter: "lowpass", dur: 0.025, vol: vol * 0.2, q: 0.7, attack: 0.002 });
  }
  // a crystal glass clink: a high sine with a shimmering twin and an inharmonic partial, ringing out briefly
  function clink(v, at, f, vol) {
    v.tone({ at, f, dur: 1.1, vol, attack: 0.002, wet: 0.08 });
    v.tone({ at, f: f + 4, dur: 1.0, vol: vol * 0.75, attack: 0.002, wet: 0.08 });
    v.tone({ at, f: f * 2.32, dur: 0.35, vol: vol * 0.3, attack: 0.002 });
    v.noise({ at, f: 5200, dur: 0.012, vol: vol * 0.5, q: 1.5, attack: 0.001 });
  }
  // the place card's soft tap
  const cardTap = (v, at) => v.noise({ at, f: 1700, dur: 0.04, vol: 0.02, q: 0.8, attack: 0.002 });
  // a rising C major arpeggio (C E G, up the octaves)
  const ARP = [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C6, N.E6, N.G6, N.C7];

  const draw = (plan) => (v) => {
    // the place cards slide to the plates' rims: a soft card tap each
    plan.cards.forEach((t) => cardTap(v, t));
    // dinner on every plate: a felt-piano arpeggio, one note per plate, rising round the table, over a low root
    plan.food.forEach((t, i) => felt(v, t, ARP[1 + (i % 9)], 0.04, 1));
    if (plan.food.length) { felt(v, plan.food[0], N.C3, 0.035, 1.6, 900); felt(v, plan.food[0], N.G3, 0.022, 1.6, 900); }
    // the pie comes to the middle: two crystal glasses clink, "cheers"
    clink(v, plan.pie + 0.3, N.E7 || 2637, 0.016);
    clink(v, plan.pie + 0.42, N.B6 || 1976, 0.014);
    // the candles brighten: a warm, gently rolled piano chord (F major 9)
    [N.F2, N.C3, N.A3, N.E4, N.G4, N.C5].forEach((f, k) => felt(v, plan.bright + k * 0.045, f, k < 2 ? 0.034 : 0.026, 2.2, k < 2 ? 900 : 2000));
    // Dinner is served: a soft resolving chord (C major add 9) with one high piano note on top
    [N.C3, N.G3, N.E4, N.G4, N.D5].forEach((f, k) => felt(v, plan.end - 0.05 + k * 0.04, f, k < 2 ? 0.034 : 0.026, 2.6, k < 2 ? 900 : 2000));
    felt(v, plan.end + 0.25, N.E5, 0.03, 2.2);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
