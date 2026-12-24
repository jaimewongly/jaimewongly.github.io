/* Snowfall Stars (repo: snowfall-stars) - sound candidates.
 * "Now" copies snowfall-stars/js/sound.js (window.SND), as called from snowfall-stars/js/game.js.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's star scale, and its random pick for placing a star
  const SCALE = [783.99, 880, 987.77, 1046.5, 1174.7, 1318.5, 1568, 1760];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // the game's tone(), noise() and bell(), translated to the lab's voice
  const ft = (v, o) => {
    const dur = o.dur || 0.12;
    v.tone({ at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: dur * 0.8, dur, vol: o.vol || 0.5, type: o.type || "sine", attack: o.attack || 0.006 });
  };
  const fn = (v, o) => {
    const dur = o.dur || 0.1;
    v.noise({ at: o.t || 0, f: o.from || 2000, to: o.to || 800, glide: dur, dur, vol: o.vol || 0.1, q: o.q || 0.8, filter: o.type || "bandpass", attack: Math.min(0.012, dur * 0.3) });
  };
  const fb = (v, f0, t, vol, dur) => {
    ft(v, { f0, t: t || 0, dur: dur || 0.6, vol: vol || 0.12, attack: 0.004 });
    ft(v, { f0: f0 * 2.76, t: t || 0, dur: (dur || 0.6) * 0.45, vol: (vol || 0.12) * 0.32, attack: 0.003 });
  };
  const nowTick = (v) => { fn(v, { dur: 0.05, from: 2600, to: 1500, vol: 2.3, q: 1.5 }); ft(v, { f0: 1900, dur: 0.035, vol: 0.13 }); };

  // a soft crunch of fresh snow: a few tiny muffled grains
  const crunch = (v, at, vol) => { for (let i = 0; i < 3; i++) v.noise({ at: at + i * 0.014, filter: "lowpass", f: 2400 - i * 300, dur: 0.02, vol: (vol || 0.16) * (1 - i * 0.2), q: 0.9, attack: 0.002 }); };
  // a sleigh-bell shake: a quick cluster of tiny high jingles
  const jingle = (v, at, vol, n) => { for (let i = 0; i < (n || 5); i++) v.bell({ at: at + i * 0.035, f: [N.E7, N.B6, N.Gb7, N.Db7][i % 4], vol: (vol || 0.03) * (1 - i * 0.08), parts: INST.triangle, len: 0.25, wet: 0.35 }); };

  window.SoundLab.addGame({
    id: "snowfall-stars",
    name: "Snowfall Stars",
    emoji: "❄️",
    group: "new",
    repo: "snowfall-stars",
    accent: "#a9c8ee",
    accent2: "#ffd36a",
    blurb: "Tucking snowflake stars into a frosty cabin window. Today's sounds are frosty swishes and little glassy bells, and the window glows warm at the win. No background music.",
    events: [
      {
        id: "press", name: "Place a star", emoji: "❄️",
        note: "The sound you'll hear most. The bell note is picked at random each time.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's frosty 'fff' and a crystal tink", play: (v) => { fn(v, { dur: 0.07, from: 6000, to: 3000, vol: 0.15, q: 0.7 }); fb(v, pick(SCALE), 0.01, 0.26, 0.5); } },
          { id: "frost-tink", name: "Frost Tink", desc: "A tiny, clear celesta note, like ice", play: (v) => v.bell({ f: pick(SCALE), vol: 0.12, parts: INST.celesta, wet: 0.35 }) },
          { id: "snow-crunch", name: "Snowy Step", desc: "A soft snow crunch and a little bell", play: (v) => { crunch(v, 0, 0.14); v.bell({ at: 0.02, f: pick(SCALE), vol: 0.07, parts: INST.glock, len: 0.4, wet: 0.35 }); } },
          { id: "icicle-ping", name: "Icicle Ping", desc: "A short shimmery ping, like tapping an icicle", play: (v) => v.bell({ f: pick(SCALE), vol: 0.07, parts: INST.triangle, len: 0.3, wet: 0.4 }) },
        ],
      },
      {
        id: "peel", name: "Brush a star away", emoji: "🌬️",
        note: "Plays when you remove a star, and on restart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft rising whisk", play: (v) => { fn(v, { dur: 0.14, from: 1400, to: 5200, vol: 0.95, q: 1.1 }); ft(v, { f0: 660, f1: 520, dur: 0.12, vol: 0.34, type: "triangle" }); } },
          { id: "snow-brush", name: "Snow Brush", desc: "A soft brush of snow off the glass", play: (v) => v.noise({ f: 3600, to: 1600, dur: 0.13, vol: 0.14, q: 0.9, attack: 0.03 }) },
          { id: "melt-away", name: "Melt Away", desc: "A little note that melts downward", play: (v) => v.tone({ f: N.E6, to: N.A5, glide: 0.1, dur: 0.13, vol: 0.06, type: "triangle", attack: 0.01, wet: 0.3 }) },
          { id: "frosty-breath", name: "Frosty Breath", desc: "A gentle 'hhh' like breath on a window", play: (v) => { v.noise({ filter: "highpass", f: 2500, dur: 0.14, vol: 0.06, attack: 0.05 }); v.tone({ f: 900, to: 700, glide: 0.12, dur: 0.12, vol: 0.03, attack: 0.03 }); } },
        ],
      },
      {
        id: "tick", name: "Dot / undo / tap", emoji: "•",
        note: "Plays when you mark a dot (including every square of a long-press drag), on undo, and when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny crunch in the snow", play: (v) => nowTick(v) },
          { id: "snow-pat", name: "Snow Pat", desc: "A soft pat on fresh snow", play: (v) => v.noise({ filter: "lowpass", f: 2600, to: 1400, dur: 0.04, vol: 0.18, q: 0.9, attack: 0.003 }) },
          { id: "frost-pip", name: "Frost Pip", desc: "A teeny glassy pip", play: (v) => v.bell({ f: N.D7, vol: 0.04, parts: INST.celesta, len: 0.2 }) },
          { id: "tiny-crunch", name: "Tiny Crunch", desc: "A couple of crisp snow grains", play: (v) => crunch(v, 0, 0.12) },
        ],
      },
      {
        id: "chime", name: "Row, column or patch done", emoji: "✨",
        note: "Plays when a row, column or patch gets all its stars, with mistake marks on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two glassy bells", play: (v) => [1318.5, 1760].forEach((f, i) => fb(v, f, i * 0.08, 0.12, 0.7)) },
          { id: "sleigh-bells", name: "Sleigh Bells", desc: "A quick little jingle of sleigh bells", play: (v) => jingle(v, 0, 0.035, 5) },
          { id: "music-box-row", name: "Music-Box Row", desc: "Three music-box notes going up", play: (v) => [N.E6, N.G6, N.B6].forEach((f, i) => v.bell({ at: i * 0.08, f: f / 2, vol: 0.08, parts: INST.musicBox, wet: 0.35 })) },
          { id: "icicle-pair", name: "Icicle Pair", desc: "Two shimmery icicle pings", play: (v) => [N.E6, N.A6].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.06, parts: INST.triangle, len: 0.6, wet: 0.4 })) },
        ],
      },
      {
        id: "boop", name: "Oops (stars too close)", emoji: "🙈",
        note: "Plays when a rule is broken, with mistake marks on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's gentle low 'hmm'", play: (v) => { ft(v, { f0: 300, f1: 230, dur: 0.22, vol: 0.4, type: "triangle" }); ft(v, { f0: 150, dur: 0.18, vol: 0.25 }); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two soft notes stepping down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "brr", name: "Little Brr", desc: "A shivery little wobble", play: (v) => v.tone({ f: 640, to: 540, glide: 0.2, dur: 0.24, vol: 0.1, type: "triangle", vib: [16, 24], lp: 1800 }) },
        ],
      },
      {
        id: "hop", name: "Stars hop (win)", emoji: "⭐",
        note: "At the win, each star smiles and hops with a bell, climbing the scale. This plays three in a row.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's glassy bell per star", play: (v) => [0, 1, 2].forEach((k) => fb(v, SCALE[k], k * 0.16, 0.19, 0.45)) },
          { id: "twinkle-hops", name: "Twinkle Hops", desc: "A tiny celesta twinkle per star", play: (v) => [0, 1, 2].forEach((k) => v.bell({ at: k * 0.16, f: SCALE[k], vol: 0.11, parts: INST.celesta, wet: 0.4 })) },
          { id: "snowball-bounce", name: "Snow Bounce", desc: "A soft little 'boing' per star", play: (v) => [0, 1, 2].forEach((k) => v.tone({ at: k * 0.16, f: SCALE[k] * 0.6, to: SCALE[k] * 1.2, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.003 })) },
        ],
      },
      {
        id: "glow", name: "Window glows (win)", emoji: "🪟",
        note: "Plays as the window lights up warm and snow starts to fall. Today's is about 2.4 seconds long.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's warm swell, sleigh shimmer and bells", play: (v) => {
            [261.63, 329.63, 392, 523.25].forEach((f, i) => ft(v, { f0: f, dur: 2.4, vol: 0.1, attack: 0.5, t: i * 0.05 }));
            for (let i = 0; i < 9; i++) fn(v, { t: 0.1 + i * 0.11, dur: 0.07, from: 8500, to: 7000, vol: 0.1, q: 3 });
            [1046.5, 1318.5, 1568, 2093].forEach((f, i) => fb(v, f, 0.35 + i * 0.16, 0.16, 0.9));
          } },
          { id: "hearth-glow", name: "Hearth Glow", desc: "Warm, soft bells, like a cozy fire lighting", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.08, parts: INST.softBell, len: 0.7, wet: 0.45 })); v.bell({ at: 0.55, f: N.E6, vol: 0.06, parts: INST.celesta, wet: 0.5 }); } },
          { id: "sleigh-ride", name: "Sleigh Ride", desc: "Sleigh bells and a bright glockenspiel run", play: (v) => { jingle(v, 0, 0.03, 8); [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 0.2 + i * 0.12, f, vol: 0.06, parts: INST.glock, wet: 0.45 })); } },
          { id: "snow-globe", name: "Snow Globe", desc: "A twinkly music-box tune, like a snow globe", play: (v) => [[N.G5, 0], [N.C6, 0.16], [N.E6, 0.32], [N.D6, 0.48], [N.G6, 0.64], [N.E6, 0.82]].forEach(([f, at], i) => v.bell({ at, f, vol: i === 5 ? 0.11 : 0.09, parts: INST.musicBox, len: 0.6, wet: 0.45 })) },
        ],
      },
      {
        id: "cheer", name: "Pom cheers (win)", emoji: "🐧",
        note: "Plays when Pom the penguin pops up at the very end.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's happy 'wheee-wheee'", play: (v) => { ft(v, { f0: 620, f1: 1180, dur: 0.2, vol: 0.36, type: "triangle" }); ft(v, { f0: 760, f1: 1420, dur: 0.24, vol: 0.33, type: "triangle", t: 0.2 }); } },
          { id: "pom-squeak", name: "Pom's Squeak", desc: "Two cheerful little penguin squeaks", play: (v) => [0, 0.16].forEach((at, i) => v.tone({ at, f: 900 + i * 200, to: 1300 + i * 250, glide: 0.08, dur: 0.12, vol: 0.16, attack: 0.008, vib: [20, 30], lp: 3000 })) },
          { id: "slide-hooray", name: "Belly Slide", desc: "A slippery 'wheee' slide and a ding", play: (v) => { v.tone({ f: 600, to: 1400, glide: 0.35, dur: 0.38, vol: 0.12, type: "triangle", attack: 0.02, lp: 2600 }); v.bell({ at: 0.36, f: N.C7, vol: 0.05, parts: INST.glock, wet: 0.45 }); } },
        ],
      },
    ],
  });
})();
