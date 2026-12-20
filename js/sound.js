/* Yarn Paws: soft sounds made with Web Audio (no sound files).
   Loudness follows the shared standard (hub notes: volume-standard.md): every sound goes through
   one master volume, a gentle compressor, then a safety limiter. */
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null;

  // master volume, tuned so the yarn pluck (the sound you hear most) measures -32
  const VOLUME = 0.086;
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
      lp.type = 'lowpass'; lp.frequency.value = 6000;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener('visibilitychange', () => { audioStale = true; });
  window.addEventListener('pageshow', () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.state !== 'running') && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));
  // true when sound is on but asleep (a drag can't wake it; the game then shows "tap for sound")
  const asleep = () => on && (!ctx || stuckAudio(ctx));

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = 'sine', attack = 0.006, vib = 0 }) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + 0.005 + t;
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.7);
    if (vib) {
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 7; lg.gain.value = vib;
      lfo.connect(lg).connect(o.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.05);
    }
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn).connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise({ t = 0, dur = 0.12, vol = 0.3, f0 = 2000, f1 = 600, q = 1.2 }) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + 0.005 + t;
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), gn = c.createGain();
    src.buffer = noiseBuf;
    bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp).connect(gn).connect(master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  // a major pentatonic, so a long yarn plays a little tune as it grows
  const PENTA = [0, 2, 4, 7, 9];
  const note = (k) => 440 * Math.pow(2, (PENTA[k % 5] + 12 * Math.floor(k / 5) - 5) / 12);

  return {
    set(v) { on = !!v; if (!on && ctx) { try { ctx.suspend(); } catch (e) { /* ignore */ } } },
    unlock() { revive(); ensure(); },
    asleep,
    // the yarn moves one square: a soft wooden pluck that climbs as the yarn gets longer
    // (higher notes sound louder to our ears, so they play a little softer to stay even)
    step(len) { const f = note(Math.min(12, len)), v = 0.5 * Math.sqrt(415 / f); tone({ f0: f, dur: 0.11, vol: v, type: 'triangle' }); tone({ f0: f * 2, dur: 0.05, vol: v * 0.24 }); },
    // the yarn rolls back a square
    back(len) { const f = note(Math.min(12, len)) * 0.75; tone({ f0: f, f1: f * 0.9, dur: 0.08, vol: 0.4 * Math.sqrt(415 / f), type: 'triangle' }); },
    // a kitten gets her yarn: a tiny happy "mew"
    mew(k = 0) { const f = 620 * Math.pow(2, (k % 4) / 12); tone({ f0: f, f1: f * 1.55, dur: 0.26, vol: 0.42, type: 'sine', vib: 14 }); tone({ f0: f * 1.5, f1: f * 1.2, t: 0.16, dur: 0.18, vol: 0.2 }); },
    // a tap on a kitten with no yarn yet
    hello() { tone({ f0: 880, f1: 1150, dur: 0.14, vol: 0.22, vib: 18 }); },
    // a whole yarn rolls back up
    snip() { noise({ dur: 0.16, vol: 0.32, f0: 2600, f1: 700 }); tone({ f0: 520, f1: 330, dur: 0.14, vol: 0.18, type: 'triangle' }); },
    // every yarn joined but some squares are still bare
    boop() { tone({ f0: 330, f1: 290, dur: 0.18, vol: 0.4, type: 'triangle' }); tone({ f0: 262, t: 0.12, dur: 0.2, vol: 0.32, type: 'triangle' }); },
    // Mochi's hint
    hint() { [0, 2, 4, 7].forEach((k, i) => tone({ f0: note(k + 5), t: i * 0.07, dur: 0.22, vol: 0.2 })); },
    // a kitten in the win wave
    cheer(k) { tone({ f0: note(5 + (k % 9)), dur: 0.16, vol: 0.28, type: 'triangle' }); },
    // the win: a happy run up and a soft purr underneath
    win() {
      [0, 2, 4, 5, 7, 10].forEach((k, i) => tone({ f0: note(k + 3), t: i * 0.09, dur: 0.32, vol: 0.27, type: 'triangle' }));
      tone({ f0: note(13), t: 0.6, dur: 0.7, vol: 0.22, vib: 6 });
      const c = ensure(); if (!c) return;
      // purr: a low hum wobbling about 24 times a second
      const t0 = c.currentTime + 0.05, o = c.createOscillator(), am = c.createOscillator(), amg = c.createGain(), gn = c.createGain();
      o.type = 'triangle'; o.frequency.value = 92;
      am.frequency.value = 24; amg.gain.value = 0.16;
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.18, t0 + 0.25);
      gn.gain.setValueAtTime(0.18, t0 + 1.0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      am.connect(amg).connect(gn.gain);
      o.connect(gn).connect(master);
      o.start(t0); am.start(t0); o.stop(t0 + 1.7); am.stop(t0 + 1.7);
    },
  };
})();
