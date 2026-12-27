// Soft little sounds made with the Web Audio API (no sound files): a burner whoosh, airy chimes and a
// "Lift-Off" win (Jaime's Sound Lab picks). Hooks: place, pencil, erase, tick, boop, happy, check, win.
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0331;   // measured with sound-lab/tools/volume-check: place lands at -32 (volume-standard.md)
  const WIN_GAIN = 4.5;   // loudness match for the win (WinFX), measured against today's win and place
  let winH = null;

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

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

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

  // a breath of filtered noise: the burner "fwoosh". The band sweeps f0 -> f1 over len seconds.
  let NOISE = null;
  function noiseBuf(c) {
    if (NOISE) return NOISE;
    NOISE = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
    const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return NOISE;
  }
  function whoosh(at = 0, len = 0.28, vol = 0.8, f0 = 500, f1 = 1400, q = 1.2) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(bp).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + len + 0.05);
  }
  // a soft bell: sine partials with inharmonic overtones that fade faster (wind-chime colour)
  function chime(freq, at = 0, len = 0.9, vol = 0.5) {
    [[1, 1], [2.76, 0.28], [5.4, 0.1]].forEach(([m, v], k) => note(freq * m, at, len / (1 + k * 1.2), vol * v, "sine"));
  }

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (at = seconds from now). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // heights climb a soft major scale: higher balloons, higher notes
  const SCALE = [0, 392, 440, 494, 523, 587, 659, 740];
  return {
    set(v) { on = !!v; if (!on) this.hush(); if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    get on() { return on; },
    unlock() { ensure(); },
    buzz,
    // Jaime's picks from the Sound Lab (2026-12-21): the Lofty set, except Notes on or off, which keeps today's sound
    place(h) { buzz("select"); const f = SCALE[h] || 523; whoosh(0, 0.26, 0.7, 380 + h * 60, 1100 + h * 140); note(f, 0.03, 0.3, 0.45, "sine", 1.03); },
    pencil() { note(880, 0, 0.08, 0.35); },
    erase() { whoosh(0, 0.18, 1, 1200, 500, 0.9); },
    tick() { note(1320, 0, 0.05, 0.36); },
    boop() { note(294, 0, 0.22, 0.62, "triangle", 0.97); note(277, 0.1, 0.24, 0.542, "triangle", 0.97); },
    happy() { chime(784, 0, 0.7, 0.4); chime(988, 0.09, 0.8, 0.35); },
    check() { chime(659, 0, 0.6, 0.35); chime(988, 0.08, 0.7, 0.3); },
    // the win: "Lift-Off" (js/winsound.js), Jaime's Sound Lab pick, into the master so mute and volume apply
    win() {
      // the solve, then the "ta-da!" horns (Lift-Off: slide whistle 0-0.45 s, horns at 0.5 and 0.66 s; WinFX starts 0.01 s in)
      [["medium", 0.05], ["light", 0.51], ["medium", 0.67]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c) return; if (winH) winH.stop(); winH = WinSound.play(c, master, WIN_GAIN); },
    // stop a win still sounding (a new game, or sound turned off)
    hush() { if (winH) { winH.stop(); winH = null; } }
  };
})();
