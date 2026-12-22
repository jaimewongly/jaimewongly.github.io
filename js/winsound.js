/* Win sound: "Full Power", Jaime's pick in the Sound Lab (sound-lab/js/wins/circuit-trace.js),
 * copied as it is with the helpers it uses. It plays through WinFX (js/winfx.js) into the game's
 * own output, so mute and volume apply.  WinSound.play(ctx, dest, gain) -> handle (.stop()). */
window.WinSound = (() => {
  "use strict";
  const { N, INST } = window.WinFX;
  // a chiptune note: a square wave through a soft lowpass
  const chip = (v, at, f, dur, vol, lp) => v.tone({ at, f, dur, vol, type: "square", lp: lp || 2800, attack: 0.004, wet: 0.15 });
  // a chiptune bass note: a round triangle
  const bass = (v, at, f, dur, vol) => v.tone({ at, f, dur, vol, type: "triangle", attack: 0.004 });
  // a kick drum: a quick falling thump
  const kick = (v, at, vol) => { v.tone({ at, f: 150, to: 45, glide: 0.12, dur: 0.24, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 300, dur: 0.04, vol: vol * 0.5, attack: 0.001 }); };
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

  const fn = (v) => {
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
  };

  return { play: (ctx, dest, gain) => window.WinFX.play(ctx, dest, fn, gain) };
})();
