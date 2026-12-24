/* Double Bubble (fins-and-frosting): win screen. "Now" copies js/game.js:sound("win") as it is: four
 * plain triangle blips (the game's blip(): a 12 ms rise, an exponential fade). G scales its raw volume.
 * You win by growing a Rainbow Fish (or, in the bakery, a birthday cupcake). The game's sounds are
 * water drips, bubbles and wind chimes in C, so the new ones are two under-the-sea parties and one
 * birthday party.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const G = 0.6;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // a bubble rising: a quick little upward "bloop"
  const bubble = (v, at, f, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.006, wet: 0.35 });
  const bubbles = (v, at, n, span, lo, hi, vol) => { for (let i = 0; i < n; i++) bubble(v, at + span * (i / n) + rnd(i) * 0.03, lo + (hi - lo) * (i / n) + rnd(i + 50) * 150, vol * (0.6 + rnd(i + 9) * 0.4)); };
  // a steel pan: a sweet, round metal note
  const PAN = [[1, 1, 0.9], [2, 0.55, 0.5], [3, 0.2, 0.3], [4.02, 0.1, 0.18]];
  const pan = (v, at, f, vol) => v.bell({ at, f, vol, parts: PAN, attack: 0.004, wet: 0.3, lp: 6000 });
  // a splash: a burst of water noise
  const splash = (v, at, vol) => {
    v.noise({ at, filter: "lowpass", f: 3200, to: 600, glide: 0.35, dur: 0.4, vol, attack: 0.004, wet: 0.3 });
    v.noise({ at: at + 0.02, f: 1800, to: 900, q: 0.9, dur: 0.3, vol: vol * 0.6, attack: 0.01, wet: 0.3 });
  };
  // a party blower: a kazoo-ish "pweee" that rises
  const blower = (v, at, f, to, dur, vol) => { for (const d of [1, 1.006]) v.tone({ at, f: f * d, to: to * d, glide: dur * 0.7, dur, vol, type: "sawtooth", attack: 0.05, lp: 2000, hp: 450, vib: [7, f * 0.015], wet: 0.2 }); };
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
    id: "double-bubble", name: "Double Bubble", emoji: "🐠",
    note: "Plays when you make the 2048 tile (the Rainbow Fish, or the birthday cupcake), with confetti. Today it's four plain blips; the new ones are a rainbow of bubbles, a calypso party under the sea, and a birthday party for the bakery.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Four plain, quick blips up a chord", play: (v) => {
        [523, 659, 784, 1047].forEach((f, i) => v.tone({ at: i * 0.11, f, dur: 0.22, vol: 0.12 * G, type: "triangle", attack: 0.012 }));
      } },
      { id: "rainbow-bubbles", name: "Rainbow Bubbles", desc: "A rush of bubbles rises, a harp sweeps up the rainbow, then wind chimes and a shimmering chord", play: (v) => {
        bubbles(v, 0, 28, 1.0, 380, 1400, 0.045);
        [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.bell({ at: 0.3 + i * 0.04, f, vol: 0.045, parts: INST.harp, wet: 0.45 }));
        v.tone({ at: 0.95, f: 260, to: 150, glide: 0.12, dur: 0.2, vol: 0.08, attack: 0.005, wet: 0.3 });   // one big "bloop"
        [N.C4, N.G4, N.E5].forEach((f) => v.tone({ at: 1.0, f, dur: 2.0, vol: 0.035, attack: 0.25, vib: [4, f * 0.004], wet: 0.6 }));
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.0 + i * 0.05, f, vol: 0.045, parts: INST.chime, wet: 0.5 }));
        rbell(v, 1.0, N.C5, 0.035, 0.9);
        [N.E7, N.G7, N.D7, N.C8].forEach((f, i) => v.bell({ at: 1.35 + i * 0.11, f, vol: 0.018, parts: INST.chime, len: 0.6, wet: 0.6 }));
      } },
      { id: "calypso-splash", name: "Calypso Splash", desc: "A splash, then a steel-drum calypso with a shaker and bass, ending in a splash of bubbles", play: (v) => {
        const E = 0.13;
        splash(v, 0, 0.09);
        [[N.G5, 0], [N.G5, 1], [N.A5, 2], [N.G5, 3], [N.E5, 4], [N.C5, 6], [N.E5, 7], [N.G5, 8], [N.A5, 9.5], [N.G5, 10.5], [N.C6, 12]].forEach(([f, p]) => {
          pan(v, 0.15 + p * E, f, 0.07);
          if (p === 12) [N.E5, N.G5, N.E6].forEach((g) => pan(v, 0.15 + p * E + 0.02, g, 0.04));
        });
        [[N.C3, 0], [N.C3, 3], [N.G2, 4], [N.F2, 7], [N.G2, 8], [N.G2, 10.5], [N.C3, 12]].forEach(([f, p]) => v.tone({ at: 0.15 + p * E, f, dur: 0.3, vol: 0.065, type: "triangle", lp: 700, attack: 0.006 }));
        for (let i = 0; i < 24; i++) v.noise({ at: 0.15 + i * E / 2, filter: "highpass", f: 6000, dur: 0.05, vol: i % 4 === 2 ? 0.035 : 0.018, attack: 0.012 });
        bubbles(v, 0.15 + 12 * E, 14, 0.6, 600, 1500, 0.035);
        v.noise({ at: 0.15 + 12 * E, filter: "highpass", f: 5000, dur: 1.1, vol: 0.035, attack: 0.002, wet: 0.4 });
      } },
      { id: "birthday-party", name: "Birthday Party", desc: "For the bakery: the candles are blown out, a party popper and confetti, two party blowers, then a music-box 'ta-da'", play: (v) => {
        v.noise({ filter: "lowpass", f: 1400, dur: 0.38, vol: 0.06, attack: 0.12 });   // blowing out the candles
        v.noise({ at: 0.45, f: 1400, q: 0.7, dur: 0.05, vol: 0.12, attack: 0.001 });    // the popper: pop!
        v.noise({ at: 0.45, filter: "lowpass", f: 220, dur: 0.1, vol: 0.12, attack: 0.001 });
        for (let i = 0; i < 26; i++) v.noise({ at: 0.5 + 0.8 * rnd(i), f: 2500 + rnd(i + 3) * 3000, q: 1.2, dur: 0.012, vol: 0.03 * (0.5 + rnd(i + 7) * 0.5), attack: 0.001, wet: 0.3 });
        blower(v, 0.55, 500, 680, 0.45, 0.018);
        blower(v, 0.75, 620, 840, 0.5, 0.016);
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 0.6 + i * 0.08, f, vol: 0.055, parts: INST.musicBox, wet: 0.35 }));
        [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 1.3, f, vol: 0.05, parts: INST.musicBox, wet: 0.4 }));
        [N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.3 + i * 0.03, f, vol: 0.04, parts: INST.glock, wet: 0.4 }));
        rbell(v, 1.3, N.C5, 0.04, 0.9);
        v.tone({ at: 1.3, f: N.C3, dur: 1.0, vol: 0.07, type: "triangle", attack: 0.006 });
        v.noise({ at: 1.3, filter: "highpass", f: 5200, dur: 1.0, vol: 0.035, attack: 0.002, wet: 0.4 });
      } },
    ],
  });
})();
