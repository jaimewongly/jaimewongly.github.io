/* Sweet Sleuth sound lab: a hidden page (sounds.html) to audition sound options for each moment.
   Every option draws with the WinFX voice v (v.tone / v.noise / v.bell), through the same loudness chain as the game. */
(function () {
  "use strict";
  const { N, INST } = window.WinFX;
  let ctx = null, master = null, cur = null;
  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6000;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
      master = ctx.createGain(); master.gain.value = 0.46;
      master.connect(lp).connect(comp).connect(lim).connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  const play = (fn) => { ac(); if (cur) cur.stop(); cur = WinFX.play(ctx, master, fn, 1); };

  // little building blocks
  const accordion = (v, at, f, dur, vol = 0.07) => {
    v.tone({ at, f, dur, vol, type: "sawtooth", lp: 1500, attack: 0.04, vib: [5.5, 2.5], wet: 0.2 });
    v.tone({ at, f, dur, vol: vol * 0.7, type: "sawtooth", lp: 1500, attack: 0.04, detune: 12, wet: 0.2 });
  };
  const brass = (v, at, f, dur, vol = 0.09) => {
    v.tone({ at, f, dur, vol, type: "sawtooth", lp: 1900, attack: 0.03, vib: [5, 2], wet: 0.25 });
    v.tone({ at, f: f / 2, dur, vol: vol * 0.5, type: "triangle", attack: 0.03, wet: 0.2 });
  };
  const sleigh = (v, at, vol = 0.05) => { for (let i = 0; i < 5; i++) v.noise({ at: at + i * 0.018, f: 7000 + Math.random() * 2500, q: 8, dur: 0.09, vol, wet: 0.2 }); };
  const thud = (v, at, f = 140, vol = 0.18) => { v.tone({ at, f, to: f * 0.6, dur: 0.12, vol, type: "sine" }); v.noise({ at, f: 800, q: 1, dur: 0.03, vol: vol * 0.3 }); };
  const plinks = (v, at, n, spread, lo = 1500, hi = 3200, vol = 0.05) => {
    for (let i = 0; i < n; i++) v.bell({ at: at + Math.random() * spread, f: lo + Math.random() * (hi - lo), vol, parts: INST.glock, wet: 0.35, len: 0.5 });
  };

  let placeIdx = 0;
  // the music box tune shared by the win options (Jaime likes this part), with its little bass
  function mbTune(v) {
    const mel = [N.C5, N.E5, N.G5, N.C6, N.G5, N.A5, N.B5, N.C6, N.E6, N.D6, N.C6], tm = [0, 0.13, 0.26, 0.39, 0.6, 0.73, 0.86, 0.99, 1.2, 1.36, 1.52];
    mel.forEach((f, i) => v.bell({ at: tm[i], f, vol: 0.18, parts: INST.musicBox, wet: 0.3, len: i === mel.length - 1 ? 1.6 : 0.7 }));
    [N.C4, N.G4, N.E4, N.C4].forEach((f, i) => v.tone({ at: i * 0.39, f, type: "triangle", dur: 0.36, vol: 0.12, lp: 1400 }));
    v.tone({ at: 1.52, f: N.C4, type: "triangle", dur: 1.2, vol: 0.12, lp: 1400 });
  }
  const SOUNDS = [
    { id: "place", title: "Putting a chocolate in the row", note: "You hear this the most, so it should be tiny.", opts: [
      { name: "Paper plop", desc: "A soft drop into a paper doily (in the game now).", fn: (v) => { v.tone({ f: 520, to: 300, dur: 0.12, vol: 0.3 }); v.tone({ f: 1040, dur: 0.05, vol: 0.05, type: "triangle" }); } },
      { name: "Wooden tok", desc: "A little marimba knock, a different note each time.", fn: (v) => { const s = [N.G4, N.A4, N.C5, N.D5, N.E5]; v.bell({ f: s[Math.floor(Math.random() * 5)], vol: 0.22, parts: INST.marimba, len: 0.8 }); } },
      { name: "Climbing pluck", desc: "Each spot in the row plays the next note up, so a full row is a little tune.", fn: (v) => { const s = [N.C5, N.E5, N.G5, N.A5, N.C6]; v.bell({ f: s[placeIdx++ % 5], vol: 0.2, parts: INST.kalimba, wet: 0.15 }); } },
    ] },
    { id: "remove", title: "Taking one back out", opts: [
      { name: "Little puff up", desc: "A short upward blip (in the game now).", fn: (v) => v.tone({ f: 340, to: 560, dur: 0.1, vol: 0.18, type: "triangle" }) },
      { name: "Paper rustle", desc: "A tiny crinkle, like lifting it off the doily.", fn: (v) => { v.noise({ f: 2600, q: 1.5, dur: 0.07, vol: 0.12 }); v.noise({ at: 0.05, f: 3400, q: 2, dur: 0.05, vol: 0.07 }); } },
    ] },
    { id: "serve", title: "Serving the box", opts: [
      { name: "Counter bell", desc: "One soft 'ding' of a shop counter bell.", fn: (v) => v.bell({ f: N.A5, vol: 0.14, parts: INST.softBell, wet: 0.3, len: 0.7 }) },
      { name: "Box lid tap-tap", desc: "Two wooden taps, like closing the lid. (Jaime's pick, in the game now.)", fn: (v) => { v.bell({ f: N.C4, vol: 0.2, parts: INST.marimba }); v.bell({ at: 0.09, f: N.G4, vol: 0.2, parts: INST.marimba }); } },
      { name: "Quiet (no sound)", desc: "Let the stars do the talking.", fn: () => {} },
    ] },
    { id: "clues", title: "The clue stars appearing", note: "Each example plays 2 gold stars and 1 chocolate star.", opts: [
      { name: "Bell ticks", desc: "Gold rings high, chocolate rings lower.", fn: (v) => [1, 1, 0].forEach((g, i) => { v.tone({ at: i * 0.09, f: g ? 1568 : 988, dur: 0.35, vol: g ? 0.13 : 0.11 }); }) },
      { name: "Music box steps", desc: "Each gold star climbs a music-box scale; chocolate stars are soft low notes. (Jaime's pick, in the game now.)", fn: (v) => { [N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.16, parts: INST.musicBox, wet: 0.25 })); v.bell({ at: 0.24, f: N.G4, vol: 0.14, parts: INST.musicBox, wet: 0.25 }); } },
      { name: "Glass clinks", desc: "Little clinks, like stars dropping into a glass jar.", fn: (v) => [1, 1, 0].forEach((g, i) => v.bell({ at: i * 0.1, f: g ? 2400 + i * 200 : 1500, vol: 0.09, parts: INST.chime, wet: 0.3, len: 0.6 })) },
    ] },
    { id: "nostars", title: "A row with no stars at all", opts: [
      { name: "Soft 'hmm'", desc: "Two low, friendly notes.", fn: (v) => { v.bell({ f: N.E4, vol: 0.16, parts: INST.marimba }); v.bell({ at: 0.14, f: N.C4, vol: 0.16, parts: INST.marimba }); } },
      { name: "Just the serve sound", desc: "Nothing extra.", fn: () => {} },
    ] },
    { id: "reveal", title: "Out of rows: the customer shows their box", note: "Kind, never a 'you lose' sound.", opts: [
      { name: "Gentle wind-down", desc: "Four soft notes stepping down (in the game now).", fn: (v) => [N.E5, N.D5, N.C5, N.B4].forEach((f, i) => v.tone({ at: i * 0.16, f, dur: 0.4, vol: 0.12, type: "triangle" })) },
      { name: "Music box lid", desc: "A box opening, then a soft 'ta-da, here they are'.", fn: (v) => { v.noise({ f: 900, to: 500, q: 3, dur: 0.25, vol: 0.05 }); [N.G5, N.E5, N.C5, N.D5, N.C5].forEach((f, i) => v.bell({ at: 0.3 + i * 0.2 + (i === 4 ? 0.1 : 0), f, vol: 0.15, parts: INST.musicBox, wet: 0.3, len: i === 4 ? 1.4 : 0.8 })); } },
    ] },
    { id: "win", title: "The win! The customer throws chocolates everywhere", note: "The big one. About 3 seconds each.", opts: [
      { name: "Music box shop", desc: "A twinkly music-box tune, then a few very gentle plinks. (The old one. Jaime: the plinks at the end are a bit grating.)", fn: (v) => {
        const mel = [N.C5, N.E5, N.G5, N.C6, N.G5, N.A5, N.B5, N.C6, N.E6, N.D6, N.C6], tm = [0, 0.13, 0.26, 0.39, 0.6, 0.73, 0.86, 0.99, 1.2, 1.36, 1.52];
        mel.forEach((f, i) => v.bell({ at: tm[i], f, vol: 0.18, parts: INST.musicBox, wet: 0.3, len: i === mel.length - 1 ? 1.6 : 0.7 }));
        [N.C4, N.G4, N.E4, N.C4].forEach((f, i) => v.tone({ at: i * 0.39, f, type: "triangle", dur: 0.36, vol: 0.12, lp: 1400 }));
        v.tone({ at: 1.52, f: N.C4, type: "triangle", dur: 1.2, vol: 0.12, lp: 1400 });
        for (let i = 0; i < 10; i++) v.bell({ at: 1.8 + i * 0.16 + Math.random() * 0.06, f: 900 + Math.random() * 900, vol: 0.022, parts: INST.musicBox, lp: 2400, wet: 0.45, len: 0.6 });
      } },
      { name: "Tune only", desc: "The music box tune and its little bass, with nothing after it. (Jaime's pick, in the game now.)", fn: (v) => mbTune(v) },
      { name: "A: Tune only, winding down", desc: "NEW. The same music box tune, then the box winds down: three last notes, slower and softer, like the spring running out. No chimes at all.", fn: (v) => {
        mbTune(v);
        [[N.G5, 1.95], [N.E5, 2.25], [N.C5, 2.65]].forEach(([f, at], i) => v.bell({ at, f, vol: 0.12 - i * 0.03, parts: INST.musicBox, wet: 0.3, lp: 3000, len: i === 2 ? 1.6 : 0.8 }));
        v.tone({ at: 2.65, f: N.C3, type: "triangle", dur: 1.2, vol: 0.08, lp: 900 });
      } },
      { name: "B: Tune, then a warm hum", desc: "NEW. The same tune, and instead of chimes a soft, warm chord swells underneath and fades, like a cosy sigh.", fn: (v) => {
        mbTune(v);
        [N.C4, N.E4, N.G4, N.C5].forEach((f) => v.tone({ at: 1.55, f, type: "sine", dur: 1.9, vol: 0.05, attack: 0.45, lp: 1600, wet: 0.35 }));
      } },
      { name: "C: Tune, then soft plops", desc: "NEW. The same tune, then the chocolates land around you as low, woody marimba plops instead of high bells.", fn: (v) => {
        mbTune(v);
        const pl = [N.G4, N.C4, N.E4, N.A3, N.D4, N.G3, N.C4, N.E4];
        pl.forEach((f, i) => v.bell({ at: 1.85 + i * 0.17 + Math.random() * 0.05, f, vol: 0.07, parts: INST.marimba, lp: 1800, wet: 0.2 }));
      } },
      { name: "D: Tune, then a low music box echo", desc: "NEW. The same tune, then the music box answers itself an octave lower, slow and soft, like a lullaby. Gentle, no sparkle.", fn: (v) => {
        mbTune(v);
        [N.C5, N.G4, N.E4, N.G4, N.C5].forEach((f, i) => v.bell({ at: 1.95 + i * 0.26, f, vol: 0.1, parts: INST.musicBox, lp: 2200, wet: 0.35, len: i === 4 ? 1.6 : 0.9 }));
      } },
      { name: "Café waltz", desc: "A little accordion waltz from a French chocolate shop, oom-pa-pa, ending in a bell shower.", fn: (v) => {
        const b = 0.2, mel = [[N.G5, 0, 2], [N.E5, 2, 1], [N.F5, 3, 1], [N.G5, 4, 1], [N.A5, 5, 1], [N.G5, 6, 2], [N.C6, 8, 1], [N.B5, 9, 1], [N.D6, 10, 1], [N.C6, 11, 4]];
        mel.forEach(([f, s, l]) => accordion(v, s * b, f, l * b + 0.05, 0.06));
        for (let bar = 0; bar < 4; bar++) {
          const root = [N.C3, N.G2, N.G2, N.C3][bar], ch = bar === 1 || bar === 2 ? [N.B3, N.D4, N.F4] : [N.C4, N.E4, N.G4];
          v.tone({ at: bar * 3 * b, f: root, dur: 0.25, vol: 0.14, type: "triangle" });
          [1, 2].forEach((k) => ch.forEach((f) => v.tone({ at: (bar * 3 + k) * b, f, dur: 0.12, vol: 0.035, type: "sawtooth", lp: 1200 })));
        }
        v.bell({ at: 11 * b, f: N.C6, vol: 0.12, parts: INST.triangle, wet: 0.4, len: 1.2 });
        plinks(v, 2.3, 22, 1.2, 1800, 3600);
      } },
      { name: "Chocolate pour", desc: "A glockenspiel run tumbles down like a box tipping over, then chocolates bounce and land all around: plip, plop, bonk.", fn: (v) => {
        const run = [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6, N.A5, N.G5, N.E5, N.D5, N.C5];
        run.forEach((f, i) => v.bell({ at: i * 0.045, f, vol: 0.12, parts: INST.glock, wet: 0.25 }));
        for (let i = 0; i < 26; i++) { const t = 0.55 + Math.random() * 1.5; if (Math.random() < 0.35) thud(v, t, 110 + Math.random() * 90, 0.1); else v.bell({ at: t, f: 700 + Math.random() * 1400, vol: 0.06, parts: INST.marimba }); }
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 2.15 + i * 0.03, f, vol: 0.14, parts: INST.celesta, wet: 0.4, len: 2 }));
        v.tone({ at: 2.15, f: N.C3, dur: 1.2, vol: 0.12, type: "triangle" });
      } },
      { name: "Sleigh-bell surprise", desc: "Cozy and wintry: sleigh bells shake while a celesta plays a happy tune, then a triangle 'ting'.", fn: (v) => {
        for (let i = 0; i < 14; i++) sleigh(v, i * 0.14, i % 2 ? 0.035 : 0.05);
        const mel = [[N.E5, 0], [N.G5, 1], [N.C6, 2], [N.B5, 3], [N.A5, 4], [N.G5, 5], [N.A5, 6], [N.C6, 7], [N.E6, 8]];
        mel.forEach(([f, s], i) => v.bell({ at: s * 0.16, f, vol: 0.17, parts: INST.celesta, wet: 0.3, len: i === mel.length - 1 ? 2 : 0.8 }));
        [N.C4, N.G3, N.A3, N.C4].forEach((f, i) => v.tone({ at: i * 0.32, f, dur: 0.3, vol: 0.12, type: "triangle" }));
        v.bell({ at: 1.3, f: N.E6 * 1.5, vol: 0.08, parts: INST.triangle, wet: 0.45, len: 1.6 });
        plinks(v, 1.5, 12, 1.2, 2000, 3800, 0.04);
      } },
      { name: "Grand bonbon fanfare", desc: "The over-the-top one: a soft brass 'ta-ta-ta-taaa', a drum roll and a cymbal swell, then confetti-chocolate plinks.", fn: (v) => {
        for (let i = 0; i < 12; i++) v.noise({ at: i * 0.035, f: 300, q: 0.8, dur: 0.05, vol: 0.05 + i * 0.004 });
        [[N.G4, 0.45, 0.12], [N.G4, 0.6, 0.12], [N.G4, 0.75, 0.12], [N.C5, 0.9, 0.6], [N.E5, 1.5, 0.15], [N.D5, 1.65, 0.15], [N.E5, 1.8, 0.15], [N.G5, 1.95, 1.0]]
          .forEach(([f, at, d]) => { brass(v, at, f, d); brass(v, at, f * 1.26, d, 0.05); });
        thud(v, 0.9, 90, 0.22); thud(v, 1.95, 80, 0.22);
        v.noise({ at: 1.6, f: 6000, q: 0.6, dur: 1.2, vol: 0.05, attack: 0.35, wet: 0.4 });
        plinks(v, 2.1, 20, 1.2, 1600, 3600, 0.05);
      } },
    ] },
  ];
  window.SOUNDLAB = { SOUNDS, play };
})();
