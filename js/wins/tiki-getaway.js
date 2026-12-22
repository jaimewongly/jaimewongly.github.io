/* Tiki Getaway (toy-box): win screen. "Now" copies js/sound.js:win as it is in the game today: a tiki drum
 * pattern, BOOM boom-boom BOOM, with a bright little bongo on top. The game's own comment says Jaime loves
 * this one exactly as it is, so every new option starts with that same drum pattern and builds on it.
 * The game is a bamboo tiki box with coconut and carved-wood blocks and a fierce little red tiki mask that
 * escapes through the gap. So the new options are island sounds: a conch shell call, a ukulele luau with a
 * slide guitar, and a steel drum tune. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tiki drum hit: a skin that drops in pitch, plus a soft thump of air (as it is)
  function drum(v, at, f, vol, dur) {
    v.tone({ at, f, to: f * 0.55, glide: dur * 0.7, dur, vol, type: "sine", attack: 0.002 });
    v.noise({ at, filter: "lowpass", f: 700, dur: 0.05, vol: vol * 0.45, attack: 0.001 });
  }
  // the game's win pattern, at offset `at`: BOOM boom-boom BOOM, with the bongo on top
  function pattern(v, at) {
    [[0, 150, 0.2], [0.3, 170, 0.13], [0.45, 170, 0.13], [0.6, 140, 0.22]].forEach(([t, f, vol]) => drum(v, at + t, f, vol, 0.32));
    [[0.15, 360], [0.52, 400], [0.9, 330]].forEach(([t, f]) => drum(v, at + t, f, 0.07, 0.12));
  }
  // a shaker: a quick hiss of seeds
  const shake = (v, at, vol) => v.noise({ at, filter: "highpass", f: 5000, dur: 0.05, vol, attack: 0.012 });
  // a log drum: a warm hollow wooden note
  const LOG = [[1, 1, 0.5], [2.02, 0.3, 0.15], [3.9, 0.1, 0.05]];
  const logDrum = (v, at, f, vol) => v.bell({ at, f, vol, parts: LOG, wet: 0.3, attack: 0.002 });
  // a conch shell blown: a breathy, hollow horn that scoops up into its note
  function conch(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, end = t + dur, g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(1300, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.18);
    g.gain.setValueAtTime(vol, Math.max(t + 0.18, end - 0.35)); g.gain.exponentialRampToValueAtTime(0.0001, end);
    [[0, "sawtooth", 0.6], [5, "triangle", 1]].forEach(([cents, type, amp]) => {
      const o = c.createOscillator(), og = c.createGain();
      o.type = type; o.detune.value = cents; og.gain.value = amp;
      o.frequency.setValueAtTime(f * 0.88, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 4.8; lg.gain.value = f * 0.008; l.connect(lg).connect(o.frequency); l.start(t); l.stop(end + 0.05);
      o.connect(og).connect(lp); o.start(t); o.stop(end + 0.05);
    });
    lp.connect(g); v.out(g, 0.5);
    v.noise({ at, f: f * 3, q: 1.5, dur, vol: vol * 0.25, attack: 0.15, wet: 0.4 });   // the breath in it
  }
  // a ukulele string: a bright pluck, and a strum of a chord (low to high, a hair apart)
  const uke = (v, at, f, vol) => { v.tone({ at, f, dur: 0.7, vol, type: "triangle", attack: 0.003, lp: 3000, wet: 0.3 }); v.tone({ at, f: f * 2, dur: 0.25, vol: vol * 0.35, attack: 0.003, wet: 0.3 }); v.noise({ at, f: 3000, q: 1.5, dur: 0.012, vol: vol * 0.25, attack: 0.001 }); };
  const strum = (v, at, notes, vol) => notes.forEach((f, i) => uke(v, at + i * 0.018, f, vol));
  // a slide guitar note: it slides up into the note and sings with a wide, slow vibrato
  const slide = (v, at, f, dur, vol, from) => { v.tone({ at, f: from || f * 0.94, to: f, glide: 0.12, dur, vol, type: "triangle", attack: 0.02, lp: 2400, vib: [5.5, f * 0.012], wet: 0.4 }); v.tone({ at, f: (from || f * 0.94) * 2, to: f * 2, glide: 0.12, dur: dur * 0.7, vol: vol * 0.25, attack: 0.02, vib: [5.5, f * 0.024], wet: 0.4 }); };
  // a steel drum note: bright, round harmonics with a little ping as it is struck
  const PAN = [[1, 1, 1.0], [2, 0.5, 0.55], [3, 0.22, 0.3], [4.02, 0.08, 0.15]];
  const pan = (v, at, f, vol) => { v.bell({ at, f, vol, parts: PAN, wet: 0.4, attack: 0.002 }); v.tone({ at, f: f * 1.03, to: f, glide: 0.03, dur: 0.08, vol: vol * 0.5, attack: 0.001 }); };

  window.SL_WINS.push({
    id: "tiki-getaway", name: "Tiki Getaway", emoji: "🗿",
    note: "The tiki mask slips out through the gap with a little drum roll, then the win card opens. Today's win is the tiki drum pattern you said you love exactly as it is, so each new option keeps it and builds on it: a conch shell call, a ukulele luau with a slide guitar, and a steel drum tune.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A tiki drum pattern, BOOM boom-boom BOOM, with a bright little bongo on top", play: (v) => pattern(v, 0) },

      { id: "conch-call", name: "Conch Call", desc: "The tiki drums, then a conch shell blown twice across the island, log drums rippling and one last big BOOM", play: (v) => {
        pattern(v, 0);
        for (let i = 0; i < 8; i++) shake(v, 0.15 * i, i % 2 ? 0.015 : 0.03);
        // the conch: a short call, then a long one a fifth higher
        conch(v, 0.95, N.C4, 0.45, 0.05);
        conch(v, 1.45, N.G4, 1.4, 0.06);
        drum(v, 1.45, 130, 0.22, 0.45);
        // log drums ripple under the long call
        ["C4", "D4", "E4", "G4", "A4", "C5", "A4", "G4", "C5"].forEach((n, i) => logDrum(v, 1.6 + i * 0.09, N[n], 0.07));
        // the big finish
        drum(v, 2.5, 120, 0.25, 0.6); drum(v, 2.5, 330, 0.07, 0.12);
        logDrum(v, 2.5, N.C4, 0.08); logDrum(v, 2.5, N.G4, 0.06); logDrum(v, 2.53, N.C5, 0.06);
      } },

      { id: "ukulele-luau", name: "Ukulele Luau", desc: "The tiki drums, then a strummy ukulele and a singing slide guitar over shakers, ending on a big strum", play: (v) => {
        pattern(v, 0);
        const C = [N.G4, N.C4, N.E4, N.C5], F = [N.A4, N.C4, N.F4, N.A4], G7 = [N.G4, N.D4, N.F4, N.B4];
        const s = 0.95, B = 0.2;   // the luau starts at s; one beat is B seconds
        [[C, 0], [C, 1], [F, 2], [F, 2.5], [G7, 3], [G7, 3.5]].forEach(([ch, b]) => strum(v, s + b * B, ch, 0.04));
        for (let i = 0; i < 16; i++) shake(v, s + i * B / 2, i % 2 ? 0.014 : 0.026);
        [[0, 150], [1, 170], [2, 150], [3, 170]].forEach(([b, f]) => drum(v, s + b * B, f, 0.1, 0.25));
        // the slide guitar sings a little island tune
        slide(v, s, N.E5, 0.35, 0.05, N.C5);
        slide(v, s + 2 * B, N.F5, 0.3, 0.045);
        slide(v, s + 3 * B, N.G5, 0.3, 0.045);
        // the big finish: a full strum, a long slide up to the top, and a BOOM
        const top = s + 4 * B;
        strum(v, top, C, 0.05); strum(v, top + 0.03, [N.C5, N.E5, N.G5], 0.035);
        slide(v, top, N.C6, 1.3, 0.05, N.G5);
        drum(v, top, 120, 0.22, 0.55);
        v.bell({ at: top + 0.2, f: N.E6, vol: 0.03, parts: INST.glock, wet: 0.5 });
      } },

      { id: "steel-drums", name: "Steel Drum Island", desc: "The tiki drums, then a bright steel drum tune bouncing over shakers, ending on a rolled steel drum chord", play: (v) => {
        pattern(v, 0);
        const s = 0.95, B = 0.14;   // one eighth note is B seconds
        [["G5", 0], ["E5", 1], ["G5", 2], ["C6", 3], ["A5", 5], ["G5", 6], ["E5", 7], ["F5", 8], ["A5", 9], ["G5", 10], ["E5", 11], ["D5", 12], ["E5", 13]]
          .forEach(([n, b]) => pan(v, s + b * B, N[n], 0.055));
        // the low pans underneath, and the shakers
        [["C4", 0], ["G3", 3], ["F3", 6], ["G3", 9], ["C4", 12]].forEach(([n, b]) => pan(v, s + b * B, N[n], 0.05));
        for (let i = 0; i < 14; i++) shake(v, s + i * B, i % 2 ? 0.014 : 0.026);
        [0, 3, 6, 9, 12].forEach((b, i) => drum(v, s + b * B, i % 2 ? 170 : 150, 0.12, 0.28));
        // the rolled chord: each note tremolos, as steel drums hold a long note
        const top = s + 14 * B;
        ["C5", "E5", "G5", "C6"].forEach((n, k) => { for (let i = 0; i < 8; i++) pan(v, top + k * 0.025 + i * 0.07, N[n], 0.035 * (1 - i / 10)); });
        pan(v, top, N.C4, 0.06);
        drum(v, top, 120, 0.22, 0.55); drum(v, top + 0.15, 360, 0.06, 0.12);
      } },
    ],
  });
})();
