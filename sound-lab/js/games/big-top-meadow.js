/* Big Top Meadow (repo: circus-tents) - sound candidates.
 * "Now" copies circus-tents/js/sound.js (pop, rustle, tick, chime, boop, calliope, pops, chuff, toot, whee),
 * as called from circus-tents/js/game.js.
 * The game sends everything through a soft 5 kHz low-pass, so "Now" tones carry lp: 5000.
 * The game's noise plays at a random speed (0.8-1.2x); here it uses a fixed 1x.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): exponential up over "attack", down to silence at "dur"; f1 glide lands at dur*0.8
  const T = (v, o) => v.tone({
    at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: (o.dur || 0.12) * 0.8,
    dur: o.dur || 0.12, vol: o.vol || 0.5, type: o.type || "sine", attack: o.attack || 0.008,
    vib: o.vib ? [6.2, o.f0 * o.vib] : undefined, lp: 5000,
  });
  // the game's noise(): attack is min(20 ms, 30% of dur)
  const Nz = (v, o) => v.noise({
    at: o.t || 0, dur: o.dur || 0.12, f: o.from || 2000, to: o.to && o.to !== o.from ? o.to : undefined,
    vol: o.vol || 0.05, q: o.q || 1, filter: o.type || "bandpass", attack: Math.min(0.02, (o.dur || 0.12) * 0.3),
  });
  const G = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, G4: 392, E4: 329.63, C4: 261.63 };

  const nowPops = (v, t, k) => { for (let i = 0; i < k; i++) Nz(v, { t: t + i * 0.07 + Math.random() * 0.04, dur: 0.04, from: 2600, to: 1800, vol: 0.06, q: 2 }); };
  const nowCalliope = (v, t) => {
    const tune = [["G5", 1], ["E5", 1], ["G5", 1], ["C6", 2], ["B5", 1], ["A5", 1], ["G5", 1], ["E5", 1], ["F5", 1], ["D5", 1], ["G5", 3], ["C6", 3]];
    const beat = 0.16;
    let at = t;
    tune.forEach(([nt, len]) => {
      T(v, { f0: G[nt], dur: beat * len * 0.95 + 0.06, vol: 0.075, type: "triangle", t: at, attack: 0.01, vib: 0.006 });
      T(v, { f0: G[nt] * 2, dur: beat * len * 0.6, vol: 0.02, t: at, attack: 0.01 });
      at += beat * len;
    });
    for (let b = 0; b < 6; b++) {
      T(v, { f0: b % 2 ? G.G4 / 2 : G.C4 / 2, dur: 0.16, vol: 0.09, type: "triangle", t: t + b * beat * 3, attack: 0.008 });
      T(v, { f0: G.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat, attack: 0.005 });
      T(v, { f0: G.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat * 2, attack: 0.005 });
    }
  };
  const nowChuff = (v, t, beats, gap, whistle) => {
    for (let i = 0; i < beats; i++) Nz(v, { t: t + i * (gap + (whistle ? 0 : i * 0.03)), dur: 0.12, from: 900, to: 500, vol: i % 2 ? 0.035 : 0.05, q: 0.6 });
    if (whistle) {
      T(v, { f0: 740, dur: 0.32, vol: 0.05, type: "triangle", t: t + 0.05, vib: 0.01 });
      T(v, { f0: 932, dur: 0.32, vol: 0.04, type: "triangle", t: t + 0.05, vib: 0.01 });
    }
  };
  const nowToot = (v, t) => {
    T(v, { f0: 740, dur: 0.2, vol: 0.05, type: "triangle", t, vib: 0.01 });
    T(v, { f0: 932, dur: 0.2, vol: 0.04, type: "triangle", t, vib: 0.01 });
    T(v, { f0: 740, dur: 0.42, vol: 0.05, type: "triangle", t: t + 0.26, vib: 0.012 });
    T(v, { f0: 932, dur: 0.42, vol: 0.04, type: "triangle", t: t + 0.26, vib: 0.012 });
    Nz(v, { t: t + 0.1, dur: 0.5, from: 3000, to: 1800, vol: 0.025, q: 0.5 });
  };

  window.SoundLab.addGame({
    id: "big-top-meadow",
    name: "Big Top Meadow",
    emoji: "🎪",
    group: "new",
    repo: "circus-tents",
    accent: "#ff7b6e",
    accent2: "#5ccbc0",
    blurb: "Pitching striped big-tops by the trees. Today: a pop for each tent, grassy rustles, a calliope waltz with popcorn when you win, and a little train parade.",
    events: [
      {
        id: "tent", name: "Put up a tent", emoji: "🎪",
        note: "Plays on every tent you place, so it repeats a lot. Also plays when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising pop with a tiny tick", play: (v) => { T(v, { f0: 520, f1: 980, dur: 0.09, vol: 0.22, attack: 0.004 }); T(v, { f0: 1400, dur: 0.06, vol: 0.04, type: "triangle", t: 0.03, attack: 0.002 }); } },
          { id: "canvas-flap", name: "Canvas Flap", desc: "A soft whump as the striped canvas goes up", play: (v) => { v.noise({ f: 900, to: 2200, dur: 0.08, vol: 0.2, q: 1.2, attack: 0.008 }); v.tone({ at: 0.02, f: 660, to: 1000, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.004 }); } },
          { id: "calliope-pip", name: "Calliope Pip", desc: "One cheerful note from a steam organ", play: (v) => { v.tone({ f: N.G5, dur: 0.12, vol: 0.12, type: "triangle", attack: 0.006, vib: [6.2, 5], lp: 4000 }); v.tone({ f: N.G6, dur: 0.08, vol: 0.03, attack: 0.006 }); } },
          { id: "popcorn-pop", name: "Popcorn Pop", desc: "A single fluffy popcorn kernel popping", play: (v) => { v.noise({ f: 2400, to: 1500, dur: 0.04, vol: 0.2, q: 2, attack: 0.001 }); v.tone({ f: 700, to: 1300, glide: 0.03, dur: 0.05, vol: 0.08, attack: 0.002 }); } },
        ],
      },
      {
        id: "grass", name: "Mark grass", emoji: "🌱",
        note: "Plays when you mark a square as grass, at most every 60 ms on a long drag. Also ripples across empty squares after a win.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft grassy rustle", play: (v) => Nz(v, { dur: 0.11, from: 3800, to: 2400, vol: 0.05, q: 0.8 }) },
          { id: "tuft", name: "Little Tuft", desc: "A tiny brush of grass, softer and shorter", play: (v) => v.noise({ f: 4200, to: 3000, dur: 0.07, vol: 0.11, q: 1, attack: 0.01 }) },
          { id: "dewdrop", name: "Dewdrop", desc: "A rustle with a drop of dew", play: (v) => { v.noise({ f: 3600, to: 2600, dur: 0.08, vol: 0.08, q: 0.9, attack: 0.01 }); v.tone({ at: 0.02, f: 1300, to: 1900, glide: 0.04, dur: 0.06, vol: 0.03, attack: 0.004 }); } },
          { id: "sprout", name: "Sprout", desc: "A tiny upward sprout of a note", play: (v) => v.tone({ f: 900, to: 1400, glide: 0.06, dur: 0.08, vol: 0.06, type: "triangle", attack: 0.01, lp: 3000 }) },
        ],
      },
      {
        id: "clear", name: "Clear a square / undo", emoji: "↩️",
        note: "Plays when you clear a square, press undo, or restart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high tick", play: (v) => T(v, { f0: 1500, dur: 0.035, vol: 0.06, type: "triangle", attack: 0.002 }) },
          { id: "peg-pull", name: "Tent Peg", desc: "A little peg popping out of the ground", play: (v) => v.tone({ f: 1100, to: 700, glide: 0.04, dur: 0.06, vol: 0.09, attack: 0.002 }) },
          { id: "wood-tock", name: "Wooden Tock", desc: "A soft wooden tock, like a toy block", play: (v) => v.bell({ f: N.E6, vol: 0.06, parts: INST.marimba, len: 0.3 }) },
        ],
      },
      {
        id: "ticket", name: "Clue ticket turns green", emoji: "🎟️",
        note: "Plays when a row or column number becomes right (with mistake hints on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft two-note ding", play: (v) => { T(v, { f0: G.E5 * 2, dur: 0.42, vol: 0.07, type: "triangle", t: 0.05 }); T(v, { f0: G.G5 * 2, dur: 0.5, vol: 0.065, type: "triangle", t: 0.12 }); } },
          { id: "ticket-punch", name: "Ticket Punch", desc: "A click of the punch and a bright ding", play: (v) => { v.noise({ f: 3000, dur: 0.025, vol: 0.12, q: 2, attack: 0.001 }); v.bell({ at: 0.04, f: N.E6, vol: 0.08, parts: INST.glock, len: 0.6, wet: 0.3 }); } },
          { id: "ring-ding", name: "Ringmaster Bell", desc: "Two quick little bell rings", play: (v) => [[N.C6, 0], [N.G6, 0.08]].forEach(([f, at]) => v.bell({ at, f, vol: 0.07, parts: INST.triangle, len: 0.5, wet: 0.3 })) },
        ],
      },
      {
        id: "touch", name: "Tents touching (mistake)", emoji: "😬",
        note: "Plays when two tents end up next to each other (with mistake hints on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low soft 'boop'", play: (v) => T(v, { f0: 240, f1: 190, t: 0.05, dur: 0.24, vol: 0.2, attack: 0.02 }) },
          { id: "honk", name: "Clown Honk", desc: "A small, silly bicycle-horn honk", play: (v) => { v.tone({ f: 520, to: 470, glide: 0.15, dur: 0.18, vol: 0.06, type: "square", lp: 1800, attack: 0.01 }); v.tone({ f: 780, to: 700, glide: 0.15, dur: 0.18, vol: 0.03, type: "triangle", attack: 0.01 }); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "A gentle two-note 'uh-oh'", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.12, type: "triangle", lp: 2000, attack: 0.01 }); v.tone({ at: 0.14, f: N.C5, to: N.B4, glide: 0.15, dur: 0.22, vol: 0.12, type: "triangle", lp: 2000, attack: 0.01 }); } },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🍿",
        note: "Plays once per puzzle. Today it's three bursts of popcorn and a 2.7-second calliope waltz.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's popcorn and calliope waltz", play: (v) => { nowPops(v, 0.05, 12); nowPops(v, 0.6, 10); nowPops(v, 1.1, 8); nowCalliope(v, 0.25); } },
          { id: "ta-da", name: "Ta-Da!", desc: "A short steam-organ 'ta-da' with popcorn", play: (v) => { [[N.G5, 0, 0.12], [N.C6, 0.14, 0.12], [N.E6, 0.28, 0.12], [N.G6, 0.42, 0.6]].forEach(([f, at, d]) => { v.tone({ at, f, dur: d + 0.06, vol: 0.09, type: "triangle", vib: [6.2, f * 0.008], lp: 4000, attack: 0.01, wet: 0.2 }); v.tone({ at, f: f * 2, dur: d, vol: 0.02, attack: 0.01 }); }); for (let i = 0; i < 8; i++) v.noise({ at: 0.5 + i * 0.08 + Math.random() * 0.03, f: 2600, to: 1800, dur: 0.04, vol: 0.12, q: 2, attack: 0.002 }); } },
          { id: "big-top-bells", name: "Big Top Bells", desc: "A merry run of bells under the tent", play: (v) => { [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.08, parts: INST.glock, wet: 0.35 })); [N.E6, N.G6, N.C7].forEach((f) => v.bell({ at: 0.45, f, vol: 0.06, parts: INST.softBell, len: 0.6, wet: 0.4 })); } },
          { id: "music-box-waltz", name: "Music-Box Waltz", desc: "A short tinkly waltz, like a circus toy", play: (v) => [[N.G5, 0], [N.E5, 0.16], [N.G5, 0.32], [N.C6, 0.48], [N.B5, 0.8], [N.D6, 0.96], [N.C6, 1.12]].forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.3 })) },
        ],
      },
      {
        id: "parade", name: "Train parade", emoji: "🚂",
        note: "Plays after a win while the little train chugs across (about 3 seconds of chuffs here; in the game it's longer).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft chuffs and a whistle", play: (v) => nowChuff(v, 0, 10, 0.3, true) },
          { id: "toy-train", name: "Toy Train", desc: "Lighter chuffs with a tiny clickety-clack", play: (v) => { for (let i = 0; i < 10; i++) { v.noise({ at: i * 0.3, f: 1400, to: 900, dur: 0.1, vol: i % 2 ? 0.07 : 0.1, q: 0.8, attack: 0.02 }); v.noise({ at: i * 0.3 + 0.15, f: 3200, dur: 0.02, vol: 0.05, q: 3, attack: 0.001 }); } [N.A5, N.Db6].forEach((f) => v.tone({ at: 0.05, f, dur: 0.32, vol: 0.04, type: "triangle", vib: [6.2, 8] })); } },
          { id: "steam-organ", name: "Parade Organ", desc: "Chuffs with a little oom-pah tune riding along", play: (v) => { for (let i = 0; i < 10; i++) v.noise({ at: i * 0.3, f: 1100, to: 700, dur: 0.1, vol: 0.06, q: 0.7, attack: 0.02 }); [N.C5, N.E5, N.G5, N.E5, N.F5, N.D5, N.G5, N.C6].forEach((f, i) => v.tone({ at: 0.1 + i * 0.36, f: f * 2, dur: 0.22, vol: 0.05, type: "triangle", vib: [6.2, 6], lp: 4000 })); } },
        ],
      },
      {
        id: "toot", name: "Train parks / drives off", emoji: "🚋",
        note: "Plays when the parade train parks, and again with slowing chuffs when it drives away.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two-tone toot and a hiss of steam", play: (v) => nowToot(v, 0) },
          { id: "choo-choo", name: "Choo-Choo", desc: "A brighter, cheerier toy whistle", play: (v) => { [0, 0.24].forEach((at, i) => [N.E6, N.G6].forEach((f) => v.tone({ at, f, dur: i ? 0.38 : 0.18, vol: 0.04, type: "triangle", vib: [6.2, 10], lp: 4000, attack: 0.02 }))); v.noise({ at: 0.1, f: 3200, to: 2000, dur: 0.45, vol: 0.05, q: 0.6, attack: 0.05 }); } },
          { id: "bell-ding", name: "Station Bell", desc: "Ding-ding! The little station bell", play: (v) => [0, 0.18].forEach((at) => v.bell({ at, f: N.A6, vol: 0.08, parts: INST.triangle, len: 0.7, wet: 0.35 })) },
        ],
      },
      {
        id: "balloons", name: "Balloons button", emoji: "🎈",
        note: "Plays when you tap the balloon button.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three soft rising 'whee's", play: (v) => { for (let i = 0; i < 3; i++) T(v, { f0: 420 + i * 90, f1: 820 + i * 140, dur: 0.34, vol: 0.05, type: "triangle", t: i * 0.11, attack: 0.02, vib: 0.01 }); } },
          { id: "float-away", name: "Float Away", desc: "Airy whistles drifting up and up", play: (v) => { for (let i = 0; i < 3; i++) v.tone({ at: i * 0.12, f: 700 + i * 120, to: 1400 + i * 200, glide: 0.35, dur: 0.4, vol: 0.04, attack: 0.05, vib: [5, 8], wet: 0.4 }); } },
          { id: "balloon-bounce", name: "Balloon Bounce", desc: "Rubbery squeaks as the balloons bob off", play: (v) => [0, 0.1, 0.2].forEach((at, i) => v.tone({ at, f: 800 + i * 150, to: 1100 + i * 200, glide: 0.06, dur: 0.1, vol: 0.06, type: "triangle", vib: [22, 30], lp: 3000 })) },
        ],
      },
    ],
  });
})();
