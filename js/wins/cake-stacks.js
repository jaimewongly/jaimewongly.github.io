/* Cake Stacks (cake-stacks): win screen. "Now" copies js/sound.js:win as it is in the game today
 * (four triangle notes up a C chord and a high E), through the game's own output chain.
 * The game is a cafe counter: a butter awning, a lavender tablecloth and sprinkles wallpaper, with
 * customers counting the cakes they can see. Its notes climb a soft C major scale as cakes get taller.
 * So the new options are a cafe celebration: the counter bell, cakes landing tier by tier with a
 * cherry on top, and a little party with blowers and confetti. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's output chain today: master 0.0988, a 4.8 kHz lowpass, a gentle compressor, a safety limiter
  function chain(v) {
    const c = v.ctx, m = c.createGain(), lp = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(), out = c.createGain();
    m.gain.value = 0.0988; lp.type = "lowpass"; lp.frequency.value = 4800;
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    m.connect(lp).connect(comp).connect(lim).connect(out); v.out(out);
    return m;
  }
  // the game's note(freq, at, len, vol, type), as it is
  function gameNote(v, m, freq, at, len, vol, type) {
    const c = v.ctx, t = v.t0 + at, o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(m); o.start(t); o.stop(t + len + 0.02);
  }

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
  // the counter's service bell: a bright little dome bell, struck with a tap ("ding!")
  const SERVICE = [[1, 1, 1.6], [1.004, 0.8, 1.5], [2.71, 0.4, 0.6], [2.716, 0.3, 0.55], [5.1, 0.15, 0.2], [8.2, 0.06, 0.08]];
  const ding = (v, at, f, vol) => { v.bell({ at, f, vol, parts: SERVICE, wet: 0.45, attack: 0.001 }); v.noise({ at, filter: "highpass", f: 5000, dur: 0.015, vol: vol * 0.6, attack: 0.001 }); };
  // a cake tier landing: a soft, round, spongy thump
  const plop = (v, at, f, vol) => { v.tone({ at, f: f * 1.5, to: f, glide: 0.05, dur: 0.16, vol, attack: 0.003, lp: 900 }); v.noise({ at, filter: "lowpass", f: 700, dur: 0.07, vol: vol * 0.5, attack: 0.002 }); };
  // a brass note: two sawtooths a hair apart through a soft lowpass, with a little vibrato
  const brass = (v, at, f, dur, vol) => { for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2200, vib: [5.5, 2.5], wet: 0.25 }); };
  // a party blower: a reedy squawk that unrolls up in pitch, with a buzz
  const blower = (v, at, f, vol) => {
    v.tone({ at, f, to: f * 1.33, glide: 0.18, dur: 0.42, vol, type: "sawtooth", lp: 1800, attack: 0.02, vib: [16, f * 0.02] });
    v.tone({ at, f: f * 1.005, to: f * 1.34, glide: 0.18, dur: 0.4, vol: vol * 0.6, type: "square", lp: 1400, attack: 0.02 });
    v.noise({ at, f: 1600, dur: 0.12, vol: vol * 0.6, q: 1, attack: 0.01 });
  };
  // confetti: a crackling burst of tiny pops (a fixed pattern, so every play is the same)
  const confetti = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 7919) % 1000) / 1000); v.noise({ at: t, f: 1800 + ((i * 431) % 2400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 0.7, attack: 0.001, wet: 0.25 }); } };
  const snareRoll = (v, at, len, vol) => { for (let x = 0, i = 0; x < len; x += 0.032, i++) { const k = x / len; v.noise({ at: at + x, f: 2600 + (i % 2) * 400, q: 0.8, dur: 0.05, vol: vol * (0.25 + 0.75 * k * k) }); } };
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.3, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 160, dur: 0.25, vol: vol * 1.8, attack: 0.002 }); };

  window.SL_WINS.push({
    id: "cake-stacks", name: "Cake Stacks", emoji: "🎂",
    note: "The last cake goes on the counter and every customer is happy. Today it plays a short placeholder. The new options are a cafe celebration: the counter bell and a marimba run, cakes landing tier by tier with a cherry on top, and a party with blowers and confetti.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Four soft triangle notes up a C chord, then a high note", play: (v) => {
        const m = chain(v);
        [523, 659, 784, 1047].forEach((f, i) => gameNote(v, m, f, i * 0.11, 0.35, 0.7, "triangle"));
        gameNote(v, m, 1319, 0.48, 0.5, 0.4);
      } },

      { id: "order-up", name: "Order Up!", desc: "Ding-ding! on the counter bell, a bouncy marimba run up the scale, then a brassy 'ta-daaa' with bells ringing", play: (v) => {
        ding(v, 0, N.A6, 0.06); ding(v, 0.16, N.A6, 0.06);
        // the marimba runs up, two notes a step, like a tower of cakes going up
        ["C5", "E5", "G5", "C6", "D6", "E6", "G6"].forEach((n, i) => { v.bell({ at: 0.4 + i * 0.07, f: N[n], vol: 0.07, parts: INST.marimba, wet: 0.3 }); v.bell({ at: 0.4 + i * 0.07, f: N[n] / 2, vol: 0.04, parts: INST.marimba, wet: 0.3 }); });
        // ta-daaa: a short pickup and a held brass chord
        const top = 0.95;
        [["G4", 0, 0.12], ["C5", 0.14, 0.9]].forEach(([n, at, d]) => { brass(v, top + at, N[n], d, 0.028); brass(v, top + at, N[n] * 1.26, d, 0.02); });
        ["C4", "G4"].forEach((n) => brass(v, top + 0.14, N[n], 1.0, 0.02));
        v.tone({ at: top + 0.14, f: N.C3, dur: 1.2, vol: 0.09, type: "triangle", attack: 0.004 });
        crash(v, top + 0.14, 0.045);
        // bells ringing out over it
        [N.C6, N.E6, N.G6].forEach((f, i) => rbell(v, top + 0.2 + i * 0.07, f, 0.032, 0.8));
        rbell(v, top + 0.5, N.C5, 0.05, 1.0);
        ding(v, top + 1.0, N.C7, 0.035);
      } },

      { id: "tier-by-tier", name: "Tier by Tier", desc: "Six cake tiers land, plop, plop, each a step higher with a music-box note, then the cherry goes on top, plink!, and everything sparkles", play: (v) => {
        const notes = ["C5", "D5", "E5", "F5", "G5", "A5"];
        notes.forEach((n, i) => {
          const at = i * 0.17;
          plop(v, at, 140 + i * 18, 0.1);
          v.bell({ at: at + 0.01, f: N[n], vol: 0.07, parts: INST.musicBox, wet: 0.35 });
        });
        // a breath, then the cherry: a springy little bounce and a bright plink
        const cherry = 1.15;
        v.tone({ at: cherry - 0.12, f: N.C6, to: N.C7, glide: 0.1, dur: 0.12, vol: 0.025, attack: 0.01 });
        rbell(v, cherry, N.C7, 0.05, 0.7);
        v.bell({ at: cherry, f: N.C6, vol: 0.08, parts: INST.musicBox, wet: 0.45 });
        // everything sparkles: a twinkly run down, a warm chord and a soft low bell
        ["G6", "E6", "D6", "C6", "G5", "E5"].forEach((n, i) => v.bell({ at: cherry + 0.15 + i * 0.06, f: N[n], vol: 0.04, parts: INST.celesta, wet: 0.5 }));
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: cherry + 0.5 + i * 0.03, f, vol: 0.045, parts: INST.softBell, len: 1.4, wet: 0.55 }));
        v.tone({ at: cherry + 0.5, f: N.C3, dur: 1.4, vol: 0.08, type: "triangle", attack: 0.005 });
        rbell(v, cherry + 0.5, N.C4, 0.05, 1.1);
      } },

      { id: "party-time", name: "Party Time", desc: "A snare roll, a big brassy chord and a cymbal, party blowers squawking, a pop of confetti and a celesta tune", play: (v) => {
        snareRoll(v, 0, 0.6, 0.06);
        const hit = 0.6;
        crash(v, hit, 0.06);
        ["C4", "E4", "G4", "C5"].forEach((n) => brass(v, hit, N[n], 0.9, 0.022));
        v.tone({ at: hit, f: N.C3, dur: 1.0, vol: 0.09, type: "triangle", attack: 0.004 });
        // the party blowers, one after another
        blower(v, hit + 0.2, 520, 0.03); blower(v, hit + 0.38, 660, 0.026); blower(v, hit + 0.55, 590, 0.026);
        confetti(v, hit + 0.15, 32, 0.9, 0.06);
        // a cheerful celesta tune to finish, landing on a ringing chord
        [["E6", 0.75], ["G6", 0.88], ["E6", 1.0], ["C6", 1.12], ["D6", 1.25], ["E6", 1.38], ["C6", 1.55]].forEach(([n, at]) => v.bell({ at: hit + at, f: N[n], vol: 0.05, parts: INST.celesta, len: 1.2, wet: 0.45 }));
        [N.C5, N.E5, N.G5].forEach((f) => v.bell({ at: hit + 1.55, f, vol: 0.04, parts: INST.softBell, len: 1.3, wet: 0.5 }));
        v.tone({ at: hit + 1.55, f: N.C3, dur: 1.2, vol: 0.08, type: "triangle", attack: 0.005 });
        rbell(v, hit + 1.55, N.C6, 0.035, 1.0);
      } },
    ],
  });
})();
