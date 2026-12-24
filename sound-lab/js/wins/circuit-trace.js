/* Circuit Trace (circuit-trace): win screen. "Now" copies js/sound.js:win ("Power On") as it is in the game today.
 * The game is a little green circuit board: when every trace is drawn the power comes on, a glow runs along
 * the traces and the LEDs light up and grin. Its sounds are chiptune (square tune, triangle bass) in C major,
 * so the new options keep that, and add a real power-up surge, drums and a big glowing chord on top. */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // a chiptune note: a square wave through a soft lowpass
  const chip = (v, at, f, dur, vol, lp) => v.tone({ at, f, dur, vol, type: "square", lp: lp || 2800, attack: 0.004, wet: 0.15 });
  // a chiptune bass note: a round triangle
  const bass = (v, at, f, dur, vol) => v.tone({ at, f, dur, vol, type: "triangle", attack: 0.004 });
  // a kick drum: a quick falling thump
  const kick = (v, at, vol) => { v.tone({ at, f: 150, to: 45, glide: 0.12, dur: 0.24, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 300, dur: 0.04, vol: vol * 0.5, attack: 0.001 }); };
  // a snare: a burst of mid noise with a little body
  const snare = (v, at, vol) => { v.noise({ at, f: 1900, q: 0.7, dur: 0.12, vol, attack: 0.001 }); v.tone({ at, f: 220, to: 160, dur: 0.08, vol: vol * 0.5, type: "triangle", attack: 0.002 }); };
  // a crash cymbal, kept soft at the top
  const crash = (v, at, vol) => { v.noise({ at, filter: "highpass", f: 4500, dur: 1.4, vol, wet: 0.45, attack: 0.002 }); v.noise({ at, f: 3000, q: 0.6, dur: 0.5, vol: vol * 0.5, attack: 0.002 }); };
  // an LED popping on: a little glockenspiel ping
  const led = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.05, parts: INST.glock, wet: 0.35 });
  // electric sparks: a crackle of tiny high clicks (a fixed pattern, so every play is the same)
  const sparks = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) { const t = at + span * (((i * 7919) % 1000) / 1000); v.noise({ at: t, f: 3200 + ((i * 617) % 2600), dur: 0.006 + ((i * 13) % 8) / 1000, vol: vol * (0.5 + ((i * 29) % 50) / 100), q: 1.2, attack: 0.001, wet: 0.2 }); } };

  // a held note that really swells and holds (the lab's tone only fades): oscillators a few cents apart,
  // through a lowpass that can open up as it swells
  function held(v, o) {
    const c = v.ctx, t = v.t0 + o.at, end = t + o.dur, a = o.attack || 0.2, r = o.release || 0.6;
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(o.lp || 2000, t);
    if (o.lpTo) lp.frequency.exponentialRampToValueAtTime(o.lpTo, t + (o.lpGlide || a));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + a);
    g.gain.setValueAtTime(o.vol, Math.max(t + a, end - r));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    (o.det || [-6, 6]).forEach((cents) => {
      const osc = c.createOscillator();
      osc.type = o.type || "sawtooth";
      osc.frequency.setValueAtTime(o.f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || a));
      osc.detune.value = cents;
      osc.connect(lp); osc.start(t); osc.stop(end + 0.05);
    });
    lp.connect(g); v.out(g, o.wet == null ? 0.35 : o.wet);
  }

  // the game's note names (its own little helper, kept as it is)
  const GN = (name) => { const [, l, o] = name.match(/([A-G]#?)(\d)/); return 440 * Math.pow(2, (["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(l) - 9) / 12 + (o - 4)); };

  window.SL_WINS.push({
    id: "circuit-trace", name: "Circuit Trace", emoji: "🔌",
    note: "When the last trace is drawn, the power comes on: a glow runs along every trace and the LEDs light up and grin. The new options keep the game's chiptune sound and make it bigger: a real power-up surge, drums, sparks and a big glowing chord.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "Power On: a bouncy chiptune tune over a walking bass, ending on a bright C chord", play: (v) => {
        const B = 0.16;
        const tune = [["G5", 0, 2], ["E5", 2, 1], ["G5", 3, 1], ["C6", 4, 2], ["B5", 6, 1], ["C6", 7, 1],
          ["A5", 8, 2], ["F5", 10, 1], ["A5", 11, 1], ["D6", 12, 2], ["C6", 14, 1], ["B5", 15, 1],
          ["C6", 16, 1], ["E6", 17, 1], ["G6", 18, 2]];
        const walk = [["C4", 0], ["G4", 2], ["E4", 4], ["G4", 6], ["F3", 8], ["C4", 10], ["G3", 12], ["D4", 14], ["C4", 16], ["G4", 18]];
        for (const [n, at, len] of tune) v.tone({ at: at * B, f: GN(n), dur: len * B * 0.85, vol: 0.075, type: "square", lp: 2800, attack: 0.004, wet: 0.15 });
        for (const [n, at] of walk) v.tone({ at: at * B, f: GN(n), dur: B * 1.7, vol: 0.09, type: "triangle", attack: 0.004 });
        for (const n of ["C5", "E5", "G5", "C6"]) v.tone({ at: 20 * B, f: GN(n), dur: 1.1, vol: 0.055, type: "triangle", attack: 0.005, wet: 0.3 });
        v.tone({ at: 20 * B, f: GN("E6"), dur: 0.8, vol: 0.035, type: "square", lp: 3000, attack: 0.005, wet: 0.3 });
        v.tone({ at: 20 * B, f: GN("C3"), dur: 1.0, vol: 0.08, type: "triangle", attack: 0.005 });
      } },

      { id: "full-power", name: "Full Power", desc: "The board charges up with a rising whir and crackling sparks, then BOOM: a big chord, a racing arpeggio and the LEDs pinging on", play: (v) => {
        // the charge: a whir that climbs, with a hum of current under it and sparks crackling
        held(v, { at: 0, f: N.C2, to: N.C5, glide: 0.9, dur: 1.0, vol: 0.03, type: "square", det: [0, 9], lp: 700, lpTo: 2600, lpGlide: 0.9, attack: 0.7, release: 0.08, wet: 0.2 });
        held(v, { at: 0, f: N.C3, to: N.C6, glide: 0.9, dur: 1.0, vol: 0.03, type: "triangle", det: [0], lp: 4000, attack: 0.7, release: 0.08, wet: 0.2 });
        v.noise({ at: 0, f: 200, to: 2400, glide: 0.9, dur: 0.95, vol: 0.05, q: 1.5, attack: 0.7 });
        sparks(v, 0.25, 26, 0.65, 0.035);
        // BOOM: the power comes on
        const hit = 0.95;
        kick(v, hit, 0.2); crash(v, hit, 0.07);
        bass(v, hit, N.C2, 1.6, 0.11);
        ["C4", "E4", "G4", "C5"].forEach((n) => held(v, { at: hit, f: N[n], dur: 2.3, vol: 0.016, lp: 1200, lpTo: 3200, lpGlide: 0.4, attack: 0.05, release: 1.4, wet: 0.45 }));
        // a racing chiptune arpeggio up two octaves
        ["C5", "E5", "G5", "C6", "E6", "G6", "C7"].forEach((n, i) => chip(v, hit + 0.05 + i * 0.065, N[n], 0.12, 0.045));
        // the LEDs pop on, one by one, then the last one rings
        [["E6", 1.6], ["G6", 1.75], ["C7", 1.9], ["E7", 2.05]].forEach(([n, at]) => led(v, at, N[n], 0.045));
        v.bell({ at: 2.2, f: N.C6, vol: 0.06, parts: INST.softBell, len: 1.3, wet: 0.5 });
        chip(v, 2.2, N.C6, 0.5, 0.03, 2400);
      } },

      { id: "power-anthem", name: "Power-On Anthem", desc: "A heroic chiptune fanfare, 'ta-ta-ta-taaa', with a harmony, drums and a snare roll into a big shining chord", play: (v) => {
        const E = 0.13;   // one eighth note
        const tune = [["G5", 0, 1], ["G5", 1, 1], ["G5", 2, 1], ["C6", 3, 3], ["A5", 6, 1], ["B5", 7, 1], ["C6", 8, 1], ["D6", 9, 1], ["E6", 10, 2], ["D6", 12, 1], ["E6", 13, 1]];
        const harm = [["E5", 0, 1], ["E5", 1, 1], ["E5", 2, 1], ["E5", 3, 3], ["F5", 6, 1], ["G5", 7, 1], ["A5", 8, 1], ["B5", 9, 1], ["C6", 10, 2], ["B5", 12, 1], ["C6", 13, 1]];
        for (const [n, at, len] of tune) chip(v, at * E, N[n], len * E * 0.9, 0.06);
        for (const [n, at, len] of harm) chip(v, at * E, N[n], len * E * 0.85, 0.032, 2200);
        [["C3", 0], ["C4", 1], ["C3", 2], ["G3", 3], ["G2", 4.5], ["F3", 6], ["F3", 7], ["G3", 8], ["G3", 9], ["C3", 10], ["E3", 11], ["G3", 12], ["B3", 13]]
          .forEach(([n, at]) => bass(v, at * E, N[n], E * 1.4, 0.1));
        [0, 3, 6, 8, 10].forEach((at) => kick(v, at * E, 0.15));
        [2, 4.5, 7, 9].forEach((at) => snare(v, at * E, 0.06));
        for (let x = 12; x < 14; x += 0.25) snare(v, x * E, 0.025 + 0.03 * (x - 12) / 2);   // a snare roll into the top
        // the top: a big C chord, chip and warm together, a crash and the LEDs twinkling up
        const top = 14 * E;
        kick(v, top, 0.2); crash(v, top, 0.075);
        chip(v, top, N.G6, 0.9, 0.05);
        ["C5", "E5", "G5"].forEach((n) => chip(v, top, N[n], 0.8, 0.028, 2400));
        ["C4", "G4", "C5", "E5"].forEach((n) => held(v, { at: top, f: N[n], dur: 1.8, vol: 0.014, lp: 1500, lpTo: 3000, lpGlide: 0.3, attack: 0.04, release: 1.1, wet: 0.45 }));
        bass(v, top, N.C2, 1.4, 0.11);
        ["C6", "E6", "G6", "C7", "E7"].forEach((n, i) => led(v, top + 0.12 + i * 0.07, N[n], 0.04));
      } },

      { id: "spark-and-glow", name: "Spark and Glow", desc: "A zap and a crackle of sparks, then a warm synth chord swells up like the glow running along the traces, with the LEDs chiming", play: (v) => {
        // the zap: a quick electric zip down, a snap and a crackle
        v.tone({ at: 0, f: 3200, to: 260, glide: 0.18, dur: 0.22, vol: 0.04, type: "square", lp: 3000, attack: 0.002 });
        v.noise({ at: 0, filter: "highpass", f: 3000, dur: 0.06, vol: 0.07, attack: 0.001 });
        sparks(v, 0.04, 22, 0.5, 0.04);
        kick(v, 0.05, 0.12);
        // the glow: a warm chord that swells and brightens as it runs along the traces (C, add the ninth)
        ["C3", "G3", "C4", "E4", "G4", "D5"].forEach((n, i) => held(v, { at: 0.2 + i * 0.03, f: N[n], dur: 3.0, vol: i < 2 ? 0.02 : 0.013, lp: 350, lpTo: 3000, lpGlide: 1.1, attack: 1.0, release: 1.3, wet: 0.5 }));
        v.noise({ at: 0.2, f: 600, to: 3000, glide: 1.1, dur: 1.4, vol: 0.025, q: 0.8, attack: 0.9, wet: 0.5 });   // a soft rush of current
        // the LEDs light along the traces: a chiming run up, then a sparkle on the top
        ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6"].forEach((n, i) => led(v, 0.45 + i * 0.09, N[n], 0.038));
        const top = 1.35;
        bass(v, top, N.C2, 1.6, 0.1);
        kick(v, top, 0.14);
        v.bell({ at: top, f: N.C6, vol: 0.07, parts: INST.softBell, len: 1.5, wet: 0.55 });
        v.bell({ at: top + 0.02, f: N.E6, vol: 0.045, parts: INST.softBell, len: 1.3, wet: 0.55 });
        v.bell({ at: top + 0.04, f: N.G6, vol: 0.04, parts: INST.softBell, len: 1.2, wet: 0.55 });
        ["G6", "C7", "E7"].forEach((n, i) => chip(v, top + 0.3 + i * 0.1, N[n], 0.08, 0.025, 3200));
      } },
    ],
  });
})();
