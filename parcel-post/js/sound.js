// Soft paper-and-post-office sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a soft low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastRustle = 0, lastTick = 0;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.133;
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
    if (ctx.state === "suspended") ctx.resume().catch(() => {}); // it may be closed by revive() before it resumes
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
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null; lastRustle = -1; lastTick = -1;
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

  // ---------- Sound Lab voice ----------
  // The sounds Jaime picked in the Sound Lab (sound-lab js/games/parcel-post.js and the shared house
  // sounds in js/games/house.js) are written for the
  // lab's little toolkit (sound-lab js/synth.js): tones, filtered noise, bells and a small soft room.
  // This is a tiny copy of it. Everything goes into the game's master volume, so the sound switch,
  // the compressor and the limiter all still apply.
  const INST = {
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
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
      verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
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
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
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
        f.type = o.filter || "bandpass";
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
  const LEVEL = { tick: 0.72, right: 0.89, unwrap: 3.8, tap: 0.745, boop: 2.25, hint: 0.66 };
  // a crisp paper crinkle: a few quick little rustles
  const crinkle = (v, at, vol, n) => { for (let i = 0; i < (n || 3); i++) v.noise({ at: at + i * 0.025, f: 3000 + ((i * 1700) % 2600), dur: 0.025, vol: (vol || 0.08) * (1 - i * 0.15), q: 1.6, attack: 0.002 }); };

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.5, G4: 392, C4: 261.63 };
  const SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  const OFFSET = 0;   // the sounds start at currentTime + t (the Sound Lab ones 5 ms later)
  function buzz(kind, at = 0) {   // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    // is the sound asleep (a phone paused it)? used to show "tap anywhere for sound"
    asleep() { return on && !!ctx && (audioStale || ctx.state !== "running"); },

    // the box grows a square: String Pluck, a teeny pluck of parcel string, a little higher as it grows
    tick(area = 1) {
      const c = ensure(); if (!c) return;
      // a rebuilt context's clock starts again at 0, so a time ahead of the clock must never block the sound
      const since = c.currentTime - lastTick;
      if (since >= 0 && since < 0.035) return;
      lastTick = c.currentTime;
      const f = 900 + Math.min(18, area) * 45;
      lab(LEVEL.tick, (v) => v.bell({ f, vol: 0.07, parts: INST.kalimba, len: 0.12, attack: 0.002 }));
    },
    // wrapping a parcel: a crinkly fold; when the size is right, the house Glock Pair ('ding-ding')
    wrap(right = false) {
      if (right) {
        lab(LEVEL.right, (v) => { v.bell({ f: N.G5, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.06, parts: INST.glock, wet: 0.3 }); });
        return;
      }
      noise({ dur: 0.09, from: 2600, to: 5200, vol: 0.09, q: 0.7 });
      noise({ t: 0.07, dur: 0.08, from: 4200, to: 2400, vol: 0.06, q: 0.9 });
      tone({ f0: 330, f1: 520, t: 0.02, dur: 0.1, vol: 0.18, attack: 0.004 });
    },
    // unwrapping: Paper Open, a soft crinkle as the paper opens
    unwrap() { lab(LEVEL.unwrap, (v) => { crinkle(v, 0, 0.08, 4); v.noise({ at: 0.04, f: 1800, to: 900, dur: 0.1, vol: 0.06, q: 0.8, attack: 0.02 }); }); },
    // undo: the house Rewind Pip, a little note sliding back down
    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1100, to: 700, glide: 0.08, dur: 0.1, vol: 0.08, attack: 0.008, wet: 0.2 })); },
    // a rule is broken: the house Soft Boop, a round little 'boop' going down
    boop() { lab(LEVEL.boop, (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 })); },
    // a hint from Mabel: Squeak of an Idea, a little mouse 'eep!' and a twinkle
    hint() { lab(LEVEL.hint, (v) => { v.tone({ f: 1300, to: 1700, glide: 0.06, dur: 0.08, vol: 0.05, attack: 0.008 }); v.bell({ at: 0.08, f: 1567.98, vol: 0.05, parts: INST.glock, len: 0.6, wet: 0.35 }); }); },
    // the win, part 1: a little pop for each bow (k = which bow, climbing the scale)
    bow(t = 0, k = 0) {
      const f = SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1);
      tone({ f0: f * 0.9, f1: f * 1.6, t, dur: 0.08, vol: 0.213, attack: 0.003 });
      tone({ f0: f * 2, t: t + 0.02, dur: 0.12, vol: 0.0533, type: "triangle", attack: 0.002 });
    },
    // part 2: the postmark lands with a soft thump
    thump(t = 0) {
      tone({ f0: 150, f1: 70, t, dur: 0.2, vol: 0.34, attack: 0.004 });
      noise({ t, dur: 0.1, from: 1400, to: 500, vol: 0.12, q: 0.6, type: "lowpass" });
    },
    // part 3: a twinkly run up and down as the envelopes flutter
    twinkle(t = 0) {
      const run = [N.C5, N.E5, N.G5, N.C6, N.E6, N.D6, N.C6, N.G5, N.C6];
      run.forEach((f, i) => tone({ f0: f, t: t + i * 0.085, dur: 0.3, vol: 0.127, type: "triangle", attack: 0.006 }));
      tone({ f0: N.C4, t, dur: 0.5, vol: 0.169, type: "triangle" });
      tone({ f0: N.G4, t: t + 0.34, dur: 0.6, vol: 0.127, type: "triangle" });
    },
  };
})();
