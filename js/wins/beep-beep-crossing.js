/* Beep Beep Crossing (crossroads): win screen. "Now" copies js/sound.js:win ("Music-Box Sky") as it is in the game today.
 * It's an action game with no win as such: the round ends when two vehicles meet in a crossing, and this
 * sound plays only when that round beat your best score (game.js: if (isBest) SND.win(0.2)).
 * The game is a toy-like town of cars, taxis, vans, buses and monster trucks, with toy-car "beep beep"
 * horns, a brake squeak and engine hums. So the new options are the traffic celebrating your record:
 * a horn orchestra, a victory lap with revs and a crowd, and a town parade. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // a toy-car horn note, as the game makes its beeps: a round triangle with a hint of square buzz and a tiny "bip" up at the start
  const honk = (v, at, f, len, vol, lp) => {
    v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: len, vol, type: "triangle", lp: lp || 2400, attack: 0.006 });
    v.tone({ at, f: f * 0.94, to: f, glide: 0.025, dur: len * 0.9, vol: vol * 0.35, type: "square", lp: (lp || 2400) * 0.7, attack: 0.006 });
  };
  // a two-note horn chord, as the game's horns are (two notes a third apart)
  const horn = (v, at, f, len, vol, lp) => { honk(v, at, f, len, vol, lp); honk(v, at, f * 1.26, len, vol * 0.8, lp); };
  // an engine revving: a buzzy low note that climbs, with a rattle in it
  const rev = (v, at, f, to, dur, vol) => v.tone({ at, f, to, glide: dur * 0.8, dur, vol, type: "sawtooth", lp: 900, attack: 0.03, vib: [24, f * 0.08] });
  const brass = (v, at, f, dur, vol) => { for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2200, vib: [5.5, 2.5], wet: 0.25 }); };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  const kick = (v, at, vol) => { v.tone({ at, f: 120, to: 50, glide: 0.1, dur: 0.3, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 250, dur: 0.06, vol: vol * 0.6, attack: 0.001 }); };
  const snare = (v, at, vol) => { v.noise({ at, f: 1900, q: 0.7, dur: 0.12, vol, attack: 0.001 }); v.tone({ at, f: 220, to: 160, dur: 0.08, vol: vol * 0.5, type: "triangle", attack: 0.002 }); };
  // a crowd: a swell of voices (shaped noise) and a scatter of hand claps (fixed patterns)
  function crowd(v, at, dur, vol) {
    [[700, 1], [1300, 0.7], [2400, 0.35]].forEach(([f, a]) => v.noise({ at, f, to: f * 1.15, glide: dur * 0.4, q: 1.2, dur, vol: vol * a, attack: dur * 0.3, wet: 0.5 }));
    for (let i = 0; i < 26; i++) v.noise({ at: at + dur * 0.8 * (((i * 7919) % 1000) / 1000), f: 1100 + ((i * 331) % 900), q: 1.2, dur: 0.03, vol: vol * 1.4 * (0.6 + ((i * 29) % 40) / 100), attack: 0.002, wet: 0.35 });
  }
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

  window.SL_WINS.push({
    id: "beep-beep-crossing", name: "Beep Beep Crossing", emoji: "🚗",
    note: "An action game with no puzzle win: this plays when a round ends with a new best score. Today it's the house music-box tune. The new options are the whole town cheering your record: a horn orchestra, a victory lap with engines and a crowd, and a little parade.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Music-Box Sky: a sweet little music-box melody", play: (v) => {
        [[N.E6, 0], [N.D6, 0.15], [N.C6, 0.3], [N.G5, 0.45], [N.C6, 0.65], [N.E6, 0.8], [N.G6, 1.0]]
          .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 }));
      } },

      { id: "horn-orchestra", name: "Horn Orchestra", desc: "Every vehicle honks along: little cars toot a fanfare, buses and the monster truck honk the bass, then everyone together on a big chord", play: (v) => {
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
      } },

      { id: "victory-lap", name: "Victory Lap", desc: "An engine revs twice, tyres squeal, it zooms past, then a brass fanfare, the crowd cheers and claps, beep beep!", play: (v) => {
        rev(v, 0, 70, 160, 0.3, 0.07); rev(v, 0.35, 70, 220, 0.45, 0.08);
        // the squeal and the zoom past
        v.tone({ at: 0.75, f: 2100, to: 1700, glide: 0.25, dur: 0.28, vol: 0.02, attack: 0.01, vib: [32, 40] });
        v.noise({ at: 0.75, f: 500, to: 2600, glide: 0.25, dur: 0.5, vol: 0.06, q: 0.9, attack: 0.2 });
        v.tone({ at: 0.75, f: 260, to: 150, glide: 0.45, dur: 0.5, vol: 0.05, type: "sawtooth", lp: 900, attack: 0.15, vib: [26, 12] });
        // the fanfare: ta-ta-ta-taaa, in thirds, over a held chord
        const hit = 1.25;
        kick(v, hit, 0.15); crash(v, hit, 0.06);
        [["G4", "E4", 0, 0.12], ["G4", "E4", 0.14, 0.12], ["G4", "E4", 0.28, 0.12], ["C5", "G4", 0.42, 0.9]].forEach(([a, b, at, d]) => { brass(v, hit + at, N[a], d, 0.03); brass(v, hit + at, N[b], d, 0.022); });
        v.tone({ at: hit + 0.42, f: N.C3, dur: 1.2, vol: 0.09, type: "triangle", attack: 0.004 });
        kick(v, hit + 0.42, 0.14);
        rbell(v, hit + 0.42, N.C6, 0.035, 0.9);
        crowd(v, hit + 0.3, 1.6, 0.03);
        horn(v, hit + 1.25, N.A5, 0.085, 0.03); horn(v, hit + 1.38, N.A5, 0.085, 0.03);
      } },

      { id: "town-parade", name: "Town Parade", desc: "A marching drum, a cheerful brass band tune, the cars beeping along on the beat, then a big finish with bells", play: (v) => {
        const B = 0.17;   // one beat
        // the band: a march in C, the bass drum on the beat and a snare on the off-beats
        [["C5", 0, 1], ["E5", 1, 1], ["G5", 2, 1.5], ["E5", 3.5, 0.5], ["F5", 4, 1], ["A5", 5, 1], ["G5", 6, 2], ["E5", 8, 0.5], ["F5", 8.5, 0.5], ["G5", 9, 0.5], ["A5", 9.5, 0.5], ["B5", 10, 0.5], ["C6", 10.5, 0.5]]
          .forEach(([n, b, len]) => brass(v, b * B, N[n], len * B * 0.95, 0.026));
        [["C3", 0], ["G2", 1], ["C3", 2], ["G2", 3], ["F2", 4], ["C3", 5], ["G2", 6], ["D3", 7], ["G2", 8], ["B2", 9], ["G2", 10]]
          .forEach(([n, b]) => v.tone({ at: b * B, f: N[n], dur: B * 0.9, vol: 0.08, type: "triangle", attack: 0.004 }));
        for (let b = 0; b < 11; b++) { kick(v, b * B, 0.1); snare(v, (b + 0.5) * B, 0.025); }
        // the cars beep along on the beat
        [1, 3, 5, 7].forEach((b) => horn(v, b * B, N.G5, 0.07, 0.022));
        // the big finish
        const top = 11 * B;
        kick(v, top, 0.16); crash(v, top, 0.065);
        ["C4", "E4", "G4", "C5"].forEach((n) => brass(v, top, N[n], 1.0, 0.022));
        v.tone({ at: top, f: N.C2, dur: 1.2, vol: 0.1, type: "triangle", attack: 0.004 });
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => rbell(v, top + 0.05 + i * 0.04, f, 0.03, 1.0));
        horn(v, top + 0.6, N.G5, 0.085, 0.026); horn(v, top + 0.73, N.G5, 0.085, 0.026);
      } },
    ],
  });
})();
