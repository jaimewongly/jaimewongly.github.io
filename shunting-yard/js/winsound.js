/* Shunting Yard win sound: "All Aboard". Timed to the show: a bell for each lamp on the station board, the signal's
 * click, Baba's toot-toot, chuffs that speed up as the train pulls out through the tunnel, a soft glass chord as the
 * countryside comes in, a little celesta tune while the train crosses it (the chuffs slowing), a second whistle, and
 * at the town station the brakes' sigh and a bell chord. WinSound.play(ctx, dest, gain, plan) plays it through WinFX
 * (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly. plan: seconds, made by app.js
 * (lamps, lampStep, n, signal, whistle, depart, fade, enter, whistle2, stop, end). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.45, lp: LP });
  const click = (v, at) => { v.tone({ at, f: 2300, dur: 0.03, vol: 0.05, type: "triangle", lp: 5000, attack: 0.001 }); v.noise({ at, f: 3600, dur: 0.02, vol: 0.04, q: 3 }); };
  // Choo-Choo Circuit's toy whistle, a little longer: CHOO-choo
  const toot = (v, at, k = 1) => [0, 0.28].forEach((d, i) => [N.A5, N.Db6].forEach((f) =>
    v.tone({ at: at + d, f, dur: i ? 0.42 : 0.2, vol: 0.05 * k, type: "triangle", lp: 2200, attack: 0.03, vib: [5.5, 5], wet: 0.25 })));
  const chuff = (v, at, strong, k = 1) => v.noise({ at, filter: "bandpass", f: strong ? 520 : 680, q: 0.8, dur: 0.11, vol: (strong ? 0.1 : 0.07) * k, attack: 0.012 });
  function glass(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    g.gain.setValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6];
  // the countryside tune: a happy little line in C, one note a beat
  const TUNE = [[N.E5, 0], [N.G5, 0.4], [N.A5, 0.8], [N.G5, 1.2], [N.E5, 1.6], [N.C5, 2.0], [N.D5, 2.4], [N.E5, 2.8], [N.G5, 3.4], [N.C6, 3.8], [N.A5, 4.2], [N.G5, 4.6]];

  const draw = (plan) => (v) => {
    // the lamps on the board, one bell each, climbing
    for (let k = 0; k < plan.n; k++) celesta(v, plan.lamps + k * plan.lampStep, PENTA[2 + k], 0.04, 1.1);
    click(v, plan.signal); click(v, plan.signal + 0.09);
    toot(v, plan.whistle);
    // pulling out: chuffs, slow then quick
    let t = plan.depart, gap = 0.36;
    for (let k = 0; t < plan.fade + 0.2; k++) { chuff(v, t, k % 2 === 0, t > plan.fade - 0.6 ? 0.6 : 1); t += gap; gap = Math.max(0.13, gap * 0.9); }
    [N.C4, N.G4, N.C5, N.E5].forEach((f, k) => glass(v, plan.fade + k * 0.05, f, 2.2, 0.012));
    // across the countryside: the tune, and chuffs that slow as the station comes near
    TUNE.forEach(([f, at]) => celesta(v, plan.enter + 0.2 + at, f, 0.034, 1.2));
    t = plan.enter; gap = 0.2;
    for (let k = 0; t < plan.stop - 0.2; k++) { chuff(v, t, k % 2 === 0, 0.8); t += gap; gap = Math.min(0.5, gap * 1.06); }
    toot(v, plan.whistle2, 0.9);
    // the stop: a soft brake hiss, a round thunk and a long sigh of steam, then a bell chord
    v.noise({ at: plan.stop - 0.5, filter: "bandpass", f: 3400, q: 1.6, dur: 0.4, vol: 0.025, attack: 0.06 });
    v.tone({ at: plan.stop, f: 170, dur: 0.18, vol: 0.09, attack: 0.004 });
    v.noise({ at: plan.stop + 0.03, filter: "bandpass", f: 1500, q: 0.7, dur: 1.1, vol: 0.04, attack: 0.1, wet: 0.2 });
    [N.C5, N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, plan.stop + 0.25 + k * 0.1, f, 0.035, 1.4));
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
