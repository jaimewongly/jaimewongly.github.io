// Tiny synth sounds made with Web Audio, so there are no sound files.
// Kept soft and low for long sessions: a wooden-button "tok" for numbers, a quieter
// pencil tap for notes, a little puff for erasing, and a glockenspiel "ding-ding" only when a run adds up.
// Every tap gets a little random pitch, so repeating it never grates.
window.Sound = (function () {
  let ctx = null, master = null, bright = null, noiseBuf = null;
  let on = localStorage.getItem("kakuro.sound") !== "off"; // remembered between visits

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.271;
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

  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // one gentle low-pass over everything takes the edge off
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 3200;
      master = ctx.createGain(); master.gain.value = VOLUME;
      // "bright" skips the low-pass (each of its notes is softened on its own): only the win uses it,
      // so the gong and bells keep their sheen
      const bus = ctx.createGain(); lp.connect(bus); outChain(ctx, bus);
      bright = ctx.createGain(); bright.gain.value = VOLUME; bright.connect(bus);
      master.connect(lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; bright = null; noiseBuf = null;
    const c = ac(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));
  const jitter = (amt) => 1 + (Math.random() * 2 - 1) * amt;

  function env(g, t, vol, attack, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // a soft sine with an optional downward pitch drop (the "body" of a tap)
  function tone(freq, start, dur, vol, drop = 1, attack = 0.004) {
    const c = ac();
    const o = c.createOscillator(), g = c.createGain();
    const t = c.currentTime + start;
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    if (drop !== 1) o.frequency.exponentialRampToValueAtTime(freq * drop, t + dur);
    env(g, t, vol, attack, dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // a puff of filtered noise (the "texture": wood, felt, pencil)
  function hush(start, dur, vol, type, freq, q = 0.8) {
    const c = ac();
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    const t = c.currentTime + start;
    s.buffer = noiseBuf;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    env(g, t, vol, 0.002, dur);
    s.connect(f).connect(g).connect(master);
    s.start(t, Math.random() * 0.1); s.stop(t + dur + 0.05);
  }

  // ---- The Sound Lab voice: a tiny copy of sound-lab js/synth.js (tone, noise, bell), so the
  // sounds Jaime picked in the Sound Lab play here just as she heard them there. Everything goes
  // into the game's own master volume (so volume, mute and the limiter still apply). The lab's small
  // soft "room" (a made-up 1.4 s echo) and a 1 s noise buffer are made once per audio context and
  // kept in a WeakMap, so the fresh context built after a phone wakes up gets its own.
  const LAB = (function () {
    const rooms = new WeakMap();
    function room(c, dest) {
      let r = rooms.get(c);
      if (!r || r.dest !== dest) {
        const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
        }
        const verb = c.createConvolver(), soft = c.createBiquadFilter(), input = c.createGain();
        verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
        input.connect(soft).connect(verb).connect(dest);
        const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        r = { dest, input, noise };
        rooms.set(c, r);
      }
      return r;
    }
    // soft exponential envelope on a gain node
    function env(g, t, attack, dur, vol) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    }
    // optional low-pass / high-pass between a source and its gain
    function filters(c, node, o) {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    }
    // play(c, dest, fn, level, at): fn draws the sound with a voice v (v.tone / v.noise / v.bell, times
    // in seconds from the start); level turns the whole sound up or down to match the game's loudness
    function play(c, dest, fn, level, at) {
      const R = room(c, dest), t0 = c.currentTime + (at || 0);
      const dry = c.createGain(), wet = c.createGain();
      dry.gain.value = wet.gain.value = level;
      dry.connect(dest); wet.connect(R.input);
      const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
      const v = {
        tone(o) {
          const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
          osc.type = o.type || "sine";
          osc.frequency.setValueAtTime(o.f, t);
          if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
          if (o.detune) osc.detune.value = o.detune;
          if (o.vib) { // a little wobble: [rate Hz, depth Hz]
            const lfo = c.createOscillator(), lg = c.createGain();
            lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
            lfo.connect(lg).connect(osc.frequency);
            lfo.start(t); lfo.stop(t + dur + 0.05);
          }
          env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
          filters(c, osc, o).connect(g);
          out(g, o.wet);
          osc.start(t); osc.stop(t + dur + 0.05);
        },
        // a burst of filtered noise (swishes, pats, clicks)
        noise(o) {
          const t = t0 + (o.at || 0), dur = o.dur || 0.1;
          const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
          src.buffer = R.noise;
          src.playbackRate.value = o.rate || 1;
          f.type = o.filter || "bandpass";
          f.frequency.setValueAtTime(o.f || 1000, t);
          if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
          f.Q.value = o.q || 1;
          env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
          src.connect(f).connect(g);
          out(g, o.wet);
          src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
        },
        // a few sine partials, each with its own fade: bells, glockenspiel, kalimba, marimba
        bell(o) {
          for (const [ratio, amp, decay] of o.parts) {
            if (o.f * ratio > 16000) continue; // too high to hear, skip it
            v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
          }
        },
      };
      fn(v);
    }
    // note names (Hz), as in the lab
    const N = {};
    ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
      for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
    });
    // the lab's instrument recipes: [frequency ratio, loudness, seconds to fade]
    const INST = {
      kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
      glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
      softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    };
    return { play, N, INST };
  })();

  const { N, INST } = LAB;
  // plays a Sound Lab recipe through the master volume; LEVEL matches each one to the loudness of
  // the sound it replaced (loudest 100 ms, ear-weighted, measured through this game's output chain);
  // erase is the exception: Jaime wanted it louder, so it sits with the other games' small taps (about -40)
  const LEVEL = { erase: 0.4, bad: 0.5559, cage: 0.7244, stitch: 0.3388, win: 0.464, tap: 0.634 };
  function lab(fn, level) { const c = ac(); LAB.play(c, master, fn, level); }
  // Firecracker Gong (Jaime's pick from Sound Lab, round 2): the gong, a happy burst of festival
  // firecrackers, then bells ringing up. Helpers copied from sound-lab js/games/dim-sums.js (4f59573).
  const LP = 3200;
  const GONG = [[1, 1, 4], [1.47, 0.55, 3], [2.09, 0.4, 2.2], [2.56, 0.28, 1.6], [3.12, 0.18, 1.2], [3.9, 0.1, 0.8]];
  const BLOOM = [2.31, 2.72, 3.17, 3.56, 4.03, 4.61, 5.28, 6.07, 7.04, 8.19];
  function bigGong(v, at, f, vol) {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.97, glide: d * 0.8, dur: d * 1.4, vol: vol * a, attack: 0.02, wet: 0.65, lp: LP }));
    BLOOM.forEach((r, i) => v.tone({ at: at + 0.05, f: f * r, to: f * r * 0.985, glide: 2, dur: 2.6 - i * 0.12, vol: vol * (0.16 - i * 0.01), attack: 0.25 + i * 0.07, wet: 0.7, lp: LP }));
    v.noise({ at: at + 0.05, f: 2600, to: 1400, glide: 2.2, dur: 2.6, vol: vol * 0.35, q: 0.6, attack: 0.55, wet: 0.7 }); // the shimmer swelling
    v.noise({ at, filter: "lowpass", f: 260, dur: 0.14, vol: vol * 0.9, attack: 0.002 });                                 // the mallet
    v.tone({ at, f: 62, to: 48, glide: 0.4, dur: 0.6, vol: vol * 0.6, attack: 0.004 });                                     // the low boom
  }
  // a bell with slowly beating partial pairs and a little strike clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }
  // firecrackers: a crackling burst of tiny pops (a fixed pattern, so every win sounds the same)
  function crackers(v, at, n, span, vol) {
    for (let i = 0; i < n; i++) {
      const t = at + span * (((i * 7919) % 1000) / 1000);
      v.noise({ at: t, f: 1800 + ((i * 431) % 2400), dur: 0.01 + ((i * 13) % 10) / 1000, vol: vol * (0.6 + ((i * 29) % 40) / 100), q: 0.7, attack: 0.001, wet: 0.25 });
    }
  }
  function winBell(v) {
    bigGong(v, 0, N.C3, 0.1);
    crackers(v, 0.35, 34, 1.0, 0.07);
    [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => rbell(v, 0.5 + i * 0.13, f, 0.04, 0.7));
    rbell(v, 1.35, N.C4, 0.065);
  }


  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {            // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  // the sounds that only ever mean one moment buzz here (before the mute check, so a muted game still buzzes);
  // erase and tap are shared, so game.js buzzes those at the call site
  const BUZZ = {
    place: [["select", 0]], note: [["select", 0]],
    cage: [["light", 0]],                       // a run adds up: the glock "ding-ding"
    stitch: [["medium", 0.04]],                 // the solve: the board stitches together (0.04: after the last move's own buzz)
    // Firecracker Gong: the gong's low boom, the bells ringing up, the last big bell
    win: [["heavy", 0], ["light", 0.5], ["medium", 1.35]],
  };
  let winBus = null;
  function stopWin() {
    if (!winBus || !ctx) return;
    const g = winBus, t = ctx.currentTime; winBus = null;
    try { g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.12); setTimeout(() => g.disconnect(), 200); } catch (e) { /* gone */ }
  }
  function play(name) {
    (BUZZ[name] || []).forEach(([k, at]) => buzz(k, at));
    if (!on) return;
    try {
      if (name === "place") {
        // wooden button: low thump + a tiny click of grain
        const j = jitter(0.06);
        tone(210 * j, 0, 0.07, 0.11, 0.7);
        hush(0, 0.025, 0.035, "bandpass", 1400 * j, 1.2);
      }
      else if (name === "note") {
        // pencil tap: barely there
        hush(0, 0.018, 0.022, "bandpass", 2300 * jitter(0.08), 1.5);
        tone(420 * jitter(0.06), 0, 0.03, 0.025, 0.8);
      }
      else if (name === "tap") {
        // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
        lab((v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }), LEVEL.tap);
      }
      else if (name === "erase") {
        // a little puff of air (house sound: Puff), with a touch of random pitch like the other taps
        const j = jitter(0.1);
        lab((v) => v.noise({ filter: "lowpass", f: 2400 * j, to: 900 * j, dur: 0.1, vol: 0.12, attack: 0.02 }), LEVEL.erase);
      }
      else if (name === "bad") {
        // a round little "boop" going down, not a buzzer (house sound: Soft Boop)
        const j = jitter(0.04);
        lab((v) => v.tone({ f: 620 * j, to: 470 * j, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 }), LEVEL.bad);
      }
      else if (name === "cage") {
        // two bright glockenspiel notes, "ding-ding" (house sound: Glock Pair)
        lab((v) => { v.bell({ f: N.G5, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.06, parts: INST.glock, wet: 0.3 }); }, LEVEL.cage);
      }
      else if (name === "stitch") {
        // a quick run of kalimba plucks with little needle clicks as the patches stitch together
        // (Sound Lab pick: Sewing Machine Run)
        lab((v) => [N.G5, N.A5, N.B5, N.C6, N.D6, N.E6, N.F6, N.G6].forEach((f, i) => {
          v.bell({ at: i * 0.1, f, vol: 0.06, parts: INST.kalimba, len: 0.4, wet: 0.2 });
          v.noise({ at: i * 0.1, f: 4000, dur: 0.012, vol: 0.03, q: 3, attack: 0.001 });
        }), LEVEL.stitch);
      }
      else if (name === "win") {
        // Firecracker Gong (see winBell), played around the low-pass
        // through its own little bus, so a skipped win can hush what's left of it
        const c = ac(); winBus = c.createGain(); winBus.connect(bright); LAB.play(c, winBus, winBell, LEVEL.win);
      }
    } catch (e) { /* audio not available */ }
  }

  return {
    play, buzz, stopWin,
    get on() { return on; },
    toggle() { on = !on; localStorage.setItem("kakuro.sound", on ? "on" : "off"); if (on) play("place"); return on; },
  };
})();
