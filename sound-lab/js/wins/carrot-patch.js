/* Carrot Patch (carrot-patch): win screen. "Now" copies js/game.js:sfx.win() ("Garden Glockenspiel")
 * as it is; the game plays it through its own copy of the Sound Lab voice, so it ports directly.
 * The game is a cozy vegetable garden in C major, with springy carrot "pops" when you dig and sleepy
 * moles. The new ones are a country-fair celebration of the harvest.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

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
  // a carrot popping out of the ground (the game's own "Carrot Pluck" dig, pitched to a note)
  const pop = (v, at, f, vol) => {
    v.tone({ at, f: f * 0.45, to: f, glide: 0.05, dur: 0.08, vol, attack: 0.002 });
    v.noise({ at, f: f * 2.6, dur: 0.02, vol: vol * 0.4, q: 1.5, attack: 0.001 });
  };
  // a snare roll that swells
  const roll = (v, at, len, vol) => { for (let x = 0, i = 0; x < len; x += 0.032, i++) { const k = x / len; v.noise({ at: at + x, f: 2600 + (i % 2) * 400, q: 0.8, dur: 0.05, vol: vol * (0.25 + 0.75 * k * k) }); } };
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4200 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4200 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4200 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }

  window.SL_WINS.push({
    id: "carrot-patch", name: "Carrot Patch", emoji: "🥕",
    note: "Plays when the last safe square is dug and the moles stay asleep. Today it's a short glockenspiel tune; the new ones throw a harvest party: a hoedown band, the carrots popping up in a parade, and the farm dinner bell.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A bright, sunny little glockenspiel tune", play: (v) => {
        [[N.C6, 0], [N.E6, 0.1], [N.G6, 0.2], [N.C7, 0.32], [N.G6, 0.46], [N.C7, 0.56]].forEach(([f, at]) =>
          v.bell({ at, f, vol: 0.06, parts: INST.glock, wet: 0.3 }));
      } },
      { id: "harvest-hoedown", name: "Harvest Hoedown", desc: "A banjo and fiddle reel with a jug and a washboard, ending 'shave and a haircut, two bits!'", play: (v) => {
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
      } },
      { id: "carrot-parade", name: "Carrot Pop Parade", desc: "Carrots pop up the scale one by one, a drum roll and a slide whistle, then a bright 'ta-da' chord", play: (v) => {
        [N.C5, N.D5, N.E5, N.F5, N.G5, N.A5, N.B5, N.C6].forEach((f, i) => {
          pop(v, i * 0.1, f * 2, 0.08);
          v.bell({ at: i * 0.1 + 0.02, f, vol: 0.06, parts: INST.marimba, wet: 0.2 });
        });
        roll(v, 0.85, 0.55, 0.06);
        v.tone({ at: 1.0, f: 600, to: 1500, glide: 0.38, dur: 0.42, vol: 0.035, attack: 0.04, vib: [7, 12], wet: 0.3 });
        v.noise({ at: 1.4, filter: "lowpass", f: 200, dur: 0.2, vol: 0.12, attack: 0.002 });
        v.noise({ at: 1.4, filter: "highpass", f: 5000, dur: 1.2, vol: 0.045, attack: 0.002, wet: 0.4 });
        v.tone({ at: 1.4, f: N.C3, dur: 1.2, vol: 0.08, type: "triangle", attack: 0.005, wet: 0.2 });
        [N.C5, N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 1.4, f, vol: 0.05, parts: INST.marimba, wet: 0.3 }));
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.4 + i * 0.02, f, vol: 0.045, parts: INST.glock, wet: 0.35 }));
        pop(v, 1.75, N.C7, 0.07);
        [N.G6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 1.85 + i * 0.07, f, vol: 0.03, parts: INST.kalimba, wet: 0.35 }));
      } },
      { id: "dinner-bell", name: "Farm Dinner Bell", desc: "The farmhouse triangle rings 'come and get it!', the big yard bell swings twice, and a happy tune climbs up", play: (v) => {
        for (let i = 0; i < 14; i++) v.bell({ at: i * 0.065, f: N.D6 * (i % 2 ? 1.003 : 1), vol: (0.02 + i * 0.0018) * (i % 2 ? 0.8 : 1), parts: INST.triangle, len: 0.7, wet: 0.35 });
        rbell(v, 1.0, N.G4, 0.07, 1);
        rbell(v, 1.45, N.G4, 0.06, 1.1);
        [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: 1.5 + i * 0.09, f, vol: 0.05, parts: INST.glock, wet: 0.35 }));
        v.tone({ at: 1.45, f: N.C3, dur: 1.3, vol: 0.07, type: "triangle", attack: 0.01, wet: 0.3 });
        [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 1.95, f, vol: 0.04, parts: INST.marimba, wet: 0.3 }));
        v.bell({ at: 1.95, f: N.C7, vol: 0.03, parts: INST.glock, wet: 0.4 });
      } },
    ],
  });
})();
