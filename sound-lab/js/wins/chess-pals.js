/* Chess Pals (chess-pals): win screen. "Now" copies js/sound.js:win() as it is in the game today
 * (its bell(): a sine plus a soft 2.76x overtone, no room). G scales its raw volumes to the lab's.
 * The game is in C major with soft wooden "toks" and little bells; the new wins stay in C and are
 * royal, because you beat a pal and Leo the lion plays like a king.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---- the game's own bell, as it is ----
  const G = 0.4;
  const gBell = (v, f, t, vol, dur) => {
    v.tone({ at: t, f, dur, vol: vol * G, attack: 0.005 });
    v.tone({ at: t, f: f * 2.76, dur: dur * 0.35, vol: vol * 0.25 * G, attack: 0.005 });
  };
  const notes = (k) => N.C5 * Math.pow(2, k / 12);
  // the game's wooden "tok": a short knock plus a hollow little body
  const tok = (v, at, pitch, vol) => {
    v.noise({ at, f: 2600 * pitch, to: 1200 * pitch, glide: 0.05, q: 3, dur: 0.05, vol: 0.2 * vol, attack: 0.002 });
    v.tone({ at, f: 520 * pitch, to: 380 * pitch, glide: 0.063, dur: 0.09, vol: 0.22 * vol, type: "triangle", attack: 0.002, wet: 0.2 });
  };

  // ---- new instruments ----
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4200 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4200 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4200 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // a timpani: a round drum note whose head settles a touch flat, with a soft mallet thump
  const timp = (v, at, f, vol) => {
    [[1, 1, 1.3], [1.5, 0.35, 0.9], [1.98, 0.2, 0.6], [2.44, 0.08, 0.35]].forEach(([r, a, d]) =>
      v.tone({ at, f: f * r * 1.025, to: f * r, glide: 0.1, dur: d, vol: vol * a, attack: 0.003, wet: 0.35 }));
    v.noise({ at, filter: "lowpass", f: 450, dur: 0.08, vol: vol * 0.7, attack: 0.001 });
  };
  const timpRoll = (v, at, len, f, vol) => { for (let x = 0, i = 0; x < len; x += 0.05, i++) timp(v, at + x, f, vol * (0.25 + 0.75 * x / len) * (i % 2 ? 0.85 : 1)); };
  // a brass note: three saws a hair apart through a soft low-pass; a second layer swells in so it holds
  const brass = (v, at, f, dur, vol) => {
    for (const d of [1, 1.004, 0.997]) {
      v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2100, vib: [5.5, f * 0.004], wet: 0.25 });
      if (dur > 0.3) v.tone({ at, f: f * d, dur, vol: vol * 0.6, type: "sawtooth", attack: dur * 0.35, lp: 1700, wet: 0.3 });
    }
  };
  // a soft cymbal crash (high, airy, never hard)
  const crash = (v, at, vol, len) => {
    v.noise({ at, filter: "highpass", f: 5200, dur: len || 1.5, vol, attack: 0.002, wet: 0.5 });
    v.noise({ at, f: 3000, q: 0.6, dur: (len || 1.5) * 0.45, vol: vol * 0.5, attack: 0.002, wet: 0.4 });
  };
  // a choir singing "aah": three throats a few cents apart, through the mouth's resonances
  function choir(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), mouth = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.14);
    g.gain.setValueAtTime(vol, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    [[730, 6, 1], [1090, 8, 0.55], [2440, 10, 0.15]].forEach(([fc, q, a]) => {
      const bp = c.createBiquadFilter(), ag = c.createGain();
      bp.type = "bandpass"; bp.frequency.value = fc; bp.Q.value = q; ag.gain.value = a;
      mouth.connect(bp).connect(ag).connect(g);
    });
    const body = c.createBiquadFilter(), bg = c.createGain();
    body.type = "lowpass"; body.frequency.value = 700; bg.gain.value = 0.3;
    mouth.connect(body).connect(bg).connect(g);
    [-8, 0, 7].forEach((cents, i) => {
      const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain();
      o.type = "sawtooth"; o.frequency.value = f; o.detune.value = cents;
      l.frequency.value = 4.6 + i * 0.5; lg.gain.value = f * 0.006;
      l.connect(lg).connect(o.frequency); o.connect(mouth);
      o.start(t); o.stop(t + dur + 0.05); l.start(t); l.stop(t + dur + 0.05);
    });
    v.out(g, 0.6);
  }
  // Leo's roar: a friendly growl that swells up and rolls away
  const roar = (v, at, vol) => {
    [[1, 1], [1.006, 0.7], [0.5, 0.55]].forEach(([m, a]) => {
      v.tone({ at, f: 85 * m, to: 150 * m, glide: 0.3, dur: 0.34, vol: vol * a * 0.6, type: "sawtooth", lp: 850, attack: 0.1, vib: [24, 12 * m] });
      v.tone({ at: at + 0.28, f: 150 * m, to: 72 * m, glide: 0.8, dur: 0.95, vol: vol * a, type: "sawtooth", lp: 780, attack: 0.03, vib: [21, 14 * m] });
    });
    v.noise({ at, f: 500, to: 900, glide: 0.3, q: 0.7, dur: 0.36, vol: vol * 0.45, attack: 0.1 });
    v.noise({ at: at + 0.28, f: 900, to: 380, glide: 0.8, q: 0.7, dur: 0.95, vol: vol * 0.55, attack: 0.03, wet: 0.3 });
  };

  window.SL_WINS.push({
    id: "chess-pals", name: "Chess Pals", emoji: "♟️",
    note: "Plays when you beat a pal, as the party pops on the end card. Today it's a little bell run; the new ones are royal, because Leo the lion plays like a king: trumpets, a happy roar, and a bell tower.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Six little bells run up the C chord", play: (v) => {
        [0, 4, 7, 12, 16].forEach((k, i) => gBell(v, notes(k), i * 0.1, 0.2, 0.55));
        gBell(v, notes(24), 0.55, 0.2, 1.0);
      } },
      { id: "royal-fanfare", name: "Royal Fanfare", desc: "Two timpani beats, herald trumpets 'ta-ta-ta-taaa', then the whole band on a big chord with a cymbal and bells", play: (v) => {
        timp(v, 0, N.C3, 0.13); timp(v, 0.17, N.G2, 0.12);
        [[N.G4, 0.36, 0.1], [N.G4, 0.48, 0.1], [N.G4, 0.6, 0.1], [N.C5, 0.72, 0.45], [N.E5, 1.1, 0.12], [N.D5, 1.24, 0.12]].forEach(([f, at, d]) => {
          brass(v, at, f, d, 0.026); brass(v, at, f * 0.7937, d, 0.018);   // in thirds, the lower part a third under
        });
        timpRoll(v, 1.0, 0.38, N.G2, 0.06);
        timp(v, 1.4, N.C3, 0.15);
        [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => brass(v, 1.4, f, 1.5, i === 4 ? 0.016 : 0.014));
        crash(v, 1.4, 0.06, 1.8);
        rbell(v, 1.42, N.C6, 0.035, 0.8);
        [N.G6, N.C7, N.E7].forEach((f, i) => v.bell({ at: 1.55 + i * 0.08, f, vol: 0.03, parts: INST.glock, wet: 0.4 }));
      } },
      { id: "leos-crowning", name: "Leo's Crowning", desc: "Leo gives a happy roar, then a timpani, a choir singing 'aah' and bells ringing out", play: (v) => {
        roar(v, 0, 0.07);
        timp(v, 0.95, N.C3, 0.15); crash(v, 0.95, 0.045, 1.6);
        [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => choir(v, 0.95 + i * 0.03, f, 2.1, 0.12));
        [[N.C5, 1.05], [N.E5, 1.2], [N.G5, 1.35], [N.C6, 1.5]].forEach(([f, at]) => rbell(v, at, f, 0.04, 0.8));
        rbell(v, 1.75, N.C4, 0.06, 1.1);
      } },
      { id: "bell-tower", name: "Checkmate Bell Tower", desc: "The pieces tumble with wooden toks, then eight tower bells ring down and a great bell finishes", play: (v) => {
        [0, 0.07, 0.13, 0.18, 0.23, 0.27, 0.31, 0.345, 0.38, 0.41].forEach((at, i) => tok(v, at, [1.2, 0.9, 1.1, 0.8, 1.3, 1, 0.85, 1.15, 0.95, 1.05][i], 1 - i * 0.06));
        [N.C6, N.B5, N.A5, N.G5, N.F5, N.E5, N.D5, N.C5].forEach((f, i) => rbell(v, 0.55 + i * 0.14, f, 0.036, 0.6));
        rbell(v, 1.7, N.C4, 0.075, 1.2);
        [N.E5, N.G5, N.C6].forEach((f, i) => rbell(v, 1.72 + i * 0.04, f, 0.03, 0.9));
      } },
    ],
  });
})();
