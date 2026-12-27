// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noise = null, bite = 0;
  const VOLUME = 0.0555;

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
    // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
    // A buzz fires when its note starts (at = seconds from now). Buzzes follow their own switch, not the sound switch.
    buzz(kind, at = 0) {
      if (!window.cozyHaptic) return;
      const ms = Math.round(at * 1000);
      if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
    },
    turn() { note(300, 0, 0.09, 0.6, "triangle", 360); note(900, 0.005, 0.05, 0.12); },
    pin() { note(700, 0, 0.07, 0.35); note(1050, 0.05, 0.08, 0.25); },
    tick() { note(660, 0, 0.06, 0.3); },
    // a new run of tube joined up: a note that climbs as more of the board fills
    join(k) { note(SCALE[Math.min(SCALE.length - 1, k)], 0, 0.18, 0.5, "triangle"); },
    // a hamster wakes up: a tiny squeak
    squeak(k = 0) { const b = 1300 + (k % 4) * 90; note(b, 0, 0.09, 0.3, "sine", b * 1.35); note(b * 1.1, 0.1, 0.08, 0.22, "sine", b * 1.45); },
    boop() { note(262, 0, 0.18, 0.55, "triangle"); note(247, 0.09, 0.2, 0.45, "triangle"); },
    // the hamsters eating: Sound Lab's "Cosy Crunch, softest" (Jaime's pick), one or two steps softer still.
    // Each bite is a few tiny, rounded crackle grains in the low-mids over a soft "cheek" thump; every
    // sixth bite is a pause, like chewing. Played every 220 ms by the feast; louder with a bigger crowd.
    crunch(level = 1) {
      const c = ensure(); if (!c) return;
      if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (++bite % 6 === 0) return;
      // the lab's levels for this recipe, scaled to the game's mix, then about 3 dB quieter
      const k = (2.75 + 1.75 * level) * 2.02 * 0.7, t0 = c.currentTime + Math.random() * 0.015;
      const grain = (t, f, q, attack, dur, vol) => {
        const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
        src.buffer = noise; bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
        src.connect(bp).connect(g).connect(master); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      };
      // crackles: lower (650 Hz instead of 780) and duller (slower attack, longer and rounder grains)
      for (let n = 0; n < 6; n++) grain(t0 + Math.pow(Math.random(), 1.6) * 0.065, 650 * (0.8 + 0.4 * Math.random()), 1.2, 0.009, 0.014 + 0.016 * Math.random(), 0.12 * k * (0.5 + 0.5 * Math.random()));
      grain(t0, 300, 0.9, 0.017, 0.065, 0.045 * k);     // the soft cheek thump under it
    },
    // snacks popping out of the bowl: a soft rising pop and a little rattle of seeds
    pour() {
      note(420, 0, 0.12, 0.45, "triangle", 760);
      for (let i = 0; i < 4; i++) note(1600 + Math.random() * 900, 0.06 + i * 0.045, 0.04, 0.12);
    },
    munch() { for (let i = 0; i < 3; i++) note(180 + i * 15, i * 0.09, 0.05, 0.35, "triangle", 120); },
    // the win arpeggio: a buzz on its first note (0.1 s late, after the last turn's tick and a hamster's squeak)
    // and on the high last note
    win() { this.buzz("medium", 0.1); this.buzz("medium", 0.48); [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, 0.7, "triangle")); note(1319, 0.48, 0.5, 0.4); }
  };
})();
