/* Four's Company (repo: fours-company) - sound candidates.
 * Picked because today's sounds are plain triangle beeps. "Now" copies fours-company/game.js sfx.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const fc = (v, f, at, dur, type, vol) => v.tone({ f, at, dur, type, vol, attack: 0.01 });

  window.SoundLab.addGame({
    id: "fours-company",
    name: "Four's Company",
    emoji: "🧩",
    accent: "#b49bff",
    accent2: "#ffd36b",
    blurb: "Finding groups of four words. Today's sounds are simple beeps, so here are some with more character.",
    events: [
      {
        id: "tap", name: "Word tapped", emoji: "👆",
        note: "Plays on every tap, so quiet and short is good.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's plain triangle beep", play: (v) => fc(v, 660, 0, 0.08, "triangle", 0.08) },
          { id: "tile-click", name: "Tile Click", desc: "A small wooden tile being picked up", play: (v) => v.bell({ f: N.E5, vol: 0.1, parts: INST.marimba, wet: 0.05 }) },
          { id: "paper-card", name: "Paper Card", desc: "A soft card flick", play: (v) => v.noise({ f: 2600, to: 1400, dur: 0.05, vol: 0.16, q: 0.9, attack: 0.002 }) },
          { id: "pop", name: "Little Pop", desc: "A round pop, like pressing a button", play: (v) => v.tone({ f: 420, to: 900, glide: 0.03, dur: 0.06, vol: 0.12, attack: 0.002 }) },
          { id: "kalimba-tap", name: "Kalimba Tap", desc: "One warm thumb-piano note", play: (v) => v.bell({ f: N.G4, vol: 0.12, parts: INST.kalimba, wet: 0.2 }) },
        ],
      },
      {
        id: "right", name: "Group found", emoji: "✅",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note triangle run", play: (v) => [523, 659, 784, 1047].forEach((f, i) => fc(v, f, i * 0.08, 0.22, "triangle", 0.09)) },
          { id: "four-bells", name: "Four Little Bells", desc: "One glock note for each word, landing together", play: (v) => [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.06, f: f * 0.75, vol: 0.06, parts: INST.glock, wet: 0.35 })) },
          { id: "click-together", name: "Click Together", desc: "Four tiles snap into a row, then a ting", play: (v) => { [0, 0.06, 0.12, 0.18].forEach((at, i) => v.bell({ at, f: N.C5 * (1 + i * 0.12), vol: 0.06, parts: INST.marimba, wet: 0.05 })); v.bell({ at: 0.28, f: N.G6, vol: 0.05, parts: INST.celesta, wet: 0.4 }); } },
          { id: "kalimba-group", name: "Kalimba Group", desc: "A warm four-note thumb-piano chord", play: (v) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.06, parts: INST.kalimba, wet: 0.3 })) },
          { id: "harp", name: "Harp Ripple", desc: "A quick, dreamy harp ripple", play: (v) => [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.04, f, vol: 0.07, parts: INST.harp, len: 0.6, wet: 0.4 })) },
        ],
      },
      {
        id: "wrong", name: "Not a group", emoji: "🙅",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low buzzy notes", play: (v) => { fc(v, 220, 0, 0.18, "square", 0.04); fc(v, 185, 0.12, 0.25, "square", 0.04); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two soft notes that step down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "shuffle", name: "Shuffle Back", desc: "The tiles slide back with a soft shuffle", play: (v) => v.noise({ f: 1400, to: 700, dur: 0.2, vol: 0.08, q: 0.8, attack: 0.03 }) },
          { id: "wood-nope", name: "Wood Knock", desc: "Two low hollow knocks, 'nope-nope'", play: (v) => [0, 0.11].forEach((at) => v.bell({ at, f: N.G3, vol: 0.06, parts: INST.marimba, wet: 0.1 })) },
          { id: "hmm", name: "Hmm?", desc: "A thinking 'hmm' that bends up like a question", play: (v) => v.tone({ f: 260, to: 330, glide: 0.25, dur: 0.3, vol: 0.09, type: "triangle", lp: 1200, vib: [5, 4] }) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🏆",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's seven-note triangle fanfare", play: (v) => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => fc(v, f, i * 0.11, 0.3, "triangle", 0.09)) },
          { id: "music-box-victory", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "sparkle-shower", name: "Sparkle Shower", desc: "A rain of twinkles over a soft chord", play: (v) => { [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.5 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA' with a roll", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
        ],
      },
    ],
  });
})();
