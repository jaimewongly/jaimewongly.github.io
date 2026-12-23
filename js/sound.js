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
    const g = c.createGain(); g.gain.value = 0.09;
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
    if (ctx && !(stale || ctx.state !== "running") ) return;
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
  const SOUNDS = {
    pick: (c, o, t) => { hush(c, o, t, 0.14, 900, 1800, 0.18); note(c, o, t + 0.03, PENTA[5], 0.32, 0.22); },
    seat: (c, o, t, n) => { knock(c, o, t, 180, 0.6); hush(c, o, t, 0.12, 600, 300, 0.12); note(c, o, t + 0.04, PENTA[3 + ((n || 0) % 5)], 0.42, 0.34); },
    bin: (c, o, t) => { knock(c, o, t, 140, 0.6); hush(c, o, t, 0.16, 500, 250, 0.15); },
    oops: (c, o, t) => { note(c, o, t, PENTA[4], 0.36, 0.26); note(c, o, t + 0.12, PENTA[2], 0.36, 0.4); },
    hint: (c, o, t) => { note(c, o, t, PENTA[7], 0.3, 0.4, 0.01); note(c, o, t + 0.09, PENTA[9], 0.22, 0.5, 0.01); },
    win: (c, o, t) => {
      [5, 6, 7, 9, 8, 9, 10].forEach((k, i) => note(c, o, t + i * 0.13, PENTA[k], 0.42, 0.5, 0.012));
      [PENTA[5], PENTA[7], PENTA[9]].forEach((f) => note(c, o, t + 7 * 0.13 + 0.05, f, 0.28, 1.2, 0.02));
    },
    tap: (c, o, t) => knock(c, o, t, 260, 0.7),
  };
  const last = {};
  window.STUFFY_SOUND = {
    on: true,
    play(kind, n) {
      if (!this.on || !SOUNDS[kind]) return;
      const c = audio(); if (!c) return;
      const now = c.currentTime, t = now + 0.01;
      const soft = last[kind] && now - last[kind] < 0.09; last[kind] = now;
      let o = out; if (soft) { o = c.createGain(); o.gain.value = 0.5; o.connect(out); }
      SOUNDS[kind](c, o, t, n);
    },
  };
})();
