/* Cozy Kitchen (repo: cozy-kitchen) - sound candidates.
 * "Now" copies the fx in cozy-kitchen/js/audio.js, as called from js/game.js and js/steps.js
 * (tone(): sine by default, 5 ms attack, glide over the whole sound; noise(): starts at full volume,
 * band-pass by default, sweep over the whole sound). The game has no reverb, so "Now" is dry.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  // the game's own tone() and noise(), translated
  const tn = (v, f, dur, o) => { o = o || {}; v.tone({ at: o.at || 0, f, to: o.to, glide: dur, dur, type: o.type || "sine", vol: o.vol == null ? 0.2 : o.vol, attack: 0.005 }); };
  const nz = (v, dur, o) => { o = o || {}; v.noise({ at: o.at || 0, dur, f: o.freq || 1200, to: o.sweep, glide: dur, q: o.q || 1, filter: o.filter || "bandpass", vol: o.vol == null ? 0.2 : o.vol, attack: 0.001 }); };
  const GLUGS = [0.3, 0.45, 0.6, 0.75];
  const STARS = [784, 988, 1175];

  window.SoundLab.addGame({
    id: "cozy-kitchen",
    name: "Cozy Kitchen",
    emoji: "🍳",
    group: "big",
    repo: "cozy-kitchen",
    accent: "#ec8f55",
    accent2: "#8fd18a",
    blurb: "Cracking, pouring, stirring, chopping and baking, with a bouncy retro-console tune playing underneath. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "tap", name: "Button tap", emoji: "👆",
        note: "Menu buttons, picking a recipe, and a few in-game taps (dropping the cherry, choosing a frosting, taking out the bake).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short triangle beep", play: (v) => tn(v, 660, 0.08, { type: "triangle", vol: 0.12 }) },
          { id: "spoon-tap", name: "Wooden Spoon", desc: "A little wooden 'tok', like a spoon on a bowl", play: (v) => v.bell({ f: N.E5, vol: 0.14, parts: INST.marimba, len: 0.35, wet: 0.05 }) },
          { id: "bubble-pop", name: "Bubble Pop", desc: "A round, soft pop", play: (v) => v.tone({ f: 520, to: 1050, glide: 0.035, dur: 0.07, vol: 0.12, attack: 0.002 }) },
          { id: "teacup-tink", name: "Teacup Tink", desc: "A tiny 'tink' on a china cup", play: (v) => v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.3, wet: 0.15 }) },
        ],
      },
      {
        id: "chop", name: "Chop", emoji: "🔪",
        note: "Plays on every chop, so it repeats a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's sharp tick and a low thump", play: (v) => { nz(v, 0.06, { freq: 2200, q: 2, vol: 0.3 }); tn(v, 150, 0.08, { to: 70, vol: 0.3 }); } },
          { id: "board", name: "Wooden Board", desc: "A warm 'tok' on a thick cutting board", play: (v) => { v.bell({ f: N.D4, vol: 0.2, parts: INST.marimba, wet: 0.05 }); v.noise({ f: 1800, dur: 0.02, vol: 0.06, q: 1.5 }); } },
          { id: "crisp", name: "Crisp Veggie", desc: "A crunchy little 'chk', like a fresh carrot", play: (v) => { v.noise({ f: 3200, to: 1800, dur: 0.05, vol: 0.14, q: 1.4, attack: 0.001 }); v.noise({ at: 0.015, f: 5000, dur: 0.03, vol: 0.05, q: 2 }); v.tone({ f: 200, to: 110, dur: 0.05, vol: 0.1 }); } },
          { id: "kalimba-chop", name: "Kalimba Chop", desc: "A woody tap with a tiny musical note", play: (v) => { v.noise({ f: 2000, dur: 0.025, vol: 0.08, q: 2 }); v.bell({ f: N.G4, vol: 0.1, parts: INST.kalimba, wet: 0.15 }); } },
        ],
      },
      {
        id: "knock", name: "Egg knock", emoji: "🥚",
        note: "A gentle knock on the bowl that doesn't crack the egg yet.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's little triangle knock and tick", play: (v) => { tn(v, 300, 0.05, { type: "triangle", vol: 0.2, to: 200 }); nz(v, 0.03, { freq: 3000, vol: 0.12 }); } },
          { id: "bowl-tink", name: "Bowl Tink", desc: "A light tap on the rim of a china bowl", play: (v) => { v.bell({ f: N.A5, vol: 0.06, parts: INST.chime, len: 0.2, wet: 0.1 }); v.noise({ f: 3500, dur: 0.02, vol: 0.05, q: 2, attack: 0.001 }); } },
          { id: "shell-tok", name: "Shell Tok", desc: "A hollow little 'tok' of eggshell", play: (v) => { v.bell({ f: N.G5, vol: 0.12, parts: INST.marimba, len: 0.5, wet: 0.05 }); v.noise({ f: 2800, dur: 0.025, vol: 0.08, q: 1.5, attack: 0.001 }); } },
        ],
      },
      {
        id: "crack", name: "Egg crack", emoji: "🍳",
        note: "A clean crack, then the yolk drops in with a 'plip' a quarter second later. If it took two knocks to crack, there's no plip.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's crackly snap, then a rising plip", play: (v) => { nz(v, 0.09, { freq: 3800, q: 3, vol: 0.35 }); tn(v, 520, 0.08, { type: "triangle", vol: 0.12, to: 380 }); tn(v, 500, 0.14, { to: 900, vol: 0.18, at: 0.25 }); } },
          { id: "shell-plop", name: "Crack & Plop", desc: "A tiny crack, then the egg plops in the bowl", play: (v) => { v.noise({ f: 4000, dur: 0.04, vol: 0.12, q: 2.5, attack: 0.001 }); v.tone({ at: 0.1, f: 380, to: 140, dur: 0.12, vol: 0.07, wet: 0.2 }); } },
          { id: "crickle", name: "Crickle", desc: "A crinkly little run of shell crackles", play: (v) => { for (let i = 0; i < 4; i++) v.noise({ at: i * 0.025, f: 3500 + i * 500, dur: 0.025, vol: 0.13, q: 3 }); } },
          { id: "tok-split", name: "Tok & Split", desc: "A knock on the bowl's edge, then a soft split", play: (v) => { v.bell({ f: N.A5, vol: 0.07, parts: INST.chime, len: 0.25, wet: 0.2 }); v.noise({ at: 0.08, f: 2600, to: 1200, dur: 0.07, vol: 0.09, q: 1.5 }); } },
        ],
      },
      {
        id: "splat", name: "Egg splat (too hard)", emoji: "💥",
        note: "When the egg is lifted too high and knocked too hard.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's wet sweep down and a low thud", play: (v) => { nz(v, 0.35, { freq: 900, sweep: 200, q: 0.6, vol: 0.4 }); tn(v, 220, 0.25, { to: 60, vol: 0.2 }); } },
          { id: "cartoon-splat", name: "Cartoon Splat", desc: "A big comic 'splat!' that slides down", play: (v) => { v.noise({ f: 2200, to: 700, dur: 0.3, vol: 0.22, q: 0.7, attack: 0.002 }); v.tone({ f: 700, to: 260, glide: 0.18, dur: 0.2, vol: 0.1, attack: 0.002 }); } },
          { id: "squish", name: "Gooey Squish", desc: "A wobbly, gooey squish", play: (v) => { v.noise({ f: 1400, to: 900, dur: 0.25, vol: 0.16, q: 1.2, attack: 0.01 }); v.tone({ f: 620, to: 420, dur: 0.25, vol: 0.07, type: "triangle", vib: [14, 40], lp: 2000 }); } },
        ],
      },
      {
        id: "glug", name: "Pouring glugs", emoji: "🥛",
        note: "Repeats about every 0.13 s while pouring, climbing higher as the cup fills. Here: four glugs at a rising level.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising sine glugs", play: (v) => GLUGS.forEach((p, i) => tn(v, 220 + 500 * p, 0.09, { to: 300 + 520 * p, vol: 0.14, at: i * 0.13 })) },
          { id: "water-bloop", name: "Water Bloops", desc: "Quick little bubbly bloops", play: (v) => GLUGS.forEach((p, i) => v.tone({ at: i * 0.13, f: 600 + 500 * p, to: 1000 + 700 * p, glide: 0.04, dur: 0.06, vol: 0.1, attack: 0.003 })) },
          { id: "kalimba-fill", name: "Kalimba Fill", desc: "Thumb-piano notes stepping up as it fills", play: (v) => [N.C5, N.D5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.13, f, vol: 0.1, parts: INST.kalimba, len: 0.4, wet: 0.15 })) },
          { id: "trickle", name: "Trickle", desc: "A soft, splashy trickle", play: (v) => GLUGS.forEach((p, i) => v.noise({ at: i * 0.13, f: 1500 + 1500 * p, dur: 0.08, vol: 0.1, q: 3, attack: 0.01 })) },
        ],
      },
      {
        id: "spill", name: "Spill / splash", emoji: "💦",
        note: "When the cup overflows, or batter splashes or squashes from stirring too fast.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's dull splash and a little drop", play: (v) => { nz(v, 0.12, { freq: 700, q: 1, vol: 0.2 }); tn(v, 330, 0.12, { to: 180, vol: 0.08 }); } },
          { id: "sploosh", name: "Sploosh", desc: "A bright little splash", play: (v) => { v.noise({ f: 1800, to: 700, dur: 0.16, vol: 0.14, q: 0.7, attack: 0.003 }); v.tone({ f: 760, to: 380, glide: 0.1, dur: 0.12, vol: 0.07 }); } },
          { id: "drip-drop", name: "Drip-Drop", desc: "Two droplets plinking down", play: (v) => [0, 0.09].forEach((at, i) => v.tone({ at, f: 850 - i * 120, to: 1500 - i * 200, glide: 0.04, dur: 0.07, vol: 0.1, attack: 0.002 })) },
        ],
      },
      {
        id: "swish", name: "Stir swish", emoji: "🥣",
        note: "Plays every quarter turn while you stir or roll dough.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft swish", play: (v) => nz(v, 0.12, { freq: 1800, sweep: 900, q: 0.7, vol: 0.08 }) },
          { id: "whisk-swirl", name: "Whisk Swirl", desc: "A light, airy whisk", play: (v) => v.noise({ f: 3200, to: 2200, dur: 0.12, vol: 0.07, q: 1.2, attack: 0.03 }) },
          { id: "spoon-clink", name: "Spoon Clink", desc: "A swish with a tiny clink on the bowl", play: (v) => { v.noise({ f: 2200, to: 1400, dur: 0.1, vol: 0.05, q: 0.8, attack: 0.02 }); v.bell({ at: 0.02, f: N.E6, vol: 0.025, parts: INST.glock, len: 0.25, wet: 0.1 }); } },
          { id: "soft-swoosh", name: "Soft Swoosh", desc: "A gentle round swoosh", play: (v) => v.noise({ f: 900, to: 2000, dur: 0.13, vol: 0.1, q: 0.6, attack: 0.05, wet: 0.1 }) },
        ],
      },
      {
        id: "plop", name: "Plop (dough ball / ingredient in)", emoji: "🧆",
        note: "When a dough ball is rolled, or the right ingredient goes in.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low plop and a soft puff", play: (v) => { tn(v, 380, 0.12, { to: 140, vol: 0.25 }); nz(v, 0.05, { freq: 900, vol: 0.1 }); } },
          { id: "bowl-plop", name: "Bowl Plop", desc: "A quick, bright plop into the bowl", play: (v) => { v.tone({ f: 760, to: 320, glide: 0.08, dur: 0.1, vol: 0.14, attack: 0.002 }); v.noise({ f: 2400, dur: 0.02, vol: 0.05, q: 1.5, attack: 0.001 }); } },
          { id: "kalimba-add", name: "Kalimba Add", desc: "A soft drop and a warm thumb-piano note", play: (v) => { v.noise({ f: 1600, dur: 0.03, vol: 0.05, q: 1 }); v.bell({ at: 0.01, f: N.E5, vol: 0.13, parts: INST.kalimba, wet: 0.2 }); } },
          { id: "happy-bloop", name: "Happy Bloop", desc: "A cheerful upward 'bloop'", play: (v) => v.tone({ f: 480, to: 1000, glide: 0.06, dur: 0.09, vol: 0.13, attack: 0.003 }) },
        ],
      },
      {
        id: "oops", name: "Wrong ingredient", emoji: "😅",
        note: "Picking an ingredient out of order.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two falling triangle notes", play: (v) => { tn(v, 330, 0.14, { type: "triangle", vol: 0.12 }); tn(v, 262, 0.2, { type: "triangle", vol: 0.12, at: 0.12 }); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two soft notes that step down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "pot-clang", name: "Pot Lid Wobble", desc: "A tiny wobbly lid clatter", play: (v) => { v.bell({ f: 640, vol: 0.08, parts: INST.triangle, len: 0.4, wet: 0.2 }); v.tone({ at: 0.05, f: 660, to: 600, dur: 0.3, vol: 0.03, vib: [18, 20] }); } },
          { id: "spoon-bonk", name: "Spoon Bonk", desc: "A wooden spoon tapping the counter twice", play: (v) => [0, 0.11].forEach((at) => v.bell({ at, f: N.A4, vol: 0.08, parts: INST.marimba, wet: 0.1 })) },
        ],
      },
      {
        id: "flip", name: "Pancake flip", emoji: "🥞",
        note: "The pancake flips up and lands back in the pan.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising whoosh and a low pat", play: (v) => { nz(v, 0.14, { freq: 1400, sweep: 3000, vol: 0.12 }); tn(v, 240, 0.1, { at: 0.22, to: 120, vol: 0.18 }); } },
          { id: "toss-pat", name: "Toss & Pat", desc: "A whoosh up, then a soft pat in the pan", play: (v) => { v.noise({ f: 900, to: 2600, dur: 0.18, vol: 0.1, q: 1, attack: 0.05 }); v.tone({ at: 0.24, f: 640, to: 320, glide: 0.06, dur: 0.08, vol: 0.12, attack: 0.002 }); v.noise({ at: 0.24, f: 2500, dur: 0.025, vol: 0.06, q: 1.5, attack: 0.001 }); } },
          { id: "flip-bell", name: "Flip & Ting", desc: "A whoosh up and a wooden landing note", play: (v) => { v.noise({ f: 900, to: 2600, dur: 0.18, vol: 0.1, q: 1, attack: 0.05 }); v.bell({ at: 0.24, f: N.G5, vol: 0.14, parts: INST.marimba, wet: 0.15 }); } },
        ],
      },
      {
        id: "ding", name: "Oven ding (it's ready)", emoji: "🔔",
        note: "Bake or flip timing: rings once when it's exactly ready, your cue to tap.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two high bell tones", play: (v) => { tn(v, 1568, 0.6, { vol: 0.15 }); tn(v, 2093, 0.5, { vol: 0.08, at: 0.02 }); } },
          { id: "timer-bell", name: "Kitchen Timer", desc: "A little wind-up timer's 'tring-ring'", play: (v) => [0, 0.05, 0.1, 0.15, 0.2].forEach((at, i) => v.bell({ at, f: i % 2 ? N.E6 : N.Eb6, vol: 0.04, parts: INST.chime, len: 0.3, wet: 0.3 })) },
          { id: "soft-ding", name: "Soft Ding", desc: "One round bell, warm and calm", play: (v) => v.bell({ f: N.E5, vol: 0.08, parts: INST.softBell, attack: 0.008, wet: 0.35 }) },
          { id: "ding-dong", name: "Ding-Dong", desc: "Two friendly doorbell notes", play: (v) => { v.bell({ f: N.E6, vol: 0.06, parts: INST.chime, wet: 0.35 }); v.bell({ at: 0.28, f: N.C6, vol: 0.06, parts: INST.chime, wet: 0.35 }); } },
        ],
      },
      {
        id: "simmer", name: "Simmering pot", emoji: "🍲",
        note: "A steady bubbling hiss for the whole 'mind the heat' step (8 s), louder and brighter as the heat goes up. Here: a short bit at medium heat.",
        candidates: [
          // The game runs one looping noise bed (band-pass, Q 0.6) at 0.04 + 0.2 x heat, 900 + 2600 x heat Hz.
          // The lab can't hold a sound steady, so overlapping soft-attack bursts stand in for the loop.
          { id: "now", now: true, name: "Now", desc: "Today's steady bubbling hiss", play: (v) => { for (let i = 0; i < 8; i++) v.noise({ at: i * 0.18, f: 2150, q: 0.6, dur: 0.4, vol: 0.14, attack: 0.15 }); } },
          { id: "bubbly-pot", name: "Bubbly Pot", desc: "A soft hiss with little bubbles popping", play: (v) => { for (let i = 0; i < 8; i++) v.noise({ at: i * 0.18, f: 1400, q: 0.6, dur: 0.4, vol: 0.07, attack: 0.15 }); [0.1, 0.35, 0.5, 0.8, 1.0, 1.25].forEach((at, i) => { const f = 700 + ((i * 137) % 5) * 90; v.tone({ at, f, to: f * 1.8, glide: 0.04, dur: 0.06, vol: 0.06, attack: 0.003 }); }); } },
          { id: "gentle-sizzle", name: "Gentle Sizzle", desc: "A light sizzle with tiny crackles", play: (v) => { for (let i = 0; i < 8; i++) v.noise({ at: i * 0.18, f: 4000, filter: "highpass", dur: 0.4, vol: 0.05, attack: 0.15 }); [0.07, 0.22, 0.31, 0.55, 0.7, 0.93, 1.1, 1.3].forEach((at) => v.noise({ at, f: 5000, q: 3, dur: 0.015, vol: 0.06, attack: 0.001 })); } },
        ],
      },
      {
        id: "paint", name: "Frosting dabs", emoji: "🎂",
        note: "Soft dabs while you spread frosting (one every few finger moves). Here: three.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's very soft muffled dabs", play: (v) => [0, 0.09, 0.18].forEach((at) => nz(v, 0.08, { freq: 900, q: 0.6, vol: 0.05, filter: "lowpass", at })) },
          { id: "creamy-swipe", name: "Creamy Swipe", desc: "Smooth, creamy little swipes", play: (v) => [0, 0.09, 0.18].forEach((at) => v.noise({ at, f: 1500, to: 1100, dur: 0.09, vol: 0.06, q: 0.7, attack: 0.025 })) },
          { id: "butter-knife", name: "Butter Knife", desc: "Light, airy spreading strokes", play: (v) => [0, 0.09, 0.18].forEach((at) => v.noise({ at, f: 3000, filter: "highpass", dur: 0.06, vol: 0.03, attack: 0.015 })) },
          { id: "squishy-swirl", name: "Squishy Swirl", desc: "Soft squishy dabs with a tiny lift", play: (v) => [0, 0.09, 0.18].forEach((at) => { v.tone({ at, f: 700, to: 900, glide: 0.06, dur: 0.07, vol: 0.04, attack: 0.01, lp: 1500 }); v.noise({ at, f: 1500, filter: "lowpass", dur: 0.05, vol: 0.04, attack: 0.01 }); }) },
        ],
      },
      {
        id: "rattle", name: "Sprinkles falling", emoji: "🌈",
        note: "Repeats every 0.08 s while sprinkles are falling. Here: six.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick high rattle", play: (v) => { for (let i = 0; i < 6; i++) nz(v, 0.05, { freq: 5000, q: 2, vol: 0.06, at: i * 0.08 }); } },
          { id: "sugar-patter", name: "Sugar Patter", desc: "Tiny twinkly notes, like sugar sparkles", play: (v) => [N.E7, N.C7, N.G7, N.D7, N.A6, N.F7].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.02, parts: INST.glock, len: 0.15, wet: 0.2 })) },
          { id: "rain-tin", name: "Rain on Tin", desc: "Little ticks, like rain on a tin roof", play: (v) => { for (let i = 0; i < 6; i++) v.noise({ at: i * 0.08 + (i % 2) * 0.015, f: 6500, dur: 0.025, vol: 0.07, q: 4, attack: 0.001 }); } },
          { id: "bead-shaker", name: "Bead Shaker", desc: "A soft shaker full of tiny beads", play: (v) => { for (let i = 0; i < 6; i++) v.noise({ at: i * 0.08, f: 4000, filter: "highpass", dur: 0.04, vol: 0.04, attack: 0.008 }); } },
        ],
      },
      {
        id: "boing", name: "Cherry on top", emoji: "🍒",
        note: "The cherry lands on top of the cake.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's springy triangle boing", play: (v) => tn(v, 300, 0.3, { to: 700, type: "triangle", vol: 0.18 }) },
          { id: "cherry-plop", name: "Cherry Plop", desc: "A little plop and a sparkle", play: (v) => { v.tone({ f: 900, to: 420, glide: 0.06, dur: 0.09, vol: 0.12, attack: 0.002 }); v.bell({ at: 0.08, f: N.E6, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.35 }); } },
          { id: "jelly-wobble", name: "Jelly Wobble", desc: "A bouncy, wobbly landing", play: (v) => v.tone({ f: 520, to: 880, glide: 0.25, dur: 0.3, vol: 0.12, type: "triangle", vib: [12, 30], lp: 2500 }) },
        ],
      },
      {
        id: "perfect", name: "Step grade (Perfect!)", emoji: "🌟",
        note: "After each step. Perfect plays all four notes; Great plays the first three, Good the first two.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note triangle fanfare", play: (v) => [523, 659, 784, 1047].forEach((f, i) => tn(v, f, 0.3, { type: "triangle", vol: 0.16, at: i * 0.08 })) },
          { id: "chef-kiss", name: "Chef's Kiss", desc: "A cheeky 'mwah' and a sparkle", play: (v) => { v.tone({ f: 600, to: 1100, glide: 0.06, dur: 0.08, vol: 0.1, attack: 0.002 }); [N.E6, N.B6].forEach((f, i) => v.bell({ at: 0.12 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
          { id: "music-box-yum", name: "Music-Box Yum", desc: "A tinkly little 'yum-yum!' tune", play: (v) => [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: i * 0.11, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA'", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
        ],
      },
      {
        id: "grade-oops", name: "Step grade (Oops)", emoji: "🙈",
        note: "After a step that went wrong (the lowest grade).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two slow falling triangle notes", play: (v) => { tn(v, 330, 0.18, { type: "triangle", vol: 0.14 }); tn(v, 247, 0.28, { type: "triangle", vol: 0.14, at: 0.16 }); } },
          { id: "kalimba-shrug", name: "Kalimba Shrug", desc: "Two thumb-piano notes, 'oh well'", play: (v) => [N.E5, N.C5].forEach((f, i) => v.bell({ at: i * 0.16, f, vol: 0.09, parts: INST.kalimba, wet: 0.3 })) },
          { id: "soft-womp", name: "Soft Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G5, dur: 0.16, vol: 0.08, type: "triangle", lp: 1800, attack: 0.01 }); v.tone({ at: 0.2, f: N.E5, to: N.C5, glide: 0.3, dur: 0.4, vol: 0.08, type: "triangle", lp: 1800, attack: 0.01, vib: [6, 5] }); } },
        ],
      },
      {
        id: "star", name: "Results stars", emoji: "⭐",
        note: "One note per star earned on the results card, 0.45 s apart, each higher. Here: all three.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three rising triangle notes", play: (v) => STARS.forEach((f, i) => { tn(v, f, 0.5, { type: "triangle", vol: 0.18, at: i * 0.45 }); tn(v, f * 2, 0.4, { vol: 0.05, at: i * 0.45 }); }) },
          { id: "star-bells", name: "Star Bells", desc: "Three bright glockenspiel stars", play: (v) => [N.G5, N.B5, N.D6].forEach((f, i) => v.bell({ at: i * 0.45, f, vol: 0.1, parts: INST.glock, wet: 0.35 })) },
          { id: "sparkle-pops", name: "Sparkle Pops", desc: "Each star pops in with a twinkle", play: (v) => [N.G5, N.B5, N.D6].forEach((f, i) => { v.tone({ at: i * 0.45, f: 600, to: 1200, glide: 0.03, dur: 0.05, vol: 0.1, attack: 0.002 }); v.bell({ at: i * 0.45 + 0.05, f: f * 2, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.45 }); }) },
          { id: "kalimba-stars", name: "Kalimba Stars", desc: "Warm thumb-piano notes climbing up", play: (v) => [N.C5, N.E5, N.G5].forEach((f, i) => { v.bell({ at: i * 0.45, f, vol: 0.14, parts: INST.kalimba, wet: 0.3 }); v.bell({ at: i * 0.45, f: f * 2, vol: 0.05, parts: INST.kalimba, wet: 0.3 }); }) },
        ],
      },
      {
        id: "spoon", name: "Gold spoon", emoji: "🥄",
        note: "A bonus after the stars, when every step was Perfect. Rare.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick run of five high tones", play: (v) => [1319, 1568, 1760, 2093, 2637].forEach((f, i) => tn(v, f, 0.3, { vol: 0.08, at: i * 0.06 })) },
          { id: "golden-shimmer", name: "Golden Shimmer", desc: "A dreamy harp sweep up to the top", play: (v) => [N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.06, parts: INST.harp, len: 0.6, wet: 0.45 })) },
          { id: "spoon-chime", name: "Spoon Chime", desc: "A shiny ring with two sparkles", play: (v) => { v.bell({ f: N.E6, vol: 0.06, parts: INST.triangle, wet: 0.4 }); [N.B6, N.E7].forEach((f, i) => v.bell({ at: 0.15 + i * 0.08, f, vol: 0.03, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
        ],
      },
    ],
  });
})();
