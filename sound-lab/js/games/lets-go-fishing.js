/* Let's Go Fishing! (repo: lets-go-fishing-remake) - sound candidates.
 * "Now" copies lets-go-fishing-remake/js/sounds.js (S.* and yip()), as called from js/game.js.
 * The game sends its reverb through a room at 0.6 gain, so its wet amounts are scaled by 0.6 here.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const ROOM = 0.6;
  // the game's own tone(), hiss() and bell(), with their defaults
  const tn = (v, o) => v.tone(Object.assign({ glide: 0.1, dur: 0.2, vol: 0.2, type: "sine", attack: 0.005 }, o, { wet: (o.wet == null ? 0.25 : o.wet) * ROOM }));
  const hs = (v, o) => v.noise(Object.assign({ dur: 0.3, vol: 0.2, f: 1200, q: 0.8, filter: "bandpass", attack: 0.01 }, o, { glide: o.dur || 0.3, wet: (o.wet == null ? 0.2 : o.wet) * ROOM }));
  const KAL = [[1, 1, 0.7], [5.95, 0.2, 0.07], [3.01, 0.06, 0.12]];
  const bl = (v, o) => (o.parts || KAL).forEach(([r, a, d]) => tn(v, { at: o.at || 0, f: o.f * r, dur: d, vol: (o.vol == null ? 0.12 : o.vol) * a, attack: 0.003, wet: o.wet == null ? 0.3 : o.wet }));
  const C5 = 523.25, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, D5 = 587.33, B4 = 493.88;
  const CLICKS = [2480, 2650, 2420, 2590, 2700]; // the game picks 2400-2700 at random per click

  window.SoundLab.addGame({
    id: "lets-go-fishing",
    name: "Let's Go Fishing!",
    emoji: "🎣",
    group: "big",
    repo: "lets-go-fishing-remake",
    accent: "#ff9fb6",
    accent2: "#a6e08a",
    blurb: "Casting, nibbles, reeling and happy puppies by the lake, all in a soft little room echo. No music, just the pond. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "tap", name: "Button tap", emoji: "👆",
        note: "Every menu button, closing a card, toggling a tank decoration.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny rising blip", play: (v) => tn(v, { f: 620, to: 900, glide: 0.04, dur: 0.07, vol: 0.08, wet: 0.1 }) },
          { id: "water-drop", name: "Water Drop", desc: "A single clear droplet", play: (v) => v.tone({ f: 900, to: 1600, glide: 0.035, dur: 0.06, vol: 0.08, attack: 0.002, wet: 0.15 }) },
          { id: "boat-tok", name: "Boat Tok", desc: "A soft knock on the little wooden boat", play: (v) => v.bell({ f: N.A5, vol: 0.1, parts: INST.marimba, len: 0.35, wet: 0.08 }) },
          { id: "bubble-pop", name: "Bubble Pop", desc: "A tiny round bubble pop", play: (v) => v.tone({ f: 500, to: 1000, glide: 0.03, dur: 0.06, vol: 0.1, attack: 0.002, wet: 0.1 }) },
        ],
      },
      {
        id: "whoosh", name: "Cast swing", emoji: "🌬️",
        note: "When you let go to cast; the bobber lands 0.7 s later.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft rising whoosh", play: (v) => hs(v, { dur: 0.35, vol: 0.12, f: 600, to: 2400, q: 1.2, attack: 0.08 }) },
          { id: "rod-swish", name: "Rod Swish", desc: "A quick swish and a little whistle of line", play: (v) => { v.noise({ f: 1500, to: 4000, dur: 0.25, vol: 0.1, q: 1, attack: 0.03 }); v.tone({ f: 900, to: 1800, glide: 0.2, dur: 0.22, vol: 0.03, attack: 0.04, wet: 0.15 }); } },
          { id: "reel-zip", name: "Reel Zip", desc: "The reel spins out with quick clicks", play: (v) => { for (let i = 0; i < 9; i++) v.tone({ at: i * 0.03, f: 2400, dur: 0.015, vol: 0.03, type: "square", attack: 0.001, lp: 4000 }); v.noise({ f: 1200, to: 3000, dur: 0.28, vol: 0.05, q: 1, attack: 0.05 }); } },
        ],
      },
      {
        id: "cast", name: "Bobber lands (cast)", emoji: "🎯",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's round plop and a little spray", play: (v) => { tn(v, { f: 520, to: 130, glide: 0.12, dur: 0.16, vol: 0.28, wet: 0.35 }); hs(v, { at: 0.01, dur: 0.18, vol: 0.06, f: 2200, q: 0.9 }); } },
          { id: "plink-ripple", name: "Plink & Ripple", desc: "A light plink with three tiny ripples", play: (v) => { v.tone({ f: 700, to: 1500, glide: 0.045, dur: 0.11, vol: 0.12, attack: 0.002, wet: 0.35 }); [0.12, 0.22, 0.32].forEach((at, i) => v.tone({ at, f: 600 - i * 80, to: 900 - i * 100, glide: 0.04, dur: 0.06, vol: 0.04 - i * 0.01, wet: 0.4 })); } },
          { id: "pebble", name: "Pebble Toss", desc: "A tiny, high 'tlok' like a pebble in the pond", play: (v) => { v.tone({ f: 1100, to: 500, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.001, wet: 0.4 }); v.noise({ f: 3000, dur: 0.05, vol: 0.04 }); } },
          { id: "bloop", name: "Pond Bloop", desc: "A round 'bloop' into still water", play: (v) => { v.tone({ f: 300, to: 760, glide: 0.07, dur: 0.12, vol: 0.18, attack: 0.003, wet: 0.35 }); v.noise({ at: 0.05, f: 1600, dur: 0.1, vol: 0.05, q: 0.8 }); } },
        ],
      },
      {
        id: "nibble", name: "Nibble", emoji: "🐟",
        note: "One to three tiny nibbles while you wait for a bite.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high blip", play: (v) => tn(v, { f: 1100, to: 800, glide: 0.03, dur: 0.05, vol: 0.06, wet: 0.2 }) },
          { id: "tiny-bloop", name: "Tiny Bloop", desc: "A little bubble rising to the top", play: (v) => v.tone({ f: 600, to: 1100, glide: 0.04, dur: 0.05, vol: 0.06, attack: 0.003, wet: 0.25 }) },
          { id: "bobber-bob", name: "Bobber Bob", desc: "Two tiny taps as the bobber twitches", play: (v) => [0, 0.06].forEach((at, i) => v.tone({ at, f: 1300 - i * 150, to: 950 - i * 100, glide: 0.02, dur: 0.035, vol: 0.05, attack: 0.002, wet: 0.2 })) },
          { id: "ripple-tick", name: "Ripple Tick", desc: "A faint kalimba tick on the water", play: (v) => v.bell({ f: N.E6, vol: 0.04, parts: INST.kalimba, len: 0.3, wet: 0.2 }) },
        ],
      },
      {
        id: "ear", name: "Puppy's ear perks up", emoji: "👂",
        note: "Only with the Papillon: a hint just before a bite.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's single soft bell", play: (v) => bl(v, { f: G5 * 2, vol: 0.05 }) },
          { id: "ear-flick", name: "Ear Flick", desc: "A tiny flick and a sparkle", play: (v) => { v.noise({ f: 3500, to: 5000, dur: 0.04, vol: 0.04, q: 1.5, attack: 0.005 }); v.bell({ at: 0.04, f: N.B6, vol: 0.035, parts: INST.glock, len: 0.4, wet: 0.3 }); } },
          { id: "curious-boop", name: "Curious Boop", desc: "A little 'hm?' that bends up", play: (v) => v.tone({ f: 800, to: 1250, glide: 0.1, dur: 0.13, vol: 0.06, type: "triangle", attack: 0.01, lp: 3000, wet: 0.2 }) },
        ],
      },
      {
        id: "bite", name: "A bite! (tap now)", emoji: "❗",
        note: "This one needs to grab your attention, but not make you jump.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's dip under and a bright two-note 'now!'", play: (v) => { tn(v, { f: 300, to: 110, glide: 0.1, dur: 0.14, vol: 0.25, wet: 0.3 }); bl(v, { at: 0.08, f: E6, vol: 0.1 }); bl(v, { at: 0.18, f: A5 * 2, vol: 0.1 }); } },
          { id: "bell-ring", name: "Rod Bell", desc: "The little bell on the rod tip jingles", play: (v) => [0, 0.06, 0.12, 0.18].forEach((at, i) => v.bell({ at, f: (i % 2 ? N.A6 : N.Ab6), vol: 0.05, parts: INST.chime, len: 0.4, wet: 0.35 })) },
          { id: "exclaim", name: "Exclamation!", desc: "A cartoon 'ding-ding!' going up", play: (v) => { v.bell({ f: N.E6, vol: 0.08, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.09, f: N.B6, vol: 0.08, parts: INST.glock, wet: 0.3 }); } },
          { id: "splash-chime", name: "Splash Chime", desc: "A small splash with a clear kalimba note", play: (v) => { v.noise({ f: 1600, to: 600, dur: 0.14, vol: 0.09, q: 0.7 }); v.bell({ at: 0.06, f: N.A5, vol: 0.14, parts: INST.kalimba, wet: 0.3 }); } },
        ],
      },
      {
        id: "hook", name: "Hooked it!", emoji: "🪝",
        note: "You tapped in time and the reeling starts.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's splashy swish and a rising tug", play: (v) => { hs(v, { dur: 0.25, vol: 0.14, f: 900, q: 0.7, to: 400 }); tn(v, { f: 200, to: 360, glide: 0.08, dur: 0.12, vol: 0.12, type: "triangle" }); } },
          { id: "line-zing", name: "Line Zing", desc: "The line pulls tight with a bright 'zing'", play: (v) => { v.tone({ f: 900, to: 1800, glide: 0.08, dur: 0.14, vol: 0.07, type: "triangle", attack: 0.004, lp: 4000, wet: 0.2 }); v.noise({ f: 2500, dur: 0.06, vol: 0.05, q: 1.2, attack: 0.002 }); } },
          { id: "gotcha-pop", name: "Gotcha Pop", desc: "A happy pop and a twinkle", play: (v) => { v.tone({ f: 500, to: 1100, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.002, wet: 0.15 }); v.bell({ at: 0.07, f: N.G6, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.35 }); } },
          { id: "splashy-tug", name: "Splashy Tug", desc: "A splash and a wobbly tug on the line", play: (v) => { v.noise({ f: 1800, to: 800, dur: 0.2, vol: 0.12, q: 0.7, attack: 0.005 }); v.tone({ at: 0.03, f: 520, to: 700, glide: 0.1, dur: 0.14, vol: 0.06, type: "triangle", vib: [18, 25], lp: 2500 }); } },
        ],
      },
      {
        id: "click", name: "Reel clicks", emoji: "🎡",
        note: "Ticks every 0.075 s while you hold to reel, so it repeats a lot. Here: five.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny square-wave ticks", play: (v) => CLICKS.forEach((f, i) => tn(v, { at: i * 0.075, f, dur: 0.018, vol: 0.035, type: "square", attack: 0.001, wet: 0.05 })) },
          { id: "soft-ratchet", name: "Soft Ratchet", desc: "A soft, papery ratchet", play: (v) => CLICKS.forEach((f, i) => v.noise({ at: i * 0.075, f: f + 600, dur: 0.02, vol: 0.06, q: 3, attack: 0.001 })) },
          { id: "wooden-reel", name: "Wooden Reel", desc: "Little wooden clicks, like an old reel", play: (v) => CLICKS.forEach((f, i) => v.bell({ at: i * 0.075, f: i % 2 ? N.E6 : N.D6, vol: 0.04, parts: INST.marimba, len: 0.15 })) },
          { id: "bead-tick", name: "Bead Tick", desc: "Tiny round ticks, like beads on a string", play: (v) => CLICKS.forEach((f, i) => v.tone({ at: i * 0.075, f: 1800, dur: 0.02, vol: 0.04, attack: 0.002 })) },
        ],
      },
      {
        id: "splash", name: "Fish leaps out (splash)", emoji: "💦",
        note: "Plays on every catch, together with the catch tune (or the junk tune).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two-layer splash", play: (v) => { hs(v, { dur: 0.45, vol: 0.18, f: 1400, to: 500, q: 0.6 }); hs(v, { at: 0.05, dur: 0.3, vol: 0.08, f: 3200, q: 1 }); } },
          { id: "big-splosh", name: "Big Splosh", desc: "A round, bouncy splash", play: (v) => { v.noise({ f: 2000, to: 700, dur: 0.35, vol: 0.16, q: 0.7, attack: 0.005, wet: 0.15 }); v.tone({ f: 450, to: 900, glide: 0.05, dur: 0.08, vol: 0.08, attack: 0.003, wet: 0.15 }); } },
          { id: "sparkly-splash", name: "Sparkly Splash", desc: "A splash with droplets plinking down", play: (v) => { v.noise({ f: 1600, to: 600, dur: 0.3, vol: 0.13, q: 0.6, attack: 0.005, wet: 0.15 }); [0.12, 0.2, 0.3].forEach((at, i) => v.tone({ at, f: 1000 - i * 120, to: 1700 - i * 150, glide: 0.03, dur: 0.05, vol: 0.05, attack: 0.002, wet: 0.3 })); } },
        ],
      },
      {
        id: "catch", name: "Fish caught", emoji: "🐟",
        note: "Plays right along with the splash.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four rising bells", play: (v) => [C5, E5, G5, C6].forEach((f, i) => bl(v, { at: 0.1 + i * 0.09, f, vol: 0.13 })) },
          { id: "splashy-yay", name: "Splashy Yay", desc: "A splash out of the water, then a kalimba 'yay'", play: (v) => { v.noise({ f: 1400, to: 500, dur: 0.35, vol: 0.13, q: 0.6 }); [N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.2 + i * 0.1, f, vol: 0.13, parts: INST.kalimba, wet: 0.3 })); } },
          { id: "marimba-catch", name: "Marimba Catch", desc: "A woody 'da-da-DA!'", play: (v) => [N.C5, N.E5, N.A5].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })) },
          { id: "music-box-catch", name: "Music-Box Catch", desc: "A tinkly three-note music box", play: (v) => [N.G5, N.B5, N.D6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
        ],
      },
      {
        id: "junk", name: "Caught junk", emoji: "🥾",
        note: "Plays with the splash when you reel in an old boot or the like.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three stepping-down triangle notes", play: (v) => [G5, E5, C5].forEach((f, i) => tn(v, { at: i * 0.11, f, dur: 0.16, vol: 0.09, type: "triangle" })) },
          { id: "boot-clunk", name: "Boot Clunk", desc: "A hollow clunk and a soggy squelch", play: (v) => { v.bell({ f: N.D5, vol: 0.12, parts: INST.marimba, wet: 0.15 }); v.noise({ at: 0.12, f: 1200, to: 700, dur: 0.16, vol: 0.1, q: 1.5, attack: 0.02 }); } },
          { id: "silly-squeak", name: "Silly Squeak", desc: "A rubber-ducky 'squeak?'", play: (v) => v.tone({ f: 1100, to: 1500, glide: 0.12, dur: 0.16, vol: 0.06, type: "triangle", vib: [22, 40], lp: 3500, attack: 0.01, wet: 0.2 }) },
        ],
      },
      {
        id: "newfish", name: "New kind of fish!", emoji: "📖",
        note: "Half a second after the catch (the game waits 0.5 s; here it plays at once). Also when you buy a tank decoration.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three soft bells", play: (v) => [G5, C6, E6].forEach((f, i) => bl(v, { at: i * 0.08, f, vol: 0.07, parts: [[1, 1, 1], [2.76, 0.2, 0.3]] })) },
          { id: "page-sparkle", name: "Fish-Book Sparkle", desc: "A page flip and a shiny sparkle", play: (v) => { v.noise({ f: 1200, to: 3000, dur: 0.16, vol: 0.07, q: 0.6, attack: 0.03 }); [N.E6, N.B6].forEach((f, i) => v.bell({ at: 0.16 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
          { id: "harp-sweep", name: "Harp Sweep", desc: "A quick dreamy run up the harp", play: (v) => [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.06, parts: INST.harp, len: 0.6, wet: 0.45 })) },
          { id: "celesta-hello", name: "Celesta Hello", desc: "A gentle 'nice to meet you' on the celesta", play: (v) => [N.C6, N.G5, N.E6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.08, parts: INST.celesta, wet: 0.4 })) },
        ],
      },
      {
        id: "lost", name: "It got away", emoji: "💨",
        note: "When the fish escapes while reeling, or you were too slow to tap.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two sliding-down notes", play: (v) => { tn(v, { f: D5, to: B4, glide: 0.2, dur: 0.3, vol: 0.09, type: "triangle" }); tn(v, { at: 0.22, f: B4, to: 392, glide: 0.25, dur: 0.38, vol: 0.08, type: "triangle" }); } },
          { id: "swish-away", name: "Swish Away", desc: "A splashy tail flick, swimming off", play: (v) => { v.noise({ f: 1800, to: 500, dur: 0.25, vol: 0.12, q: 0.8 }); v.tone({ at: 0.1, f: 500, to: 300, dur: 0.18, vol: 0.06, wet: 0.3 }); } },
          { id: "aww-bubbles", name: "Aww Bubbles", desc: "Three slow bubbles drifting down", play: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.18, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.07, attack: 0.008 })) },
          { id: "kalimba-shrug", name: "Kalimba Shrug", desc: "Two thumb-piano notes, 'oh well'", play: (v) => [N.E5, N.C5].forEach((f, i) => v.bell({ at: i * 0.16, f, vol: 0.07, parts: INST.kalimba, wet: 0.3 })) },
        ],
      },
      {
        id: "yip", name: "Puppy yip", emoji: "🐶",
        note: "After every catch, when your puppy asks for a fish, and when you pick a puppy. Here: the Sheltie. The Papillon is higher and quicker, the Shih Tzu x Peke a low 'boof'.",
        candidates: [
          // The game glides each yip up (to 35%) then back down to 0.8x and band-passes it (Q 3).
          // synth.js has one glide and no band-pass, so: the upward glide only, and a resonant low-pass + high-pass.
          { id: "now", now: true, name: "Now", desc: "Today's two buzzy little yips", play: (v) => [0, 0.17].forEach((at) => v.tone({ at, f: 900, to: 1200, glide: 0.11 * 0.35, dur: 0.11, vol: 0.12, type: "sawtooth", attack: 0.01, lp: 1560, lpq: 3, hp: 900, wet: 0.2 * ROOM })) },
          { id: "soft-arf", name: "Soft Arf", desc: "Two round, friendly little 'arf's", play: (v) => [0, 0.17].forEach((at) => { v.tone({ at, f: 820, to: 1150, glide: 0.035, dur: 0.1, vol: 0.1, type: "triangle", attack: 0.008, lp: 2500, wet: 0.12 }); v.noise({ at, f: 1800, dur: 0.05, vol: 0.04, q: 2, attack: 0.005 }); }) },
          { id: "happy-pant", name: "Happy Pant", desc: "Happy puppy panting and a tiny squeak", play: (v) => { [0, 0.12, 0.24].forEach((at) => v.noise({ at, f: 2200, dur: 0.07, vol: 0.06, q: 1.2, attack: 0.02 })); v.tone({ at: 0.36, f: 1100, to: 1500, glide: 0.06, dur: 0.1, vol: 0.06, type: "triangle", attack: 0.01, lp: 3000, wet: 0.15 }); } },
        ],
      },
      {
        id: "complete", name: "All 12 fish found!", emoji: "🏆",
        note: "Once, when the fish book is complete. Rare.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's six rising bells", play: (v) => [C5, E5, G5, C6, E6, G5 * 2].forEach((f, i) => bl(v, { at: i * 0.1, f, vol: 0.11 })) },
          { id: "harp-fanfare", name: "Harp Fanfare", desc: "A harp sweep up, then a warm bell chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.06, parts: INST.harp, len: 0.6, wet: 0.45 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
          { id: "music-box-party", name: "Music-Box Party", desc: "A tinkly winning tune on a music box", play: (v) => [[N.C6, 0], [N.E6, 0.12], [N.G6, 0.24], [N.E6, 0.36], [N.G6, 0.48], [N.C7, 0.62]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "sparkle-shower", name: "Sparkle Shower", desc: "A rain of twinkles over a soft chord", play: (v) => { [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.5 })); [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: 0.4, f, vol: 0.06, parts: INST.softBell, wet: 0.4 })); } },
        ],
      },
    ],
  });
})();
