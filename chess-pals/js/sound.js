/* Chess Pals: soft wooden sounds made with Web Audio (no sound files).
   Loudness follows the shared standard (hub notes: volume-standard.md): every sound goes through
   one master volume, a gentle compressor, then a safety limiter. */
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null;

  // master volume, tuned so the piece "tok" (the sound you hear most) measures -32
  const VOLUME = 0.0631;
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
      master = ctx.createGain(); master.gain.value = VOLUME; outChain(ctx, master);
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Phones pause audio when you leave the page; the next real tap builds a fresh context and plays a
  // silent blip to unlock it (same as the other games).
  let audioStale = false;
  document.addEventListener('visibilitychange', () => { audioStale = true; });
  window.addEventListener('pageshow', () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== 'running') && performance.now() - (c.__born || 0) > 1000;
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null;
    const c = ensure(); if (!c) return;
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  }
  ['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));
  const asleep = () => on && (!ctx || stuckAudio(ctx));

  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = 'sine', attack = 0.005 }) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + 0.005 + t, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise({ t = 0, dur = 0.06, vol = 0.3, f0 = 1800, f1 = 900, q = 2 }) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + 0.005 + t, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(bp).connect(g).connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
  }
  // a soft wooden "tok": a short knock plus a hollow little body
  const tok = (t = 0, pitch = 1, v = 1) => { noise({ t, dur: 0.05, vol: 0.5 * v, f0: 2600 * pitch, f1: 1200 * pitch, q: 3 }); tone({ f0: 520 * pitch, f1: 380 * pitch, t, dur: 0.09, vol: 0.55 * v, type: 'triangle', attack: 0.002 }); };
  const bell = (f, t = 0, v = 0.25, dur = 0.6) => { tone({ f0: f, t, dur, vol: v }); tone({ f0: f * 2.76, t, dur: dur * 0.35, vol: v * 0.25 }); };
  const C5 = 523.25, notes = (k) => C5 * Math.pow(2, k / 12);
  // the win: Jaime's Sound Lab pick (js/winsound.js), played into master so mute and volume apply
  const WIN_GAIN = 1.28;
  let winH = null;
  const hush = () => { if (winH) { winH.stop(); winH = null; } };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (sounds start at currentTime + 0.005 + at). Buzzes follow
  // their own switch, not the sound switch, so they come before any "sound off" check.
  const OFFSET = 0.005;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // the fanfare's strong beats, in seconds after win() (it starts 10 ms in): the first timpani, the big
  // brass note, the final chord, and the very end of the win show
  const WIN_BEATS = [['medium', 0.005], ['light', 0.715], ['heavy', 1.395], ['success', 2.1]];

  return {
    buzz,
    WIN_BEATS,
    set(v) { on = !!v; if (!on && ctx) { try { ctx.suspend(); } catch (e) { /* ignore */ } } },
    unlock() { revive(); ensure(); },
    asleep,
    pick() { tone({ f0: 1200, f1: 1500, dur: 0.05, vol: 0.184, attack: 0.002 }); },
    move(them) { tok(0, them ? 0.86 : 1, them ? 0.62 : 1); },
    capture(them) { tok(0, them ? 0.8 : 0.95, 0.7); tok(0.07, them ? 1.0 : 1.2, 0.45); },
    castle() { tok(0, 1, 0.75); tok(0.1, 0.9, 0.6); },
    check() { bell(notes(7), 0, 0.2, 0.5); bell(notes(11), 0.08, 0.16, 0.5); },
    promote() { [0, 4, 7, 12].forEach((k, i) => bell(notes(k + 7), i * 0.06, 0.12, 0.45)); },
    nope() { tone({ f0: 620, f1: 470, dur: 0.16, vol: 0.378, type: 'triangle', attack: 0.01 }); },
    hint() { bell(notes(16), 0, 0.12, 0.5); bell(notes(21), 0.1, 0.12, 0.5); },
    undo() { tone({ f0: 700, f1: 520, dur: 0.12, vol: 0.18, type: 'triangle' }); },
    win() {
      WIN_BEATS.forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c) return; hush(); winH = WinSound.play(c, master, WIN_GAIN); },
    // stops the win sound (a new game starts)
    hush,
    // a piece from the win rain landing on the card: a small, soft wooden tok; k walks the pitch up a few steps
    // and round again, so a run of landings sounds like pieces being set down one after another
    land(k = 0) { tok(0, 0.78 + 0.07 * (k % 6), 0.722); },
    // the mated king tips over: a low wooden thunk on the board, then a small bounce knock
    thunk() { noise({ dur: 0.09, vol: 0.6, f0: 1400, f1: 380, q: 1.6 }); tone({ f0: 210, f1: 115, dur: 0.24, vol: 0.75, type: 'triangle', attack: 0.002 }); tok(0.09, 0.7, 0.35); },
    lose() { [7, 4, 0, -5].forEach((k, i) => tone({ f0: notes(k), t: i * 0.16, dur: 0.3, vol: 0.28, type: 'triangle' })); },
    draw() { bell(notes(4), 0, 0.2, 0.6); bell(notes(4), 0.22, 0.2, 0.8); },
    start() { bell(notes(0), 0, 0.14, 0.4); bell(notes(7), 0.08, 0.14, 0.5); },
  };
})();
