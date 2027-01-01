/* Best in Show win sound: "County Fair", a warm crowd and a little brass, timed to the show: a soft wooden step as each
 * thing joins the line-up (a few polite claps with each), the crowd warming up as the champion takes the stage, a short
 * cheerful fairground "ta-da" as the prize goes on with the applause swelling under it, one or two light "woo" cheers,
 * and the applause fading away (about 2 s of it at full). Everything is synthesized: claps are a dense wash of short randomised
 * noise bursts, the fanfare is a few filtered saw-wave horns.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js); WinSound.chime(...) is the small
 * version for the win card. plan: seconds, from js/app.js (beats: one per arrival, champAt, prizeAt, end). */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const step = (v, at) => { v.noise({ at, f: 1800, dur: 0.03, vol: 0.016, q: 2, attack: 0.001 }); v.noise({ at, f: 420, filter: "lowpass", dur: 0.05, vol: 0.02, q: 0.7, attack: 0.002 }); };
  // one hand clap: a very short band-passed noise burst, each with its own centre pitch and Q so no two match
  const clap = (v, at, vol) => v.noise({ at, f: rnd(1000, 3500), dur: rnd(0.008, 0.025), vol, q: rnd(0.7, 2.4), attack: 0.0008, wet: Math.random() < 0.3 ? 0.15 : 0 });
  // applause from t0 to t1: a dense wash. Claps arrive at random (a Poisson crowd) at up to `peak` per second, the rate
  // swelling in smoothly to the peak moment `pk` and tailing off by t1; each clap has its own random gain (and now and
  // then a quick double clap); under them a soft continuous filtered-noise bed stands for the crowd.
  function applause(v, t0, pk, t1, vol, peakRate) {
    const env = (t) => (t < pk ? Math.sin(((t - t0) / (pk - t0)) * Math.PI / 2) : Math.pow(Math.cos(((t - pk) / (t1 - pk)) * Math.PI / 2), 2));
    let t = t0;
    while (t < t1) {
      const d = env(t);
      t += -Math.log(1 - Math.random()) / Math.max(4, peakRate * d);   // random gaps, shorter as the crowd warms up
      if (t >= t1) break;
      const g = vol * (0.25 + 0.75 * d) * Math.pow(Math.random(), 1.6);
      clap(v, t, g);
      if (Math.random() < 0.15) clap(v, t + rnd(0.012, 0.03), g * 0.7);
    }
    const bed = (f, q, k) => v.noise({ at: t0, f, dur: t1 - t0, vol: vol * k, q, attack: (pk - t0) * 0.95, wet: 0.2 });
    bed(1500, 0.35, 1.6); bed(2800, 0.5, 0.8);
  }
  // a fairground horn: two slightly detuned saws through a warm low-pass, with a brass-like swell in the attack
  function horn(v, at, f, dur, vol) {
    vol *= 0.7;
    v.tone({ at, f, type: "sawtooth", dur, vol, attack: 0.03, lp: 1500, lpq: 1, wet: 0.16, vib: dur > 0.4 ? [5.2, f * 0.004] : null });
    v.tone({ at, f: f * 1.004, type: "sawtooth", dur, vol: vol * 0.7, attack: 0.04, lp: 1100, wet: 0.16 });
    v.tone({ at, f: f / 2, type: "triangle", dur, vol: vol * 0.5, attack: 0.03, lp: 700 });
  }
  // "ta-da-da-DAA!": three quick notes and a held chord (C major)
  function fanfare(v, at, long) {
    const q = 0.13;
    horn(v, at, N.G4, q * 1.1, 0.02); horn(v, at + q, N.G4, q * 1.1, 0.02); horn(v, at + 2 * q, N.C5, q * 1.2, 0.022);
    const t = at + 3 * q, len = long ? 1.15 : 0.7;
    [N.C4, N.E4, N.G4, N.C5].forEach((f, i) => horn(v, t, f, len, i === 3 ? 0.024 : 0.02));
    horn(v, t, N.E5, len * 0.9, 0.012);
  }
  // a light "woo": a soft breathy voice sliding up, formant-ish low-pass, with a touch of vibrato and breath
  function woo(v, at, f, vol) {
    v.tone({ at, f, to: f * 1.45, glide: 0.3, type: "triangle", dur: 0.5, vol, attack: 0.07, lp: 1100, wet: 0.25, vib: [6, f * 0.012] });
    v.tone({ at, f: f * 2, to: f * 2.9, glide: 0.3, type: "sine", dur: 0.4, vol: vol * 0.3, attack: 0.08, lp: 1800, wet: 0.25 });
    v.noise({ at, f: 1500, dur: 0.45, vol: vol * 0.25, q: 1.5, attack: 0.09, wet: 0.2 });
  }
  const draw = (plan) => (v) => {
    // the line-up: a wooden step each, with a few polite claps from the onlookers
    plan.beats.forEach((t, i) => {
      step(v, t - 0.08);
      applause(v, t, t + 0.22, t + 0.6, 0.008, 14);
    });
    // the champion takes the stage: the crowd warms up and swells to the prize
    applause(v, plan.champAt - 0.15, plan.prizeAt + 0.5, plan.prizeAt + 2.3, 0.1, 55);
    // the prize goes on: the fanfare, then a couple of cheers
    fanfare(v, plan.prizeAt, true);
    woo(v, plan.prizeAt + 0.75, 430, 0.02);
    woo(v, plan.prizeAt + 1.15, 520, 0.016);
  };
  // the win card's small version: a quick ta-da and a short burst of hands
  const drawChime = (v) => { fanfare(v, 0, false); applause(v, 0.1, 0.5, 1.4, 0.07, 45); };
  const api = window.WinFX.play;
  return {
    play: (ctx, dest, gain, plan) => api(ctx, dest, draw(plan), gain),
    chime: (ctx, dest, gain) => api(ctx, dest, drawChime, gain),
    applause: (ctx, dest, gain, t0, pk, t1, vol, rate) => api(ctx, dest, (v) => applause(v, t0, pk, t1, vol, rate), gain),
  };
})();
