// Soft paper-and-post-office sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a soft low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastRustle = 0, lastTick = 0;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.196;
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
      lp.type = "lowpass"; lp.frequency.value = 5000;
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
    ctx = null; master = null; noiseBuf = null; lastRustle = -1;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = "sine", attack = 0.008, vib = 0 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur * 0.8);
    if (vib) { // a little wobble, like a steam organ pipe
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = 6.2; lg.gain.value = f0 * vib;
      l.connect(lg); lg.connect(o.frequency); l.start(s); l.stop(s + dur + 0.05);
    }
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(master);
    o.start(s); o.stop(s + dur + 0.05);
  }

  function noise({ t = 0, dur = 0.12, from = 2000, to = 2000, vol = 0.05, q = 1, type = "bandpass" }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const bp = c.createBiquadFilter(); bp.type = type; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, s); bp.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(s, Math.random() * 0.3); src.stop(s + dur + 0.05);
  }

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.5, G4: 392, C4: 261.63 };
  const SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    // is the sound asleep (a phone paused it)? used to show "tap anywhere for sound"
    asleep() { return on && !!ctx && (audioStale || ctx.state !== "running"); },

    // the box grows a square: a soft paper tick, a little higher as it grows
    tick(area = 1) {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastTick < 0.035) return;
      lastTick = c.currentTime;
      const f = 900 + Math.min(18, area) * 45;
      tone({ f0: f, dur: 0.04, vol: 0.09, type: "triangle", attack: 0.002 });
      noise({ dur: 0.03, from: 4200, to: 3600, vol: 0.03, q: 1.2 });
    },
    // wrapping a parcel: a crinkly fold, and a bright pluck when the size is right
    wrap(right = false) {
      noise({ dur: 0.09, from: 2600, to: 5200, vol: 0.09, q: 0.7 });
      noise({ t: 0.07, dur: 0.08, from: 4200, to: 2400, vol: 0.06, q: 0.9 });
      tone({ f0: 330, f1: 520, t: 0.02, dur: 0.1, vol: 0.18, attack: 0.004 });
      if (right) {
        tone({ f0: N.E5 * 2, t: 0.1, dur: 0.32, vol: 0.06, type: "triangle", attack: 0.004 });
        tone({ f0: N.A5 * 2, t: 0.16, dur: 0.36, vol: 0.05, type: "triangle", attack: 0.004 });
      }
    },
    // unwrapping: a quick swish going down
    unwrap() {
      noise({ dur: 0.16, from: 4600, to: 1400, vol: 0.08, q: 0.8 });
      tone({ f0: 620, f1: 360, dur: 0.12, vol: 0.12, attack: 0.004 });
    },
    // undo / restart: a light tick
    tap() { tone({ f0: 1300, dur: 0.035, vol: 0.07, type: "triangle", attack: 0.002 }); },
    // a rule is broken: a gentle low boop
    boop() { tone({ f0: 240, f1: 190, t: 0.04, dur: 0.24, vol: 0.2, attack: 0.02 }); },
    // a hint from Mabel: two soft notes
    hint() {
      tone({ f0: N.G5, dur: 0.18, vol: 0.07, type: "triangle" });
      tone({ f0: N.C6, t: 0.1, dur: 0.28, vol: 0.07, type: "triangle" });
    },
    // the win, part 1: a little pop for each bow (k = which bow, climbing the scale)
    bow(t = 0, k = 0) {
      const f = SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1);
      tone({ f0: f * 0.9, f1: f * 1.6, t, dur: 0.08, vol: 0.12, attack: 0.003 });
      tone({ f0: f * 2, t: t + 0.02, dur: 0.12, vol: 0.03, type: "triangle", attack: 0.002 });
    },
    // part 2: the postmark lands with a soft thump
    thump(t = 0) {
      tone({ f0: 150, f1: 70, t, dur: 0.2, vol: 0.34, attack: 0.004 });
      noise({ t, dur: 0.1, from: 1400, to: 500, vol: 0.12, q: 0.6, type: "lowpass" });
    },
    // part 3: a twinkly run up and down as the envelopes flutter
    twinkle(t = 0) {
      const run = [N.C5, N.E5, N.G5, N.C6, N.E6, N.D6, N.C6, N.G5, N.C6];
      run.forEach((f, i) => tone({ f0: f, t: t + i * 0.085, dur: 0.3, vol: 0.06, type: "triangle", attack: 0.006 }));
      tone({ f0: N.C4, t, dur: 0.5, vol: 0.08, type: "triangle" });
      tone({ f0: N.G4, t: t + 0.34, dur: 0.6, vol: 0.06, type: "triangle" });
    },
  };
})();
