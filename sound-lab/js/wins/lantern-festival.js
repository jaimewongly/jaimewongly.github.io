/* Lantern Festival (lantern-festival): win screen. "Now" copies js/sound.js:wave(), twinkle(), whoosh()
 * and firework() in the order js/game.js:win() plays them (a wave of light, a twinkle per lantern, the
 * sky lanterns lifting off, then fireworks), squeezed into about three and a half seconds.
 * The game puts a 5000 Hz low-pass over everything; it's copied onto the notes here (LP).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 5000;

  // ---- the game's own tone() and noise(), as they are (G scales its raw volumes to the lab's) ----
  const G = 0.3;
  const gTone = (v, o) => {
    const dur = o.dur || 0.12, f1 = o.f1 || o.f0;
    v.tone({ at: o.t || 0, f: o.f0, to: f1 !== o.f0 ? f1 : undefined, glide: dur * 0.8, dur, vol: (o.vol || 0.5) * G, type: o.type || "sine", attack: o.attack || 0.008, lp: LP });
  };
  const gNoise = (v, o) => {
    const dur = o.dur || 0.15;
    v.noise({ at: o.t || 0, dur, filter: o.type || "lowpass", f: o.from || 600, to: o.to || 300, glide: dur, q: o.q || 0.8, vol: (o.vol || 0.1) * G, attack: Math.min(0.02, dur * 0.3) });
  };
  const GPENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];
  const wave = (v, t) => {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => gTone(v, { f0: f, dur: 0.6, vol: 0.075, type: "triangle", t: t + i * 0.11 }));
    gNoise(v, { t, dur: 0.9, from: 700, to: 3000, vol: 0.03, q: 0.7, type: "bandpass" });
  };
  const twinkle = (v, t, f) => {
    gTone(v, { t, f0: f, dur: 0.3, vol: 0.045, type: "triangle", attack: 0.003 });
    gTone(v, { t, f0: f * 2, dur: 0.12, vol: 0.012, attack: 0.003 });
  };
  const whoosh = (v, t) => gNoise(v, { t, dur: 1.4, from: 260, to: 1100, vol: 0.028, q: 0.6, type: "bandpass" });
  // "Sparkle Burst" from the lab, at the game's level for it (4.07)
  const firework = (v, t) => {
    const L = 4.07 * G;
    v.noise({ at: t, f: 1400, to: 600, dur: 0.1, vol: 0.1 * L, q: 0.8, attack: 0.004 });
    for (let k = 0; k < 12; k++) v.noise({ at: t + 0.1 + Math.random() * 0.6, f: 3000 + Math.random() * 1500, dur: 0.02, vol: 0.04 * L, q: 1.5, attack: 0.002 });
  };

  // ---- new instruments ----
  // a real bell: each partial comes as a pair a hair apart, so it beats like a struck bell, plus a clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  const rchord = (v, at, notes, vol, len) => notes.forEach((f, i) => rbell(v, at + i * 0.04, f, vol, len || 0.9));
  // a gong that blooms: the high partials swell in after the strike and the note sags as it rings
  const GONG = [[1, 1, 4], [1.47, 0.55, 3], [2.09, 0.4, 2.2], [2.56, 0.28, 1.6], [3.12, 0.18, 1.2], [3.9, 0.1, 0.8]];
  const BLOOM = [2.31, 2.72, 3.17, 3.56, 4.03, 4.61, 5.28, 6.07, 7.04, 8.19];
  function bigGong(v, at, f, vol) {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.97, glide: d * 0.8, dur: d * 1.4, vol: vol * a, attack: 0.02, wet: 0.65, lp: LP }));
    BLOOM.forEach((r, i) => v.tone({ at: at + 0.05, f: f * r, to: f * r * 0.985, glide: 2, dur: 2.6 - i * 0.12, vol: vol * (0.16 - i * 0.01), attack: 0.25 + i * 0.07, wet: 0.7, lp: LP }));
    v.noise({ at: at + 0.05, f: 2600, to: 1400, glide: 2.2, dur: 2.6, vol: vol * 0.35, q: 0.6, attack: 0.55, wet: 0.7 });
    v.noise({ at, filter: "lowpass", f: 260, dur: 0.14, vol: vol * 0.9, attack: 0.002 });
    v.tone({ at, f: 62, to: 48, glide: 0.4, dur: 0.6, vol: vol * 0.6, attack: 0.004 });
  }
  const taiko = (v, at, vol) => { v.tone({ at, f: 115, to: 58, glide: 0.16, dur: 0.38, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 420, dur: 0.07, vol: vol * 0.7, attack: 0.001 }); };
  // the lantern's wind chime (the game's "Festival Chime")
  const chime = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.04, parts: INST.chime, len: 0.8, attack: 0.006, wet: 0.45, lp: LP });
  // a rocket: a soft rising whistle and a hiss of sparks behind it
  const whistle = (v, at, f, rise, vol) => {
    v.tone({ at, f, to: f * 2.3, glide: rise, dur: rise + 0.06, vol, attack: 0.06, vib: [10, f * 0.02], lp: LP, wet: 0.3 });
    v.noise({ at, f: 1500, to: 3800, glide: rise, dur: rise, vol: vol * 0.5, q: 1.4, attack: 0.12, wet: 0.2 });
  };
  // the burst: a deep, round boom that rolls off into the night
  const boom = (v, at, vol) => {
    v.tone({ at, f: 92, to: 40, glide: 0.5, dur: 0.85, vol, attack: 0.004, wet: 0.3 });
    v.noise({ at, filter: "lowpass", f: 800, to: 160, glide: 0.7, dur: 1.0, vol: vol * 0.8, attack: 0.003, wet: 0.7 });
  };
  // the glitter falling: tiny soft crackles (a fixed pattern, so every play is the same)
  const glitter = (v, at, n, span, vol) => {
    for (let i = 0; i < n; i++) {
      const t = at + span * Math.pow(((i * 7919) % 1000) / 1000, 1.4);
      v.noise({ at: t, f: 2600 + ((i * 577) % 2600), dur: 0.012 + ((i * 13) % 10) / 1000, vol: vol * (0.5 + ((i * 29) % 50) / 100), q: 1.8, attack: 0.001, wet: 0.5 });
    }
  };

  window.SL_WINS.push({
    id: "lantern-festival", name: "Lantern Festival", emoji: "🏮",
    note: "A wave of light spreads from the last lantern, the lanterns cheer, sky lanterns float up and fireworks pop. The new ones make it a real night festival: a blooming gong, temple drums, real ringing bells, and fireworks that whistle up and boom.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A rising shimmer as the light spreads, a twinkle for each lantern, an airy whoosh, then three far-off firework pops", play: (v) => {
        wave(v, 0);
        [0.33, 0.4, 0.52, 0.6, 0.71, 0.8, 0.93, 1.05, 1.2].forEach((t, i) => twinkle(v, t, GPENTA[(i * 3) % GPENTA.length]));
        whoosh(v, 1.6);
        [2.1, 2.53, 2.96].forEach((t) => firework(v, t));
      } },
      { id: "lantern-gong", name: "Lantern Gong", desc: "A great gong blooms, wind chimes swirl up as the lanterns rise, a rocket whistles and booms, and a real bell rings out", play: (v) => {
        bigGong(v, 0, N.C3, 0.1);
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6].forEach((f, i) => chime(v, 0.35 + i * 0.075, f, 0.035));
        v.noise({ at: 0.3, f: 300, to: 1200, glide: 1.2, dur: 1.4, vol: 0.03, q: 0.6, attack: 0.5, wet: 0.5 });   // the sky lanterns' breath
        whistle(v, 0.95, 720, 0.55, 0.022);
        boom(v, 1.5, 0.1);
        glitter(v, 1.55, 26, 1.1, 0.03);
        rbell(v, 1.55, N.C4, 0.07);
        rchord(v, 1.62, [N.E5, N.G5, N.C6], 0.035);
      } },
      { id: "fireworks-finale", name: "Fireworks Finale", desc: "Three rockets whistle up and burst, each ringing a bell, then a grand burst with a full bell chord and glitter raining down", play: (v) => {
        [[0, 640, N.G5], [0.42, 760, N.C6], [0.84, 860, N.E6]].forEach(([at, f, bf]) => {
          whistle(v, at, f, 0.38, 0.02);
          boom(v, at + 0.4, 0.07);
          rbell(v, at + 0.42, bf, 0.04, 0.7);
          glitter(v, at + 0.45, 10, 0.5, 0.022);
        });
        whistle(v, 1.3, 560, 0.5, 0.024);
        boom(v, 1.82, 0.12);
        rbell(v, 1.84, N.C4, 0.07, 1.1);
        rchord(v, 1.86, [N.C5, N.E5, N.G5, N.C6], 0.038);
        glitter(v, 1.9, 40, 1.5, 0.03);
      } },
      { id: "festival-drums", name: "Festival Drums", desc: "Temple drums beat 'dum, dum, da-da-DUM', lantern chimes swirl down and up, and a great temple bell rings under a bright chord", play: (v) => {
        [[0, 0.16], [0.28, 0.17], [0.5, 0.12], [0.6, 0.14], [0.74, 0.22]].forEach(([at, vol]) => taiko(v, at, vol));
        [N.E6, N.D6, N.C6, N.A5, N.G5].forEach((f, i) => chime(v, 0.9 + i * 0.06, f, 0.032));
        [N.A5, N.C6, N.D6, N.E6, N.G6, N.A6].forEach((f, i) => chime(v, 1.2 + i * 0.06, f, 0.032));
        rbell(v, 1.6, N.C3, 0.085, 1.3);
        rchord(v, 1.62, [N.G4, N.C5, N.E5, N.G5], 0.035, 1.1);
        glitter(v, 1.7, 18, 1.0, 0.018);
      } },
    ],
  });
})();
