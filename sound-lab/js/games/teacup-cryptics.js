/* Teacup Cryptics - Jaime's cryptic crossword game. Its own tea-party sounds: they take the
 * place of the House sounds in this game (it isn't listed in SL_HOUSE, so nothing is folded away).
 * There is no "Now" yet: every choice is new. levelAs below tells tools/level-match which House
 * level each event sits at (the letter clink 1 dB under the House tap; the rest at section / win levels).
 * The game can nudge the clink's pitch a little each time (v.k) so fast typing doesn't sound
 * like a machine; the lab plays it at its home pitch.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // porcelain: a bright, quick, slightly out-of-tune ring (a cup is not a bell)
  const CUP = [[1, 1, 0.22], [2.32, 0.45, 0.12], [4.25, 0.2, 0.06], [6.7, 0.08, 0.035]];
  const SAUCER = [[1, 1, 0.12], [2.61, 0.35, 0.07], [5.1, 0.12, 0.03]];
  // the tiny "tk" at the moment two hard things touch
  const touch = (v, at, vol, f) => v.noise({ at, f: f || 6500, q: 1.5, dur: 0.012, vol, attack: 0.001 });
  const clink = (v, at, f, vol, wet, len) => { touch(v, at, vol * 0.5); v.bell({ at, f, vol, parts: CUP, attack: 0.0015, wet: wet == null ? 0.15 : wet, lp: 9000, len: len || 1 }); };
  // letter sounds ring for a shorter time, so fast typing doesn't pile up
  const SHORT = 0.4;

  // tea pouring: band-passed noise whose ring rises as the cup fills, with a few soft burbles
  const pour = (v, at, dur, vol, from, to) => {
    v.noise({ at, f: from || 650, to: to || 1500, glide: dur, q: 3.2, dur, vol, attack: 0.05, wet: 0.2 });
    v.noise({ at, filter: "lowpass", f: 900, dur: dur * 0.9, vol: vol * 0.45, attack: 0.04 });
    const n = Math.round(dur / 0.07);
    for (let i = 0; i < n; i++) {
      const f = 420 + (i / n) * 380 + ((i * 137) % 90);
      v.tone({ at: at + 0.03 + i * 0.07 + ((i * 53) % 20) / 1000, f, to: f * 1.35, glide: 0.035, dur: 0.05, vol: vol * 0.35, attack: 0.004, lp: 2400 });
    }
  };
  const box = (v, notes, vol, wet) => notes.forEach(([f, at, mul]) => v.bell({ at, f, vol: vol * (mul || 1), parts: INST.musicBox, wet: wet || 0.35 }));

  window.SoundLab.addGame({
    id: "teacup-cryptics",
    name: "Teacup Cryptics",
    emoji: "☕",
    group: "spotlight",
    spotlight: true,
    // loudness for tools/level-match (there's no "Now" to match): [House sound or "win", dB above or below it]
    levelAs: { letter: ["tap", -1], correct: ["section", 0], complete: ["win", 0], wrong: ["mistake", -1], hint: ["hint", -1], reveal: ["hint", -1] },
    accent: "#5f8fcf",
    accent2: "#f7bfd0",
    blurb: "Jaime's new cryptic crossword game. These are its own tea-party sounds: they replace the House sounds in this game. Heart your favourites and they'll be wired in.",
    events: [
      {
        id: "letter", name: "Place a letter", emoji: "🔤",
        note: "Plays on every letter you type, so it's tiny and gentle. Tap one quickly a few times to hear it repeat.",
        candidates: [
          { id: "spoon-tap", name: "Spoon Tap", desc: "A teaspoon tapping the rim of a cup", play: (v) => clink(v, 0, 2150 * v.k, 0.045, 0.06, SHORT) },
          { id: "porcelain-clink", name: "Porcelain Clink", desc: "Two teacups touching, a soft double 'tink'", play: (v) => { clink(v, 0, 1680, 0.035, 0.06, SHORT); clink(v, 0.014, 1745, 0.025, 0.06, SHORT); } },
          { id: "saucer-tick", name: "Saucer Tick", desc: "A cup set down on its saucer: lower and rounder", play: (v) => { touch(v, 0, 0.03, 3500); v.bell({ f: 1150, vol: 0.05, parts: SAUCER, attack: 0.0015, lp: 4500, wet: 0.05, len: 0.6 }); } },
          { id: "sugar-cube", name: "Sugar Cube", desc: "A sugar cube dropped in, with a faint tink", play: (v) => { v.noise({ filter: "lowpass", f: 1400, dur: 0.03, vol: 0.09, attack: 0.002 }); clink(v, 0.008, 2600, 0.018, 0.05, SHORT); } },
          { id: "tiny-teaspoon", name: "Tiny Teaspoon", desc: "The smallest, highest little 'ting'", play: (v) => clink(v, 0, 2900, 0.03, 0.08, SHORT) },
        ],
      },
      {
        id: "correct", name: "Word correct", emoji: "🍵",
        note: "Plays when a whole answer is right: a short pour of tea.",
        candidates: [
          { id: "pour-clink", name: "Pour and Clink", desc: "A short pour that ends with a spoon 'tink'", play: (v) => { pour(v, 0, 0.42, 0.11); clink(v, 0.5, 2150, 0.05, 0.3); } },
          { id: "quick-pour", name: "Quick Pour", desc: "Just a quick little splash of tea", play: (v) => pour(v, 0, 0.26, 0.12, 750, 1500) },
          { id: "teapot-tip", name: "Teapot Tip", desc: "The pot tips, the cup fills with a rising note", play: (v) => { pour(v, 0, 0.45, 0.09); v.tone({ at: 0.05, f: 420, to: 840, glide: 0.4, dur: 0.48, vol: 0.035, attack: 0.08, lp: 1800, wet: 0.2, vib: [7, 6] }); } },
          { id: "pour-ding", name: "Pour and Ding", desc: "A pour, then two music-box notes", play: (v) => { pour(v, 0, 0.36, 0.1); box(v, [[N.E6, 0.4], [N.A6, 0.52]], 0.07); } },
          { id: "cup-cheers", name: "Cheers!", desc: "A splash, then two cups clink together", play: (v) => { pour(v, 0, 0.24, 0.1, 750, 1400); clink(v, 0.32, 1680, 0.05, 0.3); clink(v, 0.335, 1760, 0.035, 0.3); } },
        ],
      },
      {
        id: "complete", name: "Puzzle complete", emoji: "🎶",
        note: "Plays once, when the whole crossword is solved: a little music box.",
        candidates: [
          { id: "teatime-waltz", name: "Teatime Waltz", desc: "A lilting music-box waltz, ending on a sweet chord", play: (v) => box(v, [[N.G5, 0], [N.E6, 0.2], [N.D6, 0.4], [N.C6, 0.6], [N.D6, 0.8], [N.E6, 1.0], [N.G5, 1.2], [N.A5, 1.4], [N.B5, 1.6], [N.C6, 1.85], [N.E6, 1.85, 0.6], [N.G6, 1.85, 0.5], [N.C5, 1.85, 0.6]], 0.09) },
          { id: "wind-down", name: "Winding Down", desc: "A music box that slows as its spring runs out", play: (v) => { const notes = [N.C6, N.E6, N.G6, N.E6, N.F6, N.D6, N.B5, N.C6]; let at = 0; notes.forEach((f, i) => { box(v, [[f * (i === 7 ? 0.995 : 1), at]], 0.09); at += 0.13 + i * i * 0.006; }); box(v, [[N.C5, at - 0.05, 0.5]], 0.09); } },
          { id: "sugar-lullaby", name: "Sugar Lullaby", desc: "A slow, gentle tune with soft low notes", play: (v) => box(v, [[N.E6, 0], [N.C5, 0, 0.5], [N.D6, 0.3], [N.C6, 0.6], [N.G5, 0.6, 0.5], [N.D6, 0.9], [N.E6, 1.2], [N.C5, 1.2, 0.5], [N.G6, 1.5], [N.E6, 1.5, 0.6], [N.C6, 1.5, 0.5]], 0.085, 0.45) },
          { id: "music-box-cheers", name: "Music Box Cheers", desc: "A quick happy run, then two teacups clink", play: (v) => { box(v, [[N.C6, 0], [N.D6, 0.1], [N.E6, 0.2], [N.G6, 0.3], [N.A6, 0.4], [N.C7, 0.55]], 0.08); clink(v, 0.85, 1680, 0.05, 0.35); clink(v, 0.865, 1760, 0.035, 0.35); } },
          { id: "tea-party", name: "Tea Party", desc: "A bouncy little music-box tune for the end of tea", play: (v) => box(v, [[N.C6, 0], [N.C6, 0.15], [N.G6, 0.3], [N.E6, 0.45], [N.F6, 0.6], [N.A6, 0.75], [N.G6, 0.95], [N.E6, 1.2], [N.C7, 1.4], [N.G6, 1.4, 0.5], [N.C6, 1.4, 0.5]], 0.085) },
        ],
      },
      {
        id: "wrong", name: "Check: not right yet", emoji: "🙊",
        note: "Plays when you check and a letter or word is wrong. Kind, never a buzzer.",
        candidates: [
          { id: "saucer-rattle", name: "Saucer Rattle", desc: "A cup wobbling on its saucer for a moment", play: (v) => [0, 0.05, 0.09, 0.12].forEach((at, i) => { touch(v, at, 0.02 * (1 - i * 0.2), 3000); v.bell({ at, f: 1100 + (i % 2) * 70, vol: 0.04 * (1 - i * 0.2), parts: SAUCER, lp: 3500 }); }) },
          { id: "cup-down", name: "Cup Down", desc: "A dull 'clunk' as a cup is set down", play: (v) => { v.noise({ filter: "lowpass", f: 900, dur: 0.05, vol: 0.12, attack: 0.002 }); v.bell({ f: 620, vol: 0.06, parts: SAUCER, lp: 2000 }); } },
          { id: "spoon-hmm", name: "Spoon Hmm", desc: "Two low spoon taps: 'hmm, not quite'", play: (v) => { clink(v, 0, 1500, 0.04, 0.1); clink(v, 0.14, 1250, 0.04, 0.1); } },
        ],
      },
      {
        id: "hint", name: "Hint", emoji: "💡",
        candidates: [
          { id: "spoon-stir", name: "Spoon Stir", desc: "A teaspoon stirring round the cup, tink-tink", play: (v) => { v.noise({ f: 1200, to: 1900, glide: 0.35, q: 4, dur: 0.38, vol: 0.05, attack: 0.05 }); [0.08, 0.2, 0.32].forEach((at, i) => clink(v, at, 2150 + i * 60, 0.025, 0.2)); } },
          { id: "sugar-drop", name: "Two Sugars", desc: "Two sugar cubes, plop plop, and a tiny tink", play: (v) => { [0, 0.13].forEach((at) => v.tone({ at, f: 700, to: 1100, glide: 0.04, dur: 0.06, vol: 0.08, attack: 0.003 })); clink(v, 0.26, 2600, 0.03, 0.3); } },
          { id: "steam-puff", name: "Steam Puff", desc: "A soft puff of steam and a little bell", play: (v) => { v.noise({ f: 3800, q: 0.8, dur: 0.22, vol: 0.05, attack: 0.06 }); v.bell({ at: 0.16, f: N.A6, vol: 0.04, parts: INST.musicBox, wet: 0.4 }); } },
        ],
      },
      {
        id: "reveal", name: "Reveal a letter or word", emoji: "🔍",
        candidates: [
          { id: "lid-lift", name: "Lid Lift", desc: "The teapot lid lifted with a little clink", play: (v) => { clink(v, 0, 1900, 0.03, 0.2); v.noise({ at: 0.03, f: 2500, to: 4000, q: 0.9, dur: 0.18, vol: 0.035, attack: 0.04 }); clink(v, 0.18, 2400, 0.03, 0.3); } },
          { id: "sugar-sparkle", name: "Sugar Sparkle", desc: "A sprinkle of sugar glinting", play: (v) => [N.E7, N.C7, N.G6, N.A6].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.025, parts: INST.musicBox, wet: 0.45 })) },
          { id: "peek-pour", name: "Peek Pour", desc: "A tiny dribble of tea from the spout", play: (v) => pour(v, 0, 0.16, 0.08, 900, 1500) },
        ],
      },
    ],
  });
})();
