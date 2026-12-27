// Gentle circus sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a soft low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null, lastRustle = 0, lpf = null, winH = null;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.118;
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
      master.connect(lp); outChain(ctx, lp); lpf = lp;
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
    ctx = null; master = null; noiseBuf = null; lastRustle = -1;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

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
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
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

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { parade: 1, clear: 1.49, ticket: 0.785, touch: 2.51, tap: 1.51 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (at = seconds from now). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; },
    unlock() { ensure(); },
    // silence everything already scheduled (the skipped win show) with a fresh master volume
    hush() {
      if (winH) { winH.stop(); winH = null; }
      if (!ctx || !master || !lpf) return;
      const old = master;
      master = ctx.createGain(); master.gain.value = VOLUME; master.connect(lpf);
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      setTimeout(() => old.disconnect(), 300);
    },

    // a soft "pop" as a tent goes up
    pop() {
      tone({ f0: 520, f1: 980, dur: 0.09, vol: 0.22, attack: 0.004 });
      tone({ f0: 1400, dur: 0.06, vol: 0.04, type: "triangle", t: 0.03, attack: 0.002 });
    },
    // a grassy rustle (rate-limited so a long drag stays soft)
    rustle() {
      const c = ensure(); if (!c) return;
      // a rebuilt context's clock starts again at 0, so a time ahead of the clock must never block the sound
      const since = c.currentTime - lastRustle;
      if (since >= 0 && since < 0.06) return;
      lastRustle = c.currentTime;
      noise({ dur: 0.11, from: 3800, to: 2400, vol: 0.05, q: 0.8 });
    },
    // clearing a square, undo: "Puff" from the Sound Lab's house sounds, a little puff of air
    tick() { lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 })); },
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a clue ticket turned green: "Ringmaster Bell" from the Sound Lab, two quick little bell rings
    chime(t = 0.05) {
      lab(LAB_LEVEL.ticket, (v) => [[LN.C6, 0], [LN.G6, 0.08]].forEach(([f, at]) => v.bell({ at, f, vol: 0.07, parts: LINST.triangle, len: 0.5, wet: 0.3 })), t);
    },
    // a hint: the house Bright Idea, two soft glockenspiel twinkles going up
    hint() { lab(LAB_LEVEL.ticket, (v) => { v.bell({ f: LN.E6, vol: 0.05, parts: LINST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: LN.A6, vol: 0.05, parts: LINST.glock, wet: 0.3 }); }); },
    // two tents touching: "Clown Honk" from the Sound Lab, a small, silly bicycle-horn honk
    boop() {
      lab(LAB_LEVEL.touch, (v) => {
        v.tone({ f: 520, to: 470, glide: 0.15, dur: 0.18, vol: 0.06, type: "square", lp: 1800, attack: 0.01 });
        v.tone({ f: 780, to: 700, glide: 0.15, dur: 0.18, vol: 0.03, type: "triangle", attack: 0.01 });
      }, 0.05);
    },
    // the win: "Calliope Galop", Jaime's Sound Lab pick (js/winsound.js), into the master volume.
    // Mute skips it (ensure() is null when sound is off); stopWin() fades it for a skip or a new game.
    win() {
      // Calliope Galop's strong beats (beats of 0.12 s, WinFX starts 0.01 s in): the solve on its first note, the
      // second phrase, the big final chord with the bass drum and crash, and the whistle's long second toot.
      // The first is 0.1 s late: the last move's tick and a clue ticket's light tap come just before it.
      [["medium", 0.1], ["light", 0.97], ["heavy", 1.93], ["medium", 2.49]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master || !window.WinSound) return;
      if (winH) winH.stop();
      winH = WinSound.play(c, master);
    },
    stopWin() { if (winH) { winH.stop(); winH = null; } },
    // the little train: soft chuffs and one toot
    chuff(t = 0, beats = 10, gap = 0.2, whistle = true) {
      for (let i = 0; i < beats; i++) noise({ t: t + i * (gap + (whistle ? 0 : i * 0.03)), dur: 0.12, from: 900, to: 500, vol: i % 2 ? 0.035 : 0.05, q: 0.6 });
      if (whistle) {
        tone({ f0: 740, dur: 0.32, vol: 0.05, type: "triangle", t: t + 0.05, vib: 0.01 });
        tone({ f0: 932, dur: 0.32, vol: 0.04, type: "triangle", t: t + 0.05, vib: 0.01 });
      }
    },
    // the win parade, "Toy Train" from the Sound Lab: lighter chuffs with a tiny clickety-clack
    // and a little whistle. The lap back round has no whistle and slows down, as before.
    parade(t = 0, beats = 10, gap = 0.3, whistle = true) {
      // a soft tap on the first three strong (louder) chuffs, 0.7 s or more apart (the later ones run into the
      // parking toot)
      for (let i = 0; i < Math.min(beats, 6); i += 2) buzz("light", t + 0.01 + i * (gap + (whistle ? 0 : i * 0.03)));
      lab(LAB_LEVEL.parade, (v) => {
        for (let i = 0; i < beats; i++) {
          const at = i * (gap + (whistle ? 0 : i * 0.03));
          v.noise({ at, f: 1400, to: 900, dur: 0.1, vol: i % 2 ? 0.07 : 0.1, q: 0.8, attack: 0.02 });
          v.noise({ at: at + gap / 2, f: 3200, dur: 0.02, vol: 0.05, q: 3, attack: 0.001 });
        }
        if (whistle) [LN.A5, LN.Db6].forEach((f) => v.tone({ at: 0.05, f, dur: 0.32, vol: 0.04, type: "triangle", vib: [6.2, 8] }));
      }, t);
    },
    // parked: a little two-note toot and a hiss of steam
    toot(t = 0) {
      buzz("heavy", t); buzz("medium", t + 0.26);   // "TOOT-toot"
      tone({ f0: 740, dur: 0.2, vol: 0.05, type: "triangle", t, vib: 0.01 });
      tone({ f0: 932, dur: 0.2, vol: 0.04, type: "triangle", t, vib: 0.01 });
      tone({ f0: 740, dur: 0.42, vol: 0.05, type: "triangle", t: t + 0.26, vib: 0.012 });
      tone({ f0: 932, dur: 0.42, vol: 0.04, type: "triangle", t: t + 0.26, vib: 0.012 });
      noise({ t: t + 0.1, dur: 0.5, from: 3000, to: 1800, vol: 0.025, q: 0.5 });
    },
    // balloons drifting up: a few soft rising "whee"s
    whee(t = 0) {
      for (let i = 0; i < 3; i++) tone({ f0: 420 + i * 90, f1: 820 + i * 140, dur: 0.34, vol: 0.05, type: "triangle", t: t + i * 0.11, attack: 0.02, vib: 0.01 });
    },
  };
})();
