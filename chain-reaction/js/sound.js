// Chain Reaction sounds, made with the Web Audio API (no sound files). Same loudness chain as Juice Junction:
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
  function hiss(at, len, freq, q, vol, to = 0) {
    const c = ensure(); if (!c) return;
    if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + at, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise; bp.type = "bandpass"; bp.Q.value = q; bp.frequency.setValueAtTime(freq, t);
    if (to) bp.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master); src.start(t, Math.random() * 0.4); src.stop(t + len + 0.05);
  }
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const SCALE = [392, 440, 523, 587, 659, 784, 880];   // a major-pentatonic-ish ladder for the chain's bursts

  return {
    get on() { return on; },
    setOn(v) { on = !!v; },
    pick() { buzz("select"); note(520, 0, 0.09, 0.4, "triangle"); },
    place() { buzz("select"); note(170, 0, 0.16, 0.7, "sine", 110); hiss(0, 0.1, 1800, 1.2, 0.18); },
    take() { buzz("light"); note(300, 0, 0.12, 0.4, "triangle", 220); },
    hint() { buzz("light"); note(660, 0, 0.16, 0.4, "sine"); note(880, 0.1, 0.2, 0.4, "sine"); },
    fuse(len) { hiss(0, len, 2600, 2, 0.25, 5200); },
    // the k-th burst of the chain: a thump, a crackle and a note that climbs the ladder
    burst(k, kind) {
      if (k % 2 === 0) buzz("light");
      note(95, 0, 0.32, 0.9, "sine", 48); hiss(0.02, 0.28, 2400 + (kind || 0) * 500, 0.8, 0.3, 900);
      note(SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1), 0.05, 0.4, 0.3, "triangle");
    },
    whistle(at, len) { note(500, at, len, 0.22, "sine", 1700); },
    big(at) { note(80, at, 0.6, 1, "sine", 40); hiss(at, 0.7, 1800, 0.6, 0.5, 500); [523, 659, 784, 1047].forEach((f, i) => note(f, at + 0.05 + i * 0.05, 0.9, 0.3, "triangle")); },
    win() { buzz("medium"); [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.16, 0.6, 0.35, "triangle")); buzz("success", 0.9); },
    soft() { note(400, 0, 0.14, 0.35, "sine", 300); },
  };
})();
