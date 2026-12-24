/* Noon & Moon (repo: noon-and-moon) - sound candidates.
 * "Now" copies noon-and-moon/js/sound.js (sun, moon, tick, boop, chime, dusk, star, dawn),
 * as called from noon-and-moon/js/game.js.
 * The game sends everything through a soft 4.8 kHz low-pass, so "Now" tones carry lp: 4800.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): exponential up over "attack", down to silence at "dur"; f1 glide lands at dur*0.8
  const T = (v, o) => v.tone({
    at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: (o.dur || 0.12) * 0.8,
    dur: o.dur || 0.12, vol: o.vol || 0.5, type: o.type || "sine", attack: o.attack || 0.008, lp: 4800,
  });
  // the game's swish(): band-passed noise that swells over 35% of its length
  const swish = (v, o) => v.noise({ at: o.t || 0, dur: o.dur, f: o.from, to: o.to, vol: o.vol, q: o.q, attack: o.dur * 0.35 });
  const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];

  // the win, as on a 6x6 board: dusk now, a star on every fourth square as night sweeps across, then dawn
  const nowWin = (v) => {
    const n = 6, STEP = Math.max(55, 520 / n), NIGHT = 480;
    swish(v, { dur: 0.9, from: 2600, to: 700, vol: 0.035, q: 0.7 });
    [1568, 1318.5, 1046.5, 880].forEach((f, i) => T(v, { f0: f, dur: 0.5, vol: 0.07, type: "triangle", t: i * 0.09 }));
    const times = [];
    let last = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const at = (c + r * 0.6) * STEP;
      last = Math.max(last, at);
      if ((r * 3 + c * 5) % 4 === 0) times.push(at / 1000);
    }
    times.sort((a, b) => a - b);
    let prev = -1;
    times.forEach((t) => {
      if (t - prev < 0.07) return; // the game skips stars closer than 70 ms
      prev = t;
      const f = PENTA[Math.floor(Math.random() * PENTA.length)];
      T(v, { f0: f, dur: 0.28, vol: 0.05, type: "triangle", attack: 0.003, t });
      T(v, { f0: f * 2, dur: 0.12, vol: 0.015, attack: 0.003, t });
    });
    const dawn = (last + NIGHT * 0.6) / 1000;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => T(v, { f0: f, dur: 0.6, vol: 0.09, type: "triangle", t: dawn + i * 0.08 }));
    swish(v, { t: dawn, dur: 0.7, from: 900, to: 3200, vol: 0.03, q: 0.7 });
  };

  window.SoundLab.addGame({
    id: "noon-and-moon",
    name: "Noon & Moon",
    emoji: "🌞",
    group: "new",
    repo: "noon-and-moon",
    accent: "#ffd45e",
    accent2: "#8f8ce0",
    blurb: "Filling the grid with suns and moons. Today: a warm 'ting' for a sun, a soft 'bloop' for a moon, and a win where night falls, stars twinkle and dawn rises.",
    events: [
      {
        id: "sun", name: "Place a sun", emoji: "☀️",
        note: "Plays every time a square becomes a sun, so it repeats a lot. Also plays when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's warm, soft 'ting'", play: (v) => { T(v, { f0: 880, dur: 0.32, vol: 0.16, type: "triangle", attack: 0.005 }); T(v, { f0: 1760, dur: 0.18, vol: 0.035, attack: 0.004 }); } },
          { id: "sunbeam", name: "Sunbeam", desc: "A bright little glockenspiel note", play: (v) => v.bell({ f: N.A5, vol: 0.12, parts: INST.glock, len: 0.4, wet: 0.25 }) },
          { id: "warm-pluck", name: "Warm Pluck", desc: "A sunny thumb-piano pluck", play: (v) => v.bell({ f: N.A5, vol: 0.14, parts: INST.kalimba, len: 0.4, wet: 0.2 }) },
          { id: "rise", name: "Little Sunrise", desc: "A short, happy upward note", play: (v) => { v.tone({ f: N.E5, to: N.A5, glide: 0.05, dur: 0.12, vol: 0.12, type: "triangle", attack: 0.006 }); v.tone({ at: 0.03, f: N.A6, dur: 0.07, vol: 0.02, attack: 0.004 }); } },
        ],
      },
      {
        id: "moon", name: "Place a moon", emoji: "🌙",
        note: "Plays every time a square becomes a moon, so it repeats a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft, low 'bloop'", play: (v) => T(v, { f0: 300, f1: 450, dur: 0.17, vol: 0.26, attack: 0.012 }) },
          { id: "moonbeam", name: "Moonbeam", desc: "A soft, dreamy celesta note", play: (v) => v.bell({ f: N.E5, vol: 0.14, parts: INST.celesta, len: 0.6, wet: 0.35 }) },
          { id: "night-pluck", name: "Night Pluck", desc: "A lower, sleepy thumb-piano pluck", play: (v) => v.bell({ f: N.E5, vol: 0.15, parts: INST.kalimba, len: 0.4, wet: 0.3 }) },
          { id: "bloop-up", name: "Brighter Bloop", desc: "Today's bloop, lifted so phones can hear it", play: (v) => { v.tone({ f: 560, to: 820, glide: 0.1, dur: 0.13, vol: 0.14, attack: 0.012 }); v.tone({ f: 1120, to: 1640, glide: 0.1, dur: 0.08, vol: 0.02, attack: 0.012 }); } },
        ],
      },
      {
        id: "clear", name: "Clear a square / undo", emoji: "↩️",
        note: "Plays when a square goes back to empty, on undo, and on restart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high tick", play: (v) => T(v, { f0: 1700, dur: 0.035, vol: 0.07, type: "triangle", attack: 0.002 }) },
          { id: "soft-tap", name: "Soft Tap", desc: "A gentle wooden tap", play: (v) => v.bell({ f: N.E6, vol: 0.07, parts: INST.marimba, len: 0.3 }) },
          { id: "puff", name: "Cloud Puff", desc: "A tiny puff of cloud", play: (v) => v.noise({ f: 2200, to: 1400, dur: 0.06, vol: 0.12, q: 1, attack: 0.008 }) },
        ],
      },
      {
        id: "mistake", name: "Rule break (mistake)", emoji: "😮",
        note: "Plays when a move breaks a rule (with mistake hints on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low soft 'boop'", play: (v) => T(v, { f0: 230, f1: 185, t: 0.06, dur: 0.24, vol: 0.2, attack: 0.02 }) },
          { id: "cloud-over", name: "Cloud Over", desc: "A soft, slightly puzzled two-note dip", play: (v) => { v.tone({ f: N.G5, dur: 0.1, vol: 0.1, type: "triangle", lp: 2000, attack: 0.01 }); v.tone({ at: 0.12, f: N.D5, to: N.Db5, glide: 0.12, dur: 0.2, vol: 0.1, type: "triangle", lp: 2000, attack: 0.01 }); } },
          { id: "yawn", name: "Sleepy Yawn", desc: "A little wobbly yawn from the moon", play: (v) => v.tone({ f: N.B4, to: N.F5, glide: 0.12, dur: 0.24, vol: 0.12, type: "triangle", lp: 1600, attack: 0.03, vib: [6, 8] }) },
        ],
      },
      {
        id: "line", name: "Row or column finished", emoji: "✅",
        note: "Plays when a full row or column follows every rule (with mistake hints on).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft two-note ding", play: (v) => { T(v, { f0: 1318.5, dur: 0.45, vol: 0.09, type: "triangle", t: 0.05 }); T(v, { f0: 1568, dur: 0.55, vol: 0.08, type: "triangle", t: 0.12 }); } },
          { id: "day-night", name: "Day and Night", desc: "A bright note and a soft one, side by side", play: (v) => { v.bell({ f: N.E6, vol: 0.08, parts: INST.glock, len: 0.6, wet: 0.3 }); v.bell({ at: 0.08, f: N.B5, vol: 0.08, parts: INST.celesta, wet: 0.35 }); } },
          { id: "three-steps", name: "Three Steps", desc: "Three quick rising bells", play: (v) => [N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.06, parts: INST.chime, len: 0.6, wet: 0.3 })) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🌅",
        note: "Plays once per puzzle: night falls, stars twinkle as it sweeps the board, then dawn rises (shown here as on a 6x6 board).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's dusk, twinkling stars, then dawn", play: (v) => nowWin(v) },
          { id: "goodnight-good-morning", name: "Night to Morning", desc: "A falling lullaby, then a sunny rising tune", play: (v) => { [N.G6, N.E6, N.C6].forEach((f, i) => v.bell({ at: i * 0.14, f, vol: 0.07, parts: INST.celesta, wet: 0.45 })); [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.6 + i * 0.09, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); } },
          { id: "music-box-sky", name: "Music-Box Sky", desc: "A sweet little music-box melody", play: (v) => [[N.E6, 0], [N.D6, 0.15], [N.C6, 0.3], [N.G5, 0.45], [N.C6, 0.65], [N.E6, 0.8], [N.G6, 1.0]].forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 })) },
          { id: "sunrise-bells", name: "Sunrise Bells", desc: "A warm swell and bright morning bells", play: (v) => { v.noise({ f: 900, to: 3000, dur: 0.8, vol: 0.06, q: 0.7, attack: 0.3 }); [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 0.25 + i * 0.1, f, vol: 0.07, parts: INST.glock, wet: 0.35 })); } },
        ],
      },
    ],
  });
})();
