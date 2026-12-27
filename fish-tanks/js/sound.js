// Soft, cosy sounds made with the Web Audio API (no sound files).
// Everything runs through one quiet master gain and a gentle low-pass filter.
window.SND = (() => {
  let ctx = null, master = null, on = true, noiseBuf = null;

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.0864;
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
      lp.type = "lowpass"; lp.frequency.value = 5200;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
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
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // one soft note: frequency sweep f0 -> f1, attack/decay envelope
  function tone({ f0, f1 = f0, t = 0, dur = 0.12, vol = 0.5, type = "sine", attack = 0.008 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur * 0.8);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(master);
    o.start(s); o.stop(s + dur + 0.05);
  }

  // a breathy splash of filtered noise
  function swish({ t = 0, dur = 0.3, from = 700, to = 1400, vol = 0.12, q = 1.2 }) {
    const c = ensure(); if (!c) return;
    const s = c.currentTime + t;
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, s); bp.frequency.exponentialRampToValueAtTime(to, s + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(s); src.stop(s + dur + 0.05);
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
    return [dry, wet];
  }

  // loudness of each Sound Lab sound, matched to the sound it replaced
  const LAB_LEVEL = { air: 1, clueOk: 1.53, over: 1.95, undo: 0.65, fish: 2.1 };
  // the win's loudness, matched to the old Bubble Fanfare's peak
  const WIN_GAIN = 1.51;
  let winH = null, fishH = [];
  // stops the win's sounds with a quick fade: the win sound, and the fish bubbles still waiting their turn
  const hush = () => {
    if (winH) { winH.stop(); winH = null; }
    if (fishH.length && ctx) {
      const t = ctx.currentTime;
      fishH.forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.08); });
    }
    fishH = [];
  };
  // a little bubble from the Sound Lab: a quick upward blip with a touch of room
  const bubble = (v, f, at, vol) => v.tone({ at, f, to: f * 1.8, glide: 0.05, dur: 0.07, vol, attack: 0.004, wet: 0.2 });

  // a single water "glug" (a quick upward blip, like a bubble)
  const glug = (f, t, vol = 0.32) => tone({ f0: f, f1: f * 1.7, t, dur: 0.11, vol, attack: 0.006 });

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {            // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.01 + at) * 1000);   // 0.01: the lab sounds' own lead-in
    setTimeout(() => window.cozyHaptic(kind), ms);
  }

  return {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; if (on) ensure(); },
    unlock() { ensure(); },

    // height: 0 (bottom of the board) .. 1 (top); rows: how many rows of water poured in
    fill(height, rows = 1) {
      const base = 230 + 320 * height;
      const n = Math.min(4, Math.max(1, rows));
      swish({ dur: 0.18 + n * 0.08, from: 500 + 500 * height, to: 1100 + 700 * height, vol: 0.08 });
      for (let i = 0; i < n; i++) glug(base * Math.pow(1.12, i), 0.03 + i * 0.085, 0.3);
    },
    drain(rows = 1) {
      const n = Math.min(3, Math.max(1, rows));
      swish({ dur: 0.3, from: 1200, to: 380, vol: 0.07, q: 2 });
      for (let i = 0; i < n; i++) tone({ f0: 520 / Math.pow(1.15, i), f1: 300 / Math.pow(1.15, i), t: i * 0.09, dur: 0.14, vol: 0.22 });
    },
    // marking air: "Glass Tap" from the Sound Lab, a gentle tap on the tank glass (softer while dragging)
    plip(soft = false) { lab(LAB_LEVEL.air * (soft ? 0.6 : 1), (v) => v.bell({ f: LN.A6, vol: 0.08, parts: LINST.glock, len: 0.25 })); },
    // a number is exactly right: "Bubble Ding" from the Sound Lab, a bubble rises and rings a tiny bell
    chime() {
      buzz("light", 0.06);   // the tiny bell
      lab(LAB_LEVEL.clueOk, (v) => { bubble(v, 700, 0, 0.1); v.bell({ at: 0.06, f: LN.C7, vol: 0.06, parts: LINST.celesta, wet: 0.4 }); });
    },
    // too much water: "Puzzled Fish" from the Sound Lab, a wobbly 'blub?' from a confused fish
    boop() { lab(LAB_LEVEL.over, (v) => v.tone({ f: 620, to: 480, glide: 0.18, dur: 0.22, vol: 0.12, type: "triangle", lp: 1800, attack: 0.02, vib: [9, 18] })); },
    // undo: "Back Bubble" from the Sound Lab, a tiny bubble going the other way
    tick() { lab(LAB_LEVEL.undo, (v) => v.tone({ f: 1500, to: 1000, glide: 0.04, dur: 0.05, vol: 0.1, attack: 0.003 })); },
    // the win: "Whale Hello", Jaime's Sound Lab pick (js/winsound.js), played into master so the
    // sound switch and volume apply
    win() {
      // "Whale Hello": the first call (the solve), the second call, the rolled chord
      [["medium", 0.04], ["light", 0.72], ["medium", 1.4]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c || !master) return; hush(); winH = WinSound.play(c, master, WIN_GAIN); },
    // stops the win's sounds (a puzzle opens)
    hush,
    // one fish swimming in: "Tiny Bubbles" from the Sound Lab, light little bubbles trailing behind
    bubbles(t = 0) {
      const h = lab(LAB_LEVEL.fish, (v) => { for (let i = 0; i < 3; i++) bubble(v, 900 + Math.random() * 700, i * 0.07 + Math.random() * 0.02, 0.06); }, t);
      if (h) fishH.push(...h);
    },
  };
})();
