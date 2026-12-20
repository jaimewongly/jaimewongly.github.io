/* Double Bubble (repo: fins-and-frosting) - sound candidates.
 *
 * Each event has a list of candidates. A candidate is { id, name, desc, play(v) }.
 * "now: true" marks the sound the game makes today, copied from fins-and-frosting/js/game.js.
 * See js/synth.js for what the voice v can do.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  const CHIME = [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]]; // the game's chime recipe
  const nowBlip = (v, f, at, dur, type, vol) => v.tone({ f, at, dur, type, vol, attack: 0.012 });

  // a single round bubble: a sine that swoops up fast and fades
  const bubble = (v, f, at, vol, len) => v.tone({ at, f, to: f * 2.6, glide: (len || 0.08) * 0.9, dur: len || 0.08, vol: vol || 0.16, attack: 0.004 });

  window.SoundLab.addGame({
    id: "double-bubble",
    name: "Double Bubble",
    emoji: "🐠",
    accent: "#6cc8ff",
    accent2: "#ff8fb5",
    blurb: "Decided and in the game: Water Droplet (fish merge), Wind Chime (cupcake merge) and Kalimba Hello (new friend). New: a soft slide sound for moves where nothing merges, one per theme. The rest are still open, if you want to change them.",
    events: [
      {
        id: "fish-slide", name: "Fish slide (no merge)", emoji: "🐟",
        note: "Plays on a move where nothing merges. About 11 dB under the merge, so it's there but never tiring. Tap the merge first to compare.",
        candidates: [
          { id: "merge-ref", name: "Fish merge, for comparison", desc: "Your Water Droplet, as the game plays it", play: (v) => v.tone({ f: 700, to: 1500, glide: 0.045, dur: 0.11, vol: 0.14, attack: 0.002, wet: 0.35 }) },
          { id: "old-blip", name: "Old slide blip", desc: "The low blip from before (phones can't really play it)", play: (v) => v.tone({ f: 260, dur: 0.06, type: "triangle", vol: 0.256, attack: 0.012 }) },
          { id: "water-swish", isNew: true, name: "Water Swish", desc: "A soft swish of water (in the game now)", play: (v) => v.noise({ f: 500, to: 1400, q: 1.4, dur: 0.12, vol: 0.177, attack: 0.03, wet: 0.25 }) },
          { id: "bubble-glide", isNew: true, name: "Bubble Glide", desc: "A tiny bubble gliding up", play: (v) => v.tone({ f: 560, to: 900, glide: 0.08, dur: 0.1, vol: 0.0333, attack: 0.025, wet: 0.3 }) },
          { id: "little-ripple", isNew: true, name: "Little Ripple", desc: "A small ripple with a hint of a bubble", play: (v) => { v.noise({ f: 1500, to: 700, q: 1.1, dur: 0.11, vol: 0.1055, attack: 0.02, wet: 0.2 }); v.tone({ f: 640, to: 960, glide: 0.06, dur: 0.08, vol: 0.0176, attack: 0.02, wet: 0.3 }); } },
        ],
      },
      {
        id: "cupcake-slide", name: "Cupcake slide (no merge)", emoji: "🧁",
        note: "Plays on a move where nothing merges. About 11 dB under the merge. Tap the merge first to compare.",
        candidates: [
          { id: "merge-ref", name: "Cupcake merge, for comparison", desc: "Your Wind Chime, as the game plays it", play: (v) => [[N.E6, 0, 0.03], [N.G6, 0.055, 0.025], [N.C7, 0.12, 0.02]].forEach(([f, at, vol]) => v.bell({ at, f: f * 0.5, vol, parts: CHIME, attack: 0.015, len: 0.4, wet: 0.35 })) },
          { id: "paper-swish", isNew: true, name: "Paper Swish", desc: "A soft swish of baking paper (in the game now)", play: (v) => v.noise({ f: 2200, to: 1200, q: 0.8, dur: 0.1, vol: 0.0872, attack: 0.03 }) },
          { id: "whisk", isNew: true, name: "Whisk Strokes", desc: "Two quick, light whisk strokes", play: (v) => { v.noise({ f: 3200, to: 2000, q: 1.5, dur: 0.09, vol: 0.0823, attack: 0.02 }); v.noise({ at: 0.05, f: 2600, to: 1800, q: 1.5, dur: 0.07, vol: 0.0549, attack: 0.02 }); } },
          { id: "felt-pat", isNew: true, name: "Felt Pat", desc: "A soft little pat, like a cupcake case set down", play: (v) => { v.tone({ f: 660, to: 560, dur: 0.08, vol: 0.0484, attack: 0.015 }); v.noise({ filter: "lowpass", f: 1800, dur: 0.06, vol: 0.0242, attack: 0.01 }); } },
        ],
      },
      {
        id: "new-tile", name: "New tile appears", emoji: "✨",
        note: "The game is silent here today, so there's no \"Now\".",
        candidates: [
          { id: "plip", name: "Tiny Plip", desc: "A teeny high droplet", play: (v) => v.tone({ f: 1300, to: 1900, glide: 0.03, dur: 0.05, vol: 0.06, attack: 0.002 }) },
          { id: "bubble-peek", name: "Bubble Peek", desc: "A baby bubble peeking up", play: (v) => bubble(v, 480, 0, 0.08, 0.05) },
          { id: "sparkle-dot", name: "Sparkle Dot", desc: "One faint twinkle", play: (v) => v.bell({ f: N.C7, vol: 0.035, parts: INST.glock, len: 0.4, wet: 0.5 }) },
          { id: "seed-pop", name: "Seed Pop", desc: "A tiny pop, like a seed popping open", play: (v) => { v.noise({ f: 3200, dur: 0.015, vol: 0.06, q: 3 }); v.tone({ f: 800, to: 500, dur: 0.03, vol: 0.05 }); } },
          { id: "soft-tick", name: "Soft Tick", desc: "A small clock-like tick", play: (v) => v.tone({ f: 950, dur: 0.025, vol: 0.06, type: "triangle", lp: 2500, attack: 0.001 }) },
          { id: "pop-in", name: "Pop-In", desc: "A soft upward 'bwip' as it lands", play: (v) => v.tone({ f: 300, to: 620, glide: 0.04, dur: 0.06, vol: 0.08, lp: 1600, attack: 0.004 }) },
        ],
      },
      {
        id: "game-over", name: "Game over", emoji: "💤",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three falling notes", play: (v) => [392, 330, 262].forEach((f, i) => nowBlip(v, f, i * 0.14, 0.2, "sine", 0.09)) },
          { id: "sleepy-bubbles", name: "Sleepy Bubbles", desc: "Three slow bubbles drifting down", play: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.2, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.13, attack: 0.008 })) },
          { id: "sigh", name: "Gentle Sigh", desc: "A soft 'awww' that sinks down", play: (v) => { v.tone({ f: 620, to: 300, glide: 0.5, dur: 0.6, vol: 0.08, type: "triangle", lp: 1200, attack: 0.06, vib: [5, 6] }); v.noise({ filter: "lowpass", f: 900, to: 400, dur: 0.5, vol: 0.04, attack: 0.1 }); } },
          { id: "wind-down", name: "Music-Box Wind-Down", desc: "A music box slowing to a stop", play: (v) => [[N.E5, 0], [N.D5, 0.18], [N.C5, 0.4], [N.G4, 0.7]].forEach(([f, at], i) => v.bell({ at, f: f * (1 - i * 0.008), vol: 0.1, parts: INST.musicBox, wet: 0.3 })) },
          { id: "womp", name: "Soft Womp-Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G4, dur: 0.18, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01 }); v.tone({ at: 0.22, f: N.E4, to: N.C4, glide: 0.35, dur: 0.42, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01, vib: [6, 4] }); } },
          { id: "lullaby-bell", name: "Lullaby Bell", desc: "Two low bells, calm and kind", play: (v) => { v.bell({ f: N.C5, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); v.bell({ at: 0.35, f: N.A4, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); } },
          { id: "kalimba-night", name: "Kalimba Goodnight", desc: "Three thumb-piano notes going to sleep", play: (v) => [N.C5, N.A4, N.F4].forEach((f, i) => v.bell({ at: i * 0.2, f, vol: 0.14, parts: INST.kalimba, wet: 0.3 })) },
        ],
      },
      {
        id: "win", name: "Win (2048!)", emoji: "🏆",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note triangle fanfare", play: (v) => [523, 659, 784, 1047].forEach((f, i) => nowBlip(v, f, i * 0.11, 0.22, "triangle", 0.12)) },
          { id: "bubble-fanfare", name: "Bubble Fanfare", desc: "Bubbles fizz up into a bright bell chord", play: (v) => { [0, 1, 2, 3].forEach((i) => bubble(v, 320 * Math.pow(1.25, i), i * 0.05, 0.1, 0.06)); [N.C5, N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.24, f, vol: 0.06, parts: INST.softBell, len: 0.8, wet: 0.4 })); } },
          { id: "music-box-victory", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "sparkle-shower", name: "Sparkle Shower", desc: "A rain of twinkles over a soft chord", play: (v) => { const notes = [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5]; notes.forEach((f, i) => v.bell({ at: i * 0.05 + (i % 2) * 0.015, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.5 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "party-pop", name: "Party Pop", desc: "A popper goes off, then sprinkles fall", play: (v) => { v.tone({ f: 900, to: 220, glide: 0.04, dur: 0.06, vol: 0.2, attack: 0.001 }); v.noise({ f: 1600, dur: 0.05, vol: 0.14, q: 0.8, attack: 0.001 }); [N.G6, N.E6, N.C7, N.A6, N.D7].forEach((f, i) => v.bell({ at: 0.1 + i * 0.07, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.5 })); } },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA' with a roll", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
        ],
      },
    ],
  });
})();
