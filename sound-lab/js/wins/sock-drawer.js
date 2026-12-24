/* Sock Drawer (sock-drawer): win screen. "Now" copies js/audio.js:PICKED.win ("Clothesline Cheer") and
 * the "clip" sound in play(), in the order js/game.js:win() plays them: the wooden run and chord, then
 * a peg click and a note for each pair as it hops onto the clothesline (eight pairs here, 230 ms apart,
 * starting 1.15 s in, as in the game). The game has no master low-pass.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---- the game's own sounds, as they are (G scales its raw volumes to the lab's) ----
  const G = 0.5;
  const NT = { E5: 659.26, G5: 783.99, B5: 987.77, C5: 523.25, C6: 1046.5, E6: 1318.51, A6: 1760 };
  // "Clothesline Cheer", at the game's level for it (0.6)
  const cheerWin = (v, t) => {
    const L = 0.6 * G;
    [NT.C5, NT.E5, NT.G5, NT.C6].forEach((f, i) => v.bell({ at: t + i * 0.08, f, vol: 0.15 * L, parts: INST.marimba, wet: 0.2 }));
    [NT.E5, NT.G5, NT.C6].forEach((f) => v.bell({ at: t + 0.4, f, vol: 0.11 * L, parts: INST.kalimba, wet: 0.3 }));
  };
  // the game's tick(): a short filtered noise click, like a wooden peg
  function pegTick(v, at, vol, freq) {
    const c = v.ctx, len = Math.floor(c.sampleRate * 0.03), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = "bandpass"; f.frequency.value = freq || 2400; f.Q.value = 2.5; g.gain.value = vol * G;
    s.connect(f).connect(g); v.out(g); s.start(v.t0 + at);
  }
  // the game's tone(): a quick rise and a fall
  const gTone = (v, f, start, dur, type, vol) => v.tone({ at: start, f, dur, vol: vol * G, type, attack: 0.01 });
  const clip = (v, at, step) => { pegTick(v, at, 0.8, 2000 + (step % 6) * 160); gTone(v, 587 * Math.pow(2, (step % 8) / 12), at + 0.01, 0.12, "triangle", 0.1); };

  // ---- new instruments ----
  const XYLO = [[1, 1, 0.35], [3, 0.3, 0.09], [6.2, 0.08, 0.03]];
  const xylo = (v, at, f, vol) => v.bell({ at, f, vol, parts: XYLO, wet: 0.25, lp: 5000 });
  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.25 });
  const kalimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.kalimba, len: 0.9, wet: 0.35 });
  const soft = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.softBell, len: 1.3, wet: 0.5 });
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.35 });
  // a wooden clothes peg snapping shut (the lab's peg)
  const peg = (v, at, vol) => { v.noise({ at, f: 3200, dur: 0.018, vol, q: 3, attack: 0.001 }); v.tone({ at, f: 1500, to: 1100, glide: 0.02, dur: 0.03, vol: vol * 0.5, attack: 0.001 }); };
  // a woodblock 'tok'
  const block = (v, at, f, vol) => { v.tone({ at, f, to: f * 0.96, glide: 0.04, dur: 0.07, vol, attack: 0.001, wet: 0.2 }); v.noise({ at, f: f * 2, dur: 0.015, vol: vol * 0.5, q: 3, attack: 0.001 }); };
  // a fluffy towel landing: a soft 'fwump'
  const fwump = (v, at, vol) => { v.noise({ at, filter: "lowpass", f: 900, to: 250, dur: 0.22, vol, attack: 0.02, wet: 0.2 }); v.tone({ at, f: 120, to: 70, glide: 0.15, dur: 0.2, vol: vol * 0.6, attack: 0.01 }); };
  // the washing machine drum spinning up: a whir that climbs, and a hum under it
  const spin = (v, at, dur, vol) => {
    v.noise({ at, f: 300, to: 1600, glide: dur, dur: dur + 0.1, vol, q: 1.4, attack: dur * 0.6, wet: 0.3 });
    v.tone({ at, f: 55, to: 140, glide: dur, dur: dur + 0.1, vol: vol * 1.2, type: "triangle", attack: dur * 0.5, lp: 600 });
    for (let i = 0, t = 0; t < dur; i++, t += Math.max(0.06, 0.16 * Math.pow(0.86, i))) v.noise({ at: at + t, filter: "lowpass", f: 500, dur: 0.05, vol: vol * 0.5 * (0.4 + t / dur), attack: 0.004 });   // the clothes thumping round
  };
  // the dryer's 'ding!': a little bell whose two strikes beat
  const ding = (v, at, f, vol) => {
    [[1, 1, 1.5], [2.0, 0.5, 0.9], [2.98, 0.25, 0.5], [4.2, 0.12, 0.25]].forEach(([r, a, d]) => {
      v.tone({ at, f: f * r, dur: d, vol: vol * a * 0.55, attack: 0.002, wet: 0.45 });
      v.tone({ at, f: f * r + 2.2, dur: d * 0.9, vol: vol * a * 0.45, attack: 0.002, wet: 0.45 });
    });
    v.noise({ at, f: 2800, dur: 0.015, vol: vol * 0.4, q: 1.5, attack: 0.001 });
  };
  // Tumble the raccoon chittering happily: a quick run of little chirps
  const chitter = (v, at, n, f, vol) => {
    for (let i = 0; i < n; i++) { const p = f * (1 + 0.06 * Math.sin(i * 1.7)); v.tone({ at: at + i * 0.045, f: p * 1.25, to: p * 0.9, glide: 0.03, dur: 0.04, vol: vol * (i === n - 1 ? 1.2 : 1), attack: 0.004, lp: 3200, wet: 0.15 }); }
  };
  // a slide whistle going up: 'wheee!'
  const slide = (v, at, from, to, dur, vol) => v.tone({ at, f: from, to, glide: dur * 0.9, dur, vol, attack: 0.04, vib: [5.5, from * 0.01], lp: 3000, wet: 0.25 });
  const clap = (v, at, vol) => { v.noise({ at, f: 1300, dur: 0.05, vol, q: 0.9, attack: 0.001, wet: 0.2 }); v.noise({ at: at + 0.008, f: 900, dur: 0.04, vol: vol * 0.6, q: 1.2, attack: 0.001 }); };

  window.SL_WINS.push({
    id: "sock-drawer", name: "Sock Drawer", emoji: "🧦",
    note: "Every sock smiles, a happy wooden run plays, then each pair hops up onto the clothesline with a peg click. The new ones are all laundry day: pegs and xylophone, the washing machine spinning to a 'ding!', and Tumble the raccoon cheering.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A wooden run up and a happy chord, then a peg click and a little note for each pair on the line", play: (v) => {
        cheerWin(v, 0);
        for (let k = 0; k < 8; k++) clip(v, 1.15 + k * 0.23, k);
      } },
      { id: "clothesline-parade", name: "Clothesline Parade", desc: "Pegs snap on in a quick rhythm with a xylophone climbing, woodblocks knock, and it all lands on a big, bouncy chord", play: (v) => {
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => { peg(v, i * 0.11, 0.07); xylo(v, i * 0.11 + 0.01, f, 0.06); });
        block(v, 0.95, 900, 0.06); block(v, 1.07, 1100, 0.06); block(v, 1.19, 1350, 0.07);
        [[1.35, N.G5], [1.45, N.C6], [1.55, N.E6]].forEach(([at, f]) => xylo(v, at, f, 0.06));
        fwump(v, 1.7, 0.07);
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => marimba(v, 1.7 + i * 0.02, f, 0.06));
        [N.E5, N.G5, N.C6, N.E6].forEach((f) => kalimba(v, 1.72, f, 0.04));
        soft(v, 1.72, N.C4, 0.045);
        glock(v, 1.8, N.G6, 0.03); glock(v, 1.88, N.C7, 0.03);
      } },
      { id: "spin-cycle", name: "Spin Cycle", desc: "The washing machine whirs up faster and faster, stops with a bright 'ding!', fresh laundry flumps out, and a marimba bounces into a chord", play: (v) => {
        spin(v, 0, 1.0, 0.05);
        ding(v, 1.08, N.E6, 0.07); ding(v, 1.08, N.C6, 0.05);
        fwump(v, 1.4, 0.07); fwump(v, 1.52, 0.06);
        [[1.6, N.C5], [1.7, N.E5], [1.8, N.G5], [1.9, N.E5], [2.0, N.G5], [2.1, N.C6]].forEach(([at, f]) => marimba(v, at, f, 0.07));
        [N.E5, N.G5, N.C6, N.E6].forEach((f, i) => soft(v, 2.1 + i * 0.03, f, 0.035));
        v.tone({ at: 2.1, f: N.C3, dur: 1.0, vol: 0.06, type: "triangle", attack: 0.008 });
        glock(v, 2.15, N.G6, 0.028);
      } },
      { id: "tumbles-hooray", name: "Tumble's Hooray", desc: "Tumble the raccoon chitters and claps, a slide whistle zooms up 'wheee!', and a xylophone fanfare finishes on a big chord", play: (v) => {
        chitter(v, 0, 7, 1150, 0.04);
        [0.38, 0.5, 0.62].forEach((at) => clap(v, at, 0.07));
        slide(v, 0.7, 420, 1250, 0.5, 0.035);
        [[1.25, N.C5], [1.33, N.E5], [1.41, N.G5], [1.49, N.C6], [1.65, N.G5], [1.73, N.C6]].forEach(([at, f]) => xylo(v, at, f, 0.065));
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => marimba(v, 1.9 + i * 0.02, f, 0.06));
        [N.C4, N.G4, N.E5, N.C6].forEach((f, i) => soft(v, 1.92 + i * 0.03, f, 0.035));
        chitter(v, 2.1, 5, 1300, 0.03);
        clap(v, 2.0, 0.06); clap(v, 2.12, 0.06);
      } },
    ],
  });
})();
