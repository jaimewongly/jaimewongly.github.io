/* Snack Snake (repo: snake-game) - sound candidates.
 * Picked because today's sounds are plain square-wave beeps. "Now" copies snake-game/js/game.js sfx.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const crunch = (v, at, vol) => v.noise({ at, f: 1800, dur: 0.05, vol: vol || 0.16, q: 1, attack: 0.001 });

  window.SoundLab.addGame({
    id: "snack-snake",
    name: "Snack Snake",
    emoji: "🐍",
    accent: "#8fd16a",
    accent2: "#ff9e7a",
    blurb: "Munching snacks. Today's sounds are simple beeps, so here are some with more character.",
    events: [
      {
        id: "munch", name: "Snack eaten", emoji: "🍓",
        note: "Plays on every snack, so it repeats a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two square-wave chomps with a crunch", play: (v) => { v.tone({ f: 380, to: 200, dur: 0.07, vol: 0.06, type: "square" }); crunch(v, 0.01); v.tone({ at: 0.09, f: 330, to: 170, dur: 0.07, vol: 0.05, type: "square" }); crunch(v, 0.1); } },
          { id: "nom-nom", name: "Nom Nom", desc: "Two soft, round little bites", play: (v) => [0, 0.1].forEach((at, i) => v.tone({ at, f: 300 - i * 40, to: 180, dur: 0.07, vol: 0.14, attack: 0.003, lp: 1200 })) },
          { id: "crunchy", name: "Crunchy Snack", desc: "A crisp crunch, like a fresh apple", play: (v) => { v.noise({ f: 3000, to: 1500, dur: 0.06, vol: 0.14, q: 1.3, attack: 0.001 }); v.noise({ at: 0.07, f: 2600, to: 1300, dur: 0.05, vol: 0.1, q: 1.3, attack: 0.001 }); } },
          { id: "gulp", name: "Gulp", desc: "A cute cartoon swallow", play: (v) => v.tone({ f: 500, to: 180, glide: 0.1, dur: 0.12, vol: 0.14, attack: 0.003 }) },
          { id: "yum-ting", name: "Yum Ting", desc: "A bite and a tiny happy bell", play: (v) => { crunch(v, 0, 0.1); v.bell({ at: 0.03, f: N.E6, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.35 }); } },
          { id: "kalimba-munch", name: "Kalimba Munch", desc: "A nibble and a warm thumb-piano note", play: (v) => { crunch(v, 0, 0.09); v.bell({ at: 0.02, f: N.C5, vol: 0.12, parts: INST.kalimba, wet: 0.25 }); } },
        ],
      },
      {
        id: "oof", name: "Bump (game over)", emoji: "💫",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's falling 'oof' with a buzz", play: (v) => { v.tone({ f: 300, to: 90, dur: 0.32, vol: 0.18, type: "triangle" }); v.tone({ f: 150, to: 70, dur: 0.25, vol: 0.04, type: "square" }); } },
          { id: "boing", name: "Boing", desc: "A rubbery bonk off the fence", play: (v) => v.tone({ f: 160, to: 320, glide: 0.18, dur: 0.22, vol: 0.14, type: "triangle", vib: [16, 25], lp: 1400 }) },
          { id: "dizzy", name: "Dizzy Snake", desc: "A bonk, then little stars spinning round", play: (v) => { v.tone({ f: 220, to: 110, dur: 0.12, vol: 0.16, lp: 800 }); [N.E6, N.C6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 0.14 + i * 0.09, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.4 })); } },
          { id: "womp", name: "Soft Womp-Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G4, dur: 0.18, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01 }); v.tone({ at: 0.22, f: N.E4, to: N.C4, glide: 0.35, dur: 0.42, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01, vib: [6, 4] }); } },
          { id: "sleepy", name: "Sleepy Hiss", desc: "A tired little 'hsss' that fades", play: (v) => { v.noise({ filter: "highpass", f: 3000, dur: 0.5, vol: 0.06, attack: 0.08 }); v.tone({ at: 0.1, f: N.C5, to: N.G4, glide: 0.4, dur: 0.45, vol: 0.06, type: "triangle", lp: 1200 }); } },
        ],
      },
      {
        id: "hooray", name: "New best score", emoji: "🎉",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note square fanfare", play: (v) => { [523, 659, 784, 1047].forEach((f, i) => v.tone({ at: 0.12 + i * 0.11, f, dur: i === 3 ? 0.4 : 0.14, vol: 0.09, type: "square", lp: 4000 })); [659, 784, 1047, 1319].forEach((f, i) => v.tone({ at: 0.12 + i * 0.11, f, dur: i === 3 ? 0.4 : 0.14, vol: 0.05 })); } },
          { id: "music-box-victory", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "party-pop", name: "Party Pop", desc: "A popper goes off, then sprinkles fall", play: (v) => { v.tone({ f: 900, to: 220, glide: 0.04, dur: 0.06, vol: 0.2, attack: 0.001 }); v.noise({ f: 1600, dur: 0.05, vol: 0.14, q: 0.8, attack: 0.001 }); [N.G6, N.E6, N.C7, N.A6, N.D7].forEach((f, i) => v.bell({ at: 0.1 + i * 0.07, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.5 })); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA' with a roll", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
        ],
      },
    ],
  });
})();
