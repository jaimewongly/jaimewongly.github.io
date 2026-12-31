/* Pudding & Co. win sound: gentle and timed to the show: a soft airy whoosh as the cake steps forward on its stand,
 * a warm felt-piano chord as the glow rises, a tiny rising tink for each topping that lands, a bell for each of the
 * three sparkles, a low glass ring as the icing sugar settles, a soft rising arpeggio and a resolving chord at the end.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js). plan: seconds, from app.js. */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  function felt(v, at, f, vol, len, lp) {
    len = len || 1; lp = lp || 2400;
    v.tone({ at, f, dur: 1.6 * len, vol, attack: 0.007, lp, wet: 0.1 });
    v.tone({ at, f: f * 2.002, dur: 0.75 * len, vol: vol * 0.25, attack: 0.006, lp, wet: 0.1 });
    v.tone({ at, f: f * 3.004, dur: 0.3 * len, vol: vol * 0.07, attack: 0.005, lp });
  }
  function tink(v, at, f, vol) {
    v.tone({ at, f, dur: 0.4, vol, attack: 0.002, wet: 0.08 });
    v.tone({ at, f: f * 2.32, dur: 0.1, vol: vol * 0.25, attack: 0.002 });
  }
  function bell(v, at, f, vol) {
    v.tone({ at, f, dur: 1.4, vol, attack: 0.003, wet: 0.12 });
    v.tone({ at, f: f * 2.76, dur: 0.4, vol: vol * 0.2, attack: 0.003, wet: 0.1 });
  }
  const PENT = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const draw = (p) => (v) => {
    const L = p.lead || 0;
    // the turntable spins: a soft airy whoosh that rises and falls
    v.noise({ at: L + p.spin0, f: 700, to: 1400, glide: 0.8, dur: 1.6, vol: 0.012, q: 0.6, attack: 0.5 });
    // the cake tips to the 3/4 view: a warm rolled chord (F major 9)
    [N.F3, N.C4, N.A4, N.E5].forEach((f, k) => felt(v, L + p.tilt0 + 0.1 + k * 0.05, f, 0.028, 1.8, 1800));
    // piping round the rim: a tiny tink for each dot, climbing the scale
    for (let i = 0; i < p.n; i++) { const t = p.dots0 + (i / p.n) * (p.dots1 - p.dots0 - 0.2) + 0.06; tink(v, L + t, PENT[Math.floor((i / p.n) * PENT.length)], 0.008); }
    // the candles light, left to right
    p.light.forEach((t, i) => bell(v, L + t + 0.05, [N.G5, N.B5, N.D6][i], 0.026));
    // the glass dome settles on the plate: a low, clean glass ring
    v.tone({ at: L + p.dome1, f: N.E5 || 659, dur: 1.4, vol: 0.02, attack: 0.002, wet: 0.12 });
    v.tone({ at: L + p.dome1, f: (N.E5 || 659) * 2.32, dur: 0.5, vol: 0.006, attack: 0.002 });
    // the glide into the window: a soft whoosh and a rising felt arpeggio
    v.noise({ at: L + p.glide0, f: 500, to: 1100, glide: 1.0, dur: 1.3, vol: 0.01, q: 0.6, attack: 0.4 });
    [N.C4, N.E4, N.G4, N.C5, N.E5].forEach((f, k) => felt(v, L + p.glide0 + 0.15 + k * 0.22, f, 0.03, 1.2));
    // the name card and the box: a resolving chord (C major add 9)
    [N.C3, N.G3, N.E4, N.G4, N.D5].forEach((f, k) => felt(v, L + p.name0 + k * 0.04, f, k < 2 ? 0.032 : 0.025, 2.4, k < 2 ? 900 : 2000));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
