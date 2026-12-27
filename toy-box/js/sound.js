// Soft, cozy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.115;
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

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { sun: 1.02, moon: 1.23, win: 0.708, clear: 0.97, mistake: 1.76, line: 1.12, tap: 1.8, drum: 1.3 };
  // one tiki drum hit: a skin that drops in pitch, plus a soft thump of air
  function drum(v, at, f, vol, dur) {
    v.tone({ at, f, to: f * 0.55, glide: dur * 0.7, dur, vol, type: "sine", attack: 0.002 });
    v.noise({ at, filter: "lowpass", f: 700, dur: 0.05, vol: vol * 0.45, attack: 0.001 });
  }

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (the notes start 0.01 s after they're asked for).
  // Buzzes follow their own switch, not the sound switch, so they come before any sound-off check.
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

    // picking a block up: a light fingertip tap on the tiki drum (softer, shorter and higher than the slide thump)
    pick() { buzz("select"); lab(LAB_LEVEL.drum, (v) => drum(v, 0, 330 * (0.98 + Math.random() * 0.04), 0.05, 0.08)); },
    // a block settling into place: a soft, short tiki-drum thump, the same drum as the win.
    // Longer blocks sound a little lower, the mask a little higher, longer slides a touch lower,
    // with a tiny random wobble so it never gets repetitive.
    knock(cells = 1, len = 2, hero = false) {
      const f = (hero ? 250 : len >= 3 ? 175 : 210) - Math.min(cells, 4) * 6;
      buzz("select");
      lab(LAB_LEVEL.drum, (v) => drum(v, 0, f * (0.97 + Math.random() * 0.06), 0.12, 0.2));
    },
    // the win show: leaves and flowers burst out of the gap the mask left: a soft, leafy "fwip" over one small
    // tiki-drum thump. No buzz of its own (the game sends it).
    burst() {
      lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 3000, to: 1000, dur: 0.16, vol: 0.11, attack: 0.012 }));
      lab(LAB_LEVEL.drum * 0.7, (v) => drum(v, 0, 190, 0.12, 0.2));
    },
    // undo, restart: "Puff" from the Sound Lab's house sounds
    tick() { buzz("light"); lab(LAB_LEVEL.clear, (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 })); },
    // a button with no sound of its own: the house Soft Tick
    tap() { lab(LAB_LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // a hint: "Glock Pair"
    chime(t = 0.05) {
      lab(LAB_LEVEL.line, (v) => {
        v.bell({ f: LN.G5, vol: 0.06, parts: LINST.glock, wet: 0.3 });
        v.bell({ at: 0.08, f: LN.C6, vol: 0.06, parts: LINST.glock, wet: 0.3 });
      }, t);
    },
    // the mask getting away through the gap: a little tiki drum roll that swells
    out() {
      buzz("medium", 0.05); buzz("light", 0.52);   // the solve (just after the last block's tick), then the roll's last, loudest beat
      lab(LAB_LEVEL.drum, (v) => { for (let i = 0; i < 9; i++) drum(v, i * 0.065, i % 2 ? 300 : 280, 0.05 + i * 0.012, 0.12); });
    },
    // the win: a tiki drum pattern, BOOM boom-boom BOOM, with a bright little bongo on top.
    // Jaime loves this one exactly as it is: keep it unchanged.
    win(t = 0) {
      // the strong beats: BOOM, boom, BOOM, then the card settles
      [["heavy", 0], ["light", 0.3], ["medium", 0.6], ["success", 0.95]].forEach(([k, at]) => buzz(k, t + at));
      lab(LAB_LEVEL.drum * 1.06, (v) => {
        [[0, 150, 0.2], [0.3, 170, 0.13], [0.45, 170, 0.13], [0.6, 140, 0.22]].forEach(([at, f, vol]) => drum(v, at, f, vol, 0.32));
        [[0.15, 360], [0.52, 400], [0.9, 330]].forEach(([at, f]) => drum(v, at, f, 0.07, 0.12));
      }, t);
    },
  };
})();
