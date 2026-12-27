// Soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.0988;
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
      lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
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
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // ---------- Sound Lab voice ----------
  // A tiny copy of the Sound Lab's voice (sound-lab/js/synth.js), so the sounds Jaime picked there
  // play just as she heard them. They go into the same master volume (and limiter) as every other
  // sound. The soft "room" echo and the noise are made once per audio context, so a fresh context
  // after the phone wakes up gets its own.
  const LN = {};   // note names, e.g. LN.A5 = 880
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) LN[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  // bell recipes: [frequency ratio, loudness, seconds to fade]
  const LINST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
  };
  const labKits = new WeakMap();
  function labKit(c) {
    let k = labKits.get(c);
    if (k && k.master === master) return k;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver(), soft = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
    room.connect(soft).connect(verb).connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    k = { master, room, noise: nb };
    labKits.set(c, k);
    return k;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // play one Sound Lab recipe: draw(v) uses v.tone / v.noise / v.bell; level = its loudness match
  function lab(level, draw, at = 0) {
    const c = ensure(); if (!c || !master) return;
    const K = labKit(c), t0 = c.currentTime + 0.01 + at;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(master); wet.connect(K.room);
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
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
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
        src.buffer = K.noise;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of o.parts) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    draw(v);
  }

  // loudness of each Sound Lab sound, matched to the house volume standard
  const LAB_LEVEL = { spin: 1.1, ride: 1.0, row: 1.12, win: 0.708, clear: 0.97, tap: 1.8, hint: 1.02 };
  // one music-box note per spin; the tune climbs the scale as more horses reach their poles
  const SCALE = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6"].map((n) => LN[n]);

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: lab() notes start at currentTime + 0.01 + at. Buzzes follow their own
  // switch, not the sound switch, so they sit before any early return.
  const OFFSET = 0.01;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },

    // a carousel turns one spot: a soft wooden click and a music-box note (higher when closer to done, 0..1)
    spin(progress = 0, at = 0) {
      buzz("select", at);   // every spot a band or ray moves
      const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.round(progress * (SCALE.length - 1))))];
      lab(LAB_LEVEL.spin, (v) => {
        v.tone({ f: 900, dur: 0.03, vol: 0.05, type: "triangle", lp: 2600, attack: 0.002 });
        v.bell({ at: 0.02, f, vol: 0.09, parts: LINST.musicBox, len: 0.7, wet: 0.3 });
      }, at);
    },
    // a whole carousel is sorted: "Glock Pair" from the Sound Lab's house sounds
    chime(t = 0.12) {
      buzz("light", t);
      lab(LAB_LEVEL.row, (v) => {
        v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 });
      }, t);
    },
    // undo, restart: "Puff" from the Sound Lab's house sounds
    tick() { buzz("light"); lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 })); },
    // a button with no sound of its own: the house Soft Tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a hint: a soft celesta note
    hint() { lab(LAB_LEVEL.hint, (v) => v.bell({ f: LN.E6, vol: 0.12, parts: LINST.celesta, len: 0.6, wet: 0.35 })); },
    // the win show's carousel waltz: an original little tune in 3/4 on the music box with a brass band doubling it,
    // oom-pah-pah underneath, four bars (C, G, F, G) and a big C chord on beat 12. One beat = B seconds.
    BEAT: 0.17,
    waltz(t = 0, B = 0.17) {
      // the gallop's strong beats: the "oom" that starts each of its four bars (the board thumps on each one and,
      // from the second, the cannons fire), and the big C chord at the end
      [["light", 0], ["light", 3 * B], ["light", 6 * B], ["light", 9 * B], ["medium", 12 * B]].forEach(([k, at]) => buzz(k, t + at));
      const tune = [["G5", 0], ["C6", 2], ["E6", 3], ["D6", 4], ["C6", 5], ["A5", 6], ["C6", 8], ["B5", 9], ["D6", 10], ["G6", 11]];
      const bass = [["C4", 0], ["G3", 3], ["F3", 6], ["G3", 9]];
      const pah = [["E5", "G5"], ["F5", "B5"], ["F5", "A5"], ["F5", "B5"]];
      lab(LAB_LEVEL.win, (v) => {
        const brass = (at, f, dur, vol) => {   // a bright brass-band note: two detuned saws through a soft lowpass
          for (const d of [1, 1.004]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.035, lp: 2200, vib: [5.5, 2.5], wet: 0.2 });
        };
        for (const [n, at] of tune) {
          v.bell({ at: at * B, f: LN[n], vol: 0.07, parts: LINST.musicBox, wet: 0.3 });
          brass(at * B, LN[n] / 2, B * 0.95, 0.022);
        }
        bass.forEach(([n, at], bar) => {
          v.tone({ at: at * B, f: LN[n], dur: B * 0.9, vol: 0.08, type: "triangle", attack: 0.004 });
          v.noise({ at: at * B, filter: "lowpass", f: 180, dur: 0.12, vol: 0.12 });   // the bass drum on each "oom"
          for (const k of [1, 2]) {
            for (const m of pah[bar]) v.bell({ at: (at + k) * B, f: LN[m], vol: 0.028, parts: LINST.glock, wet: 0.2 });
            v.noise({ at: (at + k) * B, filter: "bandpass", f: 7000, q: 0.8, dur: 0.05, vol: 0.035 });   // a tiny cymbal tick (bandpass: highpass bursts click)
          }
        });
        // the big finish: the full band on a C chord with a crash
        for (const n of ["C6", "E6", "G6", "C7"]) v.bell({ at: 12 * B, f: LN[n], vol: 0.07, parts: LINST.musicBox, wet: 0.4 });
        for (const n of ["C4", "E4", "G4", "C5"]) brass(12 * B, LN[n], 1.1, 0.026);
        v.tone({ at: 12 * B, f: LN.C3, dur: 1.0, vol: 0.09, type: "triangle", attack: 0.005 });
        v.noise({ at: 12 * B, filter: "highpass", f: 4500, dur: 1.3, vol: 0.09, wet: 0.4 });
      }, t);
    },
    // the curtain-up: a snare drumroll that swells, then a crash and a brass "ta-ta-ta-taaa" (hit at roll seconds)
    fanfare(t = 0, roll = 1.0) {
      // the solve (40 ms late, after the last swipe's tick), then the BANG and the brass "taaa"
      [["medium", 0.04], ["heavy", roll], ["medium", roll + 0.36]].forEach(([k, at]) => buzz(k, t + at));
      lab(LAB_LEVEL.win, (v) => {
        for (let x = 0, i = 0; x < roll; x += 0.032, i++) {
          const k = x / roll;
          v.noise({ at: x, filter: "bandpass", f: 2600 + (i % 2) * 400, q: 0.8, dur: 0.05, vol: 0.02 + 0.07 * k * k });
        }
        v.noise({ at: roll, filter: "highpass", f: 4200, dur: 1.4, vol: 0.11, wet: 0.45 });   // crash
        v.noise({ at: roll, filter: "lowpass", f: 160, dur: 0.25, vol: 0.2 });                 // boom
        const brass = (at, f, dur, vol) => {
          for (const d of [1, 1.005]) v.tone({ at, f: f * d, dur, vol, type: "sawtooth", attack: 0.03, lp: 2400, vib: [5.5, 3], wet: 0.25 });
        };
        [["G4", 0, 0.1], ["G4", 0.12, 0.1], ["G4", 0.24, 0.1], ["C5", 0.36, 0.5]].forEach(([n, at, d]) => {
          brass(roll + at, LN[n], d, 0.03); brass(roll + at, LN[n] * 1.26, d, 0.022);   // in thirds
        });
        v.bell({ at: roll + 0.36, f: LN.C6, vol: 0.08, parts: LINST.glock, wet: 0.35 });
      }, t);
    },
    // the win: "Music-Box Sky" from the Sound Lab, the house music-box melody
    win(t = 0) {
      [["medium", 0.04], ["light", 0.3], ["medium", 0.65], ["medium", 1.0]].forEach(([k, at]) => buzz(k, t + at));
      lab(LAB_LEVEL.win * 1.95, (v) => [[LN.E6, 0], [LN.D6, 0.15], [LN.C6, 0.3], [LN.G5, 0.45], [LN.C6, 0.65], [LN.E6, 0.8], [LN.G6, 1.0]]
        .forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: LINST.musicBox, wet: 0.35 })), t);
    },
  };
})();
