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

  /* Round 2: Jaime liked Gong and Bell best, mostly for the gong; the bells didn't sound much like
   * bells, and the game is hard, so the reward should be bigger. So:
   *   - a truer gong: after the strike its high partials "bloom" in slowly, a shimmer swells, and
   *     the note sags a little as it rings (that bloom is what makes a gong sound like a gong);
   *   - truer bells: a real bell's partials (hum, prime, minor-third tierce, quint, nominal...) each
   *     come as a pair a hair apart, so they beat ("wah-wah-wah") as a struck bell does, plus a bright
   *     clang of short inharmonic partials at the strike;
   *   - and, for a bigger reward: taiko drums, festival firecrackers. */
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;         // each pair beats at its own slow rate
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  const BLOOM = [2.31, 2.72, 3.17, 3.56, 4.03, 4.61, 5.28, 6.07, 7.04, 8.19];
  function bigGong(v, at, f, vol) {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.97, glide: d * 0.8, dur: d * 1.4, vol: vol * a, attack: 0.02, wet: 0.65, lp: LP }));
    BLOOM.forEach((r, i) => v.tone({ at: at + 0.05, f: f * r, to: f * r * 0.985, glide: 2, dur: 2.6 - i * 0.12, vol: vol * (0.16 - i * 0.01), attack: 0.25 + i * 0.07, wet: 0.7, lp: LP }));
    v.noise({ at: at + 0.05, f: 2600, to: 1400, glide: 2.2, dur: 2.6, vol: vol * 0.35, q: 0.6, attack: 0.55, wet: 0.7 });   // the shimmer swelling
    v.noise({ at, filter: "lowpass", f: 260, dur: 0.14, vol: vol * 0.9, attack: 0.002 });                                    // the mallet
    v.tone({ at, f: 62, to: 48, glide: 0.4, dur: 0.6, vol: vol * 0.6, attack: 0.004 });                                        // the low boom
  }
  const taiko = (v, at, vol) => { v.tone({ at, f: 115, to: 58, glide: 0.16, dur: 0.38, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 420, dur: 0.07, vol: vol * 0.7, attack: 0.001 }); };
  // firecrackers: a crackling burst of tiny pops (fixed pattern, so every play is the same)
  const crackers = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 7919) % 1000) / 1000); v.noise({ at: t, f: 1800 + ((i * 431) % 2400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 0.7, attack: 0.001, wet: 0.25 }); } };
  const rchord = (v, at, notes, vol) => notes.forEach((f, i) => rbell(v, at + i * 0.04, f, vol, 0.9));

  window.SoundLab.addGame({
    id: "dim-sums",
    name: "Dim Sums",
    emoji: "🥟",
    group: "spotlight",
    spotlight: true,
    repo: "kakuro",
    accent: "#d9534f",
    accent2: "#f2c14e",
    blurb: "Jaime's cozy kakuro with a panda host and dim sum. A grand reward for the win, played as the steamers fire dim sum everywhere. Round 2 builds on Gong and Bell: a truer gong, bells that really ring, and bigger celebrations. Heart your favourite and it'll go into the game.",
    events: [
      {
        id: "win-2", name: "Puzzle solved, round 2: gong first", emoji: "🎉",
        note: "Gong and Bell (your round 1 favourite) is first, to compare. In these, the gong blooms and shimmers like a real one, and the bells beat and ring like struck bells.",
        candidates: [
          { id: "gong-and-bell", levelKey: "dim-sums/win/gong-and-bell", name: "Gong and Bell (round 1)", desc: "Your round 1 favourite, for comparison", play: (v) => {
            gong(v, 0, N.C3, 0.09);
            bell(v, { at: 0.45, f: N.C4, vol: 0.08, parts: BIG, wet: 0.55, attack: 0.004 }); strike(v, 0.45);
            PENTA.slice(0, 8).forEach((f, i) => glock(v, 0.7 + i * 0.07, f, 0.04));
            chord(v, 1.3, [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6], 0.042, 1.8);
          } },
          { id: "great-gong", name: "Great Gong", desc: "A huge, blooming gong, then a real ringing bell and a bell chord on top", play: (v) => {
            bigGong(v, 0, N.C3, 0.1);
            rbell(v, 0.55, N.C4, 0.08);
            rchord(v, 1.15, [N.G4, N.C5, N.E5], 0.045);
          } },
          { id: "drums-and-gong", name: "Drums and Gong", desc: "'Dum, dum!' on big taiko drums, the gong crashes in, and bells peal down", play: (v) => {
            taiko(v, 0, 0.2); taiko(v, 0.26, 0.24);
            bigGong(v, 0.52, N.C3, 0.1);
            [[N.G5, 0.9], [N.E5, 1.12], [N.D5, 1.34], [N.C5, 1.56]].forEach(([f, at]) => rbell(v, at, f, 0.05, 0.8));
            rbell(v, 1.8, N.C4, 0.06);
          } },
          { id: "firecracker-gong", name: "Firecracker Gong", desc: "The gong, a happy burst of festival firecrackers, then bells ringing up", play: (v) => {
            bigGong(v, 0, N.C3, 0.1);
            crackers(v, 0.35, 34, 1.0, 0.07);
            [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => rbell(v, 0.5 + i * 0.13, f, 0.04, 0.7));
            rbell(v, 1.35, N.C4, 0.065);
          } },
          { id: "gong-temple-bells", name: "Gong and Temple Bells", desc: "The gong, then three great bells peal, high to deep, ringing into each other", play: (v) => {
            bigGong(v, 0, N.C3, 0.095);
            [[N.G4, 0.5, 0.06], [N.E4, 0.85, 0.065], [N.C4, 1.2, 0.075]].forEach(([f, at, vol]) => rbell(v, at, f, vol, 1.2));
          } },
          { id: "grand-finale", name: "Grand Finale", desc: "The biggest: a drum roll, the gong, firecrackers, a bell tune and a great bell to finish", play: (v) => {
            for (let i = 0; i < 6; i++) taiko(v, i * 0.07, 0.07 + i * 0.022);
            bigGong(v, 0.45, N.C3, 0.1);
            crackers(v, 0.6, 28, 0.9, 0.06);
            [[N.C5, 0.75], [N.D5, 0.9], [N.E5, 1.05], [N.G5, 1.2], [N.E5, 1.35], [N.G5, 1.5], [N.C6, 1.7]].forEach(([f, at]) => rbell(v, at, f, 0.04, 0.7));
            rbell(v, 1.7, N.C4, 0.07);
            rchord(v, 1.72, [N.E5, N.G5], 0.035);
          } },
        ],
      },
      {
        id: "win", name: "Puzzle solved, round 1", emoji: "🔔",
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
