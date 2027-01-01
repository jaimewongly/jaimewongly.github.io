/* The new-best fanfare for Stampede: a soft three-beat gallop of hooves, a gentle whinny, a bright bell fanfare
 * (ta-ta-ta-TAAA) over the drumming, then everyone together on a big C chord with a cymbal and a last whinny.
 * Played through WinFX (house/js/winfx.js) into the game's master.
 *   const h = WinSound.play(ctx, dest, gain); h.stop();
 */
(function () {
  "use strict";
  const { N } = window.WinFX;

  // a whinny: a note that climbs fast, then sags, with a little flutter (kept soft and round)
  const whinny = (v, at, f, len, vol) => {
    v.tone({ at, f, to: f * 2, glide: len * 0.35, dur: len, vol, type: "triangle", lp: 2400, attack: 0.03, vib: [20, f * 0.05], wet: 0.25 });
    v.tone({ at: at + len * 0.35, f: f * 2, to: f * 1.25, glide: len * 0.6, dur: len * 0.65, vol: vol * 0.7, type: "triangle", lp: 2000, attack: 0.01, vib: [27, f * 0.08], wet: 0.25 });
    v.noise({ at, filter: "bandpass", f: f * 6, q: 2, dur: len, vol: vol * 0.2, attack: 0.05 });
  };
  // one hoof: a low thump and a dry clop on top
  const clop = (v, at, vol, hi) => {
    v.tone({ at, f: 140, to: 60, glide: 0.07, dur: 0.12, vol, attack: 0.002 });
    v.noise({ at, f: hi ? 1500 : 1000, q: 1.6, dur: 0.05, vol: vol * 0.6, attack: 0.001 });
  };
  // a gallop: the classic three-beat pattern (clop-clop-clop, rest), repeated
  const gallop = (v, at, bars, vol) => {
    for (let b = 0; b < bars; b++) [0, 0.11, 0.22].forEach((o, i) => clop(v, at + b * 0.42 + o, vol * (i === 2 ? 1 : 0.8), i === 1));
  };
  // a horn-free brass-ish note: a round triangle, as the game's other tones
  const honk = (v, at, f, len, vol, lp) => {
    v.tone({ at, f, dur: len, vol, type: "triangle", lp: lp || 2400, attack: 0.02 });
  };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  const kick = (v, at, vol) => { v.tone({ at, f: 120, to: 50, glide: 0.1, dur: 0.3, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 250, dur: 0.06, vol: vol * 0.6, attack: 0.001 }); };
  const snare = (v, at, vol) => { v.noise({ at, f: 1900, q: 0.7, dur: 0.12, vol, attack: 0.001 }); v.tone({ at, f: 220, to: 160, dur: 0.08, vol: vol * 0.5, type: "triangle", attack: 0.002 }); };
  // a real struck bell: its partials come in pairs a hair apart, so they beat (as in Dim Sums)
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4000 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4000 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4000 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }

  function play(ctx, dest, gain) {
    return WinFX.play(ctx, dest, (v) => {
      // the herd starts up, a soft gallop building under a first whinny
      gallop(v, 0, 2, 0.05);
      whinny(v, 0.2, N.G4, 0.55, 0.03);
      // the fanfare: ta-ta-ta-TAAA on bells over the gallop, a deep drum underneath
      const s = 0.8;
      [["G5", 0, 0.09], ["G5", 0.13, 0.09], ["G5", 0.26, 0.09], ["C6", 0.4, 0.45]].forEach(([n, at, d]) => { honk(v, s + at, N[n], d, 0.036); honk(v, s + at, N[n] * 0.75, d, 0.022); });
      gallop(v, s, 2, 0.07);
      kick(v, s, 0.12); snare(v, s + 0.26, 0.04);
      // everyone together: a big C chord, a cymbal, a last bright whinny
      const top = s + 0.95;
      honk(v, top, N.C6, 0.6, 0.032); honk(v, top, N.E5, 0.6, 0.032, 1900); honk(v, top, N.G4, 0.65, 0.04, 1200); honk(v, top, N.C3, 0.75, 0.07, 700);
      kick(v, top, 0.15); crash(v, top, 0.05);
      [N.C6, N.E6, N.G6].forEach((f, i) => rbell(v, top + 0.1 + i * 0.06, f, 0.03, 0.9));
      whinny(v, top + 0.55, N.A4, 0.6, 0.028);
      gallop(v, top + 0.2, 1, 0.04);
    }, gain);
  }
  window.WinSound = { play };
})();
