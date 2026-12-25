/* Big Top Meadow's win sound: "Calliope Galop", Jaime's pick in the Sound Lab
 * (sound-lab/js/wins/big-top-meadow.js). A big steam calliope gallops through a quick circus tune over
 * drums, then toots its whistle on a huge final chord. Copied as it is, with the helpers it uses.
 * WinSound.play(ctx, dest) plays it into the game's master gain and returns the WinFX handle (h.stop()).
 */
window.WinSound = (() => {
  "use strict";
  const { N } = window.WinFX;
  // loudness match for this game (1 = as in the lab): its peak sits level with today's win and the pop
  const GAIN = 0.912;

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
  const bassDrum = (v, at, vol) => { v.tone({ at, f: 110, to: 48, glide: 0.18, dur: 0.4, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 300, dur: 0.1, vol: vol * 0.7, attack: 0.001 }); };
  const crash = (v, at, vol, len) => { v.noise({ at, filter: "highpass", f: 4200, dur: len || 1.4, vol, wet: 0.45 }); v.noise({ at, f: 3000, dur: 0.4, vol: vol * 0.5, q: 0.6, wet: 0.3 }); };
  const tick = (v, at, vol) => v.noise({ at, filter: "highpass", f: 7000, dur: 0.05, vol: vol || 0.03 });

  const galop = (v) => {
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
  };

  return { play: (ctx, dest) => window.WinFX.play(ctx, dest, galop, GAIN) };
})();
