/* Gentle sound effects made with the Web Audio API (no sound files).
   Everything goes through one quiet master volume and a soft low-pass filter
   so nothing is sharp. The audio starts on the first tap or key press,
   because browsers only allow sound after the player does something. */
(function () {
  'use strict';
  let ctx = null, master = null, enabled = true, noiseBuf = null;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.027;
  // The loudness standard shared by all the games (hub notes: volume-standard.md): one master
  // volume, a gentle compressor so fanfares never get harsh, then a safety limiter for the peaks.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass'; soften.frequency.value = 6000; soften.Q.value = 0.3;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(soften); outChain(ctx, soften);
    }
    if (ctx.state === 'suspended') ctx.resume();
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
  const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // One soft note: sine (plus optional bell partial), quick attack, smooth fade.
  function note(freq, { at = 0, dur = 0.6, gain = 0.5, type = 'sine', partial = 0, attack = 0.006, slideTo = 0 } = {}) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    const o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur * 0.9);
    o.connect(g); o.start(t); o.stop(t + dur + 0.05);
    if (partial) {   // a faint higher overtone makes it sound glassy / bell-like
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(gain * partial, t + attack);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
      g2.connect(master);
      const o2 = c.createOscillator();
      o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.76, t);
      o2.connect(g2); o2.start(t); o2.stop(t + dur);
    }
  }

  function noise() {
    if (noiseBuf) return noiseBuf;
    const len = ctx.sampleRate * 1.5;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  // C major pentatonic, for the rising win twinkle
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

  const Sfx = {
    setEnabled(on) { enabled = !!on; if (on) ensure(); else if (ctx && ctx.state === 'running') ctx.suspend(); },
    get enabled() { return enabled; },

    line() { note(659.25, { dur: 0.55, gain: 0.45, partial: 0.18 }); },        // E5
    double() { note(783.99, { dur: 0.6, gain: 0.45, partial: 0.2 }); },       // G5
    remove() { note(523.25, { dur: 0.35, gain: 0.3, slideTo: 330, attack: 0.02 }); },
    starDone() { note(1567.98, { at: 0.07, dur: 0.5, gain: 0.22, partial: 0.35 }); },
    boop() { note(196, { dur: 0.22, gain: 0.55, type: 'triangle', slideTo: 160, attack: 0.01 }); },

    // one note per lit line, rising; `step` seconds apart, at most ~16 notes
    winTwinkle(count, step) {
      const n = Math.min(count, 16), every = count / n;
      for (let k = 0; k < n; k++) {
        const f = PENTA[Math.min(PENTA.length - 1, Math.round(k * (PENTA.length - 1) / Math.max(1, n - 1)))];
        note(f, { at: k * every * step, dur: 0.5, gain: 0.25, partial: 0.25 });
      }
    },

    // the shooting star: a soft filtered whoosh with a few high sparkles
    whoosh() {
      const c = ensure(); if (!c) return;
      const t = c.currentTime;
      const src = c.createBufferSource(); src.buffer = noise();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(3800, t + 0.9);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.32, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t); src.stop(t + 1.2);
      [2093, 2637, 3136, 2349, 3520].forEach((f, i) => note(f, { at: 0.25 + i * 0.12, dur: 0.4, gain: 0.07 }));
    },

    chime() {   // naming / saved to the Star Chart
      note(783.99, { dur: 0.7, gain: 0.25, partial: 0.25 });
      note(1174.66, { at: 0.11, dur: 0.9, gain: 0.22, partial: 0.25 });
    },
  };
  window.Sfx = Sfx;
})();
