/* Cookie Rush (repo: cookie-bakery) - sound candidates.
 * "Now" copies cookie-bakery/js/audio.js (Sfx.pick ... Sfx.win), as called from js/game.js.
 * Sfx.pour() is never called by the game, so it is left out. The music-box music is not here.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's Sfx.tone: 10 ms attack, pitch slide over the whole length
  const t = (v, f, dur, o) => {
    o = o || {};
    v.tone({ at: o.delay || 0, f, to: o.slideTo, glide: dur, dur, type: o.type || "sine", vol: o.vol || 0.12, attack: 0.01 });
  };
  // the game's Sfx.noise: band-passed noise (Q 1) with a straight-line fade.
  // synth.js fades on a curve instead, so the tail is a little shorter here.
  const n = (v, dur, vol, at, f) => v.noise({ at: at || 0, dur, vol, f: f || 1200, q: 1, attack: 0.001 });

  window.SoundLab.addGame({
    id: "cookie-rush",
    name: "Cookie Rush",
    emoji: "🍪",
    group: "big",
    repo: "cookie-bakery",
    accent: "#f6a9b9",
    accent2: "#98e0c0",
    blurb: "Hazel's busy bakery: mixing, baking, icing and packing against the clock. Today it's lots of little beeps and whooshes under a bouncy music-box tune (music not included here).",
    events: [
      {
        id: "pick", name: "Pick up / tap", emoji: "👆",
        note: "Picking up a cookie or tin, choosing a day, the sound button. Plays constantly.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny bright blip", play: (v) => t(v, 740, 0.06, { type: "triangle", vol: 0.06 }) },
          { id: "sugar-tick", name: "Sugar Tick", desc: "A tiny tinkle, like a sugar cube on a plate", play: (v) => v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.12 }) },
          { id: "wooden-tap", name: "Wooden Spoon", desc: "A soft knock of a wooden spoon", play: (v) => v.bell({ f: N.E6, vol: 0.1, parts: INST.marimba, len: 0.25 }) },
          { id: "paper-pop", name: "Paper Pop", desc: "A light little pop, like a cupcake liner", play: (v) => { v.tone({ f: 900, to: 1300, glide: 0.03, dur: 0.05, vol: 0.08, attack: 0.003 }); v.noise({ f: 3000, dur: 0.03, vol: 0.06, q: 1.2, attack: 0.001 }); } },
        ],
      },
      {
        id: "drop", name: "Put down", emoji: "🫳",
        note: "A cookie lands on the plate or shelf, a baked tray comes out, or the dough finishes mixing.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft falling boop", play: (v) => t(v, 520, 0.09, { vol: 0.08, slideTo: 380 }) },
          { id: "soft-plonk", name: "Soft Plonk", desc: "A cookie set gently on a plate", play: (v) => { v.tone({ f: 820, to: 560, glide: 0.06, dur: 0.08, vol: 0.09, attack: 0.003 }); v.noise({ f: 2400, dur: 0.025, vol: 0.05, q: 1.5, attack: 0.001 }); } },
          { id: "kalimba-set", name: "Kalimba Set", desc: "A warm thumb-piano 'there you go'", play: (v) => v.bell({ f: N.G5, vol: 0.09, parts: INST.kalimba, len: 0.3, wet: 0.2 }) },
          { id: "tray-clink", name: "Tray Clink", desc: "A little clink of a baking tray", play: (v) => v.bell({ f: N.D6, vol: 0.06, parts: INST.chime, len: 0.18 }) },
        ],
      },
      {
        id: "nope", name: "Can't do that", emoji: "🙅",
        note: "Wrong icing, full shelves, busy ovens, a locked day. Fairly common when rushing.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low buzzy beeps", play: (v) => { t(v, 220, 0.1, { type: "square", vol: 0.03 }); t(v, 180, 0.12, { type: "square", vol: 0.03, delay: 0.08 }); } },
          { id: "uh-uh", name: "Uh-uh", desc: "Two soft notes going down, like 'uh-uh'", play: (v) => { v.tone({ f: N.E5, dur: 0.09, vol: 0.08, type: "triangle", lp: 2000, attack: 0.008 }); v.tone({ at: 0.1, f: N.C5, dur: 0.13, vol: 0.08, type: "triangle", lp: 2000, attack: 0.008 }); } },
          { id: "spoon-tok", name: "Spoon Tok-Tok", desc: "Two dull wooden knocks", play: (v) => [N.C6, N.A5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.09, parts: INST.marimba, len: 0.2 })) },
          { id: "boop-down", name: "Little Boop", desc: "A tiny bendy 'oops'", play: (v) => v.tone({ f: 700, to: 480, glide: 0.12, dur: 0.15, vol: 0.08, attack: 0.008, vib: [12, 10] }) },
        ],
      },
      {
        id: "squish", name: "Fill a tin", emoji: "🥣",
        note: "A scoop of dough goes into a cookie tin. The pitch wobbles a bit each time; this is a middle one.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low falling squish", play: (v) => t(v, 230, 0.1, { vol: 0.08, slideTo: 120 }) },
          { id: "dough-plop", name: "Dough Plop", desc: "A soft, squishy plop of dough", play: (v) => { v.tone({ f: 600, to: 950, glide: 0.05, dur: 0.07, vol: 0.09, attack: 0.004 }); v.noise({ f: 1400, dur: 0.05, vol: 0.06, q: 2, attack: 0.002 }); } },
          { id: "squidge", name: "Squidge", desc: "A squelchy little press", play: (v) => { v.noise({ f: 900, to: 2200, dur: 0.08, vol: 0.12, q: 3, attack: 0.008 }); v.tone({ f: 700, to: 500, dur: 0.07, vol: 0.04, attack: 0.005 }); } },
          { id: "scoop", name: "Scoop", desc: "A round 'bloop' as the scoop lets go", play: (v) => v.tone({ f: 480, to: 900, glide: 0.07, dur: 0.1, vol: 0.1, attack: 0.005, lp: 2500 }) },
        ],
      },
      {
        id: "whisk", name: "Mix the dough", emoji: "🌀",
        note: "Tapping the bowl. Six whisks over about a second.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's six quick swishes", play: (v) => { for (let i = 0; i < 6; i++) n(v, 0.07, 0.04, i * 0.18, 1400 + (i % 2) * 600); } },
          { id: "whisk-bowl", name: "Whisk in a Bowl", desc: "Swishes with a light ting off the bowl", play: (v) => { for (let i = 0; i < 6; i++) { v.noise({ at: i * 0.18, f: i % 2 ? 2600 : 1800, to: i % 2 ? 1800 : 2600, dur: 0.09, vol: 0.09, q: 1.5, attack: 0.01 }); if (i % 2 === 0) v.bell({ at: i * 0.18 + 0.02, f: N.B6, vol: 0.012, parts: INST.chime, len: 0.15 }); } } },
          { id: "stir-stir", name: "Stir Stir Stir", desc: "Round, soft stirs going round and round", play: (v) => { for (let i = 0; i < 4; i++) v.noise({ at: i * 0.27, f: 1200, to: 3000, glide: 0.2, dur: 0.24, vol: 0.08, q: 2, attack: 0.05 }); } },
        ],
      },
      {
        id: "oven-in", name: "Into the oven", emoji: "🔥",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low thump and a puff", play: (v) => { t(v, 160, 0.15, { type: "triangle", vol: 0.08 }); n(v, 0.1, 0.04, 0.05, 800); } },
          { id: "door-clunk", name: "Oven Door", desc: "A soft clunk of the oven door closing", play: (v) => { v.bell({ f: N.G5, vol: 0.08, parts: INST.marimba, len: 0.3 }); v.noise({ f: 1800, dur: 0.04, vol: 0.08, q: 1.5, attack: 0.001 }); v.noise({ at: 0.04, f: 900, to: 2500, dur: 0.25, vol: 0.04, q: 0.8, attack: 0.05 }); } },
          { id: "warm-whoosh", name: "Warm Whoosh", desc: "A cozy puff of warm air", play: (v) => { v.noise({ f: 700, to: 2400, glide: 0.25, dur: 0.3, vol: 0.1, q: 1, attack: 0.06 }); v.tone({ at: 0.05, f: N.C5, to: N.G5, glide: 0.2, dur: 0.25, vol: 0.03, attack: 0.04 }); } },
        ],
      },
      {
        id: "ding", name: "Cookies baked", emoji: "⏲️",
        note: "The oven timer: the tray is ready to take out.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's high double ding", play: (v) => { t(v, 1318, 0.5, { vol: 0.06 }); t(v, 1760, 0.4, { vol: 0.03, delay: 0.02 }); } },
          { id: "kitchen-timer", name: "Kitchen Timer", desc: "A little wind-up timer bell: ding-ding", play: (v) => [0, 0.14].forEach((at) => v.bell({ at, f: N.E6, vol: 0.07, parts: INST.triangle, len: 0.5, wet: 0.2 })) },
          { id: "glock-ready", name: "Ready Chime", desc: "Two happy bell notes going up", play: (v) => { v.bell({ f: N.G5, vol: 0.08, parts: INST.glock, len: 0.5, wet: 0.25 }); v.bell({ at: 0.12, f: N.E6, vol: 0.08, parts: INST.glock, len: 0.7, wet: 0.25 }); } },
          { id: "toaster", name: "Pop-Up Ding", desc: "A springy pop and a bright ding", play: (v) => { v.tone({ f: 700, to: 1400, glide: 0.04, dur: 0.06, vol: 0.06, attack: 0.002 }); v.bell({ at: 0.06, f: N.A6, vol: 0.06, parts: INST.softBell, len: 0.4, wet: 0.2 }); } },
        ],
      },
      {
        id: "sizzle", name: "Nearly burning!", emoji: "♨️",
        note: "A warning once per tray, when it's been in too long.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's high hiss", play: (v) => n(v, 0.5, 0.035, 0, 5000) },
          { id: "hiss-tick", name: "Hiss and Tick", desc: "A hiss with two quick timer ticks", play: (v) => { v.noise({ filter: "highpass", f: 4000, dur: 0.45, vol: 0.05, attack: 0.02 }); [0, 0.12].forEach((at) => v.bell({ at, f: N.B6, vol: 0.04, parts: INST.glock, len: 0.1 })); } },
          { id: "uh-oh-bell", name: "Uh-Oh Bell", desc: "A quick worried bell: hurry, hurry", play: (v) => [0, 0.1, 0.2].forEach((at, i) => v.bell({ at, f: i === 2 ? N.D6 : N.F6, vol: 0.05, parts: INST.glock, len: 0.2 })) },
        ],
      },
      {
        id: "pipe", name: "Icing", emoji: "🎂",
        note: "Squeezing an icing bag onto the cookie on the plate.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising whistle with a hiss", play: (v) => { t(v, 500, 0.35, { vol: 0.05, slideTo: 900 }); n(v, 0.3, 0.02, 0, 3000); } },
          { id: "squeeze", name: "Squeeze Bag", desc: "A soft, squishy squeeze of icing", play: (v) => { v.noise({ f: 1200, to: 2600, glide: 0.3, dur: 0.32, vol: 0.08, q: 4, attack: 0.04 }); v.tone({ f: 600, to: 800, dur: 0.3, vol: 0.025, attack: 0.04, vib: [9, 15] }); } },
          { id: "swirl", name: "Sweet Swirl", desc: "A gentle swirly slide up", play: (v) => v.tone({ f: N.C5, to: N.C6, glide: 0.3, dur: 0.35, vol: 0.06, type: "triangle", lp: 2500, attack: 0.03, vib: [7, 12] }) },
        ],
      },
      {
        id: "sparkle", name: "Icing done", emoji: "✨",
        note: "The decorated cookie is ready.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three quick high twinkles", play: (v) => [1568, 2093, 2637].forEach((f, i) => t(v, f, 0.15, { vol: 0.04, delay: i * 0.05 })) },
          { id: "sprinkles", name: "Sprinkles", desc: "Tiny bell sprinkles falling on top", play: (v) => [N.E7, N.C7, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.035, parts: INST.glock, len: 0.25, wet: 0.35 })) },
          { id: "music-box-ta-da", name: "Music-Box Ta-da", desc: "A tiny music-box 'ta-da'", play: (v) => { v.bell({ f: N.G6, vol: 0.06, parts: INST.musicBox, len: 0.4, wet: 0.3 }); v.bell({ at: 0.1, f: N.C7, vol: 0.06, parts: INST.musicBox, len: 0.6, wet: 0.3 }); } },
        ],
      },
      {
        id: "pack", name: "Cookie packed", emoji: "📦",
        note: "Into an order box. It climbs a step with each cookie in the box; this is the 2nd cookie.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short bright beep", play: (v) => t(v, 880 + 2 * 120, 0.1, { type: "triangle", vol: 0.07 }) },
          { id: "box-tap", name: "Box Tap", desc: "A light tap on a cardboard box with a ting", play: (v) => { v.noise({ f: 1600, dur: 0.03, vol: 0.08, q: 1.5, attack: 0.001 }); v.bell({ at: 0.01, f: N.D6, vol: 0.06, parts: INST.kalimba, len: 0.3 }); } },
          { id: "kalimba-count", name: "Kalimba Count", desc: "A warm thumb-piano note for each cookie", play: (v) => v.bell({ f: N.E6, vol: 0.09, parts: INST.kalimba, len: 0.4, wet: 0.2 }) },
          { id: "glock-step", name: "Glock Step", desc: "A clear little bell", play: (v) => v.bell({ f: N.E6, vol: 0.06, parts: INST.glock, len: 0.3, wet: 0.2 }) },
        ],
      },
      {
        id: "box-done", name: "Box finished", emoji: "🎀",
        note: "A full order box leaves. Also plays when you open the shop for the day.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four quick rising notes", play: (v) => [784, 988, 1175, 1568].forEach((f, i) => t(v, f, 0.2, { type: "triangle", vol: 0.08, delay: i * 0.07 })) },
          { id: "shop-bell", name: "Shop Door Bell", desc: "The little bell over a bakery door", play: (v) => [0, 0.08, 0.16].forEach((at, i) => v.bell({ at, f: [N.E6, N.G6, N.C7][i], vol: 0.06, parts: INST.triangle, len: 0.5, wet: 0.3 })) },
          { id: "ribbon-run", name: "Ribbon Run", desc: "A glittery bell run, all tied up", play: (v) => [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.06, parts: INST.glock, len: 0.45, wet: 0.3 })) },
        ],
      },
      {
        id: "trash", name: "Into the bin / burnt", emoji: "🗑️",
        note: "Binning a cookie, or a tray burning in the oven.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's buzzy slide down and a thud", play: (v) => { t(v, 300, 0.25, { type: "sawtooth", vol: 0.025, slideTo: 120 }); n(v, 0.12, 0.05, 0.05, 600); } },
          { id: "bin-lid", name: "Bin Lid", desc: "A soft clang of a little bin lid", play: (v) => { v.noise({ f: 2000, dur: 0.06, vol: 0.08, q: 1, attack: 0.001 }); v.bell({ at: 0.01, f: N.A5, vol: 0.04, parts: INST.chime, len: 0.3 }); } },
          { id: "aww", name: "Aww", desc: "A gentle sad slide down", play: (v) => v.tone({ f: N.G5, to: N.C5, glide: 0.3, dur: 0.35, vol: 0.07, type: "triangle", lp: 1800, attack: 0.02, vib: [5, 6] }) },
        ],
      },
      {
        id: "tick", name: "Last seconds", emoji: "⏱️",
        note: "Once a second for the last 15 seconds of the day.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny sharp click", play: (v) => t(v, 1200, 0.04, { type: "square", vol: 0.025 }) },
          { id: "clock-tock", name: "Clock Tock", desc: "A soft wooden clock tick", play: (v) => v.bell({ f: N.G6, vol: 0.06, parts: INST.marimba, len: 0.12 }) },
          { id: "timer-tick", name: "Timer Tick", desc: "A tiny metal kitchen-timer tick", play: (v) => { v.noise({ f: 4000, dur: 0.02, vol: 0.06, q: 3, attack: 0.001 }); v.tone({ f: 2200, dur: 0.03, vol: 0.02, attack: 0.002 }); } },
        ],
      },
      {
        id: "win", name: "Day done with stars", emoji: "⭐",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising fanfare with a high ring", play: (v) => { [523, 659, 784, 1046, 1318].forEach((f, i) => t(v, f, 0.25, { type: "triangle", vol: 0.09, delay: i * 0.09 })); t(v, 1568, 0.5, { vol: 0.06, delay: 0.5 }); } },
          { id: "music-box-hooray", name: "Music-Box Hooray", desc: "A twinkly music-box tune to close the shop", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.G6, 0.48], [N.C7, 0.62]].forEach(([f, at]) => v.bell({ at, f, vol: 0.07, parts: INST.musicBox, wet: 0.35 })) },
          { id: "bakery-bells", name: "Bakery Bells", desc: "A happy run, then a warm bell chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.09, parts: INST.kalimba, wet: 0.3 })); [N.E6, N.G6, N.C7].forEach((f) => v.bell({ at: 0.42, f, vol: 0.05, parts: INST.softBell, wet: 0.4 })); } },
        ],
      },
    ],
  });
})();
