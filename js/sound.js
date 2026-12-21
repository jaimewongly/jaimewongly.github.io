// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noise = null;
  const VOLUME = 0.0988;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
      master.connect(lp); lp.connect(comp).connect(lim).connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // one soft note: a quick rise and a gentle fall, optionally sliding to another pitch
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", to = 0) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  return {
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    unlock() { ensure(); },
    turn() { note(300, 0, 0.09, 0.6, "triangle", 360); note(900, 0.005, 0.05, 0.12); },
    pin() { note(700, 0, 0.07, 0.35); note(1050, 0.05, 0.08, 0.25); },
    tick() { note(660, 0, 0.06, 0.3); },
    // a new run of tube joined up: a note that climbs as more of the board fills
    join(k) { note(SCALE[Math.min(SCALE.length - 1, k)], 0, 0.18, 0.5, "triangle"); },
    // a hamster wakes up: a tiny squeak
    squeak(k = 0) { const b = 1300 + (k % 4) * 90; note(b, 0, 0.09, 0.3, "sine", b * 1.35); note(b * 1.1, 0.1, 0.08, 0.22, "sine", b * 1.45); },
    boop() { note(262, 0, 0.18, 0.55, "triangle"); note(247, 0.09, 0.2, 0.45, "triangle"); },
    // a soft crunch: a tiny burst of filtered noise, two or three times, louder with a bigger crowd
    crunch(level = 1) {
      const c = ensure(); if (!c) return;
      if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const bites = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < bites; i++) {
        const t = c.currentTime + i * 0.065 + Math.random() * 0.02, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
        src.buffer = noise; bp.type = "bandpass"; bp.frequency.value = 1500 + Math.random() * 1600; bp.Q.value = 1.4;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 + 0.35 * level, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        src.connect(bp).connect(g).connect(master); src.start(t); src.stop(t + 0.07);
      }
    },
    // snacks popping out of the bowl: a soft rising pop and a little rattle of seeds
    pour() {
      note(420, 0, 0.12, 0.45, "triangle", 760);
      for (let i = 0; i < 4; i++) note(1600 + Math.random() * 900, 0.06 + i * 0.045, 0.04, 0.12);
    },
    munch() { for (let i = 0; i < 3; i++) note(180 + i * 15, i * 0.09, 0.05, 0.35, "triangle", 120); },
    win() { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, 0.7, "triangle")); note(1319, 0.48, 0.5, 0.4); }
  };
})();
