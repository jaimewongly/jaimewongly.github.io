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

  // the win (WinFX): its loudness match, and the one playing, so a new game or sound off can stop it
  const WIN_GAIN = 1.55;
  let winH = null, winT = 0;

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { sun: 1.02, moon: 1.23, clear: 0.97, mistake: 1.76, line: 1.12, tap: 1.8, nuzzle: 1.57 };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  const OFFSET = 0.01;   // the sounds' own lead-in (currentTime + 0.01)
  function buzz(kind, at = 0) {   // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; if (!on) this.hush(); },
    unlock() { ensure(); },

    // a sun: "Sunbeam" from the Sound Lab, a bright little glockenspiel note
    sun() { lab(LAB_LEVEL.sun, (v) => v.bell({ f: LN.A5, vol: 0.12, parts: LINST.glock, len: 0.4, wet: 0.25 })); },
    // a moon: "Moonbeam" from the Sound Lab, a soft, dreamy celesta note
    moon() { lab(LAB_LEVEL.moon, (v) => v.bell({ f: LN.E5, vol: 0.14, parts: LINST.celesta, len: 0.6, wet: 0.35 })); },
    // clearing a square, undo: "Puff" from the Sound Lab's house sounds, a little puff of air
    tick() { lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 })); },
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // the win show's nuzzle: the sun and the moon lean in and touch: one soft, round "mwah" with both their notes in it,
    // and three tiny glock twinkles as the hearts pop up between them
    nuzzle() {
      lab(LAB_LEVEL.nuzzle, (v) => {
        v.tone({ at: 0.04, f: 500, to: 640, glide: 0.09, dur: 0.15, vol: 0.08, type: "sine", attack: 0.012, wet: 0.2 });
        v.bell({ at: 0.06, f: LN.E5, vol: 0.05, parts: LINST.celesta, len: 0.5, wet: 0.35 });
        v.bell({ at: 0.06, f: LN.A5, vol: 0.04, parts: LINST.glock, len: 0.35, wet: 0.3 });
        [LN.C6, LN.E6, LN.A6].forEach((f, i) => v.bell({ at: 0.2 + i * 0.1, f, vol: 0.022, parts: LINST.glock, len: 0.3, wet: 0.35 }));
      });
    },
    // a rule break just appeared: "Sleepy Yawn" from the Sound Lab, a little wobbly yawn from the moon
    boop() { lab(LAB_LEVEL.mistake, (v) => v.tone({ f: LN.B4, to: LN.F5, glide: 0.12, dur: 0.24, vol: 0.12, type: "triangle", lp: 1600, attack: 0.03, vib: [6, 8] }), 0.06); },
    // a row or column is full and follows every rule: "Glock Pair" from the Sound Lab's house sounds
    chime(t = 0.05) {
      lab(LAB_LEVEL.line, (v) => {
        v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 });
      }, t);
    },
    // a hint: two soft celesta notes, rising, quieter than a placed piece
    hint() {
      lab(LAB_LEVEL.moon, (v) => {
        v.bell({ f: LN.C5, vol: 0.08, parts: LINST.celesta, len: 0.5, wet: 0.35 });
        v.bell({ at: 0.11, f: LN.G5, vol: 0.08, parts: LINST.celesta, len: 0.6, wet: 0.35 });
      });
    },
    // the win: "Starlight to Sunlight" (js/winsound.js), Jaime's Sound Lab pick, while night sweeps the
    // board and the morning comes back. It goes into the master, so the volume and limiter apply.
    win(t = 0) {
      // the tune's strong beats: the first twinkle (40 ms after the last move's tick) and the warm chord
      [["medium", 0.04], ["medium", 0.36]].forEach(([k, at]) => buzz(k, t + at));
      this.hush();
      const go = () => { winT = 0; const c = ensure(); if (!c || !master) return; winH = WinSound.play(c, master, WIN_GAIN); };
      if (t > 0) winT = setTimeout(go, t * 1000); else go();
    },
    // stop a win still sounding (a new game, or sound turned off)
    hush() { clearTimeout(winT); winT = 0; if (winH) { winH.stop(); winH = null; } },
  };
})();
