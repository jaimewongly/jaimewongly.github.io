// Soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastStar = 0;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.0988;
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
      lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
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
    ctx = null; master = null; noiseBuf = null; lastStar = -1;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // one soft note: frequency glide f0 -> f1 with an attack/decay envelope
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

  // a breathy whoosh of filtered noise
  function swish({ t = 0, dur = 0.4, from = 900, to = 1800, vol = 0.05, q = 1 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, s); bp.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(s); src.stop(s + dur + 0.05);
  }

  // a pentatonic scale for the twinkles, so random stars always sound nice together
  const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },

    // a warm, soft "ting" for a sun
    sun() {
      tone({ f0: 880, dur: 0.32, vol: 0.16, type: "triangle", attack: 0.005 });
      tone({ f0: 1760, dur: 0.18, vol: 0.035, attack: 0.004 });
    },
    // a soft, lower "bloop" for a moon
    moon() { tone({ f0: 300, f1: 450, dur: 0.17, vol: 0.26, attack: 0.012 }); },
    // clearing a square, undo
    tick() { tone({ f0: 1700, dur: 0.035, vol: 0.07, type: "triangle", attack: 0.002 }); },
    // a rule break just appeared
    boop() { tone({ f0: 230, f1: 185, t: 0.06, dur: 0.24, vol: 0.2, attack: 0.02 }); },
    // a row or column is full and follows every rule
    chime(t = 0.05) {
      tone({ f0: 1318.5, dur: 0.45, vol: 0.09, type: "triangle", t });
      tone({ f0: 1568, dur: 0.55, vol: 0.08, type: "triangle", t: t + 0.07 });
    },
    // the win: dusk falls (a soft downward shimmer), stars twinkle, then dawn rises
    dusk() {
      swish({ dur: 0.9, from: 2600, to: 700, vol: 0.035, q: 0.7 });
      [1568, 1318.5, 1046.5, 880].forEach((f, i) => tone({ f0: f, dur: 0.5, vol: 0.07, type: "triangle", t: i * 0.09 }));
    },
    star() {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastStar < 0.07) return;   // never a pile-up on big boards
      lastStar = c.currentTime;
      const f = PENTA[Math.floor(Math.random() * PENTA.length)];
      tone({ f0: f, dur: 0.28, vol: 0.05, type: "triangle", attack: 0.003 });
      tone({ f0: f * 2, dur: 0.12, vol: 0.015, attack: 0.003 });
    },
    dawn(t = 0) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone({ f0: f, dur: 0.6, vol: 0.09, type: "triangle", t: t + i * 0.08 }));
      swish({ t, dur: 0.7, from: 900, to: 3200, vol: 0.03, q: 0.7 });
    },
  };
})();
