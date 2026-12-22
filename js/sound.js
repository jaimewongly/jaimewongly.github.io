// Dress-Up Closet sounds, made by the Sound Lab session (2026-12-22). Soft and short, made on the fly.
// It has no files to load and builds the house chain itself (gain, compressor, limiter).
//
// The game uses one call: CLOSET_SOUND.play(kind, n). It plays nothing while sound is off: the game
// passes that in with CLOSET_SOUND.on = own.sound.
//   "friend"  picking a friend: a little "hello" (two soft marimba notes; n = the friend's place in the
//             row, so each friend has their own pair of notes)
//   "wear"    trying something on / a new colour: a soft fabric swish and a gentle ding
//             (n = the tile's place in its row, so each colour rings a different note)
//   "hat"     a piece that is a new thing, not a recolour (a hat, a fruit): the swish with a soft pop
//   "paper"   switching wallpaper: a papery "fwip" and a low wooden tok
//   "reset"   back to the usual look: the swish backwards and two notes falling
//   "done"    an outfit finished (every piece changed): a small music-box flourish
//   "tap"     any other button: the soft wooden tok
// "saved" plays by itself: CLOSET_SOUND.saved() after each change plays a quiet "tucked away" chime
// once the player stops changing things (1.2 s later). Fast tapping hears it only once, at the end.
//
// Gentle when tapped fast: a sound of the same kind starting within 90 ms of the last one plays softer.
// The levels follow the house volume standard: "wear" (the most-heard sound) sits at the house level,
// and "done" is the loudest, a few dB above it.
(function () {
  "use strict";
  let ctx = null, out = null;
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); out = chain(ctx, ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function chain(c, dest) {
    const g = c.createGain(); g.gain.value = 0.174;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6000; lp.Q.value = 0.5;   // nothing sharp up top
    g.connect(lp).connect(comp).connect(lim).connect(dest);
    return g;
  }

  // ---- building blocks (c = context, o = output, t = start time) ----
  // a pure note with a soft start; parts = [[ratio, amp, decay]] for bell-like colours
  function bell(c, o, t, f, vol, parts) {
    (parts || [[1, 1, 0.5]]).forEach(([r, a, d]) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.frequency.value = f * r;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(g).connect(o); osc.start(t); osc.stop(t + d + 0.05);
    });
  }
  let noiseBuf = null;
  function noise(c, o, t, dur, f, to, q, vol, attack) {
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const a = attack || dur * 0.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(g).connect(o); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  const MARIMBA = [[1, 1, 0.35], [3.99, 0.18, 0.06]];
  const CELESTA = [[1, 1, 0.55], [2, 0.22, 0.25], [3, 0.06, 0.12]];
  const MUSICBOX = [[1, 1, 0.7], [3.01, 0.12, 0.2], [5.4, 0.05, 0.08]];
  const WOOD = [[1, 1, 0.07], [2.7, 0.25, 0.03]];
  // a cheerful pentatonic, so any two notes sound right together (C D E G A, up three octaves)
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const swish = (c, o, t, vol, up) => noise(c, o, t, 0.16, up === false ? 3400 : 1400, up === false ? 1400 : 3400, 0.9, vol, 0.06);

  // ---- the sounds; each takes (c, o, t, n) and is also what Sound Lab plays ----
  const SOUNDS = {
    friend: (c, o, t, n) => { const i = (n || 0) % 5; bell(c, o, t, PENTA[i], 0.55, MARIMBA); bell(c, o, t + 0.09, PENTA[i + 2], 0.5, MARIMBA); },
    wear: (c, o, t, n) => { swish(c, o, t, 0.16); bell(c, o, t + 0.05, PENTA[4 + ((n || 0) % 6)], 0.32, CELESTA); },
    hat: (c, o, t, n) => {
      swish(c, o, t, 0.14);
      const osc = c.createOscillator(), g = c.createGain();   // a soft round "pop"
      osc.frequency.setValueAtTime(380, t + 0.04); osc.frequency.exponentialRampToValueAtTime(760, t + 0.1);
      g.gain.setValueAtTime(0.0001, t + 0.04); g.gain.exponentialRampToValueAtTime(0.35, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g).connect(o); osc.start(t + 0.04); osc.stop(t + 0.2);
      bell(c, o, t + 0.1, PENTA[5 + ((n || 0) % 5)], 0.26, CELESTA);
    },
    paper: (c, o, t) => { noise(c, o, t, 0.22, 900, 2600, 0.7, 0.34, 0.1); bell(c, o, t + 0.12, 330, 0.9, WOOD); },
    reset: (c, o, t) => { swish(c, o, t, 0.14, false); bell(c, o, t + 0.04, PENTA[4], 0.42, MARIMBA); bell(c, o, t + 0.13, PENTA[2], 0.42, MARIMBA); },
    saved: (c, o, t) => { bell(c, o, t, PENTA[7], 0.16, CELESTA); bell(c, o, t + 0.08, PENTA[5], 0.18, CELESTA); },
    done: (c, o, t) => {
      [[PENTA[0], 0], [PENTA[2], 0.09], [PENTA[3], 0.18], [PENTA[5], 0.3]].forEach(([f, at]) => bell(c, o, t + at, f, 0.42, MUSICBOX));
      bell(c, o, t + 0.3, PENTA[7], 0.28, MUSICBOX);
      [PENTA[9], PENTA[8], PENTA[9] * 1.5].forEach((f, i) => bell(c, o, t + 0.45 + i * 0.07, f, 0.1, CELESTA));
    },
    tap: (c, o, t) => bell(c, o, t, 520, 1.1, WOOD),
  };

  const last = {};
  let savedTimer = 0;
  window.CLOSET_SOUND = {
    on: true,
    sounds: SOUNDS, chain,   // for Sound Lab and tests
    play(kind, n) {
      if (!this.on || !SOUNDS[kind]) return;
      const c = audio(); if (!c) return;
      const now = c.currentTime, t = now + 0.01;
      const soft = last[kind] && now - last[kind] < 0.09;   // tapped fast: play it softer
      last[kind] = now;
      let o = out;
      if (soft) { o = c.createGain(); o.gain.value = 0.5; o.connect(out); }
      SOUNDS[kind](c, o, t, n);
    },
    // call after every change that saves; the chime plays once things go quiet
    saved() {
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => this.play("saved"), 1200);
    },
    cancelSaved() { clearTimeout(savedTimer); },
  };
})();
