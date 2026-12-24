/* Cake Stacks win sound: "Order Up!", Jaime's pick in the Sound Lab (sound-lab/js/wins/cake-stacks.js),
 * copied as it is. Ding-ding! on the counter bell, a bouncy marimba run up the scale, then a brassy
 * "ta-daaa" with bells ringing. Plays through WinFX (js/winfx.js) into the game's master gain.
 *   const h = WinSound.play(ctx, dest, gain); h.stop();
 */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;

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
  // the counter's service bell: a bright little dome bell, struck with a tap ("ding!")
  const SERVICE = [[1, 1, 1.6], [1.004, 0.8, 1.5], [2.71, 0.4, 0.6], [2.716, 0.3, 0.55], [5.1, 0.15, 0.2], [8.2, 0.06, 0.08]];
  const ding = (v, at, f, vol) => { v.bell({ at, f, vol, parts: SERVICE, wet: 0.45, attack: 0.001 }); v.noise({ at, filter: "highpass", f: 5000, dur: 0.015, vol: vol * 0.6, attack: 0.001 }); };
  // a brass note: two sawtooths a hair apart through a soft lowpass, with a little vibrato
  const brass = (v, at, f, dur, vol) => { for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2200, vib: [5.5, 2.5], wet: 0.25 }); };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.3, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 160, dur: 0.25, vol: vol * 1.8, attack: 0.002 }); };

  function draw(v) {
    ding(v, 0, N.A6, 0.06); ding(v, 0.16, N.A6, 0.06);
    // the marimba runs up, two notes a step, like a tower of cakes going up
    ["C5", "E5", "G5", "C6", "D6", "E6", "G6"].forEach((n, i) => { v.bell({ at: 0.4 + i * 0.07, f: N[n], vol: 0.07, parts: INST.marimba, wet: 0.3 }); v.bell({ at: 0.4 + i * 0.07, f: N[n] / 2, vol: 0.04, parts: INST.marimba, wet: 0.3 }); });
    // ta-daaa: a short pickup and a held brass chord
    const top = 0.95;
    [["G4", 0, 0.12], ["C5", 0.14, 0.9]].forEach(([n, at, d]) => { brass(v, top + at, N[n], d, 0.028); brass(v, top + at, N[n] * 1.26, d, 0.02); });
    ["C4", "G4"].forEach((n) => brass(v, top + 0.14, N[n], 1.0, 0.02));
    v.tone({ at: top + 0.14, f: N.C3, dur: 1.2, vol: 0.09, type: "triangle", attack: 0.004 });
    crash(v, top + 0.14, 0.045);
    // bells ringing out over it
    [N.C6, N.E6, N.G6].forEach((f, i) => rbell(v, top + 0.2 + i * 0.07, f, 0.032, 0.8));
    rbell(v, top + 0.5, N.C5, 0.05, 1.0);
    ding(v, top + 1.0, N.C7, 0.035);
  }

  return { draw, play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, draw, gain) };
})();
