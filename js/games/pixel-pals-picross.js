/* Pixel Pals Picross (repo: pixel-pals-picross) - sound candidates.
 * "Now" copies pixel-pals-picross/js/sound.js (Sfx.fill, mark, clear, click, oops, line, pop, win),
 * called from js/play.js, js/select.js and js/common.js.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's Sfx.tone(freq, dur, { type, vol, delay, slideTo }): 10 ms attack, fade to the end
  const tone = (v, f, dur, o) => {
    o = o || {};
    v.tone({ at: o.delay || 0, f, to: o.slideTo || undefined, glide: dur, dur, type: o.type || "sine", vol: o.vol || 0.12, attack: 0.01 });
  };
  // a soft, rounded chiptune note: a square wave with its edges filed off
  const chip = (v, at, f, dur, vol) => v.tone({ at, f, dur, vol, type: "square", lp: 2200, attack: 0.006 });

  window.SoundLab.addGame({
    id: "pixel-pals-picross",
    name: "Pixel Pals Picross",
    emoji: "👾",
    group: "puzzle",
    repo: "pixel-pals-picross",
    accent: "#ff6b8b",
    accent2: "#7bd3c3",
    blurb: "Picross puzzles that turn into pixel pictures of fuzzy monster friends and snacks. Today's sounds are simple soft beeps, with a little pop-pop as the picture appears. No music.",
    events: [
      {
        id: "fill", name: "Square filled", emoji: "⬛",
        note: "Plays for every square you fill, so it repeats a lot. During a drag it steps up a little with each square (6 steps, then round again); this is the first.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft beep", play: (v) => tone(v, 520, 0.07, { type: "triangle", vol: 0.09 }) },
          { id: "soft-pixel", name: "Soft Pixel", desc: "A rounded little video-game blip", play: (v) => chip(v, 0, N.C6, 0.06, 0.04) },
          { id: "marshmallow", name: "Marshmallow Pop", desc: "A squishy, cute little 'pop'", play: (v) => v.tone({ f: 520, to: 980, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.002 }) },
          { id: "kalimba-step", name: "Kalimba Step", desc: "A warm thumb-piano note", play: (v) => v.bell({ f: N.C6, vol: 0.1, parts: INST.kalimba, len: 0.35 }) },
        ],
      },
      {
        id: "mark", name: "Square marked ✕", emoji: "✖️",
        note: "Plays when you mark a square as empty (every other square during a drag).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny buzzy blip", play: (v) => tone(v, 330, 0.05, { type: "square", vol: 0.03 }) },
          { id: "pencil-tick", name: "Pencil Tick", desc: "A quick little pencil scratch", play: (v) => v.noise({ f: 3800, to: 2800, dur: 0.035, vol: 0.08, q: 1.2, attack: 0.002 }) },
          { id: "tiny-tock", name: "Tiny Tock", desc: "A soft wooden tock", play: (v) => v.bell({ f: N.A5, vol: 0.09, parts: INST.marimba, len: 0.3 }) },
        ],
      },
      {
        id: "clear", name: "Square cleared", emoji: "⬜",
        note: "Plays when you clear a square (every other square during a drag).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft low beep (hard to hear on phones)", play: (v) => tone(v, 260, 0.05, { type: "sine", vol: 0.05 }) },
          { id: "eraser-rub", name: "Eraser Rub", desc: "A quick rub of an eraser", play: (v) => v.noise({ f: 2000, to: 1300, dur: 0.06, vol: 0.07, q: 0.8, attack: 0.01 }) },
          { id: "blip-down", name: "Blip Down", desc: "A tiny blip that steps down", play: (v) => v.tone({ f: 900, to: 650, glide: 0.04, dur: 0.05, vol: 0.06, attack: 0.003 }) },
        ],
      },
      {
        id: "oops", name: "Mistake", emoji: "💥",
        note: "Plays when you fill a square that should be empty (the board gives a small shake).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's falling buzz", play: (v) => tone(v, 220, 0.22, { type: "sawtooth", vol: 0.05, slideTo: 130 }) },
          { id: "uh-oh", name: "Uh-Oh Wobble", desc: "A wobbly, friendly 'uh-oh'", play: (v) => {
            v.tone({ f: N.A5, dur: 0.1, vol: 0.08, type: "triangle", lp: 1800, attack: 0.008 });
            v.tone({ at: 0.12, f: N.F5, to: N.D5, glide: 0.15, dur: 0.2, vol: 0.08, type: "triangle", lp: 1800, attack: 0.008, vib: [9, 10] });
          } },
          { id: "monster-hmm", name: "Monster Hmm", desc: "A fuzzy little monster going 'hmm?'", play: (v) => v.tone({ f: 620, to: 480, glide: 0.18, dur: 0.22, vol: 0.09, type: "triangle", lp: 1500, attack: 0.02, vib: [14, 18] }) },
          { id: "soft-boop", name: "Soft Boop", desc: "A gentle 'boop' bumping down", play: (v) => v.tone({ f: 760, to: 440, glide: 0.1, dur: 0.14, vol: 0.12, attack: 0.004 }) },
        ],
      },
      {
        id: "line", name: "Row or column done", emoji: "➖",
        note: "Plays when a row or column is complete.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two quick rising beeps", play: (v) => { tone(v, 784, 0.09, { type: "triangle", vol: 0.07 }); tone(v, 1046, 0.12, { type: "triangle", vol: 0.07, delay: 0.07 }); } },
          { id: "glock-ding", name: "Ding-Ding", desc: "Two bright little glockenspiel notes", play: (v) => { v.bell({ f: N.G6, vol: 0.06, parts: INST.glock, len: 0.6, wet: 0.25 }); v.bell({ at: 0.07, f: N.C7, vol: 0.05, parts: INST.glock, len: 0.7, wet: 0.25 }); } },
          { id: "coin-chime", name: "Pixel Coin", desc: "A soft video-game 'coin' sparkle", play: (v) => { chip(v, 0, N.B5, 0.06, 0.035); chip(v, 0.06, N.E6, 0.2, 0.035); } },
          { id: "kalimba-pair", name: "Kalimba Pair", desc: "Two happy thumb-piano notes", play: (v) => { v.bell({ f: N.G5, vol: 0.1, parts: INST.kalimba, wet: 0.2 }); v.bell({ at: 0.07, f: N.C6, vol: 0.1, parts: INST.kalimba, wet: 0.2 }); } },
        ],
      },
      {
        id: "reveal", name: "Picture appearing", emoji: "🖼️",
        note: "Little pops as the coloured picture pops in, square by square, before the win tune. A short run of them here; a big picture has more.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny rising beeps", play: (v) => { for (let d = 0; d < 9; d++) tone(v, 600 + (d % 12) * 55, 0.05, { type: "sine", vol: 0.04, delay: d * 0.09 }); } },
          { id: "bubble-pops", name: "Bubble Pops", desc: "A run of little bubbly pops", play: (v) => { for (let d = 0; d < 9; d++) v.tone({ at: d * 0.09, f: 600 + d * 50, to: (600 + d * 50) * 1.8, glide: 0.035, dur: 0.05, vol: 0.06, attack: 0.002 }); } },
          { id: "twinkle-pops", name: "Twinkle Pops", desc: "Twinkly bells, like pixels lighting up", play: (v) => [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7].forEach((f, d) => v.bell({ at: d * 0.09, f, vol: 0.03, parts: INST.glock, len: 0.3, wet: 0.3 })) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🎉",
        note: "Plays once when the whole picture has appeared.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's five-note beep run and a high note", play: (v) => {
            [523, 659, 784, 1046, 1318].forEach((f, i) => tone(v, f, 0.25, { type: "triangle", vol: 0.072, delay: i * 0.09 }));
            tone(v, 1568, 0.5, { type: "sine", vol: 0.048, delay: 0.5 });
          } },
          { id: "music-box", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "chiptune-party", name: "Pixel Party", desc: "A soft, happy video-game fanfare", play: (v) => {
            [[N.C6, 0, 0.08], [N.E6, 0.09, 0.08], [N.G6, 0.18, 0.08], [N.C7, 0.27, 0.12], [N.G6, 0.42, 0.08], [N.C7, 0.51, 0.45]].forEach(([f, at, dur]) => chip(v, at, f, dur, 0.035));
            v.bell({ at: 0.51, f: N.C7, vol: 0.03, parts: INST.glock, wet: 0.4 });
          } },
          { id: "kalimba-hooray", name: "Kalimba Hooray", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
        ],
      },
      {
        id: "click", name: "Button tap", emoji: "🔘",
        note: "Plays for menu buttons, picking a puzzle, changing the background and the sound toggle.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft beep", play: (v) => tone(v, 660, 0.05, { type: "triangle", vol: 0.06 }) },
          { id: "soft-tap", name: "Soft Tap", desc: "A gentle, rounded button tap", play: (v) => v.tone({ f: 900, to: 700, glide: 0.03, dur: 0.05, vol: 0.08, attack: 0.002 }) },
          { id: "wood-tick", name: "Wood Tick", desc: "A small wooden click", play: (v) => v.bell({ f: N.E6, vol: 0.08, parts: INST.marimba, len: 0.25 }) },
        ],
      },
    ],
  });
})();
