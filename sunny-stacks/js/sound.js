// Sunny Stacks sounds: all made with the Web Audio API, no sound files.
// Kept low and soft: wooden toks, a front-desk bell for words, a soft boop, a
// wooden clock and a stamp-and-ding. Sound is on by default; the choice is saved.
(function () {
  "use strict";

  const KEY = "sunnystacks.sound";
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "0"; } catch (e) { /* private mode */ }

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.1043;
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

  // Browsers only allow audio after a tap or key press, so the context is
  // made (or woken) on the first one.
  function unlock(fromGesture) {
    if (!enabled) return;
    if (ctx && (fromGesture ? stuckAudio(ctx) : ctx.state === "closed")) {
      try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      ctx = null; master = null; noiseBuf = null;
    }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = VOLUME;
      const soften = ctx.createBiquadFilter(); // take the edge off the highs
      soften.type = "lowpass";
      soften.frequency.value = 7000;
      master.connect(soften); outChain(ctx, soften);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      unlockBlip(ctx);
    }
    if (fromGesture) audioStale = false;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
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
  // a swipe or drag ends in pointerup: try then too (some phones still say no, hence the hint below)
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, () => unlock(true), { capture: true, passive: true }));
  // Phones won't restart sound from a swipe, only from a tap. If a sound finds the audio still
  // asleep on a touch screen, say once (per return to the page) how to wake it.
  let hinted = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
  function hintTap() {
    if (hinted || !window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
    hinted = true;
    let el = document.getElementById("wake-hint");
    if (!el) {
      el = document.createElement("div");
      el.id = "wake-hint"; el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;padding:10px 18px;" +
        "border-radius:999px;background:#fff4e3;color:#7a4e32;border:3px solid #7a4e32;box-shadow:0 4px 0 #7a4e32;" +
        "font:600 15px/1.2 Fredoka,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s";
      document.body.appendChild(el);
    }
    el.textContent = "Tap anywhere to bring the sound back";
    requestAnimationFrame(() => { el.style.opacity = "1"; });
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 2600);
  }

  function ready() {
    return enabled && ctx && ctx.state === "running";
  }

  // A tone with a quick attack and an exponential fade.
  function tone({ freq, to, type = "sine", at = 0, attack = 0.005, decay = 0.3, gain = 0.3 }) {
    if (audioStale || ctx.state !== "running") hintTap();
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + decay * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + attack + decay + 0.05);
  }

  // A short burst of filtered noise (wood knocks, ticks, the stamp).
  function noise({ at = 0, decay = 0.05, gain = 0.2, type = "bandpass", freq = 1500, q = 1 }) {
    if (audioStale || ctx.state !== "running") hintTap();
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + decay + 0.02);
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
      triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
      musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
      marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    };
    return { play, N, INST };
  })();

  const { N, INST } = LAB;
  // plays a Sound Lab recipe through the master volume; LEVEL matches each one to the loudness of
  // the sound it replaced (loudest 100 ms, ear-weighted, measured through this game's output chain)
  const LEVEL = { thud: 2.265, found: 0.791, big: 0.733, rare: 1, tick: 0.4955, stamp: 1.023, tap: 1.7, twinkle: 0.9, best: 1.1 };
  // combos: each quick word after the last climbs a step up a gentle five-note scale, then holds;
  // the higher bells are turned down a touch so a long combo is no louder than one word
  const COMBO = [0, 2, 4, 7, 9, 12];
  const climb = (combo) => COMBO[Math.min(combo || 0, COMBO.length - 1)];
  function lab(fn, level, at) {
    if (audioStale || ctx.state !== "running") hintTap();
    LAB.play(ctx, master, fn, level, at);
  }
  // the round's win card: "Stamp and Twinkle", Jaime's pick in the Sound Lab (js/winsound.js), played through
  // js/winfx.js into the master volume; WIN_GAIN matches it to the twinkle it replaced
  const WIN_GAIN = 2.14;
  let winH = null;
  // the front-desk bell
  const deskBell = (v, at, f, vol) => v.bell({ at, f: f || N.E6, vol: vol || 0.1, parts: INST.triangle, len: 0.8, wet: 0.3 });

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch,
  // so every buzz below comes before the ready() check (a muted game still buzzes).
  function buzz(kind, at = 0) {   // at = seconds from now, the same as the note's start (these sounds start right away)
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  const Sound = {
    buzz,
    get enabled() { return enabled; },

    setEnabled(on) {
      enabled = on;
      try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* ignore */ }
      if (on) unlock();
      else if (ctx && ctx.state === "running") ctx.suspend();
    },

    // wooden "tok" for each traced tile, a little higher as the word grows
    tok(length) {
      if (!ready()) return;
      const step = Math.min(length - 1, 12);
      const f = 420 * Math.pow(2, (step * 1.5) / 12);
      tone({ freq: f * 1.6, to: f, type: "triangle", decay: 0.07, gain: 0.304 });
      noise({ decay: 0.025, gain: 0.0966, freq: f * 3, q: 4 });
    },

    // a found word: the front-desk bell; a music-box flourish for 6+ letters; plus a gem twinkle
    // on top for a rare word (Jaime's Sound Lab picks: Library Desk Bell, Music-Box Run, Gem Twinkle)
    found(length, rare, combo) {
      if (!ready()) return;
      const semis = climb(combo), up = Math.pow(2, semis / 12), soft = 1 / (1 + semis * 0.035);
      if (length >= 6) lab((v) => [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) =>
        v.bell({ at: i * 0.08, f: f * up, vol: 0.09, parts: INST.musicBox, wet: 0.35 })), LEVEL.big * soft);
      else lab((v) => deskBell(v, 0, N.E6 * up), LEVEL.found * soft);
      if (rare) lab((v) => [N.E7, N.B6, N.G7].forEach((f, i) =>
        v.bell({ at: 0.14 + i * 0.07, f, vol: 0.04, parts: INST.triangle, len: 0.5, wet: 0.5 })), LEVEL.rare);
    },

    // the best missed word has finished spelling itself: a soft high twinkle
    twinkle() {
      if (!ready()) return;
      lab((v) => [N.B6, N.E7, N.Gb7].forEach((f, i) =>
        v.bell({ at: i * 0.09, f, vol: 0.035, parts: INST.triangle, len: 0.6, wet: 0.5 })), LEVEL.twinkle);
    },

    // the win card opens after a round: Stamp and Twinkle (the card's own button or a new game fades it out)
    win() {
      buzz("heavy", 0.01); buzz("light", 0.31); buzz("success", 0.81);   // the stamp lands, the pages riffle, the twinkle
      if (!ready() || !window.WinSound) return;
      if (audioStale) hintTap();
      Sound.stopWin();
      winH = window.WinSound.play(ctx, master, WIN_GAIN);
    },
    stopWin() { if (winH) { winH.stop(); winH = null; } },
    // the big stamp dabs down onto its ink pad, just before it lands on the win card: a small, soft, squishy pat
    // (no buzz of its own: the game sends it)
    dab() {
      if (!ready()) return;
      tone({ freq: 260, to: 170, type: "sine", decay: 0.1, gain: 0.209 });
      noise({ decay: 0.05, gain: 0.0782, type: "lowpass", freq: 700 });
    },
    // the big stamp lands on the win card after a personal best: just the thump of Stamp and Twinkle
    thump() {
      buzz("heavy", 0.01); buzz("success", 0.5);   // the stamp lands on a best, then the card settles
      if (!ready() || !window.WinSound) return;
      Sound.stopWin();
      winH = window.WinSound.thump(ctx, master, WIN_GAIN);
    },

    // you beat your own best on this board: a little music-box "ta-da", gentle, not a fanfare
    best() {
      buzz("light", 0.04); buzz("medium", 0.34);   // ta-DA
      if (!ready()) return;
      lab((v) => [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) =>
        v.bell({ at: [0, 0.1, 0.2, 0.34, 0.34][i], f, vol: i === 3 ? 0.03 : 0.06, parts: INST.musicBox, wet: 0.4 })), LEVEL.best);
    },

    // a round little "boop" going down for "not a word" or "already found" (house sound: Soft Boop)
    thud() {
      if (!ready()) return;
      lab((v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 }), LEVEL.thud);
    },

    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap() {
      if (!ready()) return;
      lab((v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }), LEVEL.tap);
    },

    // a hollow wooden tick-tock for the last seconds (Sound Lab pick: Wooden Clock)
    tick(left) {
      if (!ready()) return;
      const hi = left % 2 === 0;
      lab((v) => {
        v.bell({ f: (hi ? N.A5 : N.E5) * 2, vol: 0.1, parts: INST.marimba, len: 0.3 });
        v.noise({ f: 3500, dur: 0.015, vol: 0.05, q: 3, attack: 0.001 });
      }, LEVEL.tick);
    },

    // a soft stamp on the library card (timed to the stamp animation), then a cheerful desk bell
    // (Sound Lab pick: Stamp and Ding)
    stamp(at = 0.42) {
      buzz("light", at);   // the stamp touches the library card
      if (!ready()) return;
      lab((v) => {
        v.tone({ f: 480, to: 260, glide: 0.08, dur: 0.12, vol: 0.14, attack: 0.002 });
        v.noise({ f: 1500, dur: 0.06, vol: 0.12, q: 1, attack: 0.001 });
        deskBell(v, 0.2, N.A6, 0.1);
      }, LEVEL.stamp, at);
    },
  };

  window.Sound = Sound;
})();
