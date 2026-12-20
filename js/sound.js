// Gentle sounds made with the Web Audio API (no sound files). One quiet master gain and a soft
// low-pass filter keep everything cozy.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastTwinkle = 0;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 5000;
      master = ctx.createGain(); master.gain.value = 0.22;
      master.connect(lp); lp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = 'sine', attack = 0.008 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur * 0.8);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(master);
    o.start(s); o.stop(s + dur + 0.05);
  }

  // filtered noise: a paper "pomf", a whoosh, a firework pop
  function noise({ t = 0, dur = 0.15, from = 600, to = 300, vol = 0.1, q = 0.8, type = 'lowpass' }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t, src = c.createBufferSource(); src.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, s); f.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(s, Math.random() * 0.3); src.stop(s + dur + 0.05);
  }

  const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },

    // a lantern lights: a soft paper "pomf" and a warm chime
    pomf() {
      noise({ dur: 0.16, from: 900, to: 220, vol: 0.32, q: 0.6 });
      tone({ f0: 150, f1: 95, dur: 0.14, vol: 0.18, attack: 0.006 });
      tone({ f0: 784, dur: 0.5, vol: 0.075, type: 'triangle', t: 0.05 });
      tone({ f0: 1175, dur: 0.42, vol: 0.04, type: 'triangle', t: 0.08 });
    },
    // taking a lantern down: a quieter, falling pomf
    unpomf() {
      noise({ dur: 0.12, from: 500, to: 180, vol: 0.18, q: 0.6 });
      tone({ f0: 520, f1: 390, dur: 0.18, vol: 0.05, type: 'triangle' });
    },
    // a dot, undo
    tick() { tone({ f0: 1650, dur: 0.035, vol: 0.07, type: 'triangle', attack: 0.002 }); },
    // two lanterns now see each other, or a number has too many
    boop() { tone({ f0: 220, f1: 175, t: 0.07, dur: 0.26, vol: 0.2, attack: 0.02 }); },
    // a number just got exactly enough lanterns
    chime(t = 0.06) { tone({ f0: 1568, dur: 0.4, vol: 0.05, type: 'triangle', t }); },
    // the win: a rising shimmer for the wave, then twinkles and firework pops
    wave() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone({ f0: f, dur: 0.6, vol: 0.075, type: 'triangle', t: i * 0.11 }));
      noise({ dur: 0.9, from: 700, to: 3000, vol: 0.03, q: 0.7, type: 'bandpass' });
    },
    twinkle() {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastTwinkle < 0.06) return;
      lastTwinkle = c.currentTime;
      const f = pick(PENTA);
      tone({ f0: f, dur: 0.3, vol: 0.045, type: 'triangle', attack: 0.003 });
      tone({ f0: f * 2, dur: 0.12, vol: 0.012, attack: 0.003 });
    },
    firework() {
      noise({ dur: 0.09, from: 2400, to: 600, vol: 0.12, q: 0.9, type: 'bandpass' });
      for (let k = 0; k < 5; k++) tone({ f0: pick(PENTA) * (k % 2 ? 1 : 2), dur: 0.22, vol: 0.022, type: 'triangle', t: 0.06 + k * 0.045 + Math.random() * 0.02 });
    },
  };
})();
