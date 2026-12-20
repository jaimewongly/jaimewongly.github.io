// Soft, cosy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.0864;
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
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 5200;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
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

  // one soft note: frequency sweep f0 -> f1, attack/decay envelope
  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = "sine", attack = 0.008 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur * 0.8);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(master);
    o.start(s); o.stop(s + dur + 0.05);
  }

  // a breathy splash of filtered noise
  function swish({ t = 0, dur = 0.3, from = 700, to = 1400, vol = 0.12, q = 1.2 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, s); bp.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(s); src.stop(s + dur + 0.05);
  }

  // a single water "glug" (a quick upward blip, like a bubble)
  const glug = (f, t, vol = 0.32) => tone({ f0: f, f1: f * 1.7, t, dur: 0.11, vol, attack: 0.006 });

  return {
    get on() { return on; },
    set(v) { on = !!v; if (on) ensure(); },
    unlock() { ensure(); },

    // height: 0 (bottom of the board) .. 1 (top); rows: how many rows of water poured in
    fill(height, rows = 1) {
      const base = 230 + 320 * height;
      const n = Math.min(4, Math.max(1, rows));
      swish({ dur: 0.18 + n * 0.08, from: 500 + 500 * height, to: 1100 + 700 * height, vol: 0.08 });
      for (let i = 0; i < n; i++) glug(base * Math.pow(1.12, i), 0.03 + i * 0.085, 0.3);
    },
    drain(rows = 1) {
      const n = Math.min(3, Math.max(1, rows));
      swish({ dur: 0.3, from: 1200, to: 380, vol: 0.07, q: 2 });
      for (let i = 0; i < n; i++) tone({ f0: 520 / Math.pow(1.15, i), f1: 300 / Math.pow(1.15, i), t: i * 0.09, dur: 0.14, vol: 0.22 });
    },
    plip(soft = false) { tone({ f0: 1250, f1: 1700, dur: 0.06, vol: soft ? 0.12 : 0.2, attack: 0.004 }); },
    chime() {
      tone({ f0: 1046.5, dur: 0.5, vol: 0.14, type: "triangle", t: 0.02 });
      tone({ f0: 1318.5, dur: 0.6, vol: 0.12, type: "triangle", t: 0.09 });
    },
    boop() { tone({ f0: 240, f1: 190, dur: 0.22, vol: 0.22, attack: 0.02 }); },
    tick() { tone({ f0: 1900, dur: 0.035, vol: 0.08, type: "triangle", attack: 0.002 }); },
    sparkle() {
      [783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 2093].forEach((f, i) =>
        tone({ f0: f, dur: 0.45, vol: 0.11, type: "triangle", t: i * 0.075 }));
      swish({ t: 0.05, dur: 0.6, from: 2500, to: 5000, vol: 0.04, q: 0.8 });
    },
    bubbles(t = 0, n = 3) {
      for (let i = 0; i < n; i++) glug(700 + Math.random() * 600, t + i * 0.12 + Math.random() * 0.04, 0.16);
    },
  };
})();
