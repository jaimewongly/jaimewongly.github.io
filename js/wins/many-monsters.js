/* Many Monsters (galaxies): win screen. "Now" copies js/sound.js:win ("Music-Box Sky") as it is in the game today.
 * The game is one-eyed blob monsters on sandy dirt with monster footprint trails. On a win every monster
 * fills in, smiles with its little teeth and gets its own texture (stripes, scales, fur, horns, wings).
 * So the new options are the monsters themselves celebrating, in C major like the game's glockenspiel:
 * a chorus of monster voices, a happy stomp and roar, and a bouncy pile of boings. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // ---------- a monster voice ----------
  // A sawtooth "throat" through three formant filters that glide between vowels, so it says things like
  // "wa-hoo!". s: { at, dur, f: [[time, Hz], ...], vw: [[time, vowel], ...], vol, size (a bigger monster
  // has a bigger mouth: lower formants), growl (a rough rumble in the throat), wet }
  const VOW = { a: [800, 1200, 2600], o: [520, 900, 2500], u: [380, 750, 2400], e: [550, 1750, 2600], i: [320, 2100, 2900], w: [300, 650, 2300] };
  function voice(v, s) {
    const c = v.ctx, t0 = v.t0 + s.at, end = t0 + s.dur, sz = s.size || 1;
    const pre = c.createBiquadFilter(), sum = c.createGain(), g = c.createGain();
    pre.type = "lowpass"; pre.frequency.value = 3200; pre.Q.value = 0.5;
    [[1, 5], [0.55, 7], [0.22, 9]].forEach(([amp, q], k) => {
      const bp = c.createBiquadFilter(), bg = c.createGain();
      bp.type = "bandpass"; bp.Q.value = q; bg.gain.value = amp;
      s.vw.forEach(([at, w], j) => { const hz = VOW[w][k] * sz; if (j === 0) bp.frequency.setValueAtTime(hz, t0); else bp.frequency.linearRampToValueAtTime(hz, t0 + at); });
      pre.connect(bp).connect(bg).connect(sum);
    });
    sum.connect(g);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(s.vol, t0 + 0.04);
    g.gain.setValueAtTime(s.vol, t0 + s.dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    const f0 = s.f[0][1];
    [0, 8].forEach((cents) => {
      const o = c.createOscillator();
      o.type = "sawtooth"; o.detune.value = cents;
      o.frequency.setValueAtTime(f0 * 0.9, t0);                      // a little scoop up into the note
      o.frequency.exponentialRampToValueAtTime(f0, t0 + 0.05);
      s.f.forEach(([at, hz], j) => { if (j) o.frequency.exponentialRampToValueAtTime(hz, t0 + at); });
      const l = c.createOscillator(), lg = c.createGain();           // a happy wobble
      l.frequency.value = 5.5 + cents * 0.05; lg.gain.value = f0 * 0.015;
      l.connect(lg).connect(o.frequency); l.start(t0); l.stop(end + 0.05);
      if (s.growl) { const r = c.createOscillator(), rg = c.createGain(); r.type = "square"; r.frequency.value = 31; rg.gain.value = f0 * s.growl; r.connect(rg).connect(o.frequency); r.start(t0); r.stop(end + 0.05); }
      o.connect(pre); o.start(t0); o.stop(end + 0.05);
    });
    v.out(g, s.wet == null ? 0.25 : s.wet);
  }
  // "wa-HOO!": a short "wa", then a long "hoo" that lifts and falls. p = pitch, sz = mouth size
  const wahoo = (v, at, p, sz, vol) => {
    voice(v, { at, dur: 0.2, f: [[0, p], [0.2, p * 1.06]], vw: [[0, "w"], [0.07, "a"], [0.2, "a"]], vol, size: sz });
    voice(v, { at: at + 0.24, dur: 0.75, f: [[0, p * 1.33], [0.15, p * 1.5], [0.75, p * 1.12]], vw: [[0, "u"], [0.25, "o"], [0.75, "u"]], vol: vol * 1.1, size: sz });
  };

  // ---------- instruments ----------
  // a real struck bell: its partials come in pairs a hair apart, so they beat (as in Dim Sums)
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: 4000 });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: 4000 });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: 4000 }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // a big monster foot landing: a deep thud, a puff of dirt, and the ground ringing low
  const stomp = (v, at, f, vol) => { v.tone({ at, f: f * 1.8, to: f, glide: 0.06, dur: 0.35, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 500, dur: 0.12, vol: vol * 0.7, attack: 0.001 }); v.noise({ at: at + 0.02, f: 1500, q: 0.6, dur: 0.1, vol: vol * 0.25, attack: 0.005 }); };
  // a blobby boing: a round note that springs up and wobbles
  const boing = (v, at, f, vol) => { v.tone({ at, f: f * 0.6, to: f, glide: 0.07, dur: 0.38, vol, type: "sine", attack: 0.004, vib: [13, f * 0.08], wet: 0.25 }); v.tone({ at, f: f * 1.2, to: f * 2, glide: 0.07, dur: 0.2, vol: vol * 0.3, type: "triangle", attack: 0.004, vib: [13, f * 0.16] }); };
  // a tuba note: a round low brass
  const tuba = (v, at, f, dur, vol) => { v.tone({ at, f, dur, vol, type: "sawtooth", lp: 600, attack: 0.03, wet: 0.2 }); v.tone({ at, f, dur, vol: vol * 0.8, attack: 0.02 }); };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.3 });

  window.SL_WINS.push({
    id: "many-monsters", name: "Many Monsters", emoji: "👾",
    note: "On a win, every monster fills in, grins with its little teeth and gets its own stripes, scales, fur, horns or wings. Today it plays the house music-box tune. The new options let the monsters celebrate themselves: a chorus of monster voices, a happy stomp and roar, and a pile of bouncy boings.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Music-Box Sky: a sweet little music-box melody", play: (v) => {
        [[N.E6, 0], [N.D6, 0.15], [N.C6, 0.3], [N.G5, 0.45], [N.C6, 0.65], [N.E6, 0.8], [N.G6, 1.0]]
          .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, wet: 0.35 }));
      } },

      { id: "monster-chorus", name: "Monster Chorus", desc: "A big low monster, a middle one and a tiny one all cheer 'wa-HOOO!' in a happy chord, then marimbas tumble and a bell rings", play: (v) => {
        // three monsters in a chord: C, E, G, from big and deep to tiny and squeaky
        wahoo(v, 0.0, N.C3, 0.8, 0.13);
        wahoo(v, 0.08, N.E4, 1.0, 0.1);
        wahoo(v, 0.16, N.G4, 1.25, 0.08);
        stomp(v, 0.25, 55, 0.12);
        // the marimbas tumble down and back up, then the finish
        ["C6", "G5", "E5", "C5", "E5", "G5", "C6", "E6"].forEach((n, i) => marimba(v, 1.05 + i * 0.07, N[n], 0.065));
        const top = 1.7;
        stomp(v, top, 50, 0.14); crash(v, top, 0.05);
        [N.C5, N.E5, N.G5].forEach((f, i) => rbell(v, top + i * 0.04, f, 0.035, 1.0));
        rbell(v, top, N.C4, 0.05, 1.2);
        // the tiny one gets the last word: a squeaky "hee!"
        voice(v, { at: top + 0.35, dur: 0.35, f: [[0, N.C5], [0.12, N.G5], [0.35, N.E5]], vw: [[0, "i"], [0.35, "e"]], vol: 0.06, size: 1.3 });
      } },

      { id: "monster-stomp", name: "Monster Stomp", desc: "STOMP, STOMP, STOMP, a big happy 'RAAWR!', then a tuba, a cymbal and a xylophone run down into a big chord", play: (v) => {
        // three big steps, each a little bigger
        [[0, 0.1], [0.3, 0.12], [0.6, 0.15]].forEach(([at, vol], i) => { stomp(v, at, 48 + i * 4, vol); tuba(v, at, [N.C2, N.E2, N.G2][i], 0.25, 0.06); });
        // the roar: big and friendly, rough in the throat, opening up from "aw" to "ah"
        voice(v, { at: 0.9, dur: 0.9, f: [[0, N.G2], [0.2, N.C3], [0.9, N.G2]], vw: [[0, "o"], [0.3, "a"], [0.9, "o"]], vol: 0.15, size: 0.75, growl: 0.06, wet: 0.35 });
        voice(v, { at: 0.92, dur: 0.85, f: [[0, N.D3], [0.2, N.G3], [0.85, N.D3]], vw: [[0, "o"], [0.3, "a"], [0.85, "o"]], vol: 0.07, size: 0.85, growl: 0.04, wet: 0.35 });
        stomp(v, 0.9, 45, 0.16);
        crash(v, 0.95, 0.05);
        // the xylophone run down, and the big chord
        ["C7", "G6", "E6", "C6", "G5", "E5", "C5"].forEach((n, i) => v.bell({ at: 1.5 + i * 0.05, f: N[n], vol: 0.05, parts: INST.glock, wet: 0.35 }));
        const top = 1.95;
        stomp(v, top, 45, 0.14); tuba(v, top, N.C2, 1.0, 0.08);
        [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => rbell(v, top + i * 0.03, f, 0.035, 1.0));
        marimba(v, top, N.C6, 0.06);
      } },

      { id: "boing-bonanza", name: "Boing Bonanza", desc: "Blobby monsters bounce one after another, boing-boing-boing, higher and higher, a slide whistle swoops up, then a cymbal and a big bright chord", play: (v) => {
        // the bounces climb the C major chord, quicker and quicker
        [["C4", 0], ["E4", 0.17], ["G4", 0.32], ["C5", 0.45], ["E5", 0.56], ["G5", 0.65], ["C6", 0.73]].forEach(([n, at], i) => { boing(v, at, N[n], 0.06); marimba(v, at, N[n], 0.04); stomp(v, at, 70 + i * 6, 0.05); });
        // a slide whistle swoops up to the top
        v.tone({ at: 0.85, f: N.C5, to: N.C7, glide: 0.4, dur: 0.48, vol: 0.035, attack: 0.05, vib: [6, 12], wet: 0.3 });
        const top = 1.35;
        stomp(v, top, 50, 0.14); crash(v, top, 0.055);
        tuba(v, top, N.C2, 1.0, 0.08);
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => rbell(v, top + i * 0.035, f, 0.034, 1.0));
        // one last little boing as they settle, and a sparkle
        boing(v, top + 0.55, N.G5, 0.04);
        ["E6", "G6", "C7"].forEach((n, i) => v.bell({ at: top + 0.25 + i * 0.08, f: N[n], vol: 0.03, parts: INST.glock, wet: 0.5 }));
      } },
    ],
  });
})();
