/* Yarn Paws (yarn-paws): win screen. "Now" copies js/sound.js:cheer() and win() in the order
 * js/game.js:win() plays them: a thumb-piano note for each kitten as it cheers (six kittens here,
 * 130 ms apart), then the happy run up with a purr underneath. The game puts a 6000 Hz low-pass over
 * everything; it's copied onto the notes here (LP). Its scale is E major pentatonic (note()).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 6000;

  // ---- the game's own sounds, as they are (G scales its raw volumes to the lab's) ----
  const G = 0.25;
  const PENTA = [0, 2, 4, 7, 9];
  const note = (k) => 440 * Math.pow(2, (PENTA[k % 5] + 12 * Math.floor(k / 5) - 5) / 12);
  const gTone = (v, o) => {
    const dur = o.dur || 0.12, f1 = o.f1 || o.f0;
    v.tone({ at: (o.t || 0) + 0.005, f: o.f0, to: f1 !== o.f0 ? f1 : undefined, glide: dur * 0.7, dur, vol: (o.vol || 0.5) * G, type: o.type || "sine", attack: o.attack || 0.006, lp: LP, vib: o.vib ? [7, o.vib] : undefined });
  };
  // "Heart Pings" from the lab, at the game's level for it (0.79)
  const cheer = (v, at, k) => v.bell({ at, f: note(5 + (k % 9)) * 2, vol: 0.14 * 0.79 * G, parts: INST.kalimba, len: 0.6, wet: 0.3, lp: LP });
  // purr: a low hum wobbling about 24 times a second. As in the game, the wobble is added straight
  // onto the fade, so it hums on a little before and after it. clean: the wobble rides inside the
  // fade instead, so it starts and stops softly (for the new options).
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
  const gameWin = (v, t) => {
    [0, 2, 4, 5, 7, 10].forEach((k, i) => gTone(v, { f0: note(k + 3), t: t + i * 0.09, dur: 0.32, vol: 0.27, type: "triangle" }));
    gTone(v, { f0: note(13), t: t + 0.6, dur: 0.7, vol: 0.22, vib: 6 });
    purr(v, t + 0.05, 0.18 * G, 1.6);
  };

  // ---- new instruments ----
  // a kitten's 'miaow': a buzzy little throat through a mouth that opens (ee-ah) and closes (oo)
  // o: { trill: a rolled 'mrrr' at the start, open: how wide the mouth gets }
  function meow(v, at, f, len, vol, o) {
    o = o || {};
    const c = v.ctx, t = v.t0 + at, osc = c.createOscillator(), g = c.createGain(), top = c.createBiquadFilter(), sum = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(f * 0.88, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.12, t + len * 0.35);
    osc.frequency.exponentialRampToValueAtTime(f * 0.78, t + len);
    const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 6.5; vg.gain.value = f * 0.015; vib.connect(vg).connect(osc.frequency);
    const op = o.open || 1;
    for (const [a, b, e, q, amp] of [[900, 1350 * op, 800, 5, 1.4], [1900, 1700, 1150, 7, 0.6]]) {
      const bp = c.createBiquadFilter(), ga = c.createGain();
      bp.type = "bandpass"; bp.Q.value = q; ga.gain.value = amp;
      bp.frequency.setValueAtTime(a, t); bp.frequency.linearRampToValueAtTime(b, t + len * 0.35); bp.frequency.linearRampToValueAtTime(e, t + len);
      osc.connect(bp).connect(ga).connect(sum);
    }
    top.type = "lowpass"; top.frequency.value = 3400;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (o.trill) {   // the rolled 'mrrr': the loudness flutters for the first part of the call
      const tr = c.createOscillator(), tg = c.createGain(), tm = c.createGain();
      tr.frequency.value = 26; tg.gain.setValueAtTime(0.85, t); tg.gain.linearRampToValueAtTime(0, t + len * 0.4);
      tm.gain.value = 1; tr.connect(tg).connect(tm.gain);
      sum.connect(top).connect(tm).connect(g);
      tr.start(t); tr.stop(t + len + 0.05);
    } else sum.connect(top).connect(g);
    v.out(g, 0.2);
    osc.start(t); osc.stop(t + len + 0.05); vib.start(t); vib.stop(t + len + 0.05);
  }
  // collar bells: a little shake of tiny bells (a fixed pattern, so every play is the same)
  const jingle = (v, at, vol) => {
    for (let i = 0; i < 4; i++) v.bell({ at: at + i * 0.018 + ((i * 7) % 5) / 1000, f: 1318.5 * [1, 1.122, 1.26, 1.06][i], vol: vol * (1 - i * 0.12), parts: INST.triangle, len: 0.4, wet: 0.3, lp: LP });
    v.noise({ at, filter: "highpass", f: 6000, dur: 0.06, vol: vol * 0.4 });
  };
  const kalimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.kalimba, len: 0.9, wet: 0.35, lp: LP });
  const marimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.marimba, wet: 0.25, lp: LP });
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.harp, len: 1.6, wet: 0.45, lp: LP });
  const soft = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.softBell, len: 1.4, wet: 0.5, lp: LP });
  // a ball of yarn bumping along the floor: a soft woolly thud
  const bump = (v, at, vol) => { v.tone({ at, f: 140, to: 90, glide: 0.06, dur: 0.1, vol, attack: 0.006 }); v.noise({ at, filter: "lowpass", f: 500, dur: 0.05, vol: vol * 0.5, attack: 0.004 }); };

  window.SL_WINS.push({
    id: "yarn-paws", name: "Yarn Paws", emoji: "🧶",
    note: "Every kitten cheers in turn along the board, hearts float up, then a happy run and a purr. The new ones give the kittens real voices, jingling collar bells, a tumbling ball of yarn and a big cozy purr.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A thumb-piano note for each kitten, then a happy run up to a long note with a soft purr underneath", play: (v) => {
        for (let k = 0; k < 6; k++) cheer(v, 0.15 + k * 0.13, k);
        gameWin(v, 1.08);
      } },
      { id: "kitten-chorus", name: "Kitten Chorus", desc: "The kittens mew in turn, higher and higher, then all sing 'miaow!' together over a big purr and a warm chord", play: (v) => {
        [[0, 760], [0.22, 860], [0.44, 960], [0.66, 1080]].forEach(([at, f], i) => { meow(v, at, f, 0.26, 0.05); jingle(v, at + 0.05, 0.012 + i * 0.002); });
        meow(v, 1.0, 700, 0.55, 0.045, { open: 1.2 }); meow(v, 1.02, 880, 0.55, 0.04, { open: 1.2 }); meow(v, 1.04, 1050, 0.5, 0.035, { open: 1.2 });
        [note(5), note(7), note(8), note(10), note(12)].forEach((f, i) => kalimba(v, 1.05 + i * 0.03, f, 0.045));
        soft(v, 1.1, note(0), 0.04);
        purr(v, 1.0, 0.06, 2.0, true);
        jingle(v, 1.6, 0.016);
      } },
      { id: "unrolling-yarn", name: "Unrolling Yarn", desc: "A ball of yarn tumbles away in a long run of wooden notes, collar bells jingle, and a harp chord settles over a purr", play: (v) => {
        for (let i = 0; i < 14; i++) {
          const at = i * 0.07 - i * i * 0.0012;
          marimba(v, at, note(i), 0.07 - i * 0.002);
          if (i % 3 === 0) bump(v, at, 0.05);
        }
        [1.0, 1.12, 1.24].forEach((at, i) => jingle(v, at, 0.016 + i * 0.003));
        [note(0) / 2, note(3) / 2, note(5), note(7), note(8), note(10)].forEach((f, i) => harp(v, 1.35 + i * 0.05, f, 0.05));
        kalimba(v, 1.7, note(15), 0.04);
        purr(v, 1.3, 0.06, 1.8, true);
      } },
      { id: "mochis-hooray", name: "Mochi's Hooray", desc: "Collar bells shake in rhythm, a thumb-piano tune skips up, Mochi trills 'mrrrow!', and it ends on a big glowing chord", play: (v) => {
        [0, 0.15, 0.3, 0.38, 0.46].forEach((at, i) => jingle(v, at, 0.014 + i * 0.002));
        [[0.6, 5], [0.72, 7], [0.84, 8], [0.96, 10], [1.08, 9], [1.2, 10], [1.38, 12]].forEach(([at, k]) => kalimba(v, at, note(k), 0.055));
        meow(v, 1.55, 520, 0.6, 0.055, { trill: true, open: 1.1 });
        [note(0) / 2, note(3) / 2, note(5), note(7), note(8), note(10), note(12)].forEach((f, i) => soft(v, 2.0 + i * 0.03, f, 0.035));
        jingle(v, 2.0, 0.02);
        purr(v, 1.95, 0.06, 1.6, true);
      } },
    ],
  });
})();
