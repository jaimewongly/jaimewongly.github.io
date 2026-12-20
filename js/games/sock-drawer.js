/* Sock Drawer (repo: sock-drawer) - sound candidates.
 * "Now" copies sock-drawer/js/audio.js (SD_AUDIO.play), as called from sock-drawer/js/game.js.
 * The game's tone() has a 10 ms attack and glides over the whole sound, so the helper below does too.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(f, start, dur, type, vol, f2)
  const st = (v, f, at, dur, type, vol, f2) => v.tone({ at, f, to: f2, glide: dur, dur, type: type || "sine", vol, attack: 0.01 });
  // the game's tick(): 30 ms of noise with a built-in cubic fade, through a narrow band-pass (Q 2.5).
  // synth.js fades noise with its own envelope instead of baking the fade into the noise, so this is close, not exact.
  const tick = (v, at, vol, f) => v.noise({ at, f: f || 2400, q: 2.5, dur: 0.03, vol, attack: 0.001 });
  const semi = (n) => Math.pow(2, n / 12);

  // a soft cottony "pff", for socks landing
  const pff = (v, at, vol, f) => v.noise({ at, filter: "lowpass", f: f || 2200, to: (f || 2200) * 0.5, dur: 0.06, vol: vol || 0.08, q: 0.8, attack: 0.006 });
  // a wooden clothes peg snapping shut
  const peg = (v, at, vol) => { v.noise({ at, f: 3200, dur: 0.018, vol: vol || 0.12, q: 3, attack: 0.001 }); v.tone({ at, f: 1500, to: 1100, glide: 0.02, dur: 0.03, vol: (vol || 0.12) * 0.5, attack: 0.001 }); };

  window.SoundLab.addGame({
    id: "sock-drawer",
    name: "Sock Drawer",
    emoji: "🧦",
    group: "new",
    repo: "sock-drawer",
    accent: "#ff9fb8",
    accent2: "#c9b6e8",
    blurb: "Pairing socks with Tumble the raccoon. Today's sounds are soft little tones; pairs hang on the clothesline at the win. No background music.",
    events: [
      {
        id: "sock", name: "Put a sock in", emoji: "🧦",
        note: "Plays on every sock you place, so it repeats a lot. It steps up a little as you drag across squares: this is the first sock.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft rising 'bwip'", play: (v) => st(v, 392, 0, 0.14, "triangle", 0.2, 520) },
          { id: "sock-plop", name: "Sock Plop", desc: "A cottony 'pff' as the sock lands", play: (v) => { pff(v, 0, 0.12); v.tone({ f: 620, to: 820, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.006, lp: 2000 }); } },
          { id: "cotton-pluck", name: "Cotton Pluck", desc: "A warm little thumb-piano note", play: (v) => v.bell({ f: N.G5, vol: 0.18, parts: INST.kalimba, len: 0.2 }) },
          { id: "woolly-boop", name: "Woolly Boop", desc: "A round, soft 'boop' like a fluffy sock", play: (v) => v.tone({ f: 520, to: 780, glide: 0.04, dur: 0.1, vol: 0.18, attack: 0.008, lp: 1600 }) },
        ],
      },
      {
        id: "dot", name: "Mark a square empty", emoji: "•",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high blip", play: (v) => st(v, 880, 0, 0.05, "sine", 0.07) },
          { id: "pencil-dot", name: "Pencil Dot", desc: "A tiny pencil tap", play: (v) => v.noise({ f: 3600, dur: 0.025, vol: 0.16, q: 2, attack: 0.001 }) },
          { id: "wee-pip", name: "Wee Pip", desc: "A teeny glockenspiel pip", play: (v) => v.bell({ f: N.E6, vol: 0.06, parts: INST.glock, len: 0.12 }) },
        ],
      },
      {
        id: "clear", name: "Clear a square", emoji: "🧽",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's little low dip", play: (v) => st(v, 330, 0, 0.08, "sine", 0.07, 250) },
          { id: "soft-erase", name: "Soft Erase", desc: "A quick soft swish", play: (v) => v.noise({ f: 2400, to: 1200, dur: 0.07, vol: 0.12, q: 1, attack: 0.01 }) },
          { id: "pip-down", name: "Pip Down", desc: "A small note that slips down", play: (v) => v.tone({ f: 760, to: 580, glide: 0.06, dur: 0.08, vol: 0.08, type: "triangle", lp: 2400 }) },
        ],
      },
      {
        id: "pair", name: "Socks make a pair", emoji: "👯",
        note: "Plays when two matching socks sit side by side.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's click and two bright notes", play: (v) => { tick(v, 0, 0.9); st(v, 659, 0.02, 0.12, "triangle", 0.14); st(v, 988, 0.08, 0.16, "triangle", 0.12); } },
          { id: "peg-clip", name: "Peg and Plink", desc: "A wooden peg clip and two marimba notes", play: (v) => { peg(v, 0, 0.12); v.bell({ at: 0.02, f: N.E5, vol: 0.16, parts: INST.marimba, wet: 0.2 }); v.bell({ at: 0.09, f: N.B5, vol: 0.15, parts: INST.marimba, wet: 0.2 }); } },
          { id: "matched", name: "Matched!", desc: "Two warm thumb-piano notes, 'found you!'", play: (v) => [N.E5, N.B5].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.14, parts: INST.kalimba, wet: 0.25 })) },
          { id: "sock-hug", name: "Sock Hug", desc: "A soft squish, then a tiny bell", play: (v) => { pff(v, 0, 0.1, 1800); pff(v, 0.05, 0.08, 1800); v.bell({ at: 0.07, f: N.B5, vol: 0.08, parts: INST.glock, len: 0.6, wet: 0.35 }); } },
        ],
      },
      {
        id: "drawer", name: "Drawer gets its 2 socks", emoji: "🗄️",
        note: "Plays just after a drawer is full. Often comes right after the pair sound.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two soft rising notes", play: (v) => { st(v, 784, 0, 0.18, "sine", 0.1); st(v, 1175, 0.07, 0.22, "sine", 0.08); } },
          { id: "drawer-shut", name: "Drawer Shut", desc: "A little wooden slide and a 'tock'", play: (v) => { v.noise({ f: 1600, to: 2400, dur: 0.1, vol: 0.08, q: 1.2, attack: 0.03 }); v.bell({ at: 0.1, f: N.C6, vol: 0.12, parts: INST.marimba, len: 0.6 }); } },
          { id: "tidy-ding", name: "Tidy Ding", desc: "A gentle bell, all tidy", play: (v) => v.bell({ f: N.G5, vol: 0.08, parts: INST.softBell, len: 0.6, wet: 0.35 }) },
        ],
      },
      {
        id: "oops", name: "Oops (rule broken)", emoji: "🙈",
        note: "Plays when pairs touch, a drawer gets too full, or a sock is stuck, with mistake marks on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two soft low dips", play: (v) => { st(v, 262, 0, 0.16, "triangle", 0.12, 233); st(v, 247, 0.13, 0.2, "triangle", 0.1, 208); } },
          { id: "tumble-uh-oh", name: "Tumble's Uh-Oh", desc: "Two soft notes stepping down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.1, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.1, type: "triangle", lp: 1800 }); } },
          { id: "tangled", name: "All Tangled", desc: "A silly little wobble", play: (v) => v.tone({ f: 620, to: 520, glide: 0.22, dur: 0.26, vol: 0.12, type: "triangle", vib: [12, 22], lp: 1800 }) },
        ],
      },
      {
        id: "undo", name: "Undo", emoji: "↩️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short dip down", play: (v) => st(v, 440, 0, 0.08, "triangle", 0.08, 360) },
          { id: "tuck-back", name: "Tuck Back", desc: "A soft wooden 'tock'", play: (v) => v.bell({ f: N.G5, vol: 0.14, parts: INST.marimba, len: 0.3 }) },
          { id: "rewind", name: "Little Rewind", desc: "A tiny swoosh going backwards", play: (v) => v.noise({ f: 3200, to: 1400, dur: 0.08, vol: 0.12, q: 1.2, attack: 0.02 }) },
        ],
      },
      {
        id: "hint", name: "Tumble's hint", emoji: "💡",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three soft notes going up", play: (v) => [523, 659, 784].forEach((f, i) => st(v, f, i * 0.07, 0.16, "sine", 0.09)) },
          { id: "bright-idea", name: "Bright Idea", desc: "Three twinkly glockenspiel notes", play: (v) => [N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.06, parts: INST.glock, len: 0.6, wet: 0.35 })) },
          { id: "psst", name: "Psst!", desc: "A music-box 'psst, look here'", play: (v) => [N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 })) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🎉",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's five-note climb", play: (v) => [523, 659, 784, 1047, 1319].forEach((f, i) => { st(v, f, i * 0.1, 0.32, "triangle", 0.15); st(v, f / 2, i * 0.1, 0.32, "sine", 0.06); }) },
          { id: "laundry-day", name: "Laundry Day", desc: "A bouncy music-box tune, all paired up", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.C7, 0.5]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.1, parts: INST.musicBox, len: 0.8, wet: 0.35 })) },
          { id: "clothesline-cheer", name: "Clothesline Cheer", desc: "A wooden run up and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.15, parts: INST.marimba, wet: 0.2 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.11, parts: INST.kalimba, wet: 0.3 })); } },
          { id: "fresh-clean", name: "Fresh and Clean", desc: "A sparkly swoosh and shiny bells", play: (v) => { v.noise({ f: 2500, to: 6000, dur: 0.35, vol: 0.06, q: 1, attack: 0.12, wet: 0.4 }); [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 0.15 + i * 0.09, f, vol: 0.07, parts: INST.glock, wet: 0.45 })); } },
        ],
      },
      {
        id: "clip", name: "Pair hangs on the clothesline", emoji: "🪢",
        note: "At the win, each pair hops onto the clothesline with a clip, each a step higher. This plays three in a row.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's click and a note per pair", play: (v) => [0, 1, 2].forEach((k) => { const at = k * 0.26; tick(v, at, 0.8, 2000 + k * 160); st(v, 587 * semi(k), at + 0.01, 0.12, "triangle", 0.1); }) },
          { id: "clothes-peg", name: "Clothes Peg", desc: "A wooden peg snap and a marimba note", play: (v) => [0, 1, 2].forEach((k) => { peg(v, k * 0.26, 0.1); v.bell({ at: k * 0.26 + 0.01, f: [N.D5, N.Gb5, N.A5][k], vol: 0.14, parts: INST.marimba }); }) },
          { id: "clip-ting", name: "Clip Ting", desc: "A tiny glockenspiel ting per pair", play: (v) => [0, 1, 2].forEach((k) => v.bell({ at: k * 0.26, f: [N.D6, N.Gb6, N.A6][k], vol: 0.06, parts: INST.glock, len: 0.5, wet: 0.35 })) },
        ],
      },
      {
        id: "tap", name: "Button tap", emoji: "👆",
        note: "Plays when you turn sound on and when you page through How to play.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny blip", play: (v) => st(v, 600, 0, 0.05, "sine", 0.06) },
          { id: "button-tick", name: "Button Tick", desc: "A soft wooden button tick", play: (v) => v.bell({ f: N.A5, vol: 0.08, parts: INST.marimba, len: 0.2 }) },
          { id: "soft-pip", name: "Soft Pip", desc: "A gentle little pip", play: (v) => v.tone({ f: 900, dur: 0.05, vol: 0.05, attack: 0.004 }) },
        ],
      },
    ],
  });
})();
