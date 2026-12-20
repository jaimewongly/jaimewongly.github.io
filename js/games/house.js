/* House sounds: common actions that sound the same in every game, so they're easy to keep tidy.
 * SL_HOUSE maps each house event to the game events that are that action today ("game/event").
 * Those game events are shown folded under "🏠 House sounds" in their own game, with no hearts,
 * and the "Used in" line here is made from this map. Signature sounds stay per game.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  window.SL_HOUSE = {
    tap: ["sock-drawer/tap", "pixel-pals-picross/click", "cozy-kitchen/tap", "lets-go-fishing/tap", "sunny-slice-pizzeria/click", "moss-and-pip/click", "snack-snake/blip"],
    undo: ["sock-drawer/undo", "parcel-post/tap", "fish-tanks/undo", "double-bubble/undo"],
    mistake: ["sock-drawer/oops", "snowfall-stars/boop", "yarn-paws/boop", "big-top-meadow/touch", "parcel-post/boop", "lantern-festival/conflict", "little-constellations/boop", "noon-and-moon/mistake", "fish-tanks/over", "sunny-stacks/thud", "fours-company/wrong", "patchwork-sums/bad", "pixel-pals-picross/oops", "cozy-kitchen/oops", "cookie-rush/nope", "sunny-slice-pizzeria/nope"],
    hint: ["sock-drawer/hint", "yarn-paws/hint", "parcel-post/hint"],
    clear: ["sock-drawer/clear", "big-top-meadow/clear", "parcel-post/unwrap", "noon-and-moon/clear", "patchwork-sums/erase", "little-lagoons/clear", "pixel-pals-picross/clear"],
    section: ["sock-drawer/drawer", "snowfall-stars/chime", "big-top-meadow/ticket", "parcel-post/wrap-right", "lantern-festival/number-ok", "little-constellations/star-done", "noon-and-moon/line", "fish-tanks/clue-ok", "fours-company/right", "patchwork-sums/cage", "pixel-pals-picross/line", "cookie-rush/box-done"],
    win: ["sock-drawer/win", "snowfall-stars/glow", "yarn-paws/win", "big-top-meadow/win", "parcel-post/finale", "lantern-festival/win", "little-constellations/win", "noon-and-moon/win", "fish-tanks/win", "double-bubble/win", "fours-company/win", "patchwork-sums/win", "little-lagoons/win", "pixel-pals-picross/win", "carrot-patch/win", "cookie-rush/win", "sunny-slice-pizzeria/win", "moss-and-pip/win"],
    start: ["snack-snake/start"],
  };

  window.SoundLab.addGame({
    id: "house",
    name: "House sounds",
    emoji: "⭐",
    group: "house",
    accent: "#ffd36b",
    accent2: "#ff9ec4",
    blurb: "Sounds for the things every game does, so they all match. Pick one per row and it goes into every game that uses it. Each game's own special sounds stay in its own section.",
    events: [
      {
        id: "tap", name: "Tap / select", emoji: "👆",
        note: "Buttons and menus. Plays a lot, so it's tiny.",
        candidates: [
          { id: "soft-tick", name: "Soft Tick", desc: "A tiny wooden tick", play: (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }) },
          { id: "bubble-pip", name: "Bubble Pip", desc: "A teeny bubble popping up", play: (v) => v.tone({ f: 900, to: 1500, glide: 0.04, dur: 0.06, vol: 0.09, attack: 0.004 }) },
          { id: "glock-dot", name: "Glock Dot", desc: "One short, sweet glockenspiel dot", play: (v) => v.bell({ f: N.E6, vol: 0.05, parts: INST.glock, len: 0.25, wet: 0.2 }) },
          { id: "paper-tap", name: "Paper Tap", desc: "A soft tap on paper", play: (v) => v.noise({ f: 2600, q: 1.6, dur: 0.035, vol: 0.2, attack: 0.002 }) },
          { id: "kalimba-tick", name: "Kalimba Tick", desc: "A small thumb-piano plink", play: (v) => v.bell({ f: N.A5, vol: 0.08, parts: INST.kalimba, len: 0.35, wet: 0.15 }) },
        ],
      },
      {
        id: "undo", name: "Undo", emoji: "↩️",
        note: "Taking a move back.",
        candidates: [
          { id: "rewind-pip", name: "Rewind Pip", desc: "A little note sliding back down", play: (v) => v.tone({ f: 1100, to: 700, glide: 0.08, dur: 0.1, vol: 0.08, attack: 0.008, wet: 0.2 }) },
          { id: "two-steps-back", name: "Two Steps Back", desc: "Two soft notes, going down", play: (v) => { v.bell({ f: N.G5, vol: 0.07, parts: INST.marimba, wet: 0.15 }); v.bell({ at: 0.08, f: N.E5, vol: 0.07, parts: INST.marimba, wet: 0.15 }); } },
          { id: "tiny-whoosh", name: "Tiny Whoosh", desc: "A quick backwards whoosh", play: (v) => v.noise({ f: 2600, to: 900, q: 1.2, dur: 0.12, vol: 0.18, attack: 0.03 }) },
          { id: "tick-tock-back", name: "Tick-Tock Back", desc: "Two clock ticks, going back", play: (v) => { v.tone({ f: 1400, dur: 0.03, vol: 0.07, type: "triangle", lp: 3000, attack: 0.001 }); v.tone({ at: 0.07, f: 1100, dur: 0.03, vol: 0.07, type: "triangle", lp: 3000, attack: 0.001 }); } },
        ],
      },
      {
        id: "mistake", name: "Mistake / rule broken", emoji: "🙈",
        note: "Something's not allowed. Kind, never a buzzer.",
        candidates: [
          { id: "soft-boop", name: "Soft Boop", desc: "A round little 'boop' going down", play: (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 }) },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two gentle notes: 'uh-oh'", play: (v) => { v.tone({ f: N.E5, dur: 0.1, vol: 0.09, type: "triangle", lp: 2000, attack: 0.01 }); v.tone({ at: 0.13, f: N.C5, dur: 0.16, vol: 0.09, type: "triangle", lp: 2000, attack: 0.01 }); } },
          { id: "wobble", name: "Wobble", desc: "A wobbly, puzzled note", play: (v) => v.tone({ f: 700, to: 560, glide: 0.2, dur: 0.24, vol: 0.09, lp: 2200, attack: 0.02, vib: [9, 14] }) },
          { id: "wood-knock", name: "Wood Knock", desc: "A soft knock-knock on wood", play: (v) => [0, 0.09].forEach((at) => v.bell({ at, f: 820, vol: 0.09, parts: INST.marimba, len: 0.5 })) },
          { id: "hmm", name: "Hmm?", desc: "A curious little 'hmm?' that rises", play: (v) => v.tone({ f: 520, to: 660, glide: 0.16, dur: 0.2, vol: 0.1, type: "triangle", lp: 1600, attack: 0.03, vib: [5, 5] }) },
        ],
      },
      {
        id: "hint", name: "Hint", emoji: "💡",
        note: "A helper shows you a hint.",
        candidates: [
          { id: "bright-idea", name: "Bright Idea", desc: "Two twinkles going up: 'ding-ding!'", play: (v) => { v.bell({ f: N.E6, vol: 0.05, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: N.A6, vol: 0.05, parts: INST.glock, wet: 0.3 }); } },
          { id: "psst", name: "Psst", desc: "A soft whisper and a tiny bell", play: (v) => { v.noise({ f: 4500, q: 1, dur: 0.12, vol: 0.06, attack: 0.03 }); v.bell({ at: 0.12, f: N.C7, vol: 0.035, parts: INST.chime, wet: 0.35 }); } },
          { id: "music-box-nudge", name: "Music-Box Nudge", desc: "Three tinkly notes from a music box", play: (v) => [N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.07, parts: INST.musicBox, wet: 0.3 })) },
          { id: "chime-sparkle", name: "Chime Sparkle", desc: "A soft wind-chime shimmer", play: (v) => [N.A6, N.E6, N.C7, N.G6].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.03, parts: INST.chime, len: 0.6, wet: 0.45 })) },
        ],
      },
      {
        id: "clear", name: "Clear / restart", emoji: "🧽",
        note: "Clearing a square, erasing, or starting the puzzle over.",
        candidates: [
          { id: "soft-erase", name: "Soft Erase", desc: "A quick rub of an eraser", play: (v) => v.noise({ f: 1800, to: 1200, q: 1.3, dur: 0.08, vol: 0.18, attack: 0.015 }) },
          { id: "pip-down", name: "Pip Down", desc: "A tiny note that steps down", play: (v) => v.tone({ f: 980, to: 740, glide: 0.05, dur: 0.07, vol: 0.08, attack: 0.006 }) },
          { id: "puff", name: "Puff", desc: "A little puff of air", play: (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 }) },
          { id: "bubble-pop", name: "Bubble Pop", desc: "A soft pop, like a bubble bursting", play: (v) => { v.tone({ f: 1400, to: 600, glide: 0.03, dur: 0.05, vol: 0.09, attack: 0.002 }); v.noise({ f: 3000, q: 2, dur: 0.02, vol: 0.06, attack: 0.001 }); } },
        ],
      },
      {
        id: "section", name: "Section complete", emoji: "✅",
        note: "A row, cage, drawer, tank, parcel or area is finished.",
        candidates: [
          { id: "glock-pair", name: "Glock Pair", desc: "Two bright notes: 'ding-ding'", play: (v) => { v.bell({ f: N.G5, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.06, parts: INST.glock, wet: 0.3 }); } },
          { id: "kalimba-fifth", name: "Kalimba Fifth", desc: "A warm two-note thumb-piano 'ta-dah'", play: (v) => { v.bell({ f: N.C5, vol: 0.11, parts: INST.kalimba, wet: 0.25 }); v.bell({ at: 0.09, f: N.G5, vol: 0.11, parts: INST.kalimba, wet: 0.25 }); } },
          { id: "soft-bell", name: "Soft Bell", desc: "One gentle round bell", play: (v) => v.bell({ f: N.E5, vol: 0.06, parts: INST.softBell, len: 0.7, wet: 0.35 }) },
          { id: "three-step", name: "Three Step", desc: "Three quick happy steps up", play: (v) => [N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.045, parts: INST.celesta, wet: 0.3 })) },
          { id: "chime-ting", name: "Chime Ting", desc: "A clear little wind-chime 'ting'", play: (v) => v.bell({ f: N.A6 * 0.5, vol: 0.06, parts: INST.chime, len: 0.6, wet: 0.4 }) },
        ],
      },
      {
        id: "win", name: "Puzzle won", emoji: "🏆",
        note: "The big moment. Up to about a second and a half.",
        candidates: [
          { id: "music-box-victory", name: "Music-Box Victory", desc: "A tinkly little winning tune", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "sparkle-shower", name: "Sparkle Shower", desc: "A rain of twinkles over a soft chord", play: (v) => { [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5].forEach((f, i) => v.bell({ at: i * 0.05 + (i % 2) * 0.015, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.5 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
          { id: "harp-sweep", name: "Harp Sweep", desc: "A dreamy harp sweeping up", play: (v) => [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.055, f, vol: 0.07, parts: INST.harp, wet: 0.4 })) },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA' with a roll", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
        ],
      },
      {
        id: "start", name: "New puzzle / start", emoji: "🌱",
        note: "A fresh puzzle or round begins. Most games are quiet here today.",
        candidates: [
          { id: "fresh-page", name: "Fresh Page", desc: "A page turns and a tiny bell rings", play: (v) => { v.noise({ f: 3000, to: 1600, q: 0.9, dur: 0.12, vol: 0.12, attack: 0.03 }); v.bell({ at: 0.1, f: N.E6, vol: 0.04, parts: INST.glock, wet: 0.3 }); } },
          { id: "kalimba-go", name: "Kalimba Go", desc: "Two rising thumb-piano notes: 'let's go!'", play: (v) => { v.bell({ f: N.G5, vol: 0.1, parts: INST.kalimba, wet: 0.25 }); v.bell({ at: 0.1, f: N.D6, vol: 0.1, parts: INST.kalimba, wet: 0.25 }); } },
          { id: "sprout", name: "Sprout", desc: "A little note popping up like a seedling", play: (v) => v.tone({ f: 600, to: 1200, glide: 0.1, dur: 0.14, vol: 0.09, attack: 0.01, wet: 0.25 }) },
          { id: "chime-hello", name: "Chime Hello", desc: "Three soft chimes saying hello", play: (v) => [N.C6, N.G6, N.E6].forEach((f, i) => v.bell({ at: i * 0.1, f: f * 0.5, vol: 0.06, parts: INST.chime, len: 0.5, wet: 0.35 })) },
        ],
      },
    ],
  });
})();
