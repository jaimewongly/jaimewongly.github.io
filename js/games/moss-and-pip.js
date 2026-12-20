/* Moss & Pip (repo: moss-and-pip) - sound candidates.
 * "Now" copies moss-and-pip/js/sound.js (Sfx.step ... Sfx.win), as called from js/room.js,
 * js/title.js and js/ending.js (the ending's glade lights use Sfx.tone directly). No music.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's Sfx.tone: 10 ms attack, pitch slide over the whole length
  const t = (v, f, dur, o) => {
    o = o || {};
    v.tone({ at: o.delay || 0, f, to: o.slideTo, glide: dur, dur, type: o.type || "sine", vol: o.vol || 0.12, attack: 0.01 });
  };
  // a soft leafy footstep: a short rustle with a tiny woody tick on top
  const leafStep = (v, at, hi) => { v.noise({ at, f: hi ? 3200 : 2600, dur: 0.05, vol: 0.06, q: 1.2, attack: 0.006 }); v.tone({ at, f: hi ? 900 : 780, to: hi ? 700 : 600, dur: 0.04, vol: 0.03, attack: 0.004 }); };

  window.SoundLab.addGame({
    id: "moss-and-pip",
    name: "Moss & Pip",
    emoji: "🌿",
    group: "big",
    repo: "moss-and-pip",
    accent: "#86c06a",
    accent2: "#ff8a65",
    blurb: "Two little friends fetching festival lanterns through the burrows under Willowby Glade. Today it's small, simple blips and no music, so there's lots of room for woodland charm.",
    events: [
      {
        id: "step", name: "Moss takes a step", emoji: "👣",
        note: "Every step, alternating high and low. Shown here as two steps. Plays all the time.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low soft blips", play: (v) => { t(v, 300, 0.05, { type: "triangle", vol: 0.05 }); t(v, 260, 0.05, { type: "triangle", vol: 0.05, delay: 0.22 }); } },
          { id: "leafy-steps", name: "Leafy Steps", desc: "Soft little rustles in the moss", play: (v) => { leafStep(v, 0, true); leafStep(v, 0.22, false); } },
          { id: "pitter-pat", name: "Pitter-Pat", desc: "Tiny wooden pats, like small feet", play: (v) => { v.bell({ f: N.G6, vol: 0.05, parts: INST.marimba, len: 0.12 }); v.bell({ at: 0.22, f: N.E6, vol: 0.05, parts: INST.marimba, len: 0.12 }); } },
          { id: "dewdrop", name: "Dewdrops", desc: "Two tiny drips, like stepping on dew", play: (v) => [0, 0.22].forEach((at, i) => v.tone({ at, f: i ? 900 : 1050, to: i ? 1500 : 1700, glide: 0.035, dur: 0.05, vol: 0.05, attack: 0.003 })) },
        ],
      },
      {
        id: "bonk", name: "Bump into something", emoji: "🪨",
        note: "Walking into a wall, thorns, water or a closed gate. Common.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low buzzy bonk", play: (v) => t(v, 160, 0.09, { type: "square", vol: 0.03, slideTo: 110 }) },
          { id: "soft-boing", name: "Soft Boing", desc: "A tiny rubbery bounce off the wall", play: (v) => v.tone({ f: 500, to: 800, glide: 0.08, dur: 0.12, vol: 0.08, type: "triangle", lp: 2200, attack: 0.005, vib: [20, 30] }) },
          { id: "mossy-thud", name: "Mossy Thud", desc: "A soft, cushioned bump with a woody tok", play: (v) => { v.bell({ f: N.D5, vol: 0.1, parts: INST.marimba, len: 0.2 }); v.noise({ f: 1500, dur: 0.03, vol: 0.05, q: 1, attack: 0.001 }); } },
          { id: "oof", name: "Little Oof", desc: "A cute tiny 'oof' sliding down", play: (v) => v.tone({ f: 750, to: 500, glide: 0.08, dur: 0.1, vol: 0.08, type: "triangle", lp: 2000, attack: 0.006 }) },
        ],
      },
      {
        id: "swap", name: "Swap places", emoji: "🔄",
        note: "Moss walks into Pip and they trade spots.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick up-and-down whoop", play: (v) => { t(v, 500, 0.08, { type: "triangle", vol: 0.07, slideTo: 800 }); t(v, 800, 0.08, { type: "triangle", vol: 0.06, delay: 0.07, slideTo: 500 }); } },
          { id: "hop-swap", name: "Hop Swap", desc: "Two springy hops past each other", play: (v) => { v.tone({ f: 600, to: 1100, glide: 0.07, dur: 0.09, vol: 0.08, attack: 0.004 }); v.tone({ at: 0.09, f: 800, to: 1400, glide: 0.07, dur: 0.09, vol: 0.07, attack: 0.004 }); } },
          { id: "sparkle-swap", name: "Sparkle Swap", desc: "A swish and a little twinkle", play: (v) => { v.noise({ f: 1500, to: 4000, glide: 0.12, dur: 0.14, vol: 0.08, q: 1.5, attack: 0.02 }); v.bell({ at: 0.08, f: N.E7, vol: 0.03, parts: INST.glock, len: 0.3, wet: 0.3 }); } },
        ],
      },
      {
        id: "chirp", name: "Pip talks", emoji: "🌰",
        note: "Each time Pip says something.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny rising tweet", play: (v) => t(v, 1200, 0.06, { vol: 0.05, slideTo: 1600 }) },
          { id: "chitter", name: "Chitter", desc: "A quick little double chirp", play: (v) => [0, 0.06].forEach((at, i) => v.tone({ at, f: 1300 + i * 200, to: 1800 + i * 200, glide: 0.03, dur: 0.045, vol: 0.05, attack: 0.003 })) },
          { id: "hmm", name: "Curious Hmm?", desc: "A bendy, questioning 'hm?'", play: (v) => v.tone({ f: 900, to: 1300, glide: 0.09, dur: 0.12, vol: 0.06, type: "triangle", lp: 3000, attack: 0.01, vib: [14, 20] }) },
        ],
      },
      {
        id: "stay", name: "Pip, stay!", emoji: "✋",
        note: "Telling Pip to wait in place.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two notes going down", play: (v) => { t(v, 700, 0.08, { type: "triangle", vol: 0.07 }); t(v, 520, 0.1, { type: "triangle", vol: 0.07, delay: 0.08 }); } },
          { id: "kalimba-stay", name: "Kalimba Stay", desc: "Two warm thumb-piano notes settling down", play: (v) => [N.G5, N.C5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.08, parts: INST.kalimba, len: 0.4 })) },
          { id: "plant-pop", name: "Plant Feet", desc: "A soft pop, like settling into the grass", play: (v) => { v.tone({ f: 900, to: 600, glide: 0.06, dur: 0.08, vol: 0.07, attack: 0.004 }); v.noise({ at: 0.04, f: 2500, dur: 0.06, vol: 0.04, q: 1, attack: 0.01 }); } },
        ],
      },
      {
        id: "come", name: "Pip, come!", emoji: "👋",
        note: "Calling Pip back to follow again.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two notes going up", play: (v) => { t(v, 520, 0.08, { type: "triangle", vol: 0.07 }); t(v, 780, 0.1, { type: "triangle", vol: 0.07, delay: 0.08 }); } },
          { id: "kalimba-come", name: "Kalimba Come", desc: "Two warm thumb-piano notes calling up", play: (v) => [N.C5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.08, parts: INST.kalimba, len: 0.4 })) },
          { id: "whistle", name: "Friendly Whistle", desc: "A tiny 'come here' whistle", play: (v) => { v.tone({ f: 1000, to: 1400, glide: 0.07, dur: 0.09, vol: 0.05, attack: 0.01 }); v.tone({ at: 0.12, f: 1100, to: 1700, glide: 0.08, dur: 0.11, vol: 0.05, attack: 0.01 }); } },
        ],
      },
      {
        id: "click", name: "Button / door", emoji: "🚪",
        note: "Menu buttons, the title screen, talking boxes and going into a burrow.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft blip", play: (v) => t(v, 660, 0.05, { type: "triangle", vol: 0.06 }) },
          { id: "acorn-tap", name: "Acorn Tap", desc: "A light woody tap", play: (v) => v.bell({ f: N.E6, vol: 0.08, parts: INST.marimba, len: 0.18 }) },
          { id: "leaf-flip", name: "Leaf Flip", desc: "A tiny papery flick", play: (v) => { v.noise({ f: 3500, dur: 0.03, vol: 0.06, q: 1.5, attack: 0.002 }); v.tone({ f: 1100, dur: 0.035, vol: 0.025, attack: 0.003 }); } },
        ],
      },
      {
        id: "plate", name: "Pressure plate", emoji: "🔘",
        note: "Someone steps on or off a plate.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny buzzy click", play: (v) => t(v, 420, 0.06, { type: "square", vol: 0.025 }) },
          { id: "stone-click", name: "Stone Click", desc: "A small stone pressing down: click", play: (v) => { v.noise({ f: 2200, dur: 0.025, vol: 0.08, q: 2, attack: 0.001 }); v.bell({ f: N.A5, vol: 0.06, parts: INST.marimba, len: 0.15 }); } },
          { id: "clunk-up", name: "Clunk-Clink", desc: "A low clunk with a light metal clink", play: (v) => { v.bell({ f: N.D5, vol: 0.07, parts: INST.marimba, len: 0.2 }); v.bell({ at: 0.03, f: N.A6, vol: 0.02, parts: INST.chime, len: 0.15 }); } },
        ],
      },
      {
        id: "gate", name: "Gate opens", emoji: "⛩️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low notes going up", play: (v) => { t(v, 330, 0.12, { type: "triangle", vol: 0.07 }); t(v, 494, 0.16, { type: "triangle", vol: 0.07, delay: 0.1 }); } },
          { id: "wooden-creak", name: "Wooden Gate", desc: "A soft wooden creak swinging open", play: (v) => { v.tone({ f: 600, to: 900, glide: 0.25, dur: 0.28, vol: 0.04, type: "triangle", lp: 2500, attack: 0.03, vib: [18, 25] }); v.bell({ at: 0.24, f: N.G5, vol: 0.07, parts: INST.marimba, len: 0.3 }); } },
          { id: "chime-open", name: "Open Chime", desc: "A little rising bell: the way is open", play: (v) => [N.E5, N.B5, N.E6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.06, parts: INST.chime, len: 0.6, wet: 0.3 })) },
        ],
      },
      {
        id: "lantern", name: "Got a lantern", emoji: "🏮",
        note: "Picking up a lantern; also when the last lantern is hung in the ending.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four quick rising twinkles", play: (v) => [784, 988, 1175, 1568].forEach((f, i) => t(v, f, 0.18, { vol: 0.056, delay: i * 0.07 })) },
          { id: "lantern-glow", name: "Lantern Glow", desc: "A warm bell chord that lights up", play: (v) => [N.G5, N.B5, N.D6, N.G6].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.055, parts: INST.softBell, len: 0.5, wet: 0.4 })) },
          { id: "firefly", name: "Firefly Twinkle", desc: "Fireflies gathering into a glow", play: (v) => [N.D7, N.G6, N.B6, N.E7, N.G7].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.035, parts: INST.glock, len: 0.4, wet: 0.45 })) },
        ],
      },
      {
        id: "win", name: "Room complete", emoji: "🎉",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising fanfare with a high ring", play: (v) => { [523, 659, 784, 1046, 1318].forEach((f, i) => t(v, f, 0.25, { type: "triangle", vol: 0.067, delay: i * 0.09 })); t(v, 1568, 0.5, { vol: 0.045, delay: 0.5 }); } },
          { id: "festival-tune", name: "Festival Tune", desc: "A happy kalimba tune for two friends", play: (v) => [[N.C5, 0], [N.E5, 0.1], [N.G5, 0.2], [N.A5, 0.3], [N.G5, 0.42], [N.C6, 0.56]].forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.kalimba, wet: 0.3 })) },
          { id: "glade-bells", name: "Glade Bells", desc: "A music-box run and a soft bell chord", play: (v) => { [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.07, parts: INST.musicBox, wet: 0.35 })); [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.045, parts: INST.softBell, wet: 0.45 })); } },
        ],
      },
      {
        id: "glade-lights", name: "The glade lights up", emoji: "🌟",
        note: "Once, in the ending: six little lanterns light one after another.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's six soft notes climbing slowly", play: (v) => { for (let i = 0; i < 6; i++) t(v, 660 + i * 98, 0.25, { vol: 0.035, delay: i * 0.26 }); } },
          { id: "lantern-chimes", name: "Lantern Chimes", desc: "Six wind-chime notes, one per lantern", play: (v) => [N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: i * 0.26, f, vol: 0.05, parts: INST.chime, wet: 0.45 })) },
          { id: "music-box-glow", name: "Music-Box Glow", desc: "A slow music-box climb, warm and sleepy", play: (v) => [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7].forEach((f, i) => v.bell({ at: i * 0.26, f, vol: 0.05, parts: INST.musicBox, wet: 0.4 })) },
        ],
      },
    ],
  });
})();
