// Stuffy Sort sounds: soft, round and short, made on the fly (no files). Built like the Dress-Up Closet set
// (Sound Lab round 2): pure notes with soft starts, a low-pass over everything, the house gain/compressor/limiter.
// One call: STUFFY_SOUND.play(kind, n). STUFFY_SOUND.on = false keeps it quiet.
//   "pick"  picking up a plushie: a little felt "fwip" and a soft note
//   "seat"  setting one on a shelf: a soft wooden bump and a note that climbs with the shelf (n = shelf)
//   "bin"   back into the toy bin: a low bump
//   "oops"  a rule broken: two soft notes falling, never a buzz
//   "hint"  a hint: a small chime
//   "win"   every plushie tucked in: a music-box rise
//   "tap"   any other button: a muffled wooden knock
(function () {
  "use strict";
  let ctx = null, out = null;
  function chain(c, dest) {
    const g = c.createGain(); g.gain.value = 0.0269;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.5;
    g.connect(lp).connect(comp).connect(lim).connect(dest);
    return g;
  }
  function audio() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); out = chain(ctx, ctx.destination); }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // phones pause audio when you leave the page: the next real tap builds a fresh context (as in Dress-Up)
  let stale = false;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  function revive() {
    if (ctx && !(stale || ctx.__houseStuck || ctx.state !== "running")) return;
    if (ctx && performance.now() - (ctx.__born || 0) < 1000) return;
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; out = null; stale = false;
    const c = audio(); if (!c) return;
    c.__born = performance.now();
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (window.STUFFY_SOUND.on) revive(); }, { capture: true, passive: true }));

  function note(c, o, t, f, vol, dur, attack) {
    const a = attack || 0.018;
    [[f, 1], [f / 2, 0.25]].forEach(([fr, amp]) => {
      const osc = c.createOscillator(), g = c.createGain(); osc.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * amp, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(o); osc.start(t); osc.stop(t + dur + 0.05);
    });
  }
  let noiseBuf = null;
  function hush(c, o, t, dur, f, to, vol) {
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; lp.type = "lowpass"; lp.Q.value = 0.3;
    lp.frequency.setValueAtTime(f, t); lp.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(lp).connect(g).connect(o); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function knock(c, o, t, f, vol) {
    const osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 0.16);
  }
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  // ---- more building blocks for the win options ----
  // a struck bar or bell: a few partials that fade at their own speeds (parts: [ratio, level, length])
  function bell(c, o, t, f, vol, parts, len) {
    parts.forEach(([r, a, l]) => {
      const osc = c.createOscillator(), g = c.createGain(); osc.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (len || 1) * l);
      osc.connect(g).connect(o); osc.start(t); osc.stop(t + (len || 1) * l + 0.05);
    });
  }
  const MARIMBA = [[1, 1, 0.5], [3.98, 0.25, 0.12], [10, 0.05, 0.05]];
  const GLOCK = [[1, 1, 1], [2.76, 0.3, 0.4], [5.4, 0.12, 0.2]];
  const CHIME = [[1, 1, 2], [2.4, 0.35, 1.2], [4.1, 0.15, 0.6]];
  const TOYPIANO = [[1, 1, 0.6], [2, 0.4, 0.3], [4.2, 0.2, 0.15]];
  // a soft sung note with a little wobble (an ocarina or a hum)
  function sing(c, o, t, f, vol, dur, vib) {
    const osc = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    osc.frequency.value = f; lfo.frequency.value = 5.5; lg.gain.value = f * (vib || 0.012);
    lfo.connect(lg).connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(o); osc.start(t); lfo.start(t); osc.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  }
  // a toy squeak: a quick bend up and back down
  function squeak(c, o, t, f, vol) {
    const osc = c.createOscillator(), g = c.createGain(); osc.type = "triangle";
    osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.06); osc.frequency.exponentialRampToValueAtTime(f * 1.15, t + 0.14);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 0.2);
  }
  // a bubble: a short sweep up
  function pop(c, o, t, f, vol) {
    const osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.07);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 0.12);
  }
  // a soft boing: a drop with a wobble
  function boing(c, o, t, f, vol) {
    const osc = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    osc.frequency.setValueAtTime(f * 1.6, t); osc.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    lfo.frequency.value = 18; lg.gain.value = f * 0.05; lfo.connect(lg).connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(g).connect(o); osc.start(t); lfo.start(t); osc.stop(t + 0.4); lfo.stop(t + 0.4);
  }
  // a soft felt drum
  function thump(c, o, t, vol) { knock(c, o, t, 110, vol); hush(c, o, t, 0.1, 400, 200, vol * 0.25); }
  // a quiet held chord under the end of a tune
  function pad(c, o, t, fs, vol, dur) { fs.forEach((f) => [1, 1.004].forEach((d) => note(c, o, t, f * d, vol / 2, dur, 0.25))); }

  // ---- win options for Jaime to choose from (the secret lab plays them all) ----
  const P = PENTA, C4 = 261.63, n = (k) => C4 * Math.pow(2, k / 12);   // n(k): k semitones above middle C
  const WINS = {
    musicbox: { name: "Music box", note: "a wind-up music box climbing up, with a soft chord at the end",
      fn: (c, o, t) => { [5, 6, 7, 9, 8, 9, 10].forEach((k, i) => bell(c, o, t + i * 0.13, P[k], 0.4, GLOCK, 0.9)); pad(c, o, t + 0.95, [P[5], P[7], P[9]], 0.25, 1.4); } },
    xylo: { name: "Toy xylophone", note: "a quick wooden run up the bars and a happy two-note ending",
      fn: (c, o, t) => { [0, 2, 4, 7, 9, 12, 14, 16].forEach((k, i) => bell(c, o, t + i * 0.07, n(k + 12), 0.45, MARIMBA)); bell(c, o, t + 0.7, n(31), 0.4, MARIMBA, 1.4); bell(c, o, t + 0.7, n(24), 0.4, MARIMBA, 1.4); } },
    lullaby: { name: "Goodnight lullaby", note: "slow, sleepy bells that drift down, for the bedtime shelf",
      fn: (c, o, t) => { [[16, 0], [14, 0.32], [12, 0.64], [7, 0.96], [9, 1.28], [12, 1.6]].forEach(([k, at]) => bell(c, o, t + at, n(k + 12), 0.35, CHIME, 0.9)); pad(c, o, t + 1.5, [n(12), n(16), n(19)], 0.2, 2); } },
    squeaks: { name: "Squeaky toy chorus", note: "three plush squeaks in a row, then a sparkle",
      fn: (c, o, t) => { [600, 750, 900].forEach((f, i) => squeak(c, o, t + i * 0.16, f, 0.731)); [0, 1, 2, 3].forEach((i) => bell(c, o, t + 0.55 + i * 0.05, P[7 + i % 4] * 2, 0.376, GLOCK, 0.6)); } },
    kalimba: { name: "Kalimba and felt drum", note: "a plucky thumb piano over two soft drum taps",
      fn: (c, o, t) => { thump(c, o, t, 0.6); thump(c, o, t + 0.36, 0.5); [[7, 0], [9, 0.12], [12, 0.24], [9, 0.36], [12, 0.48], [16, 0.6], [19, 0.84]].forEach(([k, at]) => bell(c, o, t + at, n(k + 12), 0.42, [[1, 1, 0.7], [5.3, 0.1, 0.1]])); } },
    windchime: { name: "Wind chimes", note: "a breeze through little chimes, ringing and fading",
      fn: (c, o, t) => { hush(c, o, t, 0.9, 400, 900, 0.08); [12, 19, 16, 24, 21, 28, 26, 31].forEach((k, i) => bell(c, o, t + 0.06 + i * 0.09 + (i % 3) * 0.02, n(k + 12), 0.22, CHIME, 0.8)); } },
    handbells: { name: "Hand bells ta-da", note: "a small hand-bell fanfare: ding-ding-DONG",
      fn: (c, o, t) => { bell(c, o, t, n(19), 0.4, CHIME, 0.6); bell(c, o, t + 0.16, n(19), 0.4, CHIME, 0.6); [n(12), n(16), n(19), n(24)].forEach((f) => bell(c, o, t + 0.36, f, 0.3, CHIME, 1.2)); } },
    ocarina: { name: "Ocarina tune", note: "a short, round whistle tune",
      fn: (c, o, t) => { [[12, 0, 0.16], [16, 0.17, 0.16], [19, 0.34, 0.16], [24, 0.51, 0.5]].forEach(([k, at, d]) => sing(c, o, t + at, n(k), 0.4, d)); pad(c, o, t + 0.5, [n(0), n(7)], 0.18, 0.9); } },
    bubbles: { name: "Bubbles", note: "a stream of soft bubble pops climbing up",
      fn: (c, o, t) => { for (let i = 0; i < 10; i++) pop(c, o, t + i * 0.07 + (i % 2) * 0.02, 320 + i * 55, 0.32); bell(c, o, t + 0.8, n(24), 0.3, GLOCK, 1); } },
    boing: { name: "Bouncy boings", note: "plushies bouncing: boing, boing, BOING, and a twinkle",
      fn: (c, o, t) => { [220, 262, 330].forEach((f, i) => boing(c, o, t + i * 0.2, f, 0.42)); bell(c, o, t + 0.65, n(28), 0.25, GLOCK, 0.8); bell(c, o, t + 0.72, n(31), 0.22, GLOCK, 0.8); } },
    toypiano: { name: "Toy piano ta-da", note: "a plinky little toy piano: da-da-da-DAA",
      fn: (c, o, t) => { [[7, 0], [7, 0.14], [7, 0.28], [16, 0.42]].forEach(([k, at], i) => { bell(c, o, t + at, n(k + 12), 0.4, TOYPIANO, i === 3 ? 2 : 0.7); if (i === 3) bell(c, o, t + at, n(12 + 12), 0.3, TOYPIANO, 2); }); } },
    hum: { name: "Sleepy hum", note: "a warm, low hummed 'mm-hmm!' with a tiny bell, very gentle",
      fn: (c, o, t) => { sing(c, o, t, n(-5), 0.45, 0.28, 0.006); sing(c, o, t + 0.3, n(2), 0.45, 0.5, 0.006); bell(c, o, t + 0.55, n(26), 0.18, CHIME, 1); } },
  };
  const SOUNDS = {
    pick: (c, o, t) => { hush(c, o, t, 0.14, 900, 1800, 0.18); note(c, o, t + 0.03, PENTA[5], 0.32, 0.22); },
    seat: (c, o, t, n) => { knock(c, o, t, 180, 0.6); hush(c, o, t, 0.12, 600, 300, 0.12); note(c, o, t + 0.04, PENTA[3 + ((n || 0) % 5)], 0.42, 0.34); },
    bin: (c, o, t) => { knock(c, o, t, 140, 0.6); hush(c, o, t, 0.16, 500, 250, 0.15); },
    oops: (c, o, t) => { note(c, o, t, PENTA[4], 0.52, 0.26); note(c, o, t + 0.12, PENTA[2], 0.52, 0.4); },
    hint: (c, o, t) => { note(c, o, t, PENTA[7], 0.3, 0.4, 0.01); note(c, o, t + 0.09, PENTA[9], 0.22, 0.5, 0.01); },
    win: (c, o, t) => (WINS[window.STUFFY_SOUND.win] || WINS.squeaks).fn(c, o, t),
    tap: (c, o, t) => knock(c, o, t, 260, 0.347),
    squeak: (c, o, t, n) => squeak(c, o, t, PENTA[(n || 0) % 8] * 1.7, 0.3),   // one squeak per plushie in the heart wave, climbing
  };
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  const OFFSET = 0.01;   // play() starts every sound 10 ms ahead
  function buzz(kind, at = 0) {   // at = seconds from now, the same as the note's start
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  // the win tune's strong beats (first one 40 ms late, so the last move's tick doesn't swallow it)
  const WIN_BEATS = { squeaks: [["medium", 0.04], ["light", 0.32], ["medium", 0.55]] };   // squeak, squeak, SQUEAK, sparkle
  const last = {};
  window.STUFFY_SOUND = {
    buzz,
    on: true,
    win: "squeaks",   // Jaime's pick (2026-12-22): Squeaky toy chorus
    WINS,
    play(kind, n) {
      if (kind === "win") (WIN_BEATS[this.win] || [["medium", 0.04]]).forEach(([k, at]) => buzz(k, at));   // before the mute check: a muted game still buzzes
      if (!this.on || !SOUNDS[kind]) return;
      const c = audio(); if (!c) return;
      const now = c.currentTime, t = now + 0.01;
      const soft = last[kind] && now - last[kind] < 0.09; last[kind] = now;
      let o = out; if (soft) { o = c.createGain(); o.gain.value = 0.5; o.connect(out); }
      SOUNDS[kind](c, o, t, n);
    },
  };
})();
