/* Patchwork Sums (repo: bento-sums) - sound candidates.
 * "Now" copies bento-sums/js/sound.js Sound.play(name), called from js/game.js.
 * The game adds a little random pitch to each tap (a few percent); here the middle value is used.
 * It also runs everything through a soft low-pass at 3200 Hz, which can't be added on top here: the
 * sines are below it anyway, and the 2300 Hz pencil noise is copied without it (a touch brighter).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(freq, start, dur, vol, drop, attack): a sine, optional pitch drop over the whole sound
  const tone = (v, f, at, dur, vol, drop, attack) => v.tone({ at, f, to: drop && drop !== 1 ? f * drop : undefined, glide: dur, dur, vol, attack: attack || 0.004 });
  // the game's hush(start, dur, vol, type, freq, q): a puff of filtered noise
  const hush = (v, at, dur, vol, type, f, q) => v.noise({ at, dur, vol, attack: 0.002, filter: type, f, q: q || 0.8 });
  // the game's chime(): a sine plus a quiet octave, slow soft attack
  const chime = (v, f, at, dur, vol) => { tone(v, f, at, dur, vol, 1, 0.02); tone(v, f * 2, at, dur * 0.6, vol * 0.18, 1, 0.02); };

  window.SoundLab.addGame({
    id: "patchwork-sums",
    name: "Patchwork Sums",
    emoji: "🧵",
    group: "puzzle",
    repo: "bento-sums",
    accent: "#e7708f",
    accent2: "#7fd1ae",
    blurb: "Killer Sudoku on a cozy quilt. Today's sounds are kept low and soft for long sessions: a wooden-button tok, a pencil tap, a felt brush, chimes for finished patches, and plucks as the quilt stitches together. No music.",
    events: [
      {
        id: "place", name: "Number placed", emoji: "🔢",
        note: "Plays for every number you put in, so it repeats a lot. Also the 'hello' when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low wooden-button thump (soft on phones)", play: (v) => { tone(v, 210, 0, 0.07, 0.11, 0.7); hush(v, 0, 0.025, 0.035, "bandpass", 1400, 1.2); } },
          { id: "wood-button", name: "Wooden Button", desc: "A clacky little wooden button, brighter", play: (v) => {
            v.bell({ f: N.G5, vol: 0.13, parts: INST.marimba, len: 0.45 });
            v.noise({ f: 2600, dur: 0.02, vol: 0.05, q: 1.5, attack: 0.001 });
          } },
          { id: "thimble-tap", name: "Thimble Tap", desc: "A tiny tap on a metal thimble", play: (v) => {
            v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.2 });
            v.noise({ f: 3500, dur: 0.015, vol: 0.05, q: 2, attack: 0.001 });
          } },
          { id: "soft-pop", name: "Soft Pop", desc: "A soft, round 'pop' like a snap button", play: (v) => v.tone({ f: 520, to: 900, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.002 }) },
        ],
      },
      {
        id: "note", name: "Pencil note", emoji: "✏️",
        note: "Plays when you add or remove a small pencil note. Meant to be barely there.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny pencil tap", play: (v) => { hush(v, 0, 0.018, 0.022, "bandpass", 2300, 1.5); tone(v, 420, 0, 0.03, 0.025, 0.8); } },
          { id: "chalk-dot", name: "Chalk Dot", desc: "A whisper-soft tailor's chalk dot", play: (v) => v.noise({ filter: "highpass", f: 4500, dur: 0.03, vol: 0.05, attack: 0.002 }) },
          { id: "needle-prick", name: "Needle Prick", desc: "A teeny, high little tick", play: (v) => v.tone({ f: 1900, to: 1600, dur: 0.03, vol: 0.025, attack: 0.002 }) },
        ],
      },
      {
        id: "erase", name: "Erase / undo", emoji: "🧽",
        note: "Plays when you erase a cell, tap the same number to clear it, or undo.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low felt brush (very quiet on phones)", play: (v) => hush(v, 0, 0.09, 0.03, "lowpass", 700) },
          { id: "fabric-brush", name: "Fabric Brush", desc: "A soft brush across cotton", play: (v) => v.noise({ f: 2200, to: 1100, dur: 0.1, vol: 0.06, q: 0.7, attack: 0.02 }) },
          { id: "thread-pull", name: "Thread Pull", desc: "A thread slipping back through the cloth", play: (v) => {
            v.noise({ filter: "highpass", f: 3000, dur: 0.09, vol: 0.04, attack: 0.02 });
            v.tone({ f: 1100, to: 800, dur: 0.08, vol: 0.03, attack: 0.01 });
          } },
        ],
      },
      {
        id: "bad", name: "Number clashes", emoji: "🙅",
        note: "Plays when a number clashes with one in its row, column, box or patch.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft low 'hm' (very quiet on phones)", play: (v) => tone(v, 150, 0, 0.12, 0.07, 0.85) },
          { id: "tangled", name: "Tangled Thread", desc: "A gentle two-note 'hmm, not quite'", play: (v) => {
            v.tone({ f: N.G5, dur: 0.08, vol: 0.07, type: "triangle", lp: 1600, attack: 0.008 });
            v.tone({ at: 0.09, f: N.E5, to: N.D5, glide: 0.1, dur: 0.14, vol: 0.07, type: "triangle", lp: 1600, attack: 0.008 });
          } },
          { id: "soft-pluck-down", name: "Soft Pluck Down", desc: "Two soft thumb-piano notes stepping down", play: (v) => { v.bell({ f: N.E5, vol: 0.09, parts: INST.kalimba, len: 0.4 }); v.bell({ at: 0.1, f: N.C5, vol: 0.09, parts: INST.kalimba, len: 0.5 }); } },
        ],
      },
      {
        id: "cage", name: "Patch finished", emoji: "🧩",
        note: "Plays when a number completes a patch (cage).",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two warm chimes", play: (v) => { chime(v, 523, 0, 0.55, 0.06); chime(v, 784, 0.09, 0.7, 0.05); } },
          { id: "music-box-pair", name: "Music-Box Pair", desc: "Two tinkly music-box notes", play: (v) => { v.bell({ f: N.C6, vol: 0.09, parts: INST.musicBox, wet: 0.3 }); v.bell({ at: 0.09, f: N.G6, vol: 0.07, parts: INST.musicBox, wet: 0.3 }); } },
          { id: "glock-stitch", name: "Golden Stitch", desc: "A bright little glockenspiel 'ta-da'", play: (v) => [N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.06, parts: INST.glock, len: 0.7, wet: 0.3 })) },
          { id: "kalimba-fifth", name: "Kalimba Hug", desc: "Two warm thumb-piano notes together", play: (v) => { v.bell({ f: N.C5, vol: 0.11, parts: INST.kalimba, wet: 0.25 }); v.bell({ at: 0.05, f: N.G5, vol: 0.1, parts: INST.kalimba, wet: 0.25 }); } },
        ],
      },
      {
        id: "stitch", name: "Quilt stitching together", emoji: "🪡",
        note: "Plays once when the puzzle is solved, while the patches stitch together. The win chime follows 1.5 s later.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's eight soft plucks going up", play: (v) => [392, 440, 494, 523, 587, 659, 698, 784].forEach((f, i) => tone(v, f, i * 0.15, 0.16, 0.035, 0.98, 0.008)) },
          { id: "sewing-run", name: "Sewing Machine Run", desc: "A quick run of plucks with little needle clicks", play: (v) => [N.G5, N.A5, N.B5, N.C6, N.D6, N.E6, N.F6, N.G6].forEach((f, i) => {
            v.bell({ at: i * 0.1, f, vol: 0.06, parts: INST.kalimba, len: 0.4, wet: 0.2 });
            v.noise({ at: i * 0.1, f: 4000, dur: 0.012, vol: 0.03, q: 3, attack: 0.001 });
          }) },
          { id: "harp-thread", name: "Harp Thread", desc: "A soft harp climbing up, stitch by stitch", play: (v) => [N.G5, N.A5, N.B5, N.C6, N.D6, N.E6, N.F6, N.G6].forEach((f, i) => v.bell({ at: i * 0.13, f, vol: 0.07, parts: INST.harp, len: 0.6, wet: 0.3 })) },
        ],
      },
      {
        id: "win", name: "Quilt finished", emoji: "🎉",
        note: "Plays once, 1.5 s after the stitching, with the sparkle of stars.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's slow, warm four-chime tune", play: (v) => {
            [523, 659, 784, 1047].forEach((f, i) => chime(v, f, i * 0.16, 1.1, 0.048));
            chime(v, 784, 0.75, 1.4, 0.035); chime(v, 1047, 0.75, 1.4, 0.028);
          } },
          { id: "music-box-lullaby", name: "Music-Box Lullaby", desc: "A sweet little music-box tune", play: (v) => [[N.C6, 0], [N.E6, 0.15], [N.G6, 0.3], [N.E6, 0.45], [N.C7, 0.62]].forEach(([f, at]) => v.bell({ at, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "soft-bells", name: "Cozy Bells", desc: "Soft bells ringing up into a warm chord", play: (v) => {
            [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.14, f, vol: 0.07, parts: INST.softBell, len: 0.8, wet: 0.35 }));
            [N.C6, N.E6, N.G6].forEach((f) => v.bell({ at: 0.5, f, vol: 0.05, parts: INST.softBell, len: 0.8, wet: 0.4 }));
          } },
          { id: "celesta-twirl", name: "Celesta Twirl", desc: "A twinkly, dreamy little twirl", play: (v) => [N.G5, N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.1, parts: INST.celesta, wet: 0.45 })) },
        ],
      },
    ],
  });
})();
