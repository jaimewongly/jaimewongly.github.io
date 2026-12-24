/* Carrot Patch win sound: "Harvest Hoedown", Jaime's Sound Lab pick (sound-lab/js/wins/carrot-patch.js),
 * copied as it is. A banjo and fiddle reel with a jug and a washboard, ending "shave and a haircut, two bits!"
 * WinSound.play(ctx, dest, gain) plays it into the game's output node through WinFX and returns its handle
 * (handle.stop() fades it out).
 */
(function () {
  "use strict";
  const { N, INST } = window.WinFX;

  // a banjo: bright, twangy partials that die fast, and a pick click
  const BANJO = [[1, 1, 0.4], [2, 0.6, 0.28], [3, 0.4, 0.2], [4, 0.25, 0.13], [5, 0.15, 0.09], [6.02, 0.08, 0.06]];
  const banjo = (v, at, f, vol) => {
    v.bell({ at, f, vol, parts: BANJO, attack: 0.002, wet: 0.2, lp: 5000 });
    v.noise({ at, f: 3200, q: 1.5, dur: 0.015, vol: vol * 0.5, attack: 0.001 });
  };
  // a fiddle: two saws a hair apart with a singing wobble, softened
  const fiddle = (v, at, f, dur, vol) => { for (const d of [1, 1.003]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.025, lp: 2600, vib: [6, f * 0.007], wet: 0.25 }); };
  // a jug: a round, hooty low "whoom"
  const jug = (v, at, f, vol) => v.tone({ at, f, to: f * 0.93, glide: 0.15, dur: 0.24, vol, type: "triangle", lp: 520, attack: 0.02, vib: [7, f * 0.03], wet: 0.15 });
  // a washboard scrape
  const scrape = (v, at, vol) => v.noise({ at, filter: "highpass", f: 3200, dur: 0.045, vol, attack: 0.003 });

  function hoedown(v) {
    const E = 0.11;
    const tune = [[N.G4, 0, 1], [N.A4, 1, 1], [N.C5, 2, 1], [N.D5, 3, 1], [N.E5, 4, 1], [N.G5, 5, 1], [N.E5, 6, 1], [N.D5, 7, 1],
      [N.C5, 8, 1], [N.D5, 9, 1], [N.E5, 10, 1], [N.C5, 11, 1],
      [N.C5, 12, 2], [N.G4, 14, 1], [N.G4, 15, 1], [N.A4, 16, 2], [N.G4, 18, 2], [N.B4, 22, 2], [N.C5, 24, 6]];
    tune.forEach(([f, p, len]) => { banjo(v, p * E, f * 2, 0.05); fiddle(v, p * E, f, len * E * 0.95, 0.018); });
    [[N.C3, 0], [N.G2, 2], [N.C3, 4], [N.G2, 6], [N.F2, 8], [N.G2, 10], [N.C3, 12], [N.G2, 16], [N.G2, 22], [N.C3, 24]].forEach(([f, p]) => jug(v, p * E, f, 0.08));
    [1, 3, 5, 7, 9, 11, 13, 15, 17, 19].forEach((p) => scrape(v, p * E, 0.035));
    [N.C4, N.E4, N.G4, N.C5, N.E5].forEach((f, i) => banjo(v, 24 * E + i * 0.018, f, 0.05));
    fiddle(v, 24 * E, N.G4, 0.7, 0.014);
    v.bell({ at: 24 * E, f: N.C7, vol: 0.03, parts: INST.triangle, len: 0.8, wet: 0.4 });
  }

  window.WinSound = { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, hoedown, gain) };
})();
