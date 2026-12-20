/* Snack Snake (repo: snake-game) - sound candidates.
 * "Now" copies the sfx object in snake-game/js/game.js (munch, oof, hooray, start, blip).
 * Note: the game's tone() is a triangle wave unless it says otherwise.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): triangle by default, 10 ms attack, pitch slide over the whole length
  const t = (v, f, dur, o) => {
    o = o || {};
    v.tone({ at: o.delay || 0, f, to: o.to, glide: dur, dur, type: o.type || "triangle", vol: o.vol || 0.18, attack: 0.01 });
  };
  // the game's crunch(): 50 ms of band-passed noise at 1800 (Q 1), straight-line fade.
  // synth.js fades on a curve instead, so the tail is a little shorter here.
  const nowCrunch = (v, at) => v.noise({ at, f: 1800, dur: 0.05, vol: 0.25, q: 1, attack: 0.001 });
  const crunch = (v, at, vol) => v.noise({ at, f: 1800, dur: 0.05, vol: vol || 0.16, q: 1, attack: 0.001 });

  window.SoundLab.addGame({
    id: "snack-snake",
    name: "Snack Snake",
    emoji: "🐍",
    group: "big",
    repo: "snake-game",
    accent: "#8fd16a",
    accent2: "#ff9e7a",
    blurb: "Munching snacks in a little garden. Today's sounds are simple beeps and buzzes (no music), so here are some with more character.",
    events: [
      {
        id: "munch", name: "Snack eaten", emoji: "🍓",
        note: "Plays on every snack, so it repeats a lot. It creeps a little higher as the snake grows; this is at 10 snacks.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two buzzy chomps with a crunch", play: (v) => { const up = 1 + 10 * 0.012; t(v, 380 * up, 0.07, { type: "square", to: 200 * up, vol: 0.08 }); nowCrunch(v, 0.01); t(v, 330 * up, 0.07, { type: "square", to: 170 * up, vol: 0.07, delay: 0.09 }); nowCrunch(v, 0.1); } },
          { id: "crunchy", name: "Crunchy Snack", desc: "A crisp crunch, like a fresh apple", play: (v) => { v.noise({ f: 3000, to: 1500, dur: 0.06, vol: 0.14, q: 1.3, attack: 0.001 }); v.noise({ at: 0.07, f: 2600, to: 1300, dur: 0.05, vol: 0.1, q: 1.3, attack: 0.001 }); } },
          { id: "yum-ting", name: "Yum Ting", desc: "A bite and a tiny happy bell", play: (v) => { crunch(v, 0, 0.1); v.bell({ at: 0.03, f: N.E6, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.35 }); } },
          { id: "kalimba-munch", name: "Kalimba Munch", desc: "A nibble and a warm thumb-piano note", play: (v) => { crunch(v, 0, 0.09); v.bell({ at: 0.02, f: N.C6, vol: 0.1, parts: INST.kalimba, len: 0.5, wet: 0.25 }); } },
        ],
      },
      {
        id: "oof", name: "Bump (game over)", emoji: "💫",
        note: "Hitting the fence or your own tail.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's falling 'oof' with a low buzz", play: (v) => { t(v, 300, 0.32, { to: 90, vol: 0.25 }); t(v, 150, 0.25, { type: "square", to: 70, vol: 0.06 }); } },
          { id: "dizzy", name: "Dizzy Snake", desc: "A bonk, then little stars spinning round", play: (v) => { v.tone({ f: 650, to: 300, dur: 0.12, vol: 0.12, type: "triangle", lp: 1800 }); v.noise({ f: 1500, dur: 0.03, vol: 0.06, q: 1, attack: 0.001 }); [N.E6, N.C6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 0.14 + i * 0.09, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.4 })); } },
          { id: "womp", name: "Soft Womp-Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G5, dur: 0.18, vol: 0.09, type: "triangle", lp: 2200, attack: 0.01 }); v.tone({ at: 0.22, f: N.E5, to: N.C5, glide: 0.35, dur: 0.42, vol: 0.09, type: "triangle", lp: 2200, attack: 0.01, vib: [6, 8] }); } },
        ],
      },
      {
        id: "hooray", name: "New best score", emoji: "🎉",
        note: "On the game-over screen when you beat your best.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note fanfare with a sparkle on top", play: (v) => { [523, 659, 784, 1047].forEach((f, i) => t(v, f, i === 3 ? 0.4 : 0.14, { delay: 0.12 + i * 0.11, vol: 0.16 })); [659, 784, 1047, 1319].forEach((f, i) => t(v, f, i === 3 ? 0.4 : 0.14, { delay: 0.12 + i * 0.11, vol: 0.07, type: "sine" })); } },
          { id: "music-box-victory", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "party-pop", name: "Party Pop", desc: "A popper goes off, then sprinkles fall", play: (v) => { v.tone({ f: 900, to: 220, glide: 0.04, dur: 0.06, vol: 0.2, attack: 0.001 }); v.noise({ f: 1600, dur: 0.05, vol: 0.14, q: 0.8, attack: 0.001 }); [N.G6, N.E6, N.C7, N.A6, N.D7].forEach((f, i) => v.bell({ at: 0.1 + i * 0.07, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.5 })); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
        ],
      },
      {
        id: "start", name: "Game start", emoji: "🌱",
        note: "Tapping Play or Play again.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two-note 'ready, go'", play: (v) => { t(v, 523, 0.1, { vol: 0.12 }); t(v, 784, 0.16, { vol: 0.12, delay: 0.1 }); } },
          { id: "kalimba-go", name: "Kalimba Go", desc: "Two warm thumb-piano notes: let's go!", play: (v) => [N.C6, N.G6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.09, parts: INST.kalimba, len: 0.5, wet: 0.25 })) },
          { id: "sprout", name: "Sprout Pop", desc: "A little pop and a bell, like a sprout", play: (v) => { v.tone({ f: 600, to: 1200, glide: 0.06, dur: 0.08, vol: 0.09, attack: 0.004 }); v.bell({ at: 0.08, f: N.G6, vol: 0.06, parts: INST.glock, len: 0.5, wet: 0.3 }); } },
        ],
      },
      {
        id: "blip", name: "Menu tap", emoji: "👆",
        note: "Pause, resume, sound on, picking a mode, skin or body. Each uses its own pitch; this is the mode pick.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft blip", play: (v) => t(v, 520, 0.08, { vol: 0.1 }) },
          { id: "leaf-tap", name: "Leaf Tap", desc: "A light woody tap", play: (v) => v.bell({ f: N.E6, vol: 0.09, parts: INST.marimba, len: 0.2 }) },
          { id: "seed-tick", name: "Seed Tick", desc: "A tiny bell tick", play: (v) => v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.15 }) },
        ],
      },
    ],
  });
})();
