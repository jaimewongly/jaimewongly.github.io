/* Little Lagoons (repo: little-lagoons) - sound candidates.
 * "Now" copies little-lagoons/js/game.js sound(kind) (its note() helper: 10 ms attack, fade to the end).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's note(f, t, d, type, vol)
  const note = (v, f, at, dur, type, vol) => v.tone({ at, f, dur, type: type || "sine", vol: vol || 0.12, attack: 0.01 });
  // a steel-drum-ish bell: strong octave, a little bright ring
  const PAN = [[1, 1, 0.6], [2, 0.45, 0.35], [3.9, 0.12, 0.12]];

  window.SoundLab.addGame({
    id: "little-lagoons",
    name: "Little Lagoons",
    emoji: "🏝️",
    group: "puzzle",
    repo: "little-lagoons",
    accent: "#5cc3cf",
    accent2: "#f47a55",
    blurb: "Islands and pools, cheered on by Coco the crab. Today's sounds are small soft beeps for each tap and a little tune when you win. No music.",
    events: [
      {
        id: "sea", name: "Square turned to sea", emoji: "🌊",
        note: "Plays when you tap (or start dragging) to make sea, the most common move.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two soft falling beeps", play: (v) => { note(v, 520, 0, 0.12, "sine", 0.08); note(v, 390, 0.04, 0.14, "sine", 0.06); } },
          { id: "water-drop", name: "Water Drop", desc: "A round little 'plip' of water", play: (v) => v.tone({ f: 650, to: 1500, glide: 0.05, dur: 0.1, vol: 0.13, attack: 0.002, wet: 0.3 }) },
          { id: "tiny-splash", name: "Tiny Splash", desc: "A small splash in the lagoon", play: (v) => {
            v.noise({ f: 2600, to: 1200, dur: 0.1, vol: 0.12, q: 0.9, attack: 0.003 });
            v.tone({ f: 800, to: 1300, glide: 0.04, dur: 0.06, vol: 0.06, attack: 0.002 });
          } },
          { id: "wave-lap", name: "Wave Lap", desc: "A gentle wave lapping at the sand", play: (v) => {
            v.noise({ f: 1100, to: 2200, glide: 0.06, dur: 0.14, vol: 0.12, q: 0.7, attack: 0.03 });
            v.tone({ f: 700, to: 560, dur: 0.12, vol: 0.04, attack: 0.02 });
          } },
        ],
      },
      {
        id: "dot", name: "Island dot placed", emoji: "🏖️",
        note: "Plays when a tap (or right-click / long-press) drops an island dot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's single bright beep", play: (v) => note(v, 880, 0, 0.08, "triangle", 0.07) },
          { id: "sand-pat", name: "Sand Pat", desc: "A soft pat on warm sand", play: (v) => {
            v.noise({ f: 3200, dur: 0.05, vol: 0.1, q: 0.7, attack: 0.002 });
            v.tone({ f: 900, to: 700, dur: 0.05, vol: 0.04, attack: 0.002 });
          } },
          { id: "shell-tap", name: "Shell Tap", desc: "A tiny tap on a seashell", play: (v) => v.bell({ f: N.A6, vol: 0.06, parts: INST.glock, len: 0.25, wet: 0.2 }) },
          { id: "coconut-tok", name: "Coconut Tok", desc: "A hollow little coconut knock", play: (v) => v.bell({ f: N.D6, vol: 0.12, parts: INST.marimba, len: 0.4 }) },
        ],
      },
      {
        id: "clear", name: "Square cleared", emoji: "⬜",
        note: "Plays when a tap cycles a square back to blank.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's very soft low beep (hard to hear on phones)", play: (v) => note(v, 300, 0, 0.06, "sine", 0.04) },
          { id: "sand-sweep", name: "Sand Sweep", desc: "A quick brush of sand away", play: (v) => v.noise({ f: 2500, to: 1400, dur: 0.07, vol: 0.08, q: 0.8, attack: 0.008 }) },
          { id: "bubble-pop", name: "Bubble Pop", desc: "A tiny bubble popping", play: (v) => v.tone({ f: 900, to: 600, glide: 0.04, dur: 0.05, vol: 0.06, attack: 0.002 }) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🦀",
        note: "Plays once when the puzzle is solved and the islands come alive.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's six-note beepy tune", play: (v) => [523, 659, 784, 1047, 784, 1047].forEach((f, n) => note(v, f, n * 0.11, 0.3, "triangle", 0.1)) },
          { id: "steel-drum", name: "Steel Drum Tune", desc: "A sunny island tune on steel drums", play: (v) => [[N.C5, 0], [N.E5, 0.11], [N.G5, 0.22], [N.C6, 0.33], [N.G5, 0.5], [N.C6, 0.61]].forEach(([f, at]) => v.bell({ at, f, vol: 0.12, parts: PAN, wet: 0.3 })) },
          { id: "seashell-chimes", name: "Seashell Chimes", desc: "A wave rolls in and shell chimes ring", play: (v) => {
            v.noise({ f: 1200, to: 2400, dur: 0.5, vol: 0.06, q: 0.6, attack: 0.2 });
            [N.E6, N.G6, N.C7, N.E7, N.G6, N.C7].forEach((f, i) => v.bell({ at: 0.15 + i * 0.1, f, vol: 0.05, parts: INST.chime, wet: 0.45 }));
          } },
          { id: "coco-cheer", name: "Coco's Cheer", desc: "A bouncy marimba hooray with a happy click", play: (v) => {
            [N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.13, parts: INST.marimba, wet: 0.2 }));
            [0.36, 0.44].forEach((at) => v.noise({ at, f: 3000, dur: 0.02, vol: 0.06, q: 3, attack: 0.001 }));
            [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 0.52, f, vol: 0.09, parts: INST.marimba, wet: 0.3 }));
          } },
        ],
      },
    ],
  });
})();
