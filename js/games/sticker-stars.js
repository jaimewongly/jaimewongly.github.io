/* Sticker Stars (repo: sticker-stars) - sound candidates.
 * "Now" copies sticker-stars/js/sound.js (played here at the lab's own level, so compare by feel, not loudness).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const SCALE = [N.E5, N.Gb5, N.G5, N.A5, N.B5, N.C6, N.D6, N.E6];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // a short papery tap: a bit of filtered noise
  const paper = (v, at, vol, f) => v.noise({ at, f: f || 3200, to: (f || 3200) * 0.45, dur: 0.05, vol: vol || 0.14, q: 0.9, attack: 0.002 });

  window.SoundLab.addGame({
    id: "sticker-stars",
    name: "Sticker Stars",
    emoji: "⭐",
    accent: "#ffc94d",
    accent2: "#ff9ec4",
    blurb: "Pressing star stickers onto the grid. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "press", name: "Sticker pressed down", emoji: "👆",
        note: "The sound you'll hear most, so it should stay pleasant on the 100th tap.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's papery tap, a thump and a random pluck", play: (v) => { paper(v, 0, 0.16); v.tone({ f: 210, to: 120, dur: 0.08, vol: 0.14 }); v.tone({ at: 0.02, f: pick(SCALE), dur: 0.28, vol: 0.09, type: "triangle" }); } },
          { id: "puffy", name: "Puffy Sticker", desc: "A soft squishy 'pff', like a puffy foam sticker", play: (v) => { v.noise({ filter: "lowpass", f: 1400, to: 500, dur: 0.09, vol: 0.2, q: 1, attack: 0.004 }); v.tone({ f: 260, to: 180, dur: 0.09, vol: 0.12, attack: 0.004, lp: 900 }); } },
          { id: "star-ting", name: "Star Ting", desc: "A tiny glockenspiel star on a soft tap", play: (v) => { paper(v, 0, 0.08, 2400); v.bell({ at: 0.01, f: pick(SCALE), vol: 0.08, parts: INST.glock, len: 0.6, wet: 0.35 }); } },
          { id: "pop-on", name: "Pop-On", desc: "A round little pop, like a cap clicking on", play: (v) => v.tone({ f: 420, to: 900, glide: 0.03, dur: 0.07, vol: 0.16, attack: 0.002 }) },
          { id: "kalimba-press", name: "Kalimba Press", desc: "A warm thumb-piano note, different each time", play: (v) => v.bell({ f: pick(SCALE) / 2, vol: 0.14, parts: INST.kalimba, wet: 0.25 }) },
          { id: "stamp", name: "Rubber Stamp", desc: "A cushioned 'thup' with a hint of ink", play: (v) => { v.tone({ f: 180, to: 110, dur: 0.1, vol: 0.2, attack: 0.002, lp: 700 }); v.noise({ f: 900, dur: 0.04, vol: 0.06, q: 0.7 }); } },
          { id: "sparkle-tap", name: "Sparkle Tap", desc: "Two teeny twinkles that land together", play: (v) => { const f = pick(SCALE); v.bell({ f: f * 2, vol: 0.05, parts: INST.celesta, wet: 0.4 }); v.bell({ at: 0.04, f: f * 3, vol: 0.035, parts: INST.celesta, wet: 0.4 }); } },
        ],
      },
      {
        id: "peel", name: "Sticker peeled off", emoji: "↩️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick rising zip", play: (v) => { v.noise({ f: 900, to: 4200, dur: 0.12, vol: 0.1, q: 1.4 }); v.tone({ f: 420, to: 700, dur: 0.1, vol: 0.05, type: "triangle" }); } },
          { id: "tape", name: "Sticky Peel", desc: "A short crackly 'shhk', like lifting tape", play: (v) => { for (let i = 0; i < 5; i++) v.noise({ at: i * 0.018, f: 2500 + i * 400, dur: 0.02, vol: 0.07, q: 2 }); } },
          { id: "boop-up", name: "Boop Up", desc: "A soft little note that floats up and away", play: (v) => v.tone({ f: N.C5, to: N.G5, glide: 0.08, dur: 0.14, vol: 0.1, type: "triangle", lp: 2400 }) },
          { id: "unstick", name: "Un-stick", desc: "A gentle suction 'pwip'", play: (v) => { v.tone({ f: 300, to: 1100, glide: 0.06, dur: 0.08, vol: 0.08, attack: 0.003 }); v.noise({ filter: "highpass", f: 2000, dur: 0.03, vol: 0.04 }); } },
          { id: "backwards-ting", name: "Backwards Ting", desc: "The press note played softly in reverse", play: (v) => v.tone({ f: pick(SCALE), dur: 0.16, vol: 0.035, type: "triangle", attack: 0.12 }) },
          { id: "whisk", name: "Whisk Away", desc: "A light breezy swish", play: (v) => v.noise({ f: 1800, to: 700, dur: 0.14, vol: 0.09, q: 0.8, attack: 0.03 }) },
        ],
      },
      {
        id: "chime", name: "Row, column or patch done", emoji: "✅",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two-note triangle chime", play: (v) => [N.C6, N.E6].forEach((f, i) => v.tone({ at: i * 0.07, f, dur: 0.36, vol: 0.07, type: "triangle" })) },
          { id: "gold-star", name: "Gold Star", desc: "A bright glock pair with a shimmer", play: (v) => { v.bell({ f: N.G5, vol: 0.055, parts: INST.glock, wet: 0.35 }); v.bell({ at: 0.08, f: N.D6, vol: 0.055, parts: INST.glock, wet: 0.4 }); } },
          { id: "music-box-row", name: "Music-Box Row", desc: "Three little music-box notes going up", play: (v) => [N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.05, parts: INST.musicBox, wet: 0.35 })) },
          { id: "kalimba-check", name: "Kalimba Tick-Off", desc: "Two warm thumb-piano notes, 'done!'", play: (v) => [N.G4, N.D5].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.07, parts: INST.kalimba, wet: 0.3 })) },
          { id: "triangle-ding", name: "Triangle Ding", desc: "One tiny triangle 'ding'", play: (v) => v.bell({ f: N.A5, vol: 0.06, parts: INST.triangle, wet: 0.45 }) },
          { id: "sparkle-swoop", name: "Sparkle Swoop", desc: "A shiny swoop that lands on a twinkle", play: (v) => { v.tone({ f: 600, to: 1500, glide: 0.18, dur: 0.2, vol: 0.05, attack: 0.04, wet: 0.4 }); v.bell({ at: 0.16, f: N.E6, vol: 0.06, parts: INST.celesta, wet: 0.5 }); } },
        ],
      },
      {
        id: "oops", name: "Oops (two stars touch)", emoji: "🙈",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's gentle 'hmm'", play: (v) => { v.tone({ f: 300, to: 230, dur: 0.22, vol: 0.1, type: "triangle" }); v.tone({ f: 150, dur: 0.18, vol: 0.06 }); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two soft notes that step down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "boing", name: "Little Boing", desc: "A cartoon wobble, more silly than sad", play: (v) => v.tone({ f: 220, to: 330, glide: 0.2, dur: 0.24, vol: 0.12, type: "triangle", vib: [14, 18], lp: 1500 }) },
          { id: "wood-knock", name: "Wood Knock", desc: "Two low hollow knocks, 'nope-nope'", play: (v) => [0, 0.11].forEach((at) => v.bell({ at, f: N.G3, vol: 0.07, parts: INST.marimba, wet: 0.1 })) },
          { id: "squeak", name: "Rubber Squeak", desc: "A tiny squeaky-toy 'eep'", play: (v) => v.tone({ f: 900, to: 1300, glide: 0.05, dur: 0.1, vol: 0.1, type: "triangle", vib: [30, 40] }) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🏅",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's sticker hops, the rosette thwap and a twinkly run", play: (v) => { [0, 1, 2, 3].forEach((k) => v.tone({ at: k * 0.06, f: SCALE[k], to: SCALE[k] * 1.5, dur: 0.14, vol: 0.08 })); v.noise({ at: 0.3, filter: "lowpass", f: 1400, to: 300, dur: 0.18, vol: 0.22, q: 0.6 }); v.tone({ at: 0.3, f: 160, to: 70, dur: 0.22, vol: 0.18 }); [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.tone({ at: 0.48 + i * 0.075, f, dur: 0.4, vol: 0.05, type: "triangle" })); } },
          { id: "sticker-book", name: "Sticker Book", desc: "A page flip, then a happy music-box tune", play: (v) => { v.noise({ f: 1200, to: 3000, dur: 0.16, vol: 0.08, q: 0.6, attack: 0.03 }); [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: 0.18 + i * 0.12, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })); } },
          { id: "star-shower", name: "Star Shower", desc: "A rain of twinkles over a soft bell chord", play: (v) => { [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.5 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
          { id: "rosette", name: "Prize Rosette", desc: "A soft 'thup' and a glockenspiel ta-da", play: (v) => { v.tone({ f: 180, to: 110, dur: 0.12, vol: 0.18, lp: 700 }); [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 0.12 + i * 0.09, f, vol: 0.07, parts: INST.glock, wet: 0.4 })); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "pop-pop-pop", name: "Pop-Pop-Pop", desc: "Every sticker pops in a quick happy ripple", play: (v) => [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => v.tone({ at: k * 0.05, f: SCALE[k] / 2, to: SCALE[k], glide: 0.03, dur: 0.07, vol: 0.1, attack: 0.002 })) },
        ],
      },
    ],
  });
})();
