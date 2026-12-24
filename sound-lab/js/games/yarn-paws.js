/* Yarn Paws (repo: yarn-paws) - sound candidates.
 * "Now" copies yarn-paws/js/sound.js (window.SND), as called from yarn-paws/js/game.js.
 * The game's tone() glides over 70% of the sound and runs everything through a 6 kHz low-pass,
 * so the "Now" helpers below do the same.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's pentatonic: note(0) is E4, and a long yarn climbs from there
  const PENTA = [0, 2, 4, 7, 9];
  const note = (k) => 440 * Math.pow(2, (PENTA[k % 5] + 12 * Math.floor(k / 5) - 5) / 12);

  // the game's tone() and noise(), translated to the lab's voice
  const yt = (v, o) => {
    const dur = o.dur || 0.12;
    v.tone({ at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: dur * 0.7, dur, vol: o.vol || 0.5,
      type: o.type || "sine", attack: o.attack || 0.006, vib: o.vib ? [7, o.vib] : undefined, lp: 6000 });
  };
  const yn = (v, o) => v.noise({ at: o.t || 0, f: o.f0 || 2000, to: o.f1 || 600, glide: o.dur, dur: o.dur || 0.12, vol: o.vol || 0.3, q: o.q || 1.2, attack: 0.01 });

  // a tiny kitten "mew": a sine that lifts then sags, with a little wobble
  const mew = (v, at, f, vol, len) => {
    const d = len || 0.22;
    v.tone({ at, f, to: f * 1.35, glide: d * 0.35, dur: d * 0.45, vol, attack: 0.02, vib: [9, f * 0.02] });
    v.tone({ at: at + d * 0.4, f: f * 1.35, to: f * 0.95, glide: d * 0.55, dur: d * 0.6, vol: vol * 0.8, attack: 0.02, vib: [9, f * 0.02] });
  };
  // a soft woolly tuft of noise
  const fluff = (v, at, vol, f) => v.noise({ at, f: f || 2600, to: (f || 2600) * 0.6, dur: 0.05, vol: vol || 0.06, q: 0.8, attack: 0.008 });

  window.SoundLab.addGame({
    id: "yarn-paws",
    name: "Yarn Paws",
    emoji: "🧶",
    group: "new",
    repo: "yarn-paws",
    accent: "#ffd2e2",
    accent2: "#ffe7a8",
    blurb: "Kittens lead their yarn home. Today a soft wooden pluck climbs a little tune as the yarn grows, and the win ends with a purr. No background music.",
    events: [
      {
        id: "step", name: "Yarn moves a square", emoji: "🧶",
        note: "Plays on every square you drag, so it repeats a lot. The note climbs as the yarn grows: this plays a 4-square yarn.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft wooden pluck", play: (v) => { const f = note(3), a = 0.5 * Math.sqrt(415 / f); yt(v, { f0: f, dur: 0.11, vol: a, type: "triangle" }); yt(v, { f0: f * 2, dur: 0.05, vol: a * 0.24 }); } },
          { id: "paw-pluck", name: "Paw Pluck", desc: "A tiny thumb-piano note under a soft paw", play: (v) => v.bell({ f: note(3) * 2, vol: 0.2, parts: INST.kalimba, len: 0.18, attack: 0.004 }) },
          { id: "wool-tug", name: "Wool Tug", desc: "A woolly little pluck with a fuzzy edge", play: (v) => { fluff(v, 0, 0.05); v.tone({ f: note(3) * 2, dur: 0.09, vol: 0.16, type: "triangle", attack: 0.006, lp: 3000 }); } },
          { id: "bead-tink", name: "Bead Tink", desc: "A wooden bead sliding along the yarn", play: (v) => v.bell({ f: note(3) * 2, vol: 0.24, parts: INST.marimba, len: 0.3, attack: 0.004 }) },
        ],
      },
      {
        id: "back", name: "Yarn rolls back / undo", emoji: "↩️",
        note: "Plays when you drag back over your yarn, and on the undo button.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's little dip down", play: (v) => { const f = note(3) * 0.75; yt(v, { f0: f, f1: f * 0.9, dur: 0.08, vol: 0.4 * Math.sqrt(415 / f), type: "triangle" }); } },
          { id: "unwind", name: "Soft Unwind", desc: "A short note that slips gently down", play: (v) => v.tone({ f: note(3) * 1.5, to: note(3) * 1.2, glide: 0.06, dur: 0.09, vol: 0.18, type: "triangle", lp: 2600 }) },
          { id: "wind-back", name: "Wind Back", desc: "A tiny wooden tock, a step lower", play: (v) => v.bell({ f: note(1) * 2, vol: 0.22, parts: INST.marimba, len: 0.25 }) },
        ],
      },
      {
        id: "mew", name: "Kitten gets her yarn", emoji: "🐱",
        note: "Plays each time a yarn reaches its matching ball. The pitch changes a little per kitten.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's happy rising mew", play: (v) => { const f = 620; yt(v, { f0: f, f1: f * 1.55, dur: 0.26, vol: 0.42, vib: 14 }); yt(v, { f0: f * 1.5, f1: f * 1.2, t: 0.16, dur: 0.18, vol: 0.2 }); } },
          { id: "mee-ow", name: "Little Mee-ow", desc: "A sweet two-part kitten mew", play: (v) => mew(v, 0, 780, 0.2, 0.3) },
          { id: "collar-bell", name: "Collar Bell", desc: "A tiny bell jingle on her collar", play: (v) => [0, 0.06, 0.12].forEach((at, i) => v.bell({ at, f: [N.E6, N.Gb6, N.E6][i], vol: 0.07, parts: INST.triangle, len: 0.45, wet: 0.3 })) },
          { id: "yay-mew", name: "Home Again", desc: "Two happy music-box notes and a mew", play: (v) => { v.bell({ f: N.E5, vol: 0.12, parts: INST.musicBox, len: 0.5, wet: 0.3 }); v.bell({ at: 0.09, f: N.B5, vol: 0.12, parts: INST.musicBox, len: 0.5, wet: 0.3 }); mew(v, 0.16, 820, 0.11, 0.24); } },
        ],
      },
      {
        id: "hello", name: "Tap a kitten", emoji: "👋",
        note: "Plays when you tap a kitten with no yarn yet, and when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's wobbly little chirp", play: (v) => yt(v, { f0: 880, f1: 1150, dur: 0.14, vol: 0.22, vib: 18 }) },
          { id: "mrrp", name: "Curious Mrrp", desc: "A trilly 'mrrp?' kittens make to say hi", play: (v) => v.tone({ f: 700, to: 1050, glide: 0.1, dur: 0.14, vol: 0.2, attack: 0.015, vib: [28, 40], lp: 3000 }) },
          { id: "jingle-hi", name: "Bell Hello", desc: "One soft jingle of a collar bell", play: (v) => v.bell({ f: N.A6, vol: 0.12, parts: INST.triangle, len: 0.35, wet: 0.3 }) },
        ],
      },
      {
        id: "snip", name: "Whole yarn rolls up", emoji: "🌀",
        note: "Plays when you tap a yarn to roll it all back up, and on restart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's swish and falling note", play: (v) => { yn(v, { dur: 0.16, vol: 0.32, f0: 2600, f1: 700 }); yt(v, { f0: 520, f1: 330, dur: 0.14, vol: 0.18, type: "triangle" }); } },
          { id: "spool", name: "Spool Spin", desc: "A quick little wooden run going down", play: (v) => [note(9), note(7), note(5), note(3)].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.16 - i * 0.02, parts: INST.marimba, len: 0.3 })) },
          { id: "zip-roll", name: "Yarn Zip", desc: "A soft 'zzip' as the yarn winds in", play: (v) => { v.noise({ f: 1400, to: 4200, dur: 0.14, vol: 0.18, q: 1.4, attack: 0.02 }); v.tone({ f: 500, to: 900, glide: 0.12, dur: 0.14, vol: 0.06, type: "triangle", lp: 2400 }); } },
        ],
      },
      {
        id: "boop", name: "Some squares still bare", emoji: "🤔",
        note: "Plays when every yarn is joined but some squares have no yarn yet.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft low 'hmm-mm'", play: (v) => { yt(v, { f0: 330, f1: 290, dur: 0.18, vol: 0.4, type: "triangle" }); yt(v, { f0: 262, t: 0.12, dur: 0.2, vol: 0.32, type: "triangle" }); } },
          { id: "puzzled-mew", name: "Puzzled Mew", desc: "A small 'mew?' that sags, not quite done", play: (v) => v.tone({ f: 900, to: 650, glide: 0.25, dur: 0.3, vol: 0.18, attack: 0.03, vib: [9, 16] }) },
          { id: "hmm-kalimba", name: "Not Yet", desc: "Two warm thumb-piano notes stepping down", play: (v) => { v.bell({ f: N.A5, vol: 0.14, parts: INST.kalimba, wet: 0.2 }); v.bell({ at: 0.14, f: N.E5, vol: 0.14, parts: INST.kalimba, wet: 0.2 }); } },
        ],
      },
      {
        id: "hint", name: "Luigi's hint", emoji: "💡",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four soft notes going up", play: (v) => [0, 2, 4, 7].forEach((k, i) => yt(v, { f0: note(k + 5), t: i * 0.07, dur: 0.22, vol: 0.2 })) },
          { id: "idea", name: "Bright Idea", desc: "Three twinkly glockenspiel notes", play: (v) => [N.E6, N.Ab6, N.B6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.06, parts: INST.glock, len: 0.6, wet: 0.35 })) },
          { id: "music-box-hint", name: "Music-Box Nudge", desc: "A tiny music-box 'psst, over here'", play: (v) => [N.B5, N.E6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 })) },
        ],
      },
      {
        id: "cheer", name: "Kitten cheers (win wave)", emoji: "💕",
        note: "Plays once per kitten as the hearts ripple at the win, each a step higher. This plays three in a row.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft triangle note per kitten", play: (v) => [0, 1, 2].forEach((k) => yt(v, { f0: note(5 + (k % 9)), t: k * 0.13, dur: 0.16, vol: 0.28, type: "triangle" })) },
          { id: "kitten-chorus", name: "Kitten Chorus", desc: "A tiny happy mew from each kitten", play: (v) => [0, 1, 2].forEach((k) => mew(v, k * 0.13, note(5 + k) * 1.5, 0.12, 0.16)) },
          { id: "heart-pings", name: "Heart Pings", desc: "A little thumb-piano note per heart", play: (v) => [0, 1, 2].forEach((k) => v.bell({ at: k * 0.13, f: note(5 + k) * 2, vol: 0.14, parts: INST.kalimba, len: 0.6, wet: 0.3 })) },
        ],
      },
      {
        id: "win", name: "Puzzle solved", emoji: "🎉",
        note: "Plays at the end of the win, after the kittens cheer.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's happy run up with a low purr under it", play: (v) => {
            [0, 2, 4, 5, 7, 10].forEach((k, i) => yt(v, { f0: note(k + 3), t: i * 0.09, dur: 0.32, vol: 0.27, type: "triangle" }));
            yt(v, { f0: note(13), t: 0.6, dur: 0.7, vol: 0.22, vib: 6 });
            // The game's purr is a 92 Hz triangle whose volume wobbles 24 times a second (an LFO on the
            // gain: 0.18 +/- 0.16), swelling in over 0.25 s, holding to 1.0 s and fading by 1.6 s.
            // synth.js has no volume wobble, so it is rebuilt here as 24-a-second little pulses.
            for (let i = 0; i < 38; i++) {
              const t = 0.045 + i / 24;
              const shape = t < 0.3 ? Math.max(0.05, (t - 0.045) / 0.25) : t < 1.05 ? 1 : Math.max(0.02, 1 - (t - 1.05) / 0.6);
              v.tone({ at: t, f: 92, dur: 0.04, vol: 0.34 * shape, type: "triangle", attack: 0.012 });
            }
          } },
          { id: "purr-bells", name: "Purr and Bells", desc: "A cozy purr you can hear, under a bell tune", play: (v) => {
            [N.E5, N.Ab5, N.B5, N.E6].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.09, parts: INST.softBell, len: 0.6, wet: 0.35 }));
            for (let i = 0; i < 26; i++) v.noise({ at: 0.35 + i / 24, f: 900, dur: 0.035, vol: 0.12 * Math.min(1, (26 - i) / 10), q: 1.5, attack: 0.012 });
          } },
          { id: "yarn-waltz", name: "Ball of Yarn Waltz", desc: "A little music-box waltz to say 'all home!'", play: (v) => [[N.E5, 0], [N.Ab5, 0.15], [N.B5, 0.3], [N.Ab5, 0.45], [N.B5, 0.6], [N.E6, 0.78]].forEach(([f, at], i) => v.bell({ at, f, vol: i === 5 ? 0.13 : 0.1, parts: INST.musicBox, len: 0.6, wet: 0.35 })) },
          { id: "kitten-party", name: "Kitten Party", desc: "A bouncy thumb-piano run and a happy mew", play: (v) => { [N.E5, N.Gb5, N.Ab5, N.B5, N.Db6, N.E6].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); mew(v, 0.5, 880, 0.16, 0.32); } },
        ],
      },
    ],
  });
})();
