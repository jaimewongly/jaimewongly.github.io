// Pyrotechnics sounds, made with the Web Audio API (no sound files). Same loudness chain as Juice Junction:
// one master volume, a gentle compressor, then a safety limiter.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noise = null;
  const VOLUME = 0.0555;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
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
  // phones pause audio when the page is hidden: the next real tap builds a fresh context (see Juice Junction's sound.js)
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) { c.__born = performance.now(); audioStale = false; const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); }
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", to = 0) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }
  // filtered noise; type "bandpass" (whooshes, crackles) or "lowpass" (the warm rumble of a boom)
  function hiss(at, len, freq, q, vol, to = 0, type = "bandpass", attack = 0.02) {
    const c = ensure(); if (!c) return;
    if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + at, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise; bp.type = type; bp.Q.value = q; bp.frequency.setValueAtTime(freq, t);
    if (to) bp.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(attack, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master); src.start(t, Math.random() * 0.4); src.stop(t + len + 0.05);
  }
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  // Haptics: through the app's bridge only (the website does nothing). Throttled, so a busy finale stays gentle.
  let lastBuzz = 0;
  function tick(kind) { const n = performance.now(); if (n - lastBuzz < 160) return; lastBuzz = n; buzz(kind); }

  // Fireworks sound, adapted from the town's New Year's Eve fireworks (arcade/js/town-sound.js): a soft rising
  // whoosh for a launch, a warm round low boom (never sharp), then a light twinkle of crackle for the willow and
  // glitter blooms. p varies the pitch a little; far bursts are quieter and more muffled; big rolls on with echoes.
  const BOOST = 4;   // the town's levels, scaled to this game's master volume
  const rnd = Math.random;
  let live = 0;      // booms in the last moment: a busy finale drops the extra crackle
  const FW = {
    up(dur, p = 1, gain = 1) {
      const d = Math.max(0.5, Math.min(1.3, dur || 0.9));
      hiss(0, d, 650 * p, 2.2, 0.11 * BOOST * gain, 2100 * p, "bandpass", d * 0.45);
      note(880 * p, 0.05, d * 0.85, 0.012 * BOOST * gain, "sine", 1500 * p);
    },
    boom(o = {}) {
      const p = o.p || 1, big = !!o.big, L = big ? 1.5 : 1, g = (o.gain == null ? 1 : o.gain) * (o.far ? 0.45 : 1), lp = o.far ? 0.5 : 1;
      note(120 * p, 0, 0.55 * L, 0.09 * BOOST * g, "sine", 48 * p);
      note(230 * p, 0, 0.3 * L, 0.12 * BOOST * g * (o.far ? 0.5 : 1), "triangle", 95 * p);
      hiss(0, 0.75 * L, 1300 * p * lp, 0.7, 0.21 * BOOST * g, 180, "lowpass", 0.006);
      if (big) [0.22, 0.5].forEach((at, i) => hiss(at + rnd() * 0.08, 0.8, 700 * p, 0.7, 0.07 * BOOST * g / (i + 1), 140, "lowpass", 0.05));
      live++; setTimeout(() => { live--; }, 400);
      if (o.crackle && live < 5) {
        const n = (big ? 12 : 7) + Math.floor(rnd() * 4);
        for (let i = 0; i < n; i++) hiss(0.2 + rnd() * (big ? 1.1 : 0.75), 0.03, (2600 + rnd() * 2400) * lp, 1.4, (0.02 + rnd() * 0.014) * BOOST * g, 0, "bandpass", 0.002);
      }
    },
  };

  return {
    get on() { return on; },
    setOn(v) { on = !!v; },
    buzz,
    pick() { buzz("select"); note(520, 0, 0.09, 0.4, "triangle"); },
    place() { buzz("light"); note(170, 0, 0.16, 0.7, "sine", 110); hiss(0, 0.1, 1800, 1.2, 0.18); },
    take() { buzz("light"); note(300, 0, 0.12, 0.4, "triangle", 220); },
    hint() { buzz("light"); note(660, 0, 0.16, 0.4, "sine"); note(880, 0.1, 0.2, 0.4, "sine"); },
    fuse(len) { hiss(0, len, 2600, 2, 0.25, 5200); },
    // the chain cascade on the board: small soft pops that build (f: how far through the chain, 0..1)
    pop(i, f = 0) { tick("light"); const p = 0.9 + ((i * 37) % 11) / 40; note(150 * p, 0, 0.16, 0.5 + 0.5 * f, "sine", 95 * p); hiss(0, 0.14, 1700 * p, 0.8, (0.25 + 0.35 * f) * BOOST * 0.5, 700, "lowpass", 0.004); note([392, 440, 523, 587, 659, 784, 880][i % 7] * (i >= 7 ? 2 : 1), 0.04, 0.35, 0.12 + 0.12 * f, "triangle"); },
    launch(dur, gain) { FW.up(dur, 0.92 + rnd() * 0.16, gain == null ? 0.8 : gain); },
    // a sky burst: o.far (small or high up), o.crackle (willow and glitter), o.big (the last one)
    boom(o = {}) { if (o.big) buzz("medium"); else tick("light"); FW.boom(Object.assign({ p: 0.88 + rnd() * 0.26 }, o)); },
    // tap-to-skip: the sound fades quickly; restore() lets the next game play at full level again
    fadeOut() { if (!ctx || !master) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 0.25); },
    restore() { if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(VOLUME, ctx.currentTime + 0.3); } },
    hush() { if (ctx && ctx.state === "running") ctx.suspend().catch(() => {}); },
    win() { buzz("medium"); },
    done() { buzz("success"); },
    soft() { note(400, 0, 0.14, 0.35, "sine", 300); },
  };
})();
