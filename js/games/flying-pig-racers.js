/* Flying Pig Racers (repo: flying-pig-racers-remake) - sound candidates.
 * "Now" copies flying-pig-racers-remake/js/game.js sound() (played at the lab's own level).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const fp = (v, f, at, dur, type, vol, to) => v.tone({ f, at, dur, type, vol, to, glide: to ? dur : undefined, attack: 0.012 });
  // a cute little oink: a buzzy note through a nasal filter, bending down
  const oink = (v, at, f, vol, len) => v.tone({ at, f, to: f * 0.7, glide: len || 0.12, dur: len || 0.13, vol: vol || 0.12, type: "sawtooth", attack: 0.01, lp: 1300, lpq: 6, hp: 250 });
  const wings = (v, at, n) => { for (let i = 0; i < (n || 3); i++) v.noise({ at: at + i * 0.07, filter: "lowpass", f: 900, to: 400, dur: 0.06, vol: 0.09, q: 1, attack: 0.01 }); };

  window.SoundLab.addGame({
    id: "flying-pig-racers",
    name: "Flying Pig Racers",
    emoji: "🐷",
    accent: "#ff9ec4",
    accent2: "#7fc8ff",
    blurb: "Racing little winged pigs across the sky. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "countdown", name: "3, 2, 1, Fly!", emoji: "🚦",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's three ticks and a bright 'go' chord", play: (v) => { [0, 0.5, 1].forEach((at) => fp(v, 660, at, 0.16, "sine", 0.11)); fp(v, 880, 1.5, 0.3, "sine", 0.1); fp(v, 1320, 1.52, 0.32, "sine", 0.07); fp(v, 1760, 1.55, 0.25, "triangle", 0.035); } },
          { id: "oink-count", name: "Oink Count", desc: "Three little oinks, then a happy squeal", play: (v) => { [0, 0.5, 1].forEach((at) => oink(v, at, 340, 0.08)); v.tone({ at: 1.5, f: 700, to: 1300, glide: 0.18, dur: 0.24, vol: 0.07, type: "sawtooth", lp: 2200, lpq: 5, hp: 300 }); } },
          { id: "kalimba-count", name: "Kalimba Count", desc: "Three warm notes and a jump up on 'Fly!'", play: (v) => { [0, 0.5, 1].forEach((at) => v.bell({ at, f: N.G4, vol: 0.06, parts: INST.kalimba, wet: 0.25 })); [N.G5, N.D6].forEach((f) => v.bell({ at: 1.5, f, vol: 0.05, parts: INST.kalimba, wet: 0.3 })); } },
          { id: "wood-block", name: "Wood-Block Start", desc: "Tok, tok, tok, then a whistle swoop", play: (v) => { [0, 0.5, 1].forEach((at) => v.bell({ at, f: N.C5, vol: 0.08, parts: INST.marimba, wet: 0.1 })); v.tone({ at: 1.5, f: 900, to: 1800, glide: 0.22, dur: 0.3, vol: 0.07, vib: [12, 25] }); } },
          { id: "flap-go", name: "Flap-Flap-Go", desc: "Soft bells, then the wings start flapping", play: (v) => { [0, 0.5, 1].forEach((at) => v.bell({ at, f: N.E5, vol: 0.08, parts: INST.glock, wet: 0.3 })); v.bell({ at: 1.5, f: N.E6, vol: 0.09, parts: INST.glock, wet: 0.35 }); wings(v, 1.52, 4); } },
        ],
      },
      {
        id: "turn", name: "Turning", emoji: "↪️",
        note: "Plays on every turn, so it should be tiny.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny triangle swoop", play: (v) => fp(v, 620, 0, 0.07, "triangle", 0.045, 820) },
          { id: "flap", name: "Wing Flap", desc: "One soft flap of little wings", play: (v) => v.noise({ filter: "lowpass", f: 1000, to: 450, dur: 0.07, vol: 0.12, q: 1, attack: 0.01 }) },
          { id: "whoosh", name: "Air Whoosh", desc: "A tiny swish of air", play: (v) => v.noise({ f: 900, to: 2200, dur: 0.09, vol: 0.07, q: 1.2, attack: 0.02 }) },
          { id: "tick", name: "Soft Tick", desc: "A small wooden click", play: (v) => v.bell({ f: N.A5, vol: 0.08, parts: INST.marimba, wet: 0.05 }) },
          { id: "squeak", name: "Tiny Squee", desc: "A very small happy pig squeak", play: (v) => v.tone({ f: 900, to: 1150, glide: 0.05, dur: 0.06, vol: 0.04, type: "sawtooth", lp: 2000, lpq: 4, hp: 400 }) },
        ],
      },
      {
        id: "bonk", name: "Your pig bonks", emoji: "💥",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's thud, a falling note and a little ring", play: (v) => { v.noise({ f: 700, dur: 0.18, vol: 0.2, q: 0.8, attack: 0.001 }); fp(v, 300, 0, 0.35, "triangle", 0.13, 110); fp(v, 1200, 0.12, 0.25, "sine", 0.04, 1500); } },
          { id: "boing-oink", name: "Boing-Oink", desc: "A rubbery boing, then a startled oink", play: (v) => { v.tone({ f: 160, to: 320, glide: 0.18, dur: 0.22, vol: 0.07, type: "triangle", vib: [16, 25], lp: 1400 }); oink(v, 0.24, 380, 0.07); } },
          { id: "cloud-puff", name: "Cloud Puff", desc: "A soft 'pfff' into a fluffy cloud", play: (v) => { v.noise({ filter: "lowpass", f: 1600, to: 300, dur: 0.35, vol: 0.2, q: 0.7, attack: 0.005 }); v.tone({ f: 200, to: 120, dur: 0.15, vol: 0.12, lp: 600 }); } },
          { id: "dizzy-stars", name: "Dizzy Stars", desc: "A bonk, then little stars spinning round", play: (v) => { v.tone({ f: 220, to: 110, dur: 0.12, vol: 0.16, lp: 800 }); [N.E6, N.C6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 0.14 + i * 0.09, f, vol: 0.04, parts: INST.glock, len: 0.4, wet: 0.4 })); } },
          { id: "pillow", name: "Pillow Bump", desc: "A muffled, friendly thump", play: (v) => { v.tone({ f: 120, to: 70, dur: 0.18, vol: 0.24, attack: 0.003 }); v.noise({ filter: "lowpass", f: 500, dur: 0.1, vol: 0.12 }); } },
        ],
      },
      {
        id: "poof", name: "A rival pig is out", emoji: "☁️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's puff and a falling note", play: (v) => { v.noise({ f: 1400, dur: 0.25, vol: 0.16, q: 0.8, attack: 0.001 }); fp(v, 520, 0, 0.32, "sine", 0.08, 190); } },
          { id: "smoke-puff", name: "Smoke Puff", desc: "A cartoon 'poof' of smoke", play: (v) => v.noise({ filter: "lowpass", f: 2400, to: 400, dur: 0.3, vol: 0.18, q: 0.6, attack: 0.005 }) },
          { id: "far-oink", name: "Far-Away Oink", desc: "A small oink that drifts off", play: (v) => { oink(v, 0, 420, 0.07, 0.18); v.noise({ at: 0.05, filter: "lowpass", f: 1200, to: 400, dur: 0.25, vol: 0.06, attack: 0.03 }); } },
          { id: "pop", name: "Bubble Pop", desc: "A light pop, like a soap bubble", play: (v) => v.tone({ f: 500, to: 1300, glide: 0.04, dur: 0.07, vol: 0.13, attack: 0.002, wet: 0.3 }) },
          { id: "whistle-down", name: "Whistle Down", desc: "A soft slide-whistle falling away", play: (v) => v.tone({ f: 1200, to: 500, glide: 0.35, dur: 0.38, vol: 0.06, vib: [6, 14] }) },
        ],
      },
      {
        id: "win", name: "You win the round", emoji: "🏁",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's five-note triangle run and a high bell", play: (v) => { [523, 659, 784, 1047, 1319].forEach((f, i) => fp(v, f, i * 0.09, 0.32, "triangle", 0.08)); fp(v, 1568, 0.5, 0.5, "sine", 0.05); } },
          { id: "happy-oinks", name: "Happy Oinks", desc: "Three bouncy oinks going up and a sparkle", play: (v) => { [340, 420, 520].forEach((f, i) => oink(v, i * 0.13, f, 0.1, 0.1)); v.bell({ at: 0.42, f: N.E6, vol: 0.07, parts: INST.glock, wet: 0.4 }); } },
          { id: "ribbon", name: "Finish Ribbon", desc: "A swoosh through the ribbon, then a ta-da", play: (v) => { v.noise({ f: 800, to: 2600, dur: 0.22, vol: 0.09, q: 1, attack: 0.05 }); [N.C5, N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.24, f, vol: 0.03, parts: INST.softBell, len: 0.8, wet: 0.4 })); } },
          { id: "kalimba-party", name: "Kalimba Party", desc: "A bouncy thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "sky-high", name: "Sky High", desc: "Wings flap up into a twinkly music-box tune", play: (v) => { wings(v, 0, 3); [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 0.22 + i * 0.1, f, vol: 0.08, parts: INST.musicBox, wet: 0.35 })); } },
        ],
      },
      {
        id: "over", name: "Game over", emoji: "💤",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's wobbly falling 'awww'", play: (v) => v.tone({ f: 440, to: 220, glide: 0.9, dur: 1, vol: 0.09, type: "triangle", vib: [6, 8], attack: 0.03 }) },
          { id: "sleepy-oink", name: "Sleepy Oink", desc: "A yawny oink and a soft snore", play: (v) => { oink(v, 0, 300, 0.09, 0.3); v.noise({ at: 0.45, filter: "lowpass", f: 500, to: 300, dur: 0.5, vol: 0.06, attack: 0.2 }); } },
          { id: "lullaby-bell", name: "Lullaby Bell", desc: "Two low bells, calm and kind", play: (v) => { v.bell({ f: N.C5, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); v.bell({ at: 0.35, f: N.A4, vol: 0.08, parts: INST.softBell, attack: 0.01, wet: 0.4 }); } },
          { id: "float-down", name: "Float Down", desc: "A slow harp run drifting down to the ground", play: (v) => [N.E6, N.C6, N.A5, N.G5, N.E5, N.C5].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.06, parts: INST.harp, len: 0.7, wet: 0.45 })) },
          { id: "womp", name: "Soft Womp-Womp", desc: "A cute little 'oh no' bend", play: (v) => { v.tone({ f: N.G4, dur: 0.18, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01 }); v.tone({ at: 0.22, f: N.E4, to: N.C4, glide: 0.35, dur: 0.42, vol: 0.1, type: "triangle", lp: 1100, attack: 0.01, vib: [6, 4] }); } },
        ],
      },
    ],
  });
})();
