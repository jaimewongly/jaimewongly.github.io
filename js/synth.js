/* Sound Lab - a tiny Web Audio toolkit.
 *
 * Every sound is made on the fly, the same way the games do it: no audio files, no libraries.
 * A sound gets a "voice" v and draws with it:
 *   v.tone({ at, f, to, glide, type, dur, vol, attack, lp, hp, q, wet, vib })
 *       one oscillator; "to" glides the pitch towards that frequency over "glide" seconds
 *   v.noise({ at, dur, vol, attack, filter, f, to, q, wet })
 *       a burst of filtered noise (swishes, squishes, pops, clicks)
 *   v.bell({ at, f, vol, parts, attack, wet })
 *       a few sine partials, each with its own decay: bells, glockenspiel, kalimba, marimba
 *   v.k   the pitch multiplier for the tile level being played (1 at the first merge)
 *   v.lv  the tile level itself (1 = the "2" tile, 11 = "2048", 14 = "16384")
 *   v.ctx, v.out(node, wet)  the audio context and the way out, for a game's own code copied as it is
 * Times ("at", "dur") are in seconds from the start of the sound.
 */
(function () {
  "use strict";

  let volume = 0.8;
  let current = null; // the buses of the sound playing now, so a new tap can hush it

  // builds the shared output graph (limiter, soft room, noise) on a live or offline context
  function buildGraph(c) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const m = c.createGain();
    m.gain.value = volume;
    m.connect(comp).connect(c.destination);
    // a small soft "room": a convolver with a made-up decaying-noise echo
    const len = Math.floor(c.sampleRate * 1.4);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver();
    verb.buffer = ir;
    const verbTone = c.createBiquadFilter();
    verbTone.type = "lowpass"; verbTone.frequency.value = 5000;
    const vin = c.createGain();
    vin.connect(verbTone).connect(verb).connect(m);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const n = nb.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    return { ctx: c, master: m, verbIn: vin, noiseBuf: nb };
  }

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but
  // silent. So after the page was hidden, the next real tap throws the old audio away, builds a
  // fresh one and plays a silent sample to unlock it (the same fix the games use).
  let live = null, stale = false;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  function setup() {
    const old = live && live.ctx;
    if (old && (stale || old.state !== "running") && performance.now() - (old.__born || 0) > 1000) {
      try { old.close(); } catch (e) {}
      live = null;
    }
    if (!live) {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      c.__born = performance.now();
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
      live = buildGraph(c);
    }
    stale = false;
    if (live.ctx.state === "suspended") live.ctx.resume();
    return live;
  }
  // wake the audio on the first real tap anywhere (iPhones only allow it inside a tap)
  ["touchend", "click", "keydown"].forEach((t) => document.addEventListener(t, () => { if (!live || stale || live.ctx.state !== "running") setup(); }, { capture: true, passive: true }));

  // soft exponential envelope on a gain node
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }

  // optional low-pass / high-pass between a source and its gain
  function filters(ctx, node, o) {
    let last = node;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
    if (o.hp) { const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
    return last;
  }

  function makeVoice(G, t0, lv, k, dry, wet) {
    const ctx = G.ctx, noiseBuf = G.noiseBuf;
    const out = (g, w) => { g.connect(dry); if (w) { const s = ctx.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      t0, lv, k,
      // for sounds copied from a game as they are: its own nodes, connected with v.out(node, wet)
      ctx, out,
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2;
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.detune) osc.detune.value = o.detune;
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = ctx.createOscillator(), lg = ctx.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency);
          lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filters(ctx, osc, o).connect(g);
        out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = noiseBuf;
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
      bell(o) {
        const parts = o.parts || [[1, 1, 1]];
        for (const [ratio, amp, decay] of parts) {
          if (o.f * ratio > 16000) continue; // too high to hear, skip it
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }

  // pitch for a tile level: one note of a major scale per level, starting at the first merge (level 2)
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
  function levelPitch(lv) { return Math.pow(2, SCALE[Math.max(0, Math.min(lv - 2, SCALE.length - 1))] / 12); }

  function hush(buses, when) {
    for (const b of buses) {
      b.gain.cancelScheduledValues(when);
      b.gain.setValueAtTime(b.gain.value, when);
      b.gain.linearRampToValueAtTime(0, when + 0.04);
      setTimeout(() => b.disconnect(), 300);
    }
  }

  function schedule(G, fn, levels, gap, now, gain) {
    const dry = G.ctx.createGain(), wet = G.ctx.createGain();
    dry.gain.value = wet.gain.value = gain == null ? 1 : gain;
    dry.connect(G.master); wet.connect(G.verbIn);
    let t = now;
    for (const lv of [].concat(levels)) {
      fn(makeVoice(G, t, lv, levelPitch(lv), dry, wet));
      t += gap || 0;
    }
    return { buses: [dry, wet], ms: (t - now) * 1000 };
  }

  /* Play one sound. levels: a list of tile levels to play in a row (a "climb"), or one level.
     gain: a loudness match for this sound (from js/levels.js), 1 = as written. */
  function play(fn, levels, gap, gain) {
    const G = setup();
    const now = G.ctx.currentTime + 0.01;
    if (current && current[0].context === G.ctx) hush(current, now);
    const r = schedule(G, fn, levels, gap, now, gain);
    current = r.buses;
    return r.ms;
  }

  /* For checking: render a sound silently and report its loudest sample (0 = silent). */
  async function peak(fn, levels, gap, gain) {
    const secs = 1 + [].concat(levels).length * (gap || 0) + 1.5;
    const oc = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100);
    schedule(buildGraph(oc), fn, levels, gap, 0.01, gain);
    const buf = await oc.startRendering();
    let p = 0;
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; } }
    return p;
  }

  function setVolume(x) {
    volume = x;
    if (live) live.master.gain.setTargetAtTime(x, live.ctx.currentTime, 0.02);
  }

  // handy note names (Hz) so sounds can be written as tunes
  const N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });

  // ready-made instrument recipes, shared by every game's sounds
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    harp: [[1, 1, 0.9], [2, 0.3, 0.4], [3, 0.1, 0.2]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
  };

  window.SL_SYNTH = { play, peak, setVolume, N, INST, levelPitch, buildGraph, schedule };
})();
