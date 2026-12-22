/* Snowfall Stars (snowfall-stars): win screen. "Now" copies js/sound.js:hop(), glow() and cheer() in the
 * order js/game.js:win() plays them: a rising glassy bell as each star hops (eight stars here, 75 ms
 * apart, as on an 8x8 window), the window glowing warm, then Snowball's two cheerful squeaks.
 * The game has no master low-pass; its key is C major (the glow chord) with the hops in G.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---- the game's own tone(), noise() and bell(), as they are (G scales its raw volumes to the lab's) ----
  const G = 0.3;
  const gTone = (v, o) => {
    const dur = o.dur || 0.12, f1 = o.f1 || o.f0;
    v.tone({ at: o.t || 0, f: o.f0, to: f1 !== o.f0 ? f1 : undefined, glide: dur * 0.8, dur, vol: (o.vol || 0.5) * G, type: o.type || "sine", attack: o.attack || 0.006 });
  };
  const gNoise = (v, o) => {
    const dur = o.dur || 0.1;
    v.noise({ at: o.t || 0, dur, filter: o.type || "bandpass", f: o.from || 2000, to: o.to || 800, glide: dur, q: o.q || 0.8, vol: (o.vol || 0.1) * G, attack: Math.min(0.012, dur * 0.3) });
  };
  const gBell = (v, f0, t, vol, dur) => {
    gTone(v, { f0, t, dur, vol, type: "sine", attack: 0.004 });
    gTone(v, { f0: f0 * 2.76, t, dur: dur * 0.45, vol: vol * 0.32, type: "sine", attack: 0.003 });
  };
  const SCALE = [783.99, 880, 987.77, 1046.5, 1174.7, 1318.5, 1568, 1760];
  const hop = (v, t, k) => gBell(v, SCALE[k % SCALE.length], t, 0.19, 0.45);
  const glow = (v, t) => {
    [261.63, 329.63, 392, 523.25].forEach((f, i) => gTone(v, { f0: f, dur: 2.4, vol: 0.1, type: "sine", attack: 0.5, t: t + i * 0.05 }));
    for (let i = 0; i < 9; i++) gNoise(v, { t: t + 0.1 + i * 0.11, dur: 0.07, from: 8500, to: 7000, vol: 0.1, q: 3 });
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => gBell(v, f, t + 0.35 + i * 0.16, 0.16, 0.9));
  };
  // Snowball's cheer (the lab's "Pom's Squeak"), at the game's level for it (1.95)
  const cheer = (v, t, k) => [0, 0.16].forEach((at, i) => v.tone({ at: t + at, f: 900 + i * 200, to: 1300 + i * 250, glide: 0.08, dur: 0.12, vol: 0.16 * 1.95 * G * (k || 1), attack: 0.008, vib: [20, 30], lp: 3000 }));

  // ---- new instruments ----
  // a real bell: each partial comes as a pair a hair apart, so it beats like a struck bell, plus a clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.55, lp: 4500 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.55, lp: 4500 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4500 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.3, q: 1.2, attack: 0.001 });
  }
  // sleigh bells: one shake is a handful of tiny round bells rattling together (a fixed pattern)
  const sleigh = (v, at, vol) => {
    for (let i = 0; i < 7; i++) {
      const t = at + ((i * 7919) % 1000) / 1000 * 0.045, f = 2200 + ((i * 433) % 900);
      [[1, 1, 0.16], [1.42, 0.5, 0.1], [2.03, 0.25, 0.06]].forEach(([r, a, d]) => v.tone({ at: t, f: f * r, dur: d, vol: vol * a * (0.6 + ((i * 29) % 40) / 100), attack: 0.001, wet: 0.35, lp: 5200 }));
    }
    v.noise({ at, f: 6500, dur: 0.08, vol: vol * 0.5, q: 1.2, attack: 0.003, wet: 0.2 });
  };
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, len: 1.2, wet: 0.45 });
  const mbox = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.musicBox, wet: 0.45 });
  const soft = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.softBell, len: 1.4, wet: 0.55 });
  // a warm swell: a chord of soft sines that rises slowly, like the window lighting up
  const swell = (v, at, notes, vol, dur) => notes.forEach((f, i) => { v.tone({ at: at + i * 0.04, f, dur, vol, attack: 0.45, wet: 0.5 }); v.tone({ at: at + i * 0.04, f: f * 1.003, dur, vol: vol * 0.6, type: "triangle", attack: 0.5, lp: 1800, wet: 0.5 }); });
  // the icy wind outside: a breathy swell of noise
  const wind = (v, at, dur, vol) => v.noise({ at, f: 500, to: 1400, glide: dur, dur, vol, q: 0.7, attack: dur * 0.5, wet: 0.6 });
  // the fire in the stove: soft low crackles and pops (a fixed pattern)
  const fire = (v, at, n, span, vol) => {
    for (let i = 0; i < n; i++) v.noise({ at: at + span * (((i * 7919) % 1000) / 1000), f: 900 + ((i * 431) % 1500), dur: 0.008 + ((i * 13) % 12) / 1000, vol: vol * (0.4 + ((i * 29) % 60) / 100), q: 0.9, attack: 0.001, wet: 0.15 });
    v.noise({ at, filter: "lowpass", f: 350, dur: span, vol: vol * 0.35, attack: span * 0.3, wet: 0.2 });   // the fire's soft roar
  };

  window.SL_WINS.push({
    id: "snowfall-stars", name: "Snowfall Stars", emoji: "❄️",
    note: "Each star hops with a glassy ding, the cabin window glows warm while snow falls, and Snowball the polar bear pops up to cheer. The new ones are winter all over: sleigh bells, a village bell peal in the snow, and a crackling fireside.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A rising glassy ding for each star, a warm swell with a sleigh-bell shimmer and a soft music-box run, then two happy squeaks", play: (v) => {
        for (let k = 0; k < 8; k++) hop(v, 0.08 + k * 0.075, k);
        glow(v, 0.83);
        cheer(v, 1.44);
      } },
      { id: "sleigh-bells", name: "Sleigh Bells", desc: "Sleigh bells shake in a happy rhythm, a celesta skips up, the window glows warm, and a big bell chord rings with one last jingle", play: (v) => {
        [0, 0.18, 0.36, 0.45, 0.54].forEach((at, i) => sleigh(v, at, 0.012 + i * 0.002));
        [[0.7, N.G5], [0.82, N.C6], [0.94, N.E6], [1.06, N.D6], [1.18, N.G6], [1.3, N.E6], [1.42, N.C7]].forEach(([at, f]) => celesta(v, at, f, 0.05));
        swell(v, 1.0, [N.C4, N.E4, N.G4, N.C5], 0.03, 2.2);
        [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => soft(v, 1.55 + i * 0.03, f, 0.038));
        sleigh(v, 1.55, 0.018); sleigh(v, 1.72, 0.014); sleigh(v, 1.89, 0.01);
        cheer(v, 2.1, 0.6);
      } },
      { id: "winter-peal", name: "Winter Bell Peal", desc: "Village bells ring down the scale through the snowy night, each one beating like a real bell, ending on a deep bell with ice crystals tinkling", play: (v) => {
        wind(v, 0, 2.6, 0.025);
        [[N.G5, 0], [N.E5, 0.24], [N.D5, 0.48], [N.C5, 0.72], [N.E5, 0.96], [N.G5, 1.2]].forEach(([f, at]) => rbell(v, at, f, 0.045, 0.8));
        rbell(v, 1.45, N.C3, 0.08, 1.3);
        rbell(v, 1.47, N.C5, 0.04, 1.1); rbell(v, 1.5, N.G5, 0.03, 1.0);
        [N.C7, N.G6, N.E7, N.C7, N.G6].forEach((f, i) => celesta(v, 1.6 + i * 0.11, f, 0.02));
        swell(v, 1.45, [N.C4, N.G4], 0.022, 2.0);
      } },
      { id: "fireside", name: "Fireside Glow", desc: "The stove crackles, a warm chord swells up, a music box plays a little winter tune, and Snowball cheers", play: (v) => {
        fire(v, 0, 30, 2.8, 0.03);
        swell(v, 0.1, [N.C4, N.E4, N.G4, N.C5], 0.03, 2.8);
        [[0.4, N.E6], [0.58, N.G6], [0.76, N.E6], [0.94, N.D6], [1.12, N.C6], [1.3, N.D6], [1.48, N.E6], [1.66, N.G6], [1.9, N.C7]].forEach(([at, f]) => mbox(v, at, f, 0.06));
        [N.C6, N.E6, N.G6].forEach((f, i) => soft(v, 1.9 + i * 0.03, f, 0.03));
        rbell(v, 1.9, N.C4, 0.04, 1.0);
        cheer(v, 2.35, 0.7);
      } },
    ],
  });
})();
