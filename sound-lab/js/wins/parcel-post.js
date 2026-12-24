/* Parcel Post (parcel-post): win screen. "Now" copies js/sound.js:bow(), thump() and twinkle() in the
 * order js/game.js:win() plays them: a pop for each bow (ten parcels here, 130 ms apart), the postmark
 * thump, then the twinkly run as the envelopes flutter up. The game puts a 5000 Hz low-pass over
 * everything; it's copied onto the notes here (LP).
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
    const dur = o.dur || 0.12;
    v.noise({ at: o.t || 0, dur, filter: o.type || "bandpass", f: o.from || 2000, to: o.to || 2000, glide: dur, q: o.q || 1, vol: (o.vol || 0.05) * G, attack: Math.min(0.02, dur * 0.3), rate: 0.8 + Math.random() * 0.4 });
  };
  const SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];
  const bow = (v, t, k) => {
    const f = SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1);
    gTone(v, { f0: f * 0.9, f1: f * 1.6, t, dur: 0.08, vol: 0.12, attack: 0.003 });
    gTone(v, { f0: f * 2, t: t + 0.02, dur: 0.12, vol: 0.03, type: "triangle", attack: 0.002 });
  };
  const thump = (v, t) => {
    gTone(v, { f0: 150, f1: 70, t, dur: 0.2, vol: 0.34, attack: 0.004 });
    gNoise(v, { t, dur: 0.1, from: 1400, to: 500, vol: 0.12, q: 0.6, type: "lowpass" });
  };
  const twinkle = (v, t) => {
    [N.C5, N.E5, N.G5, N.C6, N.E6, N.D6, N.C6, N.G5, N.C6].forEach((f, i) => gTone(v, { f0: f, t: t + i * 0.085, dur: 0.3, vol: 0.06, type: "triangle", attack: 0.006 }));
    gTone(v, { f0: N.C4, t, dur: 0.5, vol: 0.08, type: "triangle" });
    gTone(v, { f0: N.G4, t: t + 0.34, dur: 0.6, vol: 0.06, type: "triangle" });
  };

  // ---- new instruments ----
  // a held note (for brass): rises over attack, holds, then fades over rel
  function held(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
    const a = o.attack || 0.03, h = o.hold || 0.1, r = o.rel || 0.2;
    osc.type = o.type || "sawtooth";
    osc.frequency.setValueAtTime(o.f * (o.scoop || 1), t);
    if (o.scoop) osc.frequency.exponentialRampToValueAtTime(o.f, t + 0.05);
    if (o.detune) osc.detune.value = o.detune;
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + a + h + r + 0.05); }
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp || 2000; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + a);
    g.gain.setValueAtTime(o.vol, t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + r);
    osc.connect(f).connect(g); v.out(g, o.wet == null ? 0.25 : o.wet);
    osc.start(t); osc.stop(t + a + h + r + 0.05);
  }
  // the post horn: a little brass horn, two reeds a hair apart, with a scoop up into each note
  const horn = (v, at, f, hold, vol) => [0, 7].forEach((d, i) => held(v, { at, f, detune: d, hold, rel: 0.18, vol: vol * (i ? 0.7 : 1), attack: 0.035, scoop: 0.97, vib: [5.5, f * 0.005], lp: 1900 }));
  // the rubber stamp coming down: a woody 'ka' then a padded 'CHUNK'
  const stamp = (v, at, vol) => {
    v.noise({ at, f: 1800, dur: 0.03, vol: vol * 0.5, q: 1.5, attack: 0.001 });
    v.tone({ at: at + 0.06, f: 160, to: 68, glide: 0.12, dur: 0.22, vol, attack: 0.003 });
    v.noise({ at: at + 0.06, filter: "lowpass", f: 1100, to: 400, dur: 0.12, vol: vol * 0.7, attack: 0.002 });
  };
  // envelopes fluttering: quick little paper flaps (a fixed pattern, so every play is the same)
  const flutter = (v, at, n, span, vol) => {
    for (let i = 0; i < n; i++) v.noise({ at: at + span * (((i * 7919) % 1000) / 1000), f: 1400 + ((i * 433) % 1600), dur: 0.035 + ((i * 17) % 20) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 1.1, attack: 0.006, wet: 0.2 });
  };
  // the post-office counter bell: a bright little dome bell whose partials beat
  const counterBell = (v, at, vol) => {
    [[1, 1, 1.4], [2.71, 0.4, 0.7], [5.2, 0.15, 0.3]].forEach(([r, a, d]) => {
      v.tone({ at, f: N.E6 * r, dur: d, vol: vol * a * 0.55, attack: 0.001, wet: 0.35, lp: LP });
      v.tone({ at, f: N.E6 * r + 3, dur: d * 0.9, vol: vol * a * 0.45, attack: 0.001, wet: 0.35, lp: LP });
    });
    v.noise({ at, f: 3000, dur: 0.012, vol: vol * 0.5, q: 2, attack: 0.001 });
  };
  // the postal bicycle's bell: two inharmonic partials struck fast, 'brrring'
  const bikeBell = (v, at, n, vol) => {
    for (let i = 0; i < n; i++) {
      const t = at + i * 0.045, last = i === n - 1;
      [[1, 1], [1.53, 0.6], [2.31, 0.25]].forEach(([r, a]) => v.tone({ at: t, f: 1480 * r, dur: last ? 0.9 : 0.12, vol: vol * a * (last ? 1 : 0.7), attack: 0.002, wet: 0.35, lp: 4200 }));
    }
  };
  // Mabel's happy squeak: a little mouse 'eep!' sliding up
  const eep = (v, at, f, vol) => v.tone({ at, f, to: f * 1.35, glide: 0.06, dur: 0.1, vol, attack: 0.008, vib: [22, f * 0.03], lp: 3600, wet: 0.2 });
  const glock = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.045, parts: INST.glock, wet: 0.35, lp: LP });
  const mbox = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.05, parts: INST.musicBox, wet: 0.4, lp: LP });

  window.SL_WINS.push({
    id: "parcel-post", name: "Parcel Post", emoji: "📮",
    note: "Bows pop onto every parcel, the postmark thumps down and envelopes flutter up. The new ones lean into the post office: a brass post horn, the counter bell, the postal bicycle's bell and Mabel's squeaks.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A pop for each bow, climbing the scale, a soft postmark thump, then a twinkly run up and down", play: (v) => {
        for (let k = 0; k < 10; k++) bow(v, 0.25 + k * 0.13, k);
        thump(v, 1.85);
        twinkle(v, 2.1);
      } },
      { id: "post-horn", name: "Post Horn", desc: "The stamp comes down 'ka-CHUNK', a brass post horn calls 'ta-ta-ta-taaa!', and envelopes flutter up into a bright chord", play: (v) => {
        stamp(v, 0, 0.13);
        [[N.G4, 0.35, 0.06], [N.C5, 0.5, 0.06], [N.E5, 0.65, 0.06], [N.G5, 0.8, 0.2], [N.E5, 1.12, 0.06], [N.G5, 1.27, 0.06]].forEach(([f, at, h]) => horn(v, at, f, h, 0.026));
        horn(v, 1.42, N.C6, 0.75, 0.03);
        horn(v, 1.42, N.G5, 0.75, 0.02);
        horn(v, 1.42, N.E5, 0.75, 0.018);
        v.tone({ at: 1.42, f: N.C3, dur: 1.2, vol: 0.07, type: "triangle", attack: 0.01 });
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => glock(v, 1.45 + i * 0.07, f, 0.035));
        flutter(v, 1.5, 16, 1.2, 0.035);
      } },
      { id: "counter-bell", name: "Counter Bell", desc: "'Ding! Ding!' on the post-office counter bell, bows pop up the scale, the stamp lands, and a music box plays 'delivered!'", play: (v) => {
        counterBell(v, 0, 0.07); counterBell(v, 0.22, 0.08);
        [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6].forEach((f, i) => { v.tone({ at: 0.5 + i * 0.07, f: f * 0.9, to: f * 1.6, glide: 0.06, dur: 0.08, vol: 0.035, attack: 0.003, lp: LP }); glock(v, 0.52 + i * 0.07, f * 2, 0.012); });
        stamp(v, 1.08, 0.12);
        [[N.G5, 1.3], [N.C6, 1.45], [N.E6, 1.6], [N.D6, 1.75], [N.G6, 1.9]].forEach(([f, at]) => mbox(v, at, f, 0.055));
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => mbox(v, 2.1 + i * 0.02, f, 0.04));
        counterBell(v, 2.1, 0.06);
        v.tone({ at: 2.1, f: N.C3, dur: 1.3, vol: 0.06, type: "triangle", attack: 0.01 });
        flutter(v, 1.3, 12, 1.0, 0.03);
      } },
      { id: "bicycle-hooray", name: "Bicycle Hooray", desc: "The postal bicycle rings 'brring-brring!', Mabel squeaks 'eep-eep-eee!', and a glockenspiel runs up into a warm chord", play: (v) => {
        bikeBell(v, 0, 6, 0.022);
        bikeBell(v, 0.42, 7, 0.024);
        eep(v, 0.95, 1300, 0.04); eep(v, 1.1, 1450, 0.04); eep(v, 1.25, 1650, 0.045);
        [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => glock(v, 1.4 + i * 0.07, f, 0.04));
        thump(v, 1.85);
        [N.C4, N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 1.85 + i * 0.03, f, vol: 0.04, parts: INST.softBell, len: 1.3, wet: 0.5, lp: LP }));
        glock(v, 1.9, N.C7, 0.03);
        flutter(v, 1.9, 14, 1.0, 0.03);
      } },
    ],
  });
})();
