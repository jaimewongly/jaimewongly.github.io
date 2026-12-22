// Soft little sounds made with the Web Audio API (no sound files). PLACEHOLDER voices: the hooks
// (place, pencil, erase, tick, boop, happy, check, win) stay the same when the real sounds arrive.
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0988;   // the same level as Cake Stacks, whose voices these match; re-measure with the real sounds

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

  // one soft note: a quick rise and a gentle fall; `glide` bends it up a little, like a balloon lifting
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", glide = 1) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t + len * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  // heights climb a soft major scale: higher balloons, higher notes
  const SCALE = [0, 392, 440, 494, 523, 587, 659, 740];
  return {
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    get on() { return on; },
    unlock() { ensure(); },
    place(h) { const f = SCALE[h] || 523; note(f, 0, 0.22, 0.9, "triangle", 1.04); note(f * 2, 0.01, 0.12, 0.25); },
    pencil() { note(880, 0, 0.08, 0.35); },
    erase() { note(330, 0, 0.12, 0.5, "triangle", 0.94); },
    tick() { note(660, 0, 0.06, 0.3); },
    boop() { note(262, 0, 0.18, 0.55, "triangle"); note(247, 0.09, 0.2, 0.45, "triangle"); },
    happy() { note(784, 0, 0.16, 0.5); note(988, 0.08, 0.2, 0.45); },
    check() { note(659, 0, 0.12, 0.45); note(784, 0.07, 0.16, 0.4); },
    win() { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, 0.7, "triangle", 1.02)); note(1319, 0.48, 0.5, 0.4); }
  };
})();
