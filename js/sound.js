// Gentle circus sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a soft low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastRustle = 0;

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
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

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

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, G4: 392, E4: 329.63, C4: 261.63 };

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },

    // a soft "pop" as a tent goes up
    pop() {
      tone({ f0: 520, f1: 980, dur: 0.09, vol: 0.22, attack: 0.004 });
      tone({ f0: 1400, dur: 0.06, vol: 0.04, type: "triangle", t: 0.03, attack: 0.002 });
    },
    // a grassy rustle (rate-limited so a long drag stays soft)
    rustle() {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastRustle < 0.06) return;
      lastRustle = c.currentTime;
      noise({ dur: 0.11, from: 3800, to: 2400, vol: 0.05, q: 0.8 });
    },
    // clearing a square, undo
    tick() { tone({ f0: 1500, dur: 0.035, vol: 0.06, type: "triangle", attack: 0.002 }); },
    // a clue ticket turned green
    chime(t = 0.05) {
      tone({ f0: N.E5 * 2, dur: 0.42, vol: 0.07, type: "triangle", t });
      tone({ f0: N.G5 * 2, dur: 0.5, vol: 0.065, type: "triangle", t: t + 0.07 });
    },
    // two tents touching
    boop() { tone({ f0: 240, f1: 190, t: 0.05, dur: 0.24, vol: 0.2, attack: 0.02 }); },
    // the win: a tiny calliope waltz
    calliope(t = 0) {
      const tune = [["G5", 1], ["E5", 1], ["G5", 1], ["C6", 2], ["B5", 1], ["A5", 1], ["G5", 1], ["E5", 1], ["F5", 1], ["D5", 1], ["G5", 3], ["C6", 3]];
      const beat = 0.16;
      let at = t;
      tune.forEach(([nt, len]) => {
        tone({ f0: N[nt], dur: beat * len * 0.95 + 0.06, vol: 0.075, type: "triangle", t: at, attack: 0.01, vib: 0.006 });
        tone({ f0: N[nt] * 2, dur: beat * len * 0.6, vol: 0.02, type: "sine", t: at, attack: 0.01 });
        at += beat * len;
      });
      // oom-pah under it
      for (let b = 0; b < 6; b++) {
        tone({ f0: b % 2 ? N.G4 / 2 : N.C4 / 2, dur: 0.16, vol: 0.09, type: "triangle", t: t + b * beat * 3, attack: 0.008 });
        tone({ f0: N.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat, attack: 0.005 });
        tone({ f0: N.E4, dur: 0.1, vol: 0.03, type: "triangle", t: t + b * beat * 3 + beat * 2, attack: 0.005 });
      }
    },
    // the little train: soft chuffs and one toot
    chuff(t = 0, beats = 10, gap = 0.2, whistle = true) {
      for (let i = 0; i < beats; i++) noise({ t: t + i * (gap + (whistle ? 0 : i * 0.03)), dur: 0.12, from: 900, to: 500, vol: i % 2 ? 0.035 : 0.05, q: 0.6 });
      if (whistle) {
        tone({ f0: 740, dur: 0.32, vol: 0.05, type: "triangle", t: t + 0.05, vib: 0.01 });
        tone({ f0: 932, dur: 0.32, vol: 0.04, type: "triangle", t: t + 0.05, vib: 0.01 });
      }
    },
    // parked: a little two-note toot and a hiss of steam
    toot(t = 0) {
      tone({ f0: 740, dur: 0.2, vol: 0.05, type: "triangle", t, vib: 0.01 });
      tone({ f0: 932, dur: 0.2, vol: 0.04, type: "triangle", t, vib: 0.01 });
      tone({ f0: 740, dur: 0.42, vol: 0.05, type: "triangle", t: t + 0.26, vib: 0.012 });
      tone({ f0: 932, dur: 0.42, vol: 0.04, type: "triangle", t: t + 0.26, vib: 0.012 });
      noise({ t: t + 0.1, dur: 0.5, from: 3000, to: 1800, vol: 0.025, q: 0.5 });
    },
    // balloons drifting up: a few soft rising "whee"s
    whee(t = 0) {
      for (let i = 0; i < 3; i++) tone({ f0: 420 + i * 90, f1: 820 + i * 140, dur: 0.34, vol: 0.05, type: "triangle", t: t + i * 0.11, attack: 0.02, vib: 0.01 });
    },
    // popcorn pops
    pops(t = 0, k = 7) { for (let i = 0; i < k; i++) noise({ t: t + i * 0.07 + Math.random() * 0.04, dur: 0.04, from: 2600, to: 1800, vol: 0.06, q: 2 }); },
  };
})();
