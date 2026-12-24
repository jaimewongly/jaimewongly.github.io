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
  const nowBlip = (v, f, at, dur, type, vol) => v.tone({ f, at, dur, type, vol, attack: 0.012 }); // the game's blip()

  // a single round bubble: a sine that swoops up fast and fades
  const bubble = (v, f, at, vol, len) => v.tone({ at, f, to: f * 2.6, glide: (len || 0.08) * 0.9, dur: len || 0.08, vol: vol || 0.16, attack: 0.004 });

  window.SoundLab.addGame({
    id: "double-bubble",
    name: "Double Bubble",
    emoji: "🐠",
    group: "puzzle",
    repo: "fins-and-frosting",
    accent: "#6cc8ff",
    accent2: "#ff8fb5",
    blurb: "Merges, slides and the new-friend sound are decided. Undo, game over and the win are still open.",
    events: [
      {
        id: "fish-merge", name: "Fish merge", emoji: "🐟", decided: true, levels: true,
        candidates: [
          { id: "now", now: true, name: "Water Droplet", desc: "Your pick, climbing one note per fish", play: (v) => v.tone({ f: 700 * v.k, to: 1500 * v.k, glide: 0.045, dur: 0.11, vol: 0.14, attack: 0.002, wet: 0.35 }) },
        ],
      },
      {
        id: "cupcake-merge", name: "Cupcake merge", emoji: "🧁", decided: true, levels: true,
        candidates: [
          { id: "now", now: true, name: "Wind Chime", desc: "Your pick, climbing one note per cupcake", play: (v) => [[N.E6, 0, 0.03], [N.G6, 0.055, 0.025], [N.C7, 0.12, 0.02]].forEach(([f, at, vol]) => v.bell({ at, f: f * v.k * 0.5, vol, parts: CHIME, attack: 0.015, len: 0.4, wet: 0.35 })) },
        ],
      },
      {
        id: "new-friend", name: "New friend", emoji: "💖", decided: true,
        candidates: [
          { id: "now", now: true, name: "Kalimba Hello", desc: "Your pick: three warm thumb-piano notes", play: (v) => [N.C5, N.D5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.14, parts: INST.kalimba, wet: 0.3 })) },
        ],
      },
      {
        id: "fish-slide", name: "Fish slide (no merge)", emoji: "🌊", decided: true,
        candidates: [
          { id: "now", now: true, name: "Water Swish", desc: "A soft swish of water", play: (v) => v.noise({ f: 500, to: 1400, q: 1.4, dur: 0.12, vol: 0.177, attack: 0.03, wet: 0.25 }) },
        ],
      },
      {
        id: "cupcake-slide", name: "Cupcake slide (no merge)", emoji: "📜", decided: true,
        candidates: [
          { id: "now", now: true, name: "Paper Swish", desc: "A soft swish of baking paper", play: (v) => v.noise({ f: 2200, to: 1200, q: 0.8, dur: 0.1, vol: 0.0872, attack: 0.03 }) },
        ],
      },
      {
        id: "undo", name: "Undo", emoji: "↩️",
        note: "Plays when you take a move back.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft blip", play: (v) => nowBlip(v, 400, 0, 0.08, "triangle", 0.06) },
          { id: "rewind-bubble", name: "Rewind Bubble", desc: "A little bubble sliding back down", play: (v) => v.tone({ f: 1300, to: 700, glide: 0.08, dur: 0.1, vol: 0.06, attack: 0.008, wet: 0.25 }) },
          { id: "tiny-whoosh", name: "Tiny Whoosh", desc: "A quick backwards whoosh", play: (v) => v.noise({ f: 2400, to: 900, q: 1.2, dur: 0.12, vol: 0.12, attack: 0.03 }) },
          { id: "tick-back", name: "Tick Back", desc: "Two soft clock ticks, going back", play: (v) => { v.tone({ f: 1400, dur: 0.03, vol: 0.05, type: "triangle", lp: 3000, attack: 0.001 }); v.tone({ at: 0.07, f: 1100, dur: 0.03, vol: 0.05, type: "triangle", lp: 3000, attack: 0.001 }); } },
        ],
      },
      {
        id: "game-over", name: "Game over", emoji: "💤",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three falling notes", play: (v) => [392, 330, 262].forEach((f, i) => nowBlip(v, f, i * 0.14, 0.2, "sine", 0.09)) },
          { id: "sleepy-bubbles", name: "Sleepy Bubbles", desc: "Three slow bubbles drifting down", play: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.2, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.13, attack: 0.008 })) },
          { id: "wind-down", name: "Music-Box Wind-Down", desc: "A music box slowing to a stop", play: (v) => [[N.E5, 0], [N.D5, 0.18], [N.C5, 0.4], [N.G4, 0.7]].forEach(([f, at], i) => v.bell({ at, f: f * (1 - i * 0.008), vol: 0.1, parts: INST.musicBox, wet: 0.3 })) },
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
        ],
      },
    ],
  });
})();
