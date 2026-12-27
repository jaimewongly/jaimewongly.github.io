// Sock Drawer sounds: made on the fly with Web Audio, no files.
// Loudness follows the shared standard (hub notes: volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter.
window.SD_AUDIO = (function () {
  let on = true, actx = null, audioStale = false, madeAt = 0;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  // master volume, tuned with the Sound Lab's volume check to the shared target
  const VOLUME = 0.129;
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but
  // silent. Browsers only let audio (re)start inside a real tap or key press (not a drag), so after
  // the page comes back, the next tap builds a fresh audio context and plays a silent blip.
  function makeAudio() {
    if (actx && actx.state !== "closed") { try { actx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    actx = new (window.AudioContext || window.webkitAudioContext)();
    actx.__out = actx.createGain(); actx.__out.gain.value = VOLUME; outChain(actx, actx.__out);
    const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
    src.buffer = b; src.connect(actx.destination); src.start(0);
    audioStale = false; madeAt = Date.now();
  }
  function wakeAudio(fromGesture) {
    const fresh = actx && Date.now() - madeAt < 1000; // one tap fires several events: build once
    if (!actx || actx.state === "closed" || (fromGesture && !fresh && (audioStale || actx.__houseStuck || actx.state !== "running"))) makeAudio();
    if (actx.state !== "running") actx.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const unlock = () => { if (on) { try { wakeAudio(true); } catch (e) { /* ignore */ } } };
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  // a drag can't restart sound on a phone, so if a drag finds it asleep, say how to wake it
  let hinted = false, toastFn = null;
  function hintTap() {
    if (hinted || !toastFn) return;
    hinted = true; toastFn("Tap anywhere to bring the sound back");
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });

  // ---------- Sound Lab voice ----------
  // The sounds Jaime picked in the Sound Lab (sound-lab js/games/sock-drawer.js and the shared house
  // sounds in js/games/house.js) are written for the
  // lab's little toolkit (sound-lab js/synth.js): tones, filtered noise, bells and a small soft room.
  // This is a tiny copy of it. Everything goes into the game's master volume, so the sound switch,
  // the compressor and the limiter all still apply.
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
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
      inp.connect(soft).connect(verb).connect(c.__out);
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
    wakeAudio(false);
    const c = actx;
    const R = labRoom(c), t0 = c.currentTime + 0.005;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(c.__out); wet.connect(R.inp);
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
  const LEVEL = { sock: 0.97, dot: 0.67, clear: 1, pair: 0.6, oops: 1.39, hint: 0.79, undo: 0.66, win: 0.887, tap: 1.42, wash: 0.6 };
  const NT = { E5: 659.26, G5: 783.99, B5: 987.77, C5: 523.25, C6: 1046.5, E6: 1318.51, A6: 1760 };
  const semi = (n) => Math.pow(2, n / 12);
  // a wooden clothes peg snapping shut
  const peg = (v, at, vol) => { v.noise({ at, f: 3200, dur: 0.018, vol, q: 3, attack: 0.001 }); v.tone({ at, f: 1500, to: 1100, glide: 0.02, dur: 0.03, vol: vol * 0.5, attack: 0.001 }); };
  // the sounds Jaime picked, by the name the game plays them with
  const PICKED = {
    // Woolly Boop: a round, soft 'boop' like a fluffy sock; it steps up a little as you drag, like before
    sock: (v, s) => v.tone({ f: 520 * semi(s), to: 780 * semi(s), glide: 0.04, dur: 0.1, vol: 0.18 * (1 - s * 0.05), attack: 0.008, lp: 1600 }),
    // Wee Pip: a teeny glockenspiel pip
    dot: (v) => v.bell({ f: NT.E6, vol: 0.06, parts: INST.glock, len: 0.12 }),
    // Pip Down: a small note that slips down
    clear: (v) => v.tone({ f: 760, to: 580, glide: 0.06, dur: 0.08, vol: 0.08, type: "triangle", lp: 2400 }),
    // Peg and Plink: a wooden peg clip and two marimba notes
    pair: (v) => { peg(v, 0, 0.12); v.bell({ at: 0.02, f: NT.E5, vol: 0.16, parts: INST.marimba, wet: 0.2 }); v.bell({ at: 0.09, f: NT.B5, vol: 0.15, parts: INST.marimba, wet: 0.2 }); },
    // the house Soft Boop: a round little 'boop' going down
    oops: (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 }),
    // the house Bright Idea: two twinkles going up, 'ding-ding!'
    hint: (v) => { v.bell({ f: NT.E6, vol: 0.05, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.1, f: NT.A6, vol: 0.05, parts: INST.glock, wet: 0.3 }); },
    // the house Rewind Pip: a little note sliding back down
    undo: (v) => v.tone({ f: 1100, to: 700, glide: 0.08, dur: 0.1, vol: 0.08, attack: 0.008, wet: 0.2 }),
    // Clothesline Cheer: a wooden run up and a happy chord
    win: (v) => { [NT.C5, NT.E5, NT.G5, NT.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.15, parts: INST.marimba, wet: 0.2 })); [NT.E5, NT.G5, NT.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.11, parts: INST.kalimba, wet: 0.3 })); },
    // The Big Wash (the win surprise, js/wash.js): the machine springs up, sloshes, lands two hops with a
    // soft thud each, pops its door in a whoosh of bubbly pips, and rings one "done" ding
    wash: (v) => {
      v.tone({ f: 170, to: 330, glide: 0.3, dur: 0.34, vol: 0.06, type: "triangle", lp: 1200, attack: 0.03 });
      [0.5, 0.72, 0.94, 1.3].forEach((at, i) => v.noise({ at, filter: "lowpass", f: 380 + i * 60, to: 760, glide: 0.16, dur: 0.2, vol: 0.035, attack: 0.05 }));
      [[1.1, 0.1], [1.59, 0.13]].forEach(([at, vol]) => { v.tone({ at, f: 140, to: 88, glide: 0.06, dur: 0.11, vol, attack: 0.005 }); v.noise({ at, filter: "lowpass", f: 480, dur: 0.05, vol: vol * 0.5, attack: 0.004 }); });
      v.tone({ at: 1.8, f: 300, to: 860, glide: 0.07, dur: 0.13, vol: 0.13, attack: 0.004, lp: 2600 });
      v.noise({ at: 1.8, filter: "highpass", f: 1400, to: 4200, glide: 0.2, dur: 0.3, vol: 0.05, attack: 0.01, wet: 0.2 });
      [0, 0.09, 0.15, 0.26, 0.33, 0.47, 0.6, 0.78, 1.0].forEach((d, i) => { const f = 820 * semi([0, 5, 2, 9, 4, 12, 7, 10, 14][i]); v.tone({ at: 1.9 + d, f, to: f * 1.5, glide: 0.04, dur: 0.06, vol: 0.035 - i * 0.002, attack: 0.004, wet: 0.2 }); });
      v.bell({ at: 2.5, f: NT.C6, vol: 0.07, parts: INST.glock, wet: 0.3 });
    },
    // the house Soft Tick: a tiny wooden tick
    tap: (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }),
  };

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: notes start at currentTime + 0.005 + at. Buzzes follow their own
  // switch, not the sound switch, so a muted game still buzzes.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.005 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  function play(kind, opt = {}) {
    if (!on) return;
    if (actx && (audioStale || actx.state !== "running") && opt.drag) hintTap();
    try {
      wakeAudio(false);
      const t = actx.currentTime + 0.005, out = actx.__out;
      const tone = (f, start, dur, type, vol, f2) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || "sine"; o.frequency.setValueAtTime(f, t + start);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(vol, t + start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        o.connect(g).connect(out); o.start(t + start); o.stop(t + start + dur + 0.03);
      };
      const tick = (start, vol, freq) => { // a short filtered noise click, like a wooden peg
        const len = Math.floor(actx.sampleRate * 0.03), b = actx.createBuffer(1, len, actx.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
        s.buffer = b; f.type = "bandpass"; f.frequency.value = freq || 2400; f.Q.value = 2.5; g.gain.value = vol;
        s.connect(f).connect(g).connect(out); s.start(t + start);
      };
      const step = opt.step || 0;
      // "Drawer gets its 2 socks" has no sound of its own: it's the same moment as making a pair,
      // and the pair sound covers it (Jaime's call)
      if (kind === "drawer") return;
      if (PICKED[kind]) { lab(LEVEL[kind], (v) => PICKED[kind](v, step % 5)); return; }
      if (kind === "clip") { tick(0, 0.8, 2000 + (step % 6) * 160); tone(587 * Math.pow(2, (step % 8) / 12), 0.01, 0.12, "triangle", 0.1); }
    } catch (e) { /* no sound, no problem */ }
  }
  return { play, buzz, setOn: (v) => { on = v; }, isOn: () => on, setToast: (f) => { toastFn = f; } };
})();
