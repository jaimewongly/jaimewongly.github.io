// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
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
    startSea();                                   // the sea starts with the first sound the player makes (a tap)
    return ctx;
  }

  // The sea: a low, constant bed of soft water noise. Brown noise (deep, smooth) through a gentle band,
  // looped from an 8 second buffer whose end is cross-faded into its start, so the loop has no seam; two very
  // slow, small swells (at unrelated rates) keep it alive without any repeating whoosh.
  let sea = null;
  function startSea() {
    if (sea || !ctx || !on) return;
    const rate = ctx.sampleRate, n = Math.floor(rate * 8), fade = Math.floor(rate * 0.5), raw = new Float32Array(n + fade);
    let b = 0, peak = 0;
    for (let i = 0; i < raw.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; raw[i] = b; }
    const buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = i < fade ? raw[i] * (i / fade) + raw[n + i] * (1 - i / fade) : raw[i];
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < n; i++) d[i] /= peak || 1;
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; src.loop = true;
    hp.type = "highpass"; hp.frequency.value = 70; lp.type = "lowpass"; lp.frequency.value = 600; lp.Q.value = 0.4;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 2.5);       // fade in softly on the first tap
    for (const [f, depth] of [[0.071, 0.05], [0.113, 0.04]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f; og.gain.value = depth; o.connect(og).connect(g.gain); o.start(t); }
    src.connect(hp).connect(lp).connect(g).connect(master); src.start(t);
    sea = src;
  }
  // a hidden page goes quiet; it comes back when shown (if sound is on)
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });

  // one soft note: a sine with a quick rise and a gentle fall
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  // a short burst of soft noise, for wooden knocks and splashes
  function noise(at, len, vol, freq, q = 1, type = "bandpass") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, n = Math.ceil(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + len + 0.02);
  }
  // A little voice: a buzzy tone gliding from f0 to f1, shaped by two vowel formants (band filters), with a
  // touch of wobble. Short and low, so it reads as a grunt from a big stone, not as singing.
  function voiced(f0, f1, at, len, formants, vol, type = "sawtooth") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    lfo.frequency.value = 7; lg.gain.value = f0 * 0.025; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const [fc, q, amp] of formants) {
      const f = c.createBiquadFilter(), a = c.createGain(); f.type = "bandpass"; f.frequency.value = fc; f.Q.value = q; a.gain.value = amp;
      o.connect(f).connect(a).connect(g);
    }
    g.connect(master); o.start(t); o.stop(t + len + 0.03); lfo.start(t); lfo.stop(t + len + 0.03);
  }
  // The heads' voices when a level is won: each head has its own pitch (p, about 0.85 to 1.3), first a short
  // rising "hup" as it hops, then a falling "hoh" as it lands its second hop. Other styles to try (Sound Lab):
  //   grunt (default), boop (round and soft), hum (closed-mouth "mm"), oof (a low thump of a voice)
  const VOICES = {
    grunt: [(p, at) => { noise(at, 0.05, 0.22, 1400, 0.8); voiced(105 * p, 135 * p, at + 0.03, 0.13, [[340, 4, 2.6], [860, 6, 1.3]], 1); },
            (p, at) => { noise(at, 0.06, 0.22, 1100, 0.8); voiced(120 * p, 88 * p, at + 0.04, 0.24, [[480, 4, 2.6], [880, 6, 1.2]], 1); }],
    boop:  [(p, at) => { note(220 * p, at, 0.12, 0.6, "sine"); note(330 * p, at + 0.02, 0.08, 0.2, "sine"); },
            (p, at) => { voiced(260 * p, 170 * p, at, 0.2, [[400, 2, 2.2]], 0.8, "triangle"); }],
    hum:   [(p, at) => { voiced(140 * p, 150 * p, at, 0.12, [[250, 3, 3]], 1, "triangle"); },
            (p, at) => { voiced(150 * p, 120 * p, at, 0.22, [[250, 3, 3], [600, 5, 0.6]], 1, "triangle"); }],
    oof:   [(p, at) => { noise(at, 0.07, 0.4, 500, 1, "lowpass"); voiced(82 * p, 58 * p, at, 0.15, [[400, 4, 2.8], [820, 6, 1]], 1); },   // (also the lose "oof")
            (p, at) => { noise(at, 0.05, 0.3, 900, 0.8); voiced(85 * p, 62 * p, at + 0.03, 0.26, [[380, 4, 2.6], [760, 6, 1.2]], 1); }],
  };
  return {
    voice(p = 1, which = 0, at = 0, style = "grunt") { (VOICES[style] || VOICES.grunt)[which ? 1 : 0](p, at); },
    VOICE_STYLES: Object.keys(VOICES),
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) { ctx.resume().catch(() => {}); startSea(); } },
    unlock() { if (ensure()) startSea(); },
    pick() { note(523, 0, 0.1, 0.4, "triangle"); },
    // a stone landing on another stone: a soft, solid thunk
    knock(v = 1) { note(165, 0, 0.12, 0.7 * v, "sine"); note(247, 0, 0.06, 0.28 * v, "triangle"); noise(0, 0.06, 0.5 * v, 700, 1, "lowpass"); },
    // a piece landing on a stone head: deeper and duller
    tock(v = 1) { note(110, 0, 0.18, 0.8 * v, "sine"); note(82, 0.005, 0.22, 0.45 * v, "triangle"); noise(0, 0.08, 0.5 * v, 420, 1.2, "lowpass"); },
    // a coconut bumping anything: a hollow, woody clonk
    clonk(v = 1) { note(392, 0, 0.14, 0.6 * v, "sine"); note(588, 0, 0.06, 0.28 * v, "triangle"); noise(0, 0.03, 0.3 * v, 950, 3); },
    turn() { note(740, 0, 0.05, 0.25); },
    splash() { noise(0, 0.45, 0.8, 700, 0.6, "lowpass"); note(330, 0.02, 0.25, 0.3); note(262, 0.12, 0.3, 0.25); },
    tick() { note(880, 0, 0.08, 0.35); },
    flip() { [392, 523, 659].forEach((f, i) => note(f, i * 0.07, 0.2, 0.5, "triangle")); [659, 523, 392].forEach((f, i) => note(f, 0.25 + i * 0.07, 0.2, 0.45, "triangle")); },
    poof() { noise(0, 0.25, 0.4, 2400, 1.2); },
    tap() { note(660, 0, 0.06, 0.3); },
    win() { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, 0.7, "triangle")); note(1319, 0.48, 0.5, 0.4); }
  };
})();
