// Snowfall Stars sounds, made with the Web Audio API (no sound files).
// Loudness follows the shared standard (hub notes: volume-standard.md): every voice goes into one master
// volume, then a gentle compressor, then a safety limiter. The most-heard sound (placing a star)
// measures about -32; the win stays within about +11 dB of that.
// Phones pause audio when the page is hidden. Like Double Bubble's wakeAudio, the next real tap
// rebuilds the sound if it's asleep; a long-press can't, so the game shows a "tap to bring the sound back" hint.
window.SND = (() => {
  const VOLUME = 0.0354;   // tuned with sound-lab's volume-check so "press" measures -32
  let ctx = null, out = null, on = true, noiseBuf = null, stale = false;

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
    // one context per page: the old one is closed first (its close can't be awaited inside a tap, which
    // the new one needs to be allowed to start)
    if (ctx && ctx.state !== 'closed') try { ctx.onstatechange = null; ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
    ctx = new AC(); ctx.__born = performance.now();
    out = ctx.createGain(); out.gain.value = VOLUME; outChain(ctx, out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    stale = false;
    return ctx;
  }
  /* Double Bubble's wakeAudio: a real tap may rebuild a sleeping context; anything else only nudges it.
     A context made in the last second is only resumed: one tap fires touchend, pointerup and click, and
     rebuilding on each closed the new context before an iPhone had finished waking it (2026-12-27).
     Second pass (2026-12-27, home-screen app still silent at times): every way of leaving now marks the sound
     stale (hidden, pagehide, a frozen page via the house kit's __houseStuck), a rebuild is checked 400 ms later
     and, if its clock isn't moving, the next tap tries again; after 6 rebuilds it stops making new contexts and
     the house kit's suspend-then-resume kick takes over. The star sound is safe in the first tap: this unlock
     runs on the document in the capture phase, before the board's own pointerup places the star. */
  let rebuilds = 0, verifyT = 0;
  const stuck = (c) => (stale || c.__houseStuck || c.state !== 'running') && performance.now() - (c.__born || 0) > 1000;
  // older iPhones also want a sound begun inside the tap itself: a silent one
  function blip(c) { try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) { /* no matter */ } }
  function verify(c) {
    const t0 = c.currentTime, w0 = performance.now();
    clearTimeout(verifyT);
    verifyT = setTimeout(() => {
      if (c !== ctx || !on || document.hidden || c.__houseHeld) return;
      const wall = (performance.now() - w0) / 1000;
      if (c.state !== 'running' || c.currentTime - t0 < wall * 0.25) { stale = true; c.__houseStuck = true; }
    }, 400);
  }
  function wake(fromGesture) {
    if (!ctx || ctx.state === 'closed') { if (!build()) return null; if (fromGesture) { blip(ctx); verify(ctx); } }
    else if (fromGesture && stuck(ctx)) {
      if (rebuilds < 6) { rebuilds++; if (!build()) return null; blip(ctx); verify(ctx); }
      else { stale = false; ctx.__houseStuck = true; }   // the house kit kicks it at the end of this tap
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  document.addEventListener('visibilitychange', () => { stale = true; });
  window.addEventListener('pageshow', () => { stale = true; });
  window.addEventListener('pagehide', () => { stale = true; });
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

  // ---------- Sound Lab voice ----------
  // The sounds Jaime picked in the Sound Lab (sound-lab js/games/snowfall-stars.js and the shared house
  // sounds in js/games/house.js) are written for the
  // lab's little toolkit (sound-lab js/synth.js): tones, filtered noise, bells and a small soft room.
  // This is a tiny copy of it. Everything goes into the game's master volume, so the sound switch,
  // the compressor and the limiter all still apply.
  const INST = {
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
      inp.connect(soft).connect(verb).connect(out);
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
    dry.connect(out); wet.connect(R.inp);
    const send = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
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
        filt(osc, o).connect(g); send(g, o.wet);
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
        src.connect(f).connect(g); send(g, o.wet);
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
  const LEVEL = { peel: 4.4, chime: 2.15, boop: 4.3, cheer: 1.95 };
  // the win (WinFX): its loudness match against the old win, and the one playing, so it can be stopped
  const WIN_GAIN = 5.27;
  let winH = null;

  const SCALE = [783.99, 880, 987.77, 1046.5, 1174.7, 1318.5, 1568, 1760];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (at = seconds from now, as the note's own start). Buzzes follow
  // their own switch, not the sound switch, so a muted game still buzzes.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    get on() { return on; },
    set(v) { on = !!v; if (!on) this.hush(); },
    unlock, buzz,
    /* true when sound is on but asleep and only a real tap can wake it */
    asleep() { return on && !!ctx && (stale || ctx.state !== 'running'); },

    // a snowflake-star settles: a soft frosty "fff" and a crystal tink
    press() {
      noise({ dur: 0.07, from: 6000, to: 3000, vol: 0.15, q: 0.7 });
      bell(pick(SCALE), 0.01, 0.26, 0.5);
    },
    // brushing one away: Frosty Breath, a gentle 'hhh' like breath on a window
    peel() { lab(LEVEL.peel, (v) => { v.noise({ filter: 'highpass', f: 2500, dur: 0.14, vol: 0.06, attack: 0.05 }); v.tone({ f: 900, to: 700, glide: 0.12, dur: 0.12, vol: 0.03, attack: 0.03 }); }); },
    // a dot: a tiny crunch in the snow
    tick() { noise({ dur: 0.05, from: 2600, to: 1500, vol: 1.63, q: 1.5 }); tone({ f0: 1900, dur: 0.035, vol: 0.092 }); },
    // the star hat landing on the snowman's head (win show): a soft pomf of snow with a tiny star tinkle on top
    plop() {
      noise({ dur: 0.08, from: 1300, to: 600, vol: 1.5, q: 1 });
      tone({ f0: 330, f1: 215, dur: 0.11, vol: 0.15, attack: 0.004 });
      bell(1568, 0.03, 0.07, 0.4);
    },
    // a row, column or patch gets its stars: the house Glock Pair, 'ding-ding'
    chime() { lab(LEVEL.chime, (v) => { v.bell({ f: 783.99, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: 1046.5, vol: 0.06, parts: INST.glock, wet: 0.3 }); }); },
    // stars too close: the house Soft Boop, a round little 'boop' going down
    boop() { lab(LEVEL.boop, (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: 'triangle', lp: 1800, attack: 0.01 })); },
    // the win: "Snowflake Waltz" (js/winsound.js), Jaime's Sound Lab pick, into the master volume so the
    // sound switch, the compressor and the limiter apply
    win() { const c = ensure(); if (!c) return; this.hush(); winH = WinSound.play(c, out, WIN_GAIN); },
    // stop a win still sounding (a new window, or sound turned off)
    hush() { if (winH) { winH.stop(); winH = null; } },
    // the mascot cheers (Pudding; this was Pom's Squeak): two cheerful little squeaks
    cheer() { lab(LEVEL.cheer, (v) => [0, 0.16].forEach((at, i) => v.tone({ at, f: 900 + i * 200, to: 1300 + i * 250, glide: 0.08, dur: 0.12, vol: 0.16, attack: 0.008, vib: [20, 30], lp: 3000 }))); },
  };
})();
