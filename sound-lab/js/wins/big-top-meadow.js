/* Big Top Meadow (circus-tents): win screen. "Now" copies js/sound.js:pops(), calliope() and parade()
 * in the order js/game.js:win() plays them: three handfuls of popcorn pops, the little calliope waltz,
 * and the toy train starting its parade (its first nine chuffs here; in the game it chugs on for several
 * seconds more). The game puts a 5000 Hz low-pass over everything; it's copied onto the notes here (LP).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 5000;

  // ---- the game's own tone() and noise(), as they are (G scales its raw volumes to the lab's) ----
  const G = 0.3;
  const gTone = (v, o) => {
    const dur = o.dur || 0.12, f1 = o.f1 || o.f0;
    v.tone({ at: o.t || 0, f: o.f0, to: f1 !== o.f0 ? f1 : undefined, glide: dur * 0.8, dur, vol: (o.vol || 0.5) * G, type: o.type || "sine", attack: o.attack || 0.008, lp: LP, vib: o.vib ? [6.2, o.f0 * o.vib] : undefined });
  };
  const gNoise = (v, o) => {
    const dur = o.dur || 0.12;
    v.noise({ at: o.t || 0, dur, filter: o.type || "bandpass", f: o.from || 2000, to: o.to || 2000, glide: dur, q: o.q || 1, vol: (o.vol || 0.05) * G, attack: Math.min(0.02, dur * 0.3), rate: 0.8 + Math.random() * 0.4 });
  };
  const pops = (v, t, k) => { for (let i = 0; i < k; i++) gNoise(v, { t: t + i * 0.07 + Math.random() * 0.04, dur: 0.04, from: 2600, to: 1800, vol: 0.06, q: 2 }); };
  const calliope = (v, t) => {
    const tune = [[N.G5, 1], [N.E5, 1], [N.G5, 1], [N.C6, 2], [N.B5, 1], [N.A5, 1], [N.G5, 1], [N.E5, 1], [N.F5, 1], [N.D5, 1], [N.G5, 3], [N.C6, 3]];
    const beat = 0.16;
    let at = t;
    tune.forEach(([f, len]) => {
      gTone(v, { f0: f, dur: beat * len * 0.95 + 0.06, vol: 0.075, type: "triangle", t: at, attack: 0.01, vib: 0.006 });
      gTone(v, { f0: f * 2, dur: beat * len * 0.6, vol: 0.02, type: "sine", t: at, attack: 0.01 });
      at += beat * len;
    });
    for (let b = 0; b < 6; b++) {
      gTone(v, { f0: b % 2 ? N.G4 / 2 : N.C4 / 2, dur: 0.16, vol: 0.09, type: "triangle", t: t + b * beat * 3, attack: 0.008 });
      gTone(v, { f0: N.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat, attack: 0.005 });
      gTone(v, { f0: N.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat * 2, attack: 0.005 });
    }
  };
  // "Toy Train" from the lab, at the game's level for it (1)
  const parade = (v, t, beats, gap) => {
    for (let i = 0; i < beats; i++) {
      const at = t + i * gap;
      v.noise({ at, f: 1400, to: 900, dur: 0.1, vol: (i % 2 ? 0.07 : 0.1) * G, q: 0.8, attack: 0.02 });
      v.noise({ at: at + gap / 2, f: 3200, dur: 0.02, vol: 0.05 * G, q: 3, attack: 0.001 });
    }
    [N.A5, N.Db6].forEach((f) => v.tone({ at: t + 0.05, f, dur: 0.32, vol: 0.04 * G, type: "triangle", vib: [6.2, 8] }));
  };

  // ---- new instruments ----
  // a held note (for brass and pipes): rises over attack, holds, then fades over rel
  function held(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
    const a = o.attack || 0.03, h = o.hold || 0.1, r = o.rel || 0.2;
    osc.type = o.type || "sawtooth";
    osc.frequency.setValueAtTime(o.f * (o.scoop || 1), t);
    if (o.scoop) osc.frequency.exponentialRampToValueAtTime(o.f, t + 0.05);
    if (o.detune) osc.detune.value = o.detune;
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + a + h + r + 0.05); }
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp || 2200; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + a);
    g.gain.setValueAtTime(o.vol, t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + r);
    osc.connect(f).connect(g); v.out(g, o.wet == null ? 0.25 : o.wet);
    osc.start(t); osc.stop(t + a + h + r + 0.05);
  }
  // the circus band's brass: two saws a hair apart
  const brass = (v, at, f, hold, vol) => [0, 8].forEach((d, i) => held(v, { at, f, detune: d, hold, rel: 0.2, vol: vol * (i ? 0.75 : 1), attack: 0.03, scoop: 0.975, vib: [5.5, f * 0.006], lp: 2300 }));
  // a steam calliope pipe: a round, slightly breathy whistle with a wobble
  const pipe = (v, at, f, hold, vol) => {
    held(v, { at, f, type: "triangle", hold, rel: 0.12, vol, attack: 0.02, vib: [6.2, f * 0.007], lp: 4000, wet: 0.3 });
    held(v, { at, f: f * 2, type: "sine", hold: hold * 0.7, rel: 0.1, vol: vol * 0.3, attack: 0.02, lp: 4000, wet: 0.3 });
    v.noise({ at, f: f * 2, dur: hold + 0.1, vol: vol * 0.25, q: 3, attack: 0.02, wet: 0.2 });
  };
  const snare = (v, at, vol) => v.noise({ at, f: 2600 + Math.round(at * 100) % 2 * 400, q: 0.8, dur: 0.05, vol });
  const roll = (v, at, len, from, to) => { for (let x = 0; x < len; x += 0.032) { const k = x / len; snare(v, at + x, from + (to - from) * k * k); } };
  const bassDrum = (v, at, vol) => { v.tone({ at, f: 110, to: 48, glide: 0.18, dur: 0.4, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 300, dur: 0.1, vol: vol * 0.7, attack: 0.001 }); };
  const crash = (v, at, vol, len) => { v.noise({ at, filter: "highpass", f: 4200, dur: len || 1.4, vol, wet: 0.45 }); v.noise({ at, f: 3000, dur: 0.4, vol: vol * 0.5, q: 0.6, wet: 0.3 }); };
  const tick = (v, at, vol) => v.noise({ at, filter: "highpass", f: 7000, dur: 0.05, vol: vol || 0.03 });
  const glock = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.045, parts: INST.glock, wet: 0.35, lp: LP });
  // a clown's bulb horn: a squeezy 'honk'
  const honk = (v, at, f, vol) => {
    v.tone({ at, f, to: f * 0.92, glide: 0.15, dur: 0.18, vol, type: "square", lp: 1800, attack: 0.012 });
    v.tone({ at, f: f * 1.5, to: f * 1.38, glide: 0.15, dur: 0.18, vol: vol * 0.5, type: "triangle", attack: 0.012 });
  };
  // Pip the seal's bark: a raspy 'ork!' through a seal-sized mouth
  function bark(v, at, f, vol) {
    const c = v.ctx, t = v.t0 + at, len = 0.17, o = c.createOscillator(), g = c.createGain(), rasp = c.createOscillator(), rg = c.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f * 0.85, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.1, t + 0.05);
    o.frequency.exponentialRampToValueAtTime(f * 0.75, t + len);
    rasp.frequency.value = 38; rg.gain.value = f * 0.08; rasp.connect(rg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + len * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const [fc, q, a] of [[650, 5, 1.6], [1150, 7, 0.9], [2300, 9, 0.25]]) {
      const bp = c.createBiquadFilter(), ga = c.createGain();
      bp.type = "bandpass"; bp.Q.value = q; ga.gain.value = a;
      bp.frequency.setValueAtTime(fc * 0.85, t); bp.frequency.linearRampToValueAtTime(fc, t + 0.05); bp.frequency.linearRampToValueAtTime(fc * 0.8, t + len);
      o.connect(bp).connect(ga).connect(g);
    }
    v.out(g, 0.2);
    o.start(t); o.stop(t + len + 0.05); rasp.start(t); rasp.stop(t + len + 0.05);
    v.noise({ at, f: 1200, dur: 0.06, vol: vol * 0.15, q: 1, attack: 0.004 });   // a breath before it
  }
  // flippers clapping: soft slaps
  const clap = (v, at, vol) => { v.noise({ at, f: 1300, dur: 0.05, vol, q: 0.9, attack: 0.001, wet: 0.2 }); v.noise({ at: at + 0.008, f: 900, dur: 0.04, vol: vol * 0.6, q: 1.2, attack: 0.001 }); };

  window.SL_WINS.push({
    id: "big-top-meadow", name: "Big Top Meadow", emoji: "🎪",
    note: "Popcorn pops, a little calliope waltz plays, and the circus train sets off on its parade. The new ones bring the whole circus: a ringmaster's drumroll and brass, Pip the seal barking for an encore, and a big steam calliope.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Popcorn pops, a tiny calliope waltz with oom-pah-pah, and the toy train chuffing off with a little whistle", play: (v) => {
        pops(v, 0.05, 12); pops(v, 0.6, 10); pops(v, 1.1, 8);
        calliope(v, 0.25);
        parade(v, 0.45, 9, 0.3);
      } },
      { id: "ringmaster", name: "Ringmaster's Ta-Da", desc: "A snare drumroll swells, the cymbal crashes, and the brass band blasts 'ta-ta-ta-TAAA!' into a big chord", play: (v) => {
        roll(v, 0, 0.95, 0.012, 0.06);
        bassDrum(v, 0.95, 0.16); crash(v, 0.95, 0.07);
        [[N.G4, 0.95, 0.05], [N.G4, 1.09, 0.05], [N.G4, 1.23, 0.05]].forEach(([f, at, h]) => { brass(v, at, f, h, 0.024); brass(v, at, f * 1.26, h, 0.018); });
        [N.C4, N.E4, N.G4, N.C5].forEach((f) => brass(v, 1.37, f, 0.85, 0.02));
        brass(v, 1.37, N.E5, 0.85, 0.016);
        bassDrum(v, 1.37, 0.18); crash(v, 1.37, 0.08, 1.6);
        v.tone({ at: 1.37, f: N.C3, dur: 1.3, vol: 0.08, type: "triangle", attack: 0.008 });
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 1.4 + i * 0.06, f, 0.035));
      } },
      { id: "pips-encore", name: "Pip's Encore", desc: "Pip the seal barks 'ork! ork! ork!' and claps, clown horns honk a tune, and the band finishes with a crash", play: (v) => {
        bark(v, 0, 300, 0.07); bark(v, 0.24, 330, 0.07); bark(v, 0.48, 370, 0.08);
        [0.72, 0.84, 0.96, 1.08].forEach((at) => clap(v, at, 0.07));
        [[N.C5, 1.05], [N.E5, 1.2], [N.G5, 1.35], [N.E5, 1.5], [N.G5, 1.62]].forEach(([f, at]) => honk(v, at, f, 0.04));
        bassDrum(v, 1.8, 0.16); crash(v, 1.8, 0.07);
        [N.C4, N.G4, N.C5, N.E5].forEach((f) => brass(v, 1.8, f, 0.7, 0.018));
        [N.C6, N.E6, N.G6].forEach((f, i) => glock(v, 1.82 + i * 0.05, f, 0.035));
        bark(v, 2.25, 400, 0.07);
      } },
      { id: "calliope-galop", name: "Calliope Galop", desc: "A big steam calliope gallops through a quick circus tune over drums, then toots its whistle on a huge final chord", play: (v) => {
        const B = 0.12;
        const tune = [[N.C5, 0], [N.E5, 1], [N.G5, 2], [N.C6, 3], [N.B5, 4], [N.G5, 5], [N.A5, 6], [N.F5, 7], [N.G5, 8], [N.E5, 9], [N.F5, 10], [N.D5, 11], [N.E5, 12], [N.G5, 13], [N.B5, 14], [N.D6, 15]];
        tune.forEach(([f, b]) => pipe(v, b * B, f, B * 0.6, 0.035));
        for (let b = 0; b < 16; b += 2) {
          const bass = [N.C3, N.G2, N.F2, N.G2][Math.floor(b / 4)];
          v.tone({ at: b * B, f: bass, dur: 0.14, vol: 0.08, type: "triangle", attack: 0.005 });
          if (b % 4 === 0) bassDrum(v, b * B, 0.1);
          [N.E4, N.G4].forEach((f) => v.tone({ at: (b + 1) * B, f: b < 8 ? f : f * 1.06, dur: 0.08, vol: 0.022, type: "triangle", attack: 0.004 }));
          tick(v, (b + 1) * B, 0.025);
        }
        const end = 16 * B;
        [N.C5, N.E5, N.G5, N.C6].forEach((f) => pipe(v, end, f, 0.8, 0.028));
        [N.C4, N.G4].forEach((f) => brass(v, end, f, 0.8, 0.018));
        v.tone({ at: end, f: N.C3, dur: 1.2, vol: 0.09, type: "triangle", attack: 0.006 });
        bassDrum(v, end, 0.17); crash(v, end, 0.075, 1.5);
        [[740, 0], [932, 0]].forEach(([f]) => { held(v, { at: end + 0.25, f, type: "triangle", hold: 0.15, rel: 0.1, vol: 0.03, attack: 0.02, vib: [6.2, 7], lp: 4000 }); held(v, { at: end + 0.55, f, type: "triangle", hold: 0.4, rel: 0.2, vol: 0.03, attack: 0.02, vib: [6.2, 8], lp: 4000 }); });
      } },
    ],
  });
})();
