/* Tile Garden's win sound: "Songbird Garden", Jaime's pick in the Sound Lab (sound-lab/js/wins/tile-garden.js).
 * Songbirds chirp and call to each other, a kalimba tune skips along, then a bright chord with chimes and one
 * last trill. Copied as it is from the lab; it plays through WinFX (js/winfx.js) into the game's master gain.
 *   const h = WinSound.play(ctx, dest)   // h.stop() fades it out
 */
(function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const GAIN = 0.78;   // loudness match for this game (1 = as in the lab)
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const LP = 4200;
  // wind chimes: long-ringing metal tubes, brushed by the breeze
  const TUBE = [[1, 1, 2.4], [2.76, 0.35, 1.1], [5.4, 0.12, 0.5], [8.93, 0.05, 0.25]];
  const CHIMES = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const chimes = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) v.bell({ at: at + span * (i / n) + rnd(i) * 0.05, f: CHIMES[Math.floor(rnd(i + 30) * CHIMES.length)], vol: vol * (0.5 + rnd(i + 60) * 0.5), parts: TUBE, wet: 0.55, lp: 7000 }); };
  // songbirds: a quick upward chirp, and a little warbling trill
  const chirp = (v, at, f, vol) => v.tone({ at, f, to: f * 1.45, glide: 0.04, dur: 0.06, vol, attack: 0.004, wet: 0.3 });
  const trill = (v, at, f, n, vol) => { for (let i = 0; i < n; i++) v.tone({ at: at + i * 0.045, f: f * (i % 2 ? 1.12 : 1), to: f * (i % 2 ? 1.35 : 1.25), glide: 0.03, dur: 0.04, vol, attack: 0.003, wet: 0.3 }); };
  const fee = (v, at, vol) => { v.tone({ at, f: 1900, to: 1850, dur: 0.16, vol, attack: 0.02, wet: 0.35 }); v.tone({ at: at + 0.2, f: 1600, to: 1500, dur: 0.2, vol: vol * 0.9, attack: 0.02, wet: 0.35 }); };
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }

  const songbirdGarden = (v) => {
    chirp(v, 0, 2600, 0.03); chirp(v, 0.09, 2900, 0.028); trill(v, 0.2, 2400, 6, 0.022);
    fee(v, 0.5, 0.03);
    chirp(v, 0.95, 3100, 0.025); chirp(v, 1.03, 2800, 0.025);
    [[N.C5, 0.55], [N.E5, 0.7], [N.G5, 0.85], [N.A5, 1.0], [N.G5, 1.15], [N.E5, 1.25], [N.G5, 1.35]].forEach(([f, at]) => v.bell({ at, f, vol: 0.075, parts: INST.kalimba, wet: 0.35 }));
    [N.C4, N.G4, N.C5, N.E5, N.C6].forEach((f, i) => v.bell({ at: 1.5 + i * 0.025, f, vol: 0.07, parts: INST.kalimba, wet: 0.4 }));
    [N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 1.5 + i * 0.04, f, vol: 0.04, parts: INST.glock, wet: 0.4 }));
    v.tone({ at: 1.5, f: N.C3, dur: 1.4, vol: 0.06, type: "triangle", attack: 0.01, wet: 0.3 });
    rbell(v, 1.5, N.C5, 0.03, 0.9);
    chimes(v, 1.55, 7, 0.9, 0.022);
    trill(v, 2.0, 2700, 8, 0.02);
  };

  window.WinSound = { play: (ctx, dest) => window.WinFX.play(ctx, dest, songbirdGarden, GAIN) };
})();
