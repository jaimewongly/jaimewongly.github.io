/* Double Bubble (repo: fins-and-frosting) - sound candidates.
 *
 * Each event has a list of candidates. A candidate is { id, name, desc, play(v) }.
 * "now: true" marks the sound the game makes today, copied from fins-and-frosting/js/game.js.
 * See js/synth.js for what the voice v can do.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // The game's own merge pitch rule (about one octave over the whole chain), used only by "Now".
  const gameStep = (lv) => Math.pow(2, Math.min(lv, 14) / 14);
  const nowMerge = (v, fish) => {
    const f = (fish ? 190 : 420) * gameStep(v.lv), dur = fish ? 0.16 : 0.09;
    v.tone({ f, to: fish ? f * 1.45 : f * 0.72, glide: dur * 0.8, type: fish ? "sine" : "triangle",
      dur, vol: fish ? 0.055 : 0.045, attack: fish ? 0.03 : 0.012, lp: fish ? 1400 : 2200, lpq: 0.4 });
  };
  const nowBlip = (v, f, at, dur, type, vol) => v.tone({ f, at, dur, type, vol, attack: 0.012 });

  // a single round bubble: a sine that swoops up fast and fades
  const bubble = (v, f, at, vol, len) => v.tone({ at, f, to: f * 2.6, glide: (len || 0.08) * 0.9, dur: len || 0.08, vol: vol || 0.16, attack: 0.004 });

  window.SoundLab.addGame({
    id: "double-bubble",
    name: "Double Bubble",
    emoji: "🐠",
    accent: "#6cc8ff",
    accent2: "#ff8fb5",
    blurb: "Fish and cupcake merging. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "fish-merge", name: "Fish merge", emoji: "🐟", levels: true,
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft round bloop, for comparison", play: (v) => nowMerge(v, true) },
          { id: "bubble-blip", name: "Bubble Blip", desc: "A round bubble that swoops up and pops", play: (v) => bubble(v, 330 * v.k, 0, 0.17, 0.09) },
          { id: "double-bubble", name: "Double Bubble", desc: "Two little bubbles, one after the other", play: (v) => { bubble(v, 300 * v.k, 0, 0.13, 0.07); bubble(v, 420 * v.k, 0.075, 0.15, 0.08); } },
          { id: "droplet", name: "Water Droplet", desc: "A clear plink, like a drip into a still pond", play: (v) => { v.tone({ f: 700 * v.k, to: 1500 * v.k, glide: 0.045, dur: 0.11, vol: 0.14, attack: 0.002, wet: 0.35 }); } },
          { id: "glock", name: "Bubble Glock", desc: "A soft glockenspiel ting with a little shimmer", play: (v) => v.bell({ f: N.G5 * v.k, vol: 0.09, parts: INST.glock, len: 0.7, wet: 0.4 }) },
          { id: "kalimba", name: "Kalimba Pluck", desc: "A warm thumb-piano plunk, cosy and wooden", play: (v) => { v.bell({ f: N.C5 * v.k, vol: 0.16, parts: INST.kalimba, wet: 0.25 }); v.noise({ f: 3000, dur: 0.012, vol: 0.03, q: 2 }); } },
          { id: "marimba", name: "Marimba Bonk", desc: "A mellow wooden bar, round and rubbery", play: (v) => v.bell({ f: N.G4 * v.k, vol: 0.2, parts: INST.marimba, wet: 0.15 }) },
          { id: "woodblock", name: "Wood-Block Bloop", desc: "A muted hollow tok with a tiny bloop", play: (v) => { v.tone({ f: 620 * v.k, to: 470 * v.k, glide: 0.05, dur: 0.07, vol: 0.18, lp: 1800, attack: 0.002 }); v.noise({ f: 1400 * v.k, dur: 0.02, vol: 0.06, q: 4 }); } },
          { id: "fish-kiss", name: "Fishy Kiss", desc: "A tiny 'mwah' that bends up and back down", play: (v) => { v.tone({ f: 380 * v.k, to: 700 * v.k, glide: 0.04, dur: 0.05, vol: 0.12, attack: 0.003 }); v.tone({ at: 0.04, f: 700 * v.k, to: 420 * v.k, glide: 0.06, dur: 0.08, vol: 0.12, attack: 0.004 }); } },
          { id: "pearl-plips", name: "Pearl Plips", desc: "Three teeny bubbles fizzing up to the top", play: (v) => { bubble(v, 520 * v.k, 0, 0.09, 0.05); bubble(v, 640 * v.k, 0.045, 0.1, 0.05); bubble(v, 800 * v.k, 0.085, 0.12, 0.06); } },
        ],
      },
      {
        id: "cupcake-merge", name: "Cupcake merge", emoji: "🧁", levels: true,
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft little pop, for comparison", play: (v) => nowMerge(v, false) },
          { id: "squish", name: "Frosting Squish", desc: "A soft squelch of piped frosting", play: (v) => { v.noise({ filter: "lowpass", f: 300 * v.k, to: 1600 * v.k, glide: 0.07, dur: 0.16, vol: 0.22, q: 6, attack: 0.02 }); v.tone({ f: 160 * v.k, to: 240 * v.k, dur: 0.12, vol: 0.08, attack: 0.02, vib: [28, 20] }); } },
          { id: "cork-pop", name: "Cork Pop", desc: "A cheerful little 'thup!' like a tiny bottle", play: (v) => { v.tone({ f: 900 * v.k, to: 260 * v.k, glide: 0.04, dur: 0.06, vol: 0.2, attack: 0.001 }); v.noise({ f: 1800, dur: 0.025, vol: 0.12, q: 1.5, attack: 0.001 }); } },
          { id: "sugar-sparkle", name: "Sugar Sparkle", desc: "Four quick sprinkly chimes, sweet and bright", play: (v) => [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.045, f: f * v.k * 0.5, vol: 0.05, parts: INST.glock, len: 0.45, wet: 0.45 })) },
          { id: "soft-bell", name: "Soft Bell", desc: "A gentle bakery-door bell, warm and round", play: (v) => v.bell({ f: N.E5 * v.k, vol: 0.08, parts: INST.softBell, attack: 0.008, len: 0.6, wet: 0.35 }) },
          // Round 2 (Jaime loved Soft Bell but found it a bit strong): gentler bells and chimes.
          // All quiet, soft attacks, short tails, so fast merges don't pile up.
          { id: "wind-chime", isNew: true, name: "Wind Chime", desc: "Three little chimes brushed by a breeze", play: (v) => [[N.E6, 0, 0.03], [N.G6, 0.055, 0.025], [N.C7, 0.12, 0.02]].forEach(([f, at, vol]) => v.bell({ at, f: f * v.k * 0.5, vol, parts: INST.chime, attack: 0.015, len: 0.4, wet: 0.35 })) },
          { id: "breeze-chimes", isNew: true, name: "Breeze Chimes", desc: "Two chimes that barely touch, soft and airy", play: (v) => { v.bell({ f: N.A5 * v.k * 0.7, vol: 0.026, parts: INST.chime, attack: 0.02, len: 0.45, wet: 0.4 }); v.bell({ at: 0.08, f: N.D6 * v.k * 0.7, vol: 0.022, parts: INST.chime, attack: 0.02, len: 0.4, wet: 0.4 }); } },
          { id: "shop-door", isNew: true, name: "Shop-Door Bell", desc: "A tiny bell on a spring, 'ting-a-ling'", play: (v) => [[0, 0.04], [0.065, 0.028], [0.125, 0.018]].forEach(([at, vol], i) => v.bell({ at, f: N.B5 * v.k * 0.7 * (1 + (i % 2) * 0.012), vol, parts: INST.chime, attack: 0.006, len: 0.32, wet: 0.3 })) },
          { id: "felted-bell", isNew: true, name: "Felted Bell", desc: "Soft Bell wrapped in felt: warm, hushed, round", play: (v) => v.bell({ f: N.E5 * v.k, vol: 0.038, parts: INST.softBell, attack: 0.03, len: 0.38, lp: 1700, wet: 0.3 }) },
          { id: "whisper-bell", isNew: true, name: "Whisper Bell", desc: "The Soft Bell you liked, quieter and gentler", play: (v) => v.bell({ f: N.E5 * v.k, vol: 0.045, parts: INST.softBell, attack: 0.025, len: 0.35, wet: 0.35 }) },
          { id: "tiny-triangle", isNew: true, name: "Tiny Triangle", desc: "One small triangle 'ding', light as sugar", play: (v) => v.bell({ f: N.C6 * v.k * 0.7, vol: 0.026, parts: INST.triangle, attack: 0.008, len: 0.5, wet: 0.35 }) },
          { id: "celesta", isNew: true, name: "Celesta Ding", desc: "A sweet sugar-plum celesta note", play: (v) => v.bell({ f: N.G5 * v.k * 0.8, vol: 0.05, parts: INST.celesta, attack: 0.01, len: 0.6, wet: 0.3 }) },
          { id: "bakery-bells", isNew: true, name: "Bakery Bells", desc: "Two hushed bells, one a little higher", play: (v) => { v.bell({ f: N.C5 * v.k, vol: 0.026, parts: INST.softBell, attack: 0.02, len: 0.3, lp: 2400, wet: 0.3 }); v.bell({ at: 0.07, f: N.G5 * v.k, vol: 0.022, parts: INST.softBell, attack: 0.02, len: 0.3, lp: 2400, wet: 0.3 }); } },
          { id: "music-box", name: "Music-Box Tine", desc: "One plinky music-box note, delicate and pretty", play: (v) => v.bell({ f: N.A5 * v.k, vol: 0.1, parts: INST.musicBox, len: 0.8, wet: 0.3 }) },
          { id: "marshmallow", name: "Marshmallow Boop", desc: "A squashy rubbery boop with a wobble", play: (v) => v.tone({ f: 330 * v.k, to: 520 * v.k, glide: 0.06, dur: 0.13, vol: 0.16, type: "triangle", lp: 1500, attack: 0.01, vib: [18, 14] }) },
          { id: "sprinkles", name: "Sprinkle Shake", desc: "A tiny shaker of sprinkles, tick-tick-tick", play: (v) => [0, 0.03, 0.055, 0.085, 0.11].forEach((at, i) => v.noise({ at, filter: "bandpass", f: (5200 + i * 500) * Math.sqrt(v.k), dur: 0.025, vol: 0.12, q: 5 })) },
          { id: "cherry", name: "Cherry on Top", desc: "Two plucky notes going 'ta-da!'", play: (v) => { v.bell({ f: N.G5 * v.k * 0.8, vol: 0.09, parts: INST.harp, len: 0.4, wet: 0.25 }); v.bell({ at: 0.07, f: N.C6 * v.k * 0.8, vol: 0.1, parts: INST.harp, len: 0.6, wet: 0.3 }); } },
        ],
      },
      {
        id: "slide", name: "Tile slide", emoji: "↔️",
        note: "Plays on every move, so quiet is good.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny triangle blip", play: (v) => nowBlip(v, 260, 0, 0.06, "triangle", 0.05) },
          { id: "swish", name: "Soft Swish", desc: "A light airy swipe", play: (v) => v.noise({ filter: "bandpass", f: 600, to: 1600, dur: 0.11, vol: 0.09, q: 1.2, attack: 0.03 }) },
          { id: "water-swoosh", name: "Water Swoosh", desc: "A low watery whoosh, like a fin flick", play: (v) => v.noise({ filter: "lowpass", f: 300, to: 1100, dur: 0.16, vol: 0.14, q: 3, attack: 0.04 }) },
          { id: "pebble", name: "Pebble Tap", desc: "A small smooth pebble set down", play: (v) => { v.tone({ f: 210, to: 170, dur: 0.04, vol: 0.12, attack: 0.002 }); v.noise({ f: 2400, dur: 0.012, vol: 0.03, q: 3 }); } },
          { id: "felt", name: "Felt Tap", desc: "A soft cushioned bump, barely there", play: (v) => v.tone({ f: 150, dur: 0.06, vol: 0.14, type: "triangle", lp: 450, attack: 0.004 }) },
          { id: "puff", name: "Little Puff", desc: "A breath of air, very gentle", play: (v) => v.noise({ filter: "lowpass", f: 900, dur: 0.07, vol: 0.1, q: 0.7, attack: 0.012 }) },
          { id: "paper", name: "Paper Slide", desc: "A card sliding across a table", play: (v) => v.noise({ filter: "highpass", f: 2500, to: 4000, dur: 0.08, vol: 0.05, q: 0.7, attack: 0.02 }) },
        ],
      },
      {
        id: "new-tile", name: "New tile appears", emoji: "✨",
        note: "The game is silent here today, so there's no \"Now\".",
        candidates: [
          { id: "plip", name: "Tiny Plip", desc: "A teeny high droplet", play: (v) => v.tone({ f: 1300, to: 1900, glide: 0.03, dur: 0.05, vol: 0.06, attack: 0.002 }) },
          { id: "bubble-peek", name: "Bubble Peek", desc: "A baby bubble peeking up", play: (v) => bubble(v, 480, 0, 0.08, 0.05) },
          { id: "sparkle-dot", name: "Sparkle Dot", desc: "One faint twinkle", play: (v) => v.bell({ f: N.C7, vol: 0.035, parts: INST.glock, len: 0.4, wet: 0.5 }) },
          { id: "seed-pop", name: "Seed Pop", desc: "A tiny pop, like a seed popping open", play: (v) => { v.noise({ f: 3200, dur: 0.015, vol: 0.06, q: 3 }); v.tone({ f: 800, to: 500, dur: 0.03, vol: 0.05 }); } },
          { id: "soft-tick", name: "Soft Tick", desc: "A small clock-like tick", play: (v) => v.tone({ f: 950, dur: 0.025, vol: 0.06, type: "triangle", lp: 2500, attack: 0.001 }) },
          { id: "pop-in", name: "Pop-In", desc: "A soft upward 'bwip' as it lands", play: (v) => v.tone({ f: 300, to: 620, glide: 0.04, dur: 0.06, vol: 0.08, lp: 1600, attack: 0.004 }) },
        ],
      },
      {
        id: "milestone", name: "New friend unlocked", emoji: "🎉",
        note: "Plays when a brand-new fish or cupcake joins your collection. Silent today.",
        candidates: [
          { id: "hello-friend", name: "Hello, Friend!", desc: "A happy three-note pluck and a bell on top", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.1, parts: INST.harp, len: 0.5, wet: 0.25 })); v.bell({ at: 0.24, f: N.C6, vol: 0.08, parts: INST.softBell, len: 0.6, wet: 0.4 }); } },
          { id: "bubble-chorus", name: "Bubble Chorus", desc: "A whole stream of bubbles rising up", play: (v) => [0, 1, 2, 3, 4, 5].forEach((i) => bubble(v, 300 * Math.pow(1.17, i), i * 0.06, 0.12, 0.07)) },
          { id: "music-box-twinkle", name: "Music-Box Twinkle", desc: "A little four-note music-box tune", play: (v) => [N.G5, N.E5, N.C6, N.G6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.09, parts: INST.musicBox, len: 0.9, wet: 0.35 })) },
          { id: "sticker-shine", name: "Sticker Shine", desc: "A shiny swoop up with a sparkle", play: (v) => { v.tone({ f: 500, to: 1600, glide: 0.25, dur: 0.3, vol: 0.06, attack: 0.05, wet: 0.4 }); [N.E6, N.B6].forEach((f, i) => v.bell({ at: 0.22 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
          { id: "kalimba-hello", name: "Kalimba Hello", desc: "Three warm thumb-piano notes", play: (v) => [N.C5, N.D5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.14, parts: INST.kalimba, wet: 0.3 })) },
          { id: "glock-tada", name: "Glock Ta-da", desc: "Two glockenspiel notes together, then a shimmer", play: (v) => { v.bell({ f: N.G5, vol: 0.08, parts: INST.glock, wet: 0.4 }); v.bell({ at: 0.13, f: N.C6, vol: 0.08, parts: INST.glock, wet: 0.4 }); v.bell({ at: 0.13, f: N.E6, vol: 0.06, parts: INST.glock, wet: 0.4 }); } },
          { id: "harp-sweep", name: "Harp Sweep", desc: "A quick dreamy run up the harp", play: (v) => [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.06, parts: INST.harp, len: 0.6, wet: 0.45 })) },
        ],
      },
      {
        id: "game-over", name: "Game over", emoji: "💤",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three falling notes", play: (v) => [392, 330, 262].forEach((f, i) => nowBlip(v, f, i * 0.14, 0.2, "sine", 0.09)) },
          { id: "sleepy-bubbles", name: "Sleepy Bubbles", desc: "Three slow bubbles drifting down", play: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.2, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.13, attack: 0.008 })) },
          { id: "sigh", name: "Gentle Sigh", desc: "A soft 'awww' that sinks down", play: (v) => { v.tone({ f: 620, to: 300, glide: 0.5, dur: 0.6, vol: 0.08, type: "triangle", lp: 1200, attack: 0.06, vib: [5, 6] }); v.noise({ filter: "lowpass", f: 900, to: 400, dur: 0.5, vol: 0.04, attack: 0.1 }); } },
          { id: "wind-down", name: "Music-Box Wind-Down", desc: "A music box slowing to a stop", play: (v) => [[N.E5, 0], [N.D5, 0.18], [N.C5, 0.4], [N.G4, 0.7]].forEach(([f, at], i) => v.bell({ at, f: f * (1 - i * 0.008), vol: 0.1, parts: INST.musicBox, wet: 0.3 })) },
          { id: "womp", name: "Soft Womp-Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G4, dur: 0.18, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01 }); v.tone({ at: 0.22, f: N.E4, to: N.C4, glide: 0.35, dur: 0.42, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01, vib: [6, 4] }); } },
          { id: "lullaby-bell", name: "Lullaby Bell", desc: "Two low bells, calm and kind", play: (v) => { v.bell({ f: N.C5, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); v.bell({ at: 0.35, f: N.A4, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); } },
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
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "party-pop", name: "Party Pop", desc: "A popper goes off, then sprinkles fall", play: (v) => { v.tone({ f: 900, to: 220, glide: 0.04, dur: 0.06, vol: 0.2, attack: 0.001 }); v.noise({ f: 1600, dur: 0.05, vol: 0.14, q: 0.8, attack: 0.001 }); [N.G6, N.E6, N.C7, N.A6, N.D7].forEach((f, i) => v.bell({ at: 0.1 + i * 0.07, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.5 })); } },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA' with a roll", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
        ],
      },
    ],
  });
})();
