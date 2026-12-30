/* Clockwork Workshop win sound: "Every Clock Strikes". Timed to the show: brass ratchet ticks while the crank turns
 * twice (quickening, then easing), every clock striking together on a bell chord, a wooden rattle as the cuckoo clock
 * drops in on its chain, a soft click as its doors open, three "cu-ckoo" calls (two soft wooden flute notes, a third
 * apart), celesta glints as sparkles run round the gears, and a last bell. WinSound.play(ctx, dest, gain, plan)
 * plays it through WinFX (house/js/winfx.js) and returns WinFX's handle, whose stop() fades it out quickly.
 * plan: seconds, made by app.js (turn, chime, drop, doors, cuckoos, glints, end, clocks). Built on Orbit Cipher's. */
window.WinSound = (function () {
  "use strict";
  const { N, INST } = window.WinFX;
  const LP = 6000;
  // a real bell (Stained Glass's): each partial comes as a pair a hair apart, so it beats as a struck bell does
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  function rbell(v, at, f, vol, len) {
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
  }
  // a long stretch of filtered noise: the dome's rumble and the shooting star's whoosh
  function wash(v, o) {
    const c = v.ctx, t = v.t0 + (o.at || 0), dur = o.dur;
    const n = Math.ceil(c.sampleRate * (dur + 0.1)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf;
    f.type = o.filter || "bandpass"; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack || 0.01));
    g.gain.setValueAtTime(o.vol, t + Math.max(o.attack || 0.01, dur - (o.rel || dur * 0.4)));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g); v.out(g, o.wet || 0);
    src.start(t); src.stop(t + dur + 0.05);
  }
  // a held glassy note (sine with a slow swell)
  function glass(v, at, f, dur, vol) {
    const c = v.ctx, t = v.t0 + at, g = c.createGain(), o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    g.gain.setValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); v.out(g, 0.6); o.start(t); o.stop(t + dur + 0.05);
  }
  const celesta = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.celesta, len: len || 1, wet: 0.5, lp: LP });
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const click = (v, at) => { v.tone({ at, f: 2600, dur: 0.03, vol: 0.05, type: "triangle", lp: 5000, attack: 0.001 }); v.noise({ at, f: 3800, dur: 0.02, vol: 0.04, q: 3 }); };

  // the cuckoo's call: two round flute-like notes, a falling major third, with a breathy start
  function cuckooCall(v, at, vol) {
    [[N.E6, 0, 0.2], [N.C6, 0.24, 0.32]].forEach(([f, d, len]) => {
      v.tone({ at: at + d, f, dur: len, vol, attack: 0.02, wet: 0.35, lp: 3000 });
      v.tone({ at: at + d, f: f * 2, dur: len * 0.6, vol: vol * 0.12, attack: 0.02, wet: 0.35, lp: 4000 });
      v.noise({ at: at + d, f: f * 1.2, dur: 0.05, vol: vol * 0.25, q: 2, attack: 0.008 });
    });
  }
  const draw = (plan) => (v) => {
    // the crank turns twice: ratchet ticks that speed up and slow down with the eased turn
    const n = 28;
    for (let i = 0; i < n; i++) { const x = i / n, t = plan.turn * (x < 0.5 ? Math.sqrt(x / 2) : 1 - Math.sqrt((1 - x) / 2)); click(v, t); }
    // a little rising run under the turn, one note per half turn
    [N.C5, N.E5, N.G5, N.C6].forEach((f, k) => celesta(v, 0.2 + k * 0.7, f, 0.024, 1));
    // every clock strikes twelve together: a big bell chord and one high bell per clock, a hair apart
    rbell(v, plan.chime, N.C5, 0.05, 1.4);
    [N.E5, N.G5, N.C6].forEach((f, k) => rbell(v, plan.chime + 0.03 * k, f, 0.028, 1.1));
    for (let k = 0; k < Math.min(4, plan.clocks || 1); k++) celesta(v, plan.chime + 0.08 + k * 0.07, PENTA[5 + k], 0.03, 1.2);
    // the cuckoo clock comes down on its chain: a soft wooden rattle, then a knock as it lands
    for (let t = 0; t < 0.7; t += 0.09) v.noise({ at: plan.drop + t, f: 1800, dur: 0.03, vol: 0.03, q: 2.5 });
    v.tone({ at: plan.drop + 0.75, f: 140, to: 100, dur: 0.14, vol: 0.06, type: "triangle", lp: 900, attack: 0.003 });
    // the doors open: a small wooden click
    click(v, plan.doors);
    // cu-ckoo, three times
    plan.cuckoos.forEach((t) => cuckooCall(v, t + 0.05, 0.05));
    // glints round the gears: celesta notes climbing
    for (let i = 0; i < 10; i++) celesta(v, plan.glints + i * 0.32, PENTA[(i * 3) % PENTA.length], 0.026, 0.9);
    // one last soft bell
    rbell(v, plan.end - 0.6, N.G5, 0.03, 1.1);
  };
  return { play: (ctx, dest, gain, plan) => window.WinFX.play(ctx, dest, draw(plan), gain) };
})();
