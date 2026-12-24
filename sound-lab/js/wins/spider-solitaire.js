/* Spider Solitaire (spider-solitaire): win screen. "Now" copies js/sound.js:SND.win() as it is; it's
 * written for the game's own copy of the Sound Lab voice, so it ports directly.
 * You win when all eight King-to-Ace runs fly home and the animal Kings bounce. The game's sounds are
 * papery card taps, a wooden marimba tock and a kalimba in C, with Lacey the spider giving hints.
 * The new ones are the classic bouncing-card waterfall, a royal procession for the Kings, and
 * Lacey's web sparkling with dew.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // a card flicked or landing: the game's papery tap
  const flick = (v, at, vol, hi) => v.noise({ at, f: hi || 4200, to: 2200, glide: 0.04, q: 1, dur: 0.04, vol, attack: 0.002 });
  const riffle = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) flick(v, at + span * Math.pow(i / n, 0.8), vol * (0.7 + ((i * 29) % 30) / 100), 4600 - (i % 5) * 200); };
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
  // a brass note: three saws a hair apart through a soft low-pass; a second layer swells in so it holds
  const brass = (v, at, f, dur, vol) => {
    for (const d of [1, 1.004, 0.997]) {
      v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.04, lp: 1900, vib: [5, f * 0.003], wet: 0.3 });
      v.tone({ at, f: f * d, dur, vol: vol * 0.6, type: "sawtooth", attack: dur * 0.35, lp: 1600, wet: 0.35 });
    }
  };
  // a choir singing "aah": three throats a few cents apart, through the mouth's resonances
  function choir(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), mouth = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.15);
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
  // a strand of web plucked: a soft harp-like string that settles a hair flat
  const strand = (v, at, f, vol) => {
    [[1, 1, 0.9], [2, 0.3, 0.4], [3, 0.1, 0.2]].forEach(([r, a, d]) => v.tone({ at, f: f * r * 1.008, to: f * r, glide: 0.08, dur: d, vol: vol * a, attack: 0.003, wet: 0.45 }));
  };
  // a dewdrop: a tiny round "plink"
  const dew = (v, at, f, vol) => v.tone({ at, f, to: f * 1.5, glide: 0.03, dur: 0.09, vol, attack: 0.003, wet: 0.5 });

  window.SL_WINS.push({
    id: "spider-solitaire", name: "Spider Solitaire", emoji: "🕷️",
    note: "Plays when the eighth run flies home and the Kings bounce. Today it's a kalimba tune with a sparkle; the new ones are the classic waterfall of bouncing cards, a royal procession for the Kings, and Lacey's web glittering with dew.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A warm kalimba tune with a celesta sparkle on top", play: (v) => {
        [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.09, parts: INST.kalimba, wet: 0.3 }));
        [N.C7, N.G6, N.E6].forEach((f, i) => v.bell({ at: 0.95 + i * 0.08, f, vol: 0.035, parts: INST.celesta, wet: 0.4 }));
      } },
      { id: "card-cascade", name: "Card Cascade", desc: "The deck riffles, cards bounce down the screen in three waves of bells, a bridge shuffle, then a big kalimba chord", play: (v) => {
        riffle(v, 0, 22, 0.42, 0.06);
        [[N.C7, N.G6, N.E6, N.C6], [N.D7, N.B6, N.G6, N.D6], [N.E7, N.C7, N.G6, N.E6]].forEach((wave, w) => wave.forEach((f, i) => {
          const at = 0.5 + w * 0.36 + i * 0.075;
          flick(v, at, 0.05);
          v.bell({ at, f, vol: 0.045, parts: INST.glock, wet: 0.35 });
          v.bell({ at: at + 0.01, f: f / 4, vol: 0.05, parts: INST.marimba, len: 0.5, wet: 0.2 });
        }));
        riffle(v, 1.62, 14, 0.22, 0.05);
        [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: 1.9 + i * 0.025, f, vol: 0.08, parts: INST.kalimba, wet: 0.35 }));
        rbell(v, 1.9, N.C5, 0.035, 0.9);
        [N.C7, N.G6, N.E6, N.C6].forEach((f, i) => v.bell({ at: 2.1 + i * 0.07, f, vol: 0.03, parts: INST.celesta, wet: 0.45 }));
      } },
      { id: "kings-procession", name: "Kings' Procession", desc: "A timpani roll, then brass and a choir play a grand four-chord march for the Kings, with bells on top", play: (v) => {
        for (let x = 0, i = 0; x < 0.55; x += 0.05, i++) timp(v, x, N.G2, 0.03 + 0.07 * (x / 0.55));
        const chords = [[0.6, N.C3, [N.C4, N.E4, N.G4], N.G5, 0.45], [1.05, N.F2, [N.C4, N.F4, N.A4], N.A5, 0.42], [1.47, N.G2, [N.B3, N.D4, N.G4], N.B5, 0.4], [1.87, N.C3, [N.C4, N.E4, N.G4, N.C5], N.C6, 1.6]];
        chords.forEach(([at, bass, notes, top, dur]) => {
          timp(v, at, bass, 0.12);
          notes.forEach((f) => brass(v, at, f, dur, 0.013));
          brass(v, at, top / 2, dur, 0.016);
          rbell(v, at, top, 0.03, dur > 1 ? 1 : 0.6);
        });
        [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => choir(v, 1.87 + i * 0.03, f, 1.9, 0.09));
        v.noise({ at: 1.87, filter: "highpass", f: 5200, dur: 1.6, vol: 0.05, attack: 0.002, wet: 0.5 });
      } },
      { id: "dewdrop-web", name: "Dewdrop Web", desc: "Lacey's web is plucked string by string, dewdrops plink, then a glassy shimmer and a warm chord bloom", play: (v) => {
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6].forEach((f, i) => {
          strand(v, i * 0.09, f, 0.06);
          dew(v, i * 0.09 + 0.04, f * 2, 0.025);
        });
        [N.C5, N.E5, N.G5, N.B5].forEach((f) => v.tone({ at: 0.85, f, dur: 2.3, vol: 0.03, attack: 0.35, vib: [3.5, f * 0.003], wet: 0.7 }));
        [N.C4, N.G4, N.E5].forEach((f, i) => v.bell({ at: 0.9 + i * 0.03, f, vol: 0.08, parts: INST.kalimba, wet: 0.4 }));
        rbell(v, 0.9, N.C5, 0.03, 1);
        [N.C7, N.B6, N.G6, N.E6, N.D6, N.C6].forEach((f, i) => v.bell({ at: 1.1 + i * 0.08, f, vol: 0.03, parts: INST.celesta, wet: 0.5 }));
        [[N.G7, 1.3], [N.E7, 1.55], [N.C8, 1.85]].forEach(([f, at]) => dew(v, at, f / 2, 0.02));
      } },
    ],
  });
})();
