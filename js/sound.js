// Sticker sounds made with the Web Audio API (no sound files). Clear, moderate levels (Jaime found
// earlier games too quiet on her phone). Phones pause audio when the page is hidden: the next tap
// resumes it, or builds a fresh one if it won't come back (Double Bubble's wakeAudio pattern).
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastPop = 0;

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 6500;
    const comp = ctx.createDynamicsCompressor();          // keeps busy moments from clipping
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0.42;
    master.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function wake() {
    if (ctx && (ctx.state === 'closed' || ctx.state === 'interrupted' || ctx.__stale)) {
      try { ctx.close(); } catch (e) { /* ignore */ }
      ctx = null;
    }
    if (!ctx && !build()) return null;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && ctx) ctx.__stale = true; });
  const ensure = () => { if (!on) return null; try { return wake(); } catch (e) { return null; } };

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = 'sine', attack = 0.006 }) {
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
  function noise({ t = 0, dur = 0.1, from = 2000, to = 800, vol = 0.1, q = 0.8, type = 'bandpass' }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t, src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, s); f.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + Math.min(0.012, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(s, Math.random() * 0.3); src.stop(s + dur + 0.05);
  }

  const SCALE = [659.25, 739.99, 783.99, 880, 987.77, 1046.5, 1174.7, 1318.5];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },

    // a sticker pressed down: a papery tap and a bright little pluck
    press() {
      noise({ dur: 0.05, from: 3200, to: 1400, vol: 0.22, q: 0.9 });
      tone({ f0: 210, f1: 120, dur: 0.08, vol: 0.2 });
      tone({ f0: pick(SCALE), dur: 0.28, vol: 0.13, type: 'triangle', t: 0.02 });
    },
    // peeling one off: a quick rising zip
    peel() {
      noise({ dur: 0.12, from: 900, to: 4200, vol: 0.13, q: 1.4 });
      tone({ f0: 420, f1: 700, dur: 0.1, vol: 0.06, type: 'triangle' });
    },
    // a pencil dot
    tick() { noise({ dur: 0.03, from: 4200, to: 2600, vol: 0.14, q: 2 }); tone({ f0: 1500, dur: 0.03, vol: 0.03 }); },
    // a row, column or patch gets its stars
    chime() { [1046.5, 1318.5].forEach((f, i) => tone({ f0: f, dur: 0.36, vol: 0.08, type: 'triangle', t: i * 0.07 })); },
    // a gentle "hmm"
    boop() { tone({ f0: 300, f1: 230, dur: 0.22, vol: 0.13, type: 'triangle' }); tone({ f0: 150, dur: 0.18, vol: 0.08 }); },
    // the win: a pop for each sticker hop, the rosette thwap, a twinkly run
    hop(k = 0) {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastPop < 0.04) return;
      lastPop = c.currentTime;
      tone({ f0: SCALE[k % SCALE.length], f1: SCALE[k % SCALE.length] * 1.5, dur: 0.14, vol: 0.12, type: 'sine' });
    },
    thwap() {
      noise({ dur: 0.18, from: 1400, to: 300, vol: 0.32, q: 0.6, type: 'lowpass' });
      tone({ f0: 160, f1: 70, dur: 0.22, vol: 0.28 });
    },
    run() { [1046.5, 1174.7, 1318.5, 1568, 1760, 2093].forEach((f, i) => tone({ f0: f, dur: 0.4, vol: 0.075, type: 'triangle', t: 0.18 + i * 0.075 })); },
  };
})();
