/* Let's Go Fishing! (repo: lets-go-fishing-remake) - sound candidates.
 * "Now" copies lets-go-fishing-remake/js/sounds.js (played at the lab's own level).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  // the game's own bell: three sine partials
  const lgfBell = (v, at, f, vol, wet) => v.bell({ at, f, vol, parts: [[1, 1, 0.7], [5.95, 0.2, 0.07], [3.01, 0.06, 0.12]], wet: wet == null ? 0.3 : wet });

  window.SoundLab.addGame({
    id: "lets-go-fishing",
    name: "Let's Go Fishing!",
    emoji: "🎣",
    accent: "#5fc7c0",
    accent2: "#ffb36b",
    blurb: "Casting, bites and catches by the pond. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "cast", name: "Bobber lands (cast)", emoji: "🎯",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's round plop and a little spray", play: (v) => { v.tone({ f: 520, to: 130, glide: 0.12, dur: 0.16, vol: 0.2, wet: 0.35 }); v.noise({ at: 0.01, f: 2200, dur: 0.18, vol: 0.05, q: 0.9, wet: 0.2 }); } },
          { id: "bloop", name: "Pond Bloop", desc: "A deep, round 'bloop' into still water", play: (v) => { v.tone({ f: 180, to: 520, glide: 0.07, dur: 0.12, vol: 0.2, attack: 0.003, wet: 0.35 }); v.noise({ at: 0.05, filter: "lowpass", f: 1200, dur: 0.12, vol: 0.05 }); } },
          { id: "plink-ripple", name: "Plink & Ripple", desc: "A light plink with three tiny ripples", play: (v) => { v.tone({ f: 700, to: 1500, glide: 0.045, dur: 0.11, vol: 0.12, attack: 0.002, wet: 0.35 }); [0.12, 0.22, 0.32].forEach((at, i) => v.tone({ at, f: 600 - i * 80, to: 900 - i * 100, glide: 0.04, dur: 0.06, vol: 0.04 - i * 0.01, wet: 0.4 })); } },
          { id: "whoosh-plop", name: "Whoosh-Plop", desc: "The line whooshes out, then a soft plop", play: (v) => { v.noise({ f: 600, to: 2400, dur: 0.3, vol: 0.08, q: 1.2, attack: 0.08 }); v.tone({ at: 0.3, f: 420, to: 140, glide: 0.1, dur: 0.14, vol: 0.08, wet: 0.35 }); } },
          { id: "reel-zip", name: "Reel Zip", desc: "A clicky reel spinning out, then a splish", play: (v) => { for (let i = 0; i < 8; i++) v.tone({ at: i * 0.028, f: 2400, dur: 0.015, vol: 0.03, type: "square", attack: 0.001, lp: 4000 }); v.noise({ at: 0.24, f: 1500, to: 600, dur: 0.16, vol: 0.1, q: 0.7, wet: 0.25 }); } },
          { id: "pebble", name: "Pebble Toss", desc: "A tiny, high 'tlok' like a pebble in the pond", play: (v) => { v.tone({ f: 1100, to: 500, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.001, wet: 0.4 }); v.noise({ f: 3000, dur: 0.05, vol: 0.04 }); } },
        ],
      },
      {
        id: "bite", name: "A bite! (tap now)", emoji: "❗",
        note: "This one needs to grab your attention, but not make you jump.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's dip under and a bright two-note 'now!'", play: (v) => { v.tone({ f: 300, to: 110, glide: 0.1, dur: 0.14, vol: 0.18, wet: 0.3 }); lgfBell(v, 0.08, N.E6, 0.1); lgfBell(v, 0.18, N.A6, 0.1); } },
          { id: "bobber-dunk", name: "Bobber Dunk", desc: "Two quick bloops as the bobber goes under", play: (v) => [0, 0.1].forEach((at, i) => v.tone({ at, f: 260 - i * 40, to: 120, glide: 0.07, dur: 0.09, vol: 0.18, wet: 0.3 })) },
          { id: "bell-ring", name: "Rod Bell", desc: "The little bell on the rod tip jingles", play: (v) => [0, 0.06, 0.12, 0.18].forEach((at, i) => v.bell({ at, f: (i % 2 ? N.A6 : N.Ab6), vol: 0.05, parts: INST.chime, len: 0.4, wet: 0.35 })) },
          { id: "exclaim", name: "Exclamation!", desc: "A cartoon 'ding-ding!' going up", play: (v) => { v.bell({ f: N.E6, vol: 0.08, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.09, f: N.B6, vol: 0.08, parts: INST.glock, wet: 0.3 }); } },
          { id: "tug", name: "Tug-Tug", desc: "Two low wobbly tugs on the line", play: (v) => [0, 0.14].forEach((at) => v.tone({ at, f: 200, to: 150, dur: 0.1, vol: 0.16, type: "triangle", lp: 900, vib: [20, 12] })) },
          { id: "splash-chime", name: "Splash Chime", desc: "A small splash with a clear kalimba note", play: (v) => { v.noise({ f: 1600, to: 600, dur: 0.14, vol: 0.09, q: 0.7 }); v.bell({ at: 0.06, f: N.A5, vol: 0.14, parts: INST.kalimba, wet: 0.3 }); } },
        ],
      },
      {
        id: "catch", name: "Fish caught", emoji: "🐟",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four rising bells", play: (v) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => lgfBell(v, 0.1 + i * 0.09, f, 0.13)) },
          { id: "splashy-yay", name: "Splashy Yay", desc: "A splash out of the water, then a kalimba 'yay'", play: (v) => { v.noise({ f: 1400, to: 500, dur: 0.35, vol: 0.13, q: 0.6 }); [N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.2 + i * 0.1, f, vol: 0.13, parts: INST.kalimba, wet: 0.3 })); } },
          { id: "flippy-fish", name: "Flippy Fish", desc: "Three little flops, then a bright ting", play: (v) => { [0, 0.09, 0.17].forEach((at) => v.tone({ at, f: 300, to: 180, dur: 0.05, vol: 0.12, attack: 0.002, lp: 1200 })); v.bell({ at: 0.28, f: N.E6, vol: 0.08, parts: INST.glock, wet: 0.4 }); } },
          { id: "marimba-catch", name: "Marimba Catch", desc: "A woody 'da-da-DA!'", play: (v) => [N.C5, N.E5, N.A5].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })) },
          { id: "bubble-up", name: "Bubbles Up", desc: "Bubbles rise as the fish comes up, ending on a bell", play: (v) => { [0, 1, 2, 3].forEach((i) => v.tone({ at: i * 0.05, f: 320 * Math.pow(1.22, i), to: 320 * Math.pow(1.22, i) * 2.4, glide: 0.06, dur: 0.07, vol: 0.1 })); v.bell({ at: 0.24, f: N.G5, vol: 0.08, parts: INST.softBell, len: 0.6, wet: 0.4 }); } },
          { id: "music-box-catch", name: "Music-Box Catch", desc: "A tinkly three-note music box", play: (v) => [N.G5, N.B5, N.D6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
        ],
      },
      {
        id: "newfish", name: "New kind of fish!", emoji: "📖",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three soft bells (after the catch)", play: (v) => [N.G5, N.C6, N.E6].forEach((f, i) => lgfBell(v, i * 0.08, f, 0.07)) },
          { id: "page-sparkle", name: "Fish-Book Sparkle", desc: "A page flip and a shiny sparkle", play: (v) => { v.noise({ f: 1200, to: 3000, dur: 0.16, vol: 0.07, q: 0.6, attack: 0.03 }); [N.E6, N.B6].forEach((f, i) => v.bell({ at: 0.16 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
          { id: "harp-sweep", name: "Harp Sweep", desc: "A quick dreamy run up the harp", play: (v) => [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.06, parts: INST.harp, len: 0.6, wet: 0.45 })) },
          { id: "wind-chime", name: "Pond Wind Chime", desc: "A soft breezy chime, like the dock's wind chime", play: (v) => [N.E6, N.B5, N.Gb6, N.Db6].forEach((f, i) => v.bell({ at: i * 0.11 + (i % 2) * 0.02, f, vol: 0.04, parts: INST.chime, wet: 0.5 })) },
          { id: "celesta-hello", name: "Celesta Hello", desc: "A gentle 'nice to meet you' on the celesta", play: (v) => [N.C6, N.G5, N.E6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.08, parts: INST.celesta, wet: 0.4 })) },
        ],
      },
      {
        id: "lost", name: "It got away", emoji: "💨",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two sliding-down notes", play: (v) => { v.tone({ f: N.D5, to: N.B4, glide: 0.2, dur: 0.3, vol: 0.08, type: "triangle", wet: 0.25 }); v.tone({ at: 0.22, f: N.B4, to: N.G4, glide: 0.25, dur: 0.38, vol: 0.07, type: "triangle", wet: 0.25 }); } },
          { id: "swish-away", name: "Swish Away", desc: "A splashy tail flick, swimming off", play: (v) => { v.noise({ f: 1800, to: 500, dur: 0.25, vol: 0.12, q: 0.8 }); v.tone({ at: 0.1, f: 500, to: 300, dur: 0.18, vol: 0.06, wet: 0.3 }); } },
          { id: "line-snap", name: "Soft Snap", desc: "A gentle 'twang' as the line goes slack", play: (v) => v.tone({ f: 330, to: 200, glide: 0.3, dur: 0.35, vol: 0.1, type: "triangle", vib: [9, 10], lp: 1600, wet: 0.2 }) },
          { id: "aww-bubbles", name: "Aww Bubbles", desc: "Three slow bubbles drifting down", play: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.18, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.07, attack: 0.008 })) },
          { id: "kalimba-shrug", name: "Kalimba Shrug", desc: "Two thumb-piano notes, 'oh well'", play: (v) => [N.E5, N.C5].forEach((f, i) => v.bell({ at: i * 0.16, f, vol: 0.07, parts: INST.kalimba, wet: 0.3 })) },
        ],
      },
    ],
  });
})();
