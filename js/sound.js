// Sunny Stacks sounds: all made with the Web Audio API, no sound files.
// Kept low and soft: wooden toks, warm chimes, a soft thud, clock ticks and
// a rubber stamp. Sound is on by default; the choice is saved.
(function () {
  "use strict";

  const KEY = "sunnystacks.sound";
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "0"; } catch (e) { /* private mode */ }

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.1043;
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

  // Browsers only allow audio after a tap or key press, so the context is
  // made (or woken) on the first one.
  function unlock(fromGesture) {
    if (!enabled) return;
    if (ctx && (fromGesture ? stuckAudio(ctx) : ctx.state === "closed")) {
      try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      ctx = null; master = null; noiseBuf = null;
    }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = VOLUME;
      const soften = ctx.createBiquadFilter(); // take the edge off the highs
      soften.type = "lowpass";
      soften.frequency.value = 7000;
      master.connect(soften); outChain(ctx, soften);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      unlockBlip(ctx);
    }
    if (fromGesture) audioStale = false;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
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
  // a swipe or drag ends in pointerup: try then too (some phones still say no, hence the hint below)
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, () => unlock(true), { capture: true, passive: true }));
  // Phones won't restart sound from a swipe, only from a tap. If a sound finds the audio still
  // asleep on a touch screen, say once (per return to the page) how to wake it.
  let hinted = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
  function hintTap() {
    if (hinted || !window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
    hinted = true;
    let el = document.getElementById("wake-hint");
    if (!el) {
      el = document.createElement("div");
      el.id = "wake-hint"; el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;padding:10px 18px;" +
        "border-radius:999px;background:#fff4e3;color:#7a4e32;border:3px solid #7a4e32;box-shadow:0 4px 0 #7a4e32;" +
        "font:600 15px/1.2 Fredoka,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s";
      document.body.appendChild(el);
    }
    el.textContent = "🔊 Tap anywhere to bring the sound back";
    requestAnimationFrame(() => { el.style.opacity = "1"; });
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 2600);
  }

  function ready() {
    return enabled && ctx && ctx.state === "running";
  }

  // A tone with a quick attack and an exponential fade.
  function tone({ freq, to, type = "sine", at = 0, attack = 0.005, decay = 0.3, gain = 0.3 }) {
    if (audioStale || ctx.state !== "running") hintTap();
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + decay * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + attack + decay + 0.05);
  }

  // A short burst of filtered noise (wood knocks, ticks, the stamp).
  function noise({ at = 0, decay = 0.05, gain = 0.2, type = "bandpass", freq = 1500, q = 1 }) {
    if (audioStale || ctx.state !== "running") hintTap();
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + decay + 0.02);
  }

  // A soft bell: the note plus a quiet, slightly inharmonic overtone.
  function bell(freq, at, gain = 0.16, decay = 1.1) {
    tone({ freq, at, attack: 0.008, decay, gain });
    tone({ freq: freq * 2.76, at, attack: 0.004, decay: decay * 0.35, gain: gain * 0.18 });
  }

  const NOTE = (semis) => 523.25 * Math.pow(2, semis / 12); // from C5

  const Sound = {
    get enabled() { return enabled; },

    setEnabled(on) {
      enabled = on;
      try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* ignore */ }
      if (on) unlock();
      else if (ctx && ctx.state === "running") ctx.suspend();
    },

    // wooden "tok" for each traced tile, a little higher as the word grows
    tok(length) {
      if (!ready()) return;
      const step = Math.min(length - 1, 12);
      const f = 420 * Math.pow(2, (step * 1.5) / 12);
      tone({ freq: f * 1.6, to: f, type: "triangle", decay: 0.07, gain: 0.22 });
      noise({ decay: 0.025, gain: 0.07, freq: f * 3, q: 4 });
    },

    // warm chime for a found word; bigger for 6+ letters; sparkly for rare
    found(length, rare) {
      if (!ready()) return;
      if (length >= 6) {
        // a rising four-note arpeggio: G5 C6 E6 G6
        [7, 12, 16, 19].forEach((s, i) => bell(NOTE(s), i * 0.07, 0.14, 1.3));
      } else {
        bell(NOTE(12), 0, 0.15);          // C6
        bell(NOTE(16), 0.06, 0.12);       // E6
      }
      if (rare) {
        // a quick glittering run up high
        [24, 28, 31, 36, 40].forEach((s, i) =>
          tone({ freq: NOTE(s), type: "sine", at: 0.12 + i * 0.045, attack: 0.003, decay: 0.4, gain: 0.08 }));
      }
    },

    // soft low thud for "not a word" or "already found"
    thud() {
      if (!ready()) return;
      tone({ freq: 140, to: 70, decay: 0.16, gain: 0.3 });
      noise({ decay: 0.06, gain: 0.08, type: "lowpass", freq: 400 });
    },

    // clock tick for the last seconds, alternating tick and tock
    tick(left) {
      if (!ready()) return;
      const hi = left % 2 === 0;
      noise({ decay: 0.022, gain: 0.35, type: "bandpass", freq: hi ? 3000 : 2300, q: 5 });
      tone({ freq: hi ? 1900 : 1500, decay: 0.035, gain: 0.08 });
    },

    // rubber stamp landing on the library card (timed to the stamp animation)
    stamp(at = 0.42) {
      if (!ready()) return;
      tone({ freq: 120, to: 55, at, decay: 0.18, gain: 0.35 });
      noise({ at, decay: 0.09, gain: 0.22, type: "lowpass", freq: 900 });
      noise({ at: at + 0.005, decay: 0.03, gain: 0.08, type: "bandpass", freq: 2500, q: 2 });
    },
  };

  window.Sound = Sound;
})();
