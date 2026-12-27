// Spider Solitaire sounds, made with the Web Audio API (no sound files).
// Loudness follows the shared standard (hub notes: volume-standard.md): every voice goes into one master
// volume, then a gentle compressor, then a safety limiter. The most-heard sound (a card landing)
// is tuned to about -32; the win stays within about +11 dB of that.
// Phones and iPads pause audio when the page is hidden: the next real tap wakes it again (Double Bubble's wakeAudio).
window.SND = (() => {
  const VOLUME = 0.0674;  // measured with sound-lab volume-check: place ≈ -32, win ≈ -21, peaks under -14 dBFS
  let ctx = null, out = null, on = true, noiseBuf = null, stale = false, winH = null;
  // the win: "Card Cascade", Jaime's pick in the Sound Lab (js/winsound.js), played through js/winfx.js into
  // the master volume; WIN_GAIN matches its peak to the old kalimba-tune win
  const WIN_GAIN = 1.6;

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
    if (ctx && ctx.state !== 'closed') try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
    ctx = new AC(); ctx.__born = performance.now();
    out = ctx.createGain(); out.gain.value = VOLUME; outChain(ctx, out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    stale = false; lastPlace = -1;   // a fresh context's clock starts again at 0: forget the old clock's time
    return ctx;
  }
  /* Double Bubble's wakeAudio: a real tap may rebuild a sleeping context; anything else only nudges it.
     A context made in the last second is only resumed: one tap fires touchend, pointerup and click, and
     rebuilding on each closed the new context before an iPhone had finished waking it (2026-12-27). */
  const stuck = (c) => (stale || c.__houseStuck || c.state !== 'running') && performance.now() - (c.__born || 0) > 1000;
  // older iPhones also want a sound begun inside the tap itself: a silent one
  function blip(c) { try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) { /* no matter */ } }
  function wake(fromGesture) {
    if (!ctx || ctx.state === 'closed' || (fromGesture && stuck(ctx))) { if (!build()) return null; if (fromGesture) blip(ctx); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  document.addEventListener('visibilitychange', () => { stale = true; });
  window.addEventListener('pageshow', () => { stale = true; });
  // coming back (also from the app switcher, which only gives 'focus'): nudge a paused or interrupted context
  window.addEventListener('focus', () => { if (on && ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); });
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
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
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
  const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568, C7: 2093 };
  let lastPlace = -1;   // when the last card tap played, on the current context's clock (-1: none yet)

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {   // at = seconds from now, the same as the note's start
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; },
    unlock,
    asleep() { return on && !!ctx && (stale || ctx.state !== 'running'); },

    // a card lands: a soft papery tap and a little wooden tock
    place() {
      const c = ensure(); if (!c) return;
      // rate limit, on the context's own clock. A rebuilt context starts again at 0, so a time kept from the
      // old one would look like 'just played' for as long as the old one had run and mute every card tap:
      // a time that is ahead of the clock never blocks the sound.
      const since = c.currentTime - lastPlace;
      if (lastPlace >= 0 && since >= 0 && since < 0.03) return;
      lastPlace = c.currentTime;
      noise({ dur: 0.05, from: 3200, to: 1800, vol: 1.1, q: 0.9 });
      lab(1.6, (v) => v.bell({ f: 620 + Math.random() * 60, vol: 0.09, parts: INST.marimba, len: 0.4 }));
    },
    // a card from the win show bouncing on the table: a small papery pat with a soft marimba tock under it. k walks
    // the tock up a little scale and round again; v is how hard it landed (1 = a first landing, less for a rebound)
    pat(k = 0, v = 1) {
      noise({ dur: 0.04, from: 2800, to: 1500, vol: 0.945 * v, q: 0.9 });
      lab(1.55 * v, (x) => x.bell({ f: [392, 440, 494, 587, 659, 587, 494, 440][k % 8], vol: 0.09, parts: INST.marimba, len: 0.35 }));
    },
    // a hidden card turns over: a quick soft flick
    flip() { noise({ dur: 0.07, from: 5200, to: 2600, vol: 0.62, q: 1.1 }); },
    // one card of a new row being dealt (the game calls it for each, a little apart)
    deal(k = 0) { noise({ dur: 0.04, from: 4200 - k * 80, to: 2400, vol: 0.8, q: 1 }); },
    // a card that can't go anywhere: the house Soft Boop
    nope() { lab(2.83, (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: 'triangle', lp: 1800, attack: 0.01 })); },
    // Lacey's hint: a little rising 'aha'
    hint() { lab(1.9, (v) => { v.bell({ f: N.E5, vol: 0.06, parts: INST.celesta, wet: 0.25 }); v.bell({ at: 0.07, f: N.A5, vol: 0.06, parts: INST.celesta, wet: 0.25 }); }); },
    // a whole King-to-Ace run is done: a quick happy glockenspiel run up
    run() { lab(2.4, (v) => [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.05, parts: INST.glock, wet: 0.3 }))); },
    // all eight runs: Card Cascade as the cards bounce home; a new game fades it out (stopWin)
    win() {
      // Card Cascade's strong beats: the riffle, the three glockenspiel waves, the closing chord (WinFX starts 10 ms ahead)
      this.WIN_BEATS.forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !window.WinSound) return;
      this.stopWin();
      winH = window.WinSound.play(c, out, WIN_GAIN);
    },
    WIN_BEATS: [["medium", 0.05], ["light", 0.51], ["light", 0.87], ["light", 1.23], ["medium", 1.91]],
    stopWin() { if (winH) { winH.stop(); winH = null; } },
    // button taps in menus: a tiny click
    tap() { noise({ dur: 0.03, from: 2400, to: 1600, vol: 0.747, q: 1.4 }); },
  };
})();
