/* Yarn Paws win sound: "Unrolling Yarn", Jaime's pick in the Sound Lab (sound-lab js/wins/yarn-paws.js).
 * A ball of yarn tumbles away in a long run of wooden notes, collar bells jingle, and a harp chord
 * settles over a purr. Copied as it is from the lab; it plays through WinFX (js/winfx.js) into the
 * game's master volume, so the sound switch, the low-pass and the limiter all apply.
 *   const h = WinSound.play(ctx, master)   // h.stop() fades it out
 */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  // loudness match: the win peaks about level with the old cheer-and-purr win (see the commit)
  const GAIN = 1.93;

  const PENTA = [0, 2, 4, 7, 9];
  const note = (k) => 440 * Math.pow(2, (PENTA[k % 5] + 12 * Math.floor(k / 5) - 5) / 12);
  // purr: a low hum wobbling about 24 times a second. clean: the wobble rides inside the fade,
  // so it starts and stops softly.
  function purr(v, at, vol, len, clean) {
    const c = v.ctx, t = v.t0 + at, o = c.createOscillator(), am = c.createOscillator(), amg = c.createGain(), gn = c.createGain(), lp = c.createBiquadFilter();
    len = len || 1.6;
    o.type = "triangle"; o.frequency.value = 92;
    am.frequency.value = 24;
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.25);
    gn.gain.setValueAtTime(vol, t + len - 0.6); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.type = "lowpass"; lp.frequency.value = LP;
    if (clean) {
      const wob = c.createGain(); wob.gain.value = 0.55; amg.gain.value = 0.45;
      am.connect(amg).connect(wob.gain);
      o.connect(lp).connect(wob).connect(gn);
    } else {
      amg.gain.value = vol * 0.89;
      am.connect(amg).connect(gn.gain);
      o.connect(lp).connect(gn);
    }
    v.out(gn);
    o.start(t); am.start(t); o.stop(t + len + 0.1); am.stop(t + len + 0.1);
  }
  // collar bells: a little shake of tiny bells (a fixed pattern, so every play is the same)
  const jingle = (v, at, vol) => {
    for (let i = 0; i < 4; i++) v.bell({ at: at + i * 0.018 + ((i * 7) % 5) / 1000, f: 1318.5 * [1, 1.122, 1.26, 1.06][i], vol: vol * (1 - i * 0.12), parts: INST.triangle, len: 0.4, wet: 0.3, lp: LP });
    v.noise({ at, filter: "highpass", f: 6000, dur: 0.06, vol: vol * 0.4 });
  };
  const kalimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.kalimba, len: 0.9, wet: 0.35, lp: LP });
  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.25, lp: LP });
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.harp, len: 1.6, wet: 0.45, lp: LP });
  // a ball of yarn bumping along the floor: a soft woolly thud
  const bump = (v, at, vol) => { v.tone({ at, f: 140, to: 90, glide: 0.06, dur: 0.1, vol, attack: 0.006 }); v.noise({ at, filter: "lowpass", f: 500, dur: 0.05, vol: vol * 0.5, attack: 0.004 }); };

  const unrollingYarn = (v) => {
    for (let i = 0; i < 14; i++) {
      const at = i * 0.07 - i * i * 0.0012;
      marimba(v, at, note(i), 0.07 - i * 0.002);
      if (i % 3 === 0) bump(v, at, 0.05);
    }
    [1.0, 1.12, 1.24].forEach((at, i) => jingle(v, at, 0.016 + i * 0.003));
    [note(0) / 2, note(3) / 2, note(5), note(7), note(8), note(10)].forEach((f, i) => harp(v, 1.35 + i * 0.05, f, 0.05));
    kalimba(v, 1.7, note(15), 0.04);
    purr(v, 1.3, 0.06, 1.8, true);
  };

  return { play: (ctx, dest) => window.WinFX.play(ctx, dest, unrollingYarn, GAIN) };
})();
