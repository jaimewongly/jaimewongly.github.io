/* The new-best fanfare: "Horn Orchestra", Jaime's pick in the Sound Lab (sound-lab/js/wins/beep-beep-crossing.js),
 * copied as it is. Every vehicle honks along: little cars toot a fanfare, buses and the monster truck honk
 * the bass, then everyone together on a big chord. Played through WinFX (js/winfx.js) into the game's master.
 *   const h = WinSound.play(ctx, dest, gain); h.stop();
 */
(function () {
  "use strict";
  const { N } = window.WinFX;

  // a toy-car horn note, as the game makes its beeps: a round triangle with a hint of square buzz and a tiny "bip" up at the start
  const honk = (v, at, f, len, vol, lp) => {
    v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: len, vol, type: "triangle", lp: lp || 2400, attack: 0.006 });
    v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: len * 0.9, vol: vol * 0.35, type: "square", lp: (lp || 2400) * 0.7, attack: 0.006 });
  };
  // a two-note horn chord, as the game's horns are (two notes a third apart)
  const horn = (v, at, f, len, vol, lp) => { honk(v, at, f, len, vol, lp); honk(v, at, f * 1.26, len, vol * 0.8, lp); };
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
      // the cars call "beep beep", the bus answers
      horn(v, 0, N.G5, 0.085, 0.032); horn(v, 0.13, N.G5, 0.085, 0.032);
      horn(v, 0.32, N.G4, 0.13, 0.04, 1200); horn(v, 0.51, N.G4, 0.13, 0.04, 1200);
      // the fanfare: ta-ta-ta-TAAA on car horns, with the big honks underneath
      const s = 0.8;
      [["G5", 0, 0.09], ["G5", 0.13, 0.09], ["G5", 0.26, 0.09], ["C6", 0.4, 0.45]].forEach(([n, at, d]) => { honk(v, s + at, N[n], d, 0.04); honk(v, s + at, N[n] * 0.84, d, 0.028); });
      honk(v, s, N.C3, 0.3, 0.07, 700); honk(v, s + 0.4, N.C3, 0.3, 0.07, 700);
      kick(v, s, 0.12); snare(v, s + 0.26, 0.05);
      // everyone together: car, van, bus and monster truck horns on one C chord, with a cymbal
      const top = s + 0.95;
      honk(v, top, N.C6, 0.6, 0.035); honk(v, top, N.E5, 0.6, 0.035, 1900); honk(v, top, N.G4, 0.65, 0.045, 1200); honk(v, top, N.C3, 0.75, 0.08, 700);
      kick(v, top, 0.15); crash(v, top, 0.06);
      [N.C6, N.E6, N.G6].forEach((f, i) => rbell(v, top + 0.1 + i * 0.06, f, 0.03, 0.9));
      horn(v, top + 0.85, N.G5, 0.085, 0.028); horn(v, top + 0.98, N.G5, 0.085, 0.028);   // one last cheeky beep beep
    }, gain);
  }
  window.WinSound = { play };
})();
