/* Little Constellations (repo: little-constellations) - sound candidates.
 * "Now" copies little-constellations/js/sound.js (line, double, remove, starDone, boop, winTwinkle, whoosh, chime),
 * as called from little-constellations/js/app.js.
 * The game sends everything through a soft 6 kHz low-pass (Q 0.3), so "Now" tones carry lp: 6000
 * (the lab's low-pass uses Q 0.5, close enough).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's note(): a tone plus an optional glassy overtone (2.76x) that fades at 45% of the length
  const note = (v, freq, o) => {
    o = o || {};
    const dur = o.dur || 0.6, gain = o.gain || 0.5, attack = o.attack || 0.006, at = o.at || 0;
    v.tone({ at, f: freq, to: o.slideTo || undefined, glide: dur * 0.9, dur, vol: gain, type: o.type || "sine", attack, lp: 6000 });
    if (o.partial) v.tone({ at, f: freq * 2.76, dur: dur * 0.45, vol: gain * o.partial, attack, lp: 6000 });
  };
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
  const nowTwinkle = (v, count, step) => {
    const n = Math.min(count, 16), every = count / n;
    for (let k = 0; k < n; k++) {
      const f = PENTA[Math.min(PENTA.length - 1, Math.round(k * (PENTA.length - 1) / Math.max(1, n - 1)))];
      note(v, f, { at: k * every * step, dur: 0.5, gain: 0.25, partial: 0.25 });
    }
  };
  const star = (v, f, at, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.45 });

  window.SoundLab.addGame({
    id: "little-constellations",
    name: "Little Constellations",
    emoji: "✨",
    group: "new",
    repo: "little-constellations",
    accent: "#ffd95a",
    accent2: "#5e4f93",
    blurb: "Joining stars with lines to make constellations. Today: soft glassy notes for each line, a twinkly climb when the sky lights up, and a shooting star.",
    events: [
      {
        id: "line", name: "Draw a line", emoji: "➖",
        note: "Plays on every single line you draw, so it repeats a lot. Also plays when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft glassy note", play: (v) => note(v, 659.25, { dur: 0.55, gain: 0.45, partial: 0.18 }) },
          { id: "star-ting", name: "Star Ting", desc: "A tiny, short celesta twinkle", play: (v) => star(v, N.E6, 0, 0.3, 0.5) },
          { id: "thread", name: "Silver Thread", desc: "A light little upward zip", play: (v) => { v.tone({ f: N.C6, to: N.E6, glide: 0.06, dur: 0.1, vol: 0.2, attack: 0.008 }); v.tone({ at: 0.02, f: N.E7, dur: 0.06, vol: 0.04, attack: 0.004 }); } },
          { id: "glass-drop", name: "Glass Drop", desc: "A short, clear drop of glass", play: (v) => v.bell({ f: N.E5 * 2, vol: 0.3, parts: INST.glock, len: 0.4, wet: 0.3 }) },
        ],
      },
      {
        id: "double", name: "Draw a double line", emoji: "🟰",
        note: "Plays when you tap a line again to make it double.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's glassy note, a bit higher", play: (v) => note(v, 783.99, { dur: 0.6, gain: 0.45, partial: 0.2 }) },
          { id: "twin-ting", name: "Twin Ting", desc: "Two tiny twinkles, one quick after the other", play: (v) => { star(v, N.E6, 0, 0.25, 0.5); star(v, N.G6, 0.06, 0.22, 0.5); } },
          { id: "brighter", name: "Brighter Thread", desc: "The upward zip, a step higher and doubled", play: (v) => { v.tone({ f: N.E6, to: N.G6, glide: 0.06, dur: 0.1, vol: 0.18, attack: 0.008 }); v.tone({ f: N.E6 * 1.005, to: N.G6 * 1.005, glide: 0.06, dur: 0.1, vol: 0.1, attack: 0.008 }); } },
          { id: "glass-pair", name: "Glass Pair", desc: "Two clear glass drops in a little chord", play: (v) => [N.G5 * 2, N.B5 * 2].forEach((f, i) => v.bell({ at: i * 0.03, f, vol: 0.22, parts: INST.glock, len: 0.45, wet: 0.3 })) },
        ],
      },
      {
        id: "remove", name: "Remove a line", emoji: "🫧",
        note: "Plays when the third tap clears a line.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft falling note", play: (v) => note(v, 523.25, { dur: 0.35, gain: 0.3, slideTo: 330, attack: 0.02 }) },
          { id: "fade-away", name: "Fade Away", desc: "A twinkle that drifts down and dims", play: (v) => v.tone({ f: N.A5, to: N.E5, glide: 0.12, dur: 0.15, vol: 0.2, attack: 0.012, wet: 0.3 }) },
          { id: "unhook", name: "Unhook", desc: "A tiny soft blip, like letting go", play: (v) => v.tone({ f: 900, to: 650, glide: 0.04, dur: 0.06, vol: 0.2, type: "triangle", lp: 2500, attack: 0.004 }) },
        ],
      },
      {
        id: "star-done", name: "Star gets all its lines", emoji: "⭐",
        note: "Plays alongside the line sound when a star's number is exactly met.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's high, glassy ding", play: (v) => note(v, 1567.98, { at: 0.07, dur: 0.5, gain: 0.22, partial: 0.35 }) },
          { id: "sparkle", name: "Sparkle", desc: "A quick little two-note sparkle", play: (v) => { star(v, N.B6, 0.07, 0.12, 0.6); star(v, N.E7, 0.13, 0.1, 0.6); } },
          { id: "music-box", name: "Music-Box Star", desc: "One sweet music-box note", play: (v) => v.bell({ at: 0.07, f: N.G6, vol: 0.18, parts: INST.musicBox, len: 0.6, wet: 0.35 }) },
        ],
      },
      {
        id: "boop", name: "Too many / lines cross (mistake)", emoji: "🙅",
        note: "Plays when a line would cross another, or a star gets too many lines.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low falling 'boop'", play: (v) => note(v, 196, { dur: 0.22, gain: 0.55, type: "triangle", slideTo: 160, attack: 0.01 }) },
          { id: "soft-bonk", name: "Soft Bonk", desc: "A small, round 'bonk' with a hint of a bell", play: (v) => { v.tone({ f: 520, to: 400, glide: 0.08, dur: 0.12, vol: 0.3, type: "triangle", lp: 1600, attack: 0.008 }); v.tone({ at: 0.005, f: 1300, dur: 0.05, vol: 0.05, attack: 0.003 }); } },
          { id: "hmm", name: "Hmm-mm", desc: "Two soft low notes, a gentle 'nope'", play: (v) => [[N.A5, 0], [N.E5, 0.12]].forEach(([f, at]) => v.tone({ at, f, dur: 0.12, vol: 0.2, type: "triangle", lp: 1800, attack: 0.01 })) },
        ],
      },
      {
        id: "win", name: "Constellation lights up", emoji: "🌌",
        note: "Plays once per puzzle: one rising note per line as the lines light up (12 lines shown here; at most 16 notes, over about 1.4 s).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising run of glassy notes", play: (v) => nowTwinkle(v, 12, 0.09) },
          { id: "celesta-climb", name: "Celesta Climb", desc: "A twinkly celesta run up to the stars", play: (v) => [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7].forEach((f, i) => star(v, f, i * 0.09, 0.12 + (i === 7 ? 0.04 : 0))) },
          { id: "harp-sweep", name: "Harp Sweep", desc: "A dreamy harp sweep across the sky", play: (v) => [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.14, parts: INST.harp, wet: 0.45 })) },
          { id: "music-box-sky", name: "Music-Box Sky", desc: "A tiny music-box tune, slow and starry", play: (v) => [[N.E6, 0], [N.G6, 0.18], [N.A6, 0.36], [N.G6, 0.54], [N.C7, 0.8]].forEach(([f, at]) => v.bell({ at, f: f * 0.5, vol: 0.2, parts: INST.musicBox, wet: 0.4 })) },
        ],
      },
      {
        id: "shooting-star", name: "Shooting star", emoji: "🌠",
        note: "Plays once after the win, as a shooting star crosses the sky.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft whoosh with high sparkles", play: (v) => { v.noise({ f: 700, to: 3800, glide: 0.9, dur: 1.1, vol: 0.32, q: 1.2, attack: 0.35 }); [2093, 2637, 3136, 2349, 3520].forEach((f, i) => note(v, f, { at: 0.25 + i * 0.12, dur: 0.4, gain: 0.07 })); } },
          { id: "comet-tail", name: "Comet Tail", desc: "A swish across the sky, trailing twinkles", play: (v) => { v.noise({ f: 3000, to: 1200, dur: 0.7, vol: 0.4, q: 1, attack: 0.15 }); [N.E7, N.D7, N.B6, N.G6, N.E6].forEach((f, i) => star(v, f, 0.1 + i * 0.09, 0.05)); } },
          { id: "wish", name: "Make a Wish", desc: "A glittery swoosh and a warm wishing bell", play: (v) => { v.noise({ f: 1500, to: 4000, dur: 0.6, vol: 0.3, q: 1.2, attack: 0.2 }); v.bell({ at: 0.55, f: N.G5, vol: 0.12, parts: INST.softBell, len: 0.7, wet: 0.5 }); } },
        ],
      },
      {
        id: "chime", name: "Win card / name a constellation", emoji: "🔭",
        note: "Plays when the win card appears, and when you name or rename a constellation for the Star Chart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two warm glassy notes", play: (v) => { note(v, 783.99, { dur: 0.7, gain: 0.25, partial: 0.25 }); note(v, 1174.66, { at: 0.11, dur: 0.9, gain: 0.22, partial: 0.25 }); } },
          { id: "star-chart", name: "Star Chart", desc: "Three soft bells, like pinning a new star", play: (v) => [[N.G5, 0], [N.D6, 0.1], [N.G6, 0.2]].forEach(([f, at]) => v.bell({ at, f, vol: 0.12, parts: INST.chime, wet: 0.4 })) },
          { id: "kalimba-hello", name: "Kalimba Hello", desc: "A warm thumb-piano 'there you are'", play: (v) => [[N.D5, 0], [N.G5, 0.1], [N.B5, 0.2]].forEach(([f, at]) => v.bell({ at, f, vol: 0.2, parts: INST.kalimba, wet: 0.3 })) },
        ],
      },
    ],
  });
})();
