/* Cookie Box (cookie-box): win screen. "Now" copies js/sound.js:win(), lid() and bow() with the timing
 * js/game.js:win() gives them (lid 80 ms in, bow 760 ms in): a run up to a high note, the lid closing
 * with a papery puff, and a quick little sparkle for the bow. The game puts a 4800 Hz low-pass over
 * everything; it's copied onto the notes here (LP).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 4800;

  // ---- the game's own note() and puff(), as they are (G scales its raw volumes to the lab's) ----
  const G = 0.12;
  const note = (v, freq, at, len, vol, type, slide) => v.tone({ at, f: freq, to: slide ? freq * slide : undefined, glide: len, dur: len, vol: vol * G, type: type || "sine", attack: 0.012, lp: LP });
  function puff(v, at, len, vol, freq) {
    const c = v.ctx, t = v.t0 + at, n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 0.9;
    g.gain.setValueAtTime(vol * G, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g); v.out(g); src.start(t);
  }
  const gameWin = (v, t) => { [523, 659, 784, 1047].forEach((f, i) => note(v, f, t + 0.25 + i * 0.11, 0.35, 0.6, "triangle")); note(v, 1319, t + 0.73, 0.5, 0.35); };
  const lid = (v, t) => { puff(v, t, 0.16, 0.7, 500); note(v, 196, t, 0.18, 0.5, "triangle"); };
  const gameBow = (v, t) => [659, 784, 988, 1319].forEach((f, i) => note(v, f, t + i * 0.05, 0.16, 0.35));

  // ---- new instruments ----
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.35, lp: LP });
  const celesta = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, len: 1.2, wet: 0.45, lp: LP });
  const mbox = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.musicBox, wet: 0.45, lp: LP });
  const soft = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.softBell, len: 1.4, wet: 0.5, lp: LP });
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.harp, len: 0.8, wet: 0.35, lp: LP });
  // the bakery's door bell: a small bell on a spring, jangling a few times as it settles
  const doorBell = (v, at, vol) => {
    [[0, 1], [0.09, 0.75], [0.17, 0.6], [0.24, 0.45], [0.3, 0.3]].forEach(([dt, a], k) => {
      const f = k % 2 ? N.G6 : N.E6;
      [[1, 1, 0.9], [2.4, 0.3, 0.4], [3.9, 0.12, 0.2]].forEach(([r, b, d]) => {
        v.tone({ at: at + dt, f: f * r, dur: d, vol: vol * a * b * 0.55, attack: 0.001, wet: 0.4, lp: LP });
        v.tone({ at: at + dt, f: f * r + 2.5, dur: d * 0.9, vol: vol * a * b * 0.45, attack: 0.001, wet: 0.4, lp: LP });
      });
    });
  };
  // a ribbon pulled through and tied: a silky swish up
  const swish = (v, at, vol) => v.noise({ at, f: 1200, to: 4000, glide: 0.25, dur: 0.28, vol, q: 1.2, attack: 0.08, wet: 0.2 });
  // the lid pressing down: a soft cardboard 'fup'
  const fup = (v, at, vol) => { v.noise({ at, filter: "lowpass", f: 900, to: 300, dur: 0.14, vol, attack: 0.008 }); v.tone({ at, f: 180, to: 110, glide: 0.1, dur: 0.15, vol: vol * 0.7, type: "triangle", attack: 0.005 }); };
  // a crunchy cookie bite: a few short crisp crackles and a soft crunch
  const bite = (v, at, vol) => {
    for (let i = 0; i < 9; i++) v.noise({ at: at + ((i * 7919) % 1000) / 1000 * 0.08, f: 1400 + ((i * 431) % 1400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.5 + ((i * 29) % 50) / 100), q: 1, attack: 0.001 });
    v.noise({ at, f: 900, dur: 0.07, vol: vol * 0.6, q: 0.9, attack: 0.004 });
  };
  // a happy closed-mouth 'mmm!': a soft voice hummed through the nose, rising then falling
  function hum(v, at, f, len, vol) {
    const c = v.ctx, t = v.t0 + at, o = c.createOscillator(), g = c.createGain(), lp1 = c.createBiquadFilter(), lp2 = c.createBiquadFilter(), nasal = c.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f * 0.92, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.25, t + len * 0.4);
    o.frequency.exponentialRampToValueAtTime(f * 0.95, t + len);
    const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.5; vg.gain.value = f * 0.02; vib.connect(vg).connect(o.frequency);
    lp1.type = "lowpass"; lp1.frequency.value = 600; lp1.Q.value = 1.5;
    lp2.type = "lowpass"; lp2.frequency.value = 900; lp2.Q.value = 0.5;
    nasal.type = "peaking"; nasal.frequency.value = 2200; nasal.Q.value = 3; nasal.gain.value = 6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + len * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp1).connect(lp2).connect(nasal).connect(g); v.out(g, 0.2);
    o.start(t); o.stop(t + len + 0.05); vib.start(t); vib.stop(t + len + 0.05);
  }

  window.SL_WINS.push({
    id: "cookie-box", name: "Cookie Box", emoji: "🍪",
    note: "The lid closes on the finished box, the bow goes on, and the friend says thank you. The new ones are set in the bakery: the shop door bell, a ribbon being tied, a little music-box waltz, and a happy 'mmm!' from the friend.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "The lid closes with a papery puff, a run climbs to a high note, and a quick sparkle for the bow", play: (v) => {
        gameWin(v, 0);
        lid(v, 0.08);
        gameBow(v, 0.76);
      } },
      { id: "shop-bell", name: "Shop Bell", desc: "The bakery door bell jangles, the lid presses down, a ribbon swishes into a bow, and a celesta sings 'ta-da!' into a warm chord", play: (v) => {
        doorBell(v, 0, 0.05);
        fup(v, 0.45, 0.09);
        swish(v, 0.65, 0.035); swish(v, 0.85, 0.03);
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 1.05 + i * 0.05, f, 0.032));
        [[1.3, N.G5], [1.42, N.C6], [1.54, N.E6], [1.7, N.G6]].forEach(([at, f]) => celesta(v, at, f, 0.06));
        [N.C4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => soft(v, 1.7 + i * 0.03, f, 0.038));
        doorBell(v, 1.75, 0.025);
      } },
      { id: "ribbon-waltz", name: "Ribbon Waltz", desc: "A little music-box waltz with a harp going 'oom-pah-pah', a ribbon swish on the turn, and a big sparkly chord for the bow", play: (v) => {
        const B = 0.17;
        [[N.E5, 0], [N.G5, 1], [N.C6, 2], [N.E6, 3], [N.D6, 4.5], [N.C6, 5], [N.A5, 6], [N.C6, 7], [N.F6, 8], [N.E6, 9], [N.D6, 10], [N.G6, 11]].forEach(([f, b]) => mbox(v, b * B, f, 0.065));
        [[N.C3, N.E4, N.G4], [N.F3, N.F4, N.A4], [N.G3, N.F4, N.B4], [N.G3, N.F4, N.B4]].forEach(([bass, a, b2], bar) => {
          harp(v, bar * 3 * B, bass, 0.06);
          for (const k of [1, 2]) { harp(v, (bar * 3 + k) * B, a, 0.025); harp(v, (bar * 3 + k) * B, b2, 0.025); }
        });
        swish(v, 6 * B, 0.03);
        const end = 12 * B;
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => mbox(v, end + i * 0.02, f, 0.055));
        [N.C4, N.G4, N.E5].forEach((f, i) => soft(v, end + i * 0.03, f, 0.04));
        harp(v, end, N.C3, 0.07);
        [N.E6, N.G6, N.C7, N.E7].forEach((f, i) => glock(v, end + 0.15 + i * 0.05, f, 0.025));
      } },
      { id: "yum", name: "Yum!", desc: "A crunchy bite, a happy 'mmm!' from your friend, then a bright bell fanfare and a big chord", play: (v) => {
        bite(v, 0, 0.06);
        hum(v, 0.25, 220, 0.55, 0.07);
        [[0.85, N.C5], [0.95, N.E5], [1.05, N.G5], [1.15, N.C6], [1.3, N.G5], [1.4, N.C6]].forEach(([at, f]) => glock(v, at, f * 2, 0.04));
        [[0.85, N.C5], [1.05, N.G5], [1.15, N.C6]].forEach(([at, f]) => celesta(v, at, f, 0.04));
        [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5].forEach((f, i) => soft(v, 1.55 + i * 0.03, f, 0.035));
        fup(v, 1.55, 0.06);
        [N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 1.6 + i * 0.06, f, 0.025));
      } },
    ],
  });
})();
