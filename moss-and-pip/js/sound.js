// Tiny sound effects made with the browser's built-in synthesizer,
// so the game needs no audio files.
// A tiny copy of the Sound Lab's voice (sound-lab js/synth.js), so the sounds picked there play
// here exactly as they were heard: v.tone / v.noise / v.bell, a small soft room for the "wet"
// echo, note names N and bell recipes INST. Everything goes into dest (the master volume), so
// volume, mute and the limiter still apply. The room and noise are made once per audio context
// and made again for a new one (phones rebuild the audio context after waking).
const labVoice = (() => {
  const kits = new WeakMap();
  function kit(c, dest) {
    let K = kits.get(c);
    if (K && K.dest === dest) return K;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver(), tone = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; tone.type = "lowpass"; tone.frequency.value = 5000;
    room.connect(tone).connect(verb).connect(dest);
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    K = { dest, room, noise };
    kits.set(c, K);
    return K;
  }
  // soft exponential envelope
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  function filters(c, node, o) {
    let last = node;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
    if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
    return last;
  }
  // a voice that starts at t0; level scales the whole sound (its loudness match)
  function voice(c, dest, t0, level) {
    const K = kit(c, dest), dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level == null ? 1 : level;
    dry.connect(dest); wet.connect(K.room);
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
      // a burst of filtered noise whose filter sweeps from f to `to`
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K.noise;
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
      // a few sine partials, each with its own fade: [ratio, loudness, seconds]
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }
  voice.N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) voice.N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  voice.INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
  };
  return voice;
})();

const Sfx = {
  ctx: null,
  muted: localStorage.getItem('mossandpip.muted') === '1',

  wake(fromGesture) {
    const c0 = this.ctx;
    if (c0 && (fromGesture ? (Sfx._stale || c0.state !== 'running') && performance.now() - (c0.__born || 0) > 1000 : c0.state === 'closed')) {
      try { this.ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      this.ctx = null; this._bus = null;
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.ctx.__born = performance.now();
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    }
    if (fromGesture) Sfx._stale = false;
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },


  // Everything plays through one master volume, a gentle compressor so fanfares never get harsh,
  // and a safety limiter for the peaks: the loudness standard shared by all the games
  // (hub notes: volume-standard.md).
  volume: 0.6525,
  bus() {
    if (!this._bus) {
      const c = this.ctx;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.001; lim.release.value = 0.1;
      this._bus = c.createGain();
      this._bus.gain.value = this.volume;
      this._bus.connect(comp).connect(lim).connect(c.destination);
    }
    return this._bus;
  },

  setMuted(m) {
    this.muted = m;
    localStorage.setItem('mossandpip.muted', m ? '1' : '0');
  },

  tone(freq, dur, { type = 'sine', vol = 0.12, delay = 0, slideTo = null } = {}) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.bus());
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  // plays a Sound Lab recipe (sound-lab js/games/moss-and-pip.js) through the master volume;
  // level matches it to the loudness of the sound it replaced (Sfx.LAB)
  lab(name, fn) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    fn(labVoice(this.ctx, this.bus(), this.ctx.currentTime + 0.01, this.LAB[name]));
  },
  LAB: { click: 0.38, bonk: 0.36, chirp: 0.59, stay: 1.38, come: 1, plate: 0.47, gladeLight: 0.3, win: 0.45 },

  _step: 0,
  step() {
    this._step = (this._step + 1) % 2;
    this.tone(this._step ? 300 : 260, 0.05, { type: 'triangle', vol: 0.05 });
  },
  // Mossy Thud: a soft, cushioned bump with a woody tok
  bonk() { this.lab('bonk', (v) => { v.bell({ f: labVoice.N.D5, vol: 0.1, parts: labVoice.INST.marimba, len: 0.2 }); v.noise({ f: 1500, dur: 0.03, vol: 0.05, q: 1, attack: 0.001 }); }); },
  swap() {
    this.tone(500, 0.08, { type: 'triangle', vol: 0.07, slideTo: 800 });
    this.tone(800, 0.08, { type: 'triangle', vol: 0.06, delay: 0.07, slideTo: 500 });
  },
  // Chitter: a quick little double chirp
  chirp() { this.lab('chirp', (v) => [0, 0.06].forEach((at, i) => v.tone({ at, f: 1300 + i * 200, to: 1800 + i * 200, glide: 0.03, dur: 0.045, vol: 0.05, attack: 0.003 }))); },
  // Plant Feet: a soft pop, like settling into the grass
  stay() { this.lab('stay', (v) => { v.tone({ f: 900, to: 600, glide: 0.06, dur: 0.08, vol: 0.07, attack: 0.004 }); v.noise({ at: 0.04, f: 2500, dur: 0.06, vol: 0.04, q: 1, attack: 0.01 }); }); },
  // Friendly Whistle: a tiny "come here" whistle
  come() { this.lab('come', (v) => { v.tone({ f: 1000, to: 1400, glide: 0.07, dur: 0.09, vol: 0.05, attack: 0.01 }); v.tone({ at: 0.12, f: 1100, to: 1700, glide: 0.08, dur: 0.11, vol: 0.05, attack: 0.01 }); }); },
  // Acorn Tap: a light woody tap
  click() { this.lab('click', (v) => v.bell({ f: labVoice.N.E6, vol: 0.08, parts: labVoice.INST.marimba, len: 0.18 })); },
  // Stone Click: a small stone pressing down
  plate() { this.lab('plate', (v) => { v.noise({ f: 2200, dur: 0.025, vol: 0.08, q: 2, attack: 0.001 }); v.bell({ f: labVoice.N.A5, vol: 0.06, parts: labVoice.INST.marimba, len: 0.15 }); }); },
  gate() {
    this.tone(330, 0.12, { type: 'triangle', vol: 0.07 });
    this.tone(494, 0.16, { type: 'triangle', vol: 0.07, delay: 0.1 });
  },
  lantern() {
    [784, 988, 1175, 1568].forEach((f, i) =>
      this.tone(f, 0.18, { type: 'sine', vol: 0.056, delay: i * 0.07 }));
  },
  // Music-Box Glow: one note of a slow music-box climb as each little lantern in the glade lights (n = 0..5)
  gladeLight(n) {
    const N = labVoice.N, f = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7][Math.max(0, Math.min(5, n))];
    this.lab('gladeLight', (v) => v.bell({ f, vol: 0.05, parts: labVoice.INST.musicBox, wet: 0.4 }));
  },
  // Festival Tune: a happy kalimba tune for two friends
  win() {
    const N = labVoice.N;
    this.lab('win', (v) => [[N.C5, 0], [N.E5, 0.1], [N.G5, 0.2], [N.A5, 0.3], [N.G5, 0.42], [N.C6, 0.56]].forEach(([f, at]) =>
      v.bell({ at, f, vol: 0.1, parts: labVoice.INST.kalimba, wet: 0.3 })));
  },
};

// Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
// Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
// and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
// fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
// (Sfx.wake() without true, from game code, only makes or resumes.) A context made in the last second is only resumed, so touchend + click don't build two.
Sfx._stale = false;
document.addEventListener('visibilitychange', () => { Sfx._stale = true; });
window.addEventListener('pageshow', () => { Sfx._stale = true; });
['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Sfx.wake(true), { capture: true, passive: true }));
