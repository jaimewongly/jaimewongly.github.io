/* Circuit Trace: soft sounds (from Yarn Paws) made with Web Audio (no sound files).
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

  // ---------- Sound Lab voice ----------
  // The sounds Jaime picked in the Sound Lab (sound-lab js/games/yarn-paws.js and the shared house
  // sounds in js/games/house.js) are written for the
  // lab's little toolkit (sound-lab js/synth.js): tones, filtered noise, bells and a small soft room.
  // This is a tiny copy of it. Everything goes into the game's master volume, so the sound switch,
  // the compressor and the limiter all still apply.
  const INST = {
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
  };
  // one soft room (a made-up 1.4 s echo) per audio context, so a fresh context after a phone
  // wake-up gets a fresh room and nothing from the old context is ever reused
  const labRooms = new WeakMap();
  function labRoom(c) {
    let R = labRooms.get(c);
    if (!R) {
      const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const verb = c.createConvolver(), soft = c.createBiquadFilter(), inp = c.createGain();
      verb.buffer = ir; soft.type = 'lowpass'; soft.frequency.value = 5000;
      inp.connect(soft).connect(verb).connect(master);
      const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      R = { inp, noise: nb };
      labRooms.set(c, R);
    }
    return R;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // play a lab recipe: fn(v) draws with v.tone / v.noise / v.bell; level scales the whole sound
  function lab(level, fn) {
    const c = ensure(); if (!c) return;
    const R = labRoom(c), t0 = c.currentTime + 0.005;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(master); wet.connect(R.inp);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const filt = (node, o) => {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) {
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        labEnv(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filt(osc, o).connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise; src.playbackRate.value = o.rate || 1;
        f.type = o.filter || 'bandpass';
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    fn(v);
  }
  // how loud each picked sound plays, matched to the loudness of the sound it replaced
  // (loudest 100 ms, ear-weighted, measured through this game's own output chain)
  // the power-on tune's eighth note, in seconds (about 188 beats a minute: bright and bouncy)
  const BEAT = 0.16;
  const LEVEL = { step: 1, mew: 2.24, snip: 0.78, cheer: 0.79, boop: 3.1, hint: 2.2, tap: 2.1 };
  // the pluck climbs with the yarn; these steps keep each note as loud as the old pluck at that note
  const stepLevel = (len) => LEVEL.step * Math.pow(10, (5.8 - 0.7 * Math.min(12, len)) / 20);

  return {
    set(v) { on = !!v; if (!on && ctx) { try { ctx.suspend(); } catch (e) { /* ignore */ } } },
    unlock() { revive(); ensure(); },
    asleep,
    // the yarn moves one square: a soft pluck that climbs as the yarn gets longer
    // (higher notes sound louder to our ears, so they play a little softer to stay even)
    // (Paw Pluck from the Sound Lab: a tiny thumb-piano note under a soft paw; stepLevel keeps
    // low and high notes even, just like before)
    step(len) { const f = note(Math.min(12, len)); lab(stepLevel(len), (v) => v.bell({ f: f * 2, vol: 0.2, parts: INST.kalimba, len: 0.18, attack: 0.004 })); },
    // the yarn rolls back a square
    back(len) { const f = note(Math.min(12, len)) * 0.75; tone({ f0: f, f1: f * 0.9, dur: 0.08, vol: 0.4 * Math.sqrt(415 / f), type: 'triangle' }); },
    // a kitten gets her yarn: Collar Bell, a tiny bell jingle on her collar (a step higher for
    // each kitten, as before)
    mew(k = 0) { const p = Math.pow(2, (k % 4) / 12); lab(LEVEL.mew, (v) => [0, 0.06, 0.12].forEach((at, i) => v.bell({ at, f: [1318.51, 1479.98, 1318.51][i] * p, vol: 0.07, parts: INST.triangle, len: 0.45, wet: 0.3 }))); },
    // a tap on a kitten with no yarn yet
    hello() { tone({ f0: 880, f1: 1150, dur: 0.14, vol: 0.22, vib: 18 }); },
    // a whole yarn rolls back up: Spool Spin, a quick little wooden run going down
    snip() { lab(LEVEL.snip, (v) => [note(9), note(7), note(5), note(3)].forEach((f, i) => v.bell({ at: i * 0.035, f, vol: 0.16 - i * 0.02, parts: INST.marimba, len: 0.3 }))); },
    // every yarn joined but some squares are still bare: the house Soft Boop, a round little 'boop' going down
    boop() { lab(LEVEL.boop, (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: 'triangle', lp: 1800, attack: 0.01 })); },
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
    // Mochi's hint: the house Bright Idea, two twinkles going up, 'ding-ding!'
    hint() { lab(LEVEL.hint, (v) => { v.bell({ f: 1318.51, vol: 0.05, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: 1760, vol: 0.05, parts: INST.glock, wet: 0.3 }); }); },
    // a trace lights up in the win wave: a tiny chiptune blip, climbing trace by trace
    cheer(k) { lab(LEVEL.cheer, (v) => v.tone({ f: note(5 + (k % 9)) * 2, dur: 0.09, vol: 0.09, type: 'square', lp: 2600, attack: 0.003 })); },
    // the power comes on: "Power On", a little original chiptune (C major, about 4 seconds).
    // A square-wave tune over a soft triangle bass that walks C - F - G - C, ending on a bright C chord.
    // Times are in eighth notes (BEAT seconds each); the game lights the LEDs on notes 16 and 18 and
    // flashes the board on the chord at 20.
    win() {
      const N = (name) => { const [, l, o] = name.match(/([A-G]#?)(\d)/); return 440 * Math.pow(2, (['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(l) - 9) / 12 + (o - 4)); };
      const B = BEAT;
      const tune = [['G5', 0, 2], ['E5', 2, 1], ['G5', 3, 1], ['C6', 4, 2], ['B5', 6, 1], ['C6', 7, 1],
        ['A5', 8, 2], ['F5', 10, 1], ['A5', 11, 1], ['D6', 12, 2], ['C6', 14, 1], ['B5', 15, 1],
        ['C6', 16, 1], ['E6', 17, 1], ['G6', 18, 2]];
      const bass = [['C4', 0], ['G4', 2], ['E4', 4], ['G4', 6], ['F3', 8], ['C4', 10], ['G3', 12], ['D4', 14], ['C4', 16], ['G4', 18]];
      lab(1, (v) => {
        for (const [n, at, len] of tune) v.tone({ at: at * B, f: N(n), dur: len * B * 0.85, vol: 0.075, type: 'square', lp: 2800, attack: 0.004, wet: 0.15 });
        for (const [n, at] of bass) v.tone({ at: at * B, f: N(n), dur: B * 1.7, vol: 0.09, type: 'triangle', attack: 0.004 });
        // the final chord: warm triangles, a little square sparkle on top, and a low C underneath
        for (const n of ['C5', 'E5', 'G5', 'C6']) v.tone({ at: 20 * B, f: N(n), dur: 1.1, vol: 0.055, type: 'triangle', attack: 0.005, wet: 0.3 });
        v.tone({ at: 20 * B, f: N('E6'), dur: 0.8, vol: 0.035, type: 'square', lp: 3000, attack: 0.005, wet: 0.3 });
        v.tone({ at: 20 * B, f: N('C3'), dur: 1.0, vol: 0.08, type: 'triangle', attack: 0.005 });
      });
    },
    BEAT,
    // an LED pops on: a bright two-note 'bip-bip'
    blip(k = 0) { const p = Math.pow(2, (k % 3) * 4 / 12); lab(LEVEL.cheer, (v) => { v.tone({ f: 1568 * p, dur: 0.05, vol: 0.08, type: 'square', lp: 3000, attack: 0.002 }); v.tone({ at: 0.06, f: 2093 * p, dur: 0.07, vol: 0.08, type: 'square', lp: 3000, attack: 0.002 }); }); },
  };
})();
