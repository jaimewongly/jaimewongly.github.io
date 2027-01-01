/* Best in Show win sound: "County Fair", a warm crowd and a little brass, timed to the show: a soft wooden step as each
 * thing joins the line-up (a few polite claps with each), the crowd warming up as the champion takes the stage, a short
 * cheerful fairground "ta-da" as the prize goes on with the applause swelling under it, one or two light "woo" cheers,
 * and the applause fading away (about 2 s of it at full). Everything is synthesized: claps are many short randomised
 * noise bursts, the fanfare is a few filtered saw-wave horns.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js); WinSound.chime(...) is the small
 * version for the win card. plan: seconds, from js/app.js (beats: one per arrival, champAt, prizeAt, end). */
window.WinSound = (function () {
  "use strict";
  const { N } = window.WinFX;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const step = (v, at) => { v.noise({ at, f: 1800, dur: 0.03, vol: 0.016, q: 2, attack: 0.001 }); v.noise({ at, f: 420, filter: "lowpass", dur: 0.05, vol: 0.02, q: 0.7, attack: 0.002 }); };
  // one hand clap: a tiny band of noise with a sharp start; a little room on some so the crowd has depth
  const clap = (v, at, vol) => v.noise({ at, f: rnd(1300, 2900), dur: rnd(0.014, 0.034), vol, q: rnd(0.6, 1.4), attack: 0.001, wet: Math.random() < 0.4 ? 0.3 : 0 });
  // applause from t0 to t1: claps per second rise to a peak at `peak` then fall away; peak loudness `vol`
  function applause(v, t0, peak, t1, vol, rate) {
    const dens = (t) => (t < peak ? (t - t0) / (peak - t0) : Math.max(0, 1 - (t - peak) / (t1 - peak)));
    for (let t = t0; t < t1; t += 0.012) {
      const d = dens(t);
      if (Math.random() < d * d * rate * 0.012 + d * rate * 0.004) clap(v, t + rnd(0, 0.012), vol * (0.3 + 0.7 * d) * rnd(0.4, 1));
    }
    // the soft roar underneath the individual claps
    v.noise({ at: t0, f: 1700, dur: t1 - t0, vol: vol * 0.22, q: 0.4, attack: (peak - t0) * 0.9, wet: 0.25 });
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
      for (let k = 0; k < 2 + (i % 2); k++) clap(v, t + rnd(0, 0.25), 0.012);
    });
    // the champion takes the stage: the crowd warms up and swells to the prize
    applause(v, plan.champAt - 0.15, plan.prizeAt + 0.5, plan.prizeAt + 2.3, 0.07, 110);
    // the prize goes on: the fanfare, then a couple of cheers
    fanfare(v, plan.prizeAt, true);
    woo(v, plan.prizeAt + 0.75, 430, 0.02);
    woo(v, plan.prizeAt + 1.15, 520, 0.016);
  };
  // the win card's small version: a quick ta-da and a short burst of hands
  const drawChime = (v) => { fanfare(v, 0, false); applause(v, 0.1, 0.5, 1.4, 0.04, 90); };
  const api = window.WinFX.play;
  return {
    play: (ctx, dest, gain, plan) => api(ctx, dest, draw(plan), gain),
    chime: (ctx, dest, gain) => api(ctx, dest, drawChime, gain),
  };
})();
