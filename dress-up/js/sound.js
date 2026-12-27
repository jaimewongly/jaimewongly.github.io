// Dress-Up Closet sounds, made by the Sound Lab session (2026-12-22). Soft and short, made on the fly.
// It has no files to load and builds the house chain itself (gain, compressor, limiter).
//
// Round 2 (2026-12-22): Jaime found round 1 "all too bright and twangy... harsh, overly strong". So:
//   - everything is an octave lower;
//   - the notes are pure, with no bright overtones (those made the twang);
//   - the attacks are softer (15-25 ms instead of 6);
//   - a 2600 Hz low-pass sits over the set;
//   - the whole set is about 6 dB quieter.
//
// The game uses one call: CLOSET_SOUND.play(kind, n). It plays nothing while sound is off: the game
// passes that in with CLOSET_SOUND.on = own.sound.
//   "friend"  picking a friend: two soft, round notes (n = the friend's place in the row, so each friend
//             has their own pair)
//   "wear"    a new colour: a hush of fabric and one soft note (n = the tile's place in its row)
//   "hat"     a new thing (a hat, glasses, a fruit): the hush with a soft low "bloop"
//   "paper"   wallpaper: a soft papery brush and a low, muffled wooden knock
//   "reset"   back to the usual look: two soft notes falling
//   "done"    an outfit finished: a gentle three-note music-box rise
//   "tap"     any other button: a muffled wooden knock
//   "saved"   unused since Jaime didn't want a second sound after each tap; kept so old callers don't break
// Gentle when tapped fast: a sound of the same kind starting within 90 ms of the last one plays softer.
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
    ctx = null; out = null;
    const c = audio(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));
  function chain(c, dest) {
    const g = c.createGain(); g.gain.value = 0.0327;   // round 1 was 0.174
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.5;   // nothing bright up top
    g.connect(lp).connect(comp).connect(lim).connect(dest);
    return g;
  }

  // ---- building blocks (c = context, o = output, t = start time) ----
  // a soft, pure note: a sine with a gentle start, and a quiet octave-below sine for warmth
  function note(c, o, t, f, vol, dur, attack) {
    const a = attack || 0.018;
    [[f, 1], [f / 2, 0.25]].forEach(([fr, amp]) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * amp, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(o); osc.start(t); osc.stop(t + dur + 0.05);
    });
  }
  let noiseBuf = null;
  function hush(c, o, t, dur, f, to, vol) {
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; lp.type = "lowpass"; lp.Q.value = 0.3;
    lp.frequency.setValueAtTime(f, t); lp.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(lp).connect(g).connect(o); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  // a muffled wooden knock: a short low sine that drops a little
  function knock(c, o, t, f, vol) {
    const osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(g).connect(o); osc.start(t); osc.stop(t + 0.16);
  }
  // a cheerful pentatonic, an octave lower than round 1 (C4 D4 E4 G4 A4, up two octaves)
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];

  const SOUNDS = {
    friend: (c, o, t, n) => { const i = (n || 0) % 5; note(c, o, t, PENTA[i + 2], 0.5, 0.32); note(c, o, t + 0.1, PENTA[i + 4], 0.45, 0.4); },
    wear: (c, o, t, n) => { hush(c, o, t, 0.18, 700, 1500, 0.22); note(c, o, t + 0.05, PENTA[4 + ((n || 0) % 5)], 0.4, 0.38, 0.02); },
    hat: (c, o, t, n) => {
      hush(c, o, t, 0.18, 700, 1500, 0.2);
      const osc = c.createOscillator(), g = c.createGain();   // a soft low "bloop"
      osc.frequency.setValueAtTime(220, t + 0.04); osc.frequency.exponentialRampToValueAtTime(400, t + 0.12);
      g.gain.setValueAtTime(0.0001, t + 0.04); g.gain.exponentialRampToValueAtTime(0.45, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g).connect(o); osc.start(t + 0.04); osc.stop(t + 0.24);
      note(c, o, t + 0.12, PENTA[5 + ((n || 0) % 4)], 0.3, 0.36, 0.02);
    },
    paper: (c, o, t) => { hush(c, o, t, 0.24, 500, 1300, 0.26); knock(c, o, t + 0.12, 200, 0.55); },
    reset: (c, o, t) => { note(c, o, t, PENTA[6], 0.42, 0.3); note(c, o, t + 0.11, PENTA[4], 0.42, 0.4); },
    saved: () => {},
    done: (c, o, t) => {
      [[PENTA[2], 0], [PENTA[3], 0.13], [PENTA[5], 0.26]].forEach(([f, at]) => note(c, o, t + at, f, 0.636, 0.55, 0.015));
      note(c, o, t + 0.26, PENTA[7], 0.353, 0.7, 0.03);
    },
    tap: (c, o, t) => knock(c, o, t, 260, 0.7),
  };

  const last = {};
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
    saved() {}, cancelSaved() {},
  };
})();
