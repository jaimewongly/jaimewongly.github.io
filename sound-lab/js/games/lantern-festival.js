/* Lantern Festival (repo: lantern-festival) - sound candidates.
 * "Now" copies lantern-festival/js/sound.js (pomf, unpomf, tick, boop, chime, wave, twinkle, firework, whoosh),
 * as called from lantern-festival/js/game.js.
 * The game sends everything through a soft 5 kHz low-pass, so "Now" tones carry lp: 5000.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): exponential up over "attack", down to silence at "dur"; f1 glide lands at dur*0.8
  const T = (v, o) => v.tone({
    at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: (o.dur || 0.12) * 0.8,
    dur: o.dur || 0.12, vol: o.vol || 0.5, type: o.type || "sine", attack: o.attack || 0.008, lp: 5000,
  });
  // the game's noise(): low-pass by default, attack is min(20 ms, 30% of dur)
  const Nz = (v, o) => {
    const dur = o.dur || 0.15, from = o.from || 600, to = o.to || 300;
    v.noise({ at: o.t || 0, dur, f: from, to: to !== from ? to : undefined, vol: o.vol || 0.1, q: o.q || 0.8, filter: o.type || "lowpass", attack: Math.min(0.02, dur * 0.3) });
  };
  const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const nowTwinkle = (v, t, f) => {
    T(v, { f0: f, dur: 0.3, vol: 0.045, type: "triangle", attack: 0.003, t });
    T(v, { f0: f * 2, dur: 0.12, vol: 0.012, attack: 0.003, t });
  };
  const nowWave = (v) => {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => T(v, { f0: f, dur: 0.6, vol: 0.075, type: "triangle", t: i * 0.11 }));
    Nz(v, { dur: 0.9, from: 700, to: 3000, vol: 0.03, q: 0.7, type: "bandpass" });
  };

  window.SoundLab.addGame({
    id: "lantern-festival",
    name: "Lantern Festival",
    emoji: "🏮",
    group: "new",
    repo: "lantern-festival",
    accent: "#ffd95a",
    accent2: "#d8634f",
    blurb: "Lighting sleepy paper lanterns on a night of the festival. Today: a soft paper 'pomf' for each lantern, little chimes, and a win with twinkles, sky lanterns and far-off fireworks.",
    events: [
      {
        id: "light", name: "Light a lantern", emoji: "🏮",
        note: "Plays on every lantern you place, so it repeats a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's paper 'pomf' and a warm chime", play: (v) => {
            Nz(v, { dur: 0.16, from: 900, to: 220, vol: 0.32, q: 0.6 });
            T(v, { f0: 150, f1: 95, dur: 0.14, vol: 0.18, attack: 0.006 });
            T(v, { f0: 784, dur: 0.5, vol: 0.075, type: "triangle", t: 0.05 });
            T(v, { f0: 1175, dur: 0.42, vol: 0.04, type: "triangle", t: 0.08 });
          } },
          { id: "paper-glow", name: "Paper Glow", desc: "A papery puff, then a soft warm glow note", play: (v) => { v.noise({ f: 1800, to: 900, dur: 0.07, vol: 0.14, q: 0.9, attack: 0.006 }); v.bell({ at: 0.03, f: N.G5, vol: 0.09, parts: INST.kalimba, len: 0.6, wet: 0.3 }); } },
          { id: "match-flick", name: "Little Flame", desc: "A tiny match strike and a candle catching", play: (v) => { v.noise({ f: 3500, to: 2200, dur: 0.04, vol: 0.12, q: 1.5, attack: 0.002 }); v.noise({ at: 0.03, f: 1200, to: 1800, dur: 0.1, vol: 0.08, q: 0.8, attack: 0.02 }); v.tone({ at: 0.04, f: N.D6, dur: 0.12, vol: 0.04, type: "triangle", attack: 0.01 }); } },
          { id: "wind-chime", name: "Festival Chime", desc: "One soft wind-chime note in the night", play: (v) => v.bell({ f: N.A5, vol: 0.08, parts: INST.chime, len: 0.6, attack: 0.008, wet: 0.4 }) },
        ],
      },
      {
        id: "unlight", name: "Take a lantern down", emoji: "💨",
        note: "Plays when you remove a lantern, and when you restart the board.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quieter, falling 'pomf'", play: (v) => { Nz(v, { dur: 0.12, from: 500, to: 180, vol: 0.18, q: 0.6 }); T(v, { f0: 520, f1: 390, dur: 0.18, vol: 0.05, type: "triangle" }); } },
          { id: "blow-out", name: "Blow Out", desc: "A little puff, like blowing out a candle", play: (v) => v.noise({ f: 1600, to: 700, dur: 0.12, vol: 0.12, q: 0.7, attack: 0.015 }) },
          { id: "sleepy-sigh", name: "Sleepy Sigh", desc: "A soft falling note, the lantern dozes off", play: (v) => v.tone({ f: N.E5, to: N.B4, glide: 0.12, dur: 0.15, vol: 0.08, type: "triangle", lp: 2500, attack: 0.01 }) },
        ],
      },
      {
        id: "dot", name: "Dot / undo", emoji: "•",
        note: "Plays when you mark or clear a dot (also while dragging dots), on undo, and when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high tick", play: (v) => T(v, { f0: 1650, dur: 0.035, vol: 0.07, type: "triangle", attack: 0.002 }) },
          { id: "pebble", name: "Pebble", desc: "A tiny stone tap on the path", play: (v) => v.bell({ f: N.G6, vol: 0.05, parts: INST.marimba, len: 0.25 }) },
          { id: "paper-tap", name: "Paper Tap", desc: "A soft tap on rice paper", play: (v) => v.noise({ f: 2600, dur: 0.03, vol: 0.12, q: 1.6, attack: 0.002 }) },
        ],
      },
      {
        id: "conflict", name: "Lanterns see each other (mistake)", emoji: "😳",
        note: "Plays when two lanterns shine on each other, or a number gets too many (with marks on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low soft 'boop'", play: (v) => T(v, { f0: 220, f1: 175, t: 0.07, dur: 0.26, vol: 0.2, attack: 0.02 }) },
          { id: "squint", name: "Too Bright", desc: "A gentle wobbly 'hmm', like a sleepy squint", play: (v) => v.tone({ f: N.D5, to: N.Bb4, glide: 0.2, dur: 0.26, vol: 0.1, type: "triangle", lp: 1800, attack: 0.02, vib: [7, 6] }) },
          { id: "low-gong", name: "Little Gong", desc: "A small, soft temple gong", play: (v) => { v.bell({ f: N.C5, vol: 0.08, parts: [[1, 1, 0.5], [1.48, 0.5, 0.35], [2.2, 0.3, 0.2]], attack: 0.01, wet: 0.3 }); } },
        ],
      },
      {
        id: "number-ok", name: "Number satisfied", emoji: "✨",
        note: "Plays when a numbered block gets exactly enough lanterns (with marks on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's single soft high ding", play: (v) => T(v, { f0: 1568, dur: 0.4, vol: 0.05, type: "triangle", t: 0.12 }) },
          { id: "two-chimes", name: "Two Chimes", desc: "Two little bells, one after the other", play: (v) => [[N.E6, 0], [N.A6, 0.07]].forEach(([f, at]) => v.bell({ at, f, vol: 0.06, parts: INST.chime, len: 0.6, wet: 0.35 })) },
          { id: "firefly", name: "Firefly", desc: "A tiny sparkle that blinks on", play: (v) => { v.tone({ f: 1800, to: 2400, glide: 0.06, dur: 0.1, vol: 0.04, attack: 0.005 }); v.bell({ at: 0.05, f: N.D7, vol: 0.04, parts: INST.celesta, wet: 0.4 }); } },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🌙",
        note: "Plays once per puzzle: a rising shimmer, then a twinkle as each lantern wakes up (six shown here, one per lantern in the game).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising shimmer and lantern twinkles", play: (v) => { nowWave(v); for (let k = 0; k < 6; k++) nowTwinkle(v, 0.26 + k * 0.14, pick(PENTA)); } },
          { id: "lantern-song", name: "Lantern Song", desc: "A gentle pentatonic tune on a music box", play: (v) => [[N.C6, 0], [N.D6, 0.14], [N.E6, 0.28], [N.G6, 0.42], [N.E6, 0.56], [N.A6, 0.72]].forEach(([f, at]) => v.bell({ at, f: f * 0.5, vol: 0.1, parts: INST.musicBox, wet: 0.4 })) },
          { id: "glow-up", name: "Everything Glows", desc: "A soft swell and a sprinkle of bells", play: (v) => { [N.C5, N.E5, N.G5].forEach((f) => v.tone({ f, dur: 1.1, vol: 0.04, type: "triangle", attack: 0.3, wet: 0.4 })); [N.C6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.bell({ at: 0.2 + i * 0.12, f, vol: 0.05, parts: INST.chime, wet: 0.45 })); } },
          { id: "temple-bells", name: "Temple Bells", desc: "Three warm bells ringing out across the night", play: (v) => [[N.G5, 0], [N.C6, 0.25], [N.E6, 0.5]].forEach(([f, at]) => v.bell({ at, f, vol: 0.08, parts: INST.softBell, len: 0.7, wet: 0.45 })) },
        ],
      },
      {
        id: "sky", name: "Sky lanterns float up", emoji: "🎐",
        note: "Plays once after the win, as a flock of sky lanterns rises.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's slow, airy breath", play: (v) => Nz(v, { dur: 1.4, from: 260, to: 1100, vol: 0.028, q: 0.6, type: "bandpass" }) },
          { id: "breeze-rise", name: "Rising Breeze", desc: "A warm breeze lifting, a bit brighter", play: (v) => v.noise({ f: 700, to: 2400, dur: 1.2, vol: 0.06, q: 0.7, attack: 0.4, wet: 0.3 }) },
          { id: "float-chimes", name: "Floating Chimes", desc: "A breeze with chimes drifting higher", play: (v) => { v.noise({ f: 800, to: 2000, dur: 1.2, vol: 0.04, q: 0.7, attack: 0.4 }); [N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: 0.15 + i * 0.2, f, vol: 0.035, parts: INST.chime, wet: 0.5 })); } },
        ],
      },
      {
        id: "firework", name: "Far-off firework", emoji: "🎆",
        note: "Plays six times after the win, about half a second apart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's far-away 'thoomp' and crackle", play: (v) => {
            T(v, { f0: 150, f1: 58, dur: 0.3, vol: 0.09, attack: 0.012 });
            Nz(v, { dur: 0.24, from: 900, to: 240, vol: 0.05, q: 0.7, type: "lowpass" });
            const n = 10 + ((Math.random() * 6) | 0);
            for (let k = 0; k < n; k++) {
              const f = 2600 + Math.random() * 1800;
              Nz(v, { t: 0.12 + Math.random() * 0.65, dur: 0.012 + Math.random() * 0.02, from: f, to: f * 0.7, vol: 0.01 + Math.random() * 0.014, q: 1.3, type: "bandpass" });
            }
            T(v, { f0: pick(PENTA), dur: 0.5, vol: 0.012, type: "triangle", t: 0.16 });
          } },
          { id: "sparkle-burst", name: "Sparkle Burst", desc: "A soft pop, then glittery crackles", play: (v) => { v.noise({ f: 1400, to: 600, dur: 0.1, vol: 0.1, q: 0.8, attack: 0.004 }); for (let k = 0; k < 12; k++) { const f = 3000 + Math.random() * 1500; v.noise({ at: 0.1 + Math.random() * 0.6, f, dur: 0.02, vol: 0.04, q: 1.5, attack: 0.002 }); } } },
          { id: "chime-burst", name: "Starburst", desc: "A soft pop that opens into twinkly notes", play: (v) => { v.noise({ f: 1200, to: 500, dur: 0.08, vol: 0.1, q: 0.8, attack: 0.004 }); [N.C7, N.A6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 0.1 + i * 0.07, f, vol: 0.025, parts: INST.celesta, wet: 0.5 })); } },
        ],
      },
    ],
  });
})();
