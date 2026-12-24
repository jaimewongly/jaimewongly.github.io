/* Fish Tanks (repo: aquarium-puzzle) - sound candidates.
 * "Now" copies aquarium-puzzle/js/sound.js (fill, drain, plip, chime, boop, tick, sparkle, bubbles),
 * as called from aquarium-puzzle/js/game.js.
 * The game sends everything through a soft 5.2 kHz low-pass, so "Now" tones carry lp: 5200.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): exponential up over "attack", down to silence at "dur"; f1 glide lands at dur*0.8
  const T = (v, o) => v.tone({
    at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: (o.dur || 0.12) * 0.8,
    dur: o.dur || 0.12, vol: o.vol || 0.5, type: o.type || "sine", attack: o.attack || 0.008, lp: 5200,
  });
  // the game's swish(): band-passed noise, 40 ms swell
  const swish = (v, o) => v.noise({ at: o.t || 0, dur: o.dur || 0.3, f: o.from || 700, to: o.to || 1400, vol: o.vol || 0.12, q: o.q || 1.2, attack: 0.04 });
  const glug = (v, f, t, vol) => T(v, { f0: f, f1: f * 1.7, t, dur: 0.11, vol: vol || 0.32, attack: 0.006 });

  const nowFill = (v, height, rows) => {
    const base = 230 + 320 * height, n = Math.min(4, Math.max(1, rows));
    swish(v, { dur: 0.18 + n * 0.08, from: 500 + 500 * height, to: 1100 + 700 * height, vol: 0.08 });
    for (let i = 0; i < n; i++) glug(v, base * Math.pow(1.12, i), 0.03 + i * 0.085, 0.3);
  };
  const nowDrain = (v, rows) => {
    const n = Math.min(3, Math.max(1, rows));
    swish(v, { dur: 0.3, from: 1200, to: 380, vol: 0.07, q: 2 });
    for (let i = 0; i < n; i++) T(v, { f0: 520 / Math.pow(1.15, i), f1: 300 / Math.pow(1.15, i), t: i * 0.09, dur: 0.14, vol: 0.22 });
  };
  const bubble = (v, f, at, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.004, wet: 0.2 });

  window.SoundLab.addGame({
    id: "fish-tanks",
    name: "Fish Tanks",
    emoji: "🐟",
    group: "new",
    repo: "aquarium-puzzle",
    accent: "#2f9fb0",
    accent2: "#8fdde6",
    blurb: "Filling tanks with water so the fish can swim. Today: a splash and glugs as water pours in, little plips for air marks, a sparkly win and bubbles as the fish swim home.",
    events: [
      {
        id: "fill", name: "Pour water in", emoji: "💧",
        note: "Plays on every pour, so it repeats a lot. Higher up the board it plays higher, with one glug per row poured (up to 4). Shown here: halfway up, 2 rows.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's splash with two rising glugs", play: (v) => nowFill(v, 0.5, 2) },
          { id: "pour", name: "Gentle Pour", desc: "A soft pour, with one bright bubble on top", play: (v) => { v.noise({ f: 900, to: 1800, dur: 0.14, vol: 0.12, q: 1.4, attack: 0.02, wet: 0.2 }); bubble(v, 620, 0.04, 0.12); } },
          { id: "bloop-bloop", name: "Bloop Bloop", desc: "Two round bubbles, quick and cheerful", play: (v) => { bubble(v, 600, 0, 0.14); bubble(v, 760, 0.07, 0.12); } },
          { id: "water-drop", name: "Water Drop", desc: "One clear drop falling into the tank", play: (v) => v.tone({ f: 800, to: 1700, glide: 0.04, dur: 0.1, vol: 0.14, attack: 0.002, wet: 0.35 }) },
        ],
      },
      {
        id: "drain", name: "Let water out", emoji: "🫗",
        note: "Plays when you lower the water in a tank (one gulp per row, up to 3), and on restart. Shown here: 1 row.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's falling swish and a low gulp", play: (v) => nowDrain(v, 1) },
          { id: "plug-pull", name: "Plug Pull", desc: "A little swirly gurgle going down", play: (v) => { v.noise({ f: 1800, to: 700, dur: 0.16, vol: 0.12, q: 2, attack: 0.02 }); v.tone({ at: 0.02, f: 900, to: 600, glide: 0.08, dur: 0.1, vol: 0.08, attack: 0.006, vib: [30, 40] }); } },
          { id: "sink-down", name: "Sink Down", desc: "A soft bubble sinking downward", play: (v) => v.tone({ f: 1100, to: 650, glide: 0.08, dur: 0.11, vol: 0.12, attack: 0.004, wet: 0.25 }) },
        ],
      },
      {
        id: "air", name: "Mark air", emoji: "🫧",
        note: "Plays when you mark a square as air, softer while you drag across more squares. Also plays when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick little rising 'plip'", play: (v) => T(v, { f0: 1250, f1: 1700, dur: 0.06, vol: 0.2, attack: 0.004 }) },
          { id: "tiny-bubble", name: "Tiny Bubble", desc: "A wee bubble popping at the top", play: (v) => { v.tone({ f: 1400, to: 2200, glide: 0.03, dur: 0.04, vol: 0.12, attack: 0.003 }); v.noise({ at: 0.03, f: 3500, dur: 0.015, vol: 0.06, q: 2, attack: 0.001 }); } },
          { id: "glass-tap", name: "Glass Tap", desc: "A gentle tap on the tank glass", play: (v) => v.bell({ f: N.A6, vol: 0.08, parts: INST.glock, len: 0.25 }) },
        ],
      },
      {
        id: "clue-ok", name: "Number satisfied", emoji: "✨",
        note: "Plays shortly after a move that makes a row or column number exactly right.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft two-note ding", play: (v) => { T(v, { f0: 1046.5, dur: 0.5, vol: 0.14, type: "triangle", t: 0.02 }); T(v, { f0: 1318.5, dur: 0.6, vol: 0.12, type: "triangle", t: 0.09 }); } },
          { id: "shell-chime", name: "Seashell Chime", desc: "Two little bells, like shells clinking", play: (v) => [[N.E6, 0], [N.A6, 0.07]].forEach(([f, at]) => v.bell({ at, f, vol: 0.09, parts: INST.chime, len: 0.6, wet: 0.35 })) },
          { id: "bubble-ding", name: "Bubble Ding", desc: "A bubble rises and rings a tiny bell", play: (v) => { bubble(v, 700, 0, 0.1); v.bell({ at: 0.06, f: N.C7, vol: 0.06, parts: INST.celesta, wet: 0.4 }); } },
        ],
      },
      {
        id: "over", name: "Too much water (mistake)", emoji: "😵",
        note: "Plays shortly after a move that puts too much water in a row or column.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low soft 'boop'", play: (v) => T(v, { f0: 240, f1: 190, dur: 0.22, vol: 0.22, attack: 0.02 }) },
          { id: "fish-frown", name: "Puzzled Fish", desc: "A wobbly 'blub?' from a confused fish", play: (v) => v.tone({ f: 620, to: 480, glide: 0.18, dur: 0.22, vol: 0.12, type: "triangle", lp: 1800, attack: 0.02, vib: [9, 18] }) },
          { id: "slosh", name: "Slosh", desc: "A soft slosh of water spilling over", play: (v) => { v.noise({ f: 1400, to: 600, dur: 0.22, vol: 0.14, q: 1.4, attack: 0.03 }); v.tone({ at: 0.04, f: 700, to: 500, glide: 0.1, dur: 0.12, vol: 0.06, attack: 0.01 }); } },
        ],
      },
      {
        id: "undo", name: "Undo", emoji: "↩️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high tick", play: (v) => T(v, { f0: 1900, dur: 0.035, vol: 0.08, type: "triangle", attack: 0.002 }) },
          { id: "back-bubble", name: "Back Bubble", desc: "A tiny bubble going the other way", play: (v) => v.tone({ f: 1500, to: 1000, glide: 0.04, dur: 0.05, vol: 0.1, attack: 0.003 }) },
          { id: "pebble", name: "Pebble", desc: "A small pebble tap on the gravel", play: (v) => v.bell({ f: N.E6, vol: 0.07, parts: INST.marimba, len: 0.3 }) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🎉",
        note: "Plays once per puzzle.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising sparkle run and a shimmer", play: (v) => { [783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 2093].forEach((f, i) => T(v, { f0: f, dur: 0.45, vol: 0.11, type: "triangle", t: i * 0.075 })); swish(v, { t: 0.05, dur: 0.6, from: 2500, to: 5000, vol: 0.04, q: 0.8 }); } },
          { id: "bubble-fanfare", name: "Bubble Fanfare", desc: "A happy run of bubbles and bells", play: (v) => { [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => { bubble(v, f * 0.6, i * 0.1, 0.07); v.bell({ at: i * 0.1 + 0.02, f, vol: 0.07, parts: INST.glock, wet: 0.35 }); }); v.bell({ at: 0.5, f: N.E7, vol: 0.05, parts: INST.chime, wet: 0.45 }); } },
          { id: "underwater-harp", name: "Underwater Harp", desc: "A dreamy, wavy harp sweep", play: (v) => [N.C5, N.E5, N.G5, N.B5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.1, parts: INST.harp, wet: 0.5 })) },
          { id: "music-box-sea", name: "Music-Box Sea", desc: "A little seaside tune on a music box", play: (v) => [[N.G5, 0], [N.C6, 0.14], [N.E6, 0.28], [N.D6, 0.42], [N.G6, 0.6]].forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 })) },
        ],
      },
      {
        id: "fish", name: "Fish swim in", emoji: "🐠",
        note: "Plays after the win as the fish swim into the full tanks: 2-3 bubbles per fish, one fish after another (4 fish shown here).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft glugs, a few for each fish", play: (v) => { for (let k = 0; k < 4; k++) { const t = k * 0.22 + 0.15 * (k % 2), n = 2 + (k % 2); for (let i = 0; i < n; i++) glug(v, 700 + Math.random() * 600, t + i * 0.12 + Math.random() * 0.04, 0.16); } } },
          { id: "tiny-bubbles", name: "Tiny Bubbles", desc: "Lighter, smaller bubbles trailing behind", play: (v) => { for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) bubble(v, 900 + Math.random() * 700, k * 0.24 + i * 0.07 + Math.random() * 0.02, 0.06); } },
          { id: "fish-hello", name: "Fish Hello", desc: "A little bubble and a kalimba 'hi' per fish", play: (v) => [N.C6, N.E6, N.G6, N.C7].forEach((f, k) => { bubble(v, 800, k * 0.25, 0.07); v.bell({ at: k * 0.25 + 0.05, f: f * 0.5, vol: 0.1, parts: INST.kalimba, wet: 0.3 }); }) },
        ],
      },
    ],
  });
})();
