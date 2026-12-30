/* Clockwork Workshop win sound: "The Workshop Bell" (2026-12-29, replacing the cuckoo and its big low bell chord,
 * which Jaime found loud and jarring). Timed to the show: brass ratchet ticks while the crank turns twice (quickening,
 * then easing) over a soft rising run; then, the way a clock strikes the hour, the wall's clocks chime a four-note
 * quarter phrase (Westminster-style) on small, round chime bells; a soft knock as the brass workshop bell settles on
 * its chain; three warm strikes of that bell as its mallet taps it, with nothing on top of them; and quiet celesta
 * glints as sparkles run round the gears, kept clear of the strikes. Everything is soft-edged: slow-ish attacks, no
 * low hum partial, a low-pass on the bells.
 * WinSound.play(ctx, dest, gain, plan) plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose
 * stop() fades it out quickly. plan: seconds, made by app.js (turn, chime, drop, strikes, glints, end, clocks). */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 3600;   // the bells are low-passed: warm, never sharp
  // a small round chime bell: a clean fundamental, a soft octave and a faint shimmer, each a hair detuned
  // so it rings gently instead of buzzing
  const CHIME = [[1, 1, 2.2], [2, 0.32, 1.1], [3, 0.08, 0.5]];
  function chime(v, at, f, vol, len = 1) {
    CHIME.forEach(([r, a, d], i) => {
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.6, attack: 0.012, wet: 0.55, lp: LP });
      v.tone({ at, f: f * r + 0.7 + i * 0.4, dur: d * len * 0.9, vol: vol * a * 0.4, attack: 0.012, wet: 0.55, lp: LP });
    });
  }
  // the workshop bell: a warm brass bell, its strike softened (a small felt-tipped hammer), a gentle minor-third
  // colour and a slow beat; no sub-octave hum, which made the old chord boom
  const BELL = [[1, 1, 2.6], [1.19, 0.1, 1.4], [1.5, 0.12, 1.2], [2, 0.38, 1.4], [3, 0.08, 0.6]];
  function strike(v, at, f, vol) {
    BELL.forEach(([r, a, d], i) => {
      const beat = 0.5 + i * 0.3;
      v.tone({ at, f: f * r, dur: d, vol: vol * a * 0.55, attack: 0.01, wet: 0.6, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * 0.92, vol: vol * a * 0.45, attack: 0.01, wet: 0.6, lp: LP });
    });
    // the felt hammer's touch: a very soft, low thump
    v.noise({ at, f: 600, dur: 0.05, vol: vol * 0.25, q: 0.8, attack: 0.004 });
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const click = (v, at) => { v.tone({ at, f: 2600, dur: 0.03, vol: 0.045, type: "triangle", lp: 5000, attack: 0.001 }); v.noise({ at, f: 3800, dur: 0.02, vol: 0.035, q: 3 }); };

  const draw = (plan) => (v) => {
    // the crank turns twice: ratchet ticks that speed up and slow down with the eased turn
    const n = 28;
    for (let i = 0; i < n; i++) { const x = i / n, t = plan.turn * (x < 0.5 ? Math.sqrt(x / 2) : 1 - Math.sqrt((1 - x) / 2)); click(v, t); }
    // a little rising run under the turn, one note per half turn
    [N.C5, N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, 0.2 + k * 0.7, f, 0.024, 1));
    // the clocks strike: a quarter phrase on chime bells (E C D G, the first Westminster change), the wall's
    // other clocks joining in an octave up, a hair late, one per clock
    const phrase = [N.E5, N.C5, N.D5, N.G4];
    phrase.forEach((f, k) => chime(v, plan.chime + k * 0.36, f, 0.036, k === 3 ? 1.4 : 1));
    for (let k = 0; k < Math.min(3, plan.clocks || 1); k++) chime(v, plan.chime + 0.05 + k * 0.03, phrase[0] * 2, 0.012, 0.8);
    // the bell comes down on its chain and settles: one soft wooden knock (no metal rattle)
    v.tone({ at: plan.drop + 0.75, f: 150, to: 110, dur: 0.12, vol: 0.035, type: "triangle", lp: 800, attack: 0.004 });
    // three warm strikes of the workshop bell, as for three o'clock; the last one rings longest
    (plan.strikes || []).forEach((t, k) => strike(v, t, N.G4, k === 2 ? 0.05 : 0.044));
    // glints round the gears: quiet celesta notes, kept clear of the bell so the three strikes stand alone
    const strikes = plan.strikes || [];
    for (let i = 0; i < 10; i++) {
      const t = plan.glints + i * 0.32;
      if (strikes.some((s) => t > s - 0.15 && t < s + 0.45)) continue;
      celesta(v, t, PENTA[(i * 3) % PENTA.length], 0.02, 0.9);
    }
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
