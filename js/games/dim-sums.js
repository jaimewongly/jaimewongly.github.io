/* Dim Sums (kakuro repo) - a grand "Tea-House Bell" for the win. Jaime picked the Tea-House Bell
 * idea and wants it "kind of grand". "Now" is the game's winBell() as it is (kakuro 07cad1f).
 * The game plays its sounds through Sound Lab's own voice (a copy of synth.js), so any pick here
 * drops straight into winBell(v). The game puts a soft 3200 Hz low-pass over everything; it's
 * copied onto every note here (lp) so it sounds as it will in the game.
 * Timing in the game: the win plays 0.9 s after the solve; the win card opens 1.7 s later.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 3200;
  // the game's big bell: a low hum under the strike, a minor-third shimmer, long fades
  const BIG = [[0.5, 0.5, 3.2], [1, 1, 2.6], [1.19, 0.32, 1.8], [1.5, 0.28, 1.4], [2, 0.4, 1.2], [2.52, 0.14, 0.7], [3.01, 0.08, 0.5]];
  // a temple bell: deeper and longer, its hum fades last
  const TEMPLE = [[0.5, 0.7, 5], [1, 1, 3.8], [1.19, 0.4, 2.6], [1.5, 0.22, 2], [2, 0.32, 1.8], [2.52, 0.18, 1.1], [3.36, 0.08, 0.6]];
  const bell = (v, o) => v.bell(Object.assign({ lp: LP }, o));
  // a gong: inharmonic partials that sag a touch in pitch, with a breath of shimmer as it blooms
  const GONG = [[1, 1, 4], [1.47, 0.55, 3], [2.09, 0.4, 2.2], [2.56, 0.28, 1.6], [3.12, 0.18, 1.2], [3.9, 0.1, 0.8]];
  const gong = (v, at, f, vol) => {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.985, glide: d, dur: d, vol: vol * a, attack: 0.03, wet: 0.6, lp: LP }));
    v.noise({ at, f: 1600, to: 900, dur: 1.2, vol: vol * 0.25, q: 0.8, attack: 0.08, wet: 0.6 });
    v.noise({ at, filter: "lowpass", f: 300, dur: 0.12, vol: vol * 0.8, attack: 0.002 });   // the mallet's thud
  };
  const strike = (v, at, vol) => v.noise({ at, f: 900, dur: 0.05, vol: vol || 0.05, q: 0.8, attack: 0.001 });
  const glock = (v, at, f, vol) => bell(v, { at, f, vol: vol || 0.045, parts: INST.glock, wet: 0.35 });
  const chord = (v, at, notes, vol, len) => notes.forEach((f, i) => bell(v, { at: at + i * 0.03, f, vol: vol || 0.045, parts: INST.softBell, len: len || 1.4, wet: 0.5 }));
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6];

  window.SoundLab.addGame({
    id: "dim-sums",
    name: "Dim Sums",
    emoji: "🥟",
    group: "spotlight",
    spotlight: true,
    repo: "kakuro",
    accent: "#d9534f",
    accent2: "#f2c14e",
    blurb: "Jaime's cozy kakuro with a panda host and dim sum. A grand Tea-House Bell for the win, played as the steamers fire dim sum everywhere. Heart your favourite and it'll go into the game.",
    events: [
      {
        id: "win", name: "Puzzle solved", emoji: "🔔",
        note: "Plays once, as the steamers fire dim sum across the screen; the win card opens about 1.7 seconds in. All of these are Tea-House Bells, made grander in different ways.",
        candidates: [
          { id: "now", now: true, name: "Tea-House Bell (today)", desc: "A big bell, steamer baskets rattling, chimes running up, the bell again into a warm chord", play: (v) => {
            bell(v, { f: N.C4, vol: 0.09, parts: BIG, wet: 0.55, attack: 0.004 });
            strike(v, 0);
            [0.22, 0.3, 0.37, 0.46, 0.52, 0.61, 0.68, 0.78].forEach((t, i) => v.noise({ at: t, f: 1500 + (i % 3) * 400, dur: 0.035, vol: 0.035, q: 2.5, attack: 0.002 }));
            [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => glock(v, 0.3 + i * 0.085, f));
            bell(v, { at: 1.1, f: N.G3, vol: 0.07, parts: BIG, wet: 0.6, attack: 0.004 });
            chord(v, 1.12, [N.C5, N.E5, N.G5, N.C6]);
          } },
          { id: "gong-and-bell", name: "Gong and Bell", desc: "A deep gong blooms first, then the tea-house bell rings over it into a big chord", play: (v) => {
            gong(v, 0, N.C3, 0.09);
            bell(v, { at: 0.45, f: N.C4, vol: 0.08, parts: BIG, wet: 0.55, attack: 0.004 }); strike(v, 0.45);
            PENTA.slice(0, 8).forEach((f, i) => glock(v, 0.7 + i * 0.07, f, 0.04));
            chord(v, 1.3, [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6], 0.042, 1.8);
          } },
          { id: "bell-tower", name: "Bell Tower Peal", desc: "Three great bells peal down, high to deep, with sparkles between", play: (v) => {
            [[N.G4, 0, 0.07], [N.E4, 0.42, 0.08], [N.C4, 0.84, 0.09]].forEach(([f, at, vol]) => { bell(v, { at, f, vol, parts: BIG, wet: 0.55, attack: 0.004 }); strike(v, at, 0.04); });
            [[0.2, N.E6], [0.27, N.G6], [0.62, N.C6], [0.69, N.E6]].forEach(([at, f]) => glock(v, at, f, 0.03));
            bell(v, { at: 1.3, f: N.C3, vol: 0.08, parts: TEMPLE, wet: 0.65, attack: 0.006 });
            chord(v, 1.32, [N.C5, N.E5, N.G5, N.C6], 0.045, 1.8);
          } },
          { id: "temple-bell", name: "Temple Bell", desc: "One huge, deep bell with a long, humming bloom, and a little chime run inside it", play: (v) => {
            bell(v, { f: N.C3, vol: 0.11, parts: TEMPLE, wet: 0.7, attack: 0.006 });
            v.noise({ filter: "lowpass", f: 350, dur: 0.15, vol: 0.09, attack: 0.002 }); strike(v, 0, 0.04);
            PENTA.forEach((f, i) => glock(v, 0.5 + i * 0.075, f, 0.035));
            chord(v, 1.25, [N.G4, N.C5, N.E5, N.G5], 0.04, 1.8);
          } },
          { id: "lantern-cascade", name: "Lantern Festival", desc: "Bells tumble down and climb back up, then the big bell and a bright chord", play: (v) => {
            strike(v, 0, 0.04);
            [...PENTA].reverse().forEach((f, i) => glock(v, i * 0.06, f, 0.035));
            PENTA.slice(0, 7).forEach((f, i) => glock(v, 0.6 + i * 0.06, f, 0.035));
            bell(v, { at: 1.05, f: N.C4, vol: 0.09, parts: BIG, wet: 0.6, attack: 0.004 }); strike(v, 1.05);
            bell(v, { at: 1.05, f: N.C3, vol: 0.06, parts: TEMPLE, wet: 0.65, attack: 0.006 });
            chord(v, 1.08, [N.C5, N.E5, N.G5, N.C6, N.E6], 0.04, 1.6);
          } },
          { id: "imperial-gong", name: "Imperial Gong", desc: "The grandest: a gong roll swells up, crashes, and bells ring out on top", play: (v) => {
            v.noise({ f: 700, to: 1800, glide: 0.7, dur: 0.75, vol: 0.06, q: 0.7, attack: 0.65, wet: 0.5 });    // the roll swelling
            for (let i = 0; i < 9; i++) v.noise({ at: i * 0.075, filter: "lowpass", f: 260, dur: 0.08, vol: 0.02 + i * 0.006, attack: 0.003 });
            gong(v, 0.72, N.C3, 0.1);
            bell(v, { at: 0.74, f: N.C4, vol: 0.075, parts: BIG, wet: 0.55, attack: 0.004 });
            [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 0.85 + i * 0.08, f, 0.03));
            chord(v, 1.2, [N.C4, N.G4, N.C5, N.E5, N.G5], 0.045, 2);
          } },
        ],
      },
    ],
  });
})();
