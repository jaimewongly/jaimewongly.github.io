// Snowfall Stars sounds, made with the Web Audio API (no sound files).
// Loudness follows the shared standard (hub notes: volume-standard.md): every voice goes into one master
// volume, then a gentle compressor, then a safety limiter. The most-heard sound (placing a star)
// measures about -32; the win stays within about +11 dB of that.
// Phones pause audio when the page is hidden. Like Double Bubble's wakeAudio, the next real tap
// rebuilds the sound if it's asleep; a long-press can't, so the game shows a "tap to bring the sound back" hint.
window.SND = (() => {
  const VOLUME = 0.05;   // tuned with sound-lab's volume-check so "press" measures -32
  let ctx = null, out = null, on = true, noiseBuf = null, lastHop = 0, stale = false;

  // The loudness standard shared by all the games: one master volume, a gentle compressor so the
  // win never gets harsh, then a safety limiter for the peaks.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (ctx) try { ctx.close(); } catch (e) { /* ignore */ }
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = VOLUME; outChain(ctx, out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    stale = false;
    return ctx;
  }
  /* Double Bubble's wakeAudio: a real tap may rebuild a sleeping context; anything else only nudges it */
  function wake(fromGesture) {
    if (!ctx || ctx.state === 'closed' || (fromGesture && (stale || ctx.state !== 'running'))) { if (!build()) return null; }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  document.addEventListener('visibilitychange', () => { stale = true; });
  window.addEventListener('pageshow', () => { stale = true; });
  const unlock = () => { if (on) { try { wake(true); } catch (e) { /* ignore */ } } };
  // these count as a real "tap" for the browser; pointerdown and long-presses don't
  ['touchend', 'pointerup', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  const ensure = () => { if (!on) return null; try { return wake(false); } catch (e) { return null; } };

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = 'sine', attack = 0.006 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur * 0.8);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(out);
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
    src.connect(f); f.connect(g); g.connect(out);
    src.start(s, Math.random() * 0.3); src.stop(s + dur + 0.05);
  }
  /* a small glassy bell: a pure tone with a soft inharmonic overtone */
  function bell(f0, t = 0, vol = 0.12, dur = 0.6) {
    tone({ f0, t, dur, vol, type: 'sine', attack: 0.004 });
    tone({ f0: f0 * 2.76, t, dur: dur * 0.45, vol: vol * 0.32, type: 'sine', attack: 0.003 });
  }

  const SCALE = [783.99, 880, 987.77, 1046.5, 1174.7, 1318.5, 1568, 1760];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  return {
    get on() { return on; },
    set(v) { on = !!v; },
    unlock,
    /* true when sound is on but asleep and only a real tap can wake it */
    asleep() { return on && !!ctx && (stale || ctx.state !== 'running'); },

    // a snowflake-star settles: a soft frosty "fff" and a crystal tink
    press() {
      noise({ dur: 0.07, from: 6000, to: 3000, vol: 0.15, q: 0.7 });
      bell(pick(SCALE), 0.01, 0.26, 0.5);
    },
    // brushing one away: a soft rising whisk
    peel() {
      noise({ dur: 0.14, from: 1400, to: 5200, vol: 0.95, q: 1.1 });
      tone({ f0: 660, f1: 520, dur: 0.12, vol: 0.34, type: 'triangle' });
    },
    // a dot: a tiny crunch in the snow
    tick() { noise({ dur: 0.05, from: 2600, to: 1500, vol: 2.3, q: 1.5 }); tone({ f0: 1900, dur: 0.035, vol: 0.13 }); },
    // a row, column or patch gets its stars
    chime() { [1318.5, 1760].forEach((f, i) => bell(f, i * 0.08, 0.12, 0.7)); },
    // a gentle "hmm"
    boop() { tone({ f0: 300, f1: 230, dur: 0.22, vol: 0.4, type: 'triangle' }); tone({ f0: 150, dur: 0.18, vol: 0.25 }); },
    // the win: a bell for each star as it hops, rising
    hop(k = 0) {
      const c = ensure(); if (!c) return;
      if (c.currentTime - lastHop < 0.04) return;
      lastHop = c.currentTime;
      bell(SCALE[k % SCALE.length], 0, 0.19, 0.45);
    },
    // the window glows: a warm swell, sleigh-bell shimmer and a soft music-box run
    glow() {
      [261.63, 329.63, 392, 523.25].forEach((f, i) => tone({ f0: f, dur: 2.4, vol: 0.1, type: 'sine', attack: 0.5, t: i * 0.05 }));
      for (let i = 0; i < 9; i++) noise({ t: 0.1 + i * 0.11, dur: 0.07, from: 8500, to: 7000, vol: 0.1, q: 3 });
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(f, 0.35 + i * 0.16, 0.16, 0.9));
    },
    // Pom cheers: a happy little "wheee"
    cheer() {
      tone({ f0: 620, f1: 1180, dur: 0.2, vol: 0.36, type: 'triangle' });
      tone({ f0: 760, f1: 1420, dur: 0.24, vol: 0.33, type: 'triangle', t: 0.2 });
    },
  };
})();
